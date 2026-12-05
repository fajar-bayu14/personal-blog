# Product Requirements Document (PRD)
# Personal Blog & Headless CMS (CodeIgniter 4 + Next.js + SQLite3)

**Versi Dokumen:** 1.0  
**Tanggal:** 2026-12-05  
**Status:** Disetujui untuk Fase Spesifikasi & Implementasi  

---

## 1. Product Overview & Vision

### 1.1 Latar Belakang
WordPress sering kali terasa terlalu berat (*bloated*), lambat tanpa optimasi plugin yang kompleks, dan memiliki *coupling* ketat antara backend dan tampilan frontend. Proyek ini bertujuan membangun **Personal Blog & Headless CMS** yang:
- **Lebih sederhana dan cepat** daripada WordPress.
- **Decoupled (Terpisah total)**: Folder `backend/` (CodeIgniter 4 + SQLite3) dan `frontend/` (Next.js + shadcn/ui) dipisahkan secara eksplisit. Jika di masa depan teknologi frontend ingin diganti (misal ke Astro, SvelteKit, atau Remix), cukup menyesuaikan konsumsi REST API dari `backend/`.
- **SEO-First & Reader-First**: Mengutamakan skor SEO teknis yang tinggi sekaligus kenyamanan membaca (*eye-comfort palette*, tipografi editorial, serta *skeleton loading* yang responsif).

### 1.2 Visi & Prinsip Desain
1. **Simplicity**: Hanya fitur yang benar-benar dibutuhkan untuk personal blog—tanpa plugin bloat.
2. **Speed & Responsiveness**: Waktu muat cepat di sisi server (SQLite WAL + CI4 Cache + Next.js ISR) dan umpan balik instan di sisi klien (Skeleton UI).
3. **Readability**: Kontras warna lembut yang ramah mata, ukuran font nyaman, dan tata letak bebas distraksi.
4. **Portable Contract**: API backend menggunakan format JSON standar (`/api/v1/...`) yang *framework-agnostic*.

### 1.3 Target Persona
| Persona | Kebutuhan Utama |
| :--- | :--- |
| **Penulis / Admin (Single-Author)** | Menulis artikel dengan cepat (Markdown), mengatur SEO metadata dengan preview SERP, mengelola media/gambar ringan, dan melihat ringkasan performa konten melalui dashboard `shadcn/ui` yang bersih. |
| **Pembaca / Visitor** | Membaca artikel dengan nyaman di desktop maupun mobile tanpa sakit mata, navigasi cepat, pencarian instan, dan tidak meninggalkan halaman saat transisi/loading berlangsung berkat *skeleton loading*. |
| **Search Engine Crawler** | Mendapatkan HTML lengkap hasil server-rendering (SSR/ISR), struktur heading semantik, `sitemap.xml`, `robots.txt`, OpenGraph, dan JSON-LD terstruktur. |

---

## 2. Kondisi Workspace & Arsitektur Sistem

### 2.1 Struktur Direktori Proyek
```text
my-blog/
├── backend/          # CodeIgniter 4.7 (PHP 8.5+, SQLite3, REST API)
├── frontend/         # Next.js App Router + Tailwind CSS + shadcn/ui (akan dibuat)
├── openspec/         # Spec-driven development artifacts
└── PRD.md            # Dokumen kebutuhan produk ini
```

### 2.2 Arsitektur High-Level (Decoupled Headless)
```mermaid
flowchart LR
    Reader["Pembaca / Crawler"] -->|"HTTPS"| NextPublic["Next.js Public Blog\n(SSR / ISR + Suspense Skeleton)"]
    Admin["Admin / Penulis"] -->|"HTTPS"| NextAdmin["Next.js CMS Dashboard\n(shadcn/ui + BFF Cookie Proxy)"]
    
    NextPublic -->|"GET /api/v1/*\n(ISR Cache + ETag)"| CI4["CodeIgniter 4.7 API\n(backend/)"]
    NextAdmin -->|"POST/PUT/DELETE /api/v1/*\n(JWT via HttpOnly Cookie)"| CI4
    
    CI4 -->|"On-Demand Revalidate\nWebhook POST /api/revalidate"| NextPublic
    CI4 <-->|"SQLite3 (WAL Mode + FTS5)"| DB[("writable/database/blog.db")]
    CI4 <-->|"WebP Media Storage"| Media[("writable/uploads/")]
```

### 2.3 Alur Publikasi & Cache Revalidation
```mermaid
sequenceDiagram
    participant A as Admin (Next.js Dashboard)
    participant B as Next.js BFF (/api/proxy)
    participant C as CI4 Backend (/api/v1/admin/posts)
    participant D as SQLite3 (WAL)
    participant N as Next.js (/api/revalidate)

    A->>B: Klik "Publish Post"
    B->>C: POST/PUT + Bearer JWT (dari HttpOnly Cookie)
    C->>D: Simpan post + update FTS5 index
    C->>N: Webhook Revalidate (secret + slug/tags)
    N-->>C: 200 OK (Cache ISR dibersihkan)
    C-->>B: 200 OK (Post published)
    B-->>A: Toast sukses & redirect
```

---

## 3. Functional Requirements

### 3.1 Public Blog (Reader Side — Next.js App Router)

| ID | Fitur | Deskripsi Kebutuhan |
| :--- | :--- | :--- |
| **PUB-01** | **Home / Article Feed** | Menampilkan daftar artikel terbaru (*published*), artikel *featured/pinned*, filter kategori populer, dan *pagination* atau *cursor-based load more*. |
| **PUB-02** | **Article Detail Page** | Menampilkan judul, *featured image* (WebP + blur placeholder), tanggal terbit/update, estimasi waktu baca (*reading time*), kategori, tag, **Table of Contents (TOC)** otomatis dari heading `H2`/`H3`, konten Markdown yang dirender dengan *syntax highlighting* untuk blok kode, serta tombol share. |
| **PUB-03** | **Related Posts & View Counter** | Dimuat secara asynchronous via React `<Suspense>` dengan *skeleton placeholder* agar konten utama artikel tidak terblokir. |
| **PUB-04** | **Category & Tag Archive** | Halaman arsip khusus `/category/[slug]` dan `/tag/[slug]` dengan metadata SEO unik per arsip. |
| **PUB-05** | **Full-Text Search** | Pencarian artikel cepat menggunakan endpoint berbasis SQLite FTS5, dilengkapi *debounce* dan *skeleton loading* pada dropdown/halaman hasil pencarian. |
| **PUB-06** | **SEO & Syndication Routes** | Auto-generated `/sitemap.xml`, `/robots.txt`, `/rss.xml`, canonical URL, OpenGraph/Twitter Card dinamis, dan `JSON-LD` (`Article`, `WebSite`, `BreadcrumbList`). |
| **PUB-07** | **Theme Toggle (Eye-Comfort)** | Mendukung Light Mode (*Warm Alabaster*) dan Dark Mode (*Deep Slate*) yang tersimpan di preferensi user (`prefers-color-scheme` fallback). |

### 3.2 CMS Dashboard (Admin Side — `shadcn/ui`)

| ID | Fitur | Deskripsi Kebutuhan |
| :--- | :--- | :--- |
| **CMS-01** | **Authentication** | Halaman login `/admin/login` menggunakan email & password. Sesi dikelola aman via Next.js BFF `HttpOnly` Cookie yang membungkus JWT dari CI4. |
| **CMS-02** | **Dashboard Overview** | Ringkasan statistik: total artikel (Published/Draft), total views, total kategori/tag, serta daftar artikel terbaru/populer dalam kartu dan tabel `shadcn/ui`. |
| **CMS-03** | **Post Management (CRUD)** | Tabel daftar artikel dengan filter status (`draft`, `published`, `scheduled`), pencarian, *bulk/quick status toggle*, dan *skeleton table* saat memuat data. |
| **CMS-04** | **Markdown Editor & Live Preview** | Editor penulisan berbasis **Markdown/MDX** dengan toolbar formatting cepat, *split-pane live preview*, *auto-save* ke local draft/backend, dan *drag-and-drop* upload gambar langsung ke editor. |
| **CMS-05** | **SEO Toolkit per Artikel** | Panel pengaturan SEO di halaman editor: `meta_title` (dengan penghitung karakter), `meta_description`, custom `slug`, `canonical_url`, `og_image`, toggle `noindex`, dan **Live Google SERP Snippet Preview**. |
| **CMS-06** | **Media Library** | Upload gambar (JPG/PNG/WebP), otomatis dikonversi/dioptimasi ke **WebP** di backend CI4, manajemen daftar media dalam grid `shadcn/ui`, serta tombol *copy URL/Markdown*. |
| **CMS-07** | **Category & Tag Management** | CRUD kategori dan tag dengan auto-slug generation dan validasi agar tidak ada slug duplikat. |
| **CMS-08** | **Site & SEO Settings** | Pengaturan global blog: nama situs, tagline, deskripsi default, social links, default OG image, dan konfigurasi *author profile*. |

---

## 4. Database Design (SQLite3 + CodeIgniter 4)

### 4.1 Konfigurasi Optimasi SQLite3
File database disimpan di `backend/writable/database/blog.db`. Pada koneksi CI4 (`app/Config/Database.php` & inisialisasi koneksi), wajib mengaktifkan pragma berikut untuk mencegah `database is locked` dan meningkatkan performa:
```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;
PRAGMA temp_store = MEMORY;
PRAGMA cache_size = -20000; -- ~20MB page cache
```

### 4.2 Entity Relationship Diagram
```mermaid
erDiagram
    USERS ||--o{ POSTS : writes
    CATEGORIES ||--o{ POSTS : categorizes
    POSTS ||--o{ POST_TAGS : has
    TAGS ||--o{ POST_TAGS : tagged_in
    MEDIA ||--o{ POSTS : featured_in

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string bio
        string avatar_url
        datetime created_at
    }

    CATEGORIES {
        int id PK
        string name
        string slug UK
        string description
        datetime created_at
    }

    TAGS {
        int id PK
        string name
        string slug UK
    }

    POSTS {
        int id PK
        int author_id FK
        int category_id FK
        int featured_media_id FK
        string title
        string slug UK
        text excerpt
        text content_md
        string status
        boolean is_featured
        int reading_time_min
        int views_count
        string meta_title
        string meta_description
        string canonical_url
        string og_image_url
        boolean noindex
        datetime published_at
        datetime created_at
        datetime updated_at
    }

    POST_TAGS {
        int post_id FK
        int tag_id FK
    }

    MEDIA {
        int id PK
        string filename
        string original_name
        string mime_type
        int size_bytes
        int width
        int height
        string url_path
        string alt_text
        datetime created_at
    }

    SETTINGS {
        string key PK
        text value
        datetime updated_at
    }
```

### 4.3 Indexing & Full-Text Search (FTS5)
- **Indexes Wajib**:
  - `idx_posts_status_published` pada `posts(status, published_at DESC)` — mempercepat query feed utama.
  - `idx_posts_slug` (Unique) pada `posts(slug)`.
  - `idx_posts_category` pada `posts(category_id, status, published_at DESC)`.
- **Full-Text Search**:
  - Virtual table `posts_fts USING fts5(title, excerpt, content_md, content='posts', content_rowid='id')` yang disinkronkan via SQLite Triggers (`AFTER INSERT`, `AFTER UPDATE`, `AFTER DELETE`) agar pencarian kata kunci berjalan dalam hitungan milidetik.

---

## 5. API Contract Specification (`/api/v1`)

Seluruh endpoint backend CI4 menggunakan prefix `/api/v1` dan mengembalikan format JSON seragam (*framework-agnostic*).

### 5.1 Standard Response Envelope
```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": {
    "page": 1,
    "per_page": 10,
    "total": 42,
    "total_pages": 5
  }
}
```
Format Error:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "slug": "Slug sudah digunakan oleh artikel lain."
  }
}
```

### 5.2 Daftar Endpoint

#### Public Endpoints (Tanpa Auth, Mendukung `ETag` & `Cache-Control`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/posts` | Daftar artikel *published* (query: `page`, `per_page`, `category`, `tag`, `featured`, `q` via FTS5). |
| `GET` | `/api/v1/posts/{slug}` | Detail artikel *published* + kategori, tag, author, dan metadata SEO. |
| `GET` | `/api/v1/posts/{slug}/related` | 3–4 artikel terkait berdasarkan kategori/tag. |
| `POST` | `/api/v1/posts/{slug}/view` | Menambah `views_count` secara ringan (rate-limited per IP/session). |
| `GET` | `/api/v1/categories` | Daftar kategori beserta jumlah artikel *published*. |
| `GET` | `/api/v1/tags` | Daftar tag beserta jumlah artikel *published*. |
| `GET` | `/api/v1/settings` | Pengaturan publik situs (nama blog, deskripsi, social links, author). |
| `GET` | `/api/v1/sitemap-data` | Daftar ringan `{ slug, updated_at }` untuk generate `sitemap.xml` & `rss.xml` di Next.js. |

#### Auth & Admin Endpoints (Protected via Bearer JWT)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Verifikasi kredensial, mengembalikan `access_token` & `refresh_token`. |
| `POST` | `/api/v1/auth/refresh` | Memperbarui `access_token`. |
| `GET` | `/api/v1/auth/me` | Profil admin yang sedang login. |
| `GET` | `/api/v1/admin/stats` | Ringkasan metrik untuk Dashboard Overview. |
| `GET` | `/api/v1/admin/posts` | Daftar semua artikel (`draft`, `scheduled`, `published`) dengan filter & search. |
| `POST` | `/api/v1/admin/posts` | Membuat artikel baru (+ memicu webhook revalidate jika `published`). |
| `GET` | `/api/v1/admin/posts/{id}` | Mengambil detail artikel untuk diedit. |
| `PUT` | `/api/v1/admin/posts/{id}` | Memperbarui artikel (+ webhook revalidate). |
| `DELETE` | `/api/v1/admin/posts/{id}` | Menghapus artikel (+ webhook revalidate). |
| `GET` | `/api/v1/admin/media` | Daftar media yang sudah diupload. |
| `POST` | `/api/v1/admin/media` | Upload gambar, validasi MIME/ukuran, konversi WebP, simpan metadata. |
| `DELETE` | `/api/v1/admin/media/{id}` | Hapus file media & record DB. |
| `POST/PUT/DELETE` | `/api/v1/admin/categories` | CRUD Kategori. |
| `POST/PUT/DELETE` | `/api/v1/admin/tags` | CRUD Tag. |
| `PUT` | `/api/v1/admin/settings` | Update pengaturan global situs & SEO. |

---

## 6. UX, Readability & Performance Requirements

### 6.1 Standar Kenyamanan Pembaca (Reader-First UX)
- **Palet Warna Ramah Mata** (menghindari putih `#FFFFFF` dan hitam `#000000` murni):
  - **Light Mode**: Background `#FAF9F6` (*Warm Alabaster*), Surface Card `#F3F1EC`, Teks Utama `#1E293B` (*Slate 800*), Teks Sekunder `#475569`.
  - **Dark Mode**: Background `#0F172A` (*Deep Slate*), Surface Card `#1E293B`, Teks Utama `#E2E8F0` (*Slate 200*), Teks Sekunder `#94A3B8`.
- **Tipografi Editorial**:
  - Ukuran font artikel: `18px` (`1.125rem`) di desktop, `16px–17px` di mobile.
  - `line-height`: `1.75` untuk paragraf agar mata tidak cepat lelah.
  - Lebar kontainer teks artikel: dibatasi `65ch` hingga `72ch` (*optimal reading measure*).
  - Kombinasi font: Sans-serif modern yang bersih (misal `Inter` atau `Plus Jakarta Sans`) untuk UI & body, serta monospace (`JetBrains Mono`) untuk blok kode.

### 6.2 Strategi Skeleton Loading & SEO (Hybrid Approach)
Agar **SEO tetap maksimal** namun **user tidak melihat layar kosong atau kabur saat loading**:
1. **Route-Level Skeleton (`loading.tsx`)**: Setiap rute utama (`/`, `/blog/[slug]`, `/category/[slug]`, `/admin/*`) memiliki file `loading.tsx` berbasis komponen `<Skeleton />` dari `shadcn/ui` yang bentuknya menyerupai layout asli (mencegah *Layout Shift*).
2. **Streaming `<Suspense>` untuk Komponen Sekunder**: Konten utama artikel di-render langsung di server (ISR), sementara komponen seperti *Related Posts*, *View Counter*, dan *Search Results* dibungkus `<Suspense fallback={<Skeleton />} />`.
3. **Admin Dashboard Data**: Semua tabel, kartu statistik, dan galeri media di dashboard CMS menggunakan skeleton state saat fetching API.

### 6.3 Target Performa & Multi-Layer Caching
| Metrik / Aspek | Target | Strategi Pencapaian |
| :--- | :--- | :--- |
| **LCP (Largest Contentful Paint)** | `< 1.8 detik` | Next.js ISR + `next/image` WebP + priority preload pada hero image. |
| **CLS (Cumulative Layout Shift)** | `< 0.05` | Dimensi gambar eksplisit (`width`/`height` dari tabel `media`) + skeleton berukuran identik. |
| **TTFB (Time to First Byte)** | `< 200 ms` | Halaman publik disajikan dari Next.js ISR cache; API CI4 menggunakan File/APCu cache + `ETag`. |
| **SQLite Query Time** | `< 10 ms` | WAL Mode + Composite Indexes + FTS5 untuk search. |

---

## 7. Security & Non-Functional Requirements

1. **Autentikasi Aman**: Password di-hash dengan `password_hash(..., PASSWORD_BCRYPT/ARGON2ID)`. Next.js menyimpan JWT di `HttpOnly; Secure; SameSite=Lax` cookie melalui BFF Route Handler (`/api/auth/*`) sehingga token tidak pernah diakses oleh JavaScript browser.
2. **CORS Ketat**: CI4 hanya mengizinkan origin dari domain/port `frontend/` yang dikonfigurasi di `.env`.
3. **Validasi Upload & Sanitasi**: Upload media hanya menerima ekstensi/MIME gambar valid (`image/jpeg`, `image/png`, `image/webp`), batas ukuran maksimal (misal `5MB`), dan nama file di-randomize. Konten Markdown di-render secara aman tanpa mengeksekusi script berbahaya.
4. **Rate Limiting**: Endpoint login (`/api/v1/auth/login`) dan view counter dibatasi menggunakan CI4 Throttler.
5. **Backup SQLite3**: Karena seluruh data berada dalam satu file `blog.db` (plus folder `uploads/`), backup dapat dilakukan secara atomic menggunakan perintah `sqlite3 blog.db ".backup 'backup.db'"` atau cronjob harian.

---

## 8. Phased Roadmap

### Phase 1 — MVP v1 (Fokus Utama Saat Ini)
- Konfigurasi SQLite3 WAL Mode, Migrations, & Seeders di `backend/` (CodeIgniter 4.7).
- Implementasi REST API `/api/v1` (Auth JWT, Posts CRUD, Categories, Tags, Media WebP Upload, Settings, FTS5 Search).
- Inisialisasi `frontend/` (Next.js App Router + Tailwind CSS + `shadcn/ui`).
- Pembangunan Public Blog (Home, Article Detail + TOC + Syntax Highlight, Archive, Search, Skeleton UI, Theme Toggle, SEO Routes `sitemap.xml`/`robots.txt`/`rss.xml` + JSON-LD).
- Pembangunan CMS Dashboard (`shadcn/ui` sidebar, Login BFF, Post Editor Markdown + Live SEO Preview, Media Library, Categories/Tags, Settings).
- Integrasi Webhook On-Demand Revalidation antara CI4 dan Next.js.

### Phase 2 — Enhancement (v2)
- Scheduled Publishing (cronjob/spark command CI4 untuk auto-publish artikel terjadwal).
- Sistem komentar ringan (integrasi Giscus/GitHub Discussions atau komentar internal dengan moderasi).
- Export/Import seluruh artikel ke arsip `.zip` berisi file `.md`.
- Newsletter subscription sederhana.

---

## 9. Langkah Selanjutnya
Setelah `PRD.md` ini disetujui, implementasi dapat dilanjutkan secara terstruktur menggunakan `openspec/` (membuat proposal & spesifikasi teknis untuk **Backend Foundation & API** terlebih dahulu, diikuti **Frontend Public & CMS Dashboard**).
