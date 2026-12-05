# Tasks: Frontend Architecture (`frontend/`)

- [x] 1. Initialize Next.js App Router + TypeScript + Tailwind CSS + `shadcn/ui` in `frontend/` and configure `.env.example` / `.env.local` for backend port `8080`
- [x] 2. Configure Read-First Neubrutalism CSS tokens, `Space Grotesk` / `Plus Jakarta Sans` / `JetBrains Mono` fonts, `ThemeProvider`, and Neubrutalism `shadcn/ui` components
- [x] 3. Implement `/api/v1` TypeScript types (`src/types/api.ts`), safe backend client (`src/lib/api.ts`), and BFF Route Handlers (`/api/auth/*`, `/api/proxy/[...path]`, `/api/revalidate`)
- [x] 4. Build Public Blog architecture (`(public)` layout, `/`, `/blog/[slug]`, `/category/[slug]`, `/tag/[slug]`, `/search`, `loading.tsx` skeletons, `<Suspense>` boundaries, SEO routes `sitemap.ts`, `robots.ts`, `rss.xml`)
- [x] 5. Build CMS Dashboard architecture (`/admin/login`, `/admin` overview, `/admin/posts`, `/admin/posts/new`, `/admin/posts/[id]/edit` with Markdown editor + live SERP preview, `/admin/media`, `/admin/categories`, `/admin/tags`, `/admin/settings`, and `loading.tsx` skeletons)
- [x] 6. Verify `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass cleanly without a live backend
