"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const nbButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none border-[3px] sm:border-4 border-[var(--nb-border)] font-display font-bold text-sm sm:text-base transition-[transform,box-shadow] duration-100 cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-4 focus-visible:outline-[var(--nb-border)] dark:focus-visible:outline-[var(--nb-yellow)] focus-visible:outline-offset-4 active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--nb-black)] text-white shadow-[4px_4px_0_var(--nb-blue)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--nb-blue)]",
        accent:
          "bg-[var(--nb-yellow)] text-black shadow-[4px_4px_0_var(--nb-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--nb-shadow)]",
        destructive:
          "bg-[var(--nb-red)] text-black shadow-[4px_4px_0_var(--nb-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--nb-shadow)]",
        outline:
          "bg-[var(--nb-surface)] text-[var(--nb-ink)] shadow-[4px_4px_0_var(--nb-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--nb-shadow)]",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 py-1.5 text-sm",
        lg: "h-12 px-7 py-3 text-base",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof nbButtonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(nbButtonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "NbButton";

export const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { featured?: boolean }
>(({ className, featured = false, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-none border-[3px] sm:border-4 border-[var(--nb-border)] shadow-[4px_4px_0_var(--nb-shadow)] sm:shadow-[8px_8px_0_var(--nb-shadow)]",
      featured
        ? "bg-[var(--nb-yellow)] text-black"
        : "bg-[var(--nb-surface)] text-[var(--nb-ink)]",
      className
    )}
    {...props}
  />
));
Card.displayName = "NbCard";

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-5 sm:p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "NbCardHeader";

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "font-display text-xl font-bold leading-tight tracking-tight",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "NbCardTitle";

export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5 sm:p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "NbCardContent";

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-5 sm:p-6 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "NbCardFooter";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      "flex h-11 w-full rounded-none border-[3px] sm:border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] px-3.5 py-2 font-mono text-sm text-[var(--nb-ink)] placeholder:text-[var(--nb-ink-sec)] focus-visible:outline-4 focus-visible:outline-[var(--nb-border)] dark:focus-visible:outline-[var(--nb-yellow)] focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "NbInput";

const nbBadgeVariants = cva(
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

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof nbBadgeVariants>) {
  return <span className={cn(nbBadgeVariants({ variant }), className)} {...props} />;
}

export function Skeleton({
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

export function Sheet({
  open,
  onOpenChange,
  side = "left",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: "left" | "right";
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex bg-black/60">
      <div
        className="fixed inset-0"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 flex h-full w-72 flex-col border-[var(--nb-border)] bg-[var(--nb-paper)] p-5 shadow-[8px_8px_0_var(--nb-shadow)]",
          side === "left" ? "mr-auto border-r-4" : "ml-auto border-l-4"
        )}
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close drawer"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] hover:bg-[var(--nb-yellow)] hover:text-black cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
        {children}
      </div>
    </div>
  );
}
