# Proposal

## Why

The new trust pages and brand are not fully connected. The frontend added `author_email` and `author_contact`, but the backend settings whitelist drops them. The backend still defaults to the old site name, so the public header/footer/RSS show the old brand. The privacy policy also does not mention the personal data now collected by comments and likes.

## What Changes

- Add `author_email` and `author_contact` to backend settings defaults/whitelist and tests.
- Align backend default brand with `EAST BLOG'S` (or seed a production settings row).
- Make `/about` use real settings; remove the hardcoded fake email fallback or label it clearly.
- Update `/privacy` to disclose comment name/email/content, hashed IP/UA, like visitor hashes, retention, and contact path.
- Verify header/footer/home/RSS/sitemap use the same brand.
- Commit the existing trust-pages/brand work before deployment.

Not included: security hardening, backups, tags, performance.

## Capabilities

### New Capabilities

- `trust-settings-consistency`: backend settings parity, brand consistency, about contact accuracy, and privacy disclosures for reader feedback.

### Modified Capabilities

None.

## Impact

- `backend/app/Libraries/SettingsService.php`, settings tests.
- `frontend/src/app/(public)/about/page.tsx`, `privacy/page.tsx`, brand usages.
- README/legal copy.
