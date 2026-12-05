# Tasks

## 1. Media schema

- [x] 1.1 Add `backend/app/Database/Migrations/2026-12-05-000003_CreateMedia.php` with the metadata columns and unique filename; verify a database test inserts media, reads dimensions/URL, and rejects a duplicate filename.
- [x] 1.2 Add `backend/app/Database/Migrations/2026-12-05-000004_AddFeaturedMediaToPosts.php` adding nullable `featured_media_id`, its index, and the delete trigger that nulls references; verify a test links a post, deletes the media, and sees the post remain with a null reference, and that rollback then re-migrate works.

## 2. API exposure

- [x] 2.1 Add `featured_media_id` to `PostModel::$allowedFields` and batch-load media in `backend/app/Controllers/Api/V1/Post.php`; include `featured_media` in summary and detail responses.
- [x] 2.2 Extend `backend/tests/feature/PostApiTest.php` with a post that has media and one without; verify list and detail responses contain the media fields or `featured_media: null`.

## 3. Demo seeder

- [x] 3.1 Add `backend/app/Database/Seeds/DemoAiPostsSeeder.php` with the five-image manifest, directory creation, download-if-missing, real metadata extraction, transactional category/media/post upserts, computed reading time, and `featured_media_id` + `og_image_url` links.
- [x] 3.2 Add a seeder test that creates five tiny JPEG fixtures at the manifest paths, runs the seeder, and verifies one `ai` category, five published posts, five media rows, featured linkage, and that an unrelated post/category is untouched.
- [x] 3.3 Extend the seeder test to run twice; verify counts stay at one category, five posts, and five media rows, and that existing image files are not downloaded again.
- [x] 3.4 Add `/public/uploads/demo/*` to `backend/.gitignore` and verify the generated demo directory is not tracked.

## 4. Integration and docs

- [x] 4.1 Run `php spark migrate` and `php spark db:seed DemoAiPostsSeeder` on the local database; verify five files under `public/uploads/demo/`, five linked media rows, and five published AI posts returned by the API.
- [x] 4.2 Document the media table, `featured_media` response, demo seeder command, image source/license, and the fact that demo files are untracked in `backend/README.md`.
- [x] 4.3 Run the full PHPUnit suite and confirm media, seeder, post API, and existing tests pass together.

## Workflow follow-up

- Archive the change with `openspec archive media-library-demo-seeder` after review.
