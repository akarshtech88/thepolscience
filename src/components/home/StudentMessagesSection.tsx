"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { SectionEyebrow } from "@/components/ui/Typography";
import type { StudentMessageItem } from "@/lib/home/homeData";

interface StudentMessagesSectionProps {
  heading: string;
  messages: StudentMessageItem[];
}

export function StudentMessagesSection({
  heading,
  messages: studentMessages,
}: StudentMessagesSectionProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });
  const [pathData, setPathData] = useState("");

  useEffect(() => {
    const computePath = () => {
      const board = boardRef.current;
      if (!board) return;

      const boardRect = board.getBoundingClientRect();
      const points = cardRefs.current
        .filter((el): el is HTMLElement => el !== null)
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

    computePath();
    const observer = new ResizeObserver(computePath);
    if (boardRef.current) observer.observe(boardRef.current);
    window.addEventListener("resize", computePath);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", computePath);
    };
  }, []);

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
      const pins = board.querySelectorAll<HTMLElement>("[data-msg-pin]");
      if (cards.length === 0) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: board,
          start: "top 82%",
          once: true,
        },
      });

      tl.fromTo(
        cards,
        { y: 44, scale: 0.94, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        },
      );

      if (pins.length > 0) {
        tl.fromTo(
          pins,
          { y: -36, scale: 1.45, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.07,
            ease: "back.out(2.2)",
            clearProps: "transform",
          },
          "-=0.25",
        );
      }
    }, board);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="student-messages"
      data-gsap="reveal"
      className="mx-auto max-w-7xl border-t border-slate-200/80 px-4 pt-16 pb-24 sm:px-6 lg:px-8"
    >
      {/* Centered Header Flanked by Hairline Rules */}
      <div
        data-gsap="blur-reveal"
        className="mx-auto mb-14 flex max-w-3xl items-center gap-4"
      >
        <span className="h-px flex-1 bg-slate-300/80" />
        <SectionEyebrow size="md" className="text-center sm:text-sm">
          {heading}
        </SectionEyebrow>
        <span className="h-px flex-1 bg-slate-300/80" />
      </div>

      {/* Responsive 3-Message Row Pin-Board with Dynamic Connected Dotted Line */}
      <div ref={boardRef} className="relative">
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

        <div className="relative z-10 grid grid-cols-1 items-start gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {studentMessages.map((item, idx) => {
            const middleColOffset = idx % 3 === 1 ? "lg:mt-8" : "lg:mt-0";
            return (
              <article
                key={item.id}
                data-msg-card
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={[
                  "group relative mx-auto w-full max-w-sm rounded-[22px] border border-white/80 bg-white/55 p-2.5 shadow-[0_16px_36px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:z-20 hover:-translate-y-1 hover:rotate-0 hover:bg-white/75 hover:shadow-[0_24px_48px_rgba(15,23,42,0.13)]",
                  item.tilt,
                  middleColOffset,
                ].join(" ")}
              >
                {/* Push-Pin Pointer Image at Top Center */}
                <div
                  aria-hidden="true"
                  data-msg-pin
                  className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_6px_10px_rgba(15,23,42,0.28)]"
                >
                  <Image
                    src="/images/pointer.webp"
                    alt=""
                    width={96}
                    height={96}
                    className="h-24 w-24 object-contain"
                  />
                </div>

                {/* Inner Pastel Glass Note Box */}
                <div
                  className={[
                    "rounded-2xl border border-white/60 p-5 pt-6 backdrop-blur-sm",
                    item.innerSurface,
                  ].join(" ")}
                >
                  <span
                    className={[
                      "inline-block font-mono text-[11px] font-bold tracking-[0.08em] uppercase",
                      item.badgeColor,
                    ].join(" ")}
                  >
                    {item.badge}
                  </span>

                  <h3 className="mt-1.5 font-heading text-base font-semibold tracking-[-0.015em] text-[#0F172A]">
                    Student message
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                    {item.quote}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
