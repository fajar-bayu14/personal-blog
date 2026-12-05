import Link from "next/link";
import { getCategories, getPosts, getSiteSettings } from "@/lib/api";
import { ArticleCard } from "@/components/public/article-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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

  const posts = postsRes.data ?? [];
  const categories = categoriesRes.data ?? [];
  const settings = settingsRes.data;
  const featuredPost = page === 1 ? posts.find((p) => p.is_featured) ?? posts[0] : undefined;
  const regularPosts = featuredPost
    ? posts.filter((p) => p.id !== featuredPost.id)
    : posts;

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[6px_6px_0_var(--nb-shadow)] sm:shadow-[8px_8px_0_var(--nb-shadow)]">
        <Badge variant="yellow" className="mb-3">
          Read-First Tech Blog
        </Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
          {settings?.site_name || "Personal Blog & Engineering Notes"}
        </h1>
        <p className="mt-3 max-w-2xl text-base sm:text-lg text-[var(--nb-ink-sec)] leading-relaxed">
          {settings?.site_tagline ||
            "Artikel mendalam seputar software engineering, arsitektur web, dan catatan teknis tanpa bloat."}
        </p>

        {categories.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/category/${cat.slug}`}>
                <Badge
                  variant="outline"
                  className="hover:bg-[var(--nb-yellow)] hover:text-black transition-colors"
                >
                  {cat.name}
                  {typeof cat.posts_count === "number" ? ` (${cat.posts_count})` : ""}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Backend Offline Notice / Empty State */}
      {postsRes.offline ? (
        <Card className="p-6">
          <CardHeader className="p-0 pb-3">
            <Badge variant="orange" className="w-fit mb-2">
              Backend Port 8080 Standby
            </Badge>
            <CardTitle>Menunggu Koneksi Backend API</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <p className="text-[var(--nb-ink-sec)]">
              Arsitektur frontend Next.js + shadcn/ui sudah siap dan terkonfigurasi ke{" "}
              <code className="border-2 border-[var(--nb-border)] bg-[var(--nb-muted)] px-1.5 py-0.5 font-mono text-sm">
                http://localhost:8080/api/v1
              </code>
              . Jalankan server CodeIgniter 4 pada port 8080 untuk mulai menampilkan artikel.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/admin">
                <Button variant="accent">Buka CMS Dashboard</Button>
              </Link>
              <Link href="/search">
                <Button variant="outline">Halaman Pencarian</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : posts.length === 0 ? (
        <Card className="p-8 text-center">
          <CardTitle className="mb-2">Belum Ada Artikel</CardTitle>
          <p className="text-[var(--nb-ink-sec)] mb-4">
            Mulai tulis artikel pertama Anda melalui CMS Dashboard.
          </p>
          <Link href="/admin/posts/new">
            <Button variant="accent">Tulis Artikel Baru</Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* Featured Post */}
          {featuredPost && (
            <section>
              <h2 className="mb-4 font-display text-xl font-bold uppercase">
                Featured Article
              </h2>
              <ArticleCard post={featuredPost} featured />
            </section>
          )}

          {/* Regular Feed */}
          {regularPosts.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-xl font-bold uppercase">
                Latest Articles
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {regularPosts.map((post) => (
                  <ArticleCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )}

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
