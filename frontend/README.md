# Blog Frontend

Next.js App Router frontend for the personal blog and CMS. It consumes the CodeIgniter API at `http://localhost:8080/api/v1`.

## Environment

Copy `.env.example` to `.env.local`:

```dotenv
BACKEND_API_URL=http://localhost:8080
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_SITE_URL=http://localhost:3000
REVALIDATE_SECRET=dev-revalidate-secret-change-me
```

`NEXT_PUBLIC_SITE_URL` must match the browser origin. The BFF rejects state-changing requests whose `Origin` does not match it.

## Commands

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Authentication flow

```
POST /api/auth/login (BFF)
  -> backend /auth/login
  -> access + refresh tokens set as HttpOnly, SameSite=Lax cookies
  -> browser receives only the public user

/api/proxy/* (BFF)
  -> forwards the access token as Bearer
  -> on 401, refreshes once, rotates cookies, retries once

/admin/*
  -> server layout calls /auth/me
  -> 401 redirects to /admin/login
```

Public blog reads call the backend without a token. Tokens are never exposed to client JavaScript or `localStorage`.

## Structure

- `src/app/(public)/` — public blog routes.
- `src/app/admin/` — CMS dashboard and login.
- `src/app/api/auth/` — BFF login, logout, refresh, and current-user routes.
- `src/app/api/proxy/` — authenticated proxy with refresh-and-retry.
- `src/lib/api.ts` — public API client and DTO fetch helpers.
- `src/lib/auth-server.ts` — server-only cookie, refresh, and session helpers.
