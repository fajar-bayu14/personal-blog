import type { Metadata } from "next";
import Link from "next/link";
import { Rss, Search as SearchIcon } from "lucide-react";
import { getCategories, getPosts, getSiteSettings } from "@/lib/api";
import { buildHomeJsonLd, buildHomeMetadata } from "@/lib/metadata";
import { getDummyPostsWithCategories } from "@/lib/dummy-posts";
import { HomepageFeed } from "@/components/public/homepage-feed";
import { Badge, Button, Card, CardTitle, Input } from "@/components/public/nb-ui";

import type { Category, Post } from "@/types/api";

export async function generateMetadata(): Promise<Metadata> {
  const settingsRes = await getSiteSettings();

  return buildHomeMetadata(settingsRes.data);
}

function deriveCategoriesFromPosts(posts: Post[]): Category[] {
  const map = new Map<number, Category>();
  for (const post of posts) {
    if (!post.category) continue;
    const existing = map.get(post.category.id);
    if (existing) {
      existing.posts_count = (existing.posts_count ?? 0) + 1;
    } else {
      map.set(post.category.id, {
        ...post.category,
        posts_count: 1,
      });
    }
  }
  return Array.from(map.values());
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page) || 1;

  const [postsRes, categoriesRes, settingsRes] = await Promise.all([
    getPosts({ page, per_page: 9 }),
    getCategories(),
    getSiteSettings(),
  ]);

  const isUsingDummy = postsRes.offline;
  const dummy = isUsingDummy ? getDummyPostsWithCategories() : null;

  const posts = isUsingDummy ? dummy!.posts : (postsRes.data ?? []);
  const categories =
    categoriesRes.ok && categoriesRes.data && categoriesRes.data.length > 0
      ? categoriesRes.data
      : isUsingDummy
        ? dummy!.categories
        : deriveCategoriesFromPosts(posts);
  const settings = settingsRes.data;
  const jsonLd = buildHomeJsonLd(settings);

  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Editorial Magazine Hero Split */}
      <section className="grid grid-cols-1 gap-6 border-[3px] sm:border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[4px_4px_0_var(--nb-shadow)] sm:shadow-[8px_8px_0_var(--nb-shadow)] lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="yellow">Read-First Tech Blog</Badge>
            {isUsingDummy && (
              <Badge variant="outline">Preview Mode: Data Dummy</Badge>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            {settings?.site_name || "EAST BLOG'S"}
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-[var(--nb-ink-sec)] leading-relaxed">
            {settings?.site_tagline ||
              "Catatan teknis seputar software engineering, arsitektur web, dan database dari pengalaman membangun aplikasi sehari-hari."}
          </p>
          {settings?.author_bio && (
            <p className="text-sm text-[var(--nb-ink-sec)]">
              Ditulis oleh{" "}
              <span className="font-display font-bold text-[var(--nb-ink)]">
                {settings.author_name || "Penulis"}
              </span>{" "}
              — {settings.author_bio}
            </p>
          )}
        </div>

        {/* Right Panel: Quick Search + RSS */}
        <div className="lg:col-span-4 space-y-4 border-t-[3px] pt-5 lg:border-t-0 lg:border-l-[3px] lg:pt-0 lg:pl-6 border-[var(--nb-border)]">
          <form action="/search" method="GET" className="space-y-2.5">
            <label
              htmlFor="hero-search"
              className="block font-display text-xs font-bold uppercase tracking-wider"
            >
              Cari Artikel Cepat
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-3.5 h-4 w-4 text-[var(--nb-ink-sec)]" />
                <Input
                  id="hero-search"
                  name="q"
                  placeholder="SQLite, Next.js, CI4..."
                  className="pl-9"
                />
              </div>
              <Button type="submit" variant="accent">
                Cari
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/rss.xml"
              className="inline-flex items-center gap-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-paper)] px-3 py-1.5 font-display text-xs font-bold uppercase hover:bg-[var(--nb-yellow)] hover:text-black transition-colors"
            >
              <Rss className="h-3.5 w-3.5" />
              RSS Feed
            </Link>
            {settings?.social_github && (
              <Link
                href={settings.social_github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center border-2 border-[var(--nb-border)] bg-[var(--nb-paper)] px-3 py-1.5 font-display text-xs font-bold uppercase hover:bg-[var(--nb-yellow)] hover:text-black transition-colors"
              >
                GitHub
              </Link>
            )}
          </div>
        </div>
      </section>

      {posts.length === 0 ? (
        <Card className="p-8 text-center">
          <CardTitle className="mb-2">Belum Ada Artikel</CardTitle>
          <p className="text-[var(--nb-ink-sec)]">
            Artikel yang sudah dipublikasikan akan tampil di sini.
          </p>
        </Card>
      ) : (
        <>
          <HomepageFeed
            posts={posts}
            categories={categories}
            showFeaturedSplit={page === 1}
          />

          {/* Pagination */}
          {postsRes.meta && postsRes.meta.total_pages > 1 && (
            <div className="flex items-center justify-between border-t-4 border-[var(--nb-border)] pt-6">
              <Link
                href={`/?page=${Math.max(1, page - 1)}`}
                aria-disabled={page <= 1}
                className={page <= 1 ? "pointer-events-none opacity-50" : ""}
              >
                <Button variant="outline" disabled={page <= 1}>
                  Previous
                </Button>
              </Link>
              <span className="font-mono text-sm font-bold">
                Page {page} / {postsRes.meta.total_pages}
              </span>
              <Link
                href={`/?page=${Math.min(postsRes.meta.total_pages, page + 1)}`}
                aria-disabled={page >= postsRes.meta.total_pages}
                className={
                  page >= postsRes.meta.total_pages
                    ? "pointer-events-none opacity-50"
                    : ""
                }
              >
                <Button
                  variant="outline"
                  disabled={page >= postsRes.meta.total_pages}
                >
                  Next
                </Button>
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
