# Homepage Editorial Layout Specification

## ADDED Requirements

### Requirement: Clean Visitor-Only Public Navigation
Navigasi publik (`SiteHeader`, mobile drawer, `SiteFooter`, dan Homepage `/`) MUST NOT menampilkan tautan atau tombol `CMS` agar pengalaman pembaca bebas dari elemen admin.

#### Scenario: Public header and footer exclude CMS links
- **WHEN** pengunjung membuka halaman publik `/`
- **THEN** header hanya menampilkan brand, tautan pembaca (`Articles`, `Search`), dan `ThemeToggle`, dan footer hanya menampilkan copyright serta tautan `RSS` dan `Sitemap`

### Requirement: Editorial Magazine Hero Split
Homepage (`/`) MUST menampilkan Hero Split bergaya *Read-First Neubrutalism* (`0px` radius, border `3px`/`4px`, hard offset shadow) dengan kolom identitas blog/penulis di kiri dan panel Quick Search + RSS/sosial di kanan.

#### Scenario: Quick search submits to search page
- **WHEN** pengunjung mengetik kata kunci pada input Quick Search di Hero dan menekan Enter atau tombol Cari
- **THEN** browser diarahkan ke `/search?q=<kata_kunci>` (dan halaman `/search` membaca query `q` awal jika tersedia)

### Requirement: Featured + Most Viewed Split Section
Homepage (`/`) MUST menampilkan blok unggulan 2 kolom pada layar desktop (`>= 1024px`): **Featured Article** (`2/3` lebar, latar `--nb-yellow` dengan teks `#000000`) di kiri dan **Most Viewed** (`1/3` lebar, daftar peringkat artikel terpopuler berdasarkan `views_count`) di kanan.

#### Scenario: Most Viewed sidebar ranks posts by views_count
- **WHEN** Homepage merender daftar artikel (baik live maupun dummy)
- **THEN** panel **Most Viewed** menampilkan hingga 4 artikel teratas yang diurutkan menurun berdasarkan `views_count` beserta angka pembacanya

### Requirement: Interactive Category Filter & Sort Bar on Homepage
Homepage (`/`) MUST menyediakan filter kategori interaktif (`All` dan daftar kategori aktif) serta pilihan urutan (`Terbaru` berdasarkan `published_at` dan `Terpopuler` berdasarkan `views_count`) untuk memfilter grid artikel secara langsung.

#### Scenario: Selecting a category filters the article grid
- **WHEN** pengunjung mengklik badge/tombol kategori tertentu di Homepage
- **THEN** grid artikel hanya menampilkan artikel yang memiliki `category_id` atau `category.slug` yang sesuai tanpa reload penuh

### Requirement: Layout-Matched Editorial Skeleton
`frontend/src/app/(public)/loading.tsx` MUST mereplikasi bentuk Hero Split, Filter Bar, Featured + Most Viewed Split, dan grid 3 kolom menggunakan komponen `<Skeleton />` dari `shadcn/ui` untuk menjaga `CLS < 0.05`.

#### Scenario: Loading skeleton matches Editorial Magazine geometry
- **WHEN** rute `/` berada pada status loading
- **THEN** skeleton menampilkan placeholder Hero Split, 2/3 + 1/3 Featured Split, dan 3 kartu grid berdimensi identik
