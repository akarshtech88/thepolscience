"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Calendar, ExternalLink, Loader2, Search, X } from "lucide-react";
import type { CurrentAffairCardItem } from "@/lib/server/publicCache";

interface CurrentTrackerClientProps {
  items: CurrentAffairCardItem[];
}

type TrackerTab = "psir" | "gs";
type DateFilter = "all" | "today" | "week";

function toKolkataDateStr(dateInput: string | Date): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function formatDisplayDate(dateInput: string): string {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function getSourceLabel(url: string): string {
  if (url.includes("indianexpress.com/article/explained")) {
    return "Indian Express · Explained";
  }
  if (url.includes("indianexpress.com")) return "Indian Express · Editorial";
  if (url.includes("thehindu.com")) return "The Hindu · Editorial";
  if (url.includes("pib.gov.in")) return "PIB";
  return "Source";
}

export function CurrentTrackerClient({ items }: CurrentTrackerClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TrackerTab>("psir");
  const [dateFilter, setDateFilter] = useState<DateFilter>("today");
  const [searchQuery, setSearchQuery] = useState("");
  const [syncingToday, setSyncingToday] = useState(false);
  const [activeItem, setActiveItem] = useState<CurrentAffairCardItem | null>(null);
  const autoSyncTriggeredRef = useRef(false);

  useEffect(() => {
    if (!activeItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveItem(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeItem]);

  const todayKolkata = useMemo(() => toKolkataDateStr(new Date()), []);
  const weekAgoMs = useMemo(() => Date.now() - 7 * 24 * 60 * 60 * 1000, []);

  const hasTodayItems = useMemo(
    () => items.some((i) => toKolkataDateStr(i.publishedDate) === todayKolkata),
    [items, todayKolkata],
  );

  // If today has no briefs yet (e.g., before cron or on localhost), sync once in the background
  useEffect(() => {
    if (hasTodayItems || autoSyncTriggeredRef.current) return;
    autoSyncTriggeredRef.current = true;
    setSyncingToday(true);

    fetch("/api/current-tracker/sync", { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.created > 0) {
          router.refresh();
        }
      })
      .catch(() => {})
      .finally(() => {
        setSyncingToday(false);
      });
  }, [hasTodayItems, router]);

  const dateAndSearchItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (dateFilter === "today") {
        if (toKolkataDateStr(item.publishedDate) !== todayKolkata) return false;
      } else if (dateFilter === "week") {
        const ms = new Date(item.publishedDate).getTime();
        if (Number.isNaN(ms) || ms < weekAgoMs) return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.syllabusTag,
          item.coreDebate,
          item.expectedQuestion,
          ...item.summaryBullets,
          ...item.thinkers,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [items, dateFilter, searchQuery, todayKolkata, weekAgoMs]);

  const psirCount = useMemo(
    () =>
      dateAndSearchItems.filter(
        (i) => i.trackerType === "psir" || i.trackerType === "both",
      ).length,
    [dateAndSearchItems],
  );
  const gsCount = useMemo(
    () =>
      dateAndSearchItems.filter(
        (i) => i.trackerType === "gs" || i.trackerType === "both",
      ).length,
    [dateAndSearchItems],
  );

  const filteredItems = useMemo(
    () =>
      dateAndSearchItems.filter((item) =>
        activeTab === "psir"
          ? item.trackerType === "psir" || item.trackerType === "both"
          : item.trackerType === "gs" || item.trackerType === "both",
      ),
    [dateAndSearchItems, activeTab],
  );

  return (
    <main className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 md:pt-32">
      {/* Clean Header */}
      <div data-gsap="blur-reveal" className="border-b border-slate-200/80 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-[#0F2A56] uppercase shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          Daily The Hindu, Indian Express &amp; PIB Digest
        </div>
        <h1 className="mt-3 font-heading text-3xl font-normal tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
          Current Tracker
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Exam-ready UPSC CSE &amp; PSIR Optional briefs, thinker linkages, core
          debates, and expected Mains questions updated daily.
        </p>
      </div>

      {/* Controls: Toggle Tabs + Date Filter + Search */}
      <div
        data-gsap="reveal"
        className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        {/* PSIR Tracker | GS Tracker */}
        <div
          role="tablist"
          aria-label="Current Tracker sections"
          className="inline-flex w-fit items-center gap-1 rounded-2xl border border-slate-200/90 bg-[#EEF2F7] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "psir"}
            onClick={() => setActiveTab("psir")}
            className={[
              "cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all",
              activeTab === "psir"
                ? "bg-white text-[#0F2A56] shadow-xs"
                : "text-slate-600 hover:text-[#0F2A56]",
            ].join(" ")}
          >
            PSIR Tracker ({psirCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "gs"}
            onClick={() => setActiveTab("gs")}
            className={[
              "cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all",
              activeTab === "gs"
                ? "bg-white text-[#0F2A56] shadow-xs"
                : "text-slate-600 hover:text-[#0F2A56]",
            ].join(" ")}
          >
            GS Tracker ({gsCount})
          </button>
        </div>

        {/* Date Filter + Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1">
            {(
              [
                { key: "today", label: "Today" },
                { key: "week", label: "This Week" },
                { key: "all", label: "All" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDateFilter(opt.key)}
                className={[
                  "cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors",
                  dateFilter === opt.key
                    ? "bg-[#0F2A56] text-white"
                    : "text-slate-600 hover:text-[#0F2A56]",
                ].join(" ")}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic, thinker..."
              className="h-9 w-full rounded-full border border-slate-200 bg-white pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F2A56] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* News Cards List */}
      <div className="mt-8 space-y-5">
        {filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-2xs">
            {syncingToday ? (
              <div className="flex flex-col items-center gap-2.5">
                <Loader2 className="h-5 w-5 animate-spin text-[#0F2A56]" />
                <p className="font-heading text-lg font-semibold text-[#0F172A]">
                  Fetching today&apos;s latest UPSC briefs...
                </p>
                <p className="text-xs text-slate-500">
                  Checking The Hindu, Indian Express &amp; PIB for today&apos;s
                  edition.
                </p>
              </div>
            ) : (
              <>
                <p className="font-heading text-lg font-semibold text-[#0F172A]">
                  No briefs match your current filter
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Try switching between PSIR Tracker / GS Tracker, clearing your
                  search, or selecting This Week / All dates.
                </p>
              </>
            )}
          </div>
        ) : (
          filteredItems.map((item) => (
            <article
              key={item.id}
              className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] sm:p-7"
            >
              {/* Top Meta: Blue syllabusTag pill + Date */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 font-mono text-[10.5px] font-bold tracking-wide text-[#0F2A56] uppercase">
                  {item.syllabusTag}
                </span>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDisplayDate(item.publishedDate)}
                  </span>
                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#0F2A56] hover:underline"
                    >
                      <span>{getSourceLabel(item.sourceUrl)}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Title */}
              <h2 className="mt-3 font-heading text-xl leading-snug font-semibold tracking-[-0.02em] text-[#0F172A]">
                {item.title}
              </h2>

              {/* 5-Bullet Summary */}
              {item.summaryBullets.length > 0 && (
                <ul className="mt-3.5 space-y-1.5 text-sm leading-relaxed text-slate-700">
                  {item.summaryBullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F2A56]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Thinker Pills */}
              {item.thinkers.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                    Thinkers:
                  </span>
                  {item.thinkers.map((thinker) => (
                    <span
                      key={thinker}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F2A56]"
                    >
                      {thinker}
                    </span>
                  ))}
                </div>
              )}

              {/* Core Debate + Expected Mains Question */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {item.coreDebate && (
                  <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4">
                    <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#0F766E] uppercase">
                      Core Debate
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {item.coreDebate}
                    </p>
                  </div>
                )}

                {item.expectedQuestion && (
                  <div className="rounded-2xl border border-[#0F2A56]/15 bg-[#EFF6FF]/55 p-4">
                    <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#0F2A56] uppercase">
                      Expected Mains Question
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed font-medium text-[#0F172A]">
                      {item.expectedQuestion}
                    </p>
                  </div>
                )}
              </div>

              {/* Read in Detail CTA */}
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0F2A56] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163A75]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Read in Detail</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Wide-Screen Editorial Detail Reader */}
      {activeItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0F2A56]/60 p-3 backdrop-blur-md sm:p-5"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex h-[90vh] w-[96vw] max-w-6xl flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-[#F8FAFC] shadow-[0_32px_90px_rgba(15,42,86,0.32)]"
            >
              {/* Clean Top Editorial Bar */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white px-6 py-4 sm:px-8 sm:py-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full bg-[#EFF6FF] px-3 py-0.5 font-mono text-[10.5px] font-bold text-[#0F2A56]">
                      {activeItem.syllabusTag}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {formatDisplayDate(activeItem.publishedDate)}
                    </span>
                    {activeItem.sourceUrl && (
                      <span className="font-mono text-[11px] text-slate-400">
                        · {getSourceLabel(activeItem.sourceUrl)}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-heading text-xl leading-snug font-semibold text-[#0F172A] sm:text-2xl">
                    {activeItem.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close detail view"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-[#0F2A56] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Wide 2-Column Editorial Reader Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left Main Reading Column (7 cols) */}
                  <div className="space-y-6 lg:col-span-7">
                    {activeItem.detailedAnalysis && (
                      <div className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-2xs sm:p-7">
                        <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56] uppercase">
                          Detailed UPSC Brief
                        </p>
                        <div className="mt-3.5 space-y-4 text-[15px] leading-[1.78] text-slate-700">
                          {activeItem.detailedAnalysis
                            .split(/\n+/)
                            .map((p) => p.trim())
                            .filter(Boolean)
                            .map((para, idx) => (
                              <p key={idx}>{para}</p>
                            ))}
                        </div>
                      </div>
                    )}

                    {activeItem.summaryBullets.length > 0 && (
                      <div className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-2xs">
                        <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                          Quick Revision Bullets
                        </p>
                        <ul className="mt-3 space-y-2.5">
                          {activeItem.summaryBullets.map((b, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F2A56]" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Right UPSC Mains Sidebar (5 cols) */}
                  <aside className="space-y-4 lg:col-span-5">
                    {activeItem.thinkers.length > 0 && (
                      <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs">
                        <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                          Thinker Linkages
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {activeItem.thinkers.map((t) => (
                            <span
                              key={t}
                              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeItem.coreDebate && (
                      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/75 p-5">
                        <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-amber-800 uppercase">
                          Core Debate
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-700">
                          {activeItem.coreDebate}
                        </p>
                      </div>
                    )}

                    {activeItem.expectedQuestion && (
                      <div className="rounded-2xl border border-blue-200/75 bg-[#EFF6FF]/75 p-5">
                        <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56] uppercase">
                          Expected Mains Question
                        </p>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-[#0F172A]">
                          {activeItem.expectedQuestion}
                        </p>
                      </div>
                    )}

                    {activeItem.sourceUrl && (
                      <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs">
                        <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                          Source Reference
                        </p>
                        <a
                          href={activeItem.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2A56] hover:underline"
                        >
                          <span>
                            Read Original ({getSourceLabel(activeItem.sourceUrl)})
                          </span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </aside>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </main>
  );
}
