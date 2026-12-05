# Design

## Context

See `proposal.md` for motivation. `backend-foundation` already added `/api/v1`, the JSON envelope, a JSON exception handler for paths under `api/`, and global CORS. The starter `/` route, `Home` controller, and `welcome_message.php` are still present.

## Goals / Non-Goals

**Goals:**

- Two independent layers: a filter prevents matched non-API controllers from running; the exception handler covers unmatched routes and failures before/after filters.
- Keep the API contract and existing health endpoint unchanged.
- Keep CLI error output readable.

**Non-Goals:**

- Apache/Nginx hardening files; correct document root remains an operational requirement.
- Removing framework error views, which the CLI handler still uses.
- Returning JSON for CLI commands.

## Decisions

### Filter decides by router controller namespace

`App\Filters\ApiOnly` runs as a global before filter and allows the request when the router's controller name starts with `App\Controllers\Api\`. It also allows `OPTIONS` so the CORS preflight route can run. Everything else gets the JSON 404 envelope.

Alternative rejected: checking the URL path, because a subdirectory deployment changes the visible path while the controller namespace does not.

### The exception handler no longer checks the path

`Config\Exceptions::handler()` always returns `ApiExceptionHandler`. That handler delegates CLI requests to the framework handler and returns the JSON envelope for every web request. This covers unmatched routes, which never reach filters, and keeps one error format for the whole web surface.

### Error responses get CORS headers

When the request is an `IncomingRequest` with an `Origin` header, `ApiExceptionHandler` calls `CorsService::factory()->addResponseHeaders()` before sending. Browser clients can then read 404/500 bodies instead of seeing only a CORS failure.

### Delete the starter HTML surface

Remove the `/` route, `Home` controller, and `welcome_message.php`. The filter would block them anyway; deleting removes dead code and the view file entirely.

### Filter order: CORS first

Register `cors` before `apionly` in the global `before` list so preflight requests short-circuit in the CORS filter and never reach the API-only check.

## Risks / Trade-offs

- **Document root misconfiguration can still expose files** (`writable/`, `.env`) if the web server points at `backend/` → README states the required `public/` document root; app-level code cannot prevent direct file serving.
- **Future non-API controllers are blocked by design** → any new endpoint must live under `App\Controllers\Api`; documented in the filter.
- **`OPTIONS` bypasses the filter** → only the registered preflight closure exists outside the API namespace, so there is no HTML surface to reach; unmatched non-API `OPTIONS` still ends in the JSON 404 handler.
- **Router controller name is read inside a filter** → CI4 routes before filters run, so it is available; a route with a closure controller is not a string and only occurs for OPTIONS, which is already allowed.

## Migration Plan

1. Add the filter/alias and register it globally.
2. Switch the exception handler for web to JSON-only.
3. Remove the starter route/controller/view.
4. Run tests and smoke-test `/`, an unknown path, `/api/v1/health`, and an error response with `Origin`.
5. Rollback: revert the touched files; the deleted starter files are restored from the CodeIgniter skeleton if needed.
