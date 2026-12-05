# Tasks

## 1. E2E setup

- [x] 1.1 Add Playwright dependency/config with backend+frontend `webServer` entries and trace/screenshot on failure.
- [x] 1.2 Add an isolated DB setup script and `E2eContentSeeder` (admin + one category/post, no demo images); verify the dev DB is untouched.

## 2. E2E flows

- [x] 2.1 Add public specs for homepage live data, article detail, search, and unknown-tag 404/empty behavior (not all posts).
- [x] 2.2 Add CMS specs for BFF login, post create with category, admin/public visibility, and delete cleanup.
- [x] 2.3 Run `npx playwright test` locally; verify traces are produced on a deliberate failure and removed after fix.

## 3. CI

- [x] 3.1 Add an E2E CI job after unit/build jobs with Playwright browser install, setup, and artifact upload on failure.
- [x] 3.2 Verify the workflow YAML parses and document required env values.

## 4. Monitoring

- [x] 4.1 Add `scripts/monitoring/check.sh` with health, disk, backup-age, and log-error checks and configurable thresholds.
- [x] 4.2 Add cron/systemd examples and external uptime recommendation to `docs/deploy.md`.
- [x] 4.3 Run the monitoring check against a healthy and a deliberately stale-backup state.

## Workflow follow-up

- Archive the change with `openspec archive frontend-e2e-monitoring` after review.
