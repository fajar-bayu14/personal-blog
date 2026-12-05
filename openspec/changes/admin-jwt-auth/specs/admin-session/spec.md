# Spec Delta

## Purpose

Keeps browser tokens out of JavaScript, refreshes sessions transparently, protects the CMS dashboard, and preserves public blog reads.

## ADDED Requirements

### Requirement: BFF stores tokens in HttpOnly cookies

The Next.js BFF login route SHALL store the access and refresh tokens in `HttpOnly`, `SameSite=Lax`, path `/` cookies that are `Secure` in production. Token values SHALL NOT appear in the JSON response or browser JavaScript.

#### Scenario: Successful BFF login

- **WHEN** the browser posts valid credentials to `/api/auth/login`
- **THEN** both cookies are set with HttpOnly
- **AND** the response body contains only the public user data

### Requirement: BFF refreshes sessions transparently

The BFF SHALL expose `/api/auth/refresh`, rotate both cookies, and the proxy SHALL retry a protected request once after a 401 refresh. If refresh fails, cookies SHALL be cleared and the proxy SHALL return 401.

#### Scenario: Expired access token

- **WHEN** a proxied request returns 401 and the refresh token is valid
- **THEN** the BFF refreshes, updates cookies, and retries the request once
- **AND** the client receives the retried response

#### Scenario: Refresh failure

- **WHEN** the refresh token is invalid or expired
- **THEN** both cookies are cleared
- **AND** the response is HTTP 401

### Requirement: CMS dashboard requires a session

The `/admin` dashboard SHALL verify the session on the server before rendering. An unauthenticated request SHALL be redirected to `/admin/login`; the login page itself SHALL remain reachable.

#### Scenario: No session

- **WHEN** a browser without a valid token opens `/admin`
- **THEN** it is redirected to `/admin/login`

#### Scenario: Valid session

- **WHEN** a browser with a valid token opens `/admin`
- **THEN** the dashboard renders

### Requirement: State-changing BFF requests validate Origin

Non-GET BFF requests SHALL require an `Origin` header matching the configured site URL. Missing or mismatched origins SHALL return HTTP 403 before contacting the backend.

#### Scenario: Same-origin write

- **WHEN** the dashboard sends a POST with the configured Origin
- **THEN** the request is forwarded

#### Scenario: Cross-site write

- **WHEN** a POST arrives with a different Origin
- **THEN** the response is HTTP 403
- **AND** the backend is not called

### Requirement: Logout revokes the backend session

The BFF logout route SHALL send the refresh token to the backend for revocation, then clear both cookies even if the backend is unavailable.

#### Scenario: Logout

- **WHEN** the user logs out
- **THEN** the refresh token is revoked
- **AND** both cookies are cleared
