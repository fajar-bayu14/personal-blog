# Spec Delta

## Purpose

Provides public HTTP access to published blog posts and a working per-post view counter with basic de-duplication.

## ADDED Requirements

### Requirement: Published posts are listed with pagination

`GET /api/v1/posts` SHALL return only posts with status `published`, newest `published_at` first, using the standard success envelope with pagination metadata.

#### Scenario: Default page

- **WHEN** a client requests `GET /api/v1/posts`
- **THEN** the response contains published posts with page 1 and 10 per page
- **AND** `meta` contains `page`, `per_page`, `total`, and `total_pages`

#### Scenario: Drafts are hidden

- **WHEN** the database contains a draft post
- **THEN** the list response does not include it

#### Scenario: Page size is bounded

- **WHEN** a client requests `per_page=500` or `page=0`
- **THEN** `per_page` is clamped to 50 and the page is treated as 1

### Requirement: Posts can be filtered by category and featured flag

The list endpoint SHALL accept a `category` slug filter and a `featured=1` filter, and SHALL return an empty page when the category does not exist.

#### Scenario: Category filter

- **WHEN** a client requests `GET /api/v1/posts?category=news`
- **THEN** only published posts in the `news` category are returned

#### Scenario: Unknown category

- **WHEN** the requested category slug does not exist
- **THEN** the response is successful with an empty `data` array and `total` 0

### Requirement: Published post detail is available by slug

`GET /api/v1/posts/{slug}` SHALL return one published post including its Markdown content, category object, view count, and SEO fields.

#### Scenario: Existing published post

- **WHEN** a client requests an existing published slug
- **THEN** the response contains `content_md` and the category name/slug

#### Scenario: Draft or missing slug

- **WHEN** the slug belongs to a draft or does not exist
- **THEN** the response is HTTP 404 with `success: false`

### Requirement: Views are counted once per IP within 30 minutes

`POST /api/v1/posts/{slug}/view` SHALL atomically increment `views_count` for a published post at most once per IP address in a 30-minute window. Repeated calls SHALL return success with `counted: false` and SHALL NOT increment the counter. Unknown or draft slugs SHALL return 404 without incrementing.

#### Scenario: First view

- **WHEN** an IP calls the view endpoint for a published post
- **THEN** `views_count` increases by one
- **AND** `data.counted` is true

#### Scenario: Repeated view

- **WHEN** the same IP calls the view endpoint again within 30 minutes
- **THEN** `views_count` does not change
- **AND** `data.counted` is false

#### Scenario: Draft view

- **WHEN** a client calls the view endpoint for a draft slug
- **THEN** the response is HTTP 404
- **AND** no counter changes
