import type { Metadata } from "next";
import { getPosts } from "@/lib/api";
import { ArticleCard } from "@/components/public/article-card";
import { ScrollRevealGrid } from "@/components/public/scroll-reveal-grid";
import { Badge, Card, CardTitle } from "@/components/public/nb-ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Tag: #${slug}`,
    description: `Artikel dengan tag #${slug}`,
  };
}

export default async function TagArchivePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await getPosts({ tag: slug, per_page: 12 });
  const posts = res.data ?? [];

  return (
    <div className="space-y-8">
      <div className="border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 shadow-[6px_6px_0_var(--nb-shadow)]">
        <Badge variant="blue" className="mb-2">
          Tag Archive
        </Badge>
        <h1 className="font-display text-3xl font-bold">#{slug}</h1>
      </div>

      {posts.length === 0 ? (
        <Card className="p-8 text-center">
          <CardTitle className="mb-2">Belum ada artikel</CardTitle>
          <p className="text-[var(--nb-ink-sec)]">
            {res.offline
              ? "Backend API di port 8080 belum aktif."
              : "Tidak ada artikel yang ditemukan dengan tag ini."}
          </p>
        </Card>
      ) : (
        <ScrollRevealGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <div key={post.id} data-reveal-item>
              <ArticleCard post={post} />
            </div>
          ))}
        </ScrollRevealGrid>
      )}
    </div>
  );
}
