"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import {
  BookOpen,
  Calendar,
  PenLine,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";

export interface NavbarUser {
  id?: string | number;
  email: string;
  name?: string | null;
  avatarUrl?: string | null;
  role?: string | null;
  plan?: string | null;
  authProvider?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  activePackLabel?: string | null;
}

interface NavbarProps {
  user?: NavbarUser | null;
  userEmail?: string | null;
}

type ResourceTab = "psir" | "ugc" | "gs2";
type DropdownKey = ResourceTab | null;

interface DropdownCardItem {
  title: string;
  subtitle: string;
  badge: string;
  cover: string;
  ctaLabel: string;
  href: string;
  external?: boolean;
}

const psirDropdownItems: DropdownCardItem[] = [
  {
    title: "Paper 1 · Sec A",
    subtitle: "Political Theory — Short Notes & PYQs",
    badge: "Paper I · A",
    cover: "/images/thumbnail/pdf_cover/paper1_partA.webp",
    ctaLabel: "Open Notes",
    href: "/resources?track=psir&subtab=notes",
  },
  {
    title: "Paper 1 · Sec B",
    subtitle: "Indian Government & Politics",
    badge: "Paper I · B",
    cover: "/images/thumbnail/pdf_cover/paper1_partB.webp",
    ctaLabel: "Open Notes",
    href: "/resources?track=psir&subtab=notes",
  },
  {
    title: "Paper 2 · Sec A",
    subtitle: "Comparative Politics & IR",
    badge: "Paper II · A",
    cover: "/images/thumbnail/pdf_cover/paper2_partA.webp",
    ctaLabel: "Open Notes",
    href: "/resources?track=psir&subtab=notes",
  },
  {
    title: "Paper 2 · Sec B",
    subtitle: "India and the World",
    badge: "Paper II · B",
    cover: "/images/thumbnail/pdf_cover/paper2_partB.webp",
    ctaLabel: "Open Notes",
    href: "/resources?track=psir&subtab=notes",
  },
  {
    title: "UPSC PSIR Basic Kit",
    subtitle: "Topicwise PYQs (2017–2026) & Syllabus",
    badge: "Starter Kit",
    cover: "/images/thumbnail/pdf_cover/psir_basickit.webp",
    ctaLabel: "Open Kit",
    href: "/resources?track=psir&subtab=notes",
  },
  {
    title: "PSIR Quote Kit",
    subtitle: "Topic-wise Scholar Statements",
    badge: "Quote Bank",
    cover: "/images/thumbnail/pdf_cover/psir_quotekit.webp",
    ctaLabel: "Open Kit",
    href: "/resources?track=psir&subtab=notes",
  },
];

const ugcDropdownItems: DropdownCardItem[] = [
  {
    title: "Book of UGC with Unit Test",
    subtitle: "Final Revision Notes & Chapterwise PYQs",
    badge: "Paper II",
    cover: "/images/thumbnail/pdf_cover/UGCNETJRF_psirnotes.webp",
    ctaLabel: "Open Book",
    href: "/resources?track=ugc&subtab=notes",
  },
  {
    title: "UGC NET Syllabus Kit",
    subtitle: "Syllabus roadmap & thinker matrix",
    badge: "Starter Kit",
    cover: "/images/thumbnail/pdf_cover/ugc_netbasickit.webp",
    ctaLabel: "Roadmap",
    href: "/resources?track=ugc&subtab=notes",
  },
];

const gs2DropdownItems: DropdownCardItem[] = [
  {
    title: "IR Current Affairs",
    subtitle: "Starting with 'Is China Trying to Repeat 1962?'",
    badge: "Playlist",
    cover: "/images/thumbnail/pdf_cover/current_affairGS.webp",
    ctaLabel: "Watch Playlist",
    href: "https://www.youtube.com/watch?v=oe-8wh9CLrM&list=PLpuxPG4TUOR73q3EkkBu6eaJwDfiqp9tJ",
    external: true,
  },
];

const resourceNavTabs: {
  key: ResourceTab;
  label: string;
  eyebrow: string;
  heading: string;
  items: DropdownCardItem[];
}[] = [
  {
    key: "psir",
    label: "PSIR Optional",
    eyebrow: "UPSC CSE · PSIR Optional",
    heading: "Short Notes, PYQs & Model Answers",
    items: psirDropdownItems,
  },
  {
    key: "ugc",
    label: "UGC NET / JRF",
    eyebrow: "NTA UGC NET · Paper II",
    heading: "Unit-wise Notes & Thinker Matrix",
    items: ugcDropdownItems,
  },
  {
    key: "gs2",
    label: "GS Paper 2",
    eyebrow: "GS Paper 2 · Indian Polity & IR",
    heading: "Curated Current Affairs Playlist",
    items: gs2DropdownItems,
  },
];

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

function formatJoinedDate(dateStr?: string | null) {
  if (!dateStr) return "Member";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Member";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function Navbar({ user, userEmail }: NavbarProps) {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const authBackdropRef = useRef<HTMLDivElement>(null);
  const authCardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!authModalOpen) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (authBackdropRef.current) {
        gsap.fromTo(
          authBackdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, ease: "power2.out", clearProps: "opacity" }
        );
      }
      if (authCardRef.current) {
        gsap.fromTo(
          authCardRef.current,
          { y: 20, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.36,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    });

    return () => ctx.revert();
  }, [authModalOpen]);
  const [pendingNext, setPendingNext] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);
  const [mobileExpandedTab, setMobileExpandedTab] = useState<DropdownKey>("psir");

  const activeUser: NavbarUser | null =
    user ?? (userEmail ? { email: userEmail } : null);

  const [fetchedPackLabel, setFetchedPackLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!activeUser?.email || activeUser.activePackLabel) return;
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
  }, [activeUser?.email, activeUser?.activePackLabel]);

  const resolvedPackLabel =
    activeUser?.activePackLabel ||
    fetchedPackLabel ||
    (activeUser?.plan === "pro" ? "Pro Pack" : "Free Access");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleOpenAuth = (event: Event) => {
      const custom = event as CustomEvent<{ next?: string }>;
      setPendingNext(custom.detail?.next ?? null);
      setGoogleNotice(null);
      setAuthModalOpen(true);
    };
    window.addEventListener("polscience:open-auth", handleOpenAuth);
    return () =>
      window.removeEventListener("polscience:open-auth", handleOpenAuth);
  }, []);

  useEffect(() => {
    if (!authModalOpen && !mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAuthModalOpen(false);
        setMobileOpen(false);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [authModalOpen, mobileOpen]);

  const handleProtectedNav = (e: React.MouseEvent, targetHref: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    if (activeUser) return;
    e.preventDefault();
    setPendingNext(targetHref);
    setGoogleNotice(null);
    setAuthModalOpen(true);
  };

  const handleGoogleSignIn = async () => {
    setGoogleNotice(null);
    try {
      setGoogleLoading(true);
      const next = pendingNext || "/resources";
      const res = await fetch(
        `/api/auth/google?next=${encodeURIComponent(next)}`,
      );
      const data = await res.json();
      if (data?.configured && data?.url) {
        window.location.href = data.url;
        return;
      }
      setGoogleNotice(
        "Google OAuth credentials (GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET) are not configured in .env yet.",
      );
    } catch {
      setGoogleNotice("Unable to connect to Google Sign-In right now.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setProfileOpen(false);
    router.push("/");
    router.refresh();
  };

  const activeDropdownData = resourceNavTabs.find(
    (tab) => tab.key === openDropdown,
  );

  const displayName =
    activeUser?.name || activeUser?.email?.split("@")[0] || "Aspirant";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <>
      <header
        onMouseLeave={() => setOpenDropdown(null)}
        className="fixed top-0 right-0 left-0 z-50 w-full px-3 pt-3 pb-2 transition-all duration-500 sm:px-4"
      >
        <div className="relative mx-auto max-w-6xl">
          <div
            className={[
              "mx-auto flex items-center justify-between gap-2 border border-white/75 bg-white/45 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/45 transition-[max-width,padding,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[max-width] sm:gap-3",
              isScrolled
                ? "max-w-[min(100%,1060px)] rounded-full px-3 py-1.5 shadow-[0_14px_42px_rgba(15,23,42,0.12)] sm:px-3.5"
                : "max-w-[min(100%,1240px)] rounded-full px-3 py-2 shadow-[0_10px_32px_rgba(15,23,42,0.08)] sm:px-4",
            ].join(" ")}
          >
            {/* Brand Lockup */}
            <Link
              href="/"
              onMouseEnter={() => setOpenDropdown(null)}
              className="group flex min-w-0 flex-1 items-center gap-2 transition-opacity hover:opacity-90 sm:gap-3 lg:flex-initial lg:shrink-0"
            >
              <div
                className={[
                  "relative shrink-0 overflow-hidden rounded-full border border-slate-200/90 bg-[#EFF6FF] shadow-2xs transition-all duration-300",
                  isScrolled ? "h-8 w-8 sm:h-9 sm:w-9" : "h-8 w-8 sm:h-10 sm:w-10",
                ].join(" ")}
              >
                <Image
                  src="/images/shashank-avatar.png"
                  alt="Shashank Tyagi"
                  fill
                  sizes="80px"
                  unoptimized
                  className="object-cover object-center"
                  priority
                />
              </div>
              <div className="flex min-w-0 flex-col justify-center leading-none">
                <span className="whitespace-nowrap text-[12.5px] font-bold tracking-[0.09em] text-[#0F2A56] uppercase sm:text-[13.5px]">
                  THE POLSCIENCE
                </span>
                <span className="mt-0.5 truncate text-[9.5px] font-medium tracking-tight text-slate-600 sm:mt-1 sm:text-[10.5px] sm:whitespace-nowrap">
                  From the desk of Shashank Tyagi
                </span>
              </div>
            </Link>

            {/* Center Navigation: All Home Page Nav Links */}
            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 lg:flex"
            >
              {resourceNavTabs.map((tab) => {
                const isActive = openDropdown === tab.key;
                const href = `/resources?track=${tab.key}&subtab=notes`;
                return (
                  <div
                    key={tab.key}
                    onMouseEnter={() => setOpenDropdown(tab.key)}
                    className="relative"
                  >
                    <Link
                      href={href}
                      onClick={(e) => handleProtectedNav(e, href)}
                      className={[
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap transition-colors duration-200",
                        isActive
                          ? "bg-white/90 text-[#0F2A56] shadow-xs"
                          : "text-slate-700 hover:bg-white/75 hover:text-[#0F2A56]",
                      ].join(" ")}
                    >
                      <span>{tab.label}</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className={[
                          "h-3.5 w-3.5 text-current transition-transform duration-200",
                          isActive ? "rotate-180" : "rotate-0",
                        ].join(" ")}
                      >
                        <path
                          d="M4.5 6.25L8 9.75L11.5 6.25"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </div>
                );
              })}

              <div className="relative isolate rounded-full">
                <div
                  aria-hidden="true"
                  className="animate-glow-tr-bl pointer-events-none absolute -inset-0.5 z-0 rounded-full opacity-80 blur-[5px]"
                />
                <Link
                  href="/answer-evaluation"
                  onClick={(e) => handleProtectedNav(e, "/answer-evaluation")}
                  onMouseEnter={() => setOpenDropdown(null)}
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
                onMouseEnter={() => setOpenDropdown(null)}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-slate-700 transition-colors duration-200 hover:bg-white/75 hover:text-[#0F2A56]"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                </span>
                <span>Current Tracker</span>
              </Link>
            </nav>

            {/* Right Action: User Avatar + Hover Profile Badge OR Sign In Button */}
            <div
              onMouseEnter={() => setOpenDropdown(null)}
              className="flex shrink-0 items-center gap-1.5 sm:gap-2"
            >
              {activeUser ? (
                <div
                  onMouseEnter={() => setProfileOpen(true)}
                  onMouseLeave={() => setProfileOpen(false)}
                  className="relative"
                >
                  <button
                    type="button"
                    onClick={() => setProfileOpen((p) => !p)}
                    aria-label="User profile"
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-white/80 bg-white/75 p-1 pr-3 shadow-xs backdrop-blur-md transition-all hover:bg-white"
                  >
                    <span className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-xs font-bold text-white">
                      {activeUser.avatarUrl && !imgError ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={activeUser.avatarUrl}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initial
                      )}
                      <span className="absolute right-0 bottom-0 h-2 w-2 rounded-full border border-white bg-emerald-500" />
                    </span>
                    <span className="hidden max-w-[100px] truncate text-xs font-semibold text-[#0F2A56] sm:inline">
                      {displayName}
                    </span>
                  </button>

                  {profileOpen && (
                    <div className="absolute top-full right-0 z-50 w-72 pt-2">
                      <div className="rounded-[22px] border border-white/85 bg-white/90 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.16)] backdrop-blur-2xl">
                        <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-sm font-bold text-white">
                            {activeUser.avatarUrl && !imgError ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={activeUser.avatarUrl}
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
                              {activeUser.email}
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
                              {formatJoinedDate(activeUser.createdAt)}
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
                            onClick={() => setProfileOpen(false)}
                            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#0F2A56] hover:bg-slate-100/80"
                          >
                            <UserIcon className="h-3.5 w-3.5" />
                            <span>User Profile</span>
                          </Link>
                          <Link
                            href="/resources"
                            onClick={() => setProfileOpen(false)}
                            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100/80"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>My Study Desk</span>
                          </Link>
                          {activeUser.role !== "student" && (
                            <Link
                              href="/admin"
                              onClick={() => setProfileOpen(false)}
                              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100/80"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              <span>Admin Studio</span>
                            </Link>
                          )}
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
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPendingNext(null);
                    setGoogleNotice(null);
                    setAuthModalOpen(true);
                  }}
                  className="group/btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F2A56]/20 bg-white/80 p-1 pl-2.5 text-[11px] font-semibold whitespace-nowrap text-[#0F2A56] shadow-xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F2A56] hover:bg-white sm:gap-2 sm:pl-3.5 sm:text-xs"
                >
                  <span>Sign In</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2A56] text-white sm:h-6 sm:w-6">
                    <AgencyArrow />
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle menu"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white/80 text-slate-700 backdrop-blur-md sm:h-9 sm:w-9 lg:hidden"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Hover Card Dropdown for Resource Tabs */}
          {activeDropdownData && (
            <div className="pointer-events-none absolute top-full right-0 left-0 z-40 hidden pt-2.5 lg:block">
              <div
                onMouseLeave={() => setOpenDropdown(null)}
                className="pointer-events-auto mx-auto max-w-4xl rounded-[26px] border border-white/75 bg-white/45 p-5 shadow-[0_24px_60px_rgba(15,23,42,0.14)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/45"
              >
                <div className="mb-4 flex items-center justify-between border-b border-slate-200/60 pb-3">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F2A56]/80 uppercase">
                      {activeDropdownData.eyebrow}
                    </p>
                    <h3 className="mt-0.5 font-heading text-base font-semibold text-[#0F172A]">
                      {activeDropdownData.heading}
                    </h3>
                  </div>
                  <Link
                    href={`/resources?track=${activeDropdownData.key}&subtab=notes`}
                    onClick={(e) =>
                      handleProtectedNav(
                        e,
                        `/resources?track=${activeDropdownData.key}&subtab=notes`,
                      )
                    }
                    className="group/btn inline-flex items-center gap-1.5 rounded-full border border-[#0F2A56]/20 bg-white/60 p-1 pl-3 text-[11px] font-semibold text-[#0F2A56] backdrop-blur-md transition-all hover:border-[#0F2A56] hover:bg-white/85"
                  >
                    <span>View All</span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                      <AgencyArrow />
                    </span>
                  </Link>
                </div>

                <div
                  className={[
                    "grid gap-3",
                    activeDropdownData.items.length === 1
                      ? "grid-cols-1 max-w-md"
                      : activeDropdownData.items.length === 2
                        ? "grid-cols-2"
                        : "grid-cols-3",
                  ].join(" ")}
                >
                  {activeDropdownData.items.map((item) => {
                    const cardContent = (
                      <div className="group/btn relative flex items-center gap-3.5 rounded-2xl border border-white/75 bg-white/45 p-2.5 shadow-2xs backdrop-blur-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F2A56]/25 hover:bg-white/65 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
                        <div
                          className={[
                            "relative shrink-0 overflow-hidden rounded-xl border border-white/80 bg-white/60",
                            item.badge === "Playlist"
                              ? "h-14 w-24"
                              : "h-20 w-16",
                          ].join(" ")}
                        >
                          <Image
                            src={item.cover}
                            alt={item.title}
                            fill
                            sizes={item.badge === "Playlist" ? "192px" : "128px"}
                            unoptimized={item.badge === "Playlist"}
                            className={[
                              "object-cover transition-transform duration-300 group-hover/btn:scale-105",
                              item.badge === "Playlist"
                                ? "object-center"
                                : "object-top",
                            ].join(" ")}
                          />
                        </div>
                        <div className="min-w-0 flex-1 pr-6 pb-2">
                          <span className="font-mono text-[9.5px] font-bold tracking-wider text-[#0F2A56]/75 uppercase">
                            {item.badge}
                          </span>
                          <h4 className="truncate font-heading text-[13.5px] font-semibold text-[#0F172A]">
                            {item.title}
                          </h4>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-600">
                            {item.subtitle}
                          </p>
                        </div>
                        <span
                          aria-label={item.ctaLabel}
                          className="absolute right-2.5 bottom-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2A56] text-white shadow-xs transition-transform duration-200 group-hover/btn:scale-105"
                        >
                          <AgencyArrow className="h-2.5 w-2.5" />
                        </span>
                      </div>
                    );

                    return item.external ? (
                      <a
                        key={item.title}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpenDropdown(null)}
                      >
                        {cardContent}
                      </a>
                    ) : (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={(e) => handleProtectedNav(e, item.href)}
                      >
                        {cardContent}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Full-Screen Mobile Menu (Matches Desktop Dropdowns & Links) */}
        {mobileOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-[90] flex flex-col bg-[#F8FAFC]/95 backdrop-blur-2xl lg:hidden"
          >
            {/* Top Bar */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/80 px-5 py-3.5 backdrop-blur-md">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3"
              >
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200/90 bg-[#EFF6FF] shadow-2xs">
                  <Image
                    src="/images/shashank-avatar.png"
                    alt="Shashank Tyagi"
                    fill
                    sizes="72px"
                    unoptimized
                    className="object-cover object-center"
                  />
                </div>
                <div className="flex flex-col justify-center leading-none">
                  <span className="text-[13px] font-bold tracking-[0.09em] text-[#0F2A56] uppercase">
                    THE POLSCIENCE
                  </span>
                  <span className="mt-1 text-[10px] font-medium whitespace-nowrap tracking-tight text-slate-600">
                    From the desk of Shashank Tyagi
                  </span>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-700 shadow-2xs transition-colors hover:text-[#0F2A56]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Navigation Body */}
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="mx-auto flex max-w-lg flex-col gap-3">
                {resourceNavTabs.map((tab) => {
                  const isExpanded = mobileExpandedTab === tab.key;
                  const viewAllHref = `/resources?track=${tab.key}&subtab=notes`;
                  return (
                    <div
                      key={tab.key}
                      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 shadow-2xs"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpandedTab((prev) =>
                            prev === tab.key ? null : tab.key,
                          )
                        }
                        aria-expanded={isExpanded}
                        className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left"
                      >
                        <div>
                          <span className="block font-mono text-[9.5px] font-bold tracking-[0.12em] text-[#0F2A56]/70 uppercase">
                            {tab.eyebrow}
                          </span>
                          <span className="mt-0.5 block font-heading text-base font-semibold text-[#0F172A]">
                            {tab.label}
                          </span>
                        </div>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[#0F2A56]">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 16 16"
                            fill="none"
                            className={[
                              "h-3.5 w-3.5 transition-transform duration-200",
                              isExpanded ? "rotate-180" : "rotate-0",
                            ].join(" ")}
                          >
                            <path
                              d="M4.5 6.25L8 9.75L11.5 6.25"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-slate-100 px-3.5 pt-3 pb-3.5">
                          <div className="mb-3 flex items-center justify-between gap-2 px-0.5">
                            <p className="text-xs font-medium text-slate-500">
                              {tab.heading}
                            </p>
                            <Link
                              href={viewAllHref}
                              onClick={(e) =>
                                handleProtectedNav(e, viewAllHref)
                              }
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#0F2A56]/20 bg-[#EFF6FF]/70 px-2.5 py-1 text-[11px] font-semibold text-[#0F2A56]"
                            >
                              <span>View All</span>
                              <AgencyArrow className="h-2.5 w-2.5" />
                            </Link>
                          </div>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {tab.items.map((item) => {
                              const cardInner = (
                                <div className="relative flex items-center gap-3 rounded-xl border border-slate-200/75 bg-slate-50/70 p-2.5 transition-colors hover:border-[#0F2A56]/25 hover:bg-white">
                                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-white bg-white shadow-2xs">
                                    <Image
                                      src={item.cover}
                                      alt={item.title}
                                      fill
                                      sizes="48px"
                                      className="object-cover object-top"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1 pr-6">
                                    <span className="font-mono text-[9px] font-bold tracking-wider text-[#0F2A56]/75 uppercase">
                                      {item.badge}
                                    </span>
                                    <h4 className="truncate font-heading text-[13px] font-semibold text-[#0F172A]">
                                      {item.title}
                                    </h4>
                                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                                      {item.subtitle}
                                    </p>
                                  </div>
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                                    <AgencyArrow className="h-2.5 w-2.5" />
                                  </span>
                                </div>
                              );

                              return item.external ? (
                                <a
                                  key={item.title}
                                  href={item.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileOpen(false)}
                                >
                                  {cardInner}
                                </a>
                              ) : (
                                <Link
                                  key={item.title}
                                  href={item.href}
                                  onClick={(e) =>
                                    handleProtectedNav(e, item.href)
                                  }
                                >
                                  {cardInner}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="relative isolate rounded-2xl">
                  <div
                    aria-hidden="true"
                    className="animate-glow-tr-bl pointer-events-none absolute -inset-0.5 z-0 rounded-2xl opacity-85 blur-[6px]"
                  />
                  <Link
                    href="/answer-evaluation"
                    onClick={(e) => handleProtectedNav(e, "/answer-evaluation")}
                    className="relative z-10 flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3.5 text-sm font-semibold text-[#0F172A] shadow-2xs"
                  >
                    <span className="inline-flex items-center gap-2">
                      <PenLine className="h-4 w-4 text-[#0F2A56]" />
                      <span>Answer Evaluation</span>
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                      <AgencyArrow className="h-3 w-3" />
                    </span>
                  </Link>
                </div>

                <Link
                  href="/current-tracker"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-3.5 text-sm font-semibold text-[#0F172A] shadow-2xs"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                    </span>
                    <span>Current Tracker</span>
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[#0F2A56]">
                    <AgencyArrow className="h-3 w-3" />
                  </span>
                </Link>

                {/* Mobile Account Section */}
                <div className="mt-2 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
                  {activeUser ? (
                    <>
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-sm font-bold text-white">
                          {activeUser.avatarUrl && !imgError ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={activeUser.avatarUrl}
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
                            {activeUser.email}
                          </p>
                        </div>
                        {/* Plan badge hidden in Free Hobby mode
                        <span className="max-w-[110px] truncate rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F2A56] uppercase">
                          {resolvedPackLabel}
                        </span>
                        */}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <Link
                          href="/profile"
                          onClick={() => setMobileOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2A56]"
                        >
                          <UserIcon className="h-3.5 w-3.5" />
                          <span>User Profile</span>
                        </Link>
                        <Link
                          href="/resources"
                          onClick={() => setMobileOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>My Study Desk</span>
                        </Link>
                        {activeUser.role !== "student" && (
                          <Link
                            href="/admin"
                            onClick={() => setMobileOpen(false)}
                            className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Admin Studio</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            void handleLogout();
                          }}
                          className="col-span-2 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setPendingNext(null);
                        setGoogleNotice(null);
                        setAuthModalOpen(true);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-full border border-[#0F2A56] bg-[#0F2A56] p-1.5 pl-4 text-sm font-semibold text-white"
                    >
                      <span>Sign In</span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                        <AgencyArrow />
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Google-Only Sign In Modal */}
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signin-modal-title"
          onClick={() => setAuthModalOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <div
            ref={authBackdropRef}
            aria-hidden="true"
            style={{
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            className="fixed inset-0 bg-white/10"
          />

          <div
            ref={authCardRef}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-[390px] overflow-hidden rounded-[28px] border border-white/80 bg-white/80 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.2)] backdrop-blur-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Close sign in dialog"
              className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-500 transition-colors hover:bg-white hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white bg-[#EFF6FF] shadow-xs">
                <Image
                  src="/images/shashank-avatar.png"
                  alt="Shashank Tyagi"
                  fill
                  sizes="88px"
                  unoptimized
                  className="object-cover object-center"
                />
              </div>
              <div className="mt-2.5 flex flex-col items-center leading-none">
                <span className="text-[13px] font-bold tracking-[0.09em] text-[#0F2A56] uppercase">
                  THE POLSCIENCE
                </span>
                <span className="mt-1 text-[10.5px] font-medium whitespace-nowrap tracking-tight text-slate-600">
                  From the desk of Shashank Tyagi
                </span>
              </div>

              <h2
                id="signin-modal-title"
                className="mt-5 font-heading text-xl font-semibold tracking-[-0.02em] text-[#0F172A]"
              >
                Continue to THE POLSCIENCE
              </h2>
              <p className="mt-1.5 max-w-[280px] text-xs leading-relaxed text-slate-600">
                Sign in to open courses, PDF books, Current Tracker and Answer
                Evaluation.
              </p>
            </div>

            <div className="mt-5">
              <button
                type="button"
                disabled={googleLoading}
                onClick={handleGoogleSignIn}
                className="group/btn flex w-full cursor-pointer items-center justify-between rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3.5 text-sm font-semibold text-[#0F172A] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] disabled:opacity-60"
              >
                <span className="flex items-center gap-3">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>
                    {googleLoading ? "Connecting..." : "Continue with Google"}
                  </span>
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[#0F2A56] transition-colors group-hover/btn:bg-[#0F2A56] group-hover/btn:text-white">
                  <AgencyArrow />
                </span>
              </button>

              {googleNotice && (
                <p className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/90 px-3 py-2 text-[11px] font-medium text-amber-900">
                  {googleNotice}
                </p>
              )}

              <p className="mt-4 text-center text-[11px] text-slate-500">
                By continuing you agree to the Terms and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
