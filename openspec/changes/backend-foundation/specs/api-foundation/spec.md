# Spec Delta

## Purpose

Defines the shared HTTP contract for the backend API so every endpoint returns the same response shape, error format, and access policy.

## ADDED Requirements

### Requirement: Versioned API route group

All backend API endpoints SHALL live under `/api/v1`, and the routing layer SHALL expose a health endpoint at `/api/v1/health`.

#### Scenario: Health endpoint reachable

- **WHEN** a client sends `GET /api/v1/health`
- **THEN** the response is HTTP 200 with a JSON body

#### Scenario: Unknown API route

- **WHEN** a client requests an undefined path under `/api/v1`
- **THEN** the response is a JSON error envelope, not an HTML error page

### Requirement: Success response envelope

Successful API responses SHALL use the envelope `{ "success": true, "message": string, "data": any, "meta": object|null }`. `meta` SHALL be present as `null` when there is no pagination metadata.

#### Scenario: Health success body

- **WHEN** the health endpoint succeeds
- **THEN** the body contains `success: true`
- **AND** `data.status` equals `ok`
- **AND** the `meta` key is present

### Requirement: Error response envelope

Failed API responses SHALL use `{ "success": false, "message": string, "errors": object|null }` with an appropriate HTTP status code, and SHALL never expose stack traces or framework internals.

#### Scenario: Validation-style error

- **WHEN** an API handler reports invalid input
- **THEN** the response has `success: false`, a human-readable `message`, and field errors under `errors`

#### Scenario: Unexpected failure

- **WHEN** an unhandled exception occurs during an API request
- **THEN** the response is JSON with a generic message
- **AND** the HTTP status is 500 unless a safer status applies

### Requirement: CORS policy

The API SHALL allow cross-origin requests only from the frontend origin(s) configured in environment variables.

#### Scenario: Allowed origin

- **WHEN** a request carries an `Origin` matching the configured frontend origin
- **THEN** the response includes the matching `Access-Control-Allow-Origin` header

#### Scenario: Disallowed origin

- **WHEN** a request carries an unconfigured `Origin`
- **THEN** the response does not grant that origin access

### Requirement: Health endpoint checks database connectivity

The health endpoint SHALL report database reachability without exposing credentials or file paths.

#### Scenario: Database reachable

- **WHEN** the database connection succeeds
- **THEN** the response is HTTP 200 with `data.database` equal to `ok`

#### Scenario: Database unreachable

- **WHEN** the database cannot be opened
- **THEN** the response is HTTP 503 with `success: false`
