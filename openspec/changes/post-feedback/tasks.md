# Tasks

## 1. Database

- [x] 1.1 Add a migration adding `likes_count` and `comments_count` (INTEGER NOT NULL DEFAULT 0) to `posts`; verify defaults on existing rows and that the migration rolls back/reapplies.
- [x] 1.2 Add `post_likes` with post FK cascade, `visitor_hash`, `created_at`, and a unique `(post_id, visitor_hash)` key; verify duplicate inserts fail and deleting a post removes its likes.
- [x] 1.3 Add `comments` with post FK cascade, author fields, content, `pending`/`approved`/`spam` check, hashes, timestamps, and `(post_id, status, created_at)` index; verify status validation and cascade deletion.

## 2. Likes

- [x] 2.1 Add `App\Libraries\FeedbackIdentity` reading `FEEDBACK_SECRET` with `JWT_SECRET` fallback and HMAC methods for IP hash and visitor hash; verify stable/different hashes and raw values never returned.
- [x] 2.2 Add `POST /api/v1/posts/{slug}/like` with published-only lookup, 20/min throttle, `INSERT OR IGNORE`, atomic counter increment, `counted`, and current count; verify first, duplicate, draft, and 429 cases.
- [x] 2.3 Add `likes_count` and `comments_count` to `PostPresenter` and post API tests; verify list/detail return the stored counters.

## 3. Comments

- [x] 3.1 Add a comment service validating name/email/content, URL count, duplicate content, and building the pending row; verify unit tests for each rejection.
- [x] 3.2 Add `POST /api/v1/posts/{slug}/comments` with honeypot, 3/10-minute throttle, link/duplicate checks, pending insert, and moderation response; verify success, honeypot, overflow links, duplicate, rate limit, and unknown post.
- [x] 3.3 Add `GET /api/v1/posts/{slug}/comments` returning approved comments only, oldest first, paginated; verify pending/spam are hidden and the post `comments_count` is approved-only.

## 4. Moderation

- [x] 4.1 Add authenticated `GET /api/v1/admin/comments` with status filter and pagination plus post title/slug lookup; verify 401 and pending filtering.
- [x] 4.2 Add authenticated approve, spam, and delete actions with transactional counter transitions; verify approve-once, spam-decrement, delete-decrement, and 404.
- [x] 4.3 Add `/admin/comments` with status filters, pagination, approve/spam/delete actions, and an admin nav entry; verify the pending list refreshes after an action.

## 5. Frontend

- [x] 5.1 Add `likes_count`/`comments_count` and Comment types, plus a `LikeButton` on the article page that posts through the BFF and shows the count; verify click, pending state, and error feedback.
- [x] 5.2 Add `CommentsSection` after the article content with skeleton, approved list/pagination, name/email/content form, hidden honeypot, moderation notice, and inline errors.
- [x] 5.3 Run `npm run lint` and `npm run build`; verify both pass.

## 6. Verification and docs

- [x] 6.1 Add `FEEDBACK_SECRET` to `.env` and document like/comment endpoints, limits, moderation, hashing, and performance rules in the READMEs.
- [x] 6.2 Smoke-test like, duplicate like, comment submit, pending invisibility, admin approve, public visibility, spam, and count changes against 8080/3000.
- [x] 6.3 Run the full backend PHPUnit suite and confirm feedback tests pass with existing auth, media, content, and foundation tests.

## Workflow follow-up

- Archive the change with `openspec archive post-feedback` after review.
