"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ReadingProgressBar({
  targetSelector = "article",
}: {
  targetSelector?: string;
}) {
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const target = document.querySelector(targetSelector) || document.body;
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: target,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        }
      );
    });

    return () => {
      mm.revert();
    };
  }, [targetSelector]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-16 left-0 right-0 z-30 h-1.5 bg-[var(--nb-muted)] border-b-2 border-[var(--nb-border)]"
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-[var(--nb-yellow)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
