"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  Hash,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { NavbarUser } from "@/components/Navbar";
import { ClassNotesPricingModal } from "@/components/ClassNotesPricingModal";
import type { ActiveUserPackSummary } from "@/lib/ai-polscience/types";

function formatDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function UserProfileClient({
  user,
  activeUserPacks = [],
}: {
  user: NavbarUser;
  activeUserPacks?: ActiveUserPackSummary[];
}) {
  const router = useRouter();
  const [pricingOpen, setPricingOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      const card = el.querySelector("[data-profile-card]");
      const items = el.querySelectorAll("[data-profile-item]");
      if (card) {
        gsap.fromTo(
          card,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      }
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { y: 20, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            delay: 0.12,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  const displayName = user.name || user.email.split("@")[0] || "Aspirant";
  const initial = displayName.charAt(0).toUpperCase();

  const subscriptionLabel =
    activeUserPacks.length > 0
      ? activeUserPacks.map((p) => p.packName).join(" · ")
      : user.plan === "pro"
        ? "PSIR Pro Pack"
        : "Free Foundation";

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const infoRows = [
    { icon: Mail, label: "Gmail / Email", value: user.email },
    {
      icon: Calendar,
      label: "Joined Date",
      value: formatDate(user.createdAt),
    },
    {
      icon: Clock,
      label: "Last Active",
      value: formatDate(user.updatedAt || user.createdAt),
    },
    {
      icon: ShieldCheck,
      label: "Auth Provider",
      value: user.authProvider === "google" ? "Google OAuth" : "Email",
    },
    {
      icon: Sparkles,
      label: "Subscription Plan",
      value: subscriptionLabel,
    },
    {
      icon: Hash,
      label: "Account ID",
      value: user.id ? `#${String(user.id)}` : "—",
    },
  ];

  return (
    <div ref={containerRef} className="min-h-screen px-4 pt-10 pb-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/resources"
            className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-4 py-2 text-xs font-semibold text-[#0F2A56] shadow-2xs backdrop-blur-xl hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Study Desk</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-white/85 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Main Profile Card */}
        <div
          data-profile-card
          className="overflow-hidden rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur-2xl sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-5 border-b border-slate-200/75 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-2xl font-bold text-white shadow-md">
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
                <span className="absolute right-0.5 bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-2xl font-semibold text-[#0F172A]">
                    {displayName}
                  </h1>
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F2A56] uppercase">
                    {user.role || "student"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{user.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/resources"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F2A56] hover:bg-slate-50"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Open Study Desk</span>
              </Link>
              {activeUserPacks.length === 0 && user.plan !== "pro" && (
                <button
                  type="button"
                  onClick={() => setPricingOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F2A56] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A75]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Upgrade Plan</span>
                </button>
              )}
            </div>
          </div>

          {/* All User Details Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {infoRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  data-profile-item
                  className="flex items-start gap-3 rounded-2xl border border-slate-200/75 bg-white/75 p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F2A56]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      {row.label}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-[#0F172A]">
                      {row.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Packs & Question Credits */}
          <div className="mt-6 border-t border-slate-200/75 pt-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56] uppercase">
                  Active Packs &amp; Question Credits
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Each programme uses its own active pack balance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPricingOpen(true)}
                className="cursor-pointer rounded-full border border-[#0F2A56]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F2A56] hover:bg-[#0F2A56] hover:text-white"
              >
                {activeUserPacks.length > 0 ? "Buy More Packs" : "See Packs"}
              </button>
            </div>

            {activeUserPacks.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeUserPacks.map((pack) => (
                  <div
                    key={pack.id}
                    data-profile-item
                    className="rounded-2xl border border-slate-200/80 bg-white/85 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {pack.packName}
                      </span>
                      <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[9.5px] font-bold text-[#0F2A56] uppercase">
                        {pack.kind === "daily_programme"
                          ? "Daily Programme"
                          : pack.kind === "notes"
                            ? "Class Notes"
                            : "Pay Per Question"}
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-xs font-semibold text-[#0F2A56]">
                      {pack.questionsRemaining} / {pack.questionsTotal} questions left
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {pack.expiresAt
                        ? `Valid until ${formatDate(pack.expiresAt)}`
                        : "No expiry"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white/60 p-4 text-xs text-slate-500">
                No active evaluation pack yet. Click <strong>See Packs</strong> to unlock AI PolScience evaluations.
              </div>
            )}
          </div>
        </div>
      </div>

      <ClassNotesPricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        onPurchased={() => router.refresh()}
      />
    </div>
  );
}
