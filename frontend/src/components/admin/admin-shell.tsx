"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  FolderTree,
  Tags,
  Settings,
  LogOut,
  Menu,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/posts", label: "Posts", icon: FileText },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/tags", label: "Tags", icon: Tags },
  { href: "/admin/settings", label: "Site & SEO", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    toast.success("Logged out");
    router.push("/admin/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-6 flex items-center justify-between border-b-[3px] border-[var(--nb-border)] pb-4">
          <Link
            href="/admin"
            className="border-[3px] border-[var(--nb-border)] bg-[var(--nb-yellow)] px-3 py-1 font-display text-base font-bold text-black shadow-[3px_3px_0_var(--nb-shadow)]"
          >
            CMS ADMIN
          </Link>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 border-[3px] px-3.5 py-2.5 font-display text-sm font-bold transition-all",
                  active
                    ? "border-[var(--nb-border)] bg-[var(--nb-yellow)] text-black shadow-[4px_4px_0_var(--nb-shadow)]"
                    : "border-transparent hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t-[3px] border-[var(--nb-border)] pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-3.5 py-2 font-display text-xs font-bold uppercase hover:bg-[var(--nb-yellow)] hover:text-black"
        >
          <span>View Public Blog</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <Button
          variant="destructive"
          size="sm"
          className="w-full justify-start"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--nb-paper)]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col border-r-4 border-[var(--nb-border)] bg-[var(--nb-paper)] p-5">
        {sidebarContent}
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b-4 border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label="Open admin menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="font-display text-sm font-bold uppercase tracking-wider text-[var(--nb-ink-sec)]">
              Backend Target: localhost:8080
            </span>
          </div>
          <ThemeToggle />
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <div className="mt-8 h-full">{sidebarContent}</div>
      </Sheet>
    </div>
  );
}
