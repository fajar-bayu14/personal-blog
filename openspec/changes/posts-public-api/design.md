# Design

## Context

See `proposal.md` for motivation. Posts/categories tables and `PostModel::incrementViews()` already exist. The API foundation provides `BaseApiController`, the JSON envelope, JSON errors, and CORS. There is no auth and no write API, so this change is read-only except for the counter.

## Goals / Non-Goals

**Goals:**

- Keep the controller thin and put counting rules in one reusable class.
- Avoid N+1 category queries on the list endpoint.
- Make view counting idempotent per IP for 30 minutes using the existing cache layer.

**Non-Goals:**

- Admin CRUD, auth, API keys.
- Full-text search, tags, related posts, sitemap feeds.
- Persistent per-view analytics.

## Decisions

### `Post` controller under `App\Controllers\Api\V1`

Three actions: `index`, `show`, `view`. They use `BaseApiController::success()/error()` so the envelope and status codes stay consistent. Missing/draft slugs return `404` directly instead of throwing, because the JSON error handler is already available but a direct response keeps the payload explicit.

### Category data is batch-loaded, not joined

The list query stays on `PostModel`; category ids are collected from the page and fetched with one `whereIn()` query. This avoids prefix/alias pitfalls in join conditions and keeps the query count at two. The detail endpoint performs one category lookup.

### Pagination through the model pager

`page` defaults to 1; `per_page` defaults to 10 and is clamped to 1–50. `PostModel::paginate()` supplies `meta` values from the pager. Sorting is `published_at DESC, id DESC`. Drafts are excluded with `where('status', 'published')`.

### Filters

`category` is resolved from the `categories` table by slug. An unknown slug returns an empty successful page instead of 404, because the list resource exists but has no matching rows. `featured=1` adds `is_featured = 1`.

### Counter logic in `App\Libraries\PostViewCounter`

`record(array $post, string $ipAddress)`:
1. Builds `post_view_{id}_{sha1(ip)}`.
2. If the cache key exists, returns `counted: false` and the current count.
3. Otherwise calls `PostModel::incrementViews()`, stores the key for 1800 seconds, and returns `counted: true` with the fresh count.

The increment is one atomic UPDATE, so concurrent first views cannot lose updates. Cache de-duplication is best-effort: two simultaneous first requests can both count, which is acceptable for a personal blog.

The response includes `views_count` read back after the increment so clients do not need a second request.

### IP source

Use `IncomingRequest::getIPAddress()`. If the app is later placed behind a trusted proxy, `Config\App::$proxyIPs` must be configured; otherwise all clients appear as the proxy IP and share one 30-minute window.

## Risks / Trade-offs

- **File cache is per-host** → multiple app servers would each allow one view per IP; switch to a shared cache handler if the blog is scaled out.
- **Proxy IPs collapse de-duplication** → configure `proxyIPs` when deploying behind a reverse proxy/CDN.
- **Cache race on simultaneous first views** → at most one extra count; the atomic UPDATE still prevents lost counts.
- **No auth on the view endpoint** → de-duplication is the abuse control; stronger rate limiting belongs to a later security change.
- **No FTS** → the list has no `q` parameter yet; search comes with the FTS5 feature.

## Migration Plan

1. Add the counter library and model query helpers.
2. Add controller and routes.
3. Add feature tests with migrations and cache cleanup.
4. Smoke-test list/detail/view with `php spark serve`; rollback is file-only.
