# Spec Delta

## Purpose

Guarantees that the backend behaves as a JSON API server only, so no CodeIgniter view or HTML page is ever served over HTTP.

## ADDED Requirements

### Requirement: Web responses are JSON only

Every HTTP response from the backend SHALL have a JSON body using the API envelope or, where a body is not applicable, no body. The backend SHALL NOT render CodeIgniter views or return HTML pages.

#### Scenario: Root URL

- **WHEN** a client requests `GET /`
- **THEN** the response is HTTP 404 with `success: false`
- **AND** the response is not the CodeIgniter welcome page

#### Scenario: Unknown path

- **WHEN** a client requests any path that does not match an API route
- **THEN** the response is HTTP 404 with the JSON error envelope

#### Scenario: API still works

- **WHEN** a client requests `GET /api/v1/health`
- **THEN** the existing JSON success envelope is returned

### Requirement: Non-API routes are blocked by a filter

A global before filter SHALL reject matched routes that do not belong to the API namespace with a JSON 404 before any controller or view runs.

#### Scenario: HTML route registered later

- **WHEN** a route that would render a view is registered outside the API controllers
- **THEN** the filter returns the JSON 404 envelope
- **AND** the view is not rendered

#### Scenario: Allowed API request

- **WHEN** the matched route belongs to the API controllers
- **THEN** the filter allows the request to continue

### Requirement: Web exceptions use the JSON error envelope

Unhandled exceptions for web requests SHALL return JSON with the error envelope and no stack trace, regardless of path. CLI errors SHALL keep the framework's normal CLI output.

#### Scenario: Server error outside API

- **WHEN** an unhandled exception occurs on a non-API web request
- **THEN** the response is JSON with `success: false`
- **AND** no HTML error page or trace is returned

#### Scenario: CLI failure

- **WHEN** an exception occurs in a CLI command
- **THEN** the normal CLI error output is used

### Requirement: CORS headers on error responses

JSON error responses SHALL include the CORS headers for the configured frontend origin when the request carries an `Origin` header.

#### Scenario: Browser error response

- **WHEN** a request with an allowed `Origin` hits a missing API route
- **THEN** the JSON 404 response includes `Access-Control-Allow-Origin`

### Requirement: Starter HTML artifacts removed

The starter `/` route, its controller, and its welcome view SHALL be removed so no HTML surface remains in the application.

#### Scenario: No welcome view file

- **WHEN** the application is deployed
- **THEN** `app/Views/welcome_message.php` is absent
- **AND** no route points to a non-API controller
