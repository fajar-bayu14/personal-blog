# Proposal

## Why

`backend/` is still the untouched CodeIgniter 4 app starter: MySQL-oriented DB config, no versioned API layer, and no shared response/error conventions. Before any table or feature work, it needs a small, stable foundation so every later endpoint (posts, media, auth, settings) is built the same way.

## What Changes

- Configure the backend from `.env` for local development, with SQLite3 as the default database.
- Point the database to `writable/database/blog.db` and apply the PRD pragmas (WAL, `synchronous=NORMAL`, foreign keys, busy timeout, memory temp store, ~20MB cache) on every new connection.
- Set `blog_` as the table prefix.
- Add a versioned API skeleton under `/api/v1` with a health endpoint, so the frontend has something real to call.
- Add shared API plumbing: `BaseApiController` with success/error response envelope, JSON exception handling for API routes, and CORS restricted to the configured frontend origin.
- Add a thin service/filter layer convention (empty base classes and route group) so models, auth and resources have an obvious home later.
- Add basic PHPUnit coverage for the health endpoint and the response envelope.

Not included: tables, migrations, seeders, JWT/auth, post/category/tag/media endpoints, and frontend work. A database file may be created/touched only to verify connectivity.

## Capabilities

### New Capabilities

- `database-connection`: env-driven SQLite3 connection, `blog_` table prefix, path under `writable/database/`, and required pragmas applied per connection.
- `api-foundation`: `/api/v1` route group, uniform JSON response envelope, JSON error handling for API requests, CORS policy, and a health endpoint.

### Modified Capabilities

None.

## Impact

- `backend/.env` (new local config), `backend/app/Config/Database.php`, `backend/app/Config/Routes.php`, `backend/app/Config/Cors.php`, `backend/app/Config/Filters.php`, `backend/app/Config/Exceptions.php`.
- New code under `backend/app/Controllers/Api/`, `backend/app/Libraries/`, `backend/app/Filters/`, and `backend/tests/`.
- No new dependencies, no schema changes.
