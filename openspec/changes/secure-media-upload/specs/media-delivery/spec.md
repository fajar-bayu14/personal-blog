# Spec Delta

## Purpose

Serves uploaded images from outside the webroot through a route that cannot be tricked into reading or executing arbitrary files.

## ADDED Requirements

### Requirement: Media files are served through a validated route

`GET /api/v1/media/{filename}` SHALL serve only existing `.webp` files whose names match the generated pattern `^[a-f0-9]{32}\.webp$` inside `writable/uploads/media/`. The route SHALL be public because post images are public content.

#### Scenario: Existing image

- **WHEN** a client requests a stored media filename
- **THEN** the response is HTTP 200 with `Content-Type: image/webp` and the file bytes

#### Scenario: Missing image

- **WHEN** the filename does not exist
- **THEN** the response is HTTP 404

#### Scenario: Wrong extension

- **WHEN** the filename is not a 32-hex `.webp`
- **THEN** the response is HTTP 404
- **AND** no file path is resolved

### Requirement: Path traversal and symlinks are rejected

The server SHALL reject traversal sequences, subdirectories, encoded separators, and symlinks. The resolved real path MUST remain inside the media directory.

#### Scenario: Traversal attempt

- **WHEN** a client requests `../`, an encoded separator, or any path outside the media directory
- **THEN** the response is HTTP 404
- **AND** no file outside the directory is read

#### Scenario: Symlink

- **WHEN** the matched path is a symlink
- **THEN** the response is HTTP 404

### Requirement: Responses use safe headers

Served media SHALL include `X-Content-Type-Options: nosniff`, a long-lived immutable cache policy, an explicit image content type, and no script execution context.

#### Scenario: Image response headers

- **WHEN** a stored WebP is served
- **THEN** the response contains `X-Content-Type-Options: nosniff`
- **AND** `Cache-Control` allows long-lived immutable caching

### Requirement: Frontend maps upload paths to the media route

The frontend SHALL rewrite `/uploads/media/*` to the backend media route, while `/uploads/demo/*` continues to serve demo files from the backend public directory.

#### Scenario: Markdown upload image

- **WHEN** an article contains `![Alt](/uploads/media/<32hex>.webp)`
- **THEN** the frontend proxies the request to the backend media route
- **AND** the image renders

#### Scenario: Demo image unchanged

- **WHEN** an article contains `/uploads/demo/ai-agent.jpg`
- **THEN** the existing demo rewrite still serves it
