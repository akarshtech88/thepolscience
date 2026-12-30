"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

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

const learningTracks: { label: string; href: string }[] = [
  { label: "PSIR Optional", href: "/resources?track=psir&subtab=notes" },
  { label: "UGC NET / JRF", href: "/resources?track=ugc&subtab=notes" },
  { label: "GS Paper 2 · Polity", href: "/resources?track=gs2&subtab=notes" },
  { label: "Answer Evaluation", href: "/answer-evaluation" },
  { label: "Current Tracker", href: "/current-tracker" },
];

const resourceLinks: { label: string; href: string }[] = [
  { label: "8 Year PSIR PYQs", href: "/resources?track=psir&subtab=pyqs" },
  { label: "PSIR Basic Kit", href: "/resources?track=psir&subtab=notes" },
  { label: "PSIR Quote Kit", href: "/resources?track=psir&subtab=notes" },
];

const CONTACT_EMAIL = "support@thepolscience.com";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 bg-[#F8FAFC]">
      {/* Footer Background Image */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/footer_bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F8FAFC]/88 via-[#F8FAFC]/74 to-[#F8FAFC]/68" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-6 sm:px-6 md:pt-20 lg:px-8">
        {/* Top Row: Editorial Statement + Columns */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Brand & Editorial Statement */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white bg-[#EFF6FF] shadow-xs">
                <Image
                  src="/images/shashank-avatar.png"
                  alt="Shashank Tyagi"
                  fill
                  sizes="80px"
                  unoptimized
                  className="object-cover object-center"
                />
              </div>
              <div className="flex flex-col justify-center leading-none">
                <span className="text-[13.5px] font-bold tracking-[0.09em] text-[#0F2A56] uppercase">
                  THE POLSCIENCE
                </span>
                <span className="mt-1 text-[11px] font-medium text-slate-600">
                  From the desk of Shashank Tyagi
                </span>
              </div>
            </Link>

            <h2 className="mt-6 max-w-md font-heading text-2xl leading-[1.2] font-normal tracking-[-0.025em] text-[#0F172A] sm:text-[28px]">
              Polity and PSIR Optional, taught for{" "}
              <span className="text-[#0F2A56]">conceptual command.</span>
            </h2>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/resources?track=psir&subtab=notes"
                className="group/btn inline-flex items-center gap-2 rounded-full border border-[#0F2A56]/20 bg-white/90 p-1 pl-4 text-xs font-semibold text-[#0F2A56] shadow-2xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F2A56] hover:bg-white"
              >
                <span>Start Learning</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                  <AgencyArrow />
                </span>
              </Link>

              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                1,04,431+ Students Mentored
              </span>
            </div>
          </div>

          {/* Right Borderless Editorial Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-8">
            <div>
              <h3 className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                Tracks
              </h3>
              <ul className="mt-4 space-y-2.5">
                {learningTracks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-1 text-[13.5px] font-medium text-slate-700 transition-colors hover:text-[#0F2A56]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-70" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                Kits &amp; Notes
              </h3>
              <ul className="mt-4 space-y-2.5">
                {resourceLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-1 text-[13.5px] font-medium text-slate-700 transition-colors hover:text-[#0F2A56]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-70" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                Support
              </h3>
              <div className="mt-4 flex flex-col items-start gap-3">
                <p className="text-xs leading-relaxed text-slate-600">
                  For course access &amp; student queries:
                </p>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=PolScience%20Student%20Query`}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F2A56] transition-colors hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                  <span className="whitespace-nowrap">{CONTACT_EMAIL}</span>
                </a>
                <Link
                  href="/help-support"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] backdrop-blur-sm transition-all hover:border-[#0F2A56]/40 hover:bg-white hover:text-[#0F2A56]"
                >
                  <span>Help &amp; Support</span>
                  <ArrowUpRight className="h-3 w-3 text-[#0F766E]" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline Copyright Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-slate-900/10 pt-6 pb-4 text-xs text-slate-600 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} THE POLSCIENCE · From the desk of
            Shashank Tyagi.
          </p>
          <p className="font-mono text-[10.5px] tracking-wider text-slate-600 uppercase">
            11 Years · UPSC CSE &amp; UGC NET
          </p>
        </div>
      </div>

      {/* Subtle POLSCIENCE Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 mx-auto max-w-7xl overflow-hidden px-4 pt-2 pb-2 select-none"
      >
        <p
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 20%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 20%, transparent 100%)",
          }}
          className="text-center font-heading text-[10.8vw] leading-[0.84] font-semibold tracking-[-0.045em] text-[#0F2A56]/[0.14] uppercase xl:text-[134px]"
        >
          THE POLSCIENCE
        </p>
      </div>
    </footer>
  );
}
