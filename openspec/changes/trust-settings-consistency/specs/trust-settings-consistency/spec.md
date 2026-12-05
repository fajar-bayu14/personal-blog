# Spec Delta

## Purpose

Keeps public brand, contact details, and privacy disclosures consistent with the data the site actually stores.

## ADDED Requirements

### Requirement: Settings support author contact fields

The backend settings defaults and write whitelist SHALL include `author_email` and `author_contact`. Saving them from admin SHALL persist and return them through the public settings endpoint.

#### Scenario: Save contact fields

- **WHEN** admin saves a valid author email and contact
- **THEN** `GET /api/v1/settings` returns both values

#### Scenario: Empty contact

- **WHEN** the fields are cleared
- **THEN** they return null and the UI hides or falls back deliberately

### Requirement: Brand defaults are consistent

The backend default site name and frontend fallbacks SHALL use the same `EAST BLOG'S` brand, and header/footer/home/RSS/sitemap SHALL all render the stored name.

#### Scenario: Empty settings table

- **WHEN** no settings rows exist
- **THEN** public pages show `EAST BLOG'S`
- **AND** RSS uses the same name

### Requirement: About page does not show fake contact data

The About page SHALL use stored author email/contact. If they are absent, it SHALL omit them or show an explicit unavailable state, not a hardcoded address presented as real.

#### Scenario: Missing contact

- **WHEN** author email/contact are empty
- **THEN** the page does not display a fabricated email as the author's contact

### Requirement: Privacy policy covers reader feedback

The privacy page SHALL disclose: comment name/email/content, hashed IP/user-agent, like visitor hash, rate limiting, moderation, retention, and how to request deletion/contact.

#### Scenario: Reader reviews policy

- **WHEN** a reader opens `/privacy`
- **THEN** the policy explains comment/like data and hashed identifiers
- **AND** it names a real contact method

### Requirement: Trust work is committed

The trust pages, brand changes, and settings fields SHALL be committed before a production build/deploy.

#### Scenario: Deploy from commit

- **WHEN** production is built from the release commit
- **THEN** `/about`, `/privacy`, `/terms`, and the new brand are present
