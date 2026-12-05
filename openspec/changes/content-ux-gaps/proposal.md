# Proposal

## Why

Some P1 content gaps remain: featured images are stored but never shown, the editor cannot choose a featured media item, admin lists only show the first 20 rows, and tag archives misleadingly show all posts because tags are not implemented.

## What Changes

- Render `featured_media` on article cards and the article hero, with explicit dimensions/alt.
- Add a featured-media picker to the editor using the existing admin media list; send `featured_media_id`.
- Add pagination controls to admin posts and comment moderation pages.
- Stop serving misleading tag archives until tags are implemented: hide tag links and return a clear empty/404 state, or remove tag routes/links from public navigation. No fake “all posts” archives.
- Keep category archives and related posts unchanged.

Not included: implementing tags/post_tags/FTS5 (separate feature change), comment threading, and scheduled publishing.

## Capabilities

### New Capabilities

- `content-ux-gaps`: featured media presentation/selection, admin pagination, and safe tag-route behavior until tags exist.

### Modified Capabilities

None.

## Impact

- Frontend article card/detail, editor, admin posts/comments pages, tag page/header/cards.
- Post API already returns `featured_media`; no schema change.
- Tests: frontend lint/build and manual checks; backend unchanged.
