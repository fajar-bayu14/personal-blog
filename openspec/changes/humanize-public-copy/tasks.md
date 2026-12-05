# Tasks

## 1. Halaman Publik Statis (Trust & Info)

- [x] 1.1 Perbarui copy fallback `authorBio` dan bagian *"Mengapa {siteName} Dibangun?"* di `frontend/src/app/(public)/about/page.tsx` dengan bahasa Indonesia yang natural dan personal ("Saya"), lalu verifikasi tidak ada frasa klise AI atau perubahan struktur JSX yang merusak layout.
- [x] 1.2 Perbarui copy kebijakan privasi di `frontend/src/app/(public)/privacy/page.tsx` agar konsisten memakai sudut pandang "Saya" dan kalimat yang luwes tanpa mengubah fakta teknis (`views_count`, hash like, moderasi komentar, `localStorage`), lalu verifikasi seluruh poin kebijakan tetap akurat.
- [x] 1.3 Perbarui copy ketentuan penggunaan di `frontend/src/app/(public)/terms/page.tsx` dengan sudut pandang "Saya" yang natural dan ubah markup literal `*Code Snippets*` serta `*as-is*` menjadi tag `<em>`, lalu verifikasi tidak ada tanda bintang Markdown mentah yang tersisa.

## 2. Copy Statis Halaman Beranda & Pencarian

- [x] 2.1 Perbarui fallback `site_tagline` di `frontend/src/app/(public)/page.tsx` agar lebih natural tanpa pola *em-dash* khas AI, lalu verifikasi tampilan hero beranda tetap rapi.
- [x] 2.2 Perbarui pesan status offline di `frontend/src/app/(public)/search/page.tsx` agar ramah bagi pengunjung umum dan tidak menyebut detail internal (`port 8080`, `CodeIgniter 4`), lalu verifikasi pesan tetap informatif saat backend tidak aktif.

## 3. Verifikasi Build Frontend

- [x] 3.1 Jalankan typecheck/build atau lint di `frontend/` (`npm run lint` / `npm run build`) dan pastikan seluruh halaman publik yang diubah terkompilasi tanpa error.
