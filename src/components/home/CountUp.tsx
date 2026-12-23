"use client";

import { useEffect, useRef } from "react";
import { animateCounter } from "@/lib/gsap";

interface CountUpProps {
  end: number;
  suffix?: string;
  locale?: string;
  duration?: number;
  className?: string;
}

export function CountUp({
  end,
  suffix = "",
  locale = "en-IN",
  duration = 1.6,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const tween = animateCounter({
      target: el,
      endValue: end,
      duration,
      locale,
      suffix,
    });

    return () => {
      tween.kill();
    };
  }, [end, suffix, locale, duration]);

  return (
    <span ref={ref} className={className}>
      {new Intl.NumberFormat(locale).format(end)}
      {suffix}
    </span>
  );
}
