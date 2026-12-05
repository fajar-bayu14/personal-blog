# Proposal

## Why

The editor can only insert images by URL, and the media library UI already calls endpoints that do not exist. Uploaded files must not live in the public webroot, so this change stores them under `writable/uploads/media/` and serves them through a controlled, validated route.

## What Changes

- Add `POST /api/v1/admin/media` for authenticated multipart image upload.
- Add `GET /api/v1/admin/media` for the authenticated media list and `DELETE /api/v1/admin/media/{id}` for deletion.
- Validate type, size, dimensions, and real image content; re-encode every accepted upload to WebP with a random filename.
- Store files under `writable/uploads/media/` and metadata in `blog_media`.
- Serve files publicly at `GET /api/v1/media/{filename}` with strict filename validation, path containment, and safe headers.
- Map frontend `/uploads/media/*` to the backend media route; keep the existing `/uploads/demo/*` mapping.
- Add an Upload tab to the editor image dialog that posts the file through the BFF, then inserts `![alt](/uploads/media/...)` and sets the OG image if untouched.
- Apply upload throttling and preserve `featured_media_id` nulling when a media row is deleted.

Not included: admin post CRUD (saving posts is still pending), media picker inside the dialog, thumbnails, cropping, CDN, antivirus, and image recognition.

## Capabilities

### New Capabilities

- `media-upload`: authenticated media upload/list/delete with validation, WebP re-encoding, metadata persistence, and upload rate limiting.
- `media-delivery`: public, path-safe serving of stored WebP files plus the frontend uploads proxy mapping.

### Modified Capabilities

None.

## Impact

- `backend/app/Controllers/Api/V1/AdminMedia.php`, `backend/app/Controllers/Api/V1/Media.php` (new).
- `backend/app/Libraries/MediaStorage.php` (new).
- `backend/app/Config/Routes.php`.
- `backend/writable/uploads/media/` (generated, ignored), `backend/.gitignore`.
- `frontend/src/components/admin/image-insert-dialog.tsx`, `frontend/next.config.ts`.
- Backend media feature/unit tests.
- `backend/README.md` and `frontend/README.md`.
