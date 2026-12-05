# Proposal: Homepage Live Backend Posts Integration

## Why
Backend CodeIgniter 4 kini sudah memiliki endpoint publik `GET /api/v1/posts`, `GET /api/v1/posts/{slug}`, dan `POST /api/v1/posts/{slug}/view` pada [Post.php](file:///home/fajarrr/projects/my-blog/backend/app/Controllers/Api/V1/Post.php) dan [Routes.php](file:///home/fajarrr/projects/my-blog/backend/app/Config/Routes.php). Namun di frontend, `apiFetch` masih berpotensi meng-cache error/koneksi offline, `localhost:8080` di Node.js Linux bisa gagal resolve ke IPv6 `::1` saat `spark serve` hanya bind ke `127.0.0.1:8080`, tipe `Post` menuntut field yang tidak ada di `Post::summary()` (`status`, `noindex`), dan endpoint `/api/v1/categories` belum tersedia di backend sehingga filter kategori Homepage perlu diturunkan dari `posts` jika `/categories` belum ada.

## What Changes
- Menyelaraskan tipe `Post` di `frontend/src/types/api.ts` agar field yang hanya muncul di `Post::detail()` atau belum ada di `Post::summary()` (`status`, `noindex`, `category_id`) bersifat opsional.
- Memperbarui `frontend/src/lib/api.ts` (dan `.env.local`/`.env.example`):
  - Menggunakan `http://127.0.0.1:8080` sebagai fallback/default yang aman agar Node `fetch()` tidak gagal IPv6 `::1` terhadap `php spark serve`.
  - Menggunakan `cache: "no-store"` (atau tidak meng-cache respons gagal/offline) pada `getPosts()` / `getPostBySlug()` saat development/dynamic rendering agar data live dari backend langsung tampil begitu server port `8080` aktif.
- Memperbarui `frontend/src/app/(public)/page.tsx` agar:
  - Mengambil `posts` langsung dari `GET /api/v1/posts` (port `8080`).
  - Jika `GET /api/v1/categories` belum tersedia (404), menurunkan daftar kategori beserta `posts_count` secara otomatis dari field `post.category` pada `posts` live.
  - Tetap mempertahankan fallback ke data dummy hanya ketika backend benar-benar offline (`postsRes.offline === true`), dan menampilkan empty state bersih jika backend aktif namun belum ada artikel `published`.

## Capabilities

### New Capabilities
- `homepage-live-posts`: Integrasi langsung Homepage `/` dan detail artikel `/blog/[slug]` dengan endpoint live `GET /api/v1/posts` dan `GET /api/v1/posts/{slug}` di backend CodeIgniter 4 port `8080`.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/src/types/api.ts` (penyesuaian opsionalitas `status`, `noindex` sesuai `Post::summary()`).
- `frontend/src/lib/api.ts` (aman terhadap IPv4 `127.0.0.1:8080` & non-cached error).
- `frontend/src/app/(public)/page.tsx` (turunkan kategori dari live posts jika `/categories` belum ada, serta gunakan data live `GET /api/v1/posts`).
- `frontend/.env.example` & `frontend/.env.local`.
- Tidak mengubah `backend/`.
