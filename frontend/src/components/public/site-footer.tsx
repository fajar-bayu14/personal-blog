import Link from "next/link";

export function SiteFooter({ siteName = "EAST BLOG'S" }: { siteName?: string }) {
  return (
    <footer className="mt-16 border-t-4 border-[var(--nb-border)] bg-[var(--nb-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="font-display text-sm font-bold">
          © {new Date().getFullYear()} {siteName}. All rights reserved.
        </div>
        <div className="flex flex-wrap items-center gap-4 font-display text-sm font-bold uppercase">
          <Link
            href="/about"
            className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1"
          >
            About
          </Link>
          <Link
            href="/privacy"
            className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1"
          >
            Terms
          </Link>
          <Link
            href="/rss.xml"
            className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1"
          >
            RSS
          </Link>
          <Link
            href="/sitemap.xml"
            className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1"
          >
            Sitemap
          </Link>
        </div>
      </div>
    </footer>
  );
}
