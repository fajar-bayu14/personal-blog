# Tasks: Trust Pages, `EAST BLOG'S` Brand & Standard Footer

- [x] 1. Perluas `SiteSettings` di `frontend/src/types/api.ts` dengan `author_email` dan `author_contact`, serta perbarui form di `frontend/src/app/admin/(dashboard)/settings/page.tsx` dan default brand `EAST BLOG'S`
- [x] 2. Ubah brand default menjadi `EAST BLOG'S` di `layout.tsx`, `(public)/layout.tsx`, `(public)/page.tsx`, `rss.xml/route.ts`, serta perbarui `SiteHeader` (tambah `About`) dan `SiteFooter` (copyright standar + tautan `About`, `Privacy`, `Terms`)
- [x] 3. Buat halaman `/about` (`frontend/src/app/(public)/about/page.tsx`) yang terhubung ke `getSiteSettings()` + kontak/sosmed penulis + JSON-LD `ProfilePage`, serta `/privacy` (`privacy/page.tsx`) dan `/terms` (`terms/page.tsx`)
- [x] 4. Daftarkan `/about`, `/privacy`, dan `/terms` di `frontend/src/app/sitemap.ts`
- [x] 5. Verifikasi `npx tsc --noEmit`, `npm run lint`, dan `npm run build` di `frontend/` lulus tanpa error
