# Spec Delta

## Purpose

Closes visible content and CMS gaps without pretending unfinished tag functionality works.

## ADDED Requirements

### Requirement: Featured images are displayed

Article cards and article detail pages SHALL render the post's `featured_media` when present, with alt text, explicit width/height or aspect ratio, and lazy loading below the fold.

#### Scenario: Post with media

- **WHEN** a post has `featured_media`
- **THEN** its card and detail page show the image

#### Scenario: Post without media

- **WHEN** `featured_media` is null
- **THEN** the layout remains stable and no broken image is rendered

### Requirement: Editor selects featured media

The post editor SHALL let the author choose or clear a featured media item from the existing media library and SHALL send `featured_media_id` on save.

#### Scenario: Choose media

- **WHEN** the author selects an image
- **THEN** the payload contains its id
- **AND** the saved post returns that `featured_media`

#### Scenario: Clear media

- **WHEN** the author clears the selection
- **THEN** the payload sends null

### Requirement: Admin lists paginate

Admin posts and comment moderation lists SHALL expose page controls and use the API pagination metadata; no item beyond the first page SHALL be unreachable.

#### Scenario: More than one page

- **WHEN** there are more than 20 rows
- **THEN** the admin can reach the next page

### Requirement: Tag archives do not mislead

Until tags are implemented, public tag links and archives SHALL NOT return all posts as if they matched. They SHALL be hidden or return a clear empty/404 state.

#### Scenario: Visit tag archive

- **WHEN** a reader opens a tag URL before tags exist
- **THEN** they do not see every post presented as tagged content

#### Scenario: No tag links

- **WHEN** a post has no real tag data
- **THEN** no tag link is rendered
