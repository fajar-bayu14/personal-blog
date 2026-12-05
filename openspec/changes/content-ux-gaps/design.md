# Design

## Context

The API already returns `featured_media`, media list/upload endpoints exist, and post create/update accepts `featured_media_id`. Tags have no schema/API, so `/tag/[slug]` currently calls a filtered endpoint that ignores `tag`.

## Decisions

### Featured media rendering

Create a small `FeaturedImage` component or use `next/image` with backend URL `url_path`. Because uploads are served through the frontend `/uploads` rewrite, a plain responsive `<img>` with explicit aspect ratio is simplest and avoids remote-pattern configuration. Use `object-cover`, border/shadow per DESIGN, and `loading="lazy"` except the article hero (`priority`/eager).

Card: 16:9 container. Detail: 16:9 or natural aspect with max height; use stored width/height to reserve space and prevent CLS.

### Editor featured media picker

Add a button that opens a dialog listing `/api/proxy/admin/media` with thumbnails and pagination (existing endpoint). Selection sets `featuredMediaId`; payload includes it. A clear button sends null. Reuse the Image dialog patterns but this is a single-select, not Markdown insertion.

### Admin pagination

Read `meta` from list responses. Add Previous/Next and page count to posts and comments pages. Keep the current filters and reset page to 1 when filters change.

### Tag route safety

Preferred short-term: remove tag chips/links and make `/tag/[slug]` return `notFound()` until tags are implemented. This avoids duplicate SEO pages. A later `tags-feature` change adds tables, APIs, UI, and tag archives.

## Risks

- **Images increase LCP** → lazy load cards, eager hero, reserve dimensions.
- **Media picker adds modal complexity** → single-select reuse of media API.
- **Tag removal changes navigation** → document; tags remain a planned feature.
- **No frontend test runner** → lint/build + manual image/pagination checks.

## Migration Plan

1. Add featured image rendering.
2. Add editor picker and payload field.
3. Add admin pagination.
4. Hide/disable tag archives.
5. Lint/build and manual checks.
