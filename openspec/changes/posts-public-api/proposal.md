# Proposal

## Why

Posts and categories now exist in the database, but nothing can read them over HTTP and `views_count` is never updated. The public blog needs a small read API plus a working, abuse-resistant view counter.

## What Changes

- Add `GET /api/v1/posts` returning published posts only, with pagination, category-slug filter, and featured filter.
- Add `GET /api/v1/posts/{slug}` returning one published post with content, category, and SEO fields.
- Add `POST /api/v1/posts/{slug}/view` that increments `views_count` for published posts, de-duplicated per IP address for 30 minutes using cache.
- Add a small view-counter library and model query helpers; keep the JSON envelope and pagination metadata.
- Add feature tests for listing, filtering, detail, drafts, 404s, and view de-duplication.

Not included: write/create/update/delete endpoints, auth, tags, media, FTS search, and related posts.

## Capabilities

### New Capabilities

- `posts-api`: public read endpoints for published posts and the view-counting endpoint with per-IP de-duplication.

### Modified Capabilities

None.

## Impact

- `backend/app/Controllers/Api/V1/Post.php` (new), `backend/app/Libraries/PostViewCounter.php` (new).
- `backend/app/Models/PostModel.php` (query helper only), `backend/app/Config/Routes.php`.
- `backend/tests/feature/PostApiTest.php` (new).
- No schema changes.
