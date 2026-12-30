import Image from "next/image";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";
import type { AboutCredential } from "@/lib/home/homeData";

interface AboutSectionProps {
  portraitSrc: string;
  portraitAlt: string;
  roleLabel: string;
  name: string;
  experienceValue: string;
  experienceLabel: string;
  eyebrow: string;
  headingLead: string;
  headingHighlight: string;
  paragraphs: string[];
  credentials: AboutCredential[];
}

export function AboutSection({
  portraitSrc,
  portraitAlt,
  roleLabel,
  name,
  experienceValue,
  experienceLabel,
  eyebrow,
  headingLead,
  headingHighlight,
  paragraphs,
  credentials,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      data-gsap="reveal"
      className="mx-auto max-w-7xl border-t border-slate-200/80 px-4 pt-10 pb-14 sm:px-6 md:pt-12 md:pb-20 lg:px-8"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:items-stretch lg:gap-16">
        {/* Left: Editorial Portrait with Progressive Bottom Blur & Direct Overlay */}
        <div className="lg:col-span-5">
          <div className="group relative h-full min-h-[440px] w-full overflow-hidden rounded-[28px] sm:min-h-[480px] lg:min-h-[520px]">
            <Image
              src={portraitSrc}
              alt={portraitAlt}
              fill
              sizes="(max-width: 1024px) 92vw, 440px"
              className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.015]"
            />

            {/* Progressive Bottom Blur Layer (Compact so jacket & tie stay visible) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] backdrop-blur-md [mask-image:linear-gradient(to_top,black_22%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_top,black_22%,transparent_100%)]"
            />

            {/* Atmospheric Ink Scrim for Effortless Contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] bg-gradient-to-t from-[#091428]/88 via-[#091428]/38 to-transparent"
            />

            {/* Content Directly Over Blurred Image (No Card) */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
              <div className="flex items-end justify-between gap-4 border-t border-white/20 pt-3.5">
                <div>
                  <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-sky-200/90 uppercase">
                    {roleLabel}
                  </p>
                  <h3 className="mt-1 font-heading text-2xl font-medium tracking-[-0.02em] text-white sm:text-[26px]">
                    {name}
                  </h3>
                </div>

                <div className="text-right">
                  <span className="block font-heading text-lg font-medium tracking-tight text-white tabular-nums sm:text-xl">
                    {experienceValue}
                  </span>
                  <span className="block font-mono text-[9px] tracking-[0.14em] text-slate-300 uppercase">
                    {experienceLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Editorial Narrative & Architectural Credential Ledger */}
        <div className="lg:col-span-7">
          <div data-gsap="blur-reveal">
            <div className="flex items-center gap-3">
              <span className="bg-brand/40 h-px w-8" />
              <SectionEyebrow>{eyebrow}</SectionEyebrow>
            </div>
          </div>

          <SectionHeading
            size="xl"
            className="mt-4 font-normal md:text-[46px]"
          >
            {headingLead}
            <span className="text-brand">{headingHighlight}</span>
          </SectionHeading>

          <div className="mt-6 max-w-xl space-y-4">
            {paragraphs.map((text, idx) => (
              <Paragraph key={idx} size="md">
                {text}
              </Paragraph>
            ))}
          </div>

          {/* Architectural Credential Ledger — No Icons, No Boxy Cards */}
          <div
            data-gsap="stagger"
            className="mt-10 grid divide-y divide-slate-200/90 border-y border-slate-200/90 sm:grid-cols-2 sm:divide-x sm:divide-y-0"
          >
            {credentials.map((item, idx) => (
              <div
                key={item.index}
                data-gsap-item
                className={`py-6 ${
                  idx === 0 ? "sm:pr-8" : "sm:pl-8"
                }`}
              >
                <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.16em] text-slate-400 uppercase">
                  <span className="font-semibold text-[#0F2A56]">
                    {item.index}
                  </span>
                  <span className="text-slate-300">/</span>
                  <span>{item.category}</span>
                </div>

                <h3 className="mt-2.5 font-heading text-xl font-medium tracking-[-0.015em] text-[#0F172A]">
                  {item.title}
                </h3>

                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-5 font-mono text-[11px] tracking-[0.04em] text-slate-400">
            * Student count reflects online and offline batches combined.
          </p>
        </div>
      </div>
    </section>
  );
}
