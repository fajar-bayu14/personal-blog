# Tasks

## 1. Backup and restore

- [x] 1.1 Add a timestamped backup command/script for `blog.db` and `writable/uploads`, with retention; verify the DB copy opens and the archive lists files.
- [x] 1.2 Document restore on a copy and run a restore drill: replace DB/uploads, migrate, health check.

## 2. CI

- [x] 2.1 Add `.github/workflows/ci.yml` running backend PHPUnit, frontend lint/build, Composer audit, and npm audit; verify a deliberate failure blocks the job.
- [x] 2.2 Pin PHP/Node versions and required PHP extensions in CI.

## 3. Runbook and monitoring

- [x] 3.1 Add `docs/deploy.md` with env values, docroot/TLS, permissions, migration/seed order, demo prohibition, smoke checks, and rollback; verify commands match the repo.
- [x] 3.2 Document monitoring checks (health, disk, backup age, logs) and alert ownership.

## Workflow follow-up

- Archive the change with `openspec archive deploy-operations` after review.
