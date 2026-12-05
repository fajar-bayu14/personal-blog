import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-none border-[3px] border-[var(--nb-border)] bg-[var(--nb-muted)]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
