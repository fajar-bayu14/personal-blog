import type { Metadata } from "next";
import Link from "next/link";
import { getPosts, getTags } from "@/lib/api";
import { buildArchiveMetadata } from "@/lib/metadata";
import { ArticleCard } from "@/components/public/article-card";
import { Badge, Card, CardTitle } from "@/components/public/nb-ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tagsRes = await getTags();
  const tag = tagsRes.data?.find((item) => item.slug === slug);
  const name = tag?.name?.trim() || slug;

  return buildArchiveMetadata({
    title: `Tag: #${name}`,
    description: `Artikel dengan tag #${name}`,
    path: `/tag/${slug}`,
  });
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
              ? "Backend API belum aktif."
              : "Tidak ada artikel published dengan tag ini."}
          </p>
          <Link href="/" className="mt-4 inline-block font-display font-bold underline">
            Kembali ke Beranda
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
