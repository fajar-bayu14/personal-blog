# Public Trust Pages & Brand Specification

## ADDED Requirements

### Requirement: Brand Identity `EAST BLOG'S` & Standard Website Copyright
Seluruh fallback judul situs di frontend MUST menggunakan **`EAST BLOG'S`** (menggantikan `MY BLOG` / `My Blog`), dan `SiteFooter` MUST menampilkan format copyright standar (`© <year> EAST BLOG'S. All rights reserved.`) tanpa teks stack teknis.

#### Scenario: Public layout renders EAST BLOG'S brand and standard copyright
- **WHEN** `getSiteSettings()` belum mengembalikan `site_name` (atau backend offline)
- **THEN** `SiteHeader`, `SiteFooter`, metadata default, dan `HomePage` menampilkan `EAST BLOG'S` dan footer menampilkan `© <year> EAST BLOG'S. All rights reserved.`

### Requirement: Dynamic About Me Page (`/about`) with Author Contact & SEO
Halaman `/about` MUST mengambil data dari `getSiteSettings()` (dengan fallback konten default) untuk menampilkan tujuan blog serta profil penulis (`author_name`, `author_bio`, `author_email`, `author_contact`, `social_github`, `social_twitter`, `social_linkedin`), lengkap dengan `Metadata` SEO dan `JSON-LD` `ProfilePage`.

#### Scenario: About page renders dynamic or fallback author profile
- **WHEN** pengunjung membuka `/about`
- **THEN** halaman menampilkan tujuan blog, profil penulis, informasi kontak/email, tautan sosial media, dan tag `<script type="application/ld+json">`

### Requirement: Privacy Policy (`/privacy`), Terms (`/terms`), Navigation & Sitemap
Frontend MUST menyediakan rute `/privacy` dan `/terms` dengan `Metadata` SEO unik, menautkan `About` di `SiteHeader` & `SiteFooter`, menautkan `Privacy` & `Terms` di `SiteFooter`, serta mendaftarkan `/about`, `/privacy`, dan `/terms` di `sitemap.xml`.

#### Scenario: Sitemap includes trust pages
- **WHEN** `GET /sitemap.xml` diakses
- **THEN** output sitemap menyertakan URL `/`, `/about`, `/privacy`, `/terms`, serta artikel dari `getSitemapData()`
