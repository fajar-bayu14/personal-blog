# Tasks

## 1. Storage and validation

- [x] 1.1 Add `backend/app/Libraries/MediaStorage.php` with type/size/dimension validation, GD WebP re-encoding, random filename, atomic write, DB insert, and cleanup on failure; verify unit tests accept JPEG/PNG, reject text/SVG/oversized dimensions, and produce WebP metadata.
- [x] 1.2 Add safe delete handling to `MediaStorage` (filename pattern, symlink, realpath containment, row-first deletion, unlink failure logging); verify a test removes the file and row and rejects an unsafe filename.

## 2. Admin media API

- [x] 2.1 Add `backend/app/Controllers/Api/V1/AdminMedia.php` with authenticated `index`, `upload`, and `delete`, plus the 20/min upload throttle; register routes under `/api/v1/admin/media` with the `auth` filter.
- [x] 2.2 Add `backend/tests/feature/AdminMediaApiTest.php` covering 401 without a token, paginated list, delete removing file/row, 404 for missing media, 422 for invalid upload input, and 429 after the upload limit.

## 3. Public media delivery

- [x] 3.1 Add `backend/app/Controllers/Api/V1/Media.php` and `GET /api/v1/media/{filename}` with the 32-hex pattern, realpath/symlink checks, WebP verification, and safe headers.
- [x] 3.2 Add `backend/tests/feature/MediaDeliveryTest.php` covering a valid WebP response and headers, missing/wrong-extension files, traversal attempts, and symlinks returning 404.

## 4. Frontend upload

- [x] 4.1 Add Upload and URL tabs to `frontend/src/components/admin/image-insert-dialog.tsx`, with file accept/size checks, multipart POST to `/api/proxy/admin/media`, spinner/error states, and Markdown insertion from the returned `url_path`.
- [x] 4.2 Update `frontend/next.config.ts` rewrites so `/uploads/media/*` maps to the backend media route while `/uploads/demo/*` still works; verify a seeded demo image and an uploaded media URL both load through the frontend.
- [x] 4.3 Verify the existing Media Library page works against the new GET/POST/DELETE endpoints, including upload refresh and delete.

## 5. Verification and docs

- [x] 5.1 Run `npm run lint` and `npm run build`; verify both pass.
- [x] 5.2 Document upload limits, accepted types, WebP storage, serving route, security mitigations, and the content-Markdown deletion caveat in `backend/README.md` and `frontend/README.md`.
- [x] 5.3 Smoke-test an authenticated multipart upload through the BFF, fetch the stored image through the frontend `/uploads/media/...` URL, then delete it; verify 401 without login, 200/404 behavior, and no file left after deletion.
- [x] 5.4 Run the full backend PHPUnit suite and confirm media tests pass with auth, posts, schema, seeder, and foundation tests.

## Workflow follow-up

- Archive the change with `openspec archive secure-media-upload` after review.
