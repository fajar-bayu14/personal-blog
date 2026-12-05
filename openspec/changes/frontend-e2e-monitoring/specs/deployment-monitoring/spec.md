# Spec Delta

## Purpose

Defines the automated browser checks and the executable production monitoring checks.

## ADDED Requirements

### Requirement: E2E runs in CI

CI SHALL build the frontend, start backend/frontend against the isolated test DB, run Playwright, and upload traces/screenshots on failure.

#### Scenario: E2E failure

- **WHEN** a browser flow fails
- **THEN** CI fails and preserves a trace/screenshot artifact

### Requirement: Monitoring thresholds are configurable

The monitoring script SHALL read `HEALTH_URL`, `DISK_PATH`, `DISK_MIN_PERCENT`, `BACKUP_DIR`, `BACKUP_MAX_AGE_HOURS`, and `LOG_FILE` from environment or defaults.

#### Scenario: Custom deployment

- **WHEN** the operator sets production paths/URLs
- **THEN** the check uses them without editing the script
