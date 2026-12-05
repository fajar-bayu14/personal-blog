# Spec Delta

## Purpose

Provides browser-level confidence that the public blog and CMS work together, and turns production monitoring guidance into an executable check.

## ADDED Requirements

### Requirement: E2E covers public reading

Playwright SHALL verify the homepage renders live seeded posts (not demo fallback), an article detail opens with its title/content, search returns a matching published post, and an unknown tag route is not a misleading all-posts page.

#### Scenario: Home and article

- **WHEN** the test opens `/` and clicks a seeded article
- **THEN** the article title and content are visible

#### Scenario: Search

- **WHEN** the test searches for a seeded term
- **THEN** the matching article appears

### Requirement: E2E covers CMS write flow

Playwright SHALL log in with the test admin, open the post editor, create a post in a category, verify it appears in admin and public pages, then delete it.

#### Scenario: Create and delete post

- **WHEN** the admin creates a post and saves it
- **THEN** the post is listed in admin and reachable publicly
- **AND** deleting it removes it from both

### Requirement: E2E uses an isolated database

The E2E environment SHALL use a dedicated SQLite database and test admin; it SHALL NOT touch the developer/production database or require demo seed content.

#### Scenario: Test setup

- **WHEN** the E2E suite starts
- **THEN** migrations and an admin seed run against the test DB only

### Requirement: Monitoring check is executable

A monitoring script SHALL verify the health endpoint, disk free space, newest backup age, and recent critical/error log entries, exiting non-zero with a clear message on failure.

#### Scenario: Healthy host

- **WHEN** health is 200, disk is above threshold, a recent backup exists, and logs are clean
- **THEN** the check exits 0

#### Scenario: Stale backup

- **WHEN** the newest backup is older than the configured threshold
- **THEN** the check exits non-zero and names the backup issue

### Requirement: Monitoring is scheduled and documented

The runbook SHALL include cron/systemd timer examples and an external uptime check recommendation.

#### Scenario: Operator setup

- **WHEN** the operator follows the runbook
- **THEN** the monitoring script runs on a schedule and failures are actionable
