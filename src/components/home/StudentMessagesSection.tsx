"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { Paragraph, SectionEyebrow, SectionHeading } from "@/components/ui/Typography";
import type { StudentMessageItem } from "@/lib/home/homeData";

interface StudentMessagesSectionProps {
  heading: string;
  messages: StudentMessageItem[];
  messageImages: string[];
}

const TAPE_STYLES = [
  "bg-gradient-to-b from-rose-400/65 via-rose-400/55 to-rose-500/65 rotate-[8deg]",
  "bg-gradient-to-b from-emerald-400/65 via-emerald-400/55 to-emerald-500/65 -rotate-[6deg]",
  "bg-gradient-to-b from-amber-300/70 via-amber-300/60 to-amber-400/70 rotate-[4deg]",
  "bg-gradient-to-b from-teal-400/65 via-teal-400/55 to-teal-500/65 -rotate-[8deg]",
];

const CARD_TILTS = [
  "-rotate-2 lg:translate-y-1",
  "rotate-2 lg:-translate-y-1",
  "-rotate-1 lg:translate-y-2",
  "rotate-2 lg:-translate-y-0.5",
];

const INITIAL_VISIBLE_COUNT = 8;

export function StudentMessagesSection({
  heading,
  messageImages,
}: StudentMessagesSectionProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });
  const [pathData, setPathData] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleImages = showAll
    ? messageImages
    : messageImages.slice(0, INITIAL_VISIBLE_COUNT);

  useEffect(() => {
    const computePath = () => {
      const board = boardRef.current;
      if (!board) return;

      const boardRect = board.getBoundingClientRect();
      const points = cardRefs.current
        .slice(0, visibleImages.length)
        .filter((el): el is HTMLButtonElement => el !== null)
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            x: rect.left - boardRect.left + rect.width / 2,
            y: rect.top - boardRect.top + rect.height / 2,
          };
        });

      if (points.length < 2) {
        setPathData("");
        return;
      }

      let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 0; i < points.length - 1; i++) {
        const curr = points[i];
        const next = points[i + 1];
        const midX = (curr.x + next.x) / 2;
        const midY = (curr.y + next.y) / 2;
        const sameRow = Math.abs(curr.y - next.y) < 80;
        const ctrlX = sameRow ? midX : midX + (i % 2 === 0 ? 36 : -36);
        const ctrlY = sameRow ? midY - 28 : midY;
        d += ` Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
      }

      setSvgSize({
        width: board.clientWidth,
        height: board.clientHeight,
      });
      setPathData(d);
    };

    const rafId = window.requestAnimationFrame(computePath);
    const observer = new ResizeObserver(computePath);
    if (boardRef.current) observer.observe(boardRef.current);
    window.addEventListener("resize", computePath);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", computePath);
    };
  }, [visibleImages.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % messageImages.length,
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + messageImages.length) % messageImages.length,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, messageImages.length]);

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = board.querySelectorAll<HTMLElement>("[data-msg-card]");
      const tapes = board.querySelectorAll<HTMLElement>("[data-msg-tape]");
      if (cards.length === 0) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: board,
          start: "top 88%",
          once: true,
        },
      });

      tl.fromTo(
        cards,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform",
        },
      );

      if (tapes.length > 0) {
        tl.fromTo(
          tapes,
          { y: -10, scaleY: 0.65, opacity: 0, transformOrigin: "top center" },
          {
            y: 0,
            scaleY: 1,
            opacity: 1,
            duration: 0.42,
            stagger: 0.06,
            ease: "power2.out",
            force3D: true,
            clearProps: "transform",
          },
          "-=0.35",
        );
      }
    }, board);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="student-messages"
      data-gsap="reveal"
      className="mx-auto max-w-7xl border-t border-slate-200/80 px-4 pt-12 pb-20 sm:px-6 md:pt-14 lg:px-8"
    >
      {/* Section Header Matching Home Page Editorial Layout */}
      <div
        data-gsap="blur-reveal"
        className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
      >
        <div>
          <div className="inline-flex items-center gap-2">
            <span className="bg-brand-teal h-2 w-2 rounded-full" />
            <SectionEyebrow tone="teal">Aspirant Feedback</SectionEyebrow>
          </div>
          <SectionHeading size="xl" className="mt-2.5">
            {heading}
          </SectionHeading>
        </div>
        <Paragraph size="sm" className="max-w-sm">
          Heartfelt feedback and reflections from aspirants guided across
          India. Click any message to read in full.
        </Paragraph>
      </div>

      {/* Taped Uncut Polaroid-Style Authentic Message Cards with Dotted Connector */}
      <div ref={boardRef} className="relative pt-3">
        {pathData && svgSize.width > 0 && (
          <svg
            aria-hidden="true"
            width={svgSize.width}
            height={svgSize.height}
            viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          >
            <path
              d={pathData}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.75"
              strokeDasharray="4 6"
              strokeOpacity="0.7"
            />
          </svg>
        )}

        <div className="relative z-10 grid grid-cols-1 items-center gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {visibleImages.map((src, idx) => {
            const tapeClass = TAPE_STYLES[idx % TAPE_STYLES.length];
            const tiltClass = CARD_TILTS[idx % CARD_TILTS.length];

            return (
              <button
                key={src}
                type="button"
                data-msg-card
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => setActiveIndex(idx)}
                aria-label={`View student message ${idx + 1}`}
                className={[
                  "group relative mx-auto w-full max-w-[285px] cursor-pointer text-left transition-all duration-300 hover:z-20 hover:-translate-y-1.5 hover:rotate-0 active:scale-[0.97]",
                  tiltClass,
                ].join(" ")}
              >
                {/* Pure CSS Vibrant Masking Tape with Top-Only Zig-Zag */}
                <span
                  aria-hidden="true"
                  data-msg-tape
                  className="pointer-events-none absolute -top-7 left-1/2 z-20 block h-11 w-6 -translate-x-1/2 will-change-transform sm:h-12 sm:w-7"
                >
                  <span
                    style={{
                      clipPath:
                        "polygon(0% 4%, 34% 1%, 52% 6%, 74% 1%, 100% 4%, 95% 50%, 100% 100%, 0% 100%, 5% 50%)",
                    }}
                    className={[
                      "block h-full w-full shadow-[0_3px_8px_rgba(15,23,42,0.12)] backdrop-blur-[1.5px] transition-transform duration-300 group-hover:scale-y-95 group-active:scale-90",
                      tapeClass,
                    ].join(" ")}
                  />
                </span>

                {/* White Card Frame (Uncut Natural Aspect Ratio) */}
                <div className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white p-2.5 shadow-[0_14px_34px_rgba(15,23,42,0.08)] transition-shadow duration-300 group-hover:shadow-[0_22px_48px_rgba(15,23,42,0.14)] sm:p-3">
                  <div className="relative w-full overflow-hidden rounded-[14px] bg-[#F8FAFC]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Authentic student message ${idx + 1}`}
                      loading="lazy"
                      className="block h-auto w-full rounded-[14px] transition-transform duration-500 group-hover:scale-[1.015]"
                    />
                    <span className="pointer-events-none absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/85 bg-white/95 text-[#0F2A56] shadow-xs backdrop-blur-md transition-transform duration-200 group-hover:scale-105">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Show All / Show Less Toggle */}
      {messageImages.length > INITIAL_VISIBLE_COUNT && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-6 py-2.5 text-xs font-semibold tracking-wide text-[#0F2A56] shadow-[0_8px_22px_rgba(15,23,42,0.07)] backdrop-blur-md transition-all hover:border-[#0F2A56]/30 hover:bg-white hover:shadow-[0_12px_28px_rgba(15,42,86,0.12)] active:scale-95"
          >
            {showAll
              ? "Show Fewer Messages"
              : `View All ${messageImages.length} Messages`}
          </button>
        </div>
      )}

      {/* Fullscreen Lightbox Modal to Read Authentic Screenshot Clearly */}
      {activeIndex !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Student message ${activeIndex + 1}`}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-md sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-lg flex-col overflow-hidden rounded-[24px] border border-slate-200/85 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.28)]"
            >
              <div className="flex items-center justify-between border-b border-slate-200/75 px-4 py-3 sm:px-5">
                <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-[#0F2A56] uppercase">
                  Student Message {activeIndex + 1} / {messageImages.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close message preview"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative h-[70vh] max-h-[640px] w-full bg-[#F8FAFC] p-3">
                <Image
                  src={messageImages[activeIndex]}
                  alt={`Authentic student message ${activeIndex + 1}`}
                  fill
                  sizes="(max-width: 640px) 100vw, 512px"
                  unoptimized
                  className="object-contain p-2"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-200/75 px-4 py-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (activeIndex - 1 + messageImages.length) %
                        messageImages.length,
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F2A56] transition-colors hover:bg-slate-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex + 1) % messageImages.length)
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F2A56] transition-colors hover:bg-slate-50"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
