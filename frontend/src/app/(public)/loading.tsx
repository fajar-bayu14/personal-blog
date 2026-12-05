import { ArticleCardSkeleton } from "@/components/public/article-card";
import { Skeleton } from "@/components/public/nb-ui";

export default function HomeLoading() {
  return (
    <div className="space-y-10">
      {/* Hero Split Skeleton */}
      <div className="grid grid-cols-1 gap-6 border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[6px_6px_0_var(--nb-shadow)] lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-2/3" />
        </div>
        <div className="lg:col-span-4 space-y-3 border-t-[3px] pt-4 lg:border-t-0 lg:border-l-[3px] lg:pt-0 lg:pl-6 border-[var(--nb-border)]">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-8 w-28" />
        </div>
      </div>

      {/* Filter Bar Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y-[3px] border-[var(--nb-border)] py-4">
        <div className="flex gap-2">
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-24" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      {/* Featured (2/3) + Most Viewed (1/3) Split Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ArticleCardSkeleton featured />
        </div>
        <div className="lg:col-span-4 border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 shadow-[6px_6px_0_var(--nb-shadow)] space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </div>

      {/* 3-Column Grid Skeleton */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
      </div>
    </div>
  );
}
