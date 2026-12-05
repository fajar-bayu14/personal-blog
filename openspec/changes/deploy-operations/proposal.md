# Proposal

## Why

The blog has no backup, restore, CI, monitoring, or production deploy runbook. A single SQLite file plus `writable/uploads` holds all content; losing either loses data. Deploying by hand from a dirty working tree is also unsafe.

## What Changes

- Add a Spark backup command for SQLite and uploads with timestamped output and retention.
- Document and verify restore.
- Add a CI workflow running backend tests, frontend lint/build, and dependency audits.
- Add a production deploy runbook: env template, migrate/seed order, docroot, TLS, permissions, service restart, smoke checks, rollback.
- Add basic monitoring guidance: health endpoint, disk, backup freshness, error log.
- Add a release checklist that refuses uncommitted changes/demo data.

Not included: managed database, multi-instance deployment, Docker/Kubernetes, and full observability stack.

## Capabilities

### New Capabilities

- `backup-restore`: atomic database/upload backups, retention, and restore verification.
- `ci-quality-gate`: automated backend/frontend/audit checks.
- `deploy-runbook`: repeatable production deployment and rollback procedure.

### Modified Capabilities

None.

## Impact

- Backend command(s), backup directory docs, README.
- `.github/workflows/ci.yml` (new).
- `docs/deploy.md` or backend/frontend README sections.
- No schema/API changes.
