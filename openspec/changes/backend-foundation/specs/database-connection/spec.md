# Spec Delta

## Purpose

Defines how the backend connects to its SQLite3 database so every feature uses the same file, table prefix, and performance/safety pragmas.

## ADDED Requirements

### Requirement: Environment-driven SQLite3 connection

The backend SHALL connect to SQLite3 by default and read connection values from environment configuration. The default database file SHALL live at `writable/database/blog.db`.

#### Scenario: Default local connection

- **WHEN** the backend starts without database environment overrides
- **THEN** it connects to the SQLite3 file `writable/database/blog.db`
- **AND** the file's parent directory is created if missing

#### Scenario: Environment override

- **WHEN** `database.default.database` is set in `.env`
- **THEN** the backend uses that path instead of the default file

### Requirement: Table prefix

All application tables SHALL use the `blog_` prefix so the database can share a file with unrelated tables without collisions.

#### Scenario: Table name resolution

- **WHEN** application code queries a table named `posts` through the database layer
- **THEN** the query targets `blog_posts`

### Requirement: SQLite pragmas per connection

Every new SQLite connection SHALL apply the PRD pragmas: WAL journal mode, `synchronous=NORMAL`, foreign keys on, busy timeout 5000 ms, memory temp store, and a ~20 MB page cache.

#### Scenario: Pragmas applied

- **WHEN** a new database connection is opened
- **THEN** `journal_mode` is `wal`
- **AND** `foreign_keys` is `1`
- **AND** `busy_timeout` is `5000`
- **AND** `synchronous` is `1` (NORMAL)

#### Scenario: Concurrent read while writing

- **WHEN** a read occurs while another connection is writing
- **THEN** the read is not rejected as `database is locked`
