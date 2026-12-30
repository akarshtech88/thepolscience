"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

interface CounterOptions {
  target: HTMLElement;
  endValue: number;
  duration?: number;
  locale?: string;
  suffix?: string;
}

/**
 * Smoothly animates a numeric counter using GSAP.
 */
export function animateCounter({
  target,
  endValue,
  duration = 1.6,
  locale = "en-IN",
  suffix = "",
}: CounterOptions) {
  const state = { value: 0 };
  const formatter = new Intl.NumberFormat(locale);

  return gsap.to(state, {
    value: endValue,
    duration,
    ease: "power3.out",
    onUpdate: () => {
      target.textContent = `${formatter.format(Math.round(state.value))}${suffix}`;
    },
  });
}

/**
 * Fades and lifts a group of elements on mount or scroll.
 */
export function fadeUpStagger(
  targets: gsap.TweenTarget,
  options?: {
    y?: number;
    duration?: number;
    stagger?: number;
    delay?: number;
  },
) {
  return gsap.fromTo(
    targets,
    { y: options?.y ?? 20, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: options?.duration ?? 0.7,
      stagger: options?.stagger ?? 0.08,
      delay: options?.delay ?? 0,
      ease: "power3.out",
    },
  );
}

/**
 * Creates a seamless horizontal GSAP marquee loop on a duplicated track.
 */
export function createInfiniteMarquee(
  track: HTMLElement,
  duration = 28,
) {
  const tween = gsap.to(track, {
    xPercent: -50,
    duration,
    ease: "none",
    repeat: -1,
  });

  const pause = () => tween.pause();
  const play = () => tween.play();

  track.addEventListener("mouseenter", pause);
  track.addEventListener("mouseleave", play);

  return () => {
    track.removeEventListener("mouseenter", pause);
    track.removeEventListener("mouseleave", play);
    tween.kill();
  };
}

/**
 * Reveals an element when it enters the viewport via ScrollTrigger.
 */
export function revealOnScroll(
  trigger: HTMLElement,
  targets?: gsap.TweenTarget,
) {
  return gsap.fromTo(
    targets ?? trigger,
    { y: 36, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.85,
      ease: "power3.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger,
        start: "top 88%",
        once: true,
      },
    },
  );
}

/**
 * Common GSAP initializer for any page:
 * - `[data-gsap="hero"]`: staggered entrance on mount
 * - `[data-gsap="reveal"]`: smooth fade-up when scrolled into view
 * - `[data-gsap="stagger"]` with `[data-gsap-item]`: staggered children on scroll
 */
export function initScrollReveals(root: HTMLElement) {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    const heroEls = root.querySelectorAll<HTMLElement>('[data-gsap="hero"]');
    if (heroEls.length > 0) {
      gsap.fromTo(
        heroEls,
        { y: 32, scale: 0.97, opacity: 0.2 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    }

    const revealEls = root.querySelectorAll<HTMLElement>('[data-gsap="reveal"]');
    revealEls.forEach((el) => {
      revealOnScroll(el);
    });

    const blurRevealEls = root.querySelectorAll<HTMLElement>(
      '[data-gsap="blur-reveal"]',
    );
    blurRevealEls.forEach((el) => {
      gsap.fromTo(
        el,
        { y: 26, opacity: 0, filter: "blur(10px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        },
      );
    });

    const staggerGroups = root.querySelectorAll<HTMLElement>('[data-gsap="stagger"]');
    staggerGroups.forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>("[data-gsap-item]");
      if (items.length === 0) return;
      gsap.fromTo(
        items,
        { y: 48, scale: 0.92, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: "back.out(1.2)",
          clearProps: "transform",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true,
          },
        },
      );
    });
  }, root);

  return () => ctx.revert();
}
