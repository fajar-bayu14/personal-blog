# Design

## Context

See `proposal.md`. Backend has PHPUnit; frontend has lint/build only. The deploy runbook is documentation, not an executable check.

## Decisions

### Playwright and isolated database

Add `@playwright/test` as a frontend dev dependency. `playwright.config.ts` uses `webServer` with two entries:

- backend: `php spark serve --host 127.0.0.1 --port 8080` with
  `database.default.database=e2e/blog.db`, `ADMIN_EMAIL=e2e@example.com`,
  `ADMIN_PASSWORD=E2e-Password-2026!`, `TRUSTED_PROXIES=127.0.0.1`.
- frontend: `npm run start -- --port 3000` with `BACKEND_API_URL`/`NEXT_PUBLIC_SITE_URL`
  pointing at the test servers.

`scripts/e2e-setup.sh` creates `writable/e2e/`, runs migrations and `AdminUserSeeder`, then inserts one fixed published post/category via a small `E2eContentSeeder` (no demo Unsplash downloads). The test DB is deleted on setup and never points at `writable/database/blog.db`.

### E2E flows

- Home loads the seeded post title; no dummy badge.
- Open article, verify title/content and featured-image path if present.
- Search seeded term via `/search`.
- Visit `/tag/nonexistent-tag` and assert 404/empty, never all posts. This stays valid after `tags-feature` adds real tag archives.
- Admin login via the BFF; create a draft/published post with category; verify admin list; open public URL; delete.
- Use unique slugs per run; clean up the created post.

Failures upload Playwright traces/screenshots.

### Monitoring script

`scripts/monitoring/check.sh`:

- `curl -fsS "$HEALTH_URL"` with timeout.
- `df -P "$DISK_PATH"` and fail below `DISK_MIN_PERCENT` free.
- newest `writable/backups/20*` directory age vs `BACKUP_MAX_AGE_HOURS`.
- `grep -ci 'CRITICAL\|ERROR' "$LOG_FILE"` over the current log.
- print one line per check; exit 1 if any fail.

Defaults are local; production env overrides. Document cron and systemd timer examples plus an external uptime monitor.

### CI

Add an E2E job after backend/frontend jobs: install Playwright browsers, run setup, `npx playwright test`. Keep it separate so unit/build failures surface first. Use the same PHP/Node versions.

## Risks

- **E2E server startup flakiness** → Playwright `webServer` readiness URL and generous timeout.
- **Test DB leakage** → unique e2e path, setup deletes/recreates.
- **CI runtime/browser size** → cache Playwright browsers, upload artifacts only on failure.
- **Monitoring false positives** → configurable thresholds and clear messages.
- **No load/visual testing** → out of scope.

## Migration Plan

1. Add Playwright config/tests and test seeder/setup script.
2. Add CI job.
3. Add monitoring script/docs.
4. Run E2E locally and one monitoring check.
