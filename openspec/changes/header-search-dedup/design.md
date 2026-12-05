# Design: Header Search Deduplication

## Context
`SiteHeader` (`frontend/src/components/public/site-header.tsx`) saat ini merender:
1. Link teks `Search` di `<nav className="hidden md:flex ...">`.
2. Tombol ikon `Search` di kanan header (`<Link href="/search"><Button ...><Search /></Button></Link>`).
Sementara Homepage `/` sudah memiliki form *Quick Search* di Hero Split.

## Decisions
1. Hapus `<Link href="/search">Search</Link>` dari `<nav>` desktop di `SiteHeader` (tetap pertahankan `Search` di mobile drawer karena `<nav>` tersembunyi di mobile, dan tetap pertahankan tombol ikon `[Q]` di kanan header).
