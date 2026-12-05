# Design: Admin Standard `shadcn/ui` & MCP Setup

## Context
- Di `frontend/node_modules/@shadcn/registry/package.json` saat ini terdapat error `ERR_INVALID_PACKAGE_CONFIG` akibat proses `shadcn init` yang sempat terputus sebelumnya.
- Seluruh komponen di `frontend/src/components/ui/` saat ini berisikan class Neubrutalism (`rounded-none`, `border-[3px] sm:border-4`, `shadow-[4px_4px_0_var(--nb-shadow)]`), sehingga `/admin/*` dan `(public)/*` berbagi tampilan yang sama.

## Decisions
1. **Perbaikan `shadcn@latest` & Inisialisasi Preset**:
   - Bersihkan `node_modules/@shadcn` / reinstall `shadcn@latest` di `frontend/`.
   - Jalankan `npx shadcn@latest init` (dengan preset/template Next.js) dan generate ulang komponen standar `shadcn/ui` (`button`, `card`, `input`, `textarea`, `badge`, `table`, `skeleton`, `tabs`, `dialog`, `sheet`, `switch`, `label`, `separator`) ke `frontend/src/components/ui/`.
2. **Konfigurasi MCP Server (`shadcn`)**:
   - Jalankan `npx shadcn@latest mcp init --client opencode` di `frontend/` untuk Opencode CLI.
   - Tambahkan/perbarui konfigurasi MCP Antigravity agar server `shadcn` (`npx -y shadcn@latest mcp`) terdaftar dan siap digunakan oleh agent.
3. **Isolasi Sistem Visual (Public Neubrutalism vs Admin `shadcn/ui`)**:
   - Buat wrapper/komponen khusus publik (`frontend/src/components/public/nb-ui.tsx` atau class utilitas `.nb-card`, `.nb-btn`, `.nb-badge`, `.nb-input` di `globals.css`) untuk dipakai oleh `ArticleCard`, `SiteHeader`, `HomepageFeed`, dan halaman `(public)/*`.
   - Biarkan `frontend/src/components/ui/*` murni berisi komponen **standard `shadcn/ui`** tanpa override Neubrutalism, dan bungkus `/admin/*` dengan `.admin-theme` (atau token CSS standar `shadcn/ui` seperti `--background: #ffffff`, `--border: #e4e4e7`, `--radius: 0.5rem`, dan `.dark` zinc-950).
   - Rapikan `AdminShell`, `PostEditor`, dan halaman `/admin/*` agar menggunakan gaya sidebar & tabel `shadcn/ui` standar yang bersih.
