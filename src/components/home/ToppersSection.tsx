"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { createInfiniteMarquee, gsap } from "@/lib/gsap";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";
import type { RankerItem, StoryItem } from "@/lib/home/homeData";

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
  const storyViewportRef = useRef<HTMLDivElement>(null);
  const storyTrackRef = useRef<HTMLDivElement>(null);
  const [slideOffset, setSlideOffset] = useState(0);
  const [maxOffset, setMaxOffset] = useState(0);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);

  useEffect(() => {
    const track = marqueeTrackRef.current;
    if (!track) return;
    return createInfiniteMarquee(track, 30);
  }, []);

  useEffect(() => {
    const updateBounds = () => {
      const viewport = storyViewportRef.current;
      const track = storyTrackRef.current;
      if (!viewport || !track) return;
      const max = Math.max(0, track.scrollWidth - viewport.clientWidth);
      setMaxOffset(max);
      setSlideOffset((prev) => {
        const clamped = Math.min(prev, max);
        gsap.set(track, { x: -clamped });
        return clamped;
      });
    };

    updateBounds();
    window.addEventListener("resize", updateBounds);
    return () => window.removeEventListener("resize", updateBounds);
  }, []);

  const handleSlide = (direction: "prev" | "next") => {
    const track = storyTrackRef.current;
    if (!track) return;
    const step = 345;
    const nextOffset =
      direction === "next"
        ? Math.min(slideOffset + step, maxOffset)
        : Math.max(slideOffset - step, 0);

    setSlideOffset(nextOffset);
    gsap.to(track, {
      x: -nextOffset,
      duration: 0.55,
      ease: "power3.out",
    });
  };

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
      className="mx-auto max-w-6xl px-6 pt-12 pb-16 md:pt-14 md:pb-20"
    >
      {/* Sheet Handle */}
      <div className="mx-auto mb-10 h-1 w-12 rounded-full bg-slate-200" />

      {/* Section Heading (No Italics) */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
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
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-slate-200/70 bg-[#EEF2F7] py-4 shadow-[inset_4px_4px_10px_#d8e0ea,inset_-4px_-4px_10px_#ffffff]">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#EEF2F7] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#EEF2F7] to-transparent" />

        <div ref={marqueeTrackRef} className="flex w-max items-center gap-4 px-4">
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

      {/* GSAP-Managed Video Story Slider */}
      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
            Selected Video Stories
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSlide("prev")}
              disabled={slideOffset <= 0}
              aria-label="Previous stories"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F2A56] shadow-2xs transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleSlide("next")}
              disabled={slideOffset >= maxOffset}
              aria-label="Next stories"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F2A56] shadow-2xs transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={storyViewportRef} className="overflow-hidden py-2">
          <div ref={storyTrackRef} data-gsap="stagger" className="flex w-max gap-5">
            {stories.map((story) => (
              <article
                key={story.id}
                data-story-card
                data-gsap-item
                onClick={() => setActiveStory(story)}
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
      </div>

      {/* YouTube Story Popup Modal */}
      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
          onClick={() => setActiveStory(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200/20 bg-[#0F172A] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-white">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-teal-300 uppercase">
                  {activeStory.rankLabel}
                </p>
                <h3 className="font-heading text-base font-semibold">
                  {activeStory.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close video"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={activeStory.youtubeEmbedUrl}
                title={activeStory.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
