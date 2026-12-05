# Design

## Context

See `proposal.md` for motivation. The backend is the stock CodeIgniter 4.7 app: `app/Config/Database.php` still targets MySQLi, `Routes.php` only has the starter home route, and `BaseController` returns views. PHP 8.5 with `pdo_sqlite` and `sqlite3` is available. No tables, models, or auth exist yet, and this change must not create any.

## Goals / Non-Goals

**Goals:**

- One obvious place for database configuration, with `blog.db` under `writable/database/`.
- Pragmas applied automatically on connect, so migrations, CLI, and HTTP all get the same behavior.
- A minimal `/api/v1` surface that proves routing, CORS, JSON errors, and the envelope work end to end.
- Conventions that later endpoints copy: `BaseApiController`, `ApiResponse`, controller namespace per version.

**Non-Goals:**

- Tables, migrations, seeders, models, repositories, auth/JWT, rate limiting.
- Pagination helper, resource transformers, OpenAPI docs.
- Frontend changes.

## Decisions

### Custom SQLite3 connection driver for pragmas

CI4's SQLite3 config already supports `foreignKeys`, `busyTimeout`, and `synchronous`, but not `journal_mode`, `temp_store`, or `cache_size`. Rather than scattering `PRAGMA` calls in controllers, add `App\Database\SQLite3\Connection` and set `DBDriver` to its namespace (`App\Database\SQLite3`); CI4 instantiates it as the connection. The constructor drops the `DBDriver` parameter so `$db->DBDriver` stays `SQLite3`, which keeps driver-specific framework checks working. Tiny `Query`, `Result`, `Builder`, and `PreparedQuery` subclasses satisfy CI4's companion-class resolution; Forge and Utils resolve to the built-in SQLite3 classes. `initialize()` applies all six pragmas after the parent connects.

Alternative rejected: an event hook, because CI4 has no `DB:connect` event; a `pre_system` bootstrap, because it would connect on every request even when unused and would miss reconnects.

### Path from config, normalized in `Config\Database`

Default `database` is `database/blog.db`. The config constructor runs after env overrides, then prefixes non-absolute paths with `WRITEPATH` and creates the parent directory. This keeps the PRD location (`writable/database/blog.db`) while letting `.env` use a short relative value. Absolute paths still work.

### Table prefix in config, env-overridable

`DBPrefix = blog_` is a config default and `.env` sets it explicitly. The prefix is handled by CI4's query builder, so future models must not hardcode table names in raw SQL; FTS5 virtual tables and their shadow tables will need explicit names later (documented risk).

### JSON errors via a dedicated exception handler

`Config\Exceptions::handler()` inspects the request path and returns `App\Libraries\ApiExceptionHandler` for paths under `api/`, otherwise the framework handler. The API handler returns the error envelope with a status-derived message, no trace, and no exception text for 5xx.

Alternative rejected: CI4's default handler, which returns a different body and, with `display_errors` on, leaks traces.

### CORS as a global filter

Enable the built-in `cors` filter globally and configure `Config\Cors` from a comma-separated `cors.allowedOrigins` env value (default `http://localhost:3000`). This covers preflight and normal responses without per-route filter lists.

### Envelope in a tiny shared class

`App\Libraries\ApiResponse` builds the success/error arrays. `BaseApiController` exposes `success()`/`error()` around it, and the exception handler uses the same builder. This avoids two envelope implementations drifting apart.

## Risks / Trade-offs

- **Custom driver FQCN can surprise future drivers** → keep it isolated to `Config\Database` and document the class; `$tests` deliberately stays on the built-in SQLite3 in-memory driver.
- **WAL on network filesystems** → WAL requires shared memory; document that `writable/` must be on a local filesystem. Single-host personal blog makes this acceptable.
- **`DBPrefix` does not apply to raw SQL or FTS5 shadow tables** → future FTS5 migration must use explicit `blog_posts_fts` names and triggers; noted for the next change.
- **Path check for API errors uses the request URI** → a proxy that rewrites paths could misclassify errors; acceptable for this deployment, and non-API errors still get the normal handler.
- **Directory creation in config** → config constructors run often; `is_dir` makes it cheap and idempotent.

## Migration Plan

1. Update config and add classes/tests with no schema changes.
2. Run `php spark serve` and `GET /api/v1/health`; verify `blog.db` and its parent directory are created.
3. Rollback: revert the touched files; the empty `blog.db` file can be deleted safely.

## Open Questions

None blocking. Page size, auth, and FTS5 details belong to the next changes.
