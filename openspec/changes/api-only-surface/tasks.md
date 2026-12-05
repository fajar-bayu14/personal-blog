# Tasks

## 1. API-only enforcement

- [x] 1.1 Add `backend/app/Filters/ApiOnly.php` and the `apionly` alias, then register `cors` followed by `apionly` in the global before filters in `backend/app/Config/Filters.php`; verify a feature test with a registered non-API route gets the JSON 404 envelope and the controller never runs.
- [x] 1.2 Change `backend/app/Config/Exceptions.php` to return `ApiExceptionHandler` for all web requests and the framework handler for CLI; verify unit tests cover API and non-API paths choosing the JSON handler and CLI keeping the default.
- [x] 1.3 Add CORS headers in `backend/app/Libraries/ApiExceptionHandler.php` for requests that carry `Origin`; verify a unit test sees `Access-Control-Allow-Origin` on a JSON error response.
- [x] 1.4 Remove the `/` route, `backend/app/Controllers/Home.php`, and `backend/app/Views/welcome_message.php`; verify the files are gone and no route points to a non-API controller via `php spark routes`.

## 2. Verification and docs

- [x] 2.1 Extend `backend/tests/feature/ApiFoundationTest.php` with a blocked non-API route case and confirm the existing health/CORS tests still pass with `php vendor/bin/phpunit`.
- [x] 2.2 Document in `backend/README.md` that the backend is JSON-only, non-API routes return 404 JSON, and the web server document root must be `backend/public/`; verify the README matches the implemented behavior.
- [x] 2.3 Run `php spark serve` and smoke-test `GET /`, `GET /unknown`, `GET /api/v1/health`, and an error request with `Origin`; verify every response is JSON, includes CORS on the error, and no HTML is served.

## Workflow follow-up

- Archive the change with `openspec archive api-only-surface` after review.
