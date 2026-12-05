import { ArticleCardSkeleton } from "@/components/public/article-card";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <div className="space-y-10">
      <div className="border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[6px_6px_0_var(--nb-shadow)]">
        <Skeleton className="mb-4 h-6 w-40" />
        <Skeleton className="mb-3 h-12 w-3/4" />
        <Skeleton className="h-6 w-2/3" />
      </div>

      <ArticleCardSkeleton featured />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
      </div>
    </div>
  );
}
