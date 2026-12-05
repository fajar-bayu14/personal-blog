# Proposal

## Why

The project has backend tests and CI build/lint, but no browser-level proof that the public blog and CMS flows work together. Monitoring is documented only; there is no executable check for health, disk, backup freshness, or error logs.

## What Changes

- Add Playwright and browser E2E tests for the core public and CMS flows against an isolated SQLite test database.
- Add an E2E CI job that starts the backend/frontend, seeds an admin, and runs the tests.
- Add an executable monitoring check for health, disk usage, backup freshness, and recent error logs.
- Document cron/systemd scheduling for the monitoring check and external uptime monitoring.
- Add npm/Composer scripts or make targets so the checks are easy to run locally and in CI.

Not included: load testing, APM, paid uptime services, visual regression, and destructive production tests.

## Capabilities

### New Capabilities

- `frontend-e2e`: browser tests for public reading, search, admin login, and post create/delete against an isolated environment.
- `deployment-monitoring`: executable health/disk/backup/log checks with documented scheduling.

### Modified Capabilities

None.

## Impact

- `frontend/playwright.config.ts`, `frontend/e2e/*`, `frontend/package.json`.
- `.github/workflows/ci.yml` (E2E job).
- `scripts/monitoring/check.sh` and docs/runbook.
- Test database setup script (migrate + admin seed, no demo content).
