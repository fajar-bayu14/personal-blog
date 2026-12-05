# Tasks

## 1. Users and refresh tokens

- [x] 1.1 Add `backend/app/Database/Migrations/2026-12-05-000005_CreateUsers.php` with unique email and password hash; verify a database test reads the columns and rejects a duplicate email.
- [x] 1.2 Add `backend/app/Database/Migrations/2026-12-05-000006_CreateAuthRefreshTokens.php` with user FK cascade, unique token hash, expiry, and revocation; verify tests reject a duplicate hash and delete tokens when the user is deleted.
- [x] 1.3 Add `backend/app/Database/Seeds/AdminUserSeeder.php` reading `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME`, hashing with Argon2id and skipping existing emails; verify a test hashes the password, rejects missing config, and does not duplicate on rerun.

## 2. JWT and auth endpoints

- [x] 2.1 Add `firebase/php-jwt`, JWT environment values, and `backend/app/Libraries/JwtService.php`; verify unit tests issue and verify a token, reject tampering, and reject an expired token.
- [x] 2.2 Add `backend/app/Libraries/AuthService.php` and `backend/app/Controllers/Api/V1/Auth.php` for login, refresh, me, and logout; register routes; verify feature tests cover success, wrong password, refresh rotation, reuse rejection, logout revocation, and the 429 rate limit.
- [x] 2.3 Add `backend/app/Filters/AuthFilter.php` and the `auth` alias, applying it to protected routes; verify mine returns 401 without/with invalid token, 200 with a valid token, and public `GET /api/v1/posts` still works without a token.

## 3. Frontend BFF

- [x] 3.1 Add `frontend/src/app/api/auth/refresh/route.ts` that reads the refresh cookie, calls the backend, rotates both cookies, and returns only public data; verify with curl and cookie inspection.
- [x] 3.2 Update `frontend/src/app/api/proxy/[...path]/route.ts` to retry once after a 401 refresh, attach rotated cookies, and enforce the same-origin `Origin` check for non-GET requests; verify a same-origin write forwards and a cross-origin write returns 403 without calling the backend.
- [x] 3.3 Update `frontend/src/app/api/auth/logout/route.ts` to revoke the refresh token before clearing cookies, and guard `frontend/src/app/admin/(dashboard)/layout.tsx` with a server-side `/auth/me` check redirecting 401 to `/admin/login`; verify unauthenticated `/admin` redirects and logout clears cookies.
- [x] 3.4 Run `npm run lint` and `npm run build` in `frontend/`; verify both pass.

## 4. Integration and docs

- [x] 4.1 Run `php spark migrate` and `php spark db:seed AdminUserSeeder`; smoke-test backend login, me, refresh rotation, logout, and a 401 after logout with curl; verify no token or hash appears in responses.
- [x] 4.2 Document JWT environment values, admin seeding, endpoint behavior, token TTLs, BFF cookie flow, and public-read rule in `backend/README.md` and `frontend/README.md`; verify commands match the implementation.
- [x] 4.3 Run the full backend PHPUnit suite and confirm auth, post, schema, seeder, and foundation tests pass together.

## Workflow follow-up

- Archive the change with `openspec archive admin-jwt-auth` after review.
