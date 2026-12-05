# Spec Delta

## Purpose

Provides fast, precise full-text search over post titles, excerpts, and content without changing the public API contract.

## ADDED Requirements

### Requirement: Posts are indexed in FTS5

The database SHALL create an FTS5 table indexed on title, excerpt, and content with post id as rowid, and backfill all existing posts.

#### Scenario: Existing post searchable

- **WHEN** the migration runs on existing posts
- **THEN** searching a word from an existing title/content finds it

### Requirement: FTS stays synchronized

Insert, update, and delete triggers SHALL keep the FTS index aligned with `posts`.

#### Scenario: Update removes old term

- **WHEN** a post title changes from "alpha" to "beta"
- **THEN** `alpha` no longer matches and `beta` does

#### Scenario: Delete removes index row

- **WHEN** a post is deleted
- **THEN** its terms no longer match

### Requirement: Search queries are safe

User input SHALL be tokenized and quoted before `MATCH`; punctuation-only or FTS-operator input SHALL NOT cause SQL/FTS syntax errors. Empty input SHALL mean no search filter.

#### Scenario: Operator characters

- **WHEN** a user searches `foo OR bar* "`
- **THEN** the request returns normally (matching the literal tokens, if any)
- **AND** no 500 occurs

### Requirement: Public search respects publication and filters

Public search SHALL return only published posts and SHALL combine with category/tag/featured/pagination filters.

#### Scenario: Draft excluded

- **WHEN** a draft matches
- **THEN** it is absent from public results

#### Scenario: Search plus category

- **WHEN** `q` and `category` are both provided
- **THEN** results satisfy both

### Requirement: Admin search covers all statuses

The admin post list `q` SHALL use the same FTS index while retaining its status filter.

#### Scenario: Admin finds draft

- **WHEN** an admin searches a draft-only term
- **THEN** the draft appears in admin results
