# Spec Delta

## Purpose

Defines the persistent content model for blog posts and categories, including the integrity rules and the cumulative read counter used by the public site.

## ADDED Requirements

### Requirement: Categories are stored with unique slugs

The database SHALL persist categories with a required name, a required unique slug, an optional description, and timestamps.

#### Scenario: Duplicate category slug

- **WHEN** a second category is inserted with an existing slug
- **THEN** the insert fails because of the unique constraint

#### Scenario: Category created

- **WHEN** a category is inserted with a name and slug
- **THEN** it can be read back with its timestamps

### Requirement: Posts store content and publishing metadata

The database SHALL persist posts with a required title and unique slug, optional excerpt and Markdown content, a status limited to `draft` or `published`, an optional category reference, featured flag, reading time, SEO fields, and publish/created/updated timestamps.

#### Scenario: Duplicate post slug

- **WHEN** a second post is inserted with an existing slug
- **THEN** the insert fails because of the unique constraint

#### Scenario: Invalid status

- **WHEN** a post is inserted with a status other than `draft` or `published`
- **THEN** the insert fails because of the status constraint

#### Scenario: Category is removed

- **WHEN** a category referenced by a post is deleted
- **THEN** the post remains and its category reference becomes null

### Requirement: Posts keep a cumulative view counter

Each post SHALL store a non-negative integer `views_count` starting at zero. Counting a view SHALL increment the stored value by one atomically, and the system SHALL NOT keep a per-view log or de-duplicate views.

#### Scenario: First read

- **WHEN** the counter is incremented for a post with `views_count` 0
- **THEN** the stored value becomes 1

#### Scenario: Repeated reads

- **WHEN** the counter is incremented twice for the same post
- **THEN** the stored value increases by two
- **AND** no additional view record is created

### Requirement: Feed queries are indexed

The database SHALL provide indexes for listing published posts by publish time and for listing published posts in a category.

#### Scenario: Feed index exists

- **WHEN** the posts table is created
- **THEN** an index covers `status` and `published_at`

#### Scenario: Category archive index exists

- **WHEN** the posts table is created
- **THEN** an index covers `category_id`, `status`, and `published_at`

### Requirement: Schema migrations are reversible

The category and post migrations SHALL be able to roll back cleanly, dropping dependent objects in the correct order.

#### Scenario: Rollback

- **WHEN** the migrations are rolled back
- **THEN** the posts and categories tables are removed
- **AND** the migration can be applied again
