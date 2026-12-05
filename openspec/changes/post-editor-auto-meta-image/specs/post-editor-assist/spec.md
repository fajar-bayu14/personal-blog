# Spec Delta

## Purpose

Helps authors publish consistent SEO metadata and insert Markdown images without leaving the editor or hand-writing image syntax.

## ADDED Requirements

### Requirement: Slug follows the title and is not editable

The post editor SHALL generate the slug from the title, keep it in a hidden field, and show it only as a read-only URL preview. On edit, the existing slug SHALL be preserved when the title changes.

#### Scenario: New post title

- **WHEN** the author types a title on a new post
- **THEN** the hidden slug updates from that title
- **AND** no editable slug field is shown

#### Scenario: Editing an existing post

- **WHEN** the author changes the title of an existing post
- **THEN** the saved slug remains the original slug

### Requirement: SEO metadata is filled automatically

The editor SHALL fill empty metadata from post content:

- `meta_title` from the title, at most 60 characters at a word boundary.
- `meta_description` from the excerpt, otherwise from Markdown-stripped content, at most 160 characters at a word boundary.
- `canonical_url` from the site URL and slug.
- `og_image_url` from the first image inserted in the content.

Auto-filled values SHALL stop updating once the author edits that field.

#### Scenario: Empty metadata

- **WHEN** the author writes a title and content with SEO fields still empty
- **THEN** the title, description, canonical URL, and available image are filled automatically

#### Scenario: Manually edited field

- **WHEN** the author edits `meta_title` and then changes the title
- **THEN** the manual `meta_title` is not overwritten

#### Scenario: Regenerate

- **WHEN** the author activates "Regenerate SEO"
- **THEN** all metadata is rebuilt from the current title, excerpt, content, slug, and first image

### Requirement: Toolbar inserts Markdown images

The editor toolbar SHALL provide an Image action that opens a dialog with URL and alt text fields and inserts `![alt](url)` at the current cursor position. Empty URLs SHALL be rejected. Alt text SHALL be stripped of characters that break Markdown image syntax. If `og_image_url` is still empty, the inserted URL SHALL become the OG image.

#### Scenario: Insert image

- **WHEN** the author submits `https://example.com/photo.jpg` with alt `Diagram`
- **THEN** `![Diagram](https://example.com/photo.jpg)` is inserted at the cursor
- **AND** the cursor moves after the inserted Markdown

#### Scenario: Empty URL

- **WHEN** the author submits the dialog without a URL
- **THEN** the dialog shows a validation error
- **AND** nothing is inserted

### Requirement: Markdown images resolve and render correctly

The frontend SHALL proxy `/uploads/*` requests to the backend and SHALL render Markdown images with alt text, responsive maximum width, and lazy loading.

#### Scenario: Seeded upload image

- **WHEN** an article contains `![Robot](/uploads/demo/ai-agent.jpg)`
- **THEN** the browser loads the image through the frontend `/uploads` proxy
- **AND** the image is rendered responsively with its alt text

#### Scenario: External image

- **WHEN** an article contains an `https://` image
- **THEN** it renders without the uploads proxy
