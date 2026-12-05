# Public Motion, GSAP & Lenis Specification

## ADDED Requirements

### Requirement: Scoped Lenis Smooth Scroll & Reduced Motion Accessibility
Area publik `(public)/*` MUST membungkus konten dengan `PublicMotionProvider` yang menginisialisasi Lenis smooth scroll (tersinkronisasi dengan `ScrollTrigger.update` dan `gsap.ticker`) serta `<MotionConfig reducedMotion="user">`. Ketika `prefers-reduced-motion: reduce` aktif, Lenis dan animasi scroll/transisi MUST dinonaktifkan.

#### Scenario: Reduced motion disables smooth scroll and scroll animations
- **WHEN** sistem user mengaktifkan `prefers-reduced-motion: reduce`
- **THEN** Lenis tidak dijalankan, `<MotionConfig reducedMotion="user">` menonaktifkan animasi Motion, dan GSAP `matchMedia` melewati animasi scroll

#### Scenario: Admin routes remain unaffected
- **WHEN** admin membuka `/admin/*`
- **THEN** Lenis smooth scroll tidak aktif di area admin

### Requirement: Homepage Interactive Motion & Scroll Stagger
`HomepageFeed` MUST menggunakan **Motion** (`layoutId` pada pill Category Filter & Sort, serta `AnimatePresence` saat daftar artikel berubah filter) dan **GSAP ScrollTrigger** untuk animasi stagger masuk pada kartu artikel dan list *Most Viewed* tanpa menyembunyikan Hero Split di atas lipatan.

#### Scenario: Category filter switch animates pill and article grid
- **WHEN** pengunjung memilih kategori lain atau mengubah urutan `Terbaru`/`Terpopuler` di `/`
- **THEN** indikator aktif berpindah dengan `layoutId` dan kartu artikel bertransisi halus via `AnimatePresence`

### Requirement: Article Reading Progress Bar & Archive Stagger
Halaman `/blog/[slug]` MUST menampilkan `ReadingProgressBar` berbasis **GSAP ScrollTrigger** (`scrub: true`) di bawah header publik dan animasi expand/collapse **Motion** pada Mobile TOC, sedangkan halaman `/category/[slug]`, `/tag/[slug]`, dan `/search` MUST menganimasikan kemunculan kartu artikel.

#### Scenario: Reading progress bar tracks article scroll
- **WHEN** pengunjung menggulir halaman `/blog/[slug]` ke bawah
- **THEN** progress bar di bawah header mengisi secara proporsional terhadap posisi scroll artikel
