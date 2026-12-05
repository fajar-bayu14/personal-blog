# Spec Delta

## Purpose

Provides repeatable AI-themed demo content and local image files so the frontend can build read pages against real API data.

## ADDED Requirements

### Requirement: Seeder creates AI demo content

The seeder SHALL create one category named `Artificial Intelligence` with slug `ai` and exactly five published posts about AI, each with a unique slug, excerpt, Markdown content, reading time, view count, and publish time. Exactly one post SHALL be featured.

#### Scenario: Fresh database

- **WHEN** the seeder runs on a database without demo content
- **THEN** one `ai` category and five published posts exist
- **AND** all posts belong to that category

#### Scenario: Post content shape

- **WHEN** a seeded post is read from the API
- **THEN** it has non-empty `title`, `slug`, `excerpt`, and `content_md`
- **AND** `reading_time_min` and `views_count` are positive

### Requirement: Seeder downloads and records images

For each demo post the seeder SHALL download an image into `backend/public/uploads/demo/`, insert a media record with the file's real metadata, link it as the post's featured media, and set `og_image_url` to the backend URL for that file.

#### Scenario: Image available

- **WHEN** the seeder downloads an image successfully
- **THEN** the file exists under `public/uploads/demo/`
- **AND** a media row exists with matching size and dimensions
- **AND** the post's `featured_media_id` points to it

#### Scenario: Download failure

- **WHEN** an image cannot be downloaded and its file does not already exist
- **THEN** the seeder fails with the source URL in the error
- **AND** no partial demo posts or media rows are left from that run

### Requirement: Seeder is idempotent and non-destructive

Re-running the seeder SHALL update the existing `ai` category and demo posts by slug, reuse existing media by filename, and leave unrelated posts, categories, and media untouched. It SHALL NOT create duplicates.

#### Scenario: Second run

- **WHEN** the seeder runs twice
- **THEN** there is still one `ai` category, five demo posts, and five demo media rows
- **AND** unrelated rows are unchanged

#### Scenario: Image already on disk

- **WHEN** a demo image file already exists
- **THEN** the seeder does not download it again
- **AND** the media row is still present or updated
