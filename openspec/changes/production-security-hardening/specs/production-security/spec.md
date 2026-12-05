# Spec Delta

## Purpose

Closes the P0 security and configuration gaps that make the current deployment unsafe behind a proxy or with default settings.

## ADDED Requirements

### Requirement: Admin password can be rotated safely

A CLI command SHALL set a new admin password using Argon2id, never print or log the plaintext, and update the existing user by email. The admin seeder SHALL refuse known/default/weak passwords and SHALL NOT silently pretend an existing password changed.

#### Scenario: Rotate password

- **WHEN** the operator runs the password command with a valid email and new password
- **THEN** the stored hash changes
- **AND** the old password no longer logs in
- **AND** no plaintext password appears in output or logs

#### Scenario: Weak seed password

- **WHEN** `ADMIN_PASSWORD` is a known default, shorter than 12 characters, or absent
- **THEN** the seeder fails with a clear error
- **AND** no admin user is created or changed

### Requirement: Trusted proxies are configurable

The backend SHALL read trusted proxy addresses from environment configuration and apply them to `Config\App::$proxyIPs`. With a configured proxy, client IP derived from forwarded headers SHALL drive rate limits and visitor hashing.

#### Scenario: Proxy configured

- **WHEN** a request arrives through a configured trusted proxy with a forwarded client IP
- **THEN** throttling and feedback identity use that client IP

#### Scenario: Proxy not configured

- **WHEN** no proxy is configured
- **THEN** the direct remote address is used
- **AND** the deployment runbook warns that throttling collapses behind a proxy

### Requirement: Revalidation is fail-closed

`POST /api/auth/revalidate` SHALL reject every request when `REVALIDATE_SECRET` is missing or empty, and SHALL compare a provided secret using a timing-safe comparison. Only POST SHALL be allowed.

#### Scenario: Missing secret

- **WHEN** the endpoint is called without a configured secret
- **THEN** the response is HTTP 503
- **AND** no cache is revalidated

#### Scenario: Wrong secret

- **WHEN** the provided secret does not match
- **THEN** the response is HTTP 401
- **AND** no cache is revalidated

#### Scenario: Correct secret

- **WHEN** the configured secret matches
- **THEN** the requested tags/path are revalidated

### Requirement: Login throttling has a global IP bucket

Login SHALL enforce both an IP+email bucket (5/min) and a per-IP bucket (20/min), so changing the email does not bypass brute-force protection.

#### Scenario: Email rotation attack

- **WHEN** one IP tries more than 20 login attempts in a minute across different emails
- **THEN** further attempts return HTTP 429

### Requirement: Production browser headers are present

Frontend responses SHALL include HSTS in production, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, a restrictive `Referrer-Policy`, and `Permissions-Policy`. CSP SHALL start in report-only mode to avoid breaking Next.js.

#### Scenario: Response headers

- **WHEN** a public page is requested in production
- **THEN** the configured security headers are present
- **AND** HSTS is only emitted in production

### Requirement: Demo content cannot run in production

Demo seeders SHALL throw when `CI_ENVIRONMENT=production`.

#### Scenario: Demo seeder in production

- **WHEN** `DemoAiPostsSeeder` is run with production environment
- **THEN** it aborts before writing posts, media, or files

### Requirement: Security preflight command

`php spark security:check` SHALL report missing/short JWT and feedback secrets, default admin credentials, non-production environment, localhost CORS, and missing trusted proxies without printing secret values.

#### Scenario: Unsafe production config

- **WHEN** the command runs with default/local values
- **THEN** it lists each unsafe item
- **AND** exits non-zero
