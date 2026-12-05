# Design

## Context

See `proposal.md`. Public post reads and view counting work without auth. The frontend already has BFF login/logout/me/proxy routes and HttpOnly cookie helpers, but the backend auth endpoints, users table, refresh route, proxy retry, and admin guard are missing.

## Goals / Non-Goals

**Goals:**

- PRD-aligned single-author JWT flow with short-lived access tokens.
- Revocable sessions and one-time refresh rotation.
- Browser never sees token values.
- Public reads stay anonymous.

**Non-Goals:**

- Multi-user roles, OAuth, password reset, 2FA.
- Post/category/media write endpoints; this change only provides the auth layer they will use.
- Token blacklist for access tokens.

## Decisions

### Two-token model

- **Access token**: JWT HS256, 15 minutes (`JWT_ACCESS_TTL=900`), claims `sub`, `email`, `type=access`, `iss`, `aud`, `iat`, `exp`. Signed with `JWT_SECRET` from `.env`; use `firebase/php-jwt` instead of hand-rolled crypto.
- **Refresh token**: 32 random bytes encoded as hex, returned once. Only `hash('sha256', $token)` is stored in `auth_refresh_tokens`, with `expires_at` seven days out and nullable `revoked_at`.
- Refresh rotates: the presented row is revoked and a new row/token is issued in the same transaction.
- Logout revokes the row; reuse of a revoked/expired/unknown token returns 401.

Alternatives rejected: stateless JWT refresh (cannot revoke on logout), CI4 sessions (PRD explicitly specifies JWT via BFF cookies, and BFF is server-to-server).

### Schema

`users`: `id`, `name`, `email` (unique), `password_hash`, `bio` nullable, `avatar_url` nullable, `created_at`, `updated_at`. Single author; no role column.

`auth_refresh_tokens`: `id`, `user_id` FK to `users.id` with `ON DELETE CASCADE`, `token_hash` unique, `expires_at`, `revoked_at` nullable, `created_at`. Index on `user_id`.

Passwords use `password_hash($password, PASSWORD_ARGON2ID)` (Argon2id is available) and `password_verify`.

### Backend auth components

- `App\Libraries\JwtService`: `issueAccessToken(user)` and `verifyAccessToken(string)`; throws a domain exception on invalid/expired tokens.
- `App\Libraries\AuthService`: shared service that authenticates credentials, issues/rotates/revokes refresh tokens, and holds the authenticated claims for the current request. Registered as `service('auth')` in `Config\Services`.
- `App\Filters\AuthFilter`: reads `Authorization: Bearer`, verifies, stores claims in `AuthService`, or returns the JSON 401 envelope. Alias `auth`, applied at route level so public routes stay open.
- `App\Controllers\Api\V1\Auth`: `login`, `refresh`, `me`, `logout`.
  - `login`: rate-limit check, lookup by email, `password_verify`, issue pair, return public user.
  - `refresh`: validate opaque token, rotate, return a new pair.
  - `me`: requires `auth`, returns the current user from the token subject.
  - `logout`: accepts the refresh token and revokes it; access token is not required so expired sessions can still log out.

`POST /auth/login` and `POST /auth/refresh` return `access_token`, `refresh_token`, `token_type: Bearer`, `expires_in`, and `user` on login. Errors use the existing envelope and never reveal whether the email exists.

### Login rate limiting

Use CI4 Throttler with key `login:` + `sha1(ip|lower(email))`, limit 5 per minute. The check runs before credential verification; when exhausted, return HTTP 429. This counts attempts, not only failures, which is simpler and safer.

### Frontend BFF

- Login keeps its current shape; it sets access cookie with `maxAge = expires_in` and refresh cookie with 7 days.
- New `/api/auth/refresh` reads the refresh cookie, calls the backend, rotates both cookies, and returns only success/user metadata.
- Proxy forwards the Bearer token. On a 401 it calls the same refresh helper once, sets the rotated cookies on the outgoing response, and retries the original request once. A failed refresh clears cookies and returns 401.
- Refresh is single-flight per Node process with a module-level promise, so parallel dashboard requests do not race the rotating refresh token. Multi-instance deployments would need a shared refresh lock or a short reuse grace window; single-host is the current target.
- `logout` sends the refresh cookie to the backend, then always clears both cookies.
- Non-GET requests to `/api/auth/*` and `/api/proxy/*` require an `Origin` equal to `NEXT_PUBLIC_SITE_URL`; otherwise 403 before any backend call. `SameSite=Lax` is the second layer.
- `admin/(dashboard)/layout.tsx` reads the access cookie and calls the backend `/auth/me` with `cache: no-store`. 401 redirects to `/admin/login`; other failures render an unavailable message instead of silently logging out.

### Seeder

`AdminUserSeeder` reads `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` (default `Admin`). Missing email/password throws a clear error. It inserts only when the email is absent; reruns do not reset the password. Password is hashed with Argon2id.

### Environment

Backend `.env` additions:

```dotenv
JWT_SECRET = <32+ random bytes>
JWT_ISSUER = my-blog-api
JWT_AUDIENCE = my-blog-frontend
JWT_ACCESS_TTL = 900
ADMIN_NAME = Admin
ADMIN_EMAIL = admin@myblog.dev
ADMIN_PASSWORD = change-me
```

Frontend already has `NEXT_PUBLIC_SITE_URL` for Origin checks.

## Risks / Trade-offs

- **Access tokens stay valid until expiry (15 min) after logout** → short TTL bounds the window; refresh revocation is immediate.
- **Rotating refresh race in parallel requests** → single-flight refresh in the BFF; shared lock needed if multiple frontend instances are added.
- **JWT secret rotation logs everyone out** → acceptable; document the operational step.
- **Throttler uses file cache by default** → per-host limits; switch to a shared cache handler when scaling.
- **Admin layout guard adds one backend call per navigation** → acceptable for a low-traffic CMS; keeps validation server-side.
- **Seeder does not update an existing password** → changing the admin password requires a deliberate update/reset flow later.
- **No frontend automated test runner** → verify with `npm run lint`, `npm run build`, and manual BFF smoke tests.

## Migration Plan

1. Add `firebase/php-jwt` and environment values.
2. Run user and refresh-token migrations; seed the admin.
3. Add JWT/Auth services, filter, controller, routes, tests.
4. Add BFF refresh, proxy retry/Origin checks, admin guard, logout revocation.
5. Smoke-test login → cookie → me → refresh rotation → logout → 401; confirm public reads still work without a token.
