"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { initScrollReveals } from "@/lib/gsap";

export function ScrollRevealContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    return initScrollReveals(el);
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
