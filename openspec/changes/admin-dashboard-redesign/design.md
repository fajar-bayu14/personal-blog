# Design: Admin Dashboard Redesign (`shadcn/ui` `base-nova`)

## Context
- Proyek menggunakan `shadcn/ui` dengan `style: "base-nova"` (`@base-ui/react`), Tailwind CSS v4, dan `lucide-react`.
- Aturan penting Base UI (`base-nova`) dari skill `shadcn`:
  - Custom triggers memakai prop `render` (bukan `asChild`).
  - Form layout memakai `FieldGroup` + `Field` + `FieldLabel`, dan spacing memakai `flex flex-col gap-*` (bukan `space-y-*`).
  - Ikon di dalam `Button` memakai `data-icon="inline-start"` atau `data-icon="inline-end"` tanpa class ukuran manual (`h-4 w-4`).
  - Tombol loading memakai `<Spinner data-icon="inline-start" />` + `disabled`.

## Decisions
1. **Penambahan Komponen Resmi `shadcn/ui`**:
   - Install via CLI: `npx --yes shadcn@latest add sidebar breadcrumb avatar dropdown-menu select toggle-group alert alert-dialog empty field spinner tooltip chart --yes`.
2. **Arsitektur `AdminShell` (`frontend/src/components/admin/admin-shell.tsx`)**:
   - Gunakan `SidebarProvider` + `AppSidebar` (`Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `SidebarFooter`) + `SidebarInset`.
   - Header top bar (`h-14 border-b flex items-center justify-between px-4`): `SidebarTrigger` + `Separator` vertikal + `Breadcrumb` dinamis dari `usePathname()`, dan `ThemeToggle` di kanan.
   - Footer sidebar: `DropdownMenu` berisi `Avatar` + `AvatarFallback` ("AD") dengan menu *View Public Blog* dan *Logout*.
3. **Overview Chart (`frontend/src/components/admin/overview-chart.tsx`)**:
   - Komponen `"use client"` menggunakan `ChartContainer`, `ChartTooltip`, `ChartTooltipContent` + Recharts `BarChart` / `AreaChart` untuk memvisualisasikan tren views/artikel (menggunakan data stats jika tersedia atau fallback data kosong/nol yang bersih saat backend offline).
4. **Standardisasi Form, Filter, Empty State & Konfirmasi**:
   - Semua form (`/admin/login`, `PostEditor`, `/admin/categories`, `/admin/tags`, `/admin/settings`) memakai `FieldGroup` + `Field` + `FieldLabel` dan `flex flex-col gap-*`.
   - `PostEditor` mengganti `<select>` native dengan `Select` (`SelectGroup` + `SelectItem`) dan memakai `Spinner` saat menyimpan.
   - `/admin/posts` memakai `ToggleGroup` untuk filter status (`all`, `published`, `draft`, `scheduled`) dan `AlertDialog` untuk konfirmasi hapus (juga pada `/admin/media`, `/admin/categories`, `/admin/tags`).
   - Seluruh empty state memakai komponen `Empty`.
