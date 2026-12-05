# Spec Delta

## Purpose

Adds a complete tag taxonomy so posts can be grouped, filtered, browsed, and managed consistently.

## ADDED Requirements

### Requirement: Tags and post-tag relations are stored

The database SHALL store tags with a required unique slug and name, and a `post_tags` join with unique `(post_id, tag_id)` and cascade deletes from posts and tags.

#### Scenario: Duplicate tag slug

- **WHEN** a second tag uses an existing slug
- **THEN** the insert fails

#### Scenario: Delete post or tag

- **WHEN** a post or tag is deleted
- **THEN** its join rows are removed

### Requirement: Public tags expose published counts

`GET /api/v1/tags` SHALL return every tag with its published post count, sorted by name.

#### Scenario: Count published only

- **WHEN** a tag is attached to two published posts and one draft
- **THEN** `posts_count` is 2

### Requirement: Posts expose and filter by tags

Post list/detail responses SHALL include a `tags` array. `GET /api/v1/posts?tag=<slug>` SHALL return only published posts with that tag, combined with pagination/category/search filters.

#### Scenario: Filter by tag

- **WHEN** a client requests `tag=nextjs`
- **THEN** only published posts tagged `nextjs` are returned

#### Scenario: Detail tags

- **WHEN** a tagged post detail is requested
- **THEN** its tags are included

### Requirement: Admin can manage tags

`POST /api/v1/admin/tags`, `PUT /api/v1/admin/tags/{id}`, and `DELETE /api/v1/admin/tags/{id}` SHALL require auth and use unique slugs. Tag slug SHALL remain stable on update.

#### Scenario: Create tag

- **WHEN** an admin creates a tag with a name
- **THEN** a unique slug is generated

#### Scenario: Unauthenticated write

- **WHEN** a tag write is sent without a valid token
- **THEN** it returns 401

### Requirement: Admin posts sync tag assignments

Post create/update SHALL accept `tag_ids`, validate that every id exists, and replace the post's join rows in the same transaction as the post write.

#### Scenario: Assign tags

- **WHEN** an admin saves a post with two tag ids
- **THEN** exactly those two join rows exist

#### Scenario: Invalid tag id

- **WHEN** the payload references a missing tag
- **THEN** the response is 422 and no partial assignment is saved

### Requirement: Tag archive and editor work

The public tag archive SHALL list published posts for its tag with metadata, and the editor SHALL let the author select/deselect tags. Tag links SHALL render on cards/detail. Tag archives SHALL be included in the sitemap.

#### Scenario: Tag archive

- **WHEN** a reader opens `/tag/nextjs`
- **THEN** published posts tagged `nextjs` are shown

#### Scenario: Editor tags

- **WHEN** the author selects tags and saves
- **THEN** the post detail shows those tags after refresh

#### Scenario: Sitemap

- **WHEN** the sitemap is generated
- **THEN** tag archive URLs are present
