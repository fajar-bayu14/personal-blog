# Design

## Context

Frontend trust pages exist in the working tree but are uncommitted. `SettingsService` still has the old brand and lacks two keys. Comments/likes now store hashed IP/UA and private email.

## Decisions

### Settings parity

Add `author_email` and `author_contact` to `SettingsService::DEFAULTS` (null) and `KEYS`. Update `SettingsServiceTest` for persistence, clearing, and public return. Keep unknown keys ignored.

### Brand

Change backend `site_name` default to `EAST BLOG'S` and align frontend fallbacks. If production already has settings rows, update the `site_name` row during deploy or via admin; defaults only apply to empty values.

### About contact

Use `settings.author_email`/`author_contact`; remove the `hello@eastblogs.dev` fallback. If absent, hide the contact block or show “Kontak belum diatur.” Keep JSON-LD email only when a real value exists.

### Privacy policy

Add sections for comments (name, optional private email, content, hashed IP/UA, moderation), likes (hashed visitor key), rate limits, retention, deletion/contact, and admin-only cookies. Avoid claiming that no identifiers are stored; be precise about hashes and email.

### Release hygiene

Commit the trust pages and brand work with the settings change. Add a deploy check that `/about`, `/privacy`, `/terms`, and the expected site name are present after build.

## Risks

- **Existing settings row overrides new default** → deploy must update/clear `site_name`.
- **Publishing author email invites spam** → make it optional; a contact form can replace it later.
- **Legal text is not legal advice** → keep factual, review before launch.
- **Uncommitted work** → enforce clean tree in the deploy runbook.

## Migration Plan

1. Update settings service/defaults/tests.
2. Update About/privacy/brand.
3. Commit and build.
4. Verify public endpoints and pages.
