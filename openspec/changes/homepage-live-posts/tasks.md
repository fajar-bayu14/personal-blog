# Tasks: Homepage Live Backend Posts Integration

- [x] 1. Perbarui `frontend/src/types/api.ts` agar `status` dan `noindex` opsional sesuai payload `Post::summary()` dari backend (serta pastikan `admin/(dashboard)/posts/page.tsx` aman terhadap `post.status` opsional)
- [x] 2. Perbarui `frontend/src/lib/api.ts`, `frontend/.env.example`, dan `frontend/.env.local` agar default `BACKEND_URL` menggunakan `http://127.0.0.1:8080` dan `apiFetch` menggunakan `cache: "no-store"` sehingga data live backend langsung terbaca
- [x] 3. Perbarui `frontend/src/app/(public)/page.tsx` untuk menampilkan data live dari `GET /api/v1/posts`, menurunkan daftar kategori beserta `posts_count` dari live `posts` jika `/api/v1/categories` belum tersedia, dan hanya fallback ke dummy jika `postsRes.offline`
- [x] 4. Verifikasi `npx tsc --noEmit`, `npm run lint`, dan `npm run build` di `frontend/` lulus tanpa error
