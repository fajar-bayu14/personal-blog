import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-none border-2 border-[var(--nb-border)] px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider",
  {
    variants: {
      variant: {
        default: "bg-[var(--nb-black)] text-white",
        yellow: "bg-[var(--nb-yellow)] text-black",
        blue: "bg-[var(--nb-blue)] text-black",
        green: "bg-[var(--nb-green)] text-black",
        orange: "bg-[var(--nb-orange)] text-black",
        red: "bg-[var(--nb-red)] text-black",
        outline: "bg-[var(--nb-surface)] text-[var(--nb-ink)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
