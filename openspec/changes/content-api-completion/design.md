# Design

## Context

See `proposal.md`. The database already has posts, categories, media, users, and refresh tokens. Public post read, auth, and media APIs exist. The frontend pages and `src/lib/api.ts` already call most missing endpoints. Port 8080 must be checked before starting another backend process; this plan tests against the existing server.

## Goals / Non-Goals

**Goals:**

- Every current frontend fetch path has a backend endpoint.
- Admin create/update/delete works with server-side slug and validation.
- Settings and stats are real, not UI placeholders.
- Small, independently verifiable tasks.

**Non-Goals:**

- Tags/post_tags, FTS5, scheduled publishing, media picker, revisions, ETag/cache.
- Public write endpoints; writes stay behind `auth`.
- Multi-user permissions.

## Decisions

### Settings storage and defaults

Add `settings` with `key` TEXT primary key, `value` TEXT nullable, `updated_at` DATETIME. `App\Libraries\SettingsService` merges stored rows over a hard-coded default map so the public endpoint is complete even with an empty table.

Allowed keys: `site_name`, `site_tagline`, `site_description`, `default_og_image`, `author_name`, `author_bio`, `author_avatar`, `social_github`, `social_twitter`, `social_linkedin`. Admin updates ignore unknown keys; values are trimmed strings or null.

Alternative rejected: a one-row JSON settings table; key/value matches the PRD and makes partial updates simple.

### Server-owned slugs

`App\Libraries\SlugService::unique(string $table, string $source, string $fallback, ?int $ignoreId = null)` normalizes with NFD, strips diacritics, lowercases, replaces non-alphanumerics with `-`, trims, caps at 80, then appends `-2`, `-3`, ... until unique.

Posts: generated on create from title. Updates never change the slug. Categories: generated on create when the submitted slug is empty; a submitted slug is normalized and made unique. Category slug is immutable on update to keep archive URLs stable.

### Shared post presentation

Add `App\Libraries\PostPresenter`:

- `summary(post, category, media)` — public list item.
- `detail(post, category, media)` — public detail with content and SEO.
- `adminSummary(...)` — adds status, category id, featured media id.
- `adminDetail(...)` — detail plus admin-only ids/status.
- `category(row)`, `media(row)` — normalize nested objects.

`Post` and `AdminPost` controllers batch-load categories/media and use the presenter. This avoids two diverging response shapes.

### Public read endpoints

- `Category::index`: fetch categories, then one grouped count query for published posts, merge in PHP. Avoids prefix-sensitive joins.
- `Setting::index`: `SettingsService::publicSettings()`.
- `Sitemap::index`: published posts, newest `updated_at` first.
- `Post::related`: look up the published post; same-category published posts excluding itself, limit 3; if none, latest published excluding itself.
- `Post::index` `q`: trim, cap at 100 chars, `groupStart()` + `like()`/`orLike(..., escape: true)` on title, excerpt, content. CI4 escapes `%` and `_`; no FTS yet.

### Admin posts

`AdminPost` actions:

- `index`: all statuses, optional `status` (`draft`/`published`), `q` (title/excerpt/content), pagination max 50, newest `updated_at`.
- `show`: 404 JSON when missing.
- `create`: title required; status in draft/published; category/media ids must exist when non-null; booleans cast; `reading_time_min = max(1, ceil(words/200))`; slug via `SlugService`; `published_at` set to now when published and empty; insert; return 201 with `adminDetail`.
- `update`: keep slug; same validation; publishing a draft sets `published_at`; updating a published post keeps the original publish time.
- `delete`: 404 when missing, else delete.

Payload date parsing accepts `Y-m-d H:i:s` and ISO strings, normalizing via `strtotime`; invalid dates return 422.

`featured_media_id` is supported server-side even though the editor does not select it yet.

### Admin categories/settings/stats

- `AdminCategory::create` requires name, generates/normalizes slug, inserts.
- `AdminCategory::update` updates name/description only; slug stays.
- `AdminCategory::delete` deletes; the existing FK nulls `posts.category_id`.
- `AdminSetting::update` whitelists keys and upserts them.
- `AdminStats::index` returns:
  `total_posts`, `published_posts`, `draft_posts`, `scheduled_posts: 0`, `total_views`, `total_categories`, `total_tags: 0`, `total_media`, `recent_posts` (latest five updated, admin summaries).

### Frontend wiring

- Editor loads `/api/proxy/categories` (public endpoint) and adds a category select; `category_id` is sent on create/update.
- Remove `scheduled` from the editor status select and admin post filter; backend rejects it.
- Admin pages already use the target paths; this change makes them return data.
- Public pages already call categories/settings/search/related/sitemap; no new UI except the category select.
- Tag pages remain untouched and empty because tags are out of scope.

### Tests

- `SettingsServiceTest` defaults/whitelist.
- `PublicContentApiTest`: categories counts, settings, sitemap, related, search, drafts excluded.
- `AdminPostApiTest`: 401, list filters, create slug/reading/published, duplicate slug suffix, invalid category/status, update slug stable, delete.
- `AdminCategorySettingsStatsTest`: category create/delete nulls posts, settings update/whitelist, stats totals.
- `PostApiTest` extended for related/search.
- Frontend `npm run lint`/`build`; smoke with real 8080 and 3000.

## Risks / Trade-offs

- **LIKE search is not FTS5** → fine for a small personal blog; FTS remains a later change.
- **Slug immutability** → title edits do not break URLs; a deliberate slug-change feature can come later.
- **Settings reads on every request** → tiny table; cache later if needed.
- **No tags** → tag pages stay dead and stats report 0; documented out of scope.
- **Editor still cannot pick featured media** → posts save with null media; OG URL remains manual.
- **Port conflicts during verification** → check `ss -ltnp` first and use the existing 8080 server.

## Migration Plan

1. Add settings migration and SettingsService.
2. Add public controllers/routes and tests.
3. Add admin controllers/routes and tests.
4. Wire the editor category select and remove scheduled UI.
5. Run backend suite, frontend lint/build, then smoke fetch/push against the running servers.
