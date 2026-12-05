# Proposal

## Why

The CMS post editor already has the SEO fields, but authors must fill them manually, the slug input is editable, and there is no way to insert an image from the Markdown toolbar. Markdown images also fail to load because `/uploads/...` URLs resolve to the frontend origin instead of the backend.

## What Changes

- Generate the slug from the title, hide the editable input, and show a read-only URL preview. Keep the existing slug when editing.
- Auto-fill `meta_title`, `meta_description`, `canonical_url`, and `og_image_url` from the title, excerpt, Markdown content, and first inserted image.
- Only auto-fill fields the author has not edited; add a "Regenerate SEO" action to force a refresh.
- Add an Image toolbar action that opens a small dialog for URL + alt text and inserts `![alt](url)` at the cursor.
- Set `og_image_url` from the inserted image when it is still empty.
- Proxy `/uploads/*` to the backend and render Markdown images responsively with lazy loading and alt text.
- Keep `content_md` as the storage format; no Tiptap dependency.

Not included: the backend admin post CRUD endpoints (save still depends on them), media upload/list API, and a media-library picker. The image dialog accepts a URL for now; the picker can reuse it later.

## Capabilities

### New Capabilities

- `post-editor-assist`: slug generation, automatic SEO metadata, toolbar image insertion, and Markdown image rendering for the CMS editor.

### Modified Capabilities

None.

## Impact

- `frontend/src/components/admin/post-editor.tsx`
- `frontend/src/components/public/markdown-renderer.tsx`
- `frontend/src/lib/seo.ts` (new pure helpers)
- `frontend/src/components/admin/image-insert-dialog.tsx` (new)
- `frontend/next.config.ts` (uploads rewrite)
- No backend changes.
