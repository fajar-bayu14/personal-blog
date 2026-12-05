# Tasks

## 1. Schema

- [x] 1.1 Add `tags` migration with unique slug; verify duplicate slug rejection and timestamps.
- [x] 1.2 Add `post_tags` migration with composite unique and cascade FKs; verify deleting post/tag removes joins.

## 2. Public API

- [x] 2.1 Add `GET /api/v1/tags` with published counts; verify counts exclude drafts.
- [x] 2.2 Batch-load tags for post list/detail and add `tags` to `PostPresenter`; verify responses include tags.
- [x] 2.3 Implement `tag` filtering on `GET /api/v1/posts`; verify unknown tag returns an empty page and published-only results.

## 3. Admin API

- [x] 3.1 Add authenticated tag create/update/delete with unique slug and stable slug on update; verify 401, duplicate name/slug, and delete.
- [x] 3.2 Accept and validate `tag_ids` in admin post create/update and sync `post_tags` transactionally; verify valid assignment, replacement, invalid id 422, and no partial write.

## 4. Frontend

- [x] 4.1 Wire the admin tags page create/delete to the new endpoints.
- [x] 4.2 Add tag multi-select to the post editor and include `tag_ids`; verify selected tags appear in post detail.
- [x] 4.3 Restore tag links on cards/detail and the `/tag/[slug]` archive with metadata/empty/offline states.
- [x] 4.4 Add tag archives to the sitemap; verify only tags with published posts appear.

## 5. Verification

- [x] 5.1 Run backend tests, frontend lint/build, and smoke create tag → assign to post → public archive/filter.
- [x] 5.2 Update READMEs for tag endpoints and archive behavior.

## Workflow follow-up

- Archive the change with `openspec archive tags-feature` after review.
