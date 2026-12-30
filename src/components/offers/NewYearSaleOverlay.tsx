"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import {
  NEW_YEAR_SALE_COURSES,
  NEW_YEAR_SALE_META,
} from "@/lib/offers/newYearSaleData";

const SESSION_KEY = "polscience_ny_sale_modal_seen_v1";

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

export function NewYearSaleOverlay() {
  const [modalOpen, setModalOpen] = useState(false);
  const [pillDismissed, setPillDismissed] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);

  // Hide badge and pause timer while PolSciencePageLoader is mounted
  useEffect(() => {
    const check = () => {
      setIsPageLoading(
        Boolean(document.querySelector('[data-polscience-loader="true"]')),
      );
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // Auto-open modal 4 seconds after landing (once per session)
  useEffect(() => {
    if (isPageLoading) return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setModalOpen(true);
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [isPageLoading]);

  // Lock body scroll & close on Escape when modal is open
  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen]);

  return (
    <>
      {/* Persistent Bottom-Right Floating Sale Pill */}
      {!isPageLoading && !modalOpen && !pillDismissed && (
        <div className="fixed right-3 bottom-3 z-[85] max-w-[calc(100vw-1.5rem)] sm:right-6 sm:bottom-6">
          <div className="relative isolate rounded-full">
            <div
              aria-hidden="true"
              className="animate-glow-tr-bl pointer-events-none absolute -inset-1 z-0 rounded-full opacity-85 blur-md"
            />
            <div className="relative z-10 flex items-center gap-2 rounded-full border border-white/90 bg-white/95 py-1.5 pr-2.5 pl-2 shadow-[0_14px_38px_rgba(15,23,42,0.16)] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="flex cursor-pointer items-center gap-2.5 text-left"
              >
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-[#EFF6FF]">
                  <Image
                    src="/images/shashank-avatar.png"
                    alt="Shashank Tyagi"
                    fill
                    sizes="36px"
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 pr-1 leading-tight">
                  <span className="block font-mono text-[9.5px] font-bold tracking-wider text-rose-700 uppercase">
                    65% Off · Ending Tomorrow
                  </span>
                  <p className="mt-0.5 truncate font-heading text-[12.5px] font-semibold text-[#0F172A] sm:text-[13px]">
                    New Year&apos;s PSIR Live Sale
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPillDismissed(true)}
                aria-label="Hide offer badge"
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4-Second Responsive Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New Year's Resolution Sale — PSIR Optional Courses"
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#0F172A]/60 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-[24px] border border-white/85 bg-[#F8FAFC] p-4 shadow-[0_32px_90px_rgba(15,23,42,0.35)] sm:overflow-hidden sm:rounded-[26px] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close offer modal"
              className="absolute top-3.5 right-3.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-[#0F172A] sm:top-4 sm:right-4"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Minimal Header */}
            <div className="pr-10">
              <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-rose-700 uppercase sm:text-[10px]">
                {NEW_YEAR_SALE_META.eyebrow} · {NEW_YEAR_SALE_META.urgencyLabel}
              </p>
              <h2 className="mt-1 font-heading text-lg leading-tight font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
                PSIR Optional Live Batches — 65% Off
              </h2>
            </div>

            {/* Compact Two-Card Grid */}
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              {NEW_YEAR_SALE_COURSES.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
                >
                  <a
                    href={course.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-[3/2] w-full overflow-hidden border-b border-slate-200/80 bg-[#1B0938]"
                  >
                    <Image
                      src={course.image}
                      alt={course.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, 360px"
                      className="object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </a>

                  <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                    <h3 className="font-heading text-sm leading-snug font-semibold text-[#0F172A] sm:text-[15px]">
                      {course.title}
                    </h3>

                    <a
                      href={course.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/btn mt-3 inline-flex w-full items-center justify-between rounded-full bg-[#0F2A56] py-1.5 pr-1.5 pl-4 text-xs font-semibold text-white transition-colors hover:bg-[#163A75]"
                    >
                      <span>{course.ctaLabel}</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                        <AgencyArrow />
                      </span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
