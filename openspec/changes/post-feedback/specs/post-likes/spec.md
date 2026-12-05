# Spec Delta

## Purpose

Adds a cheap, spam-resistant like signal that never adds aggregate queries to the post read path.

## ADDED Requirements

### Requirement: Posts expose a like count

Post list and detail responses SHALL include a `likes_count` integer read from the denormalized post column.

#### Scenario: Post with likes

- **WHEN** a post has 12 likes
- **THEN** its list and detail responses contain `likes_count` 12

### Requirement: Likes are anonymous, one-way, and idempotent

`POST /api/v1/posts/{slug}/like` SHALL accept no reader account. It SHALL derive a visitor key from a keyed IP + user-agent hash, insert at most one `post_likes` row per post and visitor, and increment `posts.likes_count` only when a new row is inserted. Repeated likes SHALL return success with `counted: false`. There is no unlike.

#### Scenario: First like

- **WHEN** a visitor likes a published post for the first time
- **THEN** `likes_count` increases by one
- **AND** the response contains `counted: true` and the new count

#### Scenario: Duplicate like

- **WHEN** the same visitor likes the same post again
- **THEN** `likes_count` does not change
- **AND** the response contains `counted: false`

#### Scenario: Unknown or draft post

- **WHEN** the slug is missing or not published
- **THEN** the response is HTTP 404
- **AND** no like row or counter change occurs

### Requirement: Likes are rate limited

Like requests SHALL be limited to 20 per minute per IP address. Exhausted requests SHALL return HTTP 429 before touching the database.

#### Scenario: Like flood

- **WHEN** an IP exceeds 20 like requests in a minute
- **THEN** the next request returns HTTP 429
- **AND** no counter changes

### Requirement: Raw IP addresses are not stored

Only a keyed hash of IP and user agent SHALL be persisted; the raw values SHALL NOT appear in the database or API responses.

#### Scenario: Storage inspection

- **WHEN** a like is stored
- **THEN** `post_likes.visitor_hash` is a hash
- **AND** no raw IP column or API field exists
