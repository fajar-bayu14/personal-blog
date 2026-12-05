# Proposal: Header Search Deduplication (Option 1)

## Why
Saat ini pada tampilan desktop Homepage (`/`), terdapat 3 elemen pencarian sekaligus: tautan teks `Search` di `<nav>` header, tombol ikon kaca pembesar di kanan header, dan form *Quick Search* di Hero Split. Menghapus tautan teks `Search` yang duplikat di `<nav>` `SiteHeader` membuat navigasi header lebih bersih sambil tetap mempertahankan satu tombol ikon pencarian global (untuk akses dari halaman artikel/arsip) dan satu *Quick Search* utama di Hero Homepage.

## What Changes
- Menghapus tautan teks `Search` dari `<nav>` desktop di [site-header.tsx](file:///home/fajarrr/projects/my-blog/frontend/src/components/public/site-header.tsx).
- Tetap mempertahankan tombol ikon pencarian di sisi kanan header (sebelah `ThemeToggle`) serta form *Quick Search* pada Hero Split di `/`.

## Capabilities

### New Capabilities
- `header-search-dedup`: Penyederhanaan elemen pencarian di `SiteHeader` agar tidak ada duplikasi antara link teks `Search` dan tombol ikon pencarian.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/src/components/public/site-header.tsx`.
- Tidak mengubah `/admin/*` maupun `backend/`.
