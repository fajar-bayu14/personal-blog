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
| `blog_posts` | Post content, unique slug, `draft`/`published` status, optional category and featured media, tags, SEO fields, timestamps |
| `blog_tags` | Tag name and unique slug |
| `blog_post_tags` | Post/tag join with composite unique and tag index |
| `blog_media` | Image metadata: unique filename, MIME type, size, dimensions, URL path, alt text, timestamps |
| `blog_post_likes` | One row per post/visitor hash; unique composite key |
| `blog_comments` | Moderated comments with pending/approved/spam status and hashed IP/UA |
| `blog_settings` | Site identity, SEO defaults, author profile, social links |
| `blog_migrations` | Migration bookkeeping |

Posts reference categories with `ON DELETE SET NULL`. Deleting a media row nulls `posts.featured_media_id` through a database trigger. Public feed and category-archive indexes are created by the posts migration.

`views_count` starts at `0` and is changed only by `PostModel::incrementViews()` using an atomic `views_count = views_count + 1`. The public view endpoint counts at most once per IP address per post in a 30-minute window. The column is excluded from mass assignment.

```bash
php spark migrate
php spark migrate:rollback
```

## Deploy

See [`docs/deploy.md`](../docs/deploy.md) for production env, docroot/TLS, migrations, backup/restore, smoke tests, monitoring, and rollback.

## Demo content

```bash
php spark db:seed DemoAiPostsSeeder
```

The seeder creates the `Artificial Intelligence` (`ai`) category and five published AI articles, downloads five Unsplash images into `public/uploads/demo/`, inserts their metadata into `blog_media`, and links each post to its image. It is idempotent: existing slugs/filenames are updated, files already on disk are skipped, and unrelated rows are untouched.

Images come from Unsplash under the Unsplash License and are development assets. `public/uploads/demo/` is not tracked in git; rerun the seeder to regenerate it.

## Media uploads

Authenticated uploads are stored outside the webroot in `writable/uploads/media/` and served only through the validated media route.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/admin/media` | Upload one image; field `file`, optional `alt_text` |
| `GET` | `/api/v1/admin/media` | Paginated media list |
| `DELETE` | `/api/v1/admin/media/{id}` | Remove the file and row |
| `GET` | `/api/v1/media/{filename}` | Public WebP delivery |

Upload rules: JPEG/PNG/WebP only, maximum 5 MB, maximum 5000 px per side and 25 megapixels, 20 attempts/minute per user+IP. Every accepted image is re-encoded to WebP (quality 82), EXIF is dropped, and the random filename is a 32-hex name plus `.webp`. SVG and GIF are rejected. Served files use `nosniff`, an explicit `image/webp` type, and immutable caching.

Stored `url_path` values look like `/uploads/media/<32hex>.webp`. The frontend rewrites that prefix to this media route. Deleting media nulls `featured_media_id`, but image URLs already written in `content_md` remain broken; review articles before deleting used media.

## Authentication

Public post reads and the view endpoint stay anonymous. Admin and future write routes require a Bearer JWT access token.

Add these to `.env`:

```dotenv
JWT_SECRET = <at least 32 random characters>
JWT_ISSUER = my-blog-api
JWT_AUDIENCE = my-blog-frontend
JWT_ACCESS_TTL = 900
JWT_REFRESH_TTL = 604800
FEEDBACK_SECRET = <at least 32 random characters, or falls back to JWT_SECRET>

ADMIN_NAME = Admin
ADMIN_EMAIL = admin@example.com
ADMIN_PASSWORD = change-me
```

Create the admin user:

```bash
php spark db:seed AdminUserSeeder
```

The seeder requires a valid email and a password of at least 12 characters, and rejects known defaults. It inserts only when the email does not exist; rerunning does not reset the password. To rotate an existing admin password:

```bash
php spark admin:password admin@example.com
```

The command prompts for the new password and never prints it. Passwords use Argon2id.

Production proxy/TLS settings:

```dotenv
TRUSTED_PROXIES = 127.0.0.1,10.0.0.2
app.forceGlobalSecureRequests = true
```

`TRUSTED_PROXIES` is required when the backend runs behind Nginx, a load balancer, Cloudflare, or another reverse proxy; otherwise throttling and feedback de-duplication see the proxy IP. Run `php spark security:check` before deployment; it fails on local defaults, weak secrets, missing proxy trust, HTTP-only mode, and localhost CORS without printing secret values.

`DemoAiPostsSeeder` refuses to run when `CI_ENVIRONMENT=production`.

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

`DBPrefix` applies to Query Builder and model table names, not raw SQL. Raw SQL must use explicit prefixed names; the FTS5 virtual table and triggers use `blog_posts_fts`.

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
| `GET` | `/api/v1/posts` | Published posts, newest first. Query: `page`, `per_page` (max 50), `category` (slug), `featured=1`, `q` |
| `GET` | `/api/v1/posts/{slug}` | Published post detail with content, category, `featured_media`, and SEO fields |
| `GET` | `/api/v1/posts/{slug}/related` | Up to 3 published peers in the same category |
| `POST` | `/api/v1/posts/{slug}/like` | One-way like; one per hashed visitor, 20/min per IP |
| `GET` | `/api/v1/posts/{slug}/comments` | Approved comments, oldest first, paginated |
| `POST` | `/api/v1/posts/{slug}/comments` | Submit a pending comment; honeypot/rate/link checks |
| `POST` | `/api/v1/posts/{slug}/view` | Counts a view once per IP per 30 minutes; returns `counted` and `views_count` |
| `GET` | `/api/v1/categories` | Categories with published post counts |
| `GET` | `/api/v1/tags` | Tags with published post counts |
| `GET` | `/api/v1/posts?tag=slug` | Published posts filtered by tag |
| `GET` | `/api/v1/settings` | Public site identity, SEO defaults, author, social links |
| `GET` | `/api/v1/sitemap-data` | Published slugs and update times for the frontend sitemap |

Admin endpoints require a Bearer token:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/posts` | All statuses; `status`, `q`, pagination |
| `POST` | `/api/v1/admin/posts` | Create; slug generated from title |
| `GET` | `/api/v1/admin/posts/{id}` | Post detail for the editor |
| `PUT` | `/api/v1/admin/posts/{id}` | Update; slug stays unchanged |
| `DELETE` | `/api/v1/admin/posts/{id}` | Delete a post |
| `POST` | `/api/v1/admin/categories` | Create a category with a unique slug |
| `PUT` | `/api/v1/admin/categories/{id}` | Update name/description; slug stays |
| `DELETE` | `/api/v1/admin/categories/{id}` | Delete; posts lose the category |
| `POST` | `/api/v1/admin/tags` | Create a tag with a unique slug |
| `PUT` | `/api/v1/admin/tags/{id}` | Update tag name; slug stays |
| `DELETE` | `/api/v1/admin/tags/{id}` | Delete tag and its post links |
| `PUT` | `/api/v1/admin/settings` | Update whitelisted site settings |
| `GET` | `/api/v1/admin/stats` | Dashboard totals and recent posts |
| `GET` | `/api/v1/admin/comments` | Moderation list; `status` filter and pagination |
| `PUT` | `/api/v1/admin/comments/{id}/approve` | Approve and increment approved count once |
| `PUT` | `/api/v1/admin/comments/{id}/spam` | Mark spam and decrement if previously approved |
| `DELETE` | `/api/v1/admin/comments/{id}` | Delete and decrement if previously approved |

### Post feedback

`posts.likes_count` and `posts.comments_count` are denormalized so feeds and details need no aggregate joins. Likes are one-way and anonymous: the visitor key is an HMAC of IP + user agent using `FEEDBACK_SECRET`; raw IPs are never stored. Like requests are limited to 20/min per IP.

Comments require a name, optional private email, and 3–2,000 characters. They start as `pending` and are visible only after approval. Defenses: hidden `website` honeypot, 3 attempts/10 minutes per IP hash, at most two links, and duplicate-content rejection for 10 minutes. Public lists expose approved comments only; emails and hashes never appear publicly. Admin moderation lives at `/admin/comments`.

`q` uses SQLite FTS5 over post title, excerpt, and content (`App\Libraries\PostSearch`). Input is limited to 100 characters, split into up to 10 letter/number tokens, quoted, and joined with `AND`, so FTS operators and punctuation cannot break the query. Public search stays published-only; admin search keeps all matching statuses. Prefix/phrase matching, snippets, and scheduled publishing are not implemented. The FTS index and triggers live in migration `2026-12-06-000004_CreatePostsFts`; rollback drops the triggers and virtual table.

### Caching

Public post list/detail, categories, settings, sitemap data, and related posts return `ETag` plus a public `Cache-Control` policy; `If-None-Match` returns 304. Admin/auth/feedback responses use `no-store`.

`FRONTEND_REVALIDATE_URL` and `REVALIDATE_SECRET` let the backend invalidate Next tags after successful post/category/settings changes. Webhook failures are logged and do not roll back the mutation.

Drafts and unknown slugs return `404` JSON. The list response includes pagination metadata in `meta`. Post list and detail responses include `featured_media` (`null` when no image is linked).
