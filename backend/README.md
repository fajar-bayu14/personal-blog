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

## Schema

| Table | Purpose |
| :--- | :--- |
| `blog_categories` | Category name, unique slug, description, timestamps |
| `blog_posts` | Post content, unique slug, `draft`/`published` status, optional category and featured media, SEO fields, timestamps |
| `blog_media` | Image metadata: unique filename, MIME type, size, dimensions, URL path, alt text, timestamps |
| `blog_migrations` | Migration bookkeeping |

Posts reference categories with `ON DELETE SET NULL`. Deleting a media row nulls `posts.featured_media_id` through a database trigger. Public feed and category-archive indexes are created by the posts migration.

`views_count` starts at `0` and is changed only by `PostModel::incrementViews()` using an atomic `views_count = views_count + 1`. The public view endpoint counts at most once per IP address per post in a 30-minute window. The column is excluded from mass assignment.

```bash
php spark migrate
php spark migrate:rollback
```

## Demo content

```bash
php spark db:seed DemoAiPostsSeeder
```

The seeder creates the `Artificial Intelligence` (`ai`) category and five published AI articles, downloads five Unsplash images into `public/uploads/demo/`, inserts their metadata into `blog_media`, and links each post to its image. It is idempotent: existing slugs/filenames are updated, files already on disk are skipped, and unrelated rows are untouched.

Images come from Unsplash under the Unsplash License and are development assets. `public/uploads/demo/` is not tracked in git; rerun the seeder to regenerate it.

## Authentication

Public post reads and the view endpoint stay anonymous. Admin and future write routes require a Bearer JWT access token.

Add these to `.env`:

```dotenv
JWT_SECRET = <at least 32 random characters>
JWT_ISSUER = my-blog-api
JWT_AUDIENCE = my-blog-frontend
JWT_ACCESS_TTL = 900
JWT_REFRESH_TTL = 604800

ADMIN_NAME = Admin
ADMIN_EMAIL = admin@example.com
ADMIN_PASSWORD = change-me
```

Create the admin user:

```bash
php spark db:seed AdminUserSeeder
```

The seeder inserts only when the email does not exist; rerunning does not reset the password. Passwords use Argon2id.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Email/password login, returns access and refresh tokens; limited to 5 attempts/minute per IP+email |
| `POST` | `/api/v1/auth/refresh` | Rotates the refresh token and returns a new pair |
| `GET` | `/api/v1/auth/me` | Current user; requires `Authorization: Bearer <access_token>` |
| `POST` | `/api/v1/auth/logout` | Revokes the submitted refresh token |

Access tokens last 15 minutes by default. Refresh tokens are stored only as SHA-256 hashes, rotate on every use, and are revoked on logout. The frontend BFF keeps both tokens in `HttpOnly` cookies; browser JavaScript never receives them.

## Database

- File: `writable/database/blog.db` (created automatically with its parent directory).
- Table prefix: `blog_`.
- Every connection sets WAL, `synchronous=NORMAL`, foreign keys, `busy_timeout=5000`, `temp_store=MEMORY`, and `cache_size=-20000` via `app/Database/SQLite3/Connection.php`.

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
| `POST` | `/api/v1/auth/login` | Admin login; returns access and refresh tokens |
| `POST` | `/api/v1/auth/refresh` | Rotate the refresh token |
| `GET` | `/api/v1/auth/me` | Current user; requires a Bearer access token |
| `POST` | `/api/v1/auth/logout` | Revoke a refresh token |
| `GET` | `/api/v1/posts` | Published posts, newest first. Query: `page`, `per_page` (max 50), `category` (slug), `featured=1` |
| `GET` | `/api/v1/posts/{slug}` | Published post detail with content, category, `featured_media`, and SEO fields |
| `POST` | `/api/v1/posts/{slug}/view` | Counts a view once per IP per 30 minutes; returns `counted` and `views_count` |

Drafts and unknown slugs return `404` JSON. The list response includes pagination metadata in `meta`. Post list and detail responses include `featured_media` (`null` when no image is linked).
