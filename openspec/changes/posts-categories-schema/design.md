# Design

## Context

See `proposal.md` for motivation. The database layer already uses SQLite3 with the `blog_` prefix and WAL; there are no application tables yet. The API foundation has no posts/categories endpoints, so this change only defines storage and the counter primitive.

## Goals / Non-Goals

**Goals:**

- Schema that matches the PRD fields still in scope, minus user/media references.
- Database-level guarantees: unique slugs, status check, category `ON DELETE SET NULL`, indexes.
- One small, reusable counter method with correct concurrency behavior.

**Non-Goals:**

- Controllers, routes, resources, validation messages.
- FTS5, tags, media, settings, users, scheduled status.
- Per-view analytics or bot/refresh de-duplication.

## Decisions

### Two ordered migrations

`2026-12-05-000001_CreateCategories.php` runs before `2026-12-05-000002_CreatePosts.php` because posts reference categories. Both use `$this->forge` with unprefixed names; CI4 applies `blog_` automatically. `down()` drops posts then categories in reverse order.

### Posts table shape

- `id` integer primary key autoincrement.
- `category_id` integer nullable, FK to categories, `ON UPDATE CASCADE`, `ON DELETE SET NULL`.
- `title` text not null; `slug` text not null; `excerpt` and `content_md` text nullable.
- `status` text not null default `draft` with a SQLite `CHECK (status IN ('draft','published'))`. CI4's SQLite Forge emits the check when a `TEXT` field uses `constraint` formatted as `('draft','published')`.
- `is_featured` boolean default 0, `reading_time_min` integer default 0, `views_count` integer not null default 0.
- SEO fields from the PRD: `meta_title`, `meta_description`, `canonical_url`, `og_image_url`, `noindex` boolean default 0.
- `published_at`, `created_at`, `updated_at` datetime nullable.

No `author_id` or `featured_media_id` because users and media do not exist yet.

### Categories table shape

`id`, `name` not null, `slug` not null unique, `description` nullable, `created_at` and `updated_at` datetime nullable.

### Indexes

- Unique slug indexes on both tables.
- `idx_posts_status_published` on `(status, published_at)` for the public feed.
- `idx_posts_category_status_published` on `(category_id, status, published_at)` for category archives.

### Counter is an atomic column increment

`PostModel::incrementViews(int $postId)` calls the query builder's `increment('views_count')`, which emits `SET views_count = views_count + 1` in one UPDATE. Concurrent requests therefore cannot lose increments. The method returns void; nothing reads the new value in this change.

Alternative rejected: read-modify-write in PHP, because two requests can overwrite each other. Per-view audit table rejected by scope; it can be added later without changing this column.

### Model limits field assignment

`PostModel` keeps `views_count` out of `$allowedFields` so future create/update endpoints cannot set counts directly. Timestamps are handled by the model (`created_at`, `updated_at`).

## Risks / Trade-offs

- **Counter counts every request, including refreshes and bots** → by design for now; the future view endpoint should use the PRD rate limiter/session guard.
- **SQLite-specific CHECK syntax** → project is SQLite-only; if the database changes, replace the `constraint` string with the driver's enum/check syntax.
- **Category delete silently uncategorizes posts** → intended for editorial safety; the future admin UI should confirm before deleting a category.
- **No FTS5 yet** → search arrives in a later change; post writes will need trigger/index work then.
- **Model exists without endpoints** → only the counter method is present; CRUD methods are deferred instead of guessed.

## Migration Plan

1. Add migrations and model.
2. Run `php spark migrate` locally; verify tables and indexes.
3. Run tests (in-memory database, migrations refresh per test).
4. Rollback check: `php spark migrate:rollback` then migrate again.
5. Rollback of the change itself: revert files and drop the tables.
