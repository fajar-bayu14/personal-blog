# Proposal: Admin Dashboard Redesign (Idiomatic `shadcn/ui`)

## Why
Meskipun komponen `shadcn/ui` standar sudah terpasang di `frontend/src/components/ui/`, struktur layout dan komposisi halaman `/admin/*` masih menggunakan markup manual (`<aside>`, `<select>` HTML native, `space-y-*`, `Card` kosong biasa, serta aksi hapus tanpa konfirmasi). Mengacu pada panduan skill `shadcn` (`base-nova` / Base UI), dashboard admin perlu di-redesign agar memakai primitif dan pola komposisi resmi `shadcn/ui` secara konsisten—seperti `Sidebar`, `Breadcrumb`, `Avatar`, `DropdownMenu`, `FieldGroup`/`Field`, `Select`, `ToggleGroup`, `Alert`, `Empty`, `AlertDialog`, `Spinner`, dan `Chart`.

## What Changes
- Menambahkan komponen resmi `shadcn/ui` yang dibutuhkan via CLI (`sidebar`, `breadcrumb`, `avatar`, `dropdown-menu`, `select`, `toggle-group`, `alert`, `alert-dialog`, `empty`, `field`, `spinner`, `tooltip`, `chart`).
- Merombak [AdminShell](file:///home/fajarrr/projects/my-blog/frontend/src/components/admin/admin-shell.tsx) menggunakan **`SidebarProvider` + `Sidebar` (`collapsible="icon"`) + `SidebarInset`**, header dengan **`SidebarTrigger` + `Breadcrumb` dinamis**, serta menu akun **`DropdownMenu` + `Avatar`** di footer sidebar.
- Memperbarui **Overview** (`/admin`) dengan `Card` full composition (`CardHeader`, `CardDescription`, `CardTitle`, `CardAction`, `CardFooter`), **`Chart`** ringkasan trafik/artikel, tabel *Recent Posts*, dan **`Alert`** untuk status backend port `8080`.
- Memperbarui **Posts Management** (`/admin/posts`) dengan **`ToggleGroup`** filter status, **`Empty`** state, **`DropdownMenu`** aksi baris, dan **`AlertDialog`** konfirmasi hapus.
- Memperbarui **Post Editor** (`/admin/posts/new`, `/admin/posts/[id]/edit`), **Media**, **Categories**, **Tags**, **Settings**, dan **Login** agar seluruh form menggunakan **`FieldGroup` + `Field` + `FieldLabel`**, **`Select`** resmi (menggantikan `<select>` native), **`Spinner`** pada tombol simpan, serta layout `flex flex-col gap-*` sesuai aturan skill `shadcn`.

## Capabilities

### New Capabilities
- `admin-dashboard-redesign`: Redesign lengkap dashboard CMS `/admin/*` mengikuti pola komposisi resmi `shadcn/ui` (`Sidebar`, `Field`, `Select`, `ToggleGroup`, `AlertDialog`, `Empty`, `Alert`, `Chart`, `Breadcrumb`).

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/src/components/ui/*` (penambahan komponen resmi `shadcn/ui`).
- `frontend/src/components/admin/admin-shell.tsx` & `frontend/src/components/admin/post-editor.tsx`.
- `frontend/src/app/admin/**` (`/admin/login`, `/admin`, `/admin/posts`, `/admin/media`, `/admin/categories`, `/admin/tags`, `/admin/settings`, `loading.tsx`).
- Tidak mengubah area publik `(public)/*` maupun `backend/`.
