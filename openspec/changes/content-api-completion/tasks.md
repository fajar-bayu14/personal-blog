# Tasks

## 1. Settings and schema

- [x] 1.1 Add `backend/app/Database/Migrations/2026-12-05-000007_CreateSettings.php` with `key` primary key, nullable `value`, and `updated_at`; verify a database test inserts/updates a key and reads it back.
- [x] 1.2 Add `backend/app/Libraries/SettingsService.php` with the whitelist/default map, merged public settings, and upsert logic; verify unit tests cover empty-table defaults, overrides, unknown-key rejection, and null values.
- [x] 1.3 Add public `GET /api/v1/settings` and authenticated `PUT /api/v1/admin/settings`; verify a feature test updates `site_name`/`author_bio` and reads them through the public endpoint.

## 2. Public content reads

- [x] 2.1 Add public `GET /api/v1/categories` returning every category plus published `posts_count`, sorted by name; verify a test covers a category with 2 published + 1 draft and an empty category.
- [x] 2.2 Add public `GET /api/v1/sitemap-data` returning published slugs/titles/excerpts/published and updated times, newest update first; verify drafts are excluded.
- [x] 2.3 Add public `GET /api/v1/posts/{slug}/related` returning up to 3 same-category published posts excluding the current one, with latest-post fallback; verify both paths.
- [x] 2.4 Implement `q` on public `GET /api/v1/posts` with escaped case-insensitive LIKE on title, excerpt, and content, combined with filters/pagination; verify title match, draft exclusion, and literal `%`/`_` behavior.

## 3. Admin posts

- [x] 3.1 Add `backend/app/Libraries/SlugService.php` and `backend/app/Libraries/PostPresenter.php`; verify slug tests cover accents, punctuation, empty fallback, and `-2`/`-3` suffixes.
- [x] 3.2 Add authenticated `GET /api/v1/admin/posts` and `GET /api/v1/admin/posts/{id}` with status/q filters and pagination; verify 401 without a token, status filtering, and 404 detail.
- [x] 3.3 Add authenticated `POST /api/v1/admin/posts` with validation, server slug, reading time, category/media existence checks, and first-publish `published_at`; verify 201, duplicate-slug suffix, invalid category, and invalid status.
- [x] 3.4 Add authenticated `PUT /api/v1/admin/posts/{id}` preserving the slug and handling draft→published `published_at`; verify title changes keep the slug and a draft becomes timestamped on publish.
- [x] 3.5 Add authenticated `DELETE /api/v1/admin/posts/{id}`; verify the post disappears from admin and public lists and a missing id returns 404.

## 4. Admin categories and stats

- [x] 4.1 Add authenticated `POST /api/v1/admin/categories` and `PUT /api/v1/admin/categories/{id}` with unique slug generation and name/description updates; verify duplicate names receive unique slugs and updates keep the slug.
- [x] 4.2 Add authenticated `DELETE /api/v1/admin/categories/{id}`; verify posts keep existing rows with `category_id` null.
- [x] 4.3 Add authenticated `GET /api/v1/admin/stats` with post/status/view/category/tag/media totals and five recent posts; verify totals against seeded data.

## 5. Frontend wiring

- [x] 5.1 Add a category selector to `frontend/src/components/admin/post-editor.tsx`, load categories from `/api/proxy/categories`, initialize it from `initialPost.category_id`, and send `category_id` on save; verify create/edit payloads include it.
- [x] 5.2 Remove `scheduled` from the editor status select and the admin posts filter; verify only draft/published are selectable and the backend rejects other statuses.
- [x] 5.3 Verify the admin posts list/delete, editor create/edit, dashboard stats, categories page, and settings page against the real endpoints, including empty/error only on actual failures.
- [x] 5.4 Verify public homepage categories counts, settings identity, category archive, search results, related posts, RSS, and sitemap against the running backend; no dummy badge should appear.

## 6. Verification and docs

- [x] 6.1 Document the completed public/admin endpoints, settings keys, slug rules, search behavior, and remaining tags/FTS/scheduled gaps in `backend/README.md` and `frontend/README.md`.
- [x] 6.2 Run `npm run lint` and `npm run build` in `frontend/`; verify both pass.
- [x] 6.3 Smoke-test with existing servers on 8080/3000: login through BFF, create a post with a category, edit it, verify public detail/search, then delete it and verify it disappears.
- [x] 6.4 Run the full backend PHPUnit suite; verify content completion tests pass with auth, media, schema, seeder, and foundation tests.

## Workflow follow-up

- Archive the change with `openspec archive content-api-completion` after review.
