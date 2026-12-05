# Proposal

## Why

The deployed blog currently renders only a static title and description on the homepage, with no canonical, Open Graph, or Twitter metadata. Article metadata relies entirely on optional per-post SEO fields, category/tag archives use slug-only metadata, and the sitemap only contains static pages. This limits search visibility and produces poor link previews even though the CMS already stores enough data to generate complete metadata.

## What Changes

- Generate homepage metadata from `SiteSettings` (site name, description, canonical, Open Graph, Twitter, and default OG image).
- Add canonical, Open Graph, Twitter, and image fallbacks for article pages, including if a post has no custom SEO fields.
- Extend article JSON-LD with `image`, `url`, `mainEntityOfPage`, and publisher information.
- Generate category and tag archive metadata from API data instead of slug-only text.
- Mark the search page `noindex` and keep it out of the sitemap.
- Add category archives to the sitemap and make the sitemap revalidate so published posts and tags appear without a rebuild.
- Add `WebSite`/`Organization` JSON-LD to the public homepage.

Not included: Google Analytics/Search Console setup, content creation, performance/Core Web Vitals work, and automatic social-image generation.

## Capabilities

### New Capabilities

- `seo-metadata`: canonical URLs, Open Graph/Twitter metadata, article and homepage structured data, archive metadata, and sitemap coverage for public pages.

### Modified Capabilities

None.

## Impact

- Frontend metadata and JSON-LD in `src/app/(public)/`, `src/app/(public)/blog/[slug]/page.tsx`, and related layouts.
- `src/app/sitemap.ts` and a small server metadata file for `/search`.
- No database, API, or dependency changes.
- Frontend lint/build and existing Playwright E2E must continue to pass.
