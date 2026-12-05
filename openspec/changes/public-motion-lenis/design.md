# Design: Public Motion, GSAP ScrollTrigger & Lenis

## Context
- `DESIGN.md` menekankan *Read-First Neubrutalism* dan kepatuhan `prefers-reduced-motion: reduce`.
- `PRD.md` menargetkan `LCP < 1.8s` dan `CLS < 0.05`.
- Jika `GSAP` dan `Motion` sama-sama menganimasikan properti `transform` pada elemen yang sama, animasi bisa saling bertabrakan. Oleh karena itu pembagian tanggung jawab dibuat tegas.

## Decisions
1. **Packages (`frontend/package.json`)**:
   - Install `gsap`, `motion`, `lenis`.
2. **`PublicMotionProvider` (`frontend/src/components/public/public-motion-provider.tsx`)**:
   - `"use client"` wrapper di `(public)/layout.tsx`.
   - Cek `window.matchMedia("(prefers-reduced-motion: reduce)")`: jika tidak reduced, inisialisasi `new Lenis({ autoRaf: false })`, hubungkan `lenis.on("scroll", ScrollTrigger.update)` dan `gsap.ticker.add((time) => lenis.raf(time * 1000))`, dengan cleanup lengkap saat unmount.
   - Bungkus `children` dengan `<MotionConfig reducedMotion="user">`.
3. **Pembagian Peran di Halaman**:
   - **Homepage (`/`)**:
     - Hero Split tidak diberi `opacity: 0` awal agar **LCP** tetap instan.
     - `HomepageFeed` memakai `motion.span` dengan `layoutId="category-pill"` & `layoutId="sort-pill"` pada filter bar, dan `AnimatePresence mode="popLayout"` pada grid kartu.
     - `ScrollRevealGrid` / `gsap.context()` + `gsap.matchMedia()` menjalankan stagger reveal ringan (`y: 16 -> 0`, `clearProps: "transform"`) pada *Featured/Most Viewed* dan grid artikel.
   - **Article Detail (`/blog/[slug]`)**:
     - `ReadingProgressBar` (`position: sticky` atau `fixed` di bawah `SiteHeader`, `h-1 bg-[var(--nb-yellow)] border-b-2 border-[var(--nb-border)]`) digerakkan `gsap.to(..., { scaleX: 1, scrollTrigger: { scrub: true } })`.
     - `TableOfContents` mobile menggunakan `AnimatePresence` + `motion.div` untuk expand/collapse.
     - Paragraf `.prose-nb` tidak dianimasikan agar pembacaan panjang tetap tenang.
   - **Archive (`/category/[slug]`, `/tag/[slug]`)**:
     - `ScrollRevealGrid` wrapper untuk stagger masuk kartu.
   - **Search (`/search`)**:
     - `AnimatePresence` + `motion.div` untuk kemunculan hasil pencarian FTS5.
