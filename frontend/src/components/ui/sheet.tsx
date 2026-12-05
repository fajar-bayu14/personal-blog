"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

function Sheet({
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

export { Sheet };
