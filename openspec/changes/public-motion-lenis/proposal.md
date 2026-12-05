# Proposal: Public Blog Motion, GSAP ScrollTrigger & Lenis Smooth Scroll

## Why
Halaman publik `(public)/*` saat ini masih statis tanpa transisi elemen maupun *smooth scrolling*, sehingga interaksi seperti perpindahan filter kategori di `/`, scroll membaca artikel di `/blog/[slug]`, dan penjelajahan arsip terasa kaku. Dengan menambahkan **Lenis** (smooth scroll), **GSAP + ScrollTrigger** (animasi berbasis scroll dan *reading progress bar*), serta **Motion** (`motion/react` untuk transisi state komponen dan `layoutId`), pengalaman pengunjung menjadi jauh lebih hidup namun tetap mematuhi target `LCP < 1.8s`, `CLS < 0.05`, dan `prefers-reduced-motion` pada [PRD.md](file:///home/fajarrr/projects/my-blog/PRD.md) dan [DESIGN.md](file:///home/fajarrr/projects/my-blog/DESIGN.md).

## What Changes
- Menginstal `gsap`, `motion`, dan `lenis` di `frontend/`.
- Menambahkan `<PublicMotionProvider>` (`frontend/src/components/public/public-motion-provider.tsx`) pada `frontend/src/app/(public)/layout.tsx` untuk mengaktifkan Lenis smooth scroll yang tersinkronisasi dengan `ScrollTrigger.update` dan `<MotionConfig reducedMotion="user">` (terisolasi hanya di area publik, tidak memengaruhi `/admin/*`).
- Memperbarui [HomepageFeed](file:///home/fajarrr/projects/my-blog/frontend/src/components/public/homepage-feed.tsx) dengan **Motion** (`layoutId` active pill di Category Filter & Sort Bar, `AnimatePresence` saat daftar artikel berubah) serta **GSAP ScrollTrigger** stagger reveal untuk grid *Latest Articles* dan list *Most Viewed* (tanpa menyembunyikan Hero Split agar LCP tetap cepat).
- Menambahkan **ReadingProgressBar** berbasis **GSAP ScrollTrigger** (`scrub: true`) di [blog/[slug]/page.tsx](file:///home/fajarrr/projects/my-blog/frontend/src/app/%28public%29/blog/%5Bslug%5D/page.tsx) serta animasi **Motion** untuk Mobile TOC di [table-of-contents.tsx](file:///home/fajarrr/projects/my-blog/frontend/src/components/public/table-of-contents.tsx).
- Menambahkan wrapper **ScrollRevealGrid** berbasis **GSAP ScrollTrigger** untuk halaman arsip `/category/[slug]` dan `/tag/[slug]`, serta transisi **Motion** pada hasil pencarian `/search`.

## Capabilities

### New Capabilities
- `public-motion-lenis`: Sistem animasi dan smooth scrolling khusus area publik `(public)/*` menggunakan Lenis, GSAP + ScrollTrigger, dan Motion (`motion/react`) dengan dukungan `prefers-reduced-motion`.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/package.json` (menambah `gsap`, `motion`, `lenis`).
- `frontend/src/app/(public)/layout.tsx` (`PublicMotionProvider`).
- `frontend/src/components/public/homepage-feed.tsx`, `table-of-contents.tsx`, `scroll-reveal-grid.tsx`, `reading-progress.tsx`.
- `frontend/src/app/(public)/blog/[slug]/page.tsx`, `category/[slug]/page.tsx`, `tag/[slug]/page.tsx`, `search/page.tsx`.
- Tidak mengubah `/admin/*` maupun `backend/`.
