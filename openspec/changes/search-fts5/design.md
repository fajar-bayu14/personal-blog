# Design

## Context

Current search in `Post`/`AdminPost` uses escaped LIKE. Posts table is mobile; FTS5 is available in the project's SQLite builds. Tags migrations may land first; the FTS migration uses the next timestamp.

## Decisions

### Migration and prefixes

`2026-12-06-000004_CreatePostsFts.php` uses raw SQL with the configured `DBPrefix`:

```sql
CREATE VIRTUAL TABLE blog_posts_fts USING fts5(
  title, excerpt, content_md,
  content='blog_posts', content_rowid='id'
);
INSERT INTO blog_posts_fts(rowid, title, excerpt, content_md)
SELECT id, title, excerpt, content_md FROM blog_posts;
-- AFTER INSERT / AFTER DELETE / AFTER UPDATE triggers
```

The delete trigger uses the FTS5 external-content `'delete'` command with the old row values. `down()` drops triggers then the virtual table. Raw SQL must use explicit prefixed names because `DBPrefix` is not applied to SQL strings.

### Safe query construction

`App\Libraries\PostSearch`:

1. Trim/limit `q` to 100.
2. Split on non-letter/non-number characters (up to 10 tokens).
3. Wrap each token in double quotes with embedded quotes doubled.
4. Join tokens with `AND`.
5. Query `SELECT rowid FROM <prefix>posts_fts WHERE <prefix>posts_fts MATCH ?`.
6. Return integer ids.

`Post`/`AdminPost` call `whereIn('id', $ids)` before pagination. No match ids → empty page with correct meta. Existing category/status/featured filters remain.

This avoids FTS operator injection (`OR`, `*`, parentheses) and SQL binding issues. It does not provide prefix matching; a later change can add `token*` safely.

### Why ids first

The query builder's `LIKE` path was replaced; a subquery with `MATCH ?` through the builder can be fragile. An ID query plus `whereIn` is simple, testable, and fine for a personal blog. For very large result sets a join could be added later.

### Admin search

Reuse the same `PostSearch` IDs but keep the admin status filter; drafts remain findable in admin.

### Tests

`PostSearchTest`/feature tests:
- title, excerpt, content matches;
- draft excluded publicly;
- admin finds draft;
- update removes old term/adds new;
- delete removes terms;
- punctuation/operator query returns normally;
- tag/category filters combine.

## Risks

- **FTS5 unavailable** → migration fails; document requirement and CI extension check.
- **Token splitting loses phrase search** → acceptable; phrase/prefix is a later enhancement.
- **Many matching ids** → fine at personal-blog scale; move to a join for large data.
- **External-content trigger drift** → backfill plus tests cover insert/update/delete.
- **DBPrefix** → explicit prefixed table/trigger names; future migrations must follow.

## Migration Plan

1. Add FTS migration/triggers/backfill.
2. Add `PostSearch` and wire public/admin controllers.
3. Run tests, rebuild caches, verify search latency.
4. Rollback drops triggers and the virtual table.
