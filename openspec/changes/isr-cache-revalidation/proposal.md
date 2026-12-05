# Proposal

## Why

The PRD targets sub-200 ms TTFB and ISR, but every frontend fetch uses `cache: "no-store"`, so the Next cache and revalidation webhook are unused. The backend also sends no ETag or cache headers. Every page hits SQLite and the API, and publishing does not trigger on-demand revalidation.

## What Changes

- Replace `no-store` in the public API client with tagged `revalidate` windows.
- Add `ETag`/`Last-Modified` and `Cache-Control` to public post/category/settings/sitemap responses where safe.
- Trigger the Next `/api/revalidate` webhook from admin post/category/settings mutations after commit.
- Use a configured frontend revalidate URL/secret; failures are logged and never roll back the database mutation.
- Keep comment/like responses uncached; comments remain client-fetched.
- Document cache windows and how to purge manually.

Not included: CDN, Redis, full-page cache, or multi-instance cache coordination.

## Capabilities

### New Capabilities

- `public-api-caching`: ETag/cache headers and conditional requests for public reads.
- `isr-revalidation`: Next revalidate windows and backend-triggered webhook invalidation.

### Modified Capabilities

None.

## Impact

- `frontend/src/lib/api.ts`, public pages.
- Backend public controllers and a small revalidation notifier used by admin mutations.
- `.env` adds frontend revalidate URL/secret.
- Tests for ETag/304 and notifier behavior.
- Depends on `production-security-hardening` making the webhook fail-closed.
