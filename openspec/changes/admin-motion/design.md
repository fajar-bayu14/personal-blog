# Design: Admin Dashboard Micro-Interactions

## Context
- `gsap` dan `motion` sudah terpasang di `frontend/package.json`.
- Dashboard admin menggunakan `shadcn/ui` (`base-nova`).
- Lenis sengaja tidak diaktifkan di `/admin/*` karena `PostEditor` memiliki textarea dan preview dengan scroll internal yang harus tetap instan.

## Decisions
1. **`AdminShell` (`frontend/src/components/admin/admin-shell.tsx`)**:
   - Bungkus dengan `<MotionConfig reducedMotion="user">`.
   - Gunakan `motion.div` dengan `key={pathname}` (`initial={{ opacity: 0, y: 6 }}`, `animate={{ opacity: 1, y: 0 }}`, `transition={{ duration: 0.18, ease: "easeOut" }}`) pada wrapper `{children}` di `SidebarInset`.
2. **`AnimatedNumber` (`frontend/src/components/admin/animated-number.tsx`)**:
   - Gunakan `gsap.to(obj, { val: value, duration: 0.6, ease: "power2.out" })` di dalam `gsap.matchMedia()` (`prefers-reduced-motion: no-preference`), dengan format lokal `toLocaleString("id-ID")`.
3. **Overview, Login, Posts & Media**:
   - `/admin`: Stagger `motion.div` pada 4 stat cards + `AnimatedNumber` + fade-in `OverviewChart`.
   - `/admin/login`: `motion.div` entrance halus pada login `Card`.
   - `/admin/posts`: `motion.tbody` / row transition ringan saat daftar post berubah.
   - `/admin/media`: `motion.div` `layout` pada grid kartu media.
