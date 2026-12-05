# Proposal

## Why

The public post API and seed data exist, but the frontend still falls back to dummy content when the backend is unreachable and the CMS cannot fetch or push posts. Several PRD endpoints for public reads and admin writes are missing; the admin pages currently show empty states that look like connection failures even when the backend is running.

## What Changes

**Public read completion**

- Add `GET /api/v1/categories` with published post counts.
- Add `GET /api/v1/settings` for site identity, SEO defaults, author, and social links.
- Add `GET /api/v1/sitemap-data` for published post slugs and timestamps.
- Add `GET /api/v1/posts/{slug}/related` (same category, published, excluding the current post).
- Implement `q` on `GET /api/v1/posts` with a safe `LIKE` search across title, excerpt, and Markdown content. FTS5 stays deferred.

**Admin write completion**

- Add authenticated admin posts CRUD (`list`, `detail`, `create`, `update`, `delete`).
- Generate and protect post slugs server-side; keep the slug stable on update.
- Validate category and featured media references, compute reading time, and set `published_at` on first publish.
- Add authenticated admin category create/update/delete.
- Add authenticated settings update with a strict key whitelist.
- Add `GET /api/v1/admin/stats`.
- Add a `settings` key/value table with defaults.

**Frontend wiring**

- Add a category selector to the post editor and send `category_id`.
- Remove `scheduled` from the editor status select and admin filter while the schema only supports draft/published.
- Verify admin posts list/delete, editor save, dashboard stats, categories, settings, and public categories/settings/search/related/sitemap against the real API.

Not included: tags/post_tags, FTS5, scheduled publishing, media picker/featured-media selection in the editor, post revisions, ETag/cache headers, multi-user roles.

## Capabilities

### New Capabilities

- `public-content-api`: categories, settings, sitemap data, related posts, and public search.
- `admin-content-api`: authenticated post/category/settings management and dashboard stats.
- `cms-content-wiring`: frontend category selection, status cleanup, and verified fetch/push flows.

### Modified Capabilities

None.

## Impact

- New `settings` migration and defaults.
- New controllers for public categories/settings/sitemap, admin posts/categories/settings/stats.
- Shared slug and post-presentation helpers.
- `Post` controller search/related additions.
- Frontend post editor, admin posts page, and API client usage.
- Backend feature/unit tests; frontend lint/build and manual smoke.
