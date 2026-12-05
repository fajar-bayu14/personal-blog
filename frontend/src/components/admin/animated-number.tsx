"use client";

import * as React from "react";
import gsap from "gsap";

export function AnimatedNumber({ value }: { value: number }) {
  const spanRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const counter = { val: 0 };
      gsap.to(counter, {
        val: value,
        duration: 0.6,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = Math.round(counter.val).toLocaleString("id-ID");
        },
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      el.textContent = value.toLocaleString("id-ID");
    });

    return () => {
      mm.revert();
    };
  }, [value]);

  return <span ref={spanRef}>{value.toLocaleString("id-ID")}</span>;
}
