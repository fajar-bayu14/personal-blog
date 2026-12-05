# Spec Delta

## Purpose

Defines natural Indonesian copywriting, consistent first-person perspective, clean JSX markup, and reader-friendly error messaging across static public pages and public UI copy.

## ADDED Requirements

### Requirement: Personal Indonesian Copy on Static Trust Pages
The `/about`, `/privacy`, and `/terms` pages SHALL present Indonesian copywritten in a natural, conversational-professional blog tone using consistent first-person singular ("Saya") perspective instead of stiff translated phrasing or mixed "Kami"/"Saya" pronouns.

#### Scenario: About page fallback bio and motivation
- **WHEN** a visitor views `/about` without custom `author_bio` overrides
- **THEN** the fallback bio and motivation section read naturally in Indonesian using first-person ("Saya") without generic AI-cliché phrasing

#### Scenario: Privacy page pronoun consistency and factual accuracy
- **WHEN** a visitor views `/privacy`
- **THEN** all policy explanations use consistent first-person ("Saya") perspective while accurately preserving technical facts (`views_count`, keyed like hashes, comment moderation, and `localStorage` theme preference)

### Requirement: Clean HTML Emphasis in Terms Page
The `/terms` page SHALL render emphasized terms using valid JSX/HTML `<em>` elements rather than literal Markdown asterisk characters.

#### Scenario: Terms page renders emphasized foreign terms
- **WHEN** a visitor views `/terms`
- **THEN** foreign or technical terms such as `Code Snippets` and `as-is` render as emphasized text without literal `*` characters

### Requirement: Natural Homepage Fallback Tagline
The `/` homepage SHALL display a natural Indonesian fallback tagline when `site_tagline` is not configured in site settings, avoiding robotic em-dash AI patterns.

#### Scenario: Homepage renders default tagline
- **WHEN** a visitor opens `/` and `site_tagline` is unset
- **THEN** the hero section displays a concise, natural Indonesian tagline

### Requirement: Reader-Friendly Search Offline Message
The `/search` page SHALL display a plain, reader-friendly Indonesian message when the search backend is unavailable, without exposing internal port numbers or backend framework details.

#### Scenario: Search backend is unreachable
- **WHEN** a visitor performs a search on `/search` and the backend returns `503` or a network error
- **THEN** the UI informs the visitor in natural Indonesian that search is temporarily unavailable without mentioning `port 8080` or `CodeIgniter 4`
