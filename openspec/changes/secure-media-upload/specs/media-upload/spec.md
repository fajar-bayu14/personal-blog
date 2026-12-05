# Spec Delta

## Purpose

Lets the authenticated admin upload and manage raster images safely while keeping every stored file outside the public webroot.

## ADDED Requirements

### Requirement: Media management requires authentication

The upload, list, and delete endpoints SHALL require a valid Bearer access token via the `auth` filter. Unauthenticated requests SHALL return HTTP 401 JSON.

#### Scenario: Upload without token

- **WHEN** a client posts a file without a valid access token
- **THEN** the response is HTTP 401
- **AND** no file or media row is created

#### Scenario: Authenticated list

- **WHEN** an authenticated admin requests the media list
- **THEN** media metadata is returned newest first with pagination

### Requirement: Uploads are validated and re-encoded

The upload endpoint SHALL accept only JPEG, PNG, and WebP files up to 5 MB and 5000 pixels per side (maximum 25 megapixels). It SHALL verify the bytes are a real raster image, reject SVG/GIF and invalid images, and re-encode accepted images to WebP with a random 128-bit filename.

#### Scenario: Valid JPEG

- **WHEN** an authenticated admin uploads a valid JPEG under the limits
- **THEN** a WebP file is stored under `writable/uploads/media/`
- **AND** a media row stores its dimensions, byte size, MIME type, and URL path
- **AND** the response contains the media record

#### Scenario: Invalid type

- **WHEN** the uploaded file is SVG, GIF, text, or a renamed non-image
- **THEN** the response is HTTP 422
- **AND** no file is stored

#### Scenario: Too large

- **WHEN** the file exceeds 5 MB or the dimension/pixel limits
- **THEN** the response is HTTP 422
- **AND** no file is stored

#### Scenario: Metadata is stripped

- **WHEN** the uploaded JPEG contains EXIF metadata
- **THEN** the stored WebP does not carry that metadata

### Requirement: Upload rate is limited

Authenticated uploads SHALL be limited to 20 attempts per minute per user and IP. Further attempts SHALL return HTTP 429 without storing a file.

#### Scenario: Upload flood

- **WHEN** the same user exceeds 20 upload attempts in a minute
- **THEN** the next attempt returns HTTP 429

### Requirement: Media deletion removes file and row

Deleting a media record SHALL remove the stored file only when it is inside the media directory and matches the generated filename pattern, then delete the database row. Posts referencing it SHALL have `featured_media_id` set to null.

#### Scenario: Delete unused media

- **WHEN** an authenticated admin deletes a media record
- **THEN** its file is removed from `writable/uploads/media/`
- **AND** the row is deleted
- **AND** any post featuring it keeps a null reference

#### Scenario: Invalid stored filename

- **WHEN** a record's filename does not match the safe pattern
- **THEN** the file is not unlinked
- **AND** the failure is logged without exposing the path
