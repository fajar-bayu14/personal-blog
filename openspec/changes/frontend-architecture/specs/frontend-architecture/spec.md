# Frontend Architecture Specification

## ADDED Requirements

### Requirement: Backend Port 8080 Configuration & Non-Blocking Build
The frontend MUST default its backend API base URL to `http://localhost:8080` (`BACKEND_API_URL` / `NEXT_PUBLIC_API_URL`) and MUST NOT fail `next build` or static rendering when the backend is offline or unreachable.

#### Scenario: Environment defaults to port 8080
- **WHEN** `BACKEND_API_URL` is not explicitly overridden in `.env.local`
- **THEN** the API client resolves backend requests to `http://localhost:8080/api/v1`

#### Scenario: Build succeeds without live backend
- **WHEN** `npm run build` executes while port `8080` is not listening
- **THEN** the build completes cleanly without throwing unhandled fetch errors during static generation

### Requirement: Typed `/api/v1` Contract & BFF Auth Proxy
The frontend MUST define TypeScript types matching the PRD `/api/v1` envelope (`success`, `message`, `data`, `meta`, `errors`) and provide Next.js BFF route handlers (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/proxy/[...path]`) that store JWT tokens in `HttpOnly; SameSite=Lax` cookies.

#### Scenario: BFF login sets HttpOnly cookie
- **WHEN** a client posts credentials to `/api/auth/login`
- **THEN** the route handler forwards credentials to `http://localhost:8080/api/v1/auth/login` and stores the returned token in an `HttpOnly` cookie

### Requirement: On-Demand ISR Revalidation Endpoint
The frontend MUST expose `POST /api/revalidate` accepting a shared secret and target `slug`/`tags` to purge Next.js cache entries when triggered by the backend.

#### Scenario: Valid secret triggers revalidation
- **WHEN** `POST /api/revalidate` is called with a matching `REVALIDATE_SECRET`
- **THEN** Next.js `revalidatePath` / `revalidateTag` is invoked and returns HTTP `200`

### Requirement: Read-First Neubrutalism Design System & `shadcn/ui`
The frontend MUST implement the `DESIGN.md` color tokens, typography (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`), zero-radius borders/shadows, light/dark mode toggle (`PUB-07`), and `shadcn/ui` base components (`Button`, `Card`, `Input`, `Textarea`, `Badge`, `Table`, `Dialog`, `Sheet`, `Skeleton`, `Tabs`, `Separator`).

#### Scenario: Theme toggle switches light and dark tokens
- **WHEN** a reader activates the theme toggle
- **THEN** the `<html>` element toggles `.dark` and switches between Warm Paper (`#FFFBEB`) and Deep Slate (`#0F172A`)

### Requirement: Public Blog & CMS Route Architecture with Skeletons
The frontend MUST provide App Router pages and `loading.tsx` skeletons for Public Blog (`/`, `/blog/[slug]`, `/category/[slug]`, `/tag/[slug]`, `/search`, `/sitemap.xml`, `/robots.txt`, `/rss.xml`) and CMS Dashboard (`/admin/login`, `/admin`, `/admin/posts`, `/admin/posts/new`, `/admin/posts/[id]/edit`, `/admin/media`, `/admin/categories`, `/admin/tags`, `/admin/settings`).

#### Scenario: Every primary route has a matching skeleton
- **WHEN** a user navigates to `/`, `/blog/[slug]`, `/category/[slug]`, or `/admin/*`
- **THEN** a route-level `loading.tsx` skeleton matching the layout geometry is rendered
