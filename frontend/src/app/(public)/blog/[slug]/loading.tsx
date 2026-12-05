import { Skeleton } from "@/components/public/nb-ui";

export default function ArticleDetailLoading() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-6 w-32" />
      <div className="border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[6px_6px_0_var(--nb-shadow)]">
        <div className="mb-4 flex gap-2">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-20" />
        </div>
        <Skeleton className="mb-3 h-12 w-5/6" />
        <Skeleton className="mb-6 h-6 w-2/3" />
        <div className="flex gap-4 border-t-[3px] border-[var(--nb-border)] pt-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>

      <div className="max-w-[68ch] space-y-4">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
      </div>
    </div>
  );
}
