"use client";

import Link from "next/link";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";

interface PracticeDeskSectionProps {
  isAuthenticated?: boolean;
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

export function PracticeDeskSection({
  isAuthenticated = false,
}: PracticeDeskSectionProps) {
  const handleProtectedClick = (e: React.MouseEvent, href: string) => {
    if (isAuthenticated) return;
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("polscience:open-auth", { detail: { next: href } }),
    );
  };

  return (
    <section
      id="practice-desk"
      data-gsap="reveal"
      className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-22 lg:px-8"
    >
      <div
        data-gsap="blur-reveal"
        className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
      >
        <div className="max-w-2xl">
          <SectionEyebrow>Practice &amp; Daily Preparation</SectionEyebrow>
          <SectionHeading as="h2" size="lg" className="mt-2">
            From reading notes to{" "}
            <span className="text-[#0F2A56]">Mains-ready answers.</span>
          </SectionHeading>
        </div>
        <Paragraph size="sm" className="max-w-md">
          Evaluate handwritten answers on Shashank Tyagi Sir&apos;s framework,
          read daily UPSC editorials, and drill PYQs in one place.
        </Paragraph>
      </div>

      {/* Pinterest-style Editorial Pin Grid (Answer Evaluation centered with infinite glow) */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Pin 1 (Left): Follow Current Tracker */}
        <Link
          href="/current-tracker"
          onClick={(e) => handleProtectedClick(e, "/current-tracker")}
          className="group/btn flex flex-col overflow-hidden rounded-[26px] border border-slate-200/85 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.045)] transition-all duration-200 hover:border-[#0F2A56]/35 hover:shadow-[0_20px_44px_rgba(15,42,86,0.1)]"
        >
          {/* Visual Preview: Newspaper Editorial Brief Card */}
          <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-200/70 bg-[#F3F6FB] p-5 transition-colors duration-200 group-hover/btn:bg-[#EEF3FA]">
            <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F2A56]">
                  PSIR Paper II · IR
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Daily Brief
                </span>
              </div>

              <p className="mt-2.5 font-heading text-[13.5px] leading-snug font-semibold text-[#0F172A]">
                India&apos;s Multi-Alignment &amp; Global South Diplomacy
              </p>

              <div className="mt-2.5 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2">
                <p className="font-mono text-[9px] font-bold tracking-wider text-amber-800 uppercase">
                  Core Debate
                </p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-700">
                  Strategic autonomy vs. issue-based coalitions in a multipolar
                  order.
                </p>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  Kautilya
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  Morgenthau
                </span>
                <span className="ml-auto font-mono text-[9.5px] font-semibold text-[#0F2A56]">
                  Expected Q →
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-6">
            <div>
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                01 · The Hindu · Indian Express · PIB
              </span>
              <h3 className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-[#0F172A]">
                Follow Current Tracker
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Daily UPSC-filtered editorials split into PSIR &amp; GS tabs —
                with 5 crisp bullets, thinker linkages, and expected Mains
                questions.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-center border-t border-slate-100 pt-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0F2A56]/20 bg-[#F8FAFC] p-1 pl-3.5 text-xs font-semibold text-[#0F2A56] transition-colors group-hover/btn:border-[#0F2A56] group-hover/btn:bg-white">
                <span>Read Today&apos;s Briefs</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                  <AgencyArrow />
                </span>
              </span>
            </div>
          </div>
        </Link>

        {/* Pin 2 (Center): Get My Answer Checked — Outer Glow Only (Top-Right to Bottom-Left) */}
        <div className="relative isolate rounded-[26px]">
          {/* Soft Outer Blurred Glow Halo moving Top-Right -> Bottom-Left continuously */}
          <div
            aria-hidden="true"
            className="animate-glow-tr-bl pointer-events-none absolute -inset-1.5 z-0 rounded-[32px] opacity-90 blur-md"
          />

          <Link
            href="/answer-evaluation"
            onClick={(e) => handleProtectedClick(e, "/answer-evaluation")}
            className="group/btn relative z-10 flex h-full flex-col overflow-hidden rounded-[26px] border border-slate-200/85 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.045)] transition-all duration-200 hover:border-[#0F2A56]/35 hover:shadow-[0_20px_44px_rgba(15,42,86,0.1)]"
          >
            {/* Visual Preview: Ruled Mains Sheet + Rubric Scorecard */}
            <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-200/70 bg-[#F3F6FB] p-5 transition-colors duration-200 group-hover/btn:bg-[#EEF3FA]">
              <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                    PSIR Paper I · 15M
                  </span>
                  <span className="rounded-full bg-[#0F2A56] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white">
                    11.5 / 15
                  </span>
                </div>

                {/* Ruled Answer Sheet Excerpt */}
                <div className="mt-2.5 rounded-xl border border-slate-100 bg-[#FAFCFF] px-3 py-2">
                  <p className="text-[11px] leading-relaxed text-slate-700 italic">
                    &ldquo;Ambedkar viewed political democracy as incomplete
                    without social &amp; economic democracy...&rdquo;
                  </p>
                  <p className="mt-1 font-mono text-[9.5px] font-semibold text-emerald-700">
                    ✓ Cited States &amp; Minorities (1947)
                  </p>
                </div>

                {/* Mini Mark Split Bar */}
                <div className="mt-3 grid grid-cols-3 gap-1.5 text-center font-mono text-[9.5px]">
                  <div className="rounded-lg bg-[#EFF6FF] py-1 text-[#0F2A56]">
                    Intro <span className="font-bold">2.5/3</span>
                  </div>
                  <div className="rounded-lg bg-[#EFF6FF] py-1 text-[#0F2A56]">
                    Body <span className="font-bold">6.5/8</span>
                  </div>
                  <div className="rounded-lg bg-[#EFF6FF] py-1 text-[#0F2A56]">
                    Conc <span className="font-bold">2.5/4</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                  02 · Answer Evaluation
                </span>
                <h3 className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-[#0F172A]">
                  Get My Answer Checked
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Upload a photo/PDF of your handwritten sheet or type directly.
                  Graded strictly on Shashank Tyagi Sir&apos;s Mains Framework.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-center border-t border-slate-200/60 pt-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#0F2A56]/20 bg-[#F8FAFC] p-1 pl-3.5 text-xs font-semibold text-[#0F2A56] transition-colors group-hover/btn:border-[#0F2A56] group-hover/btn:bg-white">
                  <span>Upload or Type Answer</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                    <AgencyArrow />
                  </span>
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Pin 3 (Right): Study Desk PYQs & Quote Flashcards */}
        <Link
          href="/resources?track=psir&subtab=pyqs"
          onClick={(e) =>
            handleProtectedClick(e, "/resources?track=psir&subtab=pyqs")
          }
          className="group/btn flex flex-col overflow-hidden rounded-[26px] border border-slate-200/85 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.045)] transition-all duration-200 hover:border-[#0F2A56]/35 hover:shadow-[0_20px_44px_rgba(15,42,86,0.1)]"
        >
          {/* Visual Preview: Stacked Quote Flashcard + PYQ Deck */}
          <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-200/70 bg-[#F3F6FB] p-5 transition-colors duration-200 group-hover/btn:bg-[#EEF3FA]">
            <div className="relative w-full">
              {/* Back Stacked Card */}
              <div
                aria-hidden="true"
                className="absolute inset-x-3 -top-2 h-full rounded-2xl border border-slate-200/80 bg-white/75"
              />
              {/* Front Quote Card */}
              <div className="relative w-full rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F2A56]">
                    2026 PYQ · Paper I
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    Quote Kit
                  </span>
                </div>
                <p className="mt-3 font-heading text-[14px] leading-snug font-semibold text-[#0F172A]">
                  &ldquo;Will, not force, is the basis of the state.&rdquo;
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Positive Liberalism · State &amp; Liberty
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
                  <span className="font-semibold text-[#0F2A56]">
                    — T. H. Green
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    PYQs · Flashcards · MCQs
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-6">
            <div>
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F2A56]/75 uppercase">
                03 · PSIR · UGC NET · GS II
              </span>
              <h3 className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-[#0F172A]">
                Revise PYQs &amp; Quote Kits
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Drill UPSC PYQ structures, verbatim scholar-quote flashcards,
                and unit-wise MCQs extracted directly from Shashank Tyagi
                Sir&apos;s books.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-center border-t border-slate-200/60 pt-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0F2A56]/20 bg-[#F8FAFC] p-1 pl-3.5 text-xs font-semibold text-[#0F2A56] transition-colors group-hover/btn:border-[#0F2A56] group-hover/btn:bg-white">
                <span>Open Practice Desk</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                  <AgencyArrow />
                </span>
              </span>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
