# Proposal

## Why

The application has solid authentication and upload foundations, but several P0 security gaps block public deployment: known admin credentials, untrusted proxy IPs that break rate limiting, a fail-open revalidation endpoint, missing browser security headers, and demo seeders that can run in production.

## What Changes

- Add an admin password rotation command; make the admin seeder reject known/default/weak passwords and never claim to rotate an existing password silently.
- Read trusted proxy IPs from environment config so login/like/comment/upload throttling and view de-duplication use the real client IP.
- Make the Next revalidation endpoint fail closed: refuse requests when the secret is missing, compare in constant time, and require POST.
- Add a per-IP login bucket in addition to the IP+email bucket.
- Add production browser security headers (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and a report-only CSP start).
- Force HTTPS in production and document trusted-proxy/TLS termination.
- Refuse to run demo seeders when `CI_ENVIRONMENT=production`.
- Add a `security:check` Spark command that reports missing/short secrets, default admin credentials, and unsafe production settings.

Not included: backup automation (separate change), settings/brand consistency, content gaps, and ISR/cache.

## Capabilities

### New Capabilities

- `production-security`: credential rotation, trusted proxies, fail-closed revalidation, login throttling, browser headers, HTTPS enforcement, production seeder guards, and security preflight checks.

### Modified Capabilities

None.

## Impact

- Backend: `App\Commands\AdminPassword`, `App\Commands\SecurityCheck`, `Config\App`, `Config\Filters`, `AdminUserSeeder`, `DemoAiPostsSeeder`, `.env`/README.
- Frontend: `next.config.ts` headers, `src/app/api/revalidate/route.ts`.
- Tests for proxy parsing, seeder rejection, password command, revalidate behavior where testable.
