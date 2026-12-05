# Spec Delta

## Purpose

Gives the admin a protected queue for approving or rejecting comments while keeping public counters consistent.

## ADDED Requirements

### Requirement: Admin comment list requires auth

`GET /api/v1/admin/comments` SHALL require the `auth` filter and support `status`, `page`, and `per_page` (max 50), including the related post title/slug and private email for moderation.

#### Scenario: Unauthenticated list

- **WHEN** the list is requested without a token
- **THEN** the response is HTTP 401

#### Scenario: Pending filter

- **WHEN** an authenticated admin filters `status=pending`
- **THEN** only pending comments are returned with the post reference

### Requirement: Moderation transitions keep counters consistent

Approve SHALL move a comment to `approved` and increment `comments_count` only once. Marking an approved comment as spam or deleting it SHALL decrement the count. Actions SHALL be transactional; missing ids SHALL return 404.

#### Scenario: Approve

- **WHEN** a pending comment is approved
- **THEN** it becomes visible publicly
- **AND** `comments_count` increases by one

#### Scenario: Approve twice

- **WHEN** an already approved comment is approved again
- **THEN** the counter does not increase again

#### Scenario: Spam approved comment

- **WHEN** an approved comment is marked spam
- **THEN** it disappears publicly
- **AND** the count decreases by one

#### Scenario: Delete approved comment

- **WHEN** an approved comment is deleted
- **THEN** the row is gone
- **AND** the count decreases by one

### Requirement: Admin has a moderation page

The CMS SHALL provide `/admin/comments` with status filters, pagination, and approve/spam/delete actions, linked from the admin navigation.

#### Scenario: Moderation page

- **WHEN** the admin opens `/admin/comments`
- **THEN** pending comments are listed with post title and action buttons
- **AND** approving removes the row from the pending filter after refresh
