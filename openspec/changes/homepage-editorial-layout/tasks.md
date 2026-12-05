# Tasks: Homepage Editorial Magazine Layout

- [x] 1. Hapus tautan `CMS` dari navigasi publik (`frontend/src/components/public/site-header.tsx` dan `frontend/src/components/public/site-footer.tsx`)
- [x] 2. Buat komponen interaktif `frontend/src/components/public/homepage-feed.tsx` dengan Category Filter Bar, Sort (`Terbaru` / `Terpopuler`), Featured + Most Viewed Split (`2/3` + `1/3` berdasarkan `views_count`), dan grid artikel 3 kolom bergaya `DESIGN.md`
- [x] 3. Perbarui `frontend/src/app/(public)/page.tsx` dengan Hero Split (identitas blog/penulis + Quick Search + RSS/sosial), status preview halus tanpa tombol CMS, dan integrasi `HomepageFeed`, serta dukung query `?q=` awal pada `frontend/src/app/(public)/search/page.tsx`
- [x] 4. Perbarui `frontend/src/app/(public)/loading.tsx` agar skeleton sesuai persis dengan layout Editorial Magazine baru
- [x] 5. Verifikasi `npx tsc --noEmit`, `npm run lint`, dan `npm run build` di `frontend/` lulus tanpa error
