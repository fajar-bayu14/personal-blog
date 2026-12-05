# Admin Standard shadcn/ui & MCP Specification

## ADDED Requirements

### Requirement: Clean `shadcn@latest` CLI & MCP Configuration
Proyek `frontend/` MUST memiliki paket `shadcn@latest` yang valid dan terkonfigurasi dengan **shadcn MCP server** untuk **Opencode CLI** dan **Antigravity Agent**.

#### Scenario: shadcn CLI and MCP server are configured
- **WHEN** `npx shadcn@latest --version` dan `npx shadcn@latest mcp init --client opencode` dijalankan di `frontend/`
- **THEN** CLI berjalan tanpa error `ERR_INVALID_PACKAGE_CONFIG` dan konfigurasi MCP server `shadcn` tersedia untuk Opencode CLI maupun Antigravity

### Requirement: Visual Separation Between Public Neubrutalism and Admin `shadcn/ui`
Area publik `(public)/*` MUST tetap menggunakan gaya *Read-First Neubrutalism* (`0px` radius, border `3px–4px`, hard offset shadow, `--nb-paper`, `--nb-yellow`), sedangkan area `/admin/*` MUST menggunakan gaya **standard `shadcn/ui`** (`rounded-md`/`rounded-lg`, border `1px` netral, shadow halus, tanpa hard offset shadow atau header kuning Neubrutalism).

#### Scenario: Admin pages render standard shadcn/ui styling
- **WHEN** admin membuka `/admin/login`, `/admin`, `/admin/posts`, `/admin/media`, `/admin/categories`, `/admin/tags`, atau `/admin/settings`
- **THEN** seluruh `Card`, `Button`, `Input`, `Table`, `Badge`, `Tabs`, `Dialog`, dan `Sheet` menggunakan border `1px`, sudut membulat standar `shadcn/ui`, dan palet netral

#### Scenario: Public pages retain DESIGN.md Neubrutalism styling
- **WHEN** pengunjung membuka `/`, `/blog/[slug]`, `/category/[slug]`, `/tag/[slug]`, atau `/search`
- **THEN** seluruh komponen publik tetap mempertahankan border `3px–4px`, sudut `0px`, hard offset shadow, dan palet warna dari `DESIGN.md`
