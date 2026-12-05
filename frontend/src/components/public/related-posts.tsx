import { getRelatedPosts } from "@/lib/api";
import { ArticleCard, ArticleCardSkeleton } from "@/components/public/article-card";

export async function RelatedPosts({ slug }: { slug: string }) {
  const res = await getRelatedPosts(slug);
  const posts = res.data ?? [];

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 border-t-4 border-[var(--nb-border)] pt-10">
      <h2 className="mb-6 font-display text-2xl font-bold uppercase">
        Related Articles
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, 3).map((post) => (
          <ArticleCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}

export function RelatedPostsSkeleton() {
  return (
    <section className="mt-14 border-t-4 border-[var(--nb-border)] pt-10">
      <div className="mb-6 h-8 w-48 animate-pulse border-[3px] border-[var(--nb-border)] bg-[var(--nb-muted)]" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
      </div>
    </section>
  );
}
