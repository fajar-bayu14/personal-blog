# Proposal

## Why

Admin and write operations have no authentication, while the frontend BFF already expects `/api/v1/auth/login`, `/auth/me`, and JWT cookies. Public reads must stay public for readers, SEO, sitemap, and RSS; only admin reads and writes need protection. The PRD already specifies a single-author JWT flow via HttpOnly BFF cookies.

## What Changes

- Add a `users` table for the single admin author with unique email and password hash.
- Add a refresh-token table storing only hashed tokens, expiry, and revocation.
- Add JWT access tokens (short-lived, HS256) and opaque rotating refresh tokens.
- Add `/api/v1/auth/login`, `/auth/refresh`, `/auth/me`, and `/auth/logout` with the existing JSON envelope.
- Add an `auth` filter that validates Bearer access tokens and returns JSON 401 when missing, invalid, or expired.
- Rate-limit login attempts with the CI4 Throttler.
- Add an env-driven admin seeder.
- Wire the frontend BFF: refresh route, proxy auto-refresh-and-retry, admin dashboard guard, logout revocation, and Origin checks for state-changing requests.
- Keep every public post read and the view endpoint unauthenticated.

Not included: post/category/media write endpoints, roles/multi-user, OAuth, password reset, 2FA, and email verification.

## Capabilities

### New Capabilities

- `admin-auth`: backend user storage, JWT access tokens, rotating refresh tokens, login rate limiting, protected routes, and logout.
- `admin-session`: frontend HttpOnly cookie lifecycle, BFF refresh/retry, admin route guard, CSRF origin check, and public-read behavior.

### Modified Capabilities

None.

## Impact

- `backend/composer.json` + `composer.lock` (`firebase/php-jwt`).
- New migrations for `users` and `auth_refresh_tokens`.
- `backend/app/Libraries/`, `backend/app/Filters/`, `backend/app/Controllers/Api/V1/Auth.php`, `backend/app/Config/Routes.php`, `backend/app/Config/Services.php`.
- `backend/app/Database/Seeds/AdminUserSeeder.php`, `.env`.
- `frontend/src/app/api/auth/refresh/route.ts`, `frontend/src/app/api/proxy/[...path]/route.ts`, `frontend/src/app/api/auth/logout/route.ts`, `frontend/src/app/admin/(dashboard)/layout.tsx`, shared auth helpers.
- Backend auth tests; frontend verified with lint/build and manual smoke.
