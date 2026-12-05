# Homepage Dummy Posts Specification

## ADDED Requirements

### Requirement: Schema-Aligned Dummy Dataset (`categories` & `posts`)
Frontend MUST menyediakan data dummy `categories` dan `posts` yang seluruh field-nya mengikuti kolom migrasi backend `CreateCategories.php` (`id`, `name`, `slug`, `description`, `created_at`, `updated_at`) dan `CreatePosts.php` (`id`, `category_id`, `title`, `slug`, `excerpt`, `content_md`, `status`, `is_featured`, `reading_time_min`, `views_count`, `meta_title`, `meta_description`, `canonical_url`, `og_image_url`, `noindex`, `published_at`, `created_at`, `updated_at`).

#### Scenario: Dummy posts map directly to backend migration columns
- **WHEN** dataset dummy diimpor oleh Homepage
- **THEN** setiap item `post` memiliki `id`, `category_id`, `title`, `slug`, `excerpt`, `content_md`, `status` (`"published"`), `is_featured`, `reading_time_min`, `views_count`, `noindex`, `published_at`, `created_at`, `updated_at`, serta relasi `category` yang merujuk pada `categories.id`

### Requirement: Homepage Fallback to Dummy Data While Backend API Is Unavailable
Homepage (`/`) MUST menampilkan daftar artikel dummy dan kategori filter ketika backend API pada port `8080` belum aktif atau endpoint `/api/v1/posts` belum tersedia, serta tetap memprioritaskan data live dari API begitu backend aktif.

#### Scenario: Backend offline triggers dummy preview on Homepage
- **WHEN** pengunjung membuka `/` dan request ke `http://localhost:8080/api/v1/posts` gagal terhubung (`offline: true`) atau mengembalikan 404
- **THEN** Homepage merender banner status *Preview Data Dummy*, filter badge kategori, 1 *Featured Article*, dan grid *Latest Articles* dari dataset dummy

#### Scenario: Live backend API overrides dummy data automatically
- **WHEN** `http://localhost:8080/api/v1/posts` merespons `success: true` dengan data live
- **THEN** Homepage merender artikel dari API backend tanpa menampilkan banner dummy preview

### Requirement: Viewer Count Display on Homepage Article Cards
Setiap kartu artikel (`ArticleCard`) di Homepage MUST menampilkan jumlah pembaca (`views_count`) bersama estimasi waktu baca (`reading_time_min`) dan kategori artikel.

#### Scenario: Article card displays views_count
- **WHEN** `ArticleCard` merender sebuah `Post` dengan `views_count: 1240`
- **THEN** kartu menampilkan ikon mata dan angka `1,240` (atau format lokal) secara jelas tanpa merusak tata letak Neubrutalism
