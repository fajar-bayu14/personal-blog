import Link from "next/link";

export function SiteFooter({ siteName = "My Blog" }: { siteName?: string }) {
  return (
    <footer className="mt-16 border-t-4 border-[var(--nb-border)] bg-[var(--nb-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="font-display text-sm font-bold">
          © {new Date().getFullYear()} {siteName}. Built with Next.js &amp; CodeIgniter 4.
        </div>
        <div className="flex items-center gap-4 font-display text-sm font-bold uppercase">
          <Link href="/rss.xml" className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1">
            RSS
          </Link>
          <Link href="/sitemap.xml" className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1">
            Sitemap
          </Link>
          <Link href="/admin" className="underline decoration-2 underline-offset-4 hover:bg-[var(--nb-yellow)] hover:text-black px-1">
            CMS
          </Link>
        </div>
      </div>
    </footer>
  );
}
