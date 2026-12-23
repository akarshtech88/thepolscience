"use client";

import Image from "next/image";
import Link from "next/link";

type ResourceTab = "psir" | "ugc" | "gs2";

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

const learningTracks: { label: string; href: string; tab?: ResourceTab }[] = [
  { label: "PSIR Optional", href: "#author-courses", tab: "psir" },
  { label: "UGC NET / JRF", href: "#author-courses", tab: "ugc" },
  { label: "GS Paper 2 · Polity", href: "#author-courses", tab: "gs2" },
  { label: "AI PolScience", href: "#assistant" },
  { label: "Current Tracker", href: "#current-tracker" },
];

const resourceLinks = [
  { label: "8 Year PSIR PYQs", href: "#author-courses", tab: "psir" as const },
  { label: "PSIR Basic Kit", href: "#author-courses", tab: "psir" as const },
  { label: "PSIR Quote Kit", href: "#author-courses", tab: "psir" as const },
  { label: "Unitwise Weightage", href: "#author-courses", tab: "psir" as const },
];

const deskLinks = [
  { label: "Toppers & Stories", href: "#stories", external: false },
  {
    label: "IR Current Affairs",
    href: "https://www.youtube.com/watch?v=oe-8wh9CLrM&list=PLpuxPG4TUOR73q3EkkBu6eaJwDfiqp9tJ",
    external: true,
  },
  { label: "Admin Studio", href: "/admin", external: false },
];

export function Footer() {
  const handleTabSelect = (tab?: ResourceTab) => {
    if (!tab) return;
    window.dispatchEvent(
      new CustomEvent("polscience:select-tab", { detail: tab }),
    );
  };

  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 bg-[#F8FAFC]">
      {/* Footer Background Image from /public/images/footer_bg.webp (matching site bg overlay) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/footer_bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom"
        />
        <div className="absolute inset-0 bg-[#F8FAFC]/70" />
      </div>

      {/* Clean Editorial Footer Layout */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-6 sm:px-8 md:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left: Brand Lockup + Editorial Tagline + CTAs */}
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
                  POLSCIENCE
                </span>
                <span className="mt-1 text-[11px] font-medium text-slate-600">
                  From the desk of Shashank Tyagi
                </span>
              </div>
            </Link>

            <p className="mt-5 max-w-sm font-heading text-xl leading-snug font-normal tracking-[-0.02em] text-[#0F172A]">
              Polity and PSIR Optional, taught for conceptual command.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="#author-courses"
                onClick={() => handleTabSelect("psir")}
                className="group/btn inline-flex items-center gap-2 rounded-full border border-[#0F2A56]/20 bg-white/80 p-1 pl-4 text-xs font-semibold text-[#0F2A56] shadow-2xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F2A56] hover:bg-white"
              >
                <span>Start Learning</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                  <AgencyArrow />
                </span>
              </Link>

              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                104,431+ Students Mentored
              </span>
            </div>
          </div>

          {/* Right: Borderless Editorial Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                Tracks
              </h3>
              <ul className="mt-4 space-y-2.5">
                {learningTracks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={() => handleTabSelect(item.tab)}
                      className="text-[13.5px] font-medium text-slate-700 transition-colors hover:text-[#0F2A56]"
                    >
                      {item.label}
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
                      onClick={() => handleTabSelect(item.tab)}
                      className="text-[13.5px] font-medium text-slate-700 transition-colors hover:text-[#0F2A56]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                Desk
              </h3>
              <ul className="mt-4 space-y-2.5">
                {deskLinks.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13.5px] font-medium text-slate-700 transition-colors hover:text-[#0F2A56]"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-[13.5px] font-medium text-slate-700 transition-colors hover:text-[#0F2A56]"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Hairline Copyright Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-slate-900/10 pt-6 pb-4 text-xs text-slate-600 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} POLSCIENCE · From the desk of Shashank
            Tyagi.
          </p>
          <p className="font-mono text-[10.5px] tracking-wider text-slate-600 uppercase">
            11 Years · UPSC CSE &amp; UGC NET
          </p>
        </div>
      </div>

      {/* Subtle POLSCIENCE Watermark (~14% opacity, sits softly without competing with footer_bg.webp) */}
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
          className="text-center font-heading text-[14.2vw] leading-[0.84] font-semibold tracking-[-0.045em] text-[#0F2A56]/[0.14] uppercase xl:text-[176px]"
        >
          POLSCIENCE
        </p>
      </div>
    </footer>
  );
}
