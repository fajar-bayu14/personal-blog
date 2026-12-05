# Proposal: Admin Standard `shadcn/ui` Separation & MCP Setup

## Why
Saat ini komponen UI di `frontend/src/components/ui/` menggunakan gaya Neubrutalism (`rounded-none`, `border-4`, hard offset shadow, warna kuning mencolok) secara global, sehingga seluruh halaman `/admin/*` ikut bergaya Neubrutalism. Area Admin CMS seharusnya menggunakan tampilan **standard `shadcn/ui`** yang bersih, netral, dan ergonomis untuk produktivitas, sementara area publik `(public)/*` tetap mempertahankan konsep *Read-First Neubrutalism* dari [DESIGN.md](file:///home/fajarrr/projects/my-blog/DESIGN.md). Selain itu, CLI `shadcn@latest` di `frontend/` perlu diperbaiki (`@shadcn/registry` corrupt) dan MCP server `shadcn` perlu dikonfigurasi untuk Antigravity serta Opencode CLI.

## What Changes
- Memperbaiki instalasi `shadcn@latest` di `frontend/` dan menginisialisasi preset `shadcn/ui` standar (`npx shadcn@latest init --preset ... --template next` atau konfigurasi `components.json` standar) beserta komponen `shadcn/ui` resmi untuk dashboard admin.
- Mengonfigurasi **shadcn MCP server** untuk **Opencode CLI** (`npx shadcn@latest mcp init --client opencode`) dan **Antigravity Agent** (registrasi MCP server `shadcn` di konfigurasi MCP proyek/Antigravity).
- Memisahkan komponen UI menjadi dua sistem visual yang tidak saling mengganggu:
  - `frontend/src/components/public/nb/*` (atau class Neubrutalism terisolasi untuk `(public)/*` sesuai `DESIGN.md`).
  - `frontend/src/components/ui/*` menggunakan komponen **standard `shadcn/ui`** murni (border `1px`, `rounded-md`/`rounded-lg`, shadow halus, palet netral/zinc) yang dipakai oleh `/admin/*`.
- Memperbarui [AdminShell](file:///home/fajarrr/projects/my-blog/frontend/src/components/admin/admin-shell.tsx), [PostEditor](file:///home/fajarrr/projects/my-blog/frontend/src/components/admin/post-editor.tsx), dan seluruh halaman `/admin/*` (`/admin/login`, `/admin`, `/admin/posts`, `/admin/media`, `/admin/categories`, `/admin/tags`, `/admin/settings`) agar tampil bersih seperti dashboard SaaS `shadcn/ui` modern tanpa style Neubrutalism.

## Capabilities

### New Capabilities
- `admin-shadcn-ui`: Pemisahan sistem UI `/admin/*` menggunakan komponen `shadcn/ui` standar (terisolasi dari Neubrutalism publik) serta konfigurasi shadcn MCP server untuk Opencode CLI dan Antigravity.

### Modified Capabilities
<!-- Tidak ada capability di openspec/specs/ yang diubah. -->

## Impact
- `frontend/package.json` & `frontend/node_modules/` (reinstall bersih `shadcn@latest` dan dependensi `shadcn/ui`).
- `frontend/components.json` & `frontend/src/app/globals.css` (token CSS standar `shadcn/ui` untuk `.admin-theme` / `:root`, terpisah dari token `--nb-*` publik).
- `frontend/src/components/ui/*` (komponen `shadcn/ui` standar) dan `frontend/src/components/public/*` (tetap mempertahankan Neubrutalism `DESIGN.md`).
- `frontend/src/components/admin/*` dan `frontend/src/app/admin/**` (tampilan dashboard `shadcn/ui` standar).
- Konfigurasi MCP untuk Opencode CLI dan Antigravity.
