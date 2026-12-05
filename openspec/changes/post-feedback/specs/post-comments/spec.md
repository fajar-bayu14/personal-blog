# Spec Delta

## Purpose

Lets readers leave moderated comments without blocking article rendering or exposing raw contact data.

## ADDED Requirements

### Requirement: Comments are submitted as pending

`POST /api/v1/posts/{slug}/comments` SHALL require name (2–80 chars), optional valid email, and content (3–2000 chars). It SHALL store comments with status `pending`, a keyed IP hash, and a user-agent hash. Public responses SHALL say the comment awaits moderation and SHALL NOT return pending content.

#### Scenario: Valid submission

- **WHEN** a reader submits name and content for a published post
- **THEN** a pending comment row is created with a hashed IP
- **AND** the response is HTTP 201 saying the comment awaits moderation

#### Scenario: Unknown post

- **WHEN** the slug does not match a published post
- **THEN** the response is HTTP 404
- **AND** nothing is stored

#### Scenario: Invalid fields

- **WHEN** name is empty or content is outside the length limits
- **THEN** the response is HTTP 422 with field errors

### Requirement: Spam checks run before storage

Submission SHALL silently discard honeypot-filled requests, limit content to two links, reject duplicate content from the same IP hash on the same post within 10 minutes, and rate-limit to 3 attempts per 10 minutes per IP hash. Honeypot/disguised spam SHALL return a success-shaped response without storing.

#### Scenario: Honeypot filled

- **WHEN** the hidden website field is non-empty
- **THEN** the response looks successful
- **AND** no comment row is created

#### Scenario: Too many links

- **WHEN** content contains more than two URLs
- **THEN** the response is HTTP 422
- **AND** no comment is created

#### Scenario: Comment flood

- **WHEN** an IP hash exceeds three attempts in 10 minutes
- **THEN** the response is HTTP 429
- **AND** no comment is created

#### Scenario: Duplicate content

- **WHEN** the same IP hash submits identical content to the same post within 10 minutes
- **THEN** the second attempt is rejected
- **AND** only one pending comment exists

### Requirement: Public comments are approved-only and paginated

`GET /api/v1/posts/{slug}/comments` SHALL return only approved comments for published posts, oldest first, with the standard pagination metadata. It SHALL NOT expose email or IP hashes. Post responses SHALL expose an approved `comments_count`.

#### Scenario: Pending comment hidden

- **WHEN** a post has one pending and one approved comment
- **THEN** the public list contains only the approved comment

#### Scenario: Pagination

- **WHEN** more than 20 approved comments exist
- **THEN** page 2 returns the next set with correct meta

#### Scenario: Approved count

- **WHEN** two comments are approved and one is pending
- **THEN** the post's `comments_count` is 2

### Requirement: Comment UI does not block the article

The article page SHALL render the Like button and Comments section as client components after the article content, using a skeleton while comments load. A comment submission SHALL show a pending-moderation confirmation or a field/rate-limit error.

#### Scenario: Slow comments

- **WHEN** the comments request is slow
- **THEN** the article content remains visible
- **AND** the comments area shows a skeleton

#### Scenario: Submit success

- **WHEN** a reader submits a valid comment
- **THEN** the form clears and a moderation notice is shown
