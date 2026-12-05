# Proposal: Admin Dashboard Micro-Interactions (`Motion` + `GSAP` Counter)

## Why
Halaman publik sudah memiliki pengalaman interaktif melalui `motion` dan `gsap`, sedangkan dashboard admin `/admin/*` masih sepenuhnya statis saat perpindahan rute, pemuatan statistik, maupun filter tabel. Menambahkan animasi yang **ringan, cepat (`150–250ms`), dan fungsional** menggunakan `motion/react` serta `gsap` (tanpa Lenis agar scroll internal `PostEditor` dan tabel tetap presisi) akan membuat dashboard admin terasa lebih responsif dan hidup.

## What Changes
- Membungkus [AdminShell](file:///home/fajarrr/projects/my-blog/frontend/src/components/admin/admin-shell.tsx) dan `/admin/login` dengan `<MotionConfig reducedMotion="user">` serta menambahkan transisi halaman halus (`AnimatePresence` / keyed `motion.div` pada konten `AdminShell`).
- Menambahkan komponen **`AnimatedNumber`** (`frontend/src/components/admin/animated-number.tsx`) berbasis **GSAP** (dengan guard `gsap.matchMedia()`) pada halaman **Overview** (`/admin`) untuk animasi count-up metrik (`Total Articles`, `Total Views`, `Media Library`), serta stagger entrance ringan pada 4 kartu statistik dan `OverviewChart`.
- Menambahkan transisi **Motion** pada:
  - `/admin/login`: entrance card yang halus.
  - `/admin/posts`: animasi baris tabel saat filter status (`ToggleGroup`) atau pencarian berubah.
  - `/admin/media`: layout grid transition saat media diupload atau dihapus.

## Capabilities

### New Capabilities
- `admin-motion`: Micro-interactions dan transisi fungsional pada `/admin/*` menggunakan `motion/react` dan `gsap` counter dengan kepatuhan `prefers-reduced-motion`.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/src/components/admin/admin-shell.tsx` (`MotionConfig` + transisi rute).
- `frontend/src/components/admin/animated-number.tsx` (komponen baru GSAP number counter).
- `frontend/src/app/admin/(dashboard)/page.tsx`, `posts/page.tsx`, `media/page.tsx`, dan `admin/login/page.tsx`.
- Tidak mengubah `(public)/*` maupun `backend/`.
