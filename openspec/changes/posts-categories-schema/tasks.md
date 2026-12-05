# Tasks

## 1. Schema

- [x] 1.1 Add `backend/app/Database/Migrations/2026-12-05-000001_CreateCategories.php` with `id`, `name`, unique `slug`, `description`, and timestamps; verify a database test creates a category and rejects a duplicate slug.
- [x] 1.2 Add `backend/app/Database/Migrations/2026-12-05-000002_CreatePosts.php` with the post fields, `draft`/`published` check, and nullable category FK with `ON DELETE SET NULL`; verify tests cover the columns, invalid status rejection, duplicate slug rejection, and category deletion nulling the reference.
- [x] 1.3 Add the composite feed and category indexes in the posts migration; verify `PRAGMA index_list` shows `idx_posts_status_published` and `idx_posts_category_status_published`.
- [x] 1.4 Add `backend/app/Models/PostModel.php` with `incrementViews(int $postId)` using an atomic column increment and `views_count` excluded from mass assignment; verify a test increments twice and reads back `2`.

## 2. Integration and docs

- [x] 2.1 Run `php spark migrate`, verify the tables exist in `blog.db`, then run `php spark migrate:rollback` and `php spark migrate` again; verify both directions succeed and no data-loss steps are skipped.
- [x] 2.2 Document the schema in `backend/README.md`: table names (with `blog_` prefix), post status values, view counter semantics, and the migrate/rollback commands; verify the documented commands match the implementation.
- [x] 2.3 Run the full PHPUnit suite and confirm the schema tests pass together with the existing API tests.

## Workflow follow-up

- Archive the change with `openspec archive posts-categories-schema` after review.
