# Tasks

## 1. Public API caching

- [x] 1.1 Add an ETag/cache helper for public GET responses and apply it to posts, post detail, categories, settings, and sitemap data; verify 200 + ETag and 304 on match.
- [x] 1.2 Ensure admin/auth/feedback endpoints are not publicly cacheable.

## 2. Next ISR

- [x] 2.1 Replace `no-store` in `frontend/src/lib/api.ts` with tagged revalidate windows (posts/detail 60s, categories/settings/sitemap 300s); verify pages still render.
- [x] 2.2 Document cache windows and manual purge.

## 3. Webhook

- [x] 3.1 Add `RevalidationNotifier` reading frontend URL/secret with timeout and failure logging; verify it posts tags/slug.
- [x] 3.2 Call the notifier after successful post/category/settings mutations; verify DB success when the webhook is offline and fresh public content after a successful publish.
- [x] 3.3 Confirm the Next revalidate route is fail-closed from `production-security-hardening`.

## 4. Verification

- [x] 4.1 Run backend tests, frontend lint/build, and curl ETag/304 checks.
- [x] 4.2 Smoke-test publish → revalidate → fresh homepage/article.

## Workflow follow-up

- Archive the change with `openspec archive isr-cache-revalidation` after review.
