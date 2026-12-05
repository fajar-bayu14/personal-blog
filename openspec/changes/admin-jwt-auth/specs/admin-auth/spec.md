# Spec Delta

## Purpose

Protects admin and write access with JWT credentials while keeping public blog reads available to readers and crawlers.

## ADDED Requirements

### Requirement: Admin credentials are stored securely

The backend SHALL store users with a required unique email and a password hash produced by `password_hash()` using Argon2id when available. Password hashes SHALL never appear in API responses or logs.

#### Scenario: Duplicate email

- **WHEN** a second user is inserted with an existing email
- **THEN** the insert fails because of the unique constraint

#### Scenario: Successful login

- **WHEN** the seeded admin submits the correct email and password
- **THEN** the response contains an access token, refresh token, expiry, and public user data
- **AND** no password hash is returned

#### Scenario: Wrong password

- **WHEN** the submitted password does not verify
- **THEN** the response is HTTP 401 with `success: false`
- **AND** the message does not reveal whether the email exists

### Requirement: Access tokens protect admin routes

Protected routes SHALL require a valid `Authorization: Bearer <jwt>` access token signed with HS256 and containing subject, issuer, audience, issued-at, and expiry claims. Missing, malformed, expired, or wrongly signed tokens SHALL return HTTP 401 JSON.

#### Scenario: Request without token

- **WHEN** a protected route is called without an Authorization header
- **THEN** the response is HTTP 401 with the JSON error envelope

#### Scenario: Valid token

- **WHEN** a protected route is called with a valid access token
- **THEN** the request reaches the controller
- **AND** `GET /api/v1/auth/me` returns the current user

#### Scenario: Expired token

- **WHEN** a protected route is called with an expired access token
- **THEN** the response is HTTP 401

#### Scenario: Public reads stay public

- **WHEN** `GET /api/v1/posts` is called without a token
- **THEN** the published post list is returned normally

### Requirement: Refresh tokens rotate and can be revoked

Login SHALL issue an opaque refresh token whose SHA-256 hash is stored with an expiry. Refreshing SHALL invalidate the used token and issue a new access/refresh pair. Expired, revoked, or reused refresh tokens SHALL return HTTP 401.

#### Scenario: Refresh succeeds

- **WHEN** a valid refresh token is submitted
- **THEN** a new access token and refresh token are returned
- **AND** the previous refresh token can no longer be used

#### Scenario: Reuse revoked token

- **WHEN** the previous refresh token is submitted again
- **THEN** the response is HTTP 401

#### Scenario: Logout

- **WHEN** the current refresh token is submitted to logout
- **THEN** it is revoked
- **AND** a later refresh with that token returns HTTP 401

### Requirement: Login attempts are rate limited

Login SHALL allow at most five attempts per minute for the same IP address and email combination. Further attempts SHALL return HTTP 429.

#### Scenario: Sixth attempt

- **WHEN** the same IP and email make a sixth login attempt within one minute
- **THEN** the response is HTTP 429
- **AND** credentials are not checked

### Requirement: Admin user is seeded from environment

The project SHALL provide a seeder that creates the single admin user from environment values, hashes the password, and does not duplicate an existing email.

#### Scenario: Missing configuration

- **WHEN** the admin email or password environment value is empty
- **THEN** the seeder fails with a clear configuration error

#### Scenario: Existing admin

- **WHEN** the seeder runs again for an existing email
- **THEN** no duplicate user is created
