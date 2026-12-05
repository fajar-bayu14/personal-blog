# Tasks

## 1. Credentials

- [x] 1.1 Add `App\Commands\AdminPassword` to update an existing admin password with Argon2id; verify the old password stops working and no plaintext is printed.
- [x] 1.2 Harden `AdminUserSeeder`: require email, minimum 12 chars, reject known defaults, and report create-vs-existing clearly; verify tests for weak, missing, and valid passwords.

## 2. Proxy and throttling

- [x] 2.1 Parse `TRUSTED_PROXIES` into `Config\App::$proxyIPs`; verify direct and proxied IP behavior with unit-level config tests.
- [x] 2.2 Add a per-IP login bucket (20/min) beside the IP+email bucket (5/min); verify email rotation still hits 429.

## 3. Revalidation

- [x] 3.1 Make `frontend/src/app/api/revalidate/route.ts` fail closed when the secret is missing, compare timing-safely, and reject non-POST; verify missing/wrong/correct cases manually.

## 4. Headers and production guards

- [x] 4.1 Add frontend security headers with production-only HSTS and report-only CSP; verify with curl.
- [x] 4.2 Set HTTPS enforcement from environment and document TLS/proxy termination; verify production config path.
- [x] 4.3 Guard `DemoAiPostsSeeder` against production; verify it aborts before writes.

## 5. Preflight and verification

- [x] 5.1 Add `php spark security:check` reporting unsafe secrets/config without printing values; verify non-zero exit on local/default config.
- [x] 5.2 Update backend/frontend README security/deploy sections.
- [x] 5.3 Run backend tests, frontend lint/build, and curl checks for headers/revalidate/login throttling.

## Workflow follow-up

- Archive the change with `openspec archive production-security-hardening` after review.
