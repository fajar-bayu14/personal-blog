"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollRevealGrid({
  children,
  className = "",
  itemSelector = "[data-reveal-item]",
}: {
  children: React.ReactNode;
  className?: string;
  itemSelector?: string;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = container.querySelectorAll(itemSelector);
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: container,
            start: "top 88%",
            once: true,
          },
        }
      );
    });

    return () => {
      mm.revert();
    };
  }, [itemSelector]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
