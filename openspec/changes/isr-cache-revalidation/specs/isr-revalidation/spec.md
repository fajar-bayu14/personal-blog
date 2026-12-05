# Spec Delta

## Purpose

Makes public reads cacheable and keeps cached pages fresh after admin changes.

## ADDED Requirements

### Requirement: Public reads are cacheable

Public post list/detail, categories, settings, and sitemap data SHALL return an `ETag` derived from the response body and a `Cache-Control` policy. Conditional requests with a matching `If-None-Match` SHALL return HTTP 304 with no body.

#### Scenario: ETag match

- **WHEN** a client sends the current ETag
- **THEN** the response is HTTP 304
- **AND** no full body is sent

#### Scenario: Content changed

- **WHEN** the underlying data changes
- **THEN** the next response has a different ETag

### Requirement: Frontend uses ISR windows

Public page data fetches SHALL use Next `revalidate` windows and tags instead of `no-store`. Article content may be revalidated after a short window; settings/categories may use a longer window.

#### Scenario: Cached page

- **WHEN** two readers request the same page within the revalidate window
- **THEN** the second request can be served from the Next cache
- **AND** it does not necessarily hit the backend

### Requirement: Admin mutations invalidate caches

After successful post/category/settings mutations, the backend SHALL call the frontend revalidation webhook with the relevant tags/path. A webhook failure SHALL be logged and SHALL NOT roll back the mutation.

#### Scenario: Publish post

- **WHEN** an admin publishes or updates a post
- **THEN** the webhook invalidates `posts` and the post slug
- **AND** the next public request sees fresh content

#### Scenario: Webhook offline

- **WHEN** the frontend webhook is unreachable
- **THEN** the database change still succeeds
- **AND** the failure is logged for retry/manual purge

### Requirement: Dynamic feedback is not cached

Like/comment writes and comment reads SHALL remain uncached and client-fetched.

#### Scenario: New comment approval

- **WHEN** a comment is approved
- **THEN** a later comments fetch reflects it without a full page cache stale window
