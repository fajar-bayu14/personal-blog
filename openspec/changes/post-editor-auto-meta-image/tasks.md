# Tasks

## 1. Editor helpers and image dialog

- [x] 1.1 Add `frontend/src/lib/seo.ts` with `slugify`, `truncateAtWord`, `stripMarkdown`, `buildMetaTitle`, `buildMetaDescription`, `buildCanonicalUrl`, and `firstMarkdownImage`; verify `npm run build` type-checks them and manual checks cover diacritics, punctuation, long text, and Markdown stripping.
- [x] 1.2 Add `frontend/src/components/admin/image-insert-dialog.tsx` with URL and alt fields, empty/invalid URL validation, and an insert callback; verify the dialog rejects empty/invalid URLs and returns sanitized alt text.

## 2. Editor behavior

- [x] 2.1 Refactor `frontend/src/components/admin/post-editor.tsx` to remove the editable slug input, keep a hidden slug, show a read-only URL preview, and preserve the slug when editing; verify a new title updates the slug and an edited post keeps its old slug.
- [x] 2.2 Wire auto-fill for `meta_title`, `meta_description`, `canonical_url`, and `og_image_url` with touched flags plus a "Regenerate SEO" action; verify manual edits are not overwritten and regenerate rebuilds all values.
- [x] 2.3 Add the Image toolbar button and insertion flow so `![alt](url)` is inserted at the cursor with focus restored, and set the OG image only when untouched.

## 3. Rendering and integration

- [x] 3.1 Add an `img` component to `frontend/src/components/public/markdown-renderer.tsx` with alt text, lazy loading, responsive max width, and article styling; verify a Markdown image renders in the live preview.
- [x] 3.2 Add the `/uploads/:path*` rewrite in `frontend/next.config.ts` to the backend; verify `/uploads/demo/ai-agent.jpg` loads from the frontend origin.
- [x] 3.3 Document the editor behavior, URL-only image insertion, and the pending admin CRUD dependency in `frontend/README.md`.

## 4. Verification

- [x] 4.1 Run `npm run lint` and `npm run build` in `frontend/`; verify both pass.
- [x] 4.2 Manually verify a new post title fills slug/meta, manual metadata survives later title edits, regenerate refreshes everything, an image inserts at the cursor, an empty URL is rejected, and a seeded upload image displays in the preview.

## Workflow follow-up

- Archive the change with `openspec archive post-editor-auto-meta-image` after review.
