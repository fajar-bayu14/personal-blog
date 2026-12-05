# Tasks

## 1. Shared metadata and homepage

- [x] 1.1 Add `src/lib/metadata.ts` with absolute-URL, image-fallback, and metadata builders; verify it is imported without TypeScript errors via `npx tsc --noEmit`.
- [x] 1.2 Add homepage `generateMetadata` driven by `SiteSettings` plus `WebSite`/`Organization` JSON-LD; verify the rendered page contains the configured title, description, canonical, OG image, and structured data.

## 2. Article metadata and structured data

- [x] 2.1 Add article canonical, description, image, Open Graph, and Twitter fallbacks; verify an article without custom SEO fields emits `/blog/<slug>`, its excerpt, and an available fallback image.
- [x] 2.2 Extend Article JSON-LD with `image`, `url`, `mainEntityOfPage`, and publisher; verify the JSON is valid and includes the article URL and publisher.

## 3. Archive and search metadata

- [x] 3.1 Generate category metadata from the category name/description and canonical archive URL; verify a known category uses its real name instead of the slug.
- [x] 3.2 Generate tag metadata from the tag name and canonical archive URL; verify a known tag uses its real name.
- [x] 3.3 Add a server metadata layout for `/search` with `noindex, follow`; verify the search response contains the noindex directive.

## 4. Sitemap and browser coverage

- [x] 4.1 Add categories and dynamic generation to the sitemap, and seed one tag plus post-tag relation in `E2eContentSeeder`; verify the sitemap includes published posts, categories, and tags while excluding drafts, search, admin, and API URLs.
- [x] 4.2 Add `frontend/e2e/seo.spec.ts` covering homepage metadata, article canonical/OG, search noindex, and sitemap coverage; verify with `npx playwright test e2e/seo.spec.ts`.

## 5. Integration verification

- [x] 5.1 Run `npm run lint`, `npm run build`, and the full Playwright suite; verify existing public, admin, tag, and E2E checks still pass.
- [x] 5.2 Verify the built site with `curl` for canonical/OG/Twitter tags, `/sitemap.xml` coverage, and `/search` noindex before considering the change complete.

## Workflow follow-up

- After deployment, purge Cloudflare cache for `/`, `/sitemap.xml`, and article URLs, then request indexing in Google Search Console.
- Archive the change with `openspec archive seo-metadata-completeness` after review.
