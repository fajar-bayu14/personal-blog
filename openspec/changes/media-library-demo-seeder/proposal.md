# Proposal

## Why

The public post API has no image data and the database has nowhere to store media metadata. The frontend also needs realistic AI-themed posts and images so its read pages can be built against live API data instead of the local dummy fallback.

## What Changes

- Add a `media` table for downloaded image metadata: filename, original name, MIME type, size, dimensions, URL path, alt text, timestamps.
- Add nullable `posts.featured_media_id` referencing `media.id` with `ON DELETE SET NULL`.
- Include a `featured_media` object in post list and detail API responses.
- Add an idempotent demo seeder that creates one `Artificial Intelligence` category and five published AI posts in Indonesian.
- The seeder downloads five images from Unsplash into `backend/public/uploads/demo/`, records them in `media`, and links each post to its image.
- Keep demo files out of git; committing the seeder is enough to regenerate them.

Not included: frontend hero-image rendering, media upload endpoints, WebP conversion, tags, `/categories` and `/settings` endpoints.

## Capabilities

### New Capabilities

- `media-library`: media metadata persistence, the post-to-media reference, and media exposure in post API responses.
- `demo-content-seeder`: idempotent AI demo category/posts plus downloaded images and media records for frontend development.

### Modified Capabilities

None. Existing post API behavior stays the same apart from the added `featured_media` field.

## Impact

- `backend/app/Database/Migrations/`: create media, add `featured_media_id`.
- `backend/app/Database/Seeds/DemoAiPostsSeeder.php` (new), possibly a small image helper.
- `backend/app/Models/PostModel.php`, `backend/app/Controllers/Api/V1/Post.php`.
- `backend/public/uploads/demo/` (generated), `backend/.gitignore`.
- `backend/tests/database/` and `backend/tests/feature/PostApiTest.php`.
- `backend/README.md`.
