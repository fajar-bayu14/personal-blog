import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-none border-[3px] sm:border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--nb-ink)] placeholder:text-[var(--nb-ink-sec)] focus-visible:outline-4 focus-visible:outline-[var(--nb-border)] dark:focus-visible:outline-[var(--nb-yellow)] focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
