# Admin Dashboard Redesign Specification

## ADDED Requirements

### Requirement: Official `shadcn/ui` Sidebar & Breadcrumb Shell
Area `/admin/(dashboard)/*` MUST menggunakan `SidebarProvider`, `Sidebar` (`collapsible="icon"`), `SidebarTrigger`, `SidebarInset`, `Breadcrumb` dinamis di header, serta `DropdownMenu` + `Avatar` pada footer sidebar.

#### Scenario: Sidebar collapses on desktop and opens as drawer on mobile
- **WHEN** admin mengklik `SidebarTrigger` atau menekan shortcut sidebar
- **THEN** sidebar beralih antara mode penuh dan mode ikon pada desktop, atau membuka sheet drawer pada layar mobile

### Requirement: Idiomatic `shadcn/ui` Overview with Chart & Alert
Halaman `/admin` MUST menampilkan kartu metrik dengan komposisi lengkap `Card` (`CardHeader`, `CardDescription`, `CardTitle`, `CardAction`), sebuah `Chart` ringkasan konten/views, serta `Alert` informatif ketika backend port `8080` belum terhubung.

#### Scenario: Offline backend renders Alert instead of raw Card text
- **WHEN** `/api/proxy/admin/stats` gagal atau backend offline
- **THEN** halaman `/admin` menampilkan komponen `Alert` (`AlertTitle`, `AlertDescription`) yang rapi

### Requirement: Accessible Forms, Filters, Empty States & Delete Confirmations
Seluruh form dan daftar data di `/admin/*` MUST mematuhi aturan komposisi `shadcn/ui` (`base-nova`):
- Form layout menggunakan `FieldGroup`, `Field`, `FieldLabel`, dan `flex flex-col gap-*` (tanpa `space-y-*`).
- Pilihan status di `PostEditor` menggunakan `Select` (`SelectTrigger`, `SelectContent`, `SelectGroup`, `SelectItem`), bukan `<select>` native.
- Filter status di `/admin/posts` menggunakan `ToggleGroup` + `ToggleGroupItem`.
- State kosong menggunakan `Empty` (`EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`).
- Aksi hapus pada Posts, Media, Categories, dan Tags menggunakan `AlertDialog` konfirmasi sebelum mengirim `DELETE`.

#### Scenario: Deleting a post requires AlertDialog confirmation
- **WHEN** admin mengklik tombol hapus pada salah satu artikel di `/admin/posts`
- **THEN** `AlertDialog` muncul meminta konfirmasi sebelum permintaan `DELETE /api/proxy/admin/posts/{id}` dikirim
