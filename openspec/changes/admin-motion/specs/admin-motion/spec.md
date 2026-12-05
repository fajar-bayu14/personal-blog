# Admin Dashboard Motion Specification

## ADDED Requirements

### Requirement: Snappy Admin Route & Card Transitions (`MotionConfig`)
`AdminShell` dan `/admin/login` MUST membungkus konten dengan `<MotionConfig reducedMotion="user">` dan menggunakan transisi cepat (`150–250ms`) tanpa mengaktifkan Lenis smooth scroll agar interaksi editor Markdown dan tabel tetap presisi.

#### Scenario: Reduced motion disables admin animations
- **WHEN** sistem user mengaktifkan `prefers-reduced-motion: reduce`
- **THEN** seluruh transisi Motion dan GSAP counter pada `/admin/*` dilewati secara otomatis

### Requirement: GSAP Metric Count-Up on Overview
Halaman `/admin` MUST menggunakan komponen `AnimatedNumber` berbasis **GSAP** untuk menganimasikan angka statistik (`Total Articles`, `Total Views`, `Media Library`) ketika data selesai dimuat.

#### Scenario: Stats numbers animate smoothly when loaded
- **WHEN** halaman `/admin` selesai memuat data statistik
- **THEN** nilai numerik pada kartu statistik beranimasi naik dari `0` ke nilai target
