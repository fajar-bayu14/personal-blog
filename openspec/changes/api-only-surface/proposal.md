# Proposal

## Why

The backend is meant to be a JSON API, but it still serves CodeIgniter's starter HTML page at `/` and can render HTML error pages outside `/api/`. Anyone who finds the backend URL can reach framework views instead of API responses.

## What Changes

- Add an API-only global filter that rejects any matched non-API route with the JSON error envelope and HTTP 404.
- Return JSON for every web exception, not only paths under `/api/`; keep the friendly CLI error output.
- Remove the starter `/` route, `Home` controller, and welcome view so no HTML page ships at all.
- Add CORS headers to JSON error responses when an `Origin` header is present, so browser clients can read API failures.
- Document the API-only rule and the requirement that the web server document root points to `backend/public/`, never `backend/`.

Not included: auth, rate limiting, new API endpoints, and web-server config files for Apache/Nginx.

## Capabilities

### New Capabilities

- `api-only-surface`: the backend never serves HTML or framework views; matched non-API routes and all web errors return the JSON envelope, while API routes behave as before.

### Modified Capabilities

None. `api-foundation` still lives in the unarchived `backend-foundation` change, so this capability stays separate.

## Impact

- `backend/app/Filters/ApiOnly.php` (new), `backend/app/Config/Filters.php`.
- `backend/app/Config/Exceptions.php`, `backend/app/Libraries/ApiExceptionHandler.php`.
- `backend/app/Config/Routes.php`; delete `backend/app/Controllers/Home.php` and `backend/app/Views/welcome_message.php`.
- `backend/tests/` and `backend/README.md`.
