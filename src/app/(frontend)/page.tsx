import type { Metadata } from "next";
import { headers as getHeaders } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { getPayload } from "payload";
import { ArrowRight, PlayCircle } from "lucide-react";

import config from "@/payload.config";
import { Navbar } from "@/components/Navbar";
import { CountUp } from "@/components/home/CountUp";
import { ToppersSection } from "@/components/home/ToppersSection";
import { AboutSection } from "@/components/home/AboutSection";
import { LearningResourcesSection } from "@/components/home/LearningResourcesSection";
import { PracticeDeskSection } from "@/components/home/PracticeDeskSection";
import { StudentMessagesSection } from "@/components/home/StudentMessagesSection";
import { Footer } from "@/components/Footer";
import { ScrollRevealContainer } from "@/components/ui/ScrollRevealContainer";
import { homeStudentThumbnails } from "@/lib/home/homeData";
import {
  getCachedGlobalSeo,
  getCachedHomePage,
} from "@/lib/server/publicCache";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  buildPageMetadata,
  getSiteUrl,
} from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [homeData, seo] = await Promise.all([
    getCachedHomePage().catch(() => null),
    getCachedGlobalSeo("home-page").catch(() => null),
  ]);

  return buildPageMetadata({
    title: seo?.metaTitle || DEFAULT_TITLE,
    description:
      seo?.metaDescription ||
      homeData?.hero?.description ||
      DEFAULT_DESCRIPTION,
    path: "/",
    keywords: seo?.keywords,
    ogImageUrl: seo?.ogImageUrl,
    noIndex: seo?.noIndex,
    isHome: true,
  });
}

export default async function HomePage() {
  const headers = await getHeaders();
  const payloadConfig = await config;
  const payload = await getPayload({ config: payloadConfig });
  const [{ user }, homeData] = await Promise.all([
    payload.auth({ headers }),
    getCachedHomePage(),
  ]);

  const navUser = user
    ? {
        email: user.email,
        name: user.name ?? null,
        avatarUrl: user.avatarUrl ?? null,
        role: user.role ?? null,
        plan: user.plan ?? null,
        createdAt: user.createdAt ?? null,
      }
    : null;

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        name: SITE_NAME,
        url: siteUrl,
        description: DEFAULT_DESCRIPTION,
        founder: {
          "@type": "Person",
          name: "Shashank Tyagi",
          jobTitle: "UPSC PSIR & Polity Mentor",
        },
        contactPoint: {
          "@type": "ContactPoint",
          email: "support@thepolscience.com",
          contactType: "customer support",
        },
      },
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: siteUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar user={navUser} />

      <ScrollRevealContainer>
        <main className="relative">
          {/* 1. Compact Sticky Centered Banner (Not full h-screen, so overlapping sheet peeks below) */}
          <section className="sticky top-0 z-0 flex flex-col items-center justify-center overflow-hidden px-6 pt-28 pb-12 md:pt-32 md:pb-14">
            <Image
              src={homeData.hero.bannerImage}
              alt="PolScience Editorial Banner"
              fill
              sizes="100vw"
              priority
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#F8FAFC]/70" />

            <div className="relative z-10 mx-auto max-w-3xl text-center">
              <div
                data-gsap="hero"
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-1.5 text-[11px] font-semibold tracking-[0.09em] text-[#0F2A56] uppercase shadow-2xs"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                {homeData.hero.badge}
              </div>

              <h1
                data-gsap="hero"
                className="font-heading text-3xl leading-[1.08] font-normal tracking-[-0.03em] text-[#0F172A] sm:text-5xl md:text-[54px]"
              >
                {homeData.hero.heading}
              </h1>

              <p
                data-gsap="hero"
                className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base"
              >
                {homeData.hero.description
                  .split(/(Shashank Tyagi(?:\s+Sir)?)/g)
                  .map((part, idx) =>
                    part.startsWith("Shashank Tyagi") ? (
                      <span key={idx} className="whitespace-nowrap">
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
              </p>

              <div
                data-gsap="hero"
                className="mt-6 flex flex-wrap items-center justify-center gap-3"
              >
                {homeData.hero.primaryCtaHref.startsWith("http") ? (
                  <a
                    href={homeData.hero.primaryCtaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#0F2A56] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#163A75]"
                  >
                    {homeData.hero.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    href={homeData.hero.primaryCtaHref}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0F2A56] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#163A75]"
                  >
                    {homeData.hero.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {homeData.hero.secondaryCtaHref.startsWith("http") ? (
                  <a
                    href={homeData.hero.secondaryCtaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/95 px-6 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-white"
                  >
                    <PlayCircle className="h-4 w-4 text-[#0F2A56]" />
                    {homeData.hero.secondaryCtaLabel}
                  </a>
                ) : (
                  <Link
                    href={homeData.hero.secondaryCtaHref}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/95 px-6 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-white"
                  >
                    <PlayCircle className="h-4 w-4 text-[#0F2A56]" />
                    {homeData.hero.secondaryCtaLabel}
                  </Link>
                )}
              </div>
            </div>

            {/* Unified Single-Card Counter Stats (Matches Reference Image) */}
            <div
              data-gsap="hero"
              className="relative z-10 mt-8 flex w-full max-w-2xl flex-col divide-y divide-slate-200 rounded-2xl border border-slate-200/90 bg-white/95 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur-md sm:flex-row sm:items-center sm:divide-x sm:divide-y-0"
            >
            <div className="flex flex-1 items-start justify-between gap-2 px-3.5 py-3 sm:items-center sm:gap-4 sm:px-5 sm:py-3.5">
              <div className="flex min-w-0 items-start gap-2 sm:items-center sm:gap-3">
                <div className="flex shrink-0 -space-x-2 pt-0.5 sm:pt-0">
                  {homeStudentThumbnails.map((thumb, idx) => (
                    <div
                      key={thumb.src}
                      className={[
                        "relative h-6 w-6 shrink-0 overflow-hidden rounded-full border-2 border-white bg-slate-100 shadow-2xs sm:h-9 sm:w-9",
                        idx >= 3 ? "hidden sm:block" : "",
                      ].join(" ")}
                    >
                      <Image
                        src={thumb.src}
                        alt={thumb.alt}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 sm:h-2 sm:w-2" />
                    <span className="whitespace-nowrap font-mono text-[9px] leading-tight font-semibold tracking-[0.03em] text-[#0F2A56] uppercase sm:text-[10px] sm:tracking-[0.08em]">
                      LIVE · Students Mentored
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] leading-tight font-medium text-slate-500 sm:text-[11px]">
                    and counting — online &amp; offline
                  </p>
                </div>
              </div>

              <CountUp
                end={homeData.hero.studentsCount}
                className="shrink-0 font-heading text-lg leading-none font-semibold tracking-tight text-[#0F172A] tabular-nums sm:text-[26px]"
              />
            </div>

            <div className="flex items-center justify-between px-3.5 py-3 sm:w-48 sm:flex-col sm:items-start sm:justify-center sm:px-5 sm:py-3.5">
              <span className="font-mono text-[9.5px] font-semibold tracking-[0.06em] text-slate-500 uppercase sm:text-[10px] sm:tracking-[0.08em]">
                UPSC Mentorship
              </span>
              <div className="flex items-baseline gap-1.5">
                <CountUp
                  end={homeData.hero.yearsCount}
                  className="font-heading text-lg font-semibold tracking-tight text-[#0F172A] tabular-nums sm:text-[26px]"
                />
                <span className="text-xs font-semibold text-[#0F2A56]">
                  Years
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Top-Rounded Overlapping Sheet: Scrolls Over the Fixed Banner with sticky geo_bgbanner.webp */}
        <div className="relative z-10 overflow-x-clip rounded-t-[32px] border-t border-slate-200/90 bg-[#F8FAFC] shadow-[0_-20px_50px_rgba(15,23,42,0.08)] md:rounded-t-[44px]">
          {/* Sticky viewport-sized background so it never stretches and covers every section after the banner */}
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-0 z-0 -mb-[100vh] h-screen w-full overflow-hidden rounded-t-[32px] md:rounded-t-[44px]"
          >
            <Image
              src="/images/banner/geo_bgfull.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#F8FAFC]/87" />
          </div>

          <div className="relative z-10">
            <ToppersSection
              eyebrow={homeData.toppers.eyebrow}
              heading={homeData.toppers.heading}
              description={homeData.toppers.description}
              rankers={homeData.toppers.rankers}
              stories={homeData.toppers.stories}
            />

            {/* Apple-Grade About Section */}
            <AboutSection
              portraitSrc={homeData.about.portraitSrc}
              portraitAlt={homeData.about.portraitAlt}
              roleLabel={homeData.about.roleLabel}
              name={homeData.about.name}
              experienceValue={homeData.about.experienceValue}
              experienceLabel={homeData.about.experienceLabel}
              eyebrow={homeData.about.eyebrow}
              headingLead={homeData.about.headingLead}
              headingHighlight={homeData.about.headingHighlight}
              paragraphs={homeData.about.paragraphs}
              credentials={homeData.about.credentials}
            />

            {/* Learning Resources & Courses Section */}
            <LearningResourcesSection
              isAuthenticated={Boolean(user)}
              eyebrow={homeData.resources.eyebrow}
              heading={homeData.resources.heading}
              description={homeData.resources.description}
              psirPapers={homeData.resources.psirPapers}
              psirKits={homeData.resources.psirKits}
              ugcResources={homeData.resources.ugcResources}
              gs2Resources={homeData.resources.gs2Resources}
            />

            {/* Practice & Daily Preparation Showcase */}
            <PracticeDeskSection isAuthenticated={Boolean(user)} />

            {/* Student Messages to Shashank Sir */}
            <StudentMessagesSection
              heading={homeData.messages.heading}
              messages={homeData.messages.items}
            />

            <Footer />
          </div>
        </div>
      </main>
      </ScrollRevealContainer>
    </div>
  );
}
