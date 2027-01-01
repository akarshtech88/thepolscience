"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FileText,
  HelpCircle,
  Layers,
  Lock,
  LogOut,
  NotebookPen,
  PenLine,
  RotateCw,
  ShieldCheck,
  User as UserIcon,
  X,
  XCircle,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import type {
  PdfBookItem,
  ResourceSubTab,
  ResourceTrack,
  TrackContent,
} from "@/data/resourcesData";
import { PdfFlipbookModal } from "@/components/resources/PdfFlipbookModal";
import { GoogleAuthModal } from "@/components/auth/GoogleAuthModal";
import { ClassNotesPricingModal } from "@/components/ClassNotesPricingModal";
import type { NavbarUser } from "@/components/Navbar";

function AgencyArrow({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className={`absolute inset-0 transition-transform duration-300 ease-out group-hover/btn:translate-x-full group-hover/btn:-translate-y-full ${className}`}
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
        className={`absolute inset-0 -translate-x-full translate-y-full transition-transform duration-300 ease-out group-hover/btn:translate-x-0 group-hover/btn:translate-y-0 ${className}`}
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

const subTabs: {
  key: ResourceSubTab;
  label: string;
  icon: typeof BookOpen;
}[] = [
  { key: "notes", label: "Books", icon: BookOpen },
  { key: "pyqs", label: "PYQs", icon: FileText },
  { key: "flashcards", label: "Flashcards", icon: Layers },
  { key: "mcqs", label: "MCQs", icon: HelpCircle },
  // { key: "class-notes", label: "Class Notes", icon: NotebookPen },
];

const trackOrder: ResourceTrack[] = ["psir", "ugc", "gs2"];

export function ResourcesDetailClient({
  user,
  tracksData,
}: {
  user?: NavbarUser | null;
  tracksData: Record<ResourceTrack, TrackContent>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const trackParam = searchParams.get("track");
  const subtabParam = searchParams.get("subtab");

  const initialTrack: ResourceTrack =
    trackParam === "ugc" || trackParam === "gs2" ? trackParam : "psir";
  const initialSubTab: ResourceSubTab =
    user &&
    (subtabParam === "pyqs" ||
      subtabParam === "flashcards" ||
      subtabParam === "mcqs")
      ? subtabParam
      : "notes";

  const [activeTrack, setActiveTrack] = useState<ResourceTrack>(initialTrack);
  const [activeSubTab, setActiveSubTab] =
    useState<ResourceSubTab>(initialSubTab);
  const [openBook, setOpenBook] = useState<PdfBookItem | null>(null);
  const [fetchedPackLabel, setFetchedPackLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.email) return;
    let mounted = true;
    fetch("/api/packs/me")
      .then((r) => r.json())
      .then((data) => {
        if (
          !mounted ||
          !Array.isArray(data?.activePacks) ||
          data.activePacks.length === 0
        ) {
          return;
        }
        const names = data.activePacks.map(
          (p: { packName: string }) => p.packName,
        );
        setFetchedPackLabel(
          names.length === 1 ? names[0] : `${names[0]} +${names.length - 1}`,
        );
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [user?.email]);

  const resolvedPackLabel =
    fetchedPackLabel || (user?.plan === "pro" ? "Pro Pack" : "Free");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [expandedPyq, setExpandedPyq] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [viewedCardIds, setViewedCardIds] = useState<string[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});

  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const tabIndicatorRef = useRef<HTMLSpanElement>(null);
  const flashcardRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (
      trackParam === "psir" ||
      trackParam === "ugc" ||
      trackParam === "gs2"
    ) {
      setActiveTrack(trackParam);
      setCardIndex(0);
      setIsFlipped(false);
      setExpandedPyq(null);
    }
  }, [trackParam]);

  useEffect(() => {
    if (
      subtabParam === "pyqs" ||
      subtabParam === "flashcards" ||
      subtabParam === "mcqs"
    ) {
      if (!user) {
        setActiveSubTab("notes");
        openAuthModal(`/resources?track=${initialTrack}&subtab=${subtabParam}`);
        return;
      }
      setActiveSubTab(subtabParam);
    } else if (subtabParam === "notes") {
      setActiveSubTab("notes");
    }
  }, [subtabParam, user, initialTrack]);

  // GSAP Header Entrance (Blur Reveal)
  useEffect(() => {
    if (!headerRef.current) return;
    gsap.fromTo(
      headerRef.current.children,
      { y: 20, opacity: 0, filter: "blur(10px)" },
      {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,filter",
      },
    );
  }, [activeTrack]);

  // GSAP Sliding Active Pill Indicator
  useLayoutEffect(() => {
    const bar = tabBarRef.current;
    const indicator = tabIndicatorRef.current;
    if (!bar || !indicator) return;
    const activeBtn = bar.querySelector<HTMLElement>(
      `[data-subtab="${activeSubTab}"]`,
    );
    if (!activeBtn) return;

    gsap.to(indicator, {
      x: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      duration: 0.32,
      ease: "power3.out",
    });
  }, [activeSubTab, activeTrack]);

  // GSAP Staggered Card Entrance (useLayoutEffect prevents flash; no scale so CSS hover transitions stay smooth)
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll("[data-ws-card]");
    if (!cards.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }, grid);
    return () => ctx.revert();
  }, [activeTrack, activeSubTab]);

  // GSAP 3D Flip for Flashcard
  useEffect(() => {
    if (!flashcardRef.current) return;
    gsap.to(flashcardRef.current, {
      rotateY: isFlipped ? 180 : 0,
      duration: 0.5,
      ease: "power3.inOut",
    });
  }, [isFlipped]);

  // GSAP Dashboard Sidebar Slide-In
  useEffect(() => {
    if (!sidebarOpen || !sidebarRef.current) return;
    gsap.fromTo(
      sidebarRef.current,
      { x: -300, opacity: 0.6 },
      { x: 0, opacity: 1, duration: 0.38, ease: "power3.out" },
    );
  }, [sidebarOpen]);

  const trackData = tracksData[activeTrack];
  const currentFlashcard =
    trackData.flashcards[cardIndex % trackData.flashcards.length];

  const openAuthModal = (nextUrl: string) => {
    window.dispatchEvent(
      new CustomEvent("polscience:open-auth", {
        detail: { next: nextUrl },
      }),
    );
  };

  const visibleSubTabs =
    activeTrack === "ugc"
      ? subTabs.filter((t) => t.key !== "pyqs")
      : subTabs;

  useEffect(() => {
    if (activeTrack === "ugc" && activeSubTab === "pyqs") {
      setActiveSubTab("notes");
    }
  }, [activeTrack, activeSubTab]);

  const switchTrack = (track: ResourceTrack) => {
    setActiveTrack(track);
    const nextSub = track === "ugc" && activeSubTab === "pyqs" ? "notes" : activeSubTab;
    if (nextSub !== activeSubTab) setActiveSubTab(nextSub);
    setCardIndex(0);
    setIsFlipped(false);
    setExpandedPyq(null);
    router.replace(`/resources?track=${track}&subtab=${nextSub}`, {
      scroll: false,
    });
  };

  const switchSubTab = (subtab: ResourceSubTab) => {
    if (!user && subtab !== "notes") {
      openAuthModal(`/resources?track=${activeTrack}&subtab=${subtab}`);
      return;
    }
    setActiveSubTab(subtab);
    router.replace(`/resources?track=${activeTrack}&subtab=${subtab}`, {
      scroll: false,
    });
  };

  const mcqScore = trackData.mcqs.reduce((acc, q) => {
    return selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  // Record viewed flashcard when student opens/navigates flashcards while signed in
  useEffect(() => {
    if (!user || activeSubTab !== "flashcards" || !currentFlashcard?.id) return;
    setViewedCardIds((prev) =>
      prev.includes(currentFlashcard.id) ? prev : [...prev, currentFlashcard.id],
    );
  }, [user, activeSubTab, currentFlashcard?.id]);

  // Debounced sync of MCQ & Flashcard progress (1 summary row per student per track)
  useEffect(() => {
    if (!user) return;
    const mcqAttempted = trackData.mcqs.filter(
      (q) => selectedAnswers[q.id] !== undefined,
    ).length;
    const flashcardsViewed = trackData.flashcards.filter((c) =>
      viewedCardIds.includes(c.id),
    ).length;
    const flashcardsMastered = trackData.flashcards.filter((c) =>
      masteredIds.includes(c.id),
    ).length;

    if (
      mcqAttempted === 0 &&
      mcqScore === 0 &&
      flashcardsViewed === 0 &&
      flashcardsMastered === 0
    ) {
      return;
    }

    const timer = setTimeout(() => {
      fetch("/api/practice-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track: activeTrack,
          mcqAttempted,
          mcqCorrect: mcqScore,
          flashcardsViewed,
          flashcardsMastered,
        }),
      }).catch(() => {});
    }, 2500);

    return () => clearTimeout(timer);
  }, [
    user,
    activeTrack,
    trackData.mcqs,
    trackData.flashcards,
    selectedAnswers,
    mcqScore,
    viewedCardIds,
    masteredIds,
  ]);

  const displayName =
    user?.name || user?.email?.split("@")[0] || "Aspirant";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const formattedJoined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Member";

  return (
    <div className="relative min-h-screen pb-24 text-[#0F172A]">
      {/* Modern SaaS Top App Bar (Replaces homepage Navbar) */}
      <div className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Left: Brand Lockup */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-slate-200 bg-[#EFF6FF]">
              <Image
                src="/images/shashank-avatar.png"
                alt="Shashank Tyagi"
                fill
                sizes="72px"
                unoptimized
                className="object-cover"
              />
            </div>
            <div className="leading-none">
              <span className="block text-xs font-bold tracking-[0.09em] text-[#0F2A56] uppercase">
                THE POLSCIENCE
              </span>
              <span className="mt-1 block text-[10px] font-medium text-slate-500">
                From the desk of Shashank Tyagi
              </span>
            </div>
          </Link>

          {/* Right: Impressive SaaS Bar (AI PolScience + Current Tracker + User Profile Icon) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative isolate hidden rounded-full sm:block">
              <div
                aria-hidden="true"
                className="animate-glow-tr-bl pointer-events-none absolute -inset-0.5 z-0 rounded-full opacity-80 blur-[5px]"
              />
              <Link
                href="/answer-evaluation"
                className="group/btn relative z-10 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 py-1 pr-1 pl-3 text-[12.5px] font-semibold whitespace-nowrap text-[#0F2A56] shadow-2xs transition-colors duration-200 hover:border-[#0F2A56]/30 hover:bg-white"
              >
                <PenLine className="h-3.5 w-3.5 shrink-0 text-[#0F2A56]" />
                <span>Answer Evaluation</span>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                  <AgencyArrow className="h-2.5 w-2.5" />
                </span>
              </Link>
            </div>

            <Link
              href="/current-tracker"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-emerald-50 sm:inline-flex"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              <span>Current Affairs Tracker</span>
            </Link>

            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal(`/resources?track=${activeTrack}&subtab=${activeSubTab}`)}
                className="group/btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F2A56]/20 bg-white/80 p-1 pl-2.5 text-[11px] font-semibold whitespace-nowrap text-[#0F2A56] shadow-xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F2A56] hover:bg-white sm:gap-2 sm:pl-3.5 sm:text-xs"
              >
                <span>Sign In</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2A56] text-white sm:h-6 sm:w-6">
                  <AgencyArrow className="h-3 w-3" />
                </span>
              </button>
            )}

            {/* User Profile Avatar + Hover Badge */}
            {user && (
              <div
                onMouseEnter={() => setProfileOpen(true)}
                onMouseLeave={() => setProfileOpen(false)}
                className="relative"
              >
                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 p-1 shadow-xs transition-all hover:border-[#0F2A56]/30 hover:bg-white md:pr-3"
                >
                  <span className="relative h-7 w-7 shrink-0">
                    <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-xs font-bold text-white">
                      {user.avatarUrl && !imgError ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initial
                      )}
                    </span>
                    <span className="absolute -right-0.5 -bottom-0.5 z-10 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  </span>
                  <span className="hidden max-w-[110px] truncate text-xs font-semibold text-[#0F2A56] md:inline">
                    {displayName}
                  </span>
                </Link>

                {profileOpen && (
                  <div className="absolute top-full right-0 z-50 w-72 pt-2">
                    <div className="rounded-[22px] border border-white/90 bg-white/95 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.16)] backdrop-blur-2xl">
                      <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-sm font-bold text-white">
                          {user.avatarUrl && !imgError ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.avatarUrl}
                              alt={displayName}
                              referrerPolicy="no-referrer"
                              onError={() => setImgError(true)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            initial
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {displayName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-2 text-xs text-slate-600">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#0F2A56]" />
                            Joined
                          </span>
                          <span className="font-mono text-[11px] font-medium text-[#0F172A]">
                            {formattedJoined}
                          </span>
                        </div>
                        {/* Plan row hidden in Free Hobby mode
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                            Plan
                          </span>
                          <span className="max-w-[140px] truncate rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F2A56] uppercase">
                            {resolvedPackLabel}
                          </span>
                        </div>
                        */}
                      </div>

                      <div className="mt-4 flex flex-col gap-1 border-t border-slate-200/70 pt-3">
                        <Link
                          href="/profile"
                          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#0F2A56] hover:bg-slate-100/80"
                        >
                          <UserIcon className="h-3.5 w-3.5" />
                          <span>View Full Profile</span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Clean Light Frosted Header (Matches Website Theme) */}
        <header
          ref={headerRef}
          className="border-b border-slate-900/10 pb-7"
        >
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#0F2A56] uppercase">
              {trackData.eyebrow}
            </p>
            <h1 className="mt-2 font-heading text-3xl leading-[1.1] font-normal tracking-[-0.025em] text-[#0F172A] sm:text-5xl">
              {trackData.title}
            </h1>
          </div>

          {/* Single-Row Controls: Course Track Switcher (Left) + Study Sub-Tabs (Right) */}
          <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Segmented Track Switcher (Never wraps on desktop) */}
            <div
              role="tablist"
              aria-label="Course Tracks"
              className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/80 bg-[#EEF2F7]/90 p-1 shadow-[inset_2px_2px_6px_#d8e0ea,inset_-2px_-2px_6px_#ffffff] backdrop-blur-md no-scrollbar"
            >
              {trackOrder.map((key) => {
                const t = tracksData[key];
                const active = activeTrack === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchTrack(key)}
                    className={[
                      "shrink-0 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200",
                      active
                        ? "bg-white text-[#0F2A56] shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
                        : "text-slate-600 hover:text-[#0F2A56]",
                    ].join(" ")}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Sub-Tab Strip with Sliding Navy Pill Indicator */}
            <div
              ref={tabBarRef}
              className="relative inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/80 bg-white/60 p-1 shadow-2xs backdrop-blur-xl no-scrollbar"
            >
              <span
                ref={tabIndicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-xl bg-[#0F2A56] shadow-xs"
              />
              {visibleSubTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeSubTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    data-subtab={tab.key}
                    onClick={() => switchSubTab(tab.key)}
                    className={[
                      "relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                      active
                        ? "text-white"
                        : "text-slate-600 hover:text-[#0F2A56]",
                    ].join(" ")}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Content Stage */}
        <section ref={gridRef} className="mt-10">
          {/* 1. BOOKS — Sleek Horizontal Cover + Clean Text Cards (Zero text over covers) */}
          {activeSubTab === "notes" && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {trackData.books.map((book) => (
                <article
                  key={book.id}
                  data-ws-card
                  onClick={() => {
                    if (!book.externalUrl && book.pdfUrl) setOpenBook(book);
                  }}
                  className={[
                    "group/btn flex items-stretch gap-5 rounded-[24px] border border-white/85 bg-white/65 p-4 shadow-[0_14px_38px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F2A56]/25 hover:bg-white/90 hover:shadow-[0_22px_52px_rgba(15,23,42,0.1)]",
                    !book.externalUrl && book.pdfUrl ? "cursor-pointer" : "",
                  ].join(" ")}
                >
                  {/* Clean Unobstructed Book Cover on Left */}
                  <div className="relative h-40 w-28 shrink-0 overflow-hidden rounded-2xl border border-white/90 bg-slate-100 shadow-[0_10px_24px_rgba(15,23,42,0.14)]">
                    <Image
                      src={book.cover}
                      alt={book.title}
                      fill
                      sizes="140px"
                      className="object-cover object-top transition-transform duration-500 group-hover/btn:scale-[1.04]"
                    />
                  </div>

                  {/* Clean Text & Action on Right */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase">
                          {book.unitLabel}
                        </span>
                        <span className="font-mono text-[10px] font-medium text-slate-500">
                          {book.pagesHint}
                        </span>
                      </div>

                      <h2 className="mt-1.5 font-heading text-lg leading-snug font-semibold text-[#0F172A]">
                        {book.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {book.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[9.5px] font-medium text-slate-500 uppercase sm:text-[10px]">
                        {book.badge}
                      </span>

                      {book.externalUrl ? (
                        <a
                          href={book.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#0F2A56]/20 bg-white p-1 pl-2.5 text-[11px] font-semibold whitespace-nowrap text-[#0F2A56] shadow-2xs transition-colors hover:border-[#0F2A56] sm:gap-2 sm:pl-3.5 sm:text-xs"
                        >
                          <span>Watch</span>
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                            <AgencyArrow className="h-2.5 w-2.5" />
                          </span>
                        </a>
                      ) : book.pdfUrl ? (
                        <button
                          type="button"
                          onMouseEnter={() => {
                            if (user) {
                              fetch(encodeURI(book.pdfUrl)).catch(() => {});
                            }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!user) {
                              openAuthModal(`/resources?track=${activeTrack}&subtab=notes`);
                              return;
                            }
                            setOpenBook(book);
                          }}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#0F2A56] p-1 pl-2.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-xs transition-colors group-hover/btn:bg-[#163A75] sm:gap-2 sm:pl-3.5 sm:text-xs"
                        >
                          <span>Open Book</span>
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                            <AgencyArrow className="h-2.5 w-2.5" />
                          </span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* 2. PYQs — Clean Light Glass Accordion */}
          {activeSubTab === "pyqs" && (
            <div className="space-y-4">
              {trackData.pyqs.map((pyq) => {
                const isOpen = expandedPyq === pyq.id;
                return (
                  <article
                    key={pyq.id}
                    data-ws-card
                    className="rounded-[24px] border border-white/85 bg-white/70 p-6 shadow-[0_14px_36px_rgba(15,23,42,0.05)] backdrop-blur-2xl"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold tracking-wider text-[#0F2A56] uppercase">
                        {pyq.year} · {pyq.paper} · {pyq.marks}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {pyq.thinkers.map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0F2A56]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <h2 className="mt-3 font-heading text-lg leading-snug font-normal text-[#0F172A] sm:text-xl">
                      {pyq.question}
                    </h2>

                    <button
                      type="button"
                      onClick={() => setExpandedPyq(isOpen ? null : pyq.id)}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F2A56]/15 bg-white px-4 py-1.5 text-xs font-semibold text-[#0F2A56] transition-colors hover:border-[#0F2A56]"
                    >
                      <span>
                        {isOpen ? "Hide Framework" : "Model Framework"}
                      </span>
                      <ChevronDown
                        className={[
                          "h-3.5 w-3.5 transition-transform duration-200",
                          isOpen ? "rotate-180" : "rotate-0",
                        ].join(" ")}
                      />
                    </button>

                    {isOpen && (
                      <div className="mt-4 space-y-3 border-l-2 border-[#0F2A56] bg-white/80 p-4 text-sm text-slate-700">
                        <p>
                          <span className="font-mono text-[10px] font-bold text-[#0F2A56] uppercase">
                            Intro ·{" "}
                          </span>
                          {pyq.framework.intro}
                        </p>
                        <ul className="list-disc space-y-1 pl-5">
                          {pyq.framework.body.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                        <p>
                          <span className="font-mono text-[10px] font-bold text-[#0F2A56] uppercase">
                            Conclusion ·{" "}
                          </span>
                          {pyq.framework.conclusion}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* 3. FLASHCARDS — Light Glass 3D Recall Card */}
          {activeSubTab === "flashcards" && currentFlashcard && (
            <div data-ws-card className="mx-auto max-w-xl">
              <div className="mb-4 flex items-center justify-between px-1 font-mono text-[11px] font-semibold text-slate-500 uppercase">
                <span>
                  {(cardIndex % trackData.flashcards.length) + 1} /{" "}
                  {trackData.flashcards.length}
                </span>
                <span className="text-[#0F766E]">
                  {masteredIds.length} Mastered
                </span>
              </div>

              <div style={{ perspective: "1200px" }}>
                <div
                  ref={flashcardRef}
                  onClick={() => setIsFlipped((prev) => !prev)}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative min-h-[280px] cursor-pointer"
                >
                  {/* Front */}
                  <div
                    style={{ backfaceVisibility: "hidden" }}
                    className="absolute inset-0 flex flex-col justify-between rounded-[28px] border border-white/85 bg-white/80 p-8 shadow-[0_22px_55px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase">
                        {currentFlashcard.category}
                      </span>
                      <RotateCw className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                    <h2 className="my-auto py-4 text-center font-heading text-2xl leading-snug font-normal text-[#0F172A]">
                      {currentFlashcard.front}
                    </h2>
                    <span className="text-center font-mono text-[10px] text-slate-400 uppercase">
                      Tap to reveal
                    </span>
                  </div>

                  {/* Back */}
                  <div
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                    className="absolute inset-0 flex flex-col justify-between rounded-[28px] border border-[#0F2A56]/20 bg-white/95 p-8 shadow-[0_22px_55px_rgba(15,23,42,0.1)] backdrop-blur-2xl"
                  >
                    <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F766E] uppercase">
                      {currentFlashcard.keyWork}
                    </span>
                    <p className="my-auto py-4 text-center font-heading text-xl leading-relaxed text-[#0F172A]">
                      {currentFlashcard.back}
                    </p>
                    <span className="text-center font-mono text-[10px] text-slate-400 uppercase">
                      Tap to flip back
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false);
                    setCardIndex(
                      (prev) =>
                        (prev - 1 + trackData.flashcards.length) %
                        trackData.flashcards.length,
                    );
                  }}
                  className="cursor-pointer rounded-full border border-white/85 bg-white/80 px-5 py-2 text-xs font-semibold text-slate-700 backdrop-blur-md hover:bg-white"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!masteredIds.includes(currentFlashcard.id)) {
                      setMasteredIds((prev) => [...prev, currentFlashcard.id]);
                    }
                    setIsFlipped(false);
                    setCardIndex((prev) => prev + 1);
                  }}
                  className="cursor-pointer rounded-full bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0D625B]"
                >
                  Mastered
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false);
                    setCardIndex((prev) => prev + 1);
                  }}
                  className="cursor-pointer rounded-full bg-[#0F2A56] px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#163A75]"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* 4. MCQs — Light Glass Practice Sheet */}
          {activeSubTab === "mcqs" && (
            <div className="space-y-4">
              <div
                data-ws-card
                className="flex items-center justify-between rounded-full border border-white/85 bg-white/70 px-5 py-2.5 backdrop-blur-xl"
              >
                <span className="font-mono text-[11px] font-bold tracking-wider text-[#0F2A56] uppercase">
                  Practice MCQs
                </span>
                <span className="rounded-full bg-[#0F2A56] px-3.5 py-1 font-mono text-xs font-semibold text-white">
                  Score: {mcqScore} / {trackData.mcqs.length}
                </span>
              </div>

              {trackData.mcqs.map((mcq, qIdx) => {
                const chosen = selectedAnswers[mcq.id];
                const hasAnswered = chosen !== undefined;

                return (
                  <article
                    key={mcq.id}
                    data-ws-card
                    className="rounded-[24px] border border-white/85 bg-white/70 p-6 shadow-[0_14px_36px_rgba(15,23,42,0.05)] backdrop-blur-2xl"
                  >
                    <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F2A56]/75 uppercase">
                      Q{qIdx + 1} · {mcq.topic}
                    </span>
                    <h2 className="mt-2 font-heading text-lg font-normal text-[#0F172A]">
                      {mcq.question}
                    </h2>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {mcq.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isCorrect = mcq.correctIndex === optIdx;

                        let btnClass =
                          "border-slate-200/80 bg-white/80 text-slate-700 hover:border-[#0F2A56]/35 hover:bg-white";
                        if (hasAnswered) {
                          if (isCorrect) {
                            btnClass =
                              "border-emerald-500 bg-emerald-50 text-emerald-950";
                          } else if (isSelected) {
                            btnClass =
                              "border-rose-400 bg-rose-50 text-rose-950";
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({
                                ...prev,
                                [mcq.id]: optIdx,
                              }))
                            }
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-xs font-semibold transition-all ${btnClass}`}
                          >
                            <span>{opt}</span>
                            {hasAnswered && isCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {hasAnswered && isSelected && !isCorrect && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {hasAnswered && (
                      <p className="mt-4 border-l-2 border-[#0F2A56] bg-white/85 p-3 text-xs leading-relaxed text-slate-700">
                        {mcq.explanation}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* 5. CLASS NOTES — Light Glass Cards */}
          {activeSubTab === "class-notes" && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {trackData.classNotes.map((mod) => {
                const linkedBook = trackData.books.find(
                  (b) => b.id === mod.linkedPdfId,
                );
                return (
                  <article
                    key={mod.id}
                    data-ws-card
                    className="group/btn flex flex-col justify-between rounded-[24px] border border-white/85 bg-white/70 p-6 shadow-[0_14px_36px_rgba(15,23,42,0.05)] backdrop-blur-2xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/90"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase">
                        {mod.moduleNo} · {mod.duration}
                      </span>
                      <h2 className="mt-2 font-heading text-xl leading-snug font-semibold text-[#0F172A]">
                        {mod.title}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {mod.summary}
                      </p>

                      <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                        {mod.keyTakeaways.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {linkedBook && (
                      <div className="mt-5 pt-2">
                        <button
                          type="button"
                          onClick={() => setOpenBook(linkedBook)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#0F2A56] p-1 pl-2.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-[#163A75] sm:gap-2 sm:pl-3.5 sm:text-xs"
                        >
                          <span>Open Book</span>
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                            <AgencyArrow className="h-2.5 w-2.5" />
                          </span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <PdfFlipbookModal book={openBook} onClose={() => setOpenBook(null)} />
      {/* Paid plan modal disabled for Free Hobby mode
      <ClassNotesPricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
      />
      */}

      {/* Docked Left-Edge Editorial Menu Tab */}
      <button
        type="button"
        onClick={() => setSidebarOpen((s) => !s)}
        aria-label="Open study dashboard sidebar"
        className="group fixed top-1/2 left-0 z-40 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-2xl border border-l-0 border-white/25 bg-[#0F2A56]/95 py-3 pr-3 pl-2.5 text-white shadow-[0_12px_30px_rgba(15,42,86,0.28)] backdrop-blur-xl transition-all duration-200 hover:bg-[#163A75] hover:pl-3.5"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5"
        >
          <path
            d="M3 5.5H17M3 10H12.5M3 14.5H17"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Dashboard Sidebar Drawer */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-[4px]"
        >
          <aside
            ref={sidebarRef}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 flex-col justify-between border-r border-white/80 bg-white/90 p-5 shadow-[16px_0_50px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="relative h-9 w-9 overflow-hidden rounded-full border border-slate-200">
                    <Image
                      src="/images/shashank-avatar.png"
                      alt="Shashank Tyagi"
                      fill
                      sizes="72px"
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="leading-none">
                    <p className="text-xs font-bold tracking-wider text-[#0F2A56] uppercase">
                      THE POLSCIENCE
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      From the desk of Shashank Tyagi
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Tracks */}
              <div className="mt-5">
                <p className="px-2 font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Course Tracks
                </p>
                <div className="mt-2 space-y-1">
                  {trackOrder.map((key) => {
                    const t = tracksData[key];
                    const active = activeTrack === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          switchTrack(key);
                          setSidebarOpen(false);
                        }}
                        className={[
                          "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors",
                          active
                            ? "bg-[#0F2A56] text-white"
                            : "text-slate-700 hover:bg-slate-100/80",
                        ].join(" ")}
                      >
                        <span>{t.label}</span>
                        <span className="font-mono text-[10px] opacity-75">
                          {t.books.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Modules */}
              <div className="mt-6">
                <p className="px-2 font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Modules
                </p>
                <div className="mt-2 space-y-1">
                  {visibleSubTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeSubTab === tab.key;
                    const isLocked =
                      tab.key === "class-notes" && user?.plan !== "pro";
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setSidebarOpen(false);
                          switchSubTab(tab.key);
                        }}
                        className={[
                          "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors",
                          active
                            ? "bg-[#EFF6FF] text-[#0F2A56]"
                            : "text-slate-700 hover:bg-slate-100/80",
                        ].join(" ")}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          <span>{tab.label}</span>
                        </span>
                        {isLocked && (
                          <Lock className="h-3 w-3 text-amber-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Quick Navigation (Answer Evaluation + Current Affairs Tracker) */}
              <div className="mt-6 border-t border-slate-200/75 pt-5">
                <p className="px-2 font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Preparation Tools
                </p>
                <div className="mt-2 space-y-1.5">
                  <Link
                    href="/answer-evaluation"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-[#0F2A56]/15 bg-[#EFF6FF]/70 px-3 py-2 text-xs font-semibold text-[#0F2A56] transition-colors hover:bg-[#EFF6FF]"
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    <span>Answer Evaluation</span>
                  </Link>
                  <Link
                    href="/current-tracker"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    <span>Current Affairs Tracker</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Sidebar User Summary */}
            {user && (
              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
                <p className="truncate text-xs font-semibold text-[#0F172A]">
                  {user.name || user.email.split("@")[0]}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.email}
                </p>
                <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Student Desk</span>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {!user && <GoogleAuthModal />}
    </div>
  );
}
