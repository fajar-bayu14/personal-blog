# Proposal: Trust Pages (`/about`, `/privacy`, `/terms`), Brand Rebranding (`EAST BLOG'S`) & Standard Footer

## Why
Website blog membutuhkan halaman kepercayaan & identitas (`/about`, `/privacy`, `/terms`) untuk memperkuat SEO (E-E-A-T, JSON-LD `ProfilePage`/`Person`, serta kelengkapan `sitemap.xml`) sekaligus memperkenalkan tujuan blog dan profil penulis. Selain itu, identitas situs perlu diubah dari `MY BLOG` / `My Blog` menjadi **`EAST BLOG'S`** dan teks copyright di footer perlu disederhanakan ke format standar website tanpa mencantumkan stack teknis.

## What Changes
- Mengubah default judul/brand situs menjadi **`EAST BLOG'S`** di seluruh frontend (`layout.tsx`, `SiteHeader`, `SiteFooter`, `HomePage`, `rss.xml`, `admin/settings`).
- Memperbarui [SiteFooter](file:///home/fajarrr/projects/my-blog/frontend/src/components/public/site-footer.tsx) dengan format copyright standar (`© <tahun> EAST BLOG'S. All rights reserved.`) serta menambahkan tautan `About`, `Privacy`, dan `Terms` bersama `RSS` dan `Sitemap`.
- Menambahkan tautan `About` pada [SiteHeader](file:///home/fajarrr/projects/my-blog/frontend/src/components/public/site-header.tsx) (desktop nav & mobile drawer).
- Memperluas tipe `SiteSettings` di `frontend/src/types/api.ts` dan form [admin/(dashboard)/settings/page.tsx](file:///home/fajarrr/projects/my-blog/frontend/src/app/admin/%28dashboard%29/settings/page.tsx) agar mencakup `author_email` dan `author_contact` selain `author_name`, `author_bio`, dan tautan media sosial.
- Membuat halaman publik baru bergaya *Read-First Neubrutalism* (`DESIGN.md`):
  - `/about` (`frontend/src/app/(public)/about/page.tsx`): mengambil data dinamis dari `getSiteSettings()` (dengan fallback default yang rapi saat backend `/api/v1/settings` belum tersedia), menampilkan tujuan blog, profil penulis, email, kontak, sosmed, serta JSON-LD `ProfilePage` / `Person`.
  - `/privacy` (`frontend/src/app/(public)/privacy/page.tsx`): Kebijakan Privasi yang jelas dan ramah pembaca.
  - `/terms` (`frontend/src/app/(public)/terms/page.tsx`): Ketentuan Penggunaan & lisensi konten.
- Mendaftarkan `/about`, `/privacy`, dan `/terms` ke [sitemap.ts](file:///home/fajarrr/projects/my-blog/frontend/src/app/sitemap.ts).

## Capabilities

### New Capabilities
- `public-trust-pages-and-brand`: Halaman `/about` (dinamis via `getSiteSettings()` + kontak penulis), `/privacy`, `/terms`, integrasi `sitemap.xml`, rebranding ke `EAST BLOG'S`, dan copyright footer standar.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/src/types/api.ts` (`author_email`, `author_contact` pada `SiteSettings`).
- `frontend/src/app/layout.tsx`, `frontend/src/app/(public)/layout.tsx`, `frontend/src/app/(public)/page.tsx`, `frontend/src/app/rss.xml/route.ts`, `frontend/src/app/sitemap.ts`.
- `frontend/src/components/public/site-header.tsx` & `frontend/src/components/public/site-footer.tsx`.
- `frontend/src/app/(public)/about/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`.
- `frontend/src/app/admin/(dashboard)/settings/page.tsx`.
- Tidak mengubah `backend/`.
