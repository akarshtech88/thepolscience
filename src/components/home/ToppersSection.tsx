"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";
import type { RankerItem, StoryItem } from "@/lib/home/homeData";

function parseStoryMedia(rawUrl: string): {
  kind: "youtube" | "instagram" | "video" | "none";
  embedUrl: string;
  externalUrl: string;
  isShort?: boolean;
} {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return { kind: "none", embedUrl: "", externalUrl: "" };
  if (
    trimmed.startsWith("/") ||
    /\.(mp4|webm|mov)(\?.*)?$/i.test(trimmed)
  ) {
    return {
      kind: "video",
      embedUrl: encodeURI(trimmed),
      externalUrl: "",
    };
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
      if (videoId) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&autoplay=1`,
          externalUrl: trimmed,
        };
      }
    } else if (
      host.endsWith("youtube.com") ||
      host.endsWith("youtube-nocookie.com")
    ) {
      let videoId = "";
      let isShort = false;
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/")[2] || "";
        isShort = true;
      } else if (parsed.pathname.startsWith("/live/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }
      if (videoId) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&autoplay=1`,
          externalUrl: trimmed,
          isShort,
        };
      }
    } else if (host.endsWith("instagram.com")) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      const kindSeg = parts[0];
      const postId = parts[1];
      if ((kindSeg === "reel" || kindSeg === "p") && postId) {
        return {
          kind: "instagram",
          embedUrl: `https://www.instagram.com/${kindSeg}/${postId}/embed/`,
          externalUrl: `https://www.instagram.com/${kindSeg}/${postId}/`,
        };
      }
    }
  } catch {
    // Fall back to raw URL if invalid
  }
  return { kind: "youtube", embedUrl: trimmed, externalUrl: trimmed };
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
  stories: baseStories,
}: ToppersSectionProps) {
  const stories: StoryItem[] = [
    ...baseStories,
    ...baseStories.map((item) => ({ ...item, id: `${item.id}-dup` })),
  ];
  const storyTrackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const stepRemainingRef = useRef(0);
  const dragStateRef = useRef<{
    isDragging: boolean;
    startX: number;
    startOffset: number;
    moved: boolean;
  }>({ isDragging: false, startX: 0, startOffset: 0, moved: false });
  const [isPaused, setIsPaused] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setIframeLoaded(false);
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
      const track = storyTrackRef.current;
      if (typeof window !== "undefined" && window.innerWidth < 640 && track?.parentElement) {
        const containerWidth = track.parentElement.clientWidth;
        const cardWidth = 300;
        const stride = 320;
        const plannedOffset = offsetRef.current + stepRemainingRef.current;
        const currentCenter = plannedOffset + containerWidth / 2;
        const currentIndex = Math.round((currentCenter - cardWidth / 2) / stride);
        const targetIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;
        const targetOffset = targetIndex * stride + cardWidth / 2 - containerWidth / 2;
        stepRemainingRef.current += targetOffset - plannedOffset;
        return;
      }
      const step = 345;
      stepRemainingRef.current += direction === "next" ? step : -step;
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

      if (Math.abs(stepRemainingRef.current) > 0.5) {
        const delta = stepRemainingRef.current * Math.min(1, dt * 10);
        stepRemainingRef.current -= delta;
        applyTransform(offsetRef.current + delta);
      } else {
        stepRemainingRef.current = 0;
        if (!isPaused && !activeStory && !dragStateRef.current.isDragging) {
          applyTransform(offsetRef.current + speedPxPerSec * dt);
        }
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

      {/* Touch-Scroll & Auto-Sliding Ranker Stories & Selections */}
      <div
        className="mt-8"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
            Ranker Stories &amp; Selections
          </span>
        </div>

        <div
          className="overflow-hidden py-2 select-none touch-pan-y"
          onPointerDown={(e) => {
            stepRemainingRef.current = 0;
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
          onPointerLeave={() => {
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

                {/* Edge-to-Edge Aspect-Ratio Thumbnail + View Story Pill */}
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[16px] bg-slate-100">
                  <Image
                    src={story.thumbnail}
                    alt={story.title}
                    fill
                    sizes="325px"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                  />

                  <div className="pointer-events-none absolute right-2.5 bottom-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/85 bg-white/90 px-2.5 py-1 text-[10.5px] font-semibold text-[#0F2A56] shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:scale-105">
                      <span>View Story</span>
                      <ArrowUpRight className="h-3 w-3 text-[#0F766E]" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom-Right Slider Controls (Mobile & Desktop) */}
        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => handleSlide("prev")}
            aria-label="Previous stories"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/85 bg-white/70 text-[#0F2A56] shadow-[0_6px_18px_rgba(15,23,42,0.12)] backdrop-blur-md transition-all hover:bg-white/90 hover:shadow-[0_8px_22px_rgba(15,42,86,0.18)] active:scale-95 active:border-[#0F2A56] active:bg-[#0F2A56] active:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleSlide("next")}
            aria-label="Next stories"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/85 bg-white/70 text-[#0F2A56] shadow-[0_6px_18px_rgba(15,23,42,0.12)] backdrop-blur-md transition-all hover:bg-white/90 hover:shadow-[0_8px_22px_rgba(15,42,86,0.18)] active:scale-95 active:border-[#0F2A56] active:bg-[#0F2A56] active:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 2-Column Editorial Light-Glass Modal (Left: Full Media, Right: Ranker Story) */}
      {activeStory &&
        typeof document !== "undefined" &&
        createPortal(
          (() => {
            const media = parseStoryMedia(activeStory.youtubeEmbedUrl);
            const isInstagram = media.kind === "instagram";
            const isLocalVideo = media.kind === "video";
            const isYoutubeShort = media.kind === "youtube" && media.isShort;
            const isPhotoOnly = media.kind === "none";
            const storyParagraphs = (activeStory.description || "")
              .split(/\n{2,}/)
              .map((p) => p.trim())
              .filter(Boolean);

            const hasDescription =
              (activeStory.description || "").trim().length > 100;

            return (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={activeStory.title}
                onClick={() => setActiveStory(null)}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 p-2 backdrop-blur-md sm:p-6"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className={[
                    "relative w-full overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.24)] sm:rounded-[28px]",
                    hasDescription
                      ? "max-w-5xl"
                      : isInstagram || isLocalVideo || isYoutubeShort
                        ? "max-w-[420px]"
                        : isPhotoOnly
                          ? "max-w-lg"
                          : "max-w-3xl",
                  ].join(" ")}
                >
                  {hasDescription ? (
                    <button
                      type="button"
                      onClick={() => setActiveStory(null)}
                      aria-label="Close modal"
                      className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-600 shadow-xs transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 bg-white/90 px-4 py-3 sm:px-5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#0F2A56]/15 bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                          {activeStory.rankLabel}
                        </span>
                        <h3 className="truncate font-heading text-sm font-semibold text-[#0F172A] sm:text-base">
                          {activeStory.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveStory(null)}
                        aria-label="Close modal"
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <div
                    className={
                      hasDescription
                        ? "grid max-h-[90vh] grid-cols-1 overflow-y-auto md:grid-cols-12 md:overflow-hidden"
                        : "flex flex-col"
                    }
                  >
                    {/* Left Column (or Full Media when no description): Uncut Photo or Clean Video */}
                    <div
                      className={[
                        "flex w-full items-center justify-center bg-[#F8FAFC] p-2 sm:p-5",
                        hasDescription
                          ? "md:col-span-5 md:border-r md:border-slate-200/70"
                          : "",
                      ].join(" ")}
                    >
                      {isPhotoOnly ? (
                        <div className="relative h-[320px] w-full sm:h-[440px] md:h-[500px]">
                          <Image
                            src={activeStory.thumbnail}
                            alt={activeStory.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 440px"
                            unoptimized
                            className="object-contain"
                          />
                        </div>
                      ) : isLocalVideo ? (
                        <div className="h-[440px] max-h-[78vh] w-full overflow-hidden rounded-2xl bg-black shadow-xs sm:h-[495px]">
                          <video
                            src={media.embedUrl}
                            poster={activeStory.thumbnail}
                            controls
                            autoPlay
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : isInstagram ? (
                        <div className="relative h-[470px] max-h-[78vh] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs sm:h-[500px]">
                          <iframe
                            src={media.embedUrl}
                            title={activeStory.title}
                            width="100%"
                            height="100%"
                            scrolling="no"
                            onLoad={() => setIframeLoaded(true)}
                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                            allowFullScreen
                            className="absolute inset-0 h-full w-full border-0"
                          />
                          <div
                            className={[
                              "pointer-events-none absolute inset-0 z-10 overflow-hidden bg-slate-100 transition-opacity duration-300",
                              iframeLoaded ? "opacity-0" : "opacity-100",
                            ].join(" ")}
                          >
                            <Image
                              src={activeStory.thumbnail}
                              alt={activeStory.title}
                              fill
                              sizes="420px"
                              className="object-cover object-top"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20">
                              <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            </div>
                          </div>
                        </div>
                      ) : isYoutubeShort ? (
                        <div className="relative aspect-[9/16] h-[68vh] max-h-[580px] w-full max-w-[340px] overflow-hidden rounded-2xl bg-black shadow-xs">
                          <iframe
                            src={media.embedUrl}
                            title={activeStory.title}
                            width="100%"
                            height="100%"
                            onLoad={() => setIframeLoaded(true)}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="absolute inset-0 h-full w-full border-0"
                          />
                          <div
                            className={[
                              "pointer-events-none absolute inset-0 z-10 overflow-hidden bg-black transition-opacity duration-300",
                              iframeLoaded ? "opacity-0" : "opacity-100",
                            ].join(" ")}
                          >
                            <Image
                              src={activeStory.thumbnail}
                              alt={activeStory.title}
                              fill
                              sizes="340px"
                              className="object-cover object-top"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/25">
                              <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-xs">
                          <iframe
                            src={media.embedUrl}
                            title={activeStory.title}
                            width="100%"
                            height="100%"
                            onLoad={() => setIframeLoaded(true)}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="absolute inset-0 h-full w-full border-0"
                          />
                          <div
                            className={[
                              "pointer-events-none absolute inset-0 z-10 overflow-hidden bg-black transition-opacity duration-300",
                              iframeLoaded ? "opacity-0" : "opacity-100",
                            ].join(" ")}
                          >
                            <Image
                              src={activeStory.thumbnail}
                              alt={activeStory.title}
                              fill
                              sizes="768px"
                              className="object-cover object-top"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/25">
                              <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Column: Only shown when ranker description exists */}
                    {hasDescription && (
                      <div className="flex flex-col justify-between bg-white p-6 sm:p-8 md:col-span-7">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2A56] px-3 py-1 font-mono text-[10.5px] font-bold tracking-wider text-white uppercase shadow-2xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            {activeStory.rankLabel}
                          </span>

                          <h3 className="mt-3.5 font-heading text-2xl font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-[28px]">
                            {activeStory.title}
                          </h3>
                          <p className="mt-1 font-mono text-[11px] font-semibold tracking-wider text-[#0F766E] uppercase">
                            {activeStory.subtitle}
                          </p>

                          <div className="mt-5 space-y-3.5 border-t border-slate-200/80 pt-5 text-[14px] leading-[1.7] text-[#1E293B]">
                            {storyParagraphs.map((para, i) => (
                              <p key={i}>{para}</p>
                            ))}
                          </div>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4 font-mono text-[10.5px] font-semibold tracking-wider text-[#0F2A56]/75 uppercase">
                          <span>THE POLSCIENCE · Ranker Story</span>
                          <span>Shashank Tyagi</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })(),
          document.body,
        )}
    </section>
  );
}
