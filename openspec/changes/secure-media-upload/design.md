# Design

## Context

See `proposal.md`. `blog_media` already stores filename, MIME type, size, dimensions, URL path, and alt text. Uploads must stay outside `public/`, the frontend already proxies `/uploads/*`, and the BFF forwards multipart bodies with the Bearer token. PHP has GD with `imagewebp` and `getimagesize`.

## Goals / Non-Goals

**Goals:**

- Validate and normalize untrusted image bytes before anything is stored.
- Keep files outside the document root and serve only exact generated names.
- Make Media Library and the editor upload tab work with the existing schema.
- Add rate limiting and safe failure behavior.

**Non-Goals:**

- Admin post CRUD, media picker, thumbnails, cropping, CDN, AV scanning.
- Changing the `blog_media` schema or demo seed data.
- Private media; published images are public.

## Decisions

### Storage and public URL

- Directory: `writable/uploads/media/` (created with `0775` if missing). `backend/.gitignore` already ignores `/writable/uploads/*`.
- Filename: `bin2hex(random_bytes(16)) . '.webp'`, matched by `^[a-f0-9]{32}\.webp$`.
- Stored `url_path`: `/uploads/media/{filename}`.
- Backend public route: `GET /api/v1/media/{filename}`.
- Frontend rewrites `/uploads/media/:path*` to `${BACKEND}/api/v1/media/:path*`; the existing `/uploads/:path*` rewrite remains for demo files.

Using the relative `/uploads/media/...` path keeps Markdown portable and reuses the renderer.

### Upload pipeline

`App\Libraries\MediaStorage::store(UploadedFile $file, string $altText): array`:

1. Reject upload errors; maximum 5 MB.
2. `getimagesize()` must succeed and report JPEG, PNG, or WebP.
3. Reject width/height over 5000 or pixels over 25,000,000.
4. Read bytes and `imagecreatefromstring()`; reject on failure.
5. Preserve alpha when present, re-encode to WebP (quality 82) in a temporary file in the same directory, then rename atomically.
6. Re-read final dimensions and byte size; insert the media row.
7. If the DB insert fails, unlink the new file.

Re-encoding strips EXIF and neutralizes image/script polyglots. SVG and GIF are rejected, avoiding SVG script execution and animated-image resource abuse. `original_name` is a basename with control characters removed/truncated; `alt_text` is trimmed and capped at 200 characters.

### Controller and throttling

- `AdminMedia::index` — authenticated, paginated (max 50), newest first.
- `AdminMedia::upload` — authenticated; throttled at 20 attempts/minute per `user id + IP` using a cache-key-safe hash (`media_upload_<sha1>`). Throttle is checked before file validation.
- `AdminMedia::delete` — authenticated; 404 when missing.
- Controller maps validation failures to 422, unexpected storage failures to 500 with a generic message, and never includes absolute paths.

### Delete flow

Delete the database row first, then unlink the file after validating the filename, `is_link`, and real-path containment. A failed unlink is logged as an orphan; a missing file is tolerated. This avoids a row pointing at a deleted file. The existing database trigger nulls `posts.featured_media_id`.

`content_md` references are not rewritten; deleting an image used in article Markdown leaves a broken URL. This is documented as an editorial risk.

### Serving route

`Media::file(string $filename)`:

1. Filename must match `^[a-f0-9]{32}\.webp$`; otherwise 404 without touching the filesystem.
2. `realpath()` the media directory and candidate; candidate must be a regular file inside the directory and must not be a symlink.
3. Verify `getimagesize()` reports `IMAGETYPE_WEBP`.
4. Return bytes with `Content-Type: image/webp`, `Content-Length`, `Cache-Control: public, max-age=31536000, immutable`, `X-Content-Type-Options: nosniff`, and `Content-Disposition: inline`.

The route is public because published articles need images for readers and crawlers. Random 128-bit names prevent practical enumeration. No auth is required for reads.

### Threat matrix

| Threat | Mitigation |
| :--- | :--- |
| PHP/HTML/JS upload | Only raster types accepted; re-encoded to WebP; served from `writable/` with `nosniff` |
| SVG XSS / GIF bombs | SVG and GIF rejected |
| Path traversal | 32-hex filename regex, no route wildcards with slashes, realpath containment |
| Symlink read | `is_link` check and realpath containment |
| Decompression bomb | Dimension and 25 MP limits checked before decode |
| Oversized upload | 5 MB request/file limit and upload error checks |
| Brute-force uploads | Auth filter + 20/min throttling |
| EXIF privacy leak | GD re-encode drops metadata |
| MIME spoofing | `getimagesize` + content-type allowlist + re-encode |
| Filename collision | 128-bit random name and unique DB filename |
| Partial file | Write temp file, validate, rename; DB failure unlinks |
| Cache poisoning | Immutable cache only for random content-addressed names |

### Frontend upload tab

`ImageInsertDialog` gets two tabs: Upload and URL. The Upload tab accepts `image/jpeg,image/png,image/webp`, enforces a 5 MB client hint, shows a spinner, posts `FormData('file', file, 'alt_text')` to `/api/proxy/admin/media`, and inserts the returned `url_path`. The URL tab keeps the existing validation. The OG field is set only when untouched.

The BFF proxy already forwards multipart, adds the Bearer token, retries after refresh, and enforces same-origin `Origin` for non-GET requests.

### Tests

- `MediaStorageTest`: valid JPEG → WebP file + row + dimensions; text file rejected; oversized dimension rejected; no orphan on failure.
- `AdminMediaApiTest`: 401 without token; list; delete removes file/row; 404 missing.
- `MediaDeliveryTest`: valid WebP 200 and headers; missing/wrong extension/traversal/symlink 404.
- Manual smoke: multipart upload through BFF, serve via frontend `/uploads/media/...`, delete.

## Risks / Trade-offs

- **Public media URLs are unguessable but not private** → intended for published posts; private media needs a future authenticated route.
- **Deleting media can break Markdown references** → document; a future usage check can block deletion.
- **GD memory** → pre-decode dimension/pixel limits; 5 MB and 25 MP caps.
- **Writable directory permissions** → create `0775`; production must ensure the web user can write but not execute.
- **No thumbnails** → images up to 5 MB are served directly; Next/image or future thumbnails can reduce payload.
- **Tests need real image fixtures** → generate tiny JPEG/PNG/WebP with GD.

## Migration Plan

1. Add `MediaStorage` and controllers/routes.
2. Add frontend upload tab and rewrite.
3. Run backend tests and `npm run lint`/`build`.
4. Smoke-test authenticated multipart upload, public serving, and deletion.
5. Rollback is code-only; remove `writable/uploads/media/` files if desired.
