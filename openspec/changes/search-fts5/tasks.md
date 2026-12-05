# Tasks

## 1. FTS schema

- [x] 1.1 Add the FTS5 virtual table migration with external content and backfill; verify migration rollback drops it.
- [x] 1.2 Add insert/update/delete triggers using the explicit `DBPrefix`; verify old terms disappear and new terms match after update/delete.

## 2. Search implementation

- [x] 2.1 Add `App\Libraries\PostSearch` with tokenization/quoting, MATCH query, and id list; verify punctuation/operator input does not error.
- [x] 2.2 Replace public `q` LIKE with FTS ids while preserving published/category/tag/featured/pagination filters; verify title/excerpt/content matches and drafts excluded.
- [x] 2.3 Replace admin `q` LIKE with FTS while retaining status filters; verify admin finds drafts.

## 3. Verification

- [x] 3.1 Add feature tests for backfill, update/delete sync, draft/admin behavior, and combined filters.
- [x] 3.2 Run full backend PHPUnit; verify FTS tests pass with existing content/tag/auth tests.
- [x] 3.3 Update backend README with FTS5 requirement, query behavior, and migration caveat.

## Workflow follow-up

- Archive the change with `openspec archive search-fts5` after review.
