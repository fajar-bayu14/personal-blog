# Spec Delta

## Purpose

Gives the authenticated CMS the endpoints needed to read, create, update, delete, and summarize posts and site configuration.

## ADDED Requirements

### Requirement: Admin post listing and detail require auth

`GET /api/v1/admin/posts` and `GET /api/v1/admin/posts/{id}` SHALL require the `auth` filter and return every status. The list SHALL support `status`, `q`, `page`, and `per_page`.

#### Scenario: Unauthenticated list

- **WHEN** the list is requested without a valid token
- **THEN** the response is HTTP 401

#### Scenario: Status filter

- **WHEN** an authenticated request filters `status=draft`
- **THEN** only drafts are returned
- **AND** pagination metadata is present

### Requirement: Admin can create a post

`POST /api/v1/admin/posts` SHALL create a post with a server-generated unique slug from the title. It SHALL accept title, excerpt, content, status `draft`/`published`, category, featured media, featured flag, SEO fields, noindex, and optional published time. The server SHALL compute reading time and set `published_at` on first publish.

#### Scenario: Create published post

- **WHEN** an authenticated admin creates a published post with a category
- **THEN** the response is HTTP 201 with the new post
- **AND** the slug is unique and derived from the title
- **AND** `published_at` is set
- **AND** reading time is greater than zero

#### Scenario: Duplicate slug

- **WHEN** another post already uses the generated slug
- **THEN** a numeric suffix is appended to keep it unique

#### Scenario: Invalid category

- **WHEN** the payload references a category that does not exist
- **THEN** the response is HTTP 422

#### Scenario: Invalid status

- **WHEN** the status is not `draft` or `published`
- **THEN** the response is HTTP 422

### Requirement: Admin can update a post without changing its slug

`PUT /api/v1/admin/posts/{id}` SHALL update editable fields and SHALL preserve the existing slug even when the title changes.

#### Scenario: Title change

- **WHEN** an authenticated admin changes a post title
- **THEN** the slug remains unchanged

#### Scenario: Publish a draft

- **WHEN** a draft is updated to published without a published time
- **THEN** `published_at` is set

### Requirement: Admin can delete a post

`DELETE /api/v1/admin/posts/{id}` SHALL delete the post and return success; a missing id SHALL return 404.

#### Scenario: Delete existing post

- **WHEN** an authenticated admin deletes a post
- **THEN** the post no longer appears in public or admin lists

### Requirement: Admin can manage categories

`POST /api/v1/admin/categories`, `PUT /api/v1/admin/categories/{id}`, and `DELETE /api/v1/admin/categories/{id}` SHALL require auth. Create SHALL generate a unique slug when omitted; delete SHALL leave posts without a category.

#### Scenario: Create category

- **WHEN** a category is created with a name
- **THEN** a unique slug is generated and returned

#### Scenario: Delete category

- **WHEN** a category is deleted
- **THEN** its posts remain with `category_id` null

### Requirement: Admin can update settings

`PUT /api/v1/admin/settings` SHALL persist only whitelisted settings keys and return the updated public settings object.

#### Scenario: Update identity

- **WHEN** an authenticated admin saves site name and author bio
- **THEN** `GET /api/v1/settings` reflects the new values

#### Scenario: Unknown key

- **WHEN** the payload contains an unsupported key
- **THEN** that key is not persisted

### Requirement: Admin dashboard stats are available

`GET /api/v1/admin/stats` SHALL require auth and return total, published, draft, scheduled (0), total views, categories, tags (0), media counts, and five recent posts.

#### Scenario: Stats after seeding

- **WHEN** an authenticated admin requests stats
- **THEN** post, view, category, and media totals match the database
