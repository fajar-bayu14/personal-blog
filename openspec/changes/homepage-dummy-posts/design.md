# Design: Homepage Dummy Posts

## Context
Migrasi backend di `backend/app/Database/Migrations/2026-12-05-000001_CreateCategories.php` dan `2026-12-05-000002_CreatePosts.php` sudah selesai:
- `categories`: `id`, `name`, `slug`, `description`, `created_at`, `updated_at`.
- `posts`: `id`, `category_id`, `title`, `slug`, `excerpt`, `content_md`, `status` (`'draft' | 'published'`), `is_featured`, `reading_time_min`, `views_count`, `meta_title`, `meta_description`, `canonical_url`, `og_image_url`, `noindex`, `published_at`, `created_at`, `updated_at`.
- Catatan penamaan: user menyebut `viewer_count` di permintaan, sedangkan kolom aktual di migrasi backend adalah `views_count`. Frontend tetap menggunakan `views_count` sesuai migrasi agar kontrak 1:1 saat API backend rilis.

## Decisions
1. **Penyelarasan TypeScript DTO (`frontend/src/types/api.ts`)**:
   - Tambahkan `updated_at?: string | null;` pada `Category`.
   - Jadikan `author_id?: number | null;` opsional pada `Post`, serta `excerpt?: string | null;` dan `content_md?: string | null;` nullable sesuai `CreatePosts.php`.
2. **Dataset Dummy (`frontend/src/lib/dummy-posts.ts`)**:
   - Buat 4 kategori realistis (misal: *Engineering*, *Architecture*, *Database*, *Frontend*) dengan `posts_count` terhitung.
   - Buat 6 artikel dummy (`status: "published"`, 1 `is_featured: true`, 5 reguler) dengan variasi `views_count`, `reading_time_min`, `published_at`, dan relasi `category`.
   - Ekspor helper `getDummyPostsWithCategories()` yang mengembalikan `{ categories, posts }` siap pakai.
3. **Fallback Bersyarat di Homepage (`frontend/src/app/(public)/page.tsx`)**:
   - Tetap memanggil `getPosts()` dan `getCategories()` ke `http://localhost:8080/api/v1`.
   - Jika `postsRes.offline` atau `!postsRes.ok` (misal endpoint 404 belum diimplementasi di CI4), gunakan `DUMMY_POSTS` dan `DUMMY_CATEGORIES` dengan flag `isUsingDummy = true`.
   - Tampilkan *compact notice banner* (Neubrutalism `Badge` + teks singkat) di atas feed saat `isUsingDummy === true` agar jelas ini preview dummy, bukan data live.
4. **Tampilan `views_count` di `ArticleCard` (`frontend/src/components/public/article-card.tsx`)**:
   - Tambahkan ikon `Eye` (`lucide-react`) di sebelah `reading_time_min` pada header `ArticleCard` untuk menampilkan `post.views_count.toLocaleString("id-ID")`.
   - Tangani `post.excerpt ?? ""` secara aman karena `excerpt` nullable di migrasi.
