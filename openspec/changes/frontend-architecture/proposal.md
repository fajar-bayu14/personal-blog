# Proposal: Frontend Architecture (`frontend/`)

## Why
The Personal Blog & Headless CMS requires a decoupled Next.js App Router + `shadcn/ui` frontend in `frontend/` that consumes the CodeIgniter 4 REST API (`/api/v1`) running on port `8080`. Because the backend is still being built, the frontend architecture must be established first with typed API contracts, BFF cookie-based auth/proxy routes, ISR revalidation endpoints, Read-First Neubrutalism design tokens (`DESIGN.md`), and complete route/skeleton scaffolding—without requiring live backend fetches at build time.

## What Changes
- Initialize `frontend/` with Next.js (App Router, TypeScript, Tailwind CSS) and `shadcn/ui` (New York / zero-radius Neubrutalism customization).
- Configure backend API integration targeting `http://localhost:8080` via `NEXT_PUBLIC_API_URL` / `BACKEND_API_URL` with typed envelopes, DTOs, and safe fallback/mock-ready boundaries when the backend is unavailable.
- Implement BFF Route Handlers (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/proxy/[...path]`, `/api/revalidate`) for `HttpOnly` JWT cookie management and on-demand ISR cache invalidation.
- Apply `DESIGN.md` Read-First Neubrutalism tokens (`--nb-paper`, `--nb-surface`, `--nb-yellow`, `--nb-blue`, `--nb-black`, dark mode `.dark`, `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) and `shadcn/ui` component variants.
- Scaffold Public Blog routes (`/`, `/blog/[slug]`, `/category/[slug]`, `/tag/[slug]`, `/search`, `/sitemap.xml`, `/robots.txt`, `/rss.xml`) with `loading.tsx` skeletons and `<Suspense>` boundaries.
- Scaffold CMS Admin Dashboard routes (`/admin/login`, `/admin`, `/admin/posts`, `/admin/posts/new`, `/admin/posts/[id]/edit`, `/admin/media`, `/admin/categories`, `/admin/tags`, `/admin/settings`) with `shadcn/ui` sidebar, Markdown editor + live SERP preview architecture, and skeleton states.

## Impact
- Creates the `frontend/` workspace directory.
- Leaves `backend/` untouched.
- Establishes the frontend contract and UI architecture ready to connect to `http://localhost:8080/api/v1` once backend endpoints are live.
