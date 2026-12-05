# Production Deployment Runbook

This project has two deployable parts:

- `backend/` — CodeIgniter 4 JSON API, SQLite database, uploaded media.
- `frontend/` — Next.js public blog and CMS/dashboard BFF.

## 1. Prerequisites

- PHP 8.2+ with `intl`, `mbstring`, `sqlite3`, `pdo_sqlite`, `gd`, `curl`, `zip`.
- Composer 2.
- Node.js 20.9+ (22 recommended) and npm.
- Web server (Nginx/Apache) with TLS.
- Writable storage on a local filesystem for SQLite WAL.

## 2. Environment

Backend `.env` must be production-specific:

```dotenv
CI_ENVIRONMENT = production
app.baseURL = 'https://api.example.com/'
app.forceGlobalSecureRequests = true

database.default.database = database/blog.db
database.default.DBPrefix = blog_

cors.allowedOrigins = https://example.com

JWT_SECRET = <32+ random chars>
JWT_ISSUER = my-blog-api
JWT_AUDIENCE = my-blog-frontend
JWT_ACCESS_TTL = 900
JWT_REFRESH_TTL = 604800
FEEDBACK_SECRET = <32+ random chars, different from JWT_SECRET>
FRONTEND_REVALIDATE_URL = https://example.com/api/revalidate
REVALIDATE_SECRET = <same 32+ secret as the frontend>

ADMIN_NAME = <author name>
ADMIN_EMAIL = <real admin email>
ADMIN_PASSWORD = <12+ chars, not a default>

TRUSTED_PROXIES = <proxy IPs, e.g. 127.0.0.1 or Cloudflare ranges>
BACKUP_KEEP = 7
```

Frontend `.env.local` or platform env:

```dotenv
BACKEND_API_URL=https://api.example.com
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_SITE_URL=https://example.com
REVALIDATE_SECRET=<32+ random chars>
```

`NEXT_PUBLIC_SITE_URL` must exactly match the browser origin; otherwise BFF Origin checks reject state-changing requests.

## 3. Build

```bash
cd backend
composer install --no-dev --optimize-autoloader

cd ../frontend
npm ci
npm run build
```

Run the backend under PHP-FPM with the document root at `backend/public/`. Never point the docroot at `backend/` or `backend/writable/`.

## 4. Database and seed order

```bash
cd backend
php spark migrate
php spark db:seed AdminUserSeeder
# Do NOT run DemoAiPostsSeeder in production.
```

Verify first:

```bash
php spark security:check
php spark migrate:status
```

`security:check` must exit 0. It fails on localhost URLs, weak/default secrets, missing proxy trust, HTTP mode, and localhost CORS.

## 5. Files and permissions

- `backend/writable/database/` must be writable by PHP-FPM.
- `backend/writable/uploads/` and `backend/writable/backups/` must be writable by PHP-FPM.
- `backend/public/uploads/demo/` is only for demo assets; production can omit it.
- Do not expose `.env`, SQLite, `writable/`, or `vendor/` over HTTP.

Example ownership:

```bash
chown -R www-data:www-data backend/writable
chmod -R 775 backend/writable
```

## 6. Backup

```bash
cd backend
php spark db:backup --keep 7
```

This creates `writable/backups/<timestamp>/blog.db`, `uploads.zip` (writable + public uploads), and `manifest.json`. Copy backups off-host; same-disk backups do not survive disk loss.

Cron example:

```cron
0 2 * * * cd /var/www/my-blog/backend && php spark db:backup --keep 7 >> writable/logs/backup.log 2>&1
```

### Restore drill

On a copy or maintenance-mode instance:

1. Stop writes / put the app in maintenance.
2. Restore `backup/blog.db` to `writable/database/blog.db`.
3. Extract `uploads.zip` so `writable/*` and `public/*` land in their original locations.
4. Fix ownership/permissions.
5. Run `php spark migrate` and `php spark security:check`.
6. Hit `/api/v1/health` and smoke-test home/article/admin login.

## 7. Smoke tests

```bash
curl -fsS https://api.example.com/api/v1/health
curl -fsS https://example.com/
curl -fsS https://example.com/sitemap.xml
```

Check:

- Home shows live posts, not demo fallback.
- Article detail, comments, likes.
- `/admin/login` works with the real admin credential.
- `/admin/posts`, `/admin/comments`, `/admin/settings` load.
- `/api/revalidate` rejects missing/wrong secret and accepts the configured one.

## 7a. Caching and revalidation

Public reads return `ETag` and `Cache-Control`; a matching `If-None-Match` gets `304`. Next uses tagged revalidation windows: posts/detail 60s, categories/settings/sitemap 300s. Comments, likes, auth, and admin responses are not publicly cached.

After successful post/category/settings changes, the backend calls `FRONTEND_REVALIDATE_URL` with `REVALIDATE_SECRET`. A webhook failure is logged but does not roll back the database.

Manual purge:

```bash
curl -X POST https://example.com/api/revalidate \
  -H 'Content-Type: application/json' \
  -d '{"secret":"<REVALIDATE_SECRET>","tags":["posts"],"slug":"optional-slug"}'
```

## 8. Monitoring

Run the executable check:

```bash
scripts/monitoring/check.sh
```

It checks the health endpoint, free disk space, newest backup age, and recent `CRITICAL`/`ERROR` log lines, printing one line per check and exiting non-zero on failure. Override defaults with `HEALTH_URL`, `DISK_PATH`, `DISK_MIN_PERCENT`, `BACKUP_DIR`, `BACKUP_MAX_AGE_HOURS`, and `LOG_FILE`.

Cron example (every 5 minutes, alert through your own mail/webhook wrapper):

```cron
*/5 * * * * cd /srv/my-blog && HEALTH_URL=https://api.example.com/api/v1/health DISK_PATH=/ BACKUP_DIR=/srv/my-blog/backend/writable/backups LOG_FILE=/srv/my-blog/backend/writable/logs/log-$(date +\%F).log scripts/monitoring/check.sh >> /var/log/my-blog-monitor.log 2>&1
```

systemd timer example:

```ini
# /etc/systemd/system/my-blog-monitor.service
[Unit]
Description=my-blog monitoring check

[Service]
Type=oneshot
WorkingDirectory=/srv/my-blog
Environment=HEALTH_URL=https://api.example.com/api/v1/health
Environment=DISK_PATH=/
Environment=BACKUP_DIR=/srv/my-blog/backend/writable/backups
ExecStart=/srv/my-blog/scripts/monitoring/check.sh

# /etc/systemd/system/my-blog-monitor.timer
[Unit]
Description=Run my-blog monitoring check every 5 minutes

[Timer]
OnBootSec=2min
OnUnitActiveSec=5min

[Install]
WantedBy=timers.target
```

Also use an external uptime monitor (for example Uptime Kuma or a hosted HTTP check) against `GET /api/v1/health` every minute, and alert on HTTP 5xx or login 429 spikes. A local cron check cannot report a host that is fully down.

## 9. Rollback

1. Revert frontend/backend to the previous release commit.
2. Restore the previous database/uploads backup if the schema or data changed.
3. Run `php spark migrate` only if the previous release expects a newer schema; otherwise restore its matching DB.
4. Restart PHP-FPM/Next.
5. Re-run health and smoke tests.

## 10. CI

`.github/workflows/ci.yml` runs:

- Backend PHPUnit + Composer audit.
- Frontend `npm ci`, lint, build, and npm production audit.
- Browser E2E (`frontend/e2e`, Playwright) against an isolated SQLite database created by `scripts/e2e-setup.sh`. The job uploads `frontend/test-results` and `frontend/playwright-report` on failure.

E2E defaults use backend `127.0.0.1:8080` and frontend `localhost:3000`; `E2E_BACKEND_PORT`/`E2E_FRONTEND_PORT` override them locally. The test admin is seeded as `e2e@example.com` / `E2e-Password-2026!` into `backend/writable/e2e/blog.db`, never the development database.

Do not deploy a commit that has not passed CI.
