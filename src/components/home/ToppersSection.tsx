"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { createInfiniteMarquee } from "@/lib/gsap";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";
import type { RankerItem, StoryItem } from "@/lib/home/homeData";

function toYouTubeEmbedUrl(rawUrl: string): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else if (parsed.pathname.startsWith("/live/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }
    }

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?rel=0&autoplay=1`;
    }
  } catch {
    // Fall back to raw URL if invalid
  }
  return trimmed;
}

interface ToppersSectionProps {
  eyebrow: string;
  heading: string;
  description: string;
  rankers: RankerItem[];
  stories: StoryItem[];
}

export function ToppersSection({
  eyebrow,
  heading,
  description,
  rankers,
  stories: baseStories,
}: ToppersSectionProps) {
  const stories: StoryItem[] = [
    ...baseStories,
    ...baseStories.map((item) => ({ ...item, id: `${item.id}-dup` })),
  ];
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const storyTrackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const targetOffsetRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    isDragging: boolean;
    startX: number;
    startOffset: number;
    moved: boolean;
  }>({ isDragging: false, startX: 0, startOffset: 0, moved: false });
  const [isPaused, setIsPaused] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);

  useEffect(() => {
    const track = marqueeTrackRef.current;
    if (!track) return;
    return createInfiniteMarquee(track, 30);
  }, []);

  useEffect(() => {
    if (!activeStory) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveStory(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeStory]);

  const getHalfTrackWidth = useCallback(() => {
    const track = storyTrackRef.current;
    if (!track) return 0;
    return track.scrollWidth / 2;
  }, []);

  const applyTransform = useCallback(
    (rawOffset: number) => {
      const track = storyTrackRef.current;
      if (!track) return;
      const half = getHalfTrackWidth();
      if (half <= 0) return;
      let normalized = rawOffset % half;
      if (normalized < 0) normalized += half;
      offsetRef.current = normalized;
      track.style.transform = `translate3d(-${normalized.toFixed(2)}px, 0, 0)`;
    },
    [getHalfTrackWidth],
  );

  const handleSlide = useCallback(
    (direction: "prev" | "next") => {
      const step = window.innerWidth < 640 ? 320 : 345;
      const base = targetOffsetRef.current ?? offsetRef.current;
      targetOffsetRef.current = direction === "next" ? base + step : base - step;
    },
    [],
  );

  // Continuous, GPU-composited auto-scroll + smooth eased button sliding
  useEffect(() => {
    const track = storyTrackRef.current;
    if (!track) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 48;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (targetOffsetRef.current !== null) {
        const diff = targetOffsetRef.current - offsetRef.current;
        if (Math.abs(diff) < 0.5) {
          applyTransform(targetOffsetRef.current);
          targetOffsetRef.current = null;
        } else {
          applyTransform(offsetRef.current + diff * Math.min(1, dt * 10));
        }
      } else if (!isPaused && !activeStory && !dragStateRef.current.isDragging) {
        applyTransform(offsetRef.current + speedPxPerSec * dt);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPaused, activeStory, applyTransform]);

  useEffect(() => {
    if (!activeStory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveStory(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeStory]);

  return (
    <section
      id="stories"
      data-gsap="reveal"
      className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 md:pt-14 md:pb-10 lg:px-8"
    >
      {/* Sheet Handle */}
      <div className="mx-auto mb-10 h-1 w-12 rounded-full bg-slate-200" />

      {/* Section Heading (No Italics) */}
      <div
        data-gsap="blur-reveal"
        className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
      >
        <div>
          <div className="inline-flex items-center gap-2">
            <span className="bg-brand-teal h-2 w-2 rounded-full" />
            <SectionEyebrow tone="teal">{eyebrow}</SectionEyebrow>
          </div>
          <SectionHeading size="xl" className="mt-2.5">
            {heading}
          </SectionHeading>
        </div>
        <Paragraph size="sm" className="max-w-sm">
          {description}
        </Paragraph>
      </div>

      {/* Neumorphic GSAP Ranker Slider */}
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-slate-200/70 bg-[#EEF2F7] py-4 shadow-[inset_4px_4px_10px_#d8e0ea,inset_-4px_-4px_10px_#ffffff] touch-pan-y">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#EEF2F7] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#EEF2F7] to-transparent" />

        <div
          ref={marqueeTrackRef}
          className="flex w-max items-center gap-4 pr-4 will-change-transform"
        >
          {[...rankers, ...rankers].map((item, idx) => (
            <div
              key={`${item.initials}-${item.rank}-${idx}`}
              className="flex shrink-0 items-center gap-3.5 rounded-2xl border border-white/80 bg-[#EEF2F7] px-4 py-2.5 shadow-[5px_5px_12px_#d3dbe6,-5px_-5px_12px_#ffffff]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2A56] font-mono text-xs font-semibold text-white shadow-xs">
                {item.initials}
              </span>
              <div className="leading-tight">
                <p className="font-mono text-xs font-bold tracking-wide text-[#0F2A56]">
                  {item.rank}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-600">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Touch-Scroll & Auto-Sliding Video Story Slider */}
      <div
        className="mt-10"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
            Selected Video Stories
          </span>
        </div>

        <div
          className="overflow-hidden py-2 select-none"
          onPointerDown={(e) => {
            targetOffsetRef.current = null;
            dragStateRef.current = {
              isDragging: true,
              startX: e.clientX,
              startOffset: offsetRef.current,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            if (!dragStateRef.current.isDragging) return;
            const dx = e.clientX - dragStateRef.current.startX;
            if (Math.abs(dx) > 6) dragStateRef.current.moved = true;
            applyTransform(dragStateRef.current.startOffset - dx);
          }}
          onPointerUp={() => {
            dragStateRef.current.isDragging = false;
          }}
          onPointerCancel={() => {
            dragStateRef.current.isDragging = false;
          }}
        >
          <div
            ref={storyTrackRef}
            className="flex w-max gap-5 pr-5 will-change-transform"
          >
            {stories.map((story) => (
              <article
                key={story.id}
                data-story-card
                data-gsap-item
                onClick={() => {
                  if (dragStateRef.current.moved) return;
                  setActiveStory(story);
                }}
                className="group flex w-[300px] shrink-0 cursor-pointer flex-col justify-between rounded-[22px] border border-slate-200/80 bg-[#F4F3EF] p-3.5 shadow-[0_8px_22px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(15,23,42,0.09)] sm:w-[325px]"
              >
                {/* Above Thumbnail: Full Non-Truncated Title/Subtitle Left · Noticeable Neumorphism-Glass Rank Badge Right */}
                <div className="flex items-start justify-between gap-2.5 px-1 pt-0.5 pb-2.5">
                  <div className="text-left">
                    <h3 className="font-heading text-[15px] leading-snug font-semibold tracking-[-0.02em] text-[#0F172A]">
                      {story.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {story.subtitle}
                    </p>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/85 bg-[#EEF2F7]/85 px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase shadow-[4px_4px_10px_#d2dae6,-4px_-4px_10px_#ffffff] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                    {story.rankLabel}
                  </span>
                </div>

                {/* Edge-to-Edge Aspect-Ratio Thumbnail + Center Neumorphism Play Button */}
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[16px]">
                  <Image
                    src={story.thumbnail}
                    alt={story.title}
                    fill
                    sizes="325px"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                  />

                  {/* Center Neumorphism Play Button */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-white/80 text-[#0F2A56] shadow-[6px_6px_14px_rgba(15,23,42,0.28),-4px_-4px_12px_rgba(255,255,255,0.65)] backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom-Right Slider Controls (Mobile & Desktop) */}
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => handleSlide("prev")}
            aria-label="Previous stories"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F2A56] shadow-2xs transition-all hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleSlide("next")}
            aria-label="Next stories"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F2A56] shadow-2xs transition-all hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* YouTube Story Popup Modal (portaled above Navbar) */}
      {activeStory &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.title}
            onClick={() => setActiveStory(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0F2A56]/65 p-4 backdrop-blur-md sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#0F2A56]/25 bg-[#0F2A56] shadow-[0_28px_80px_rgba(15,42,86,0.4)]"
            >
              <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-white sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex shrink-0 items-center rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.12em] text-blue-100 uppercase">
                    {activeStory.rankLabel}
                  </span>
                  <h3 className="truncate font-heading text-sm font-semibold text-white sm:text-base">
                    {activeStory.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  aria-label="Close video"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={toYouTubeEmbedUrl(activeStory.youtubeEmbedUrl)}
                  title={activeStory.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
