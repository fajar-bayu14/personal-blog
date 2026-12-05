#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND="$ROOT/backend"
DB="${E2E_DATABASE:-e2e/blog.db}"

if [[ "$DB" = /* ]]; then
  DB_FILE="$DB"
else
  DB_FILE="$BACKEND/writable/$DB"
fi

if [[ "$DB_FILE" == "$BACKEND/writable/database/blog.db" ]]; then
  echo "Refusing to use the development database for E2E: $DB_FILE" >&2
  exit 1
fi

mkdir -p "$(dirname "$DB_FILE")" "$BACKEND/writable/cache" "$BACKEND/writable/logs" \
  "$BACKEND/writable/session" "$BACKEND/writable/uploads" "$BACKEND/writable/database" \
  "$BACKEND/writable/debugbar"
rm -f "$DB_FILE" "$DB_FILE-shm" "$DB_FILE-wal"

cd "$BACKEND"

run_spark() {
  env "E2E_DATABASE=$DB" php spark "$@"
}

run_spark migrate --all
run_spark db:seed E2eContentSeeder

echo "E2E database ready: $DB_FILE"
