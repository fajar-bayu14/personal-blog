# Spec Delta

## Purpose

Connects the existing CMS screens and editor to the completed public and admin content APIs so fetch and push flows work against real data.

## ADDED Requirements

### Requirement: The editor selects and sends a category

The post editor SHALL load public categories and provide a category selector, sending `category_id` when saving. An empty selection SHALL send null.

#### Scenario: Choose category

- **WHEN** the author selects the `AI` category and saves
- **THEN** the payload contains that category id

#### Scenario: No category

- **WHEN** the author leaves the category empty
- **THEN** the post is saved with a null category

### Requirement: Only supported post statuses are offered

The editor and admin list filter SHALL offer only `draft` and `published` while the schema rejects `scheduled`.

#### Scenario: Editor status options

- **WHEN** the editor opens the status select
- **THEN** Scheduled is not an option

#### Scenario: Admin filter

- **WHEN** the admin post list renders status filters
- **THEN** only All, Published, and Draft are shown

### Requirement: Admin screens use real API data

The posts list, delete action, editor save/edit, dashboard stats, categories page, and settings page SHALL use the completed endpoints and show empty/error states only when the request actually fails.

#### Scenario: Save a post

- **WHEN** the author publishes from the editor
- **THEN** the backend stores it and the admin list shows it

#### Scenario: Edit a post

- **WHEN** the author opens an existing post
- **THEN** the form loads the post including its category

#### Scenario: Delete a post

- **WHEN** the admin confirms deletion
- **THEN** the post disappears after the list refreshes

### Requirement: Public pages use completed read endpoints

The homepage, category archive, search, article detail, RSS, and sitemap SHALL use the categories, settings, sitemap, related, and search responses, and SHALL show live data when the backend is reachable.

#### Scenario: Backend reachable

- **WHEN** the backend is running with seeded posts
- **THEN** the homepage shows the posts and real category counts
- **AND** no dummy preview badge is shown

#### Scenario: Search

- **WHEN** a reader searches `transformer`
- **THEN** only matching published posts are shown

#### Scenario: Related posts

- **WHEN** an article detail page loads
- **THEN** related posts from the same category are shown when available

#### Scenario: Sitemap

- **WHEN** the sitemap route is requested
- **THEN** published post URLs are included
