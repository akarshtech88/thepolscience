"use client";

import Image from "next/image";
import {
  NEW_YEAR_SALE_COURSES,
  NEW_YEAR_SALE_META,
} from "@/lib/offers/newYearSaleData";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";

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

export function NewYearSaleSection() {
  return (
    <section
      id="new-year-sale"
      data-gsap="reveal"
      className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-14 lg:px-8"
    >
      {/* Editorial Header */}
      <div
        data-gsap="blur-reveal"
        className="flex flex-col justify-between gap-2.5 border-b border-slate-200/80 pb-5 md:flex-row md:items-end md:gap-4 md:pb-8"
      >
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <SectionEyebrow tone="teal">
              {NEW_YEAR_SALE_META.eyebrow}
            </SectionEyebrow>
            <span className="rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-rose-700 uppercase">
              {NEW_YEAR_SALE_META.urgencyLabel}
            </span>
          </div>
          <SectionHeading as="h1" size="xl" className="mt-2">
            Live PSIR Optional Courses
          </SectionHeading>
        </div>

        <Paragraph size="sm" className="max-w-md md:text-right">
          {NEW_YEAR_SALE_META.discountLabel}. Includes{" "}
          <span className="font-semibold text-[#0F172A]">
            {NEW_YEAR_SALE_META.kitLabel}
          </span>
          .
        </Paragraph>
      </div>

      {/* Horizontal Split-Row Editorial Showcase (Tight & Thumb-Friendly on Mobile) */}
      <div className="divide-y divide-slate-200/80">
        {NEW_YEAR_SALE_COURSES.map((course, idx) => (
          <article
            key={course.id}
            className="grid grid-cols-1 items-center gap-4 py-6 sm:gap-6 sm:py-8 lg:grid-cols-12 lg:gap-10 lg:py-10"
          >
            {/* Left: Crisp Uncropped 3:2 Banner */}
            <div className="lg:col-span-5">
              <a
                href={course.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-[3/2] w-full overflow-hidden rounded-[18px] border border-slate-200/85 bg-[#1B0938] shadow-[0_12px_32px_rgba(15,23,42,0.09)] transition-transform duration-300 hover:-translate-y-0.5 sm:rounded-[22px]"
              >
                <Image
                  src={course.image}
                  alt={course.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </a>
            </div>

            {/* Right: Open Editorial Course Details */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="font-mono text-xs font-bold text-slate-400">
                  0{idx + 1}
                </span>
                <span className="h-3 w-px bg-slate-300" />
                <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#0F766E] uppercase sm:text-[10.5px]">
                  {course.badge}
                </span>
                <span className="rounded-full border border-[#0F2A56]/15 bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F2A56]">
                  {course.discountBadge}
                </span>
              </div>

              <h2 className="mt-2 font-heading text-xl leading-snug font-semibold tracking-tight text-[#0F172A] sm:mt-3 sm:text-[28px]">
                {course.title}
              </h2>
              <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-slate-600 sm:mt-2 sm:text-[15px]">
                {course.subtitle}
              </p>

              {/* Compact Highlights */}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-y border-slate-200/75 py-3 sm:mt-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-4">
                {course.highlights.map((item) => (
                  <div key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" />
                    <span className="text-xs leading-snug font-medium text-slate-700">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              {/* Faculty Lockup + CTA Side-by-Side Row on Mobile & Desktop */}
              <div className="mt-4 flex flex-row items-center justify-between gap-2.5 sm:mt-6 sm:gap-4">
                <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-[#EFF6FF] sm:h-8 sm:w-8">
                    <Image
                      src="/images/shashank-avatar.png"
                      alt="Shashank Tyagi"
                      fill
                      sizes="32px"
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-xs font-semibold text-[#0F172A]">
                      Shashank Tyagi
                    </p>
                    <p className="truncate text-[10px] text-slate-500 sm:text-[10.5px]">
                      Faculty · PSIR Optional
                    </p>
                  </div>
                </div>

                <a
                  href={course.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/btn inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0F2A56] py-1.5 pr-1.5 pl-3.5 text-[11.5px] font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#163A75] sm:gap-2.5 sm:py-2 sm:pr-2 sm:pl-5 sm:text-xs"
                >
                  <span>{course.ctaLabel}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                    <AgencyArrow />
                  </span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
