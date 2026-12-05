# Design

## Context

See `proposal.md` and the audit. Public/auth/media/feedback endpoints are implemented; the gaps are configuration and failure-mode hardening, not new product features.

## Decisions

### Credential rotation via CLI

Add `App\Commands\AdminPassword` (`php spark admin:password <email>`), reading a hidden password prompt or an environment-provided value for automation. Hash with `PASSWORD_ARGON2ID`, update by lowercased email, and print only success/failure.

`AdminUserSeeder` adds validation: password length >= 12 and not in a denylist (`change-me`, `admin12345!`, `password`, etc.), email required. It keeps insert-only semantics but its success message must say whether a user was created or already existed, and the README must state that changing `ADMIN_PASSWORD` does not rotate an existing password.

### Trusted proxies

Add a small `Config\App` constructor that parses `TRUSTED_PROXIES` (comma-separated) into `$proxyIPs`. CI4 uses this for forwarded client IPs. Keep the default empty and let `security:check` fail when production runs with an empty list. This is deliberately explicit: silently trusting all forwarded headers is spoofable.

### Revalidation fail-closed

In `frontend/src/app/api/revalidate/route.ts`:

- Return 503 if `REVALIDATE_SECRET` is missing.
- Only accept POST (export only POST; optionally reject non-POST with 405).
- Compare with `crypto.timingSafeEqual` after equal-length checks.
- Reject before parsing tags.

### Login throttling

Keep the existing IP+email bucket at 5/min, add `login_ip_<sha1(ip)>` at 20/min. Check both before credential verification. This blocks email rotation while preserving per-account tightness.

### Headers and HTTPS

Add `async headers()` to `next.config.ts`:

- `Strict-Transport-Security` only when `NODE_ENV=production`.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- A report-only CSP that permits Next's inline scripts/styles initially; tighten after testing.

Set backend `forceGlobalSecureRequests` from env for production, and document TLS termination at the proxy. Ensure the backend is never publicly reachable over plain HTTP.

### Seeder guard and preflight

`DemoAiPostsSeeder::run()` starts with `if (ENVIRONMENT === 'production') throw new RuntimeException(...)`.

`SecurityCheck` inspects env/config without printing values: secrets length, admin email/password defaults, environment, CORS localhost, proxy list empty, `forceGlobalSecureRequests`, and `REVALIDATE_SECRET` presence. Exit code 1 on any issue.

## Risks / Trade-offs

- **Proxy misconfiguration can break IP detection in either direction** → explicit env + preflight + runbook.
- **Report-only CSP does not block yet** → start safe, tighten after browser testing.
- **Password denylist is not a strength meter** → minimum length + common defaults; operators still choose strong secrets.
- **Rotating JWT/FEEDBACK secrets logs everyone out / resets dedup** → documented expected behavior.
- **No frontend test runner** → header behavior checked with curl/build; add E2E later.

## Migration Plan

1. Add commands/config parsing/seeder guard.
2. Add revalidate fail-closed and login IP bucket.
3. Add headers/HTTPS.
4. Run tests, security check, build, and curl header inspection.
