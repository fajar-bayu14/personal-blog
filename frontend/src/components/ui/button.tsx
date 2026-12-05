import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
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
        ghost:
          "border-transparent shadow-none hover:bg-[var(--nb-muted)] active:translate-x-0 active:translate-y-0",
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
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
