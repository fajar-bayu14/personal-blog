# Spec Delta

## Purpose

Defines complete, crawlable, and shareable metadata for public pages so search engines and social platforms can index the blog accurately.

## ADDED Requirements

### Requirement: Homepage metadata reflects site settings

The homepage SHALL render its title, description, canonical URL, Open Graph metadata, and Twitter card from the configured site settings, with the site's default Open Graph image used when one is configured.

#### Scenario: Configured site settings
- **WHEN** an admin sets the site name, description, and default Open Graph image
- **THEN** the homepage uses those values in its metadata and social tags

#### Scenario: Missing optional settings
- **WHEN** the default Open Graph image or description is not configured
- **THEN** the homepage still renders a valid title, description, and canonical URL without broken image tags

### Requirement: Article metadata has safe fallbacks

Every published article SHALL expose a canonical URL, Open Graph article metadata, and a Twitter card. When a custom canonical, meta description, or social image is absent, the page SHALL fall back to the article URL, excerpt, and available featured or default image.

#### Scenario: Custom SEO fields
- **WHEN** an article has a canonical URL, meta description, and OG image
- **THEN** those values are used in the page metadata

#### Scenario: No custom SEO fields
- **WHEN** an article has none of the custom SEO fields
- **THEN** the page uses `/blog/<slug>`, the excerpt, and an available image as fallbacks

#### Scenario: Noindex article
- **WHEN** an article is marked noindex
- **THEN** the page emits a noindex robots directive while remaining accessible

### Requirement: Article pages expose Article structured data

Published articles SHALL include valid `Article` JSON-LD containing the headline, description, image, URL, publication dates, author when available, and the site as publisher.

#### Scenario: Structured data validation
- **WHEN** a crawler reads a published article
- **THEN** the Article JSON-LD contains the article URL, image, and publisher

### Requirement: Archive metadata uses real taxonomy data

Category and tag archive pages SHALL use the taxonomy name and description from the API for their title, description, and canonical URL, falling back to the slug when the taxonomy is unavailable.

#### Scenario: Known category
- **WHEN** a reader opens a category archive with a name and description
- **THEN** the page title and description use that category data

#### Scenario: Known tag
- **WHEN** a reader opens a tag archive
- **THEN** the page uses the tag name and includes a canonical URL for the archive

### Requirement: Search results are not indexed

The search page SHALL emit a `noindex, follow` robots directive and SHALL NOT appear in the sitemap.

#### Scenario: Crawler visits search
- **WHEN** a crawler requests the search page
- **THEN** the response contains a noindex directive

### Requirement: Sitemap covers all public content

The sitemap SHALL include the homepage, trust pages, published posts, categories with published posts, and tags with published posts. It SHALL exclude drafts, admin, API, search, and empty archives.

#### Scenario: Published post appears
- **WHEN** an article is published
- **THEN** its URL appears in the sitemap

#### Scenario: Draft excluded
- **WHEN** an article remains a draft
- **THEN** its URL does not appear in the sitemap

#### Scenario: Empty archive excluded
- **WHEN** a category or tag has no published posts
- **THEN** its archive URL is absent from the sitemap

### Requirement: Sitemap refreshes after content changes

The sitemap SHALL refresh after published content or taxonomy changes without requiring a frontend rebuild.

#### Scenario: New post without rebuild
- **WHEN** an admin publishes a post
- **THEN** the sitemap can include the post after its next revalidation window or explicit revalidation

### Requirement: Homepage exposes site-level structured data

The homepage SHALL include `WebSite` and `Organization` JSON-LD identifying the site name, URL, description, and default image when available.

#### Scenario: Site identity
- **WHEN** a crawler reads the homepage
- **THEN** the structured data identifies the site and its organization
