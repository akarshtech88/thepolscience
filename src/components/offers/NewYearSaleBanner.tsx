"use client";

import Image from "next/image";
import Link from "next/link";
import {
  NEW_YEAR_SALE_COURSES,
  NEW_YEAR_SALE_META,
} from "@/lib/offers/newYearSaleData";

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

export function NewYearSaleBanner() {
  return (
    <section
      aria-label="New Year Resolution Sale"
      className="mb-8 rounded-[26px] border border-slate-200/85 bg-white/90 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.05)] backdrop-blur-xl sm:p-6"
    >
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F766E] uppercase">
            {NEW_YEAR_SALE_META.eyebrow} · 65% Off
          </span>
          <span className="rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-0.5 font-mono text-[9.5px] font-bold tracking-wider text-rose-700 uppercase">
            {NEW_YEAR_SALE_META.urgencyLabel}
          </span>
        </div>

        <Link
          href="/courses"
          className="group/btn inline-flex w-fit items-center gap-2 rounded-full border border-[#0F2A56]/20 bg-[#F8FAFC] py-1 pr-1 pl-3.5 text-xs font-semibold text-[#0F2A56] transition-colors hover:border-[#0F2A56] hover:bg-white"
        >
          <span>View Live Courses</span>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2A56] text-white">
            <AgencyArrow />
          </span>
        </Link>
      </div>

      {/* Clean Clickable Course Cards (No Heavy Pill Buttons) */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {NEW_YEAR_SALE_COURSES.map((course) => (
          <a
            key={course.id}
            href={course.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group/btn flex items-center justify-between gap-3.5 rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/80 p-3 pr-3.5 transition-all hover:-translate-y-0.5 hover:border-[#0F2A56]/30 hover:bg-white hover:shadow-xs"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="relative aspect-[3/2] w-32 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-[#1B0938] sm:w-36">
                <Image
                  src={course.image}
                  alt={course.imageAlt}
                  fill
                  sizes="288px"
                  unoptimized
                  className="object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[9.5px] font-bold tracking-wider text-[#0F766E] uppercase">
                  {course.discountBadge} · New Year Sale
                </span>
                <h3 className="mt-0.5 line-clamp-2 font-heading text-[13.5px] leading-snug font-semibold text-[#0F172A] group-hover/btn:text-[#0F2A56]">
                  {course.title}
                </h3>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white text-[#0F2A56] shadow-2xs transition-colors group-hover/btn:border-[#0F2A56] group-hover/btn:bg-[#0F2A56] group-hover/btn:text-white"
            >
              <AgencyArrow />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
