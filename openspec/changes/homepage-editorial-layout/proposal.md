# Proposal: Homepage Editorial Magazine Layout (Visitor-First)

## Why
Halaman root `/` saat ini masih menampilkan elemen berorientasi developer/admin (tautan `CMS` di navbar, drawer mobile, footer, serta tombol `Buka CMS` di banner dummy) dan belum memiliki hierarki editorial majalah untuk pengunjung (*visitor*). Diperlukan pembaruan layout Homepage `/` dengan pendekatan **Opsi A (Editorial Magazine)** sesuai [DESIGN.md](file:///home/fajarrr/projects/my-blog/DESIGN.md) agar `/` siap menjadi referensi utama tampilan publik yang bersih, personal, dan interaktif.

## What Changes
- Menghapus tautan `CMS` dari navigasi publik ([site-header.tsx](file:///home/fajarrr/projects/my-blog/frontend/src/components/public/site-header.tsx), [site-footer.tsx](file:///home/fajarrr/projects/my-blog/frontend/src/components/public/site-footer.tsx)) dan menghapus tombol `Buka CMS` dari Homepage `/` sehingga area publik murni berfokus pada pembaca/visitor (admin tetap dapat mengakses `/admin` langsung melalui URL).
- Mengubah Hero `/` menjadi **Hero Split** dua kolom bergaya *Read-First Neubrutalism*: kolom kiri menampilkan identitas blog, bio singkat penulis, dan topik utama; kolom kanan menampilkan **Quick Search** (mengarah ke `/search` atau filter cepat) serta tautan RSS/sosial.
- Menambahkan **Interactive Category Filter & Sort Bar** langsung di `/` (filter `All` + kategori dari schema backend, serta pengurutan `Terbaru` vs `Terpopuler` berdasarkan `views_count`).
- Mengubah area unggulan menjadi **Editorial Split**: **Featured Article** (`2/3` lebar desktop, aksen `--nb-yellow`) berdampingan dengan sidebar **Most Viewed** (`1/3` lebar desktop, daftar peringkat artikel teratas berdasarkan `views_count`).
- Menyesuaikan [loading.tsx](file:///home/fajarrr/projects/my-blog/frontend/src/app/%28public%29/loading.tsx) agar skeleton loading `/` identik dengan layout Editorial Magazine baru untuk menjaga `CLS < 0.05`.

## Capabilities

### New Capabilities
- `homepage-editorial-layout`: Tata letak Homepage publik bergaya Editorial Magazine (*Read-First Neubrutalism*) tanpa eksposur tautan CMS, lengkap dengan Hero Split, filter kategori interaktif, Featured + Most Viewed split, dan skeleton yang selaras.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/src/components/public/site-header.tsx` (hapus tautan `CMS` di desktop & mobile drawer).
- `frontend/src/components/public/site-footer.tsx` (hapus tautan `CMS` di footer).
- `frontend/src/components/public/homepage-feed.tsx` (komponen interaktif baru untuk Category Filter, Sort `Terbaru`/`Terpopuler`, Featured + Most Viewed Split, dan Grid 3 kolom).
- `frontend/src/app/(public)/page.tsx` & `frontend/src/app/(public)/loading.tsx` (Hero Split + Editorial Magazine layout + matching skeleton).
- Tidak menyentuh `backend/` atau rute `/admin/*`.
