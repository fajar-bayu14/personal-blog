# Tasks

## 1. Database foundation

- [x] 1.1 Update `backend/.env` with `CI_ENVIRONMENT`, `app.baseURL`, `database.default.database = database/blog.db`, `database.default.DBPrefix = blog_`, and `cors.allowedOrigins`; verify `php spark migrate:status` boots and connects without config errors.
- [x] 1.2 Replace the MySQLi default group in `backend/app/Config/Database.php` with a SQLite3 group (`DBDriver` custom, `DBPrefix = blog_`, `foreignKeys`, `busyTimeout = 5000`, `synchronous = 1`), normalize relative paths to `WRITEPATH`, and create the parent directory; verify `writable/database/` exists after running a spark command.
- [x] 1.3 Add `backend/app/Database/SQLite3/Connection.php` applying WAL, `synchronous=NORMAL`, `foreign_keys=ON`, `busy_timeout=5000`, `temp_store=MEMORY`, and `cache_size=-20000`; verify a unit test opens a temp-file connection and asserts each pragma.
- [x] 1.4 Add `backend/writable/database/index.html` and a `/writable/database/*` ignore rule in `backend/.gitignore`; verify the file exists and the rule is present.

## 2. API foundation

- [x] 2.1 Add `backend/app/Libraries/ApiResponse.php` building the standard success/error envelopes; verify unit tests assert `success`, `message`, `data`, `meta`, and `errors` keys.
- [x] 2.2 Add `backend/app/Controllers/Api/BaseApiController.php` exposing `success()` and `error()` JSON responses; verify the health feature test returns the envelope through this class.
- [x] 2.3 Add `backend/app/Controllers/Api/V1/Health.php` reporting `status` and `database`, and register the `/api/v1` route group in `backend/app/Config/Routes.php`; verify `GET /api/v1/health` returns 200 and `data.database = ok`, and an unknown `/api/v1` path returns 404 JSON.
- [x] 2.4 Add `backend/app/Libraries/ApiExceptionHandler.php` and select it from `backend/app/Config/Exceptions.php` for paths under `api/`; verify an unknown API route returns `success: false` with no trace, while existing non-API error behavior is unchanged.
- [x] 2.5 Configure `backend/app/Config/Cors.php` (origins from `cors.allowedOrigins`, JSON headers, common methods, credentials) and enable the `cors` filter before/after in `backend/app/Config/Filters.php`; verify an allowed origin gets `Access-Control-Allow-Origin` and an unlisted origin does not.

## 3. Integration and docs

- [x] 3.1 Add `backend/tests/feature/ApiFoundationTest.php` covering health success, unknown-route error, success envelope shape, CORS allow/deny, `blog_` config prefix, and pragma application; verify `php vendor/bin/phpunit` passes.
- [x] 3.2 Run `php spark serve` and smoke-test `curl -i http://localhost:8080/api/v1/health` plus a preflight `OPTIONS` request with the allowed origin; verify status, JSON body, CORS headers, and that `writable/database/blog.db` is created.
- [x] 3.3 Document backend setup in `backend/README.md`: requirements, `.env` keys, run/test commands, health endpoint, DB location/prefix, and the caveat that `DBPrefix` does not apply to future FTS5 raw SQL; verify the documented commands run as written.

## Workflow follow-up

- Archive the change with `openspec archive backend-foundation` after review.
