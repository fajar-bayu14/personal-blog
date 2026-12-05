# Design: Trust Pages, `EAST BLOG'S` Brand & Standard Footer

## Context
- `DESIGN.md` menetapkan gaya *Read-First Neubrutalism* untuk halaman publik (`.prose-nb`, border `3px–4px`, shadow `4px/6px/8px`, `--nb-surface`, `--nb-yellow`, `0px` radius).
- `SiteSettings` di `frontend/src/types/api.ts` saat ini memiliki: `site_name`, `site_tagline`, `site_description`, `default_og_image`, `author_name`, `author_bio`, `author_avatar`, `social_github`, `social_twitter`, `social_linkedin`.

## Decisions
1. **Perluasan `SiteSettings` (`frontend/src/types/api.ts` & `/admin/settings`)**:
   - Tambahkan `author_email?: string | null;` dan `author_contact?: string | null;` ke `SiteSettings`.
   - Tambahkan input Email Penulis & Kontak Lainnya (misal WhatsApp/Telegram/Website) di `frontend/src/app/admin/(dashboard)/settings/page.tsx`.
2. **Rebranding ke `EAST BLOG'S` & Copyright Standar**:
   - Ganti semua fallback `"MY BLOG"` / `"My Blog"` menjadi `"EAST BLOG'S"`.
   - Ubah teks copyright di `SiteFooter` menjadi `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`
3. **Halaman `/about`, `/privacy`, `/terms`**:
   - `/about`: Server Component memanggil `getSiteSettings()`, merender kartu profil penulis Neubrutalism (nama, bio, email `mailto:`, kontak, tombol sosmed) + bagian cerita/tujuan membangun `EAST BLOG'S`, serta JSON-LD `ProfilePage` + `Person`.
   - `/privacy` & `/terms`: Server Component dengan artikel `.prose-nb` yang bersih, mudah dibaca, dan memiliki `Metadata` (`title`, `description`, `alternates.canonical`).
   - Daftarkan `/about`, `/privacy`, `/terms` di `frontend/src/app/sitemap.ts`.
