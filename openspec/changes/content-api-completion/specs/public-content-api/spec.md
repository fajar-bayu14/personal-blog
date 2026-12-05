# Spec Delta

## Purpose

Completes the public data the Next.js blog needs for archives, settings, search, related posts, and syndication.

## ADDED Requirements

### Requirement: Published categories are listed with counts

`GET /api/v1/categories` SHALL return every category with its id, name, slug, description, and the number of published posts in it, sorted by name.

#### Scenario: Category with published posts

- **WHEN** a category contains two published posts and one draft
- **THEN** its `posts_count` is 2

#### Scenario: Empty category

- **WHEN** a category has no published posts
- **THEN** it is still returned with `posts_count` 0

### Requirement: Public settings are exposed

`GET /api/v1/settings` SHALL return the site name, tagline, description, default OG image, author name/bio/avatar, and social links. Missing stored values SHALL fall back to explicit defaults.

#### Scenario: Stored settings

- **WHEN** settings have been saved
- **THEN** the public endpoint returns those values

#### Scenario: No stored settings

- **WHEN** the settings table is empty
- **THEN** the endpoint still returns a complete object with defaults

### Requirement: Sitemap data lists published posts

`GET /api/v1/sitemap-data` SHALL return published posts with slug, title, excerpt, published time, and update time, newest update first.

#### Scenario: Drafts excluded

- **WHEN** the database contains drafts and published posts
- **THEN** only published posts appear in sitemap data

### Requirement: Related posts are available

`GET /api/v1/posts/{slug}/related` SHALL return up to three other published posts in the same category, newest first. If the post has no category or no peers, it SHALL return the latest published posts instead.

#### Scenario: Category peers

- **WHEN** a published post has peers in its category
- **THEN** the response excludes the current post and returns up to three peers

### Requirement: Public search filters published posts

`GET /api/v1/posts?q=` SHALL filter published posts by a case-insensitive substring match on title, excerpt, or Markdown content, combined with existing category/featured/pagination filters. Wildcard characters in the query SHALL be escaped.

#### Scenario: Matching title

- **WHEN** `q=transformer` matches a published title
- **THEN** the result contains that post

#### Scenario: Draft match excluded

- **WHEN** a draft matches the query
- **THEN** it is not returned

#### Scenario: Wildcard input

- **WHEN** the query contains `%` or `_`
- **THEN** those characters are treated literally
