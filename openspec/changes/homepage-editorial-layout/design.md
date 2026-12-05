# Design: Homepage Editorial Magazine Layout

## Context
- `DESIGN.md` menetapkan prinsip **60-30-10 Visual Balance**: 60% kanvas tenang (`--nb-paper`: `#FFFBEB` / `#0F172A`), 30% struktur tegas (`3px–4px` border, `0px` radius, `Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono`), dan 10% aksen Neubrutalism (`--nb-yellow`, `--nb-blue`).
- Aturan WCAG AA di `DESIGN.md`: semua teks di atas `--nb-yellow` atau `--nb-blue` WAJIB berwarna `#000000`.
- Data dummy di `frontend/src/lib/dummy-posts.ts` sudah selaras dengan schema migrasi backend (`categories` & `posts` dengan `views_count`).

## Decisions
1. **Navigasi Publik Tanpa CMS**:
   - Hapus item `CMS` dari `SiteHeader` (desktop nav & mobile `Sheet`), `SiteFooter`, dan banner Homepage.
   - Jika `isUsingDummy === true`, tampilkan *status pill* ringkas & halus (`Preview Mode: Data Dummy`) tanpa tombol admin.
2. **Hero Split (`page.tsx`)**:
   - Grid `lg:grid-cols-12` (`lg:col-span-8` kiri: badge topik, `<h1>` judul blog, tagline/bio penulis; `lg:col-span-4` kanan: form Quick Search `GET /search?q=...` + tombol/ikon RSS & GitHub).
   - Mendukung `/search` membaca initial query param `?q=` agar alur Quick Search dari Hero langsung menampilkan hasil.
3. **Interactive Feed (`frontend/src/components/public/homepage-feed.tsx`)**:
   - Komponen `"use client"` menerima `posts: Post[]` dan `categories: Category[]` dari Server Component `page.tsx`.
   - State lokal `selectedCategory: string` (`"all"` default) dan `sortBy: "latest" | "popular"`.
   - **Featured + Most Viewed Split** (`grid-cols-1 lg:grid-cols-12 gap-6`):
     - `lg:col-span-8`: `ArticleCard` dengan `featured` (`--nb-yellow`, teks hitam) untuk artikel featured utama.
     - `lg:col-span-4`: Kartu **Most Viewed** (`border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] shadow-[6px_6px_0_var(--nb-shadow)]`) berisi top 4 artikel terurut `views_count` descending, lengkap dengan nomor urut (`01`..`04`) beraksen `--nb-yellow` dan jumlah views.
   - **Grid Artikel**: 3 kolom (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6`) merender hasil filter & sort.
4. **Skeleton Matching (`loading.tsx`)**:
   - Menyesuaikan `frontend/src/app/(public)/loading.tsx` agar bentuknya mencerminkan Hero Split + 2/3 Featured + 1/3 Most Viewed + 3-column grid.
