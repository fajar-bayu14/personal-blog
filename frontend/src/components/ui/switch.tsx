"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, checked = false, onCheckedChange, ...props }, ref) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      ref={ref}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        "inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-none border-[3px] border-[var(--nb-border)] p-0.5 transition-colors focus-visible:outline-4 focus-visible:outline-[var(--nb-border)] focus-visible:outline-offset-4",
        checked ? "bg-[var(--nb-green)]" : "bg-[var(--nb-muted)]",
        className
      )}
      {...props}
    >
      <span
        className={cn(
          "pointer-events-none block h-4 w-4 rounded-none border-2 border-[var(--nb-border)] bg-white transition-transform",
          checked ? "translate-x-6" : "translate-x-0"
        )}
      />
    </button>
  )
);
Switch.displayName = "Switch";

export { Switch };
