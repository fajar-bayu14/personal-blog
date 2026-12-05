# Tasks

## 1. Settings

- [x] 1.1 Add `author_email` and `author_contact` to backend settings defaults/whitelist; verify save, empty, and public read tests.
- [x] 1.2 Align the backend default `site_name` and frontend fallbacks to `EAST BLOG'S`; verify header/footer/home/RSS use it.

## 2. Trust content

- [x] 2.1 Update `/about` to use real author email/contact and remove the fabricated fallback; verify JSON-LD only includes a real email.
- [x] 2.2 Update `/privacy` for comment/like data, hashed IP/UA, retention, and a real contact path; verify the page matches the implemented storage.
- [x] 2.3 Verify sitemap includes `/about`, `/privacy`, `/terms` and the build includes all trust pages.

## 3. Release

- [x] 3.1 Commit the trust-pages/brand work and settings fix; verify `git status` is clean before release.
- [x] 3.2 Run backend tests, frontend lint/build, and a public-page smoke check.

## Workflow follow-up

- Archive the change with `openspec archive trust-settings-consistency` after review.
