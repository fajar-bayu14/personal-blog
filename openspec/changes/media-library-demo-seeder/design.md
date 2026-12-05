# Design

## Context

See `proposal.md`. Posts/categories exist, the public posts API is live, and `views_count` works. There is no media schema; the only image field is `posts.og_image_url`. The frontend already allows images from `http://localhost:8080/uploads/**` and its `Post` type has `featured_media_id` / `featured_media`.

## Goals / Non-Goals

**Goals:**

- PRD-aligned media metadata without building the upload pipeline.
- One featured image per post, reusable across posts.
- Repeatable demo content that survives re-runs.
- Demo images downloaded once and reused.

**Non-Goals:**

- Frontend hero-image component, WebP conversion, thumbnails, upload endpoint, media deletion endpoint.
- `post_media` galleries or tags.
- Seeding users/auth or settings.

## Decisions

### Media schema

`2026-12-05-000003_CreateMedia.php` creates `media`:

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | INTEGER | PK autoincrement |
| `filename` | TEXT | not null, unique |
| `original_name` | TEXT | not null |
| `mime_type` | TEXT | not null |
| `size_bytes` | INTEGER | not null, default 0 |
| `width` | INTEGER | not null, default 0 |
| `height` | INTEGER | not null, default 0 |
| `url_path` | TEXT | not null |
| `alt_text` | TEXT | nullable |
| `created_at` | DATETIME | nullable |
| `updated_at` | DATETIME | nullable |

`2026-12-05-000004_AddFeaturedMediaToPosts.php` adds nullable `posts.featured_media_id`, an index on that column, and an `AFTER DELETE` trigger on `media` that sets referencing posts to null. A real FK was rejected because SQLite cannot add it to an existing table and CI4's table rebuild drops `ON DELETE SET NULL`; the trigger gives the required behavior without rebuilding `posts`. `down()` drops the trigger, index, then the column in reverse.

### Files live under the public directory

Demo files are written to `backend/public/uploads/demo/{filename}` and served directly by the web server. This matches the existing `next.config.ts` remote pattern. `backend/.gitignore` ignores the demo directory; the seeder regenerates it.

Rejected for now: `writable/uploads` because serving it would require a file controller and path traversal protection. That belongs with the future upload feature.

### Post API adds `featured_media`

`PostModel` adds `featured_media_id` to `$allowedFields`. The controller batch-loads media for the current page (same pattern as categories) and both summary and detail include:

```json
"featured_media": {
  "id": 1,
  "filename": "ai-transformer.jpg",
  "original_name": "ai-transformer.jpg",
  "mime_type": "image/jpeg",
  "size_bytes": 123456,
  "width": 1600,
  "height": 900,
  "url_path": "/uploads/demo/ai-transformer.jpg",
  "alt_text": "Ilustrasi jaringan saraf...",
  "created_at": "2026-12-05 09:00:00"
}
```

`og_image_url` stays absolute (`baseURL + url_path`) so OpenGraph metadata works.

### Seeder shape

`App\Database\Seeds\DemoAiPostsSeeder` has a public image manifest with five entries: filename, Unsplash source URL, alt text. It:

1. Ensures `public/uploads/demo/`.
2. Downloads any missing file with CI4's HTTP client and a 20-second timeout. Existing files are skipped.
3. Reads real metadata with `filesize()`, `getimagesize()`, and the detected MIME type. A failed download or unreadable image throws with the source URL before any DB write.
4. In one transaction, upserts the `ai` category, five media rows by `filename`, and five posts by `slug`, linking `featured_media_id`.
5. Computes `reading_time_min` from the Markdown word count and sets fixed SEO metadata, view counts, and publish dates.

Images come from Unsplash (`images.unsplash.com`, parameters `w=1600&q=80&auto=format&fit=crop`) under the Unsplash License. They are development assets, not bundled with the application.

### Demo content

One category: `Artificial Intelligence` (`ai`). Five published Indonesian posts with H2/H3 structure for the TOC:

1. `cara-kerja-transformer-dan-attention` (featured)
2. `rag-menghubungkan-llm-dengan-data-sendiri`
3. `fine-tuning-vs-prompt-engineering`
4. `ai-agent-dan-tool-use`
5. `etika-dan-keamanan-model-ai`

Each has a unique image file, excerpt, meta description, reading time, view count, and staggered `published_at`.

### Idempotency

Lookups use stable keys: category slug, post slug, media filename. Updates overwrite demo fields without touching other rows. The seeder never truncates tables. Re-running keeps one category, five posts, and five media rows.

### Tests use pre-created image files

The seeder test creates five tiny JPEGs at the manifest paths before running, so no network is used. It runs the seeder twice and asserts counts, linkage, and that an unrelated post/category remains. The test deletes only files it created.

## Risks / Trade-offs

- **Unsplash availability/license** → URLs verified during implementation; if a URL dies, replace it in the manifest and rerun.
- **SQLite/CI4 table rebuild limitations** → the delete behavior uses a trigger instead of a rebuilt FK; the migration test covers nulling and rollback.
- **Public uploads directory** → fine for demo images; future user uploads must validate MIME/extension and may move to `writable/` with a protected serving route.
- **Absolute `og_image_url` embeds the current baseURL** → changing the backend URL requires reseeding; acceptable for demo data.
- **Seeder requires network on first run** → reruns and offline runs work once files exist; a failed download aborts before DB writes.
- **Frontend still has no image UI** → this change only exposes data; rendering the hero image is a separate frontend change.

## Migration Plan

1. Run migrations; verify media table, FK, and rollback.
2. Run `php spark db:seed DemoAiPostsSeeder`; verify five files, five media rows, five posts.
3. Check `GET /api/v1/posts` and `GET /api/v1/posts/{slug}` include `featured_media`.
4. Rollback: migrations reverse cleanly; demo files can be deleted manually.
