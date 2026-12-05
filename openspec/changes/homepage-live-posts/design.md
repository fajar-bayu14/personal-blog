# Design: Homepage Live Backend Posts Integration

## Context
Hasil inspeksi langsung pada `backend/app/Config/Routes.php` dan `backend/app/Controllers/Api/V1/Post.php`:
- Endpoint yang sudah aktif di backend:
  - `GET /api/v1/health`
  - `GET /api/v1/posts` (`Post::index` — query `page`, `per_page`, `category`, `featured`)
  - `GET /api/v1/posts/{slug}` (`Post::show`)
  - `POST /api/v1/posts/{slug}/view` (`Post::view`)
- Endpoint yang BELUM ada di `Routes.php`: `GET /api/v1/categories`, `GET /api/v1/tags`, `GET /api/v1/settings`, `GET /api/v1/sitemap-data`.
- Payload `Post::summary()` mengembalikan: `id`, `title`, `slug`, `excerpt`, `is_featured`, `reading_time_min`, `views_count`, `published_at`, `created_at`, `updated_at`, `category` (`{ id, name, slug } | null`), `featured_media`. Tidak menyertakan `status`, `category_id`, atau `noindex`.

## Decisions
1. **Default `127.0.0.1:8080` untuk SSR Fetch (`frontend/src/lib/api.ts`)**:
   - Di Linux, `http://localhost:8080` pada `fetch()` Node.js sering mencoba IPv6 `::1` terlebih dahulu dan gagal jika `php spark serve` hanya listen di `127.0.0.1:8080`.
   - Gunakan `http://127.0.0.1:8080` sebagai default fallback `BACKEND_URL` (dan perbarui `.env.local`/`.env.example`), serta gunakan `cache: "no-store"` pada `getPosts`, `getPostBySlug`, `getCategories`, `getSiteSettings` agar perubahan data di backend (atau saat backend baru dinyalakan) langsung terlihat di `/` tanpa tersangkut cache Next.js.
2. **Kompatibilitas Tipe `Post` (`frontend/src/types/api.ts`)**:
   - Jadikan `status?: PostStatus;` dan `noindex?: boolean;` opsional pada interface `Post`, dan tangani fallback `post.status ?? "published"` di komponen admin jika diperlukan.
3. **Derivasi Kategori di Homepage (`frontend/src/app/(public)/page.tsx`)**:
   - Jika `categoriesRes.ok` bernilai `false` saat `postsRes.ok` bernilai `true`, hitung daftar `Category[]` unik + `posts_count` dari array `posts` yang diterima dari `GET /api/v1/posts`.
   - Banner `Preview Mode: Data Dummy` hanya tampil jika `postsRes.offline` (backend benar-benar tidak terjangkau).
