"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, List } from "lucide-react";
import type { TocHeading } from "@/lib/toc";

export type { TocHeading };

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  const [openMobile, setOpenMobile] = React.useState(false);

  if (headings.length === 0) return null;

  const list = (
    <ul className="space-y-2 text-sm">
      {headings.map((h) => (
        <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
          <a
            href={`#${h.id}`}
            className="block py-1 font-medium text-[var(--nb-ink-sec)] hover:bg-[var(--nb-yellow)] hover:text-black px-1.5 transition-colors"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {/* Mobile Collapsible TOC */}
      <div className="mb-6 border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] p-4 shadow-[4px_4px_0_var(--nb-shadow)] lg:hidden">
        <button
          type="button"
          onClick={() => setOpenMobile((v) => !v)}
          className="flex w-full items-center justify-between font-display text-sm font-bold uppercase cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4" /> Table of Contents
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${openMobile ? "rotate-180" : ""}`}
          />
        </button>
        <AnimatePresence initial={false}>
          {openMobile && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 border-t-2 border-[var(--nb-border)] pt-3">
                {list}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Sticky TOC */}
      <aside className="hidden lg:block w-[260px] shrink-0">
        <div className="sticky top-24 border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 shadow-[6px_6px_0_var(--nb-shadow)]">
          <div className="mb-3 flex items-center gap-2 border-b-[3px] border-[var(--nb-border)] pb-2 font-display text-sm font-bold uppercase">
            <List className="h-4 w-4" />
            Table of Contents
          </div>
          {list}
        </div>
      </aside>
    </>
  );
}
