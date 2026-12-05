# Proposal

## Why

The backend has a working API foundation but no content schema, so posts and categories cannot be stored yet. The blog also needs a simple, cumulative read counter without introducing users or auth.

## What Changes

- Add a `categories` table: name, unique slug, description, timestamps.
- Add a `posts` table: title, unique slug, excerpt, Markdown content, `draft`/`published` status, optional category, featured flag, reading time, SEO fields, publish time, timestamps, and `views_count`.
- Add indexes for the public feed and category archive queries.
- Add `PostModel::incrementViews()` using an atomic `views_count = views_count + 1` update.
- Add database tests for columns, slug uniqueness, status constraint, category delete behavior, and the view counter.

Not included: users/auth, tags, media, settings, FTS5, scheduled publishing, and API endpoints for posts/categories.

## Capabilities

### New Capabilities

- `content-schema`: persisted categories and posts, their integrity rules, indexes, and the cumulative per-post view counter.

### Modified Capabilities

None.

## Impact

- Two migrations under `backend/app/Database/Migrations/`.
- `backend/app/Models/PostModel.php` (new, counter only).
- `backend/tests/database/` (new schema tests).
- Local `writable/database/blog.db` gains tables only when `php spark migrate` is run.
