# Design

## Context

Next pages currently call `apiFetch` with `cache: "no-store"`. The revalidate route exists but is unwired and fail-open. Backend responses have no ETag. SQLite is fast, but every page request still performs API work.

## Decisions

### ETag middleware/helper

Add a small response helper used by public GET controllers: serialize `ApiResponse`, compute `sha1`/`md5` ETag, compare `If-None-Match`, return 304 or the body with `ETag` and `Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300`. Use `max-age=0` so browsers validate while shared caches can hold briefly. Admin/auth/feedback writes remain `no-store`.

### Next fetch policy

`getPosts`/`getPostBySlug` use `next: { revalidate: 60, tags: ['posts', 'post:<slug>'] }`; categories/settings 300s; sitemap 300s. Keep query-specific tags where possible. Remove `cache: "no-store"` only from public reads.

### Backend webhook

Add `App\Libraries\RevalidationNotifier` with `notify(array $tags, ?string $slug)`. It reads `FRONTEND_REVALIDATE_URL` and `REVALIDATE_SECRET`, posts JSON with a 2-second timeout, and logs failures. Call after successful post/category/settings mutations. Never let webhook failure fail the request.

### Failure behavior

Webhook failure leaves the DB committed. Document manual `POST /api/revalidate` with the secret and a manual Next purge. The route must be fail-closed (production-security change).

## Risks

- **Stale pages until revalidate** → short windows + webhook.
- **Webhook in request path adds latency** → short timeout, log-and-continue; optionally fire after response in a future queue.
- **ETag CPU cost** → payloads are small; acceptable.
- **Cache fragmentation by query** → tag-based invalidation and conservative windows.
- **Multi-instance cache** → shared Next cache/CDN needed later.

## Migration Plan

1. Add ETag helper and public controller usage + tests.
2. Change frontend fetch policy.
3. Add notifier and wire admin mutations.
4. Verify 304 + webhook invalidation + manual purge.
