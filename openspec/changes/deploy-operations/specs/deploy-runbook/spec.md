# Spec Delta

## Purpose

Defines a repeatable production deployment, smoke test, and rollback path.

## ADDED Requirements

### Requirement: Deploy runbook is complete

The runbook SHALL list required environment values, docroot/TLS setup, writable permissions, migration and seed order, demo-data prohibition, asset build, service reload, and smoke tests.

#### Scenario: First deploy

- **WHEN** an operator follows the runbook on a clean host
- **THEN** the public site, admin login, and health endpoint work

#### Scenario: Migration

- **WHEN** migrations run
- **THEN** they complete before the new release serves traffic
- **AND** a failure stops the rollout

### Requirement: Rollback is documented

The runbook SHALL describe reverting code, restoring the previous database/uploads backup, and re-running health checks.

#### Scenario: Failed release

- **WHEN** smoke tests fail after deploy
- **THEN** the operator can restore the previous release and backup using the documented steps

### Requirement: Monitoring is specified

The runbook SHALL define health, disk, backup-freshness, and error-log checks with expected frequency and owner.

#### Scenario: Health failure

- **WHEN** `/api/v1/health` returns non-200
- **THEN** the operator is alerted and follows the documented recovery path
