# Tasks

## 1. Public list and detail

- [x] 1.1 Add `published()` and `findPublishedBySlug()` helpers to `backend/app/Models/PostModel.php`; verify via the feature tests that drafts never appear.
- [x] 1.2 Add `backend/app/Controllers/Api/V1/Post.php` with `index()` (pagination, category slug filter, featured filter, batch category load) and `show()` (detail, 404 for draft/missing); register the routes in `backend/app/Config/Routes.php`.
- [x] 1.3 Add `backend/tests/feature/PostApiTest.php` covering default pagination metadata, published-only listing, category filter, unknown category empty page, detail with category/content, and draft detail 404; verify `php vendor/bin/phpunit --filter PostApiTest` passes.

## 2. View counter

- [x] 2.1 Add `backend/app/Libraries/PostViewCounter.php` using the cache key `post_view_{id}_{sha1(ip)}` with a 1800-second TTL and `PostModel::incrementViews()`; wire `Post::view()` to return `counted` and the fresh `views_count`.
- [x] 2.2 Extend `PostApiTest` for first view, repeated view within the window, and draft view returning 404 without incrementing; clear the cache between tests and verify the counter ends at 1 after two calls.

## 3. Verification and docs

- [x] 3.1 Document the three endpoints, query parameters, and the per-IP 30-minute view rule in `backend/README.md`; verify the docs match the implemented behavior.
- [x] 3.2 Run `php spark serve` and smoke-test list, filtered list, detail, first view, repeated view, and a draft view with `curl`; verify status codes, JSON envelope, and counter values.
- [x] 3.3 Run the full PHPUnit suite and confirm the post API, schema, and existing foundation tests pass together.

## Workflow follow-up

- Archive the change with `openspec archive posts-public-api` after review.
