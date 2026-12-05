# Proposal: Homepage Dummy Posts (Schema-Aligned Preview)

## Why
Backend CodeIgniter 4 telah menyelesaikan migrasi tabel `categories` (`2026-12-05-000001_CreateCategories.php`) dan `posts` (`2026-12-05-000002_CreatePosts.php`) lengkap dengan relasi `category_id` dan kolom `views_count`, namun endpoint REST API `/api/v1/posts` dan `/api/v1/categories` belum siap. Halaman index/Homepage frontend perlu menampilkan data dummy dengan schema yang sama persis dengan migrasi backend agar tampilan UI, layout Neubrutalism, badge kategori, dan metrik `views_count` dapat ditinjau dan diuji sambil menunggu API backend aktif.

## What Changes
- Menyelaraskan TypeScript DTO `Post` dan `Category` di `frontend/src/types/api.ts` agar sesuai persis dengan kolom migrasi backend (`CreateCategories.php` & `CreatePosts.php`), termasuk menjadikan `author_id` opsional serta `excerpt` dan `content_md` nullable.
- Menambahkan dataset dummy terstruktur (`frontend/src/lib/dummy-posts.ts`) berisi `categories` dan `posts` (published + featured + non-featured, lengkap dengan `views_count`, `reading_time_min`, `published_at`, dan metadata SEO).
- Memperbarui Homepage (`frontend/src/app/(public)/page.tsx`) agar otomatis menggunakan dummy data sebagai fallback ketika backend port `8080` offline/belum menyediakan API `/api/v1/posts`, sambil menampilkan indikator jelas bahwa data yang tampil adalah *preview dummy*.
- Memperbarui `ArticleCard` (`frontend/src/components/public/article-card.tsx`) untuk menampilkan `views_count` (viewer count) secara ringkas bersama `reading_time_min` dan badge kategori.

## Capabilities

### New Capabilities
- `homepage-dummy-posts`: Penyajian data dummy `posts` dan `categories` di Homepage yang selaras 1:1 dengan schema migrasi backend saat API backend belum tersedia.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/src/types/api.ts` (penyesuaian tipe `Post` & `Category` terhadap migrasi aktual).
- `frontend/src/lib/dummy-posts.ts` (file baru berisi data dummy schema-aligned).
- `frontend/src/app/(public)/page.tsx` (fallback ke dummy data saat `postsRes.offline` atau API belum siap).
- `frontend/src/components/public/article-card.tsx` (menampilkan `views_count` pada kartu artikel).
- Tidak menyentuh `backend/`.
