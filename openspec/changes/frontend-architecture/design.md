# Design: Frontend Architecture (`frontend/`)

## Context
- `PRD.md` defines a decoupled Headless CMS with CodeIgniter 4 on port `8080` and Next.js App Router + `shadcn/ui` in `frontend/`.
- `DESIGN.md` defines the Read-First Neubrutalism design system (zero border radius, `3px–4px` black/light borders, hard offset shadows, Warm Paper `#FFFBEB` / Deep Slate `#0F172A` surfaces, `Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono`).
- The backend is not yet running, so all server components and route handlers must gracefully handle connection refusal / offline backend without crashing SSR or `next build`.

## Decisions
1. **Next.js App Router + TypeScript + Tailwind CSS v4 (or v3 compatible with shadcn/ui)**:
   - Use `create-next-app` with `--ts --tailwind --eslint --app --src-dir` and initialize `shadcn/ui` (`npx shadcn@latest init`).
   - Install `lucide-react` and `next-themes` for icons and `.dark` class theme toggling.
2. **Backend Base URL & Safe Fetch Wrapper (`src/lib/api.ts`)**:
   - Default `BACKEND_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"`.
   - Export typed `apiFetch<T>()` that catches network errors gracefully and returns a structured fallback/offline state (`{ ok: false, offline: true }`) when port `8080` is unreachable, so pages render clean empty/offline states instead of 500 crashes.
   - Public pages use `export const dynamic = "force-dynamic"` or safe try/catch during ISR so `next build` never fails when backend `8080` is offline.
3. **BFF Auth & Proxy (`src/app/api/**`)**:
   - `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` manage `blog_access_token` and `blog_refresh_token` in `HttpOnly` cookies.
   - `/api/proxy/[...path]` forwards authenticated admin requests to `${BACKEND_URL}/api/v1/...` with `Authorization: Bearer <cookie>`.
   - `/api/revalidate` validates `REVALIDATE_SECRET` and calls `revalidatePath` / `revalidateTag`.
4. **Route Groups**:
   - `(public)` group for reader-facing pages (`/`, `/blog/[slug]`, `/category/[slug]`, `/tag/[slug]`, `/search`) with shared editorial Header, Footer, ThemeToggle, and Search trigger.
   - `admin` segment for CMS Dashboard (`/admin/login` standalone, `/admin/*` wrapped in responsive Neubrutalism `AdminSidebar` layout).
   - Metadata routes: `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/rss.xml/route.ts`.
