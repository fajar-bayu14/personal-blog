"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Search, PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader({ siteName = "MY BLOG" }: { siteName?: string }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-4 border-[var(--nb-border)] bg-[var(--nb-paper)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border-[3px] border-[var(--nb-border)] bg-[var(--nb-yellow)] px-3 py-1 font-display text-lg font-bold text-black shadow-[3px_3px_0_var(--nb-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform"
          >
            {siteName}
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6 font-display font-bold text-sm uppercase tracking-wide">
          <Link
            href="/"
            className="hover:bg-[var(--nb-yellow)] hover:text-black px-2 py-1 transition-colors"
          >
            Articles
          </Link>
          <Link
            href="/search"
            className="hover:bg-[var(--nb-yellow)] hover:text-black px-2 py-1 transition-colors"
          >
            Search
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 hover:bg-[var(--nb-yellow)] hover:text-black px-2 py-1 transition-colors"
          >
            <PenSquare className="h-4 w-4" />
            CMS
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/search" aria-label="Search articles">
            <Button variant="outline" size="icon" aria-label="Search articles">
              <Search className="h-5 w-5" />
            </Button>
          </Link>
          <ThemeToggle />
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <div className="mt-10 flex flex-col gap-3 font-display font-bold text-base uppercase">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 py-3 shadow-[4px_4px_0_var(--nb-shadow)]"
          >
            Articles
          </Link>
          <Link
            href="/search"
            onClick={() => setMobileOpen(false)}
            className="border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 py-3 shadow-[4px_4px_0_var(--nb-shadow)]"
          >
            Search
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="border-[3px] border-[var(--nb-border)] bg-[var(--nb-yellow)] text-black px-4 py-3 shadow-[4px_4px_0_var(--nb-shadow)]"
          >
            Admin CMS
          </Link>
        </div>
      </Sheet>
    </header>
  );
}
