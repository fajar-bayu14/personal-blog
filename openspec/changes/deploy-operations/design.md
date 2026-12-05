# Design

## Context

One host, SQLite, local file cache, and uploaded media under `writable/uploads`. Deployment is manual today.

## Decisions

### Backup command

Add `php spark db:backup` (or a small shell script invoked by Spark) that:

1. Creates `writable/backups/YYYYMMDD-HHMMSS/`.
2. Runs `sqlite3 blog.db ".backup 'backup.db'"` or the equivalent SQLite3 API against the live DB.
3. Archives `writable/uploads/` with `tar`.
4. Writes a manifest and keeps the newest N directories.

Restore is a documented manual operation: stop writes, replace `blog.db` and uploads, fix ownership, run `spark migrate`, hit health.

### CI

Create `.github/workflows/ci.yml` with jobs:

- backend: PHP 8.2/8.5, extensions `intl mbstring sqlite3`, composer install, PHPUnit, composer audit.
- frontend: Node compatible with Next 16, npm ci, lint, build, npm audit --omit=dev.

No deployment step in this change.

### Deploy runbook

Add `docs/deploy.md` (or README section) with env matrix, docroot `backend/public`, TLS termination, `writable` ownership, migration/seed order, demo prohibition, build/start commands, smoke curl list, and rollback.

### Monitoring

Use the existing health endpoint plus simple host checks (disk, backup age, error log). A scheduled curl or uptime monitor is enough for this scale.

## Risks

- **Backups on the same disk do not survive disk loss** → copy off-host.
- **SQLite `.backup` while writes occur** → supported, but verify restore.
- **CI version drift** → pin PHP/Node versions.
- **Runbook rot** → include smoke commands in CI or a checklist.

## Migration Plan

1. Add backup command/tests or a shell script.
2. Add CI workflow.
3. Add runbook and monitoring checklist.
4. Run one backup/restore drill on a copy.
