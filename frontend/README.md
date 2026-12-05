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

`REVALIDATE_SECRET` is required for `/api/revalidate`; the route returns 503 when it is missing and 401 on a wrong secret. Production responses include HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and a report-only CSP.

See [`docs/deploy.md`](../docs/deploy.md) for the production deployment, backup/restore, smoke, monitoring, and rollback runbook.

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

## Post editor helpers

- The slug is derived from the title, kept in a hidden field, and shown as a read-only URL. Editing an existing post keeps its original slug.
- `meta_title`, `meta_description`, `canonical_url`, and `og_image_url` auto-fill only while their field is untouched. "Regenerate SEO" rebuilds them from the current title, excerpt, content, slug, and first Markdown image.
- The Image toolbar action opens Upload and URL tabs. Upload sends multipart data to `/api/proxy/admin/media`, stores the image through the backend, and inserts `![alt](/uploads/media/...)`. URL insertion accepts `http(s)` URLs or `/uploads/...`.
- Uploaded media lives outside the webroot and is served through the backend media route; the frontend rewrites `/uploads/media/*` to it. Demo images keep using `/uploads/demo/*`.
- Use **Pilih Media** in the editor to pick an existing upload or open the Media Library.
- `/uploads/*` is rewritten to the backend, so seeded media renders from the frontend origin.

Saving now uses the admin posts CRUD endpoints. The editor sends the selected `category_id` and `tag_ids`; the backend generates the slug and only accepts `draft`/`published`. Public search uses FTS5 and tag archives are live; scheduled publishing is not implemented yet.

## Structure

- `src/app/(public)/` — public blog routes.
- `src/app/admin/` — CMS dashboard and login.
- `src/app/api/auth/` — BFF login, logout, refresh, and current-user routes.
- `src/app/api/proxy/` — authenticated proxy with refresh-and-retry.
- `src/app/admin/comments` — comment moderation queue.
- `src/app/(public)/tag/[slug]` — tag archive.
- `src/components/public/like-button.tsx` — one-way like button.
- `src/components/public/comments-section.tsx` — approved comments and submission form.
- `src/lib/api.ts` — public API client and DTO fetch helpers.
- `src/lib/auth-server.ts` — server-only cookie, refresh, and session helpers.

## Browser E2E

The Playwright suite lives in `e2e/` and uses a dedicated SQLite database, never `backend/writable/database/blog.db`:

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

`playwright.config.ts` starts the backend on `127.0.0.1:8080` and the frontend on `localhost:3000`, runs `scripts/e2e-setup.sh`, then seeds `e2e@example.com` / `E2e-Password-2026!`. Override ports with `E2E_BACKEND_PORT` and `E2E_FRONTEND_PORT`; if you override them, build with matching `BACKEND_API_URL` and `NEXT_PUBLIC_SITE_URL`. Traces, screenshots, and videos are kept in `test-results/` on failure.
