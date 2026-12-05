# Design

## Context

See `proposal.md`. Posts, categories, media, settings, and auth exist. SQLite runs in WAL mode with `busy_timeout`; `views_count` already uses an atomic increment. There are no reader accounts, so feedback must be anonymous but abuse-resistant.

## Goals / Non-Goals

**Goals:**

- Keep post list/detail reads as one row fetch with no aggregate joins.
- Make like/comment writes small, indexed, and rate-limited.
- Moderate all comments by default.
- Load comment UI after the article so it cannot block LCP.
- Store no raw IP addresses.

**Non-Goals:**

- Unlike, threaded replies, reactions, GitHub/Giscus, Turnstile, notifications, comment editing, media in comments.

## Decisions

### Denormalized counters

Add `posts.likes_count` and `posts.comments_count`, both INTEGER NOT NULL DEFAULT 0. Posts API includes them. Every counter change happens in the same transaction as the corresponding row change.

Alternative rejected: COUNT(*) subqueries on every feed request; slower and harder to cache.

### Anonymous identity and hashing

`App\Libraries\FeedbackIdentity` reads `FEEDBACK_SECRET` (fallback `JWT_SECRET`) and exposes:

- `ipHash(ip)` — HMAC-SHA256 for comments and throttling.
- `visitorHash(ip, userAgent)` — HMAC-SHA256 for like de-duplication.

Raw IP/user-agent values are never stored. The hash is stable per deployment; rotating the secret resets de-duplication.

### One-way likes

`post_likes` stores `(id, post_id, visitor_hash, created_at)` with `UNIQUE(post_id, visitor_hash)` and an FK to posts with `ON DELETE CASCADE`.

`POST /posts/{slug}/like`:

1. Find the published post; 404 otherwise.
2. Throttle `like_<sha1(ip)>` at 20/min.
3. Compute visitor hash.
4. In a transaction, run `INSERT OR IGNORE` and check `affectedRows()`.
5. When inserted, atomically increment `posts.likes_count`.
6. Return `counted` and the current count.

There is no unlike in this change, so counters are monotonic and the UI only needs a total, not a per-visitor liked state.

### Comments and moderation

`comments` stores:

`id`, `post_id` FK CASCADE, `author_name`, `author_email` nullable (private), `content`, `status` TEXT CHECK (`pending`,`approved`,`spam`), `ip_hash`, `user_agent_hash`, `created_at`, `approved_at`, `updated_at`.

Indexes: `(post_id, status, created_at)` and `status, created_at` for the moderation queue.

Submission pipeline:

1. Honeypot field `website` non-empty → success-shaped response, no insert.
2. Throttle `comment_<sha1(ip)>` at 3 per 600 seconds.
3. Validate name 2–80, optional email, content 3–2000, max 2 `http(s)` URLs.
4. Reject duplicate `(post_id, ip_hash, content)` in the last 10 minutes.
5. Insert `pending`; never return pending content publicly.
6. Public count remains unchanged until approval.

Public list returns approved comments only, oldest first, paginated (default 20, max 50). It exposes name, content, created time, and id only.

### Counter transitions

Admin actions run in transactions:

- approve pending → set approved/approved_at, `comments_count + 1`.
- approve already approved → no-op counter.
- spam approved → `comments_count - 1` floored at 0, set spam.
- delete approved → `comments_count - 1` floored at 0, delete row.
- spam/delete pending → no counter change.

A future recount command can repair drift; direct DB edits are out of scope.

### Endpoints

Public:

- `POST /api/v1/posts/{slug}/like`
- `GET /api/v1/posts/{slug}/comments`
- `POST /api/v1/posts/{slug}/comments`

Admin (auth):

- `GET /api/v1/admin/comments?status=&page=&per_page=`
- `PUT /api/v1/admin/comments/{id}/approve`
- `PUT /api/v1/admin/comments/{id}/spam`
- `DELETE /api/v1/admin/comments/{id}`

Admin list joins post titles in PHP (two queries) to avoid prefix-sensitive join conditions.

### Frontend

- `LikeButton` is a client component in the article header; it posts through `/api/proxy`, shows the count, and disables while pending.
- `CommentsSection` is a client component after the article content. It renders an immediate skeleton, fetches approved comments, handles pagination, and contains name/email/content fields plus a hidden honeypot.
- Success shows "menunggu moderasi"; validation/rate-limit errors are displayed inline.
- `/admin/comments` lists pending/all comments with approve, spam, and delete actions; add a nav item.
- Types gain `likes_count`, `comments_count`, `Comment`, and `CommentStatus`.

### Performance

| Risk | Mitigation |
| :--- | :--- |
| Read path slowdown | counters on `posts`, no joins |
| Large comment table | `(post_id, status, created_at)` index + pagination |
| SQLite lock | WAL/busy_timeout already set; writes only on actions; tiny transactions |
| Comment UI blocks LCP | client fetch + skeleton after article |
| Like spam | unique visitor + throttle + monotonic counter |
| Comment spam | pending moderation, honeypot, rate limit, link/duplicate checks |

## Risks / Trade-offs

- **IP+UA de-duplication blocks separate readers on the same NAT/device** → acceptable for a personal blog; a visitor cookie can be added later.
- **No unlike** → accidental likes cannot be removed; UX can add unlike with visitor state later.
- **Manual moderation load** → default pending is safest; optional auto-approve/Turnstile later.
- **Comments are client-rendered** → not part of SSR SEO; acceptable.
- **Email is stored plaintext for moderation** → never returned publicly; encryption can be added if required.
- **Counter drift** → all writes are transactional; add a recount command if manual edits occur.
- **No CAPTCHA** → rate limits + moderation are the current defense; Turnstile is a later option.

## Migration Plan

1. Add counters and feedback tables.
2. Add identity/service/controllers/routes and tests.
3. Add post counters to the presenter.
4. Add frontend components and admin page.
5. Run backend tests, frontend lint/build, and smoke like/comment/approve/public visibility.
