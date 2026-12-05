import { ArticleCardSkeleton } from "@/components/public/article-card";
import { Skeleton } from "@/components/public/nb-ui";

export default function SearchLoading() {
  return (
    <div className="space-y-8">
      <div className="border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 shadow-[6px_6px_0_var(--nb-shadow)]">
        <Skeleton className="mb-2 h-6 w-36" />
        <Skeleton className="mb-4 h-9 w-48" />
        <Skeleton className="h-12 w-full" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
      </div>
    </div>
  );
}
