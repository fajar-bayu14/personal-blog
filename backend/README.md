# Blog Backend (CodeIgniter 4.7)

Headless CMS API for the personal blog. The Next.js frontend will live in `../frontend/`.

## Requirements

- PHP 8.2+ with `intl`, `mbstring`, and `sqlite3`
- Composer
- SQLite3

## Setup

```bash
composer install
cp env .env   # first time only
```

Relevant `.env` keys:

```dotenv
CI_ENVIRONMENT = development
app.baseURL = 'http://localhost:8080/'

# Relative SQLite paths are resolved from writable/.
database.default.database = database/blog.db
database.default.DBPrefix = blog_

# Comma-separated list of frontend origins.
cors.allowedOrigins = http://localhost:3000
```

## Run

```bash
php spark serve --port 8080
curl http://localhost:8080/api/v1/health
```

## Test

```bash
php vendor/bin/phpunit
```

## API-only

The backend never renders CodeIgniter views. Every web response is JSON: any path outside `/api/` returns a JSON 404, including unknown routes and exceptions.

The web server document root must point to `backend/public/`, never `backend/`. If it points at the project root, `.env`, `writable/`, and framework files can be downloaded directly — application code cannot prevent that.

## Database

- File: `writable/database/blog.db` (created automatically with its parent directory).
- Table prefix: `blog_`.
- Every connection sets WAL, `synchronous=NORMAL`, foreign keys, `busy_timeout=5000`, `temp_store=MEMORY`, and `cache_size=-20000` via `app/Database/SQLite3/Connection.php`.
- No application tables or migrations exist yet.

`DBPrefix` applies to Query Builder and model table names, not raw SQL. Future FTS5 virtual and shadow tables must use explicit `blog_` names.

## API

All endpoints live under `/api/v1` and use this envelope:

```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": null
}
```

Errors return `success: false`, a `message`, and `errors`. Unknown API routes and unhandled failures are returned as JSON without stack traces.

Available now:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service and database status |
