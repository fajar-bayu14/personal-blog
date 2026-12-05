# Header Search Deduplication Specification

## ADDED Requirements

### Requirement: Single Search Trigger in Desktop Header
`SiteHeader` MUST NOT menampilkan tautan teks `Search` secara terpisah di `<nav>` desktop ketika tombol ikon pencarian sudah tersedia di sisi kanan header.

#### Scenario: Desktop header shows single search button
- **WHEN** pengunjung membuka halaman publik `/` pada viewport desktop
- **THEN** `<nav>` header hanya menampilkan tautan `Articles`, sementara akses pencarian di header dilakukan melalui satu tombol ikon pencarian di sebelah `ThemeToggle`
