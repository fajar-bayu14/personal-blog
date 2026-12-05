# Design

## Context

See `proposal.md`. The frontend already sets `metadataBase` from `NEXT_PUBLIC_SITE_URL`, exposes article JSON-LD, and serves `robots.txt` plus a sitemap. The live audit found four gaps: the homepage has no page-level metadata, article metadata depends on optional fields, archive metadata is slug-only, and the sitemap omits content and categories.

Site settings already provide `site_name`, `site_description`, `site_tagline`, `default_og_image`, and author fields. Category records have `name` and `description`; tags have `name` and `slug`.

## Goals / Non-Goals

**Goals:**

- Produce complete metadata from existing settings/content without new API fields.
- Keep metadata generation server-side and cache-friendly.
- Make the sitemap reflect published content and invalidate with existing revalidation.

**Non-Goals:**

- New OG image generation, image CDN, or social preview rendering.
- Google Analytics, Search Console automation, or content creation.
- Admin SEO UI changes; existing fields remain the source of truth.

## Decisions

### Shared metadata helpers

Add `src/lib/metadata.ts` for absolute URL resolution, image fallback selection, and metadata builders. Pages call it from `generateMetadata` instead of duplicating field fallback rules. This keeps homepage, article, and archive behavior consistent.

Alternative: inline metadata per page. Rejected because the fallback rules would drift.

### Homepage metadata from settings

Add `generateMetadata` to `src/app/(public)/page.tsx`. It fetches `getSiteSettings()` and returns an absolute title, description, canonical `/`, Open Graph (`website`, site name, image), and Twitter card. The existing root layout remains the default for pages without their own metadata.

### Article fallbacks

`generateMetadata` for `/blog/[slug]` will resolve:

- canonical: `post.canonical_url` or `${siteUrl}/blog/${slug}`
- description: `meta_description` or excerpt
- image: `og_image_url` or `featured_media.url_path` or `default_og_image`
- Open Graph: `type: article`, `url`, `siteName`, `locale`, published time
- Twitter: `summary_large_image` when an image exists

`noindex` continues to emit `robots: { index: false, follow: true }`. The article body performs one cached `getSiteSettings()` call in parallel with the post fetch so JSON-LD can fall back to the configured author and site identity.

### Structured data

Article JSON-LD is extended with `image`, `url`, `mainEntityOfPage`, and `publisher` (`Organization`). The homepage adds a `WebSite` object with a `SearchAction` and an `Organization` publisher. Values come from site settings; missing optional values are omitted rather than emitted empty.

### Archive metadata

Category metadata fetches `getCategories()`, finds the requested slug, and uses the real name/description. Tag metadata fetches `getTags()` and uses the tag name. Both emit canonical archive URLs. If the taxonomy lookup fails, the existing slug fallback remains.

### Search is noindex

Because `search/page.tsx` is a client component, add `src/app/(public)/search/layout.tsx` with `robots: { index: false, follow: true }` and a canonical `/search`. The sitemap does not include search.

### Sitemap coverage and refresh

`src/app/sitemap.ts` adds categories with `posts_count > 0` and keeps tags with published posts. Add `export const dynamic = "force-dynamic"` so a build that runs before the backend cannot freeze an empty sitemap. Existing backend post/category/tag notifications still invalidate the `posts`, `categories`, and `tags` tags used by the underlying fetches.

Alternative: `revalidate = 300`. Rejected because the build can run without the backend and serve an empty prerendered sitemap for the first revalidation window, which also makes E2E verification unreliable.

### Testing

Add a Playwright SEO spec that checks:

- homepage title/description/canonical/OG
- seeded article canonical and OG image fallback
- `/search` noindex
- sitemap includes the seeded post, category, and tag, and excludes `/search` and `/admin`

Existing backend tests are unaffected.

## Risks / Trade-offs

- **Duplicate fetches between `generateMetadata` and the page** → both use Next's cached fetches; acceptable for a small blog.
- **Relative image URLs** → resolve against `NEXT_PUBLIC_SITE_URL` before emitting metadata/JSON-LD.
- **Stale sitemap after publish** → 300-second revalidation plus existing tag revalidation; manual purge remains available.
- **Generic archive descriptions when category description is empty** → fall back to a slug-based description rather than emitting an empty tag.
- **Title template duplication** → use an absolute title on the homepage and the existing `%s | site` template elsewhere.

## Migration Plan

1. Add metadata helpers and page-level metadata.
2. Extend article metadata/JSON-LD and archive metadata.
3. Add search noindex and sitemap categories/revalidation.
4. Run lint/build and Playwright, then rewrite the deployed frontend and purge the sitemap cache.

Rollback: revert the frontend commit and rebuild. No database or API migration is involved.
