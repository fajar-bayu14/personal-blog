# Spec Delta

## Purpose

Lets clients and the Next server avoid re-downloading unchanged public API payloads.

## ADDED Requirements

### Requirement: ETag on public reads

The public post list/detail, categories, settings, and sitemap-data endpoints SHALL compute an `ETag` from the serialized response and support `If-None-Match`.

#### Scenario: Unchanged payload

- **WHEN** the request ETag matches the current response
- **THEN** the API returns 304 with no body

#### Scenario: Changed payload

- **WHEN** the ETag differs
- **THEN** the API returns 200 with the new body and ETag

### Requirement: Cache-Control is explicit

Public reads SHALL set an explicit `Cache-Control` policy suitable for a personal blog. Feedback writes, auth, and admin endpoints SHALL not be publicly cacheable.

#### Scenario: Public list

- **WHEN** `GET /posts` succeeds
- **THEN** the response has a public cache policy
- **AND** an ETag

#### Scenario: Admin response

- **WHEN** an admin endpoint succeeds
- **THEN** it is not marked publicly cacheable
