# Tasks: Homepage Dummy Posts

- [x] 1. Selaraskan tipe `Category` dan `Post` di `frontend/src/types/api.ts` agar sesuai persis dengan kolom migrasi `CreateCategories.php` dan `CreatePosts.php`
- [x] 2. Buat dataset dummy `frontend/src/lib/dummy-posts.ts` berisi `categories` dan `posts` (lengkap dengan `category_id`, `views_count`, `reading_time_min`, `is_featured`, `status`, dan `published_at`)
- [x] 3. Perbarui `frontend/src/components/public/article-card.tsx` untuk menampilkan `views_count` bersama ikon `Eye` dan menangani `excerpt` nullable
- [x] 4. Perbarui `frontend/src/app/(public)/page.tsx` agar fallback ke data dummy + menampilkan banner *Preview Data Dummy* saat backend port `8080` belum siap, serta memastikan `blog/[slug]/page.tsx` & `rss.xml/route.ts` aman terhadap `excerpt`/`content_md` nullable
- [x] 5. Verifikasi `npx tsc --noEmit`, `npm run lint`, dan `npm run build` di `frontend/` lulus tanpa error
