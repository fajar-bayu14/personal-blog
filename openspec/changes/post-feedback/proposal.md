# Proposal

## Why

Published posts have no reader feedback. Likes and comments would add engagement, but naive designs add spam vectors and put extra per-request queries or writes on the article read path. The current SQLite/WAL setup and atomic `views_count` pattern already show the right shape for a low-traffic personal blog.

## What Changes

- Add denormalized `likes_count` and `comments_count` to posts so feeds and details need no aggregate joins.
- Add `post_likes` with one like per post per anonymous visitor, using a keyed IP+user-agent hash and an idempotent insert.
- Add `POST /api/v1/posts/{slug}/like` with a 20/min rate limit; likes are one-way (no unlike) for now.
- Add `comments` with `pending`/`approved`/`spam` states, private email, hashed IP, and approved-only counting.
- Add public comment submit and paginated approved-comment list endpoints.
- Add honeypot, rate limiting (3 comments/10 min per IP hash), link limits, length limits, and duplicate suppression.
- Add authenticated comment moderation list/approve/spam/delete endpoints and a `/admin/comments` page.
- Add a client-side Like button and Comments section to the article detail page, loaded after the article so they cannot block SSR.
- Keep post reads as a single row fetch; comments/likes use separate endpoints and indexed tables.

Not included: unlike, threaded replies, GitHub/Giscus, Turnstile, email notifications, comment editing, and ML spam detection.

## Capabilities

### New Capabilities

- `post-likes`: denormalized like counts, anonymous visitor de-duplication, rate limiting, and the like endpoint.
- `post-comments`: anonymous moderated comments, spam checks, public submission/list, and approved counts.
- `comment-moderation`: authenticated moderation queue, state transitions, counter updates, and the admin page.

### Modified Capabilities

None.

## Impact

- Migrations: add feedback counters to posts, create `post_likes`, create `comments`.
- `App\Libraries\FeedbackIdentity`, `CommentService` or equivalent helpers.
- Controllers for likes, public comments, and admin comments.
- Post presenter/API adds `likes_count` and `comments_count`.
- Frontend article page, new LikeButton/CommentsSection, admin comments page and nav.
- `.env` adds `FEEDBACK_SECRET`.
- Backend tests; frontend lint/build and smoke.
