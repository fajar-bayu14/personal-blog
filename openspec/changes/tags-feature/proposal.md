# Proposal

## Why

Tags are exposed in the public UI, admin navigation, and `Post` type, but there are no tag tables or endpoints. The tag archive route was removed to avoid serving every post as tagged content. This change implements the missing taxonomy end to end.

## What Changes

- Add `tags` (unique slug) and `post_tags` (composite key, cascade FKs).
- Add public `GET /api/v1/tags` with published post counts.
- Include a post's tags in list/detail responses and support `tag` filtering on `GET /posts`.
- Add authenticated tag create/update/delete endpoints.
- Accept `tag_ids` on admin post create/update and sync `post_tags` transactionally.
- Add tag selection to the post editor.
- Restore tag links on article cards/detail and a real `/tag/[slug]` archive.
- Add tag archives to the sitemap and cover the flow with tests.

Not included: tag merging/renaming with redirects, tag-specific SEO overrides, FTS5 search (separate change), and tag follow/subscription.

## Capabilities

### New Capabilities

- `tag-taxonomy`: tag storage, post-tag relations, public filtering/detail, admin CRUD, editor assignment, and tag archive pages.

### Modified Capabilities

None.

## Impact

- Migrations for `tags` and `post_tags`.
- Public/admin tag controllers, post controller/presenter changes, routes.
- Frontend admin tags page, post editor, article card/detail, tag archive, sitemap, types/API.
- Backend feature tests; frontend lint/build and manual checks.
