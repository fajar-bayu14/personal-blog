# Design

## Context

See `proposal.md`. The editor is a client component with local state, a Markdown textarea, a live preview, and SEO fields. `content_md` is the storage contract. The backend admin post CRUD and media APIs do not exist yet, so this change improves authoring behavior only; saving still needs a later backend change.

## Goals / Non-Goals

**Goals:**

- Zero ambiguity for the author about the slug.
- Useful SEO defaults without fighting manual edits.
- Image insertion that stays plain Markdown.
- Seeded `/uploads` images render in the frontend preview and published article.

**Non-Goals:**

- Backend CRUD, media upload/list, media picker, Tiptap, automatic image compression, scheduled publishing fixes.
- Changing the Markdown storage format.

## Decisions

### Pure SEO helpers in `src/lib/seo.ts`

- `slugify(value)`: NFD-normalize, strip combining marks, lowercase, replace non-alphanumerics with `-`, collapse/trim hyphens, cap at 80 characters.
- `truncateAtWord(text, max)`: cut at the last whitespace before `max`, append nothing.
- `stripMarkdown(md)`: remove fenced code, inline code, images, HTML, headings, links (keep label), emphasis markers, blockquotes, and list markers; collapse whitespace.
- `buildMetaTitle(title)`, `buildMetaDescription(excerpt, content)`, `buildCanonicalUrl(siteUrl, slug)`, `firstMarkdownImage(content)`.

Keeping these pure makes the component small and lets future tests target them directly. The frontend has no test runner today, so verification is type-check/build plus manual checks.

### Slug is derived, hidden, and stable on edit

The editable slug input is removed. The editor keeps `slug` in state and submits it through a hidden input. New posts regenerate the slug from every title change. Editing keeps the original slug even if the title changes, because changing published URLs breaks links and SEO.

A read-only line shows `{NEXT_PUBLIC_SITE_URL}/blog/{slug}`. The hidden value is not a security boundary; the future admin CRUD endpoint must generate or validate the final slug and enforce uniqueness.

### Metadata auto-fill respects manual edits

Each metadata field has a `touched` flag, initialized from whether the loaded post already has a value. Change handlers fill only untouched fields:

- Title changes update `meta_title` and `canonical_url`.
- Excerpt/content changes update `meta_description`.
- Content changes update `og_image_url` from the first Markdown image when the flag is untouched.
- Image insertion updates `og_image_url` when untouched.

"Regenerate SEO" resets the flags and rebuilds all four values from the current state. On edit, the slug itself is not regenerated.

Canonical URL uses `NEXT_PUBLIC_SITE_URL` (fallback `http://localhost:3000`). The SERP preview uses the canonical URL or the derived URL instead of the old hardcoded domain.

### Image insertion stays Markdown

Add an Image toolbar button that opens `ImageInsertDialog` (URL + alt). The dialog rejects empty URLs and anything that is not `http(s)://` or `/uploads/`. Alt text has brackets/newlines removed so the Markdown syntax stays valid.

On insert, the editor writes `![alt](url)` at the cursor and moves the cursor after it. The existing `insertSnippet` is extended to restore focus and selection. The OG image is set only if untouched.

This is intentionally simpler than a media picker. The existing media page already has "Copy MD"; once a media API exists, the same dialog can add a picker tab.

### Uploads are proxied by Next

`next.config.ts` adds:

```ts
rewrites: [{
  source: "/uploads/:path*",
  destination: `${BACKEND_URL}/uploads/:path*`,
}]
```

Markdown image paths like `/uploads/demo/ai-agent.jpg` then resolve from `localhost:3000` while the file comes from the backend. The Markdown renderer adds an `img` component with `loading="lazy"`, alt text, responsive width, and the Neubrutalism border.

## Risks / Trade-offs

- **Saving still returns 404** → backend admin post CRUD is a separate, explicitly out-of-scope change; the editor remains UI-only for now.
- **Hidden slug can be tampered with** → server-side generation/validation is required when CRUD lands.
- **Auto metadata is heuristic** → authors can edit any field and use Regenerate; nothing is locked.
- **URL-only image insertion** → no upload or picker yet; authors can use the Media page's copy-Markdown action.
- **`/uploads` rewrite is public** → only demo/public media should live there; future private media needs an authenticated route.
- **No frontend test runner** → verify with `npm run lint`, `npm run build`, and manual editor checks.

## Migration Plan

1. Add helpers and the dialog.
2. Refactor the editor state/handlers and remove the slug input.
3. Add the renderer image component and uploads rewrite.
4. Run lint/build; manually check new post, edit post, manual metadata overrides, regenerate, empty image URL, and seeded image preview.
5. Rollback is frontend-file-only.
