"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";
import type { FolderCardItem } from "@/lib/home/homeData";

type ResourceTab = "psir" | "ugc" | "gs2";

interface LearningResourcesSectionProps {
  isAuthenticated?: boolean;
  eyebrow: string;
  heading: string;
  description: string;
  psirPapers: FolderCardItem[];
  psirKits: FolderCardItem[];
  ugcResources: FolderCardItem[];
  gs2Resources: FolderCardItem[];
}

export function LearningResourcesSection({
  isAuthenticated = false,
  eyebrow,
  heading,
  description,
  psirPapers,
  psirKits,
  ugcResources,
  gs2Resources,
}: LearningResourcesSectionProps) {
  const [activeTab, setActiveTab] = useState<ResourceTab>("psir");
  const kitsContainerRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const isTabSwitchRef = useRef(false);

  const selectTab = (tab: ResourceTab) => {
    isTabSwitchRef.current = true;
    setActiveTab(tab);
  };

  const handleProtectedClick = (e: React.MouseEvent, href: string) => {
    if (isAuthenticated) return;
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("polscience:open-auth", { detail: { next: href } }),
    );
  };

  useLayoutEffect(() => {
    const container = cardsContainerRef.current;
    if (!container) return;
    const cards = container.querySelectorAll("[data-lr-card]");
    if (!cards.length) return;

    const useScroll = !isTabSwitchRef.current;

    const ctx = gsap.context(() => {
      if (useScroll && activeTab === "psir") {
        const paperGrid = container.querySelector<HTMLElement>("[data-lr-paper-grid]");
        const kitsGrid = kitsContainerRef.current;

        if (paperGrid) {
          const paperCards = paperGrid.querySelectorAll("[data-lr-card]");
          if (paperCards.length) {
            gsap.fromTo(
              paperCards,
              { y: 26, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.07,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: paperGrid,
                  start: "top 85%",
                  once: true,
                },
              },
            );
          }
        }

        if (kitsGrid) {
          const kitCards = kitsGrid.querySelectorAll("[data-lr-card]");
          if (kitCards.length) {
            gsap.fromTo(
              kitCards,
              { y: 26, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.08,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: kitsGrid,
                  start: "top 85%",
                  once: true,
                },
              },
            );
          }
        }
        return;
      }

      gsap.fromTo(
        cards,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform,opacity",
          ...(useScroll
            ? {
                scrollTrigger: {
                  trigger: container,
                  start: "top 85%",
                  once: true,
                },
              }
            : {}),
        },
      );
    }, container);

    return () => ctx.revert();
  }, [activeTab]);

  useEffect(() => {
    const handleSelectTab = (event: Event) => {
      const customEvent = event as CustomEvent<ResourceTab>;
      if (
        customEvent.detail === "psir" ||
        customEvent.detail === "ugc" ||
        customEvent.detail === "gs2"
      ) {
        selectTab(customEvent.detail);
      }
    };
    window.addEventListener("polscience:select-tab", handleSelectTab);
    return () =>
      window.removeEventListener("polscience:select-tab", handleSelectTab);
  }, []);

  useLayoutEffect(() => {
    const container = cardsContainerRef.current;
    if (!container) return;
    const cards = container.querySelectorAll("[data-lr-card]");
    if (!cards.length) return;

    const useScroll = !isTabSwitchRef.current;

    const ctx = gsap.context(() => {
      if (useScroll && activeTab === "psir") {
        const paperGrid = container.querySelector<HTMLElement>("[data-lr-paper-grid]");
        const kitsGrid = kitsContainerRef.current;

        if (paperGrid) {
          const paperCards = paperGrid.querySelectorAll("[data-lr-card]");
          if (paperCards.length) {
            gsap.fromTo(
              paperCards,
              { y: 26, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.07,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: paperGrid,
                  start: "top 85%",
                  once: true,
                },
              },
            );
          }
        }

        if (kitsGrid) {
          const kitCards = kitsGrid.querySelectorAll("[data-lr-card]");
          if (kitCards.length) {
            gsap.fromTo(
              kitCards,
              { y: 26, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.08,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: kitsGrid,
                  start: "top 85%",
                  once: true,
                },
              },
            );
          }
        }
        return;
      }

      gsap.fromTo(
        cards,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform,opacity",
          ...(useScroll
            ? {
                scrollTrigger: {
                  trigger: container,
                  start: "top 85%",
                  once: true,
                },
              }
            : {}),
        },
      );
    }, container);

    return () => ctx.revert();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "psir") return;
    const container = kitsContainerRef.current;
    if (!container) return;

    const books = container.querySelectorAll("[data-kit-book]");
    if (!books.length) return;

    const tweens = Array.from(books).map((book, idx) =>
      gsap.to(book, {
        y: -8,
        duration: 1.6,
        delay: idx * 0.22,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      }),
    );

    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, [activeTab]);

  return (
    <section
      id="author-courses"
      data-gsap="reveal"
      className="mx-auto max-w-7xl border-t border-slate-200/80 px-4 pt-16 pb-20 sm:px-6 md:pt-20 md:pb-24 lg:px-8"
    >
      {/* Header: Heading on Left · Section Paragraph on Right */}
      <div
        data-gsap="blur-reveal"
        className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-8 lg:flex-row lg:items-end"
      >
        <div className="max-w-2xl">
          <SectionEyebrow>{eyebrow}</SectionEyebrow>
          <SectionHeading size="xl" className="mt-2.5">
            {heading}
          </SectionHeading>
        </div>

        <Paragraph size="md" className="max-w-sm lg:text-right">
          {description}
        </Paragraph>
      </div>

      {/* Centered Neumorphic-Glass Segmented Tab Switcher */}
      <div className="mt-8 flex justify-center">
        <div
          role="tablist"
          aria-label="Learning resource tracks"
          className="no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-[#EEF2F7]/90 p-1 shadow-[inset_3px_3px_8px_#d8e0ea,inset_-3px_-3px_8px_#ffffff] backdrop-blur-md sm:gap-1.5 sm:p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "psir"}
            onClick={() => selectTab("psir")}
            className={[
              "shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-all sm:px-5 sm:py-2 sm:text-xs",
              activeTab === "psir"
                ? "bg-white text-[#0F2A56] shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
                : "text-slate-600 hover:text-[#0F2A56]",
            ].join(" ")}
          >
            PSIR Optional
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ugc"}
            onClick={() => selectTab("ugc")}
            className={[
              "shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-all sm:px-5 sm:py-2 sm:text-xs",
              activeTab === "ugc"
                ? "bg-white text-[#0F2A56] shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
                : "text-slate-600 hover:text-[#0F2A56]",
            ].join(" ")}
          >
            UGC NET / JRF
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "gs2"}
            onClick={() => selectTab("gs2")}
            className={[
              "shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-all sm:px-5 sm:py-2 sm:text-xs",
              activeTab === "gs2"
                ? "bg-white text-[#0F2A56] shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
                : "text-slate-600 hover:text-[#0F2A56]",
            ].join(" ")}
          >
            GS Paper 2 · Indian Polity
          </button>
        </div>
      </div>

      <div ref={cardsContainerRef}>
        {/* TAB 1: PSIR Optional */}
        {activeTab === "psir" && (
        <div className="mt-10 space-y-12">
          <div
            data-lr-paper-grid
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {psirPapers.map((item) => (
              <FolderNotchCard
                key={item.index}
                item={item}
                onProtectedClick={handleProtectedClick}
              />
            ))}
          </div>

          {/* Essential PSIR Kits & Compilations (Center-Curve Folder Card UI) */}
          <div className="pt-2">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#0F2A56] uppercase">
                Essential PSIR Kits &amp; Compilations
              </span>
              <span className="font-mono text-[11px] font-medium text-slate-500">
                4 FREE PDF KITS
              </span>
            </div>

            <div
              ref={kitsContainerRef}
              className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 "
            >
              {psirKits.map((kit) => (
                <Link
                  key={kit.index}
                  data-lr-card
                  href={kit.actions[0]?.href ?? "/resources?track=psir&subtab=notes"}
                  onClick={(e) =>
                    handleProtectedClick(
                      e,
                      kit.actions[0]?.href ??
                        "/resources?track=psir&subtab=notes",
                    )
                  }
                  className="group/btn relative flex flex-col justify-end pt-20 transition-transform duration-300 hover:-translate-y-1 md:mt-8  mt-0"
                >
                  {/* Book Cover Lifted Upward + Continuous GSAP Bounce (No Upper White Box) */}
                  <div
                    data-kit-book
                    className="pointer-events-none absolute -top-5 left-1/2 z-0 h-32 w-24 -translate-x-1/2 overflow-hidden rounded-xl border border-white/85 bg-white/80 shadow-[0_14px_28px_rgba(15,23,42,0.18)]"
                  >
                    <Image
                      src={kit.cover}
                      alt={kit.title}
                      fill
                      sizes="110px"
                      className="object-cover object-top"
                    />
                  </div>

                  {/* Front Folder Pocket with Smooth Center Curve */}
                  <div className="relative z-10 rounded-b-[26px] border border-t-0 border-white/80 bg-white/60 px-4 pt-3 pb-4 text-center shadow-[0_14px_34px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 320 32"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -top-[31px] left-0 h-[32px] w-full drop-shadow-[0_-4px_8px_rgba(15,23,42,0.06)]"
                    >
                      <path
                        d="M 0 12 Q 0 0 14 0 L 82 0 Q 106 0 120 14 Q 160 32 200 14 Q 214 0 238 0 L 306 0 Q 320 0 320 12 L 320 32 L 0 32 Z"
                        fill="rgba(255,255,255,0.6)"
                      />
                    </svg>

                    <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-[#0F2A56]/80 uppercase">
                      {kit.index} · {kit.unitLabel}
                    </p>
                    <h3 className="mt-1 font-heading text-[15px] leading-snug font-semibold text-[#0F172A]">
                      {kit.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-slate-600">
                      {kit.subtitle}
                    </p>

                    <div className="mt-3.5 flex justify-center border-t border-slate-200/60 pt-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2A56]/25 bg-white/55 p-1 pl-3 text-[11px] font-semibold text-[#0F2A56] backdrop-blur-md transition-colors group-hover/btn:border-[#0F2A56] group-hover/btn:bg-white">
                        <span>{kit.actions[0]?.label ?? "Open"}</span>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                          <AgencyArrow />
                        </span>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: UGC NET / JRF */}
      {activeTab === "ugc" && (
        <div className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
          {ugcResources.map((item) => (
            <FolderNotchCard
              key={item.index}
              item={item}
              onProtectedClick={handleProtectedClick}
            />
          ))}
        </div>
      )}

      {/* TAB 3: GS Paper 2 · Indian Polity (Wider Landscape Card) */}
      {activeTab === "gs2" && (
        <div className="mx-auto mt-10 max-w-xl">
          {gs2Resources.map((item) => (
            <FolderNotchCard
              key={item.index}
              item={item}
              onProtectedClick={handleProtectedClick}
            />
          ))}
        </div>
      )}
      </div>
    </section>
  );
}

function AgencyArrow() {
  return (
    <span className="relative block h-3 w-3 overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className="absolute inset-0 h-3 w-3 transition-transform duration-300 ease-out group-hover/btn:translate-x-full group-hover/btn:-translate-y-full"
      >
        <path
          d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className="absolute inset-0 h-3 w-3 -translate-x-full translate-y-full transition-transform duration-300 ease-out group-hover/btn:translate-x-0 group-hover/btn:translate-y-0"
      >
        <path
          d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Progressive Bottom-Blur Card UI matching the uploaded reference:
 * Full-bleed rounded cover image + smooth masked backdrop blur on the bottom + crisp white title & pill actions.
 */
function FolderNotchCard({
  item,
  onProtectedClick,
}: {
  item: FolderCardItem;
  onProtectedClick?: (e: React.MouseEvent, href: string) => void;
}) {
  const isPlaylist = item.unitLabel === "Playlist";

  return (
    <article
      data-lr-card
      className={[
        "group relative overflow-hidden rounded-[28px] border border-white/60 bg-slate-900 shadow-[0_18px_42px_rgba(15,23,42,0.12)] transition-[box-shadow] duration-300 hover:shadow-[0_26px_56px_rgba(15,23,42,0.18)]",
        isPlaylist ? "aspect-[16/10]" : "aspect-[3/4.1]",
      ].join(" ")}
    >
      {/* Full-Bleed Cover Image */}
      <Image
        src={item.cover}
        alt={`${item.title} — ${item.subtitle}`}
        fill
        sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 310px"
        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
      />

      {/* Top Subtle Unit Pill */}
      <span className="absolute top-3.5 left-3.5 z-10 rounded-full border border-white/75 bg-white/85 px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase shadow-xs backdrop-blur-md">
        {item.unitLabel}
      </span>

      {/* Feathered Progressive Blur Overlay on Bottom (Kept compact so author face stays crisp) */}
      <div
        aria-hidden="true"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, black 55%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 55%)",
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-slate-950/55 backdrop-blur-xl"
      />

      {/* Bottom Content Over Progressive Blur */}
      <div className="relative z-10 flex h-full flex-col justify-end p-5 text-center">
        <h3 className="font-heading text-lg leading-snug font-semibold tracking-[-0.015em] text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
          {item.title}
        </h3>
        <p className="mt-1 text-xs font-medium text-white/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
          {item.subtitle}
        </p>

        {/* Single-Row Pill Buttons (No White Outer Shadow) + Sliding Agency Arrow */}
        <div className="mt-4 flex flex-nowrap items-center justify-center gap-1.5">
          {item.actions.map((action) =>
            action.external ? (
              <a
                key={action.label}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn inline-flex shrink-0 items-center gap-2 rounded-full border border-white/80 bg-[#EEF2F7]/95 p-1 pl-3.5 text-xs font-semibold whitespace-nowrap text-[#0F2A56] shadow-[0_6px_16px_rgba(15,23,42,0.28)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
              >
                <span>{action.label}</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                  <AgencyArrow />
                </span>
              </a>
            ) : (
              <Link
                key={action.label}
                href={action.href}
                onClick={(e) => onProtectedClick?.(e, action.href)}
                className="group/btn inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/80 bg-[#EEF2F7]/95 p-1 pl-2.5 text-[10.5px] font-semibold whitespace-nowrap text-[#0F2A56] shadow-[0_6px_16px_rgba(15,23,42,0.28)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
              >
                <span>{action.label}</span>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                  <AgencyArrow />
                </span>
              </Link>
            ),
          )}
        </div>
      </div>
    </article>
  );
}
