#!/usr/bin/env bash
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:8080/api/v1/health}"
DISK_PATH="${DISK_PATH:-$ROOT}"
DISK_MIN_PERCENT="${DISK_MIN_PERCENT:-10}"
BACKUP_DIR="${BACKUP_DIR:-$ROOT/backend/writable/backups}"
BACKUP_MAX_AGE_HOURS="${BACKUP_MAX_AGE_HOURS:-48}"
LOG_FILE="${LOG_FILE:-$ROOT/backend/writable/logs/log-$(date +%F).log}"

failed=0
ok() { echo "OK   $1"; }
bad() {
  echo "FAIL $1"
  failed=1
}

if curl -fsS --max-time 5 "$HEALTH_URL" >/dev/null 2>&1; then
  ok "health $HEALTH_URL"
else
  bad "health $HEALTH_URL is unreachable"
fi

if used=$(df -P "$DISK_PATH" 2>/dev/null | awk 'NR==2 {gsub("%", "", $5); print $5}'); then
  free=$((100 - used))
  if [ "$free" -ge "$DISK_MIN_PERCENT" ]; then
    ok "disk ${free}% free (minimum ${DISK_MIN_PERCENT}%)"
  else
    bad "disk only ${free}% free (minimum ${DISK_MIN_PERCENT}%)"
  fi
else
  bad "disk path $DISK_PATH is not readable"
fi

newest=$(find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -name '20*' -printf '%T@\n' 2>/dev/null | sort -nr | head -1)

if [ -z "$newest" ]; then
  bad "no backups under $BACKUP_DIR"
else
  age_hours=$((($(date +%s) - ${newest%.*}) / 3600))
  if [ "$age_hours" -le "$BACKUP_MAX_AGE_HOURS" ]; then
    ok "newest backup ${age_hours}h old (maximum ${BACKUP_MAX_AGE_HOURS}h)"
  else
    bad "newest backup ${age_hours}h old (maximum ${BACKUP_MAX_AGE_HOURS}h)"
  fi
fi

if [ ! -f "$LOG_FILE" ]; then
  bad "log file $LOG_FILE not found"
else
  errors=$(grep -ciE 'CRITICAL|ERROR' "$LOG_FILE" || true)
  if [ "$errors" -eq 0 ]; then
    ok "no critical/error log entries"
  else
    bad "$errors critical/error log entries in $LOG_FILE"
  fi
fi

exit "$failed"
