# Tasks: Public Motion, GSAP ScrollTrigger & Lenis

- [x] 1. Install `gsap`, `motion`, dan `lenis` di `frontend/`
- [x] 2. Buat `frontend/src/components/public/public-motion-provider.tsx` (Lenis + sinkronisasi `ScrollTrigger` + `<MotionConfig reducedMotion="user">` + guard `prefers-reduced-motion`) dan pasang di `frontend/src/app/(public)/layout.tsx`
- [x] 3. Buat komponen `ReadingProgressBar` (`frontend/src/components/public/reading-progress.tsx`) dan `ScrollRevealGrid` (`frontend/src/components/public/scroll-reveal-grid.tsx`) berbasis GSAP + ScrollTrigger
- [x] 4. Perbarui `frontend/src/components/public/homepage-feed.tsx` dengan Motion (`layoutId` filter/sort pills & `AnimatePresence`) serta GSAP ScrollTrigger stagger untuk *Most Viewed* dan grid artikel
- [x] 5. Integrasikan `ReadingProgressBar` + animasi Motion Mobile TOC di `/blog/[slug]`, `ScrollRevealGrid` di `/category/[slug]` & `/tag/[slug]`, serta `AnimatePresence` di `/search`
- [x] 6. Verifikasi `npx tsc --noEmit`, `npm run lint`, dan `npm run build` di `frontend/` lulus tanpa error
