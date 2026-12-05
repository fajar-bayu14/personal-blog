# Spec Delta

## Purpose

Makes the deployment repeatable and recoverable, with automated quality gates and tested backups.

## ADDED Requirements

### Requirement: Backups cover database and uploads

A command SHALL create a timestamped backup of `writable/database/blog.db` using SQLite's atomic `.backup` mechanism and archive both `writable/uploads/` and `public/uploads/` without stopping the application.

#### Scenario: Backup

- **WHEN** the operator runs the backup command
- **THEN** a database copy and uploads archive are created in the configured backup directory
- **AND** the database copy opens successfully

#### Scenario: Retention

- **WHEN** old backups exceed the configured retention
- **THEN** the oldest backups are removed
- **AND** the newest backup remains

### Requirement: Restore is documented and verified

The runbook SHALL describe restoring the database and uploads to a stopped or maintenance-mode instance, including permissions and post-restore migration/health checks.

#### Scenario: Restore drill

- **WHEN** an operator follows the documented restore steps on a copy
- **THEN** the site serves the backed-up posts/media
- **AND** the health endpoint reports the database as OK

### Requirement: CI gates merges

CI SHALL run backend PHPUnit, frontend `npm run lint`, frontend `npm run build`, Composer audit, and npm audit. Any failure SHALL fail the workflow.

#### Scenario: Broken build

- **WHEN** TypeScript or the backend test suite fails
- **THEN** CI fails before deployment

### Requirement: Production deployment is ordered

The runbook SHALL require: clean commit, production env, migrations, admin seed only, no demo seed, asset build, service reload, and smoke tests.

#### Scenario: Deploy

- **WHEN** an operator follows the runbook
- **THEN** no demo data or uncommitted files reach production
- **AND** smoke checks cover home, article, admin login, and health

### Requirement: Monitoring covers the critical paths

The runbook SHALL define checks for health endpoint, disk space, backup freshness, and error logs, with expected owner/action.

#### Scenario: Stale backup

- **WHEN** the newest backup is older than the threshold
- **THEN** the monitoring check fails and alerts the operator
