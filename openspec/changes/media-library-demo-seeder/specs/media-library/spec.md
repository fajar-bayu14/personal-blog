# Spec Delta

## Purpose

Stores image metadata separately from posts and exposes each post's featured image through the public API.

## ADDED Requirements

### Requirement: Media metadata is persisted

The database SHALL persist media records with a unique filename, original name, MIME type, byte size, pixel dimensions, URL path, optional alt text, and timestamps.

#### Scenario: Media record created

- **WHEN** a media record is inserted with its file metadata
- **THEN** it can be read back with filename, MIME type, size, width, height, and URL path

#### Scenario: Duplicate filename

- **WHEN** a second media record uses an existing filename
- **THEN** the insert fails because of the unique constraint

### Requirement: Posts reference one featured media

Each post SHALL have an optional `featured_media_id` reference to a media record. Deleting the referenced media SHALL set the post reference to null without deleting the post.

#### Scenario: Post with media

- **WHEN** a post is saved with a valid featured media id
- **THEN** the post can be read back with that media reference

#### Scenario: Media deleted

- **WHEN** the referenced media row is deleted
- **THEN** the post remains and `featured_media_id` becomes null

### Requirement: Post API exposes featured media

Post list and detail responses SHALL include a `featured_media` object containing id, filename, original name, MIME type, size, dimensions, URL path, alt text, and created time; the field SHALL be null when no media is linked.

#### Scenario: List with media

- **WHEN** a published post with featured media is listed
- **THEN** its response item contains the media URL path and dimensions

#### Scenario: List without media

- **WHEN** a published post has no featured media
- **THEN** its response item contains `featured_media: null`
