# Proposal

## Why

Public search currently runs escaped `LIKE` across title, excerpt, and the full Markdown body. That becomes slower and less precise as the post count grows. The PRD already calls for SQLite FTS5 with triggers.

## What Changes

- Add an FTS5 virtual table for posts with external content (`title`, `excerpt`, `content_md`).
- Add insert/update/delete triggers and backfill existing posts.
- Replace public/admin `LIKE` search with an FTS5 `MATCH` query built from safely quoted tokens.
- Keep the existing response envelope, filters, pagination, and published-only rules.
- Add tests for title/content/excerpt matches, trigger updates/deletes, drafts, and punctuation-only queries.

Not included: semantic/vector search, fuzzy typo matching, snippet/highlight fields, and custom relevance ranking (newest order is kept initially).

## Capabilities

### New Capabilities

- `post-search`: FTS5-backed search for posts with synchronized triggers and safe query construction.

### Modified Capabilities

None.

## Impact

- One FTS migration after the tag migrations.
- `App\Libraries\PostSearch` used by public/admin post controllers.
- Search tests and README notes.
- No frontend API shape changes; `q` behavior remains the same but is faster/more precise.
