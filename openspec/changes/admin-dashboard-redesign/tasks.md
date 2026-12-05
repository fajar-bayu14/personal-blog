# Tasks: Admin Dashboard Redesign (`shadcn/ui`)

- [ ] 1. Tambahkan komponen resmi `shadcn/ui` di `frontend/` (`sidebar`, `breadcrumb`, `avatar`, `dropdown-menu`, `select`, `toggle-group`, `alert`, `alert-dialog`, `empty`, `field`, `spinner`, `tooltip`, `chart`)
- [ ] 2. Redesign `frontend/src/components/admin/admin-shell.tsx` menggunakan `SidebarProvider`, `Sidebar` (`collapsible="icon"`), `SidebarInset`, `Breadcrumb` dinamis, dan `DropdownMenu` + `Avatar`
- [ ] 3. Redesign `frontend/src/app/admin/(dashboard)/page.tsx` dengan `Card` full composition, komponen `overview-chart.tsx` (`Chart`), dan `Alert` status backend
- [ ] 4. Redesign `frontend/src/components/admin/post-editor.tsx` dan `frontend/src/app/admin/login/page.tsx` menggunakan `FieldGroup`, `Field`, `FieldLabel`, `Select`, `Spinner`, dan `flex flex-col gap-*`
- [ ] 5. Redesign `frontend/src/app/admin/(dashboard)/posts/page.tsx`, `media/page.tsx`, `categories/page.tsx`, `tags/page.tsx`, dan `settings/page.tsx` menggunakan `ToggleGroup`, `Empty`, `AlertDialog`, dan `FieldGroup`/`Field`
- [ ] 6. Verifikasi `npx tsc --noEmit`, `npm run lint`, dan `npm run build` di `frontend/` lulus tanpa error
