# Tasks: Admin Standard `shadcn/ui` & MCP Setup

- [x] 1. Reinstall bersih `shadcn@latest` di `frontend/` untuk memperbaiki error `@shadcn/registry` dan jalankan `npx shadcn@latest init --template next` (dengan preset standar `shadcn/ui`)
- [x] 2. Konfigurasikan MCP server `shadcn` untuk Opencode CLI (`npx shadcn@latest mcp init --client opencode`) dan Antigravity Agent
- [x] 3. Pisahkan komponen publik Neubrutalism (`DESIGN.md`) dari `frontend/src/components/ui/*` agar komponen publik tetap memakai gaya *Read-First Neubrutalism*
- [x] 4. Generate/perbarui komponen `frontend/src/components/ui/*` (`button`, `card`, `input`, `textarea`, `badge`, `table`, `skeleton`, `tabs`, `dialog`, `sheet`, `switch`, `label`, `separator`) menjadi **standard `shadcn/ui`** dan terapkan token `.admin-theme` di `globals.css`
- [x] 5. Perbarui `AdminShell`, `PostEditor`, dan seluruh halaman `/admin/*` agar menggunakan tampilan **standard `shadcn/ui`** yang bersih dan terpisah dari tema publik
- [x] 6. Verifikasi `npx tsc --noEmit`, `npm run lint`, dan `npm run build` di `frontend/` lulus tanpa error
