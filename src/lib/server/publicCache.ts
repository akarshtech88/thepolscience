import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import config from "@/payload.config";
import { ensureAiPolScienceSeeded } from "@/lib/ai-polscience/seed";
import {
  homeAboutData,
  homeLearningResourcesData,
  homeStudentMessagesData,
  homeToppersData,
  type FolderCardItem,
} from "@/lib/home/homeData";
import {
  resourceTracksData,
  type ResourceTrack,
  type TrackContent,
} from "@/data/resourcesData";
import type {
  AiPolScienceHubContent,
  PublicAnswerQuestion,
  PublicAnswerTopic,
  PublicDailyScheduleItem,
  PublicPackItem,
} from "@/lib/ai-polscience/types";

export const DEFAULT_PUBLIC_REVALIDATE_SECONDS = 60;

/**
 * Common ISR/server-cache wrapper for shared non-user data across all pages.
 * Never use for user-specific auth, packs, or submissions.
 */
export function createPublicCache<T>(
  keyParts: string[],
  fetcher: () => Promise<T>,
  options?: { revalidate?: number; tags?: string[] },
) {
  return unstable_cache(fetcher, keyParts, {
    revalidate: options?.revalidate ?? DEFAULT_PUBLIC_REVALIDATE_SECONDS,
    ...(options?.tags ? { tags: options.tags } : {}),
  });
}

function getTodayKolkataYYYYMMDD(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
}

function toKolkataYYYYMMDD(dateInput: string): string {
  return new Date(dateInput).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
}

export const getCachedActivePacks = createPublicCache<PublicPackItem[]>(
  ["public-active-packs"],
  async () => {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    const packsRes = await payload.find({
      collection: "packs",
      where: { isActive: { equals: true } },
      sort: "sortOrder",
      limit: 50,
      overrideAccess: true,
    });

    return packsRes.docs.map((p) => ({
      id: String(p.id),
      name: p.name,
      kind: p.kind as "pay_per_question" | "daily_programme" | "notes",
      description: p.description ?? null,
      priceInr: p.priceInr,
      questionCount: p.questionCount ?? 0,
      validityDays: p.validityDays ?? 30,
      programmeStart: p.programmeStart ?? null,
      programmeEnd: p.programmeEnd ?? null,
      badge: p.badge ?? null,
      sortOrder: p.sortOrder ?? 0,
    }));
  },
  { tags: ["packs"] },
);

export const getCachedAiPolScienceCatalog = createPublicCache(
  ["ai-polscience-public-catalog"],
  async () => {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    await ensureAiPolScienceSeeded(payload);

    const todayKolkata = getTodayKolkataYYYYMMDD();

    const [topicsRes, questionsRes, scheduleRes, publicPacks] =
      await Promise.all([
        payload.find({
          collection: "answer-topics",
          sort: "sortOrder",
          limit: 100,
          overrideAccess: true,
        }),
        payload.find({
          collection: "answer-questions",
          where: { isActive: { equals: true } },
          limit: 1000,
          overrideAccess: true,
        }),
        payload.find({
          collection: "daily-schedule",
          sort: "date",
          limit: 200,
          depth: 1,
          overrideAccess: true,
        }),
        getCachedActivePacks(),
      ]);

    const publicQuestions: PublicAnswerQuestion[] = questionsRes.docs.map(
      (q) => {
        const topicId =
          typeof q.topic === "object" && q.topic !== null
            ? String(q.topic.id)
            : String(q.topic);
        return {
          id: String(q.id),
          track: q.track as "psir" | "gs2",
          topicId,
          questionText: q.questionText,
          paper: q.paper,
          maxMarks: q.maxMarks,
          wordLimit: q.wordLimit,
        };
      },
    );

    const publicTopics: PublicAnswerTopic[] = topicsRes.docs.map((t) => {
      const tid = String(t.id);
      return {
        id: tid,
        track: t.track as "psir" | "gs2",
        label: t.label,
        sortOrder: t.sortOrder ?? 0,
        questions: publicQuestions.filter((q) => q.topicId === tid),
      };
    });

    const questionById = new Map(publicQuestions.map((q) => [q.id, q]));

    const publicSchedules: PublicDailyScheduleItem[] = scheduleRes.docs
      .map((s) => {
        const dateStr = toKolkataYYYYMMDD(s.date);
        const qId =
          typeof s.question === "object" && s.question !== null
            ? String(s.question.id)
            : String(s.question);
        const q = questionById.get(qId);
        if (!q || dateStr > todayKolkata) return null;
        return {
          id: String(s.id),
          programme: s.programme,
          date: dateStr,
          qNo: s.qNo,
          videoUrl: s.videoUrl || null,
          mentorNote: s.mentorNote || null,
          question: q,
        };
      })
      .filter((item): item is PublicDailyScheduleItem => item !== null);

    return {
      publicTopics,
      publicSchedules,
      publicPacks,
    };
  },
  { tags: ["ai-polscience-catalog"] },
);

function resolveMediaUrl(
  mediaField: unknown,
  fallbackUrl: string,
): string {
  if (
    mediaField &&
    typeof mediaField === "object" &&
    "url" in mediaField &&
    typeof (mediaField as { url?: unknown }).url === "string"
  ) {
    return (mediaField as { url: string }).url;
  }
  return fallbackUrl;
}

function mapResourceCards(
  items: unknown,
  fallback: FolderCardItem[],
): FolderCardItem[] {
  if (!Array.isArray(items) || items.length === 0) return fallback;
  return items.map((item, idx) => {
    const row = item as Record<string, unknown>;
    const fb = fallback[idx] ?? fallback[0];
    return {
      index: String(row.index ?? fb?.index ?? `0${idx + 1}`),
      unitLabel: String(row.unitLabel ?? fb?.unitLabel ?? ""),
      metaRight: String(row.metaRight ?? fb?.metaRight ?? ""),
      title: String(row.title ?? fb?.title ?? ""),
      subtitle: String(row.subtitle ?? fb?.subtitle ?? ""),
      cover: resolveMediaUrl(
        row.coverImage,
        String(row.coverUrl || fb?.cover || ""),
      ),
      actions: Array.isArray(row.actions)
        ? row.actions.map((a) => {
            const act = a as Record<string, unknown>;
            return {
              label: String(act.label ?? ""),
              href: String(act.href ?? "#"),
              external: Boolean(act.external),
            };
          })
        : (fb?.actions ?? []),
    };
  });
}

let homeSeedPromise: Promise<void> | null = null;

async function ensureHomePageSeeded(
  payload: Awaited<ReturnType<typeof getPayload>>,
) {
  if (homeSeedPromise) return homeSeedPromise;
  homeSeedPromise = (async () => {
    try {
      const existing = await payload.findGlobal({
        slug: "home-page",
        overrideAccess: true,
      });
      if (existing?.heroHeading) {
        const existingStories = Array.isArray(existing.stories)
          ? existing.stories
          : [];
        const existingTitles = new Set(
          existingStories.map((s) =>
            String((s as { title?: string }).title || "")
              .trim()
              .toLowerCase(),
          ),
        );
        const extraStories = homeToppersData.stories
          .filter((s) => !existingTitles.has(s.title.trim().toLowerCase()))
          .map((s) => ({
            title: s.title,
            subtitle: s.subtitle,
            rankLabel: s.rankLabel,
            thumbnailUrl: s.thumbnail,
            youtubeEmbedUrl: s.youtubeEmbedUrl,
            description: s.description || "",
          }));

        if (extraStories.length > 0) {
          await payload.updateGlobal({
            slug: "home-page",
            overrideAccess: true,
            data: {
              stories: [...existingStories, ...extraStories],
            },
          });
        }
        return;
      }

      await payload.updateGlobal({
        slug: "home-page",
        overrideAccess: true,
        data: {
          heroBadge: "11 Years · The UPSC Journey, Together",
          heroHeading: "Polity and PSIR Optional, taught for conceptual command.",
          heroDescription:
            "Clarity-first preparation for GS Paper 2 and PSIR Optional with Shashank Tyagi Sir—through ideas that make sense, not just notes to memorise.",
          heroPrimaryCtaLabel: "Explore Courses",
          heroPrimaryCtaHref: "/resources",
          heroSecondaryCtaLabel: "Watch a Lesson",
          heroSecondaryCtaHref:
            "https://www.youtube.com/watch?v=oe-8wh9CLrM&list=PLpuxPG4TUOR73q3EkkBu6eaJwDfiqp9tJ",
          heroStudentsCount: 104431,
          heroYearsCount: 11,
          toppersEyebrow: homeToppersData.eyebrow,
          toppersHeading: homeToppersData.heading,
          toppersDescription: homeToppersData.description,
          rankers: homeToppersData.rankers,
          stories: homeToppersData.stories.map((s) => ({
            title: s.title,
            subtitle: s.subtitle,
            rankLabel: s.rankLabel,
            thumbnailUrl: s.thumbnail,
            youtubeEmbedUrl: s.youtubeEmbedUrl,
            description: s.description || "",
          })),
          aboutPortraitUrl: homeAboutData.portraitSrc,
          aboutRoleLabel: homeAboutData.roleLabel,
          aboutName: homeAboutData.name,
          aboutExperienceValue: homeAboutData.experienceValue,
          aboutExperienceLabel: homeAboutData.experienceLabel,
          aboutEyebrow: homeAboutData.eyebrow,
          aboutHeadingLead: homeAboutData.headingLead,
          aboutHeadingHighlight: homeAboutData.headingHighlight,
          aboutParagraphs: homeAboutData.paragraphs.map((text) => ({ text })),
          aboutCredentials: homeAboutData.credentials,
          resourcesEyebrow: homeLearningResourcesData.eyebrow,
          resourcesHeading: homeLearningResourcesData.heading,
          resourcesDescription: homeLearningResourcesData.description,
          psirPapers: homeLearningResourcesData.psirPapers.map((c) => ({
            ...c,
            coverUrl: c.cover,
          })),
          psirKits: homeLearningResourcesData.psirKits.map((c) => ({
            ...c,
            coverUrl: c.cover,
          })),
          ugcResources: homeLearningResourcesData.ugcResources.map((c) => ({
            ...c,
            coverUrl: c.cover,
          })),
          gs2Resources: homeLearningResourcesData.gs2Resources.map((c) => ({
            ...c,
            coverUrl: c.cover,
          })),
          messagesHeading: homeStudentMessagesData.heading,
          studentMessages: homeStudentMessagesData.messages.map((m) => ({
            badge: m.badge,
            quote: m.quote,
            tilt: m.tilt,
            innerSurface: m.innerSurface,
            badgeColor: m.badgeColor,
          })),
        },
      });
    } catch (err) {
      console.error("HomePage seed error:", err);
      homeSeedPromise = null;
    }
  })();
  return homeSeedPromise;
}

export const getCachedHomePage = createPublicCache(
  ["public-home-page"],
  async () => {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    await ensureHomePageSeeded(payload);

    const g = await payload.findGlobal({
      slug: "home-page",
      depth: 1,
      overrideAccess: true,
    });

    return {
      hero: {
        badge: g?.heroBadge || "11 Years · The UPSC Journey, Together",
        heading:
          g?.heroHeading ||
          "Polity and PSIR Optional, taught for conceptual command.",
        description:
          g?.heroDescription ||
          "Clarity-first preparation for GS Paper 2 and PSIR Optional with Shashank Tyagi Sir—through ideas that make sense, not just notes to memorise.",
        primaryCtaLabel: g?.heroPrimaryCtaLabel || "Explore Courses",
        primaryCtaHref:
          !g?.heroPrimaryCtaHref || g.heroPrimaryCtaHref === "#author-courses"
            ? "/resources"
            : g.heroPrimaryCtaHref,
        secondaryCtaLabel: g?.heroSecondaryCtaLabel || "Watch a Lesson",
        secondaryCtaHref:
          !g?.heroSecondaryCtaHref || g.heroSecondaryCtaHref === "#stories"
            ? "https://www.youtube.com/watch?v=oe-8wh9CLrM&list=PLpuxPG4TUOR73q3EkkBu6eaJwDfiqp9tJ"
            : g.heroSecondaryCtaHref,
        studentsCount: g?.heroStudentsCount ?? 104431,
        yearsCount: g?.heroYearsCount ?? 11,
        bannerImage: resolveMediaUrl(
          g?.heroBannerImage,
          "/images/banner/geo_bgbanner.webp",
        ),
      },
      toppers: {
        eyebrow: g?.toppersEyebrow || homeToppersData.eyebrow,
        heading: g?.toppersHeading || homeToppersData.heading,
        description: g?.toppersDescription || homeToppersData.description,
        rankers:
          Array.isArray(g?.rankers) && g.rankers.length > 0
            ? g.rankers.map((r) => ({
                initials: r.initials,
                rank: r.rank,
                detail: r.detail,
              }))
            : homeToppersData.rankers,
        stories:
          Array.isArray(g?.stories) && g.stories.length > 0
            ? g.stories.map((s, idx) => {
                const matchedSeed = homeToppersData.stories.find(
                  (h) =>
                    h.title.trim().toLowerCase() ===
                    String(s.title || "")
                      .trim()
                      .toLowerCase(),
                );
                return {
                  id: String(s.id ?? `story-${idx}`),
                  title: s.title,
                  subtitle: s.subtitle,
                  rankLabel: s.rankLabel,
                  thumbnail: resolveMediaUrl(
                    s.thumbnailImage,
                    s.thumbnailUrl ||
                      matchedSeed?.thumbnail ||
                      homeToppersData.stories[idx]?.thumbnail ||
                      "/images/thumbnail/akansha_topper.webp",
                  ),
                  youtubeEmbedUrl: s.youtubeEmbedUrl || "",
                  description:
                    String(
                      (s as { description?: string }).description || "",
                    ).trim() ||
                    matchedSeed?.description ||
                    "",
                };
              })
            : homeToppersData.stories,
      },
      about: {
        portraitSrc: resolveMediaUrl(
          g?.aboutPortraitImage,
          g?.aboutPortraitUrl || homeAboutData.portraitSrc,
        ),
        portraitAlt: homeAboutData.portraitAlt,
        roleLabel: g?.aboutRoleLabel || homeAboutData.roleLabel,
        name: g?.aboutName || homeAboutData.name,
        experienceValue:
          g?.aboutExperienceValue || homeAboutData.experienceValue,
        experienceLabel:
          g?.aboutExperienceLabel || homeAboutData.experienceLabel,
        eyebrow: g?.aboutEyebrow || homeAboutData.eyebrow,
        headingLead: g?.aboutHeadingLead || homeAboutData.headingLead,
        headingHighlight:
          g?.aboutHeadingHighlight || homeAboutData.headingHighlight,
        paragraphs:
          Array.isArray(g?.aboutParagraphs) && g.aboutParagraphs.length > 0
            ? g.aboutParagraphs.map((p) => p.text)
            : homeAboutData.paragraphs,
        credentials:
          Array.isArray(g?.aboutCredentials) && g.aboutCredentials.length > 0
            ? g.aboutCredentials.map((c) => ({
                index: c.index,
                category: c.category,
                title: c.title,
                description: c.description,
              }))
            : homeAboutData.credentials,
      },
      resources: {
        eyebrow: g?.resourcesEyebrow || homeLearningResourcesData.eyebrow,
        heading: g?.resourcesHeading || homeLearningResourcesData.heading,
        description:
          g?.resourcesDescription || homeLearningResourcesData.description,
        psirPapers: mapResourceCards(
          g?.psirPapers,
          homeLearningResourcesData.psirPapers,
        ),
        psirKits: mapResourceCards(
          g?.psirKits,
          homeLearningResourcesData.psirKits,
        ),
        ugcResources: mapResourceCards(
          g?.ugcResources,
          homeLearningResourcesData.ugcResources,
        ),
        gs2Resources: mapResourceCards(
          g?.gs2Resources,
          homeLearningResourcesData.gs2Resources,
        ),
      },
      messages: {
        heading: g?.messagesHeading || homeStudentMessagesData.heading,
        items:
          Array.isArray(g?.studentMessages) && g.studentMessages.length > 0
            ? g.studentMessages.map((m, idx) => ({
                id: idx + 1,
                badge: m.badge,
                quote: m.quote,
                tilt: m.tilt || (idx % 2 === 0 ? "-rotate-2" : "rotate-2"),
                innerSurface: m.innerSurface || "bg-[#EEF2FF]/80",
                badgeColor: m.badgeColor || "text-[#0F2A56]",
              }))
            : homeStudentMessagesData.messages,
      },
    };
  },
  { tags: ["home-page"] },
);

let resourcesSeedPromise: Promise<void> | null = null;

function serializeTrackForSeed(
  prefix: ResourceTrack,
  track: TrackContent,
): Record<string, unknown> {
  return {
    [`${prefix}Label`]: track.label,
    [`${prefix}Eyebrow`]: track.eyebrow,
    [`${prefix}Title`]: track.title,
    [`${prefix}Description`]: track.description,
    [`${prefix}Books`]: track.books.map((b) => ({
      itemId: b.id,
      unitLabel: b.unitLabel,
      badge: b.badge,
      title: b.title,
      subtitle: b.subtitle,
      coverUrl: b.cover,
      pdfUrl: b.pdfUrl,
      pagesHint: b.pagesHint,
      topics: b.topics.map((name) => ({ name })),
      externalUrl: b.externalUrl ?? "",
    })),
    [`${prefix}Pyqs`]: track.pyqs.map((p) => ({
      itemId: p.id,
      year: p.year,
      paper: p.paper,
      marks: p.marks,
      question: p.question,
      thinkers: p.thinkers.map((name) => ({ name })),
      intro: p.framework.intro,
      body: p.framework.body.map((point) => ({ point })),
      conclusion: p.framework.conclusion,
    })),
    [`${prefix}Flashcards`]: track.flashcards.map((f) => ({
      itemId: f.id,
      category: f.category,
      front: f.front,
      back: f.back,
      keyWork: f.keyWork,
    })),
    [`${prefix}Mcqs`]: track.mcqs.map((m) => ({
      itemId: m.id,
      topic: m.topic,
      question: m.question,
      options: m.options.map((text) => ({ text })),
      correctIndex: m.correctIndex,
      explanation: m.explanation,
    })),
    [`${prefix}ClassNotes`]: track.classNotes.map((c) => ({
      itemId: c.id,
      moduleNo: c.moduleNo,
      title: c.title,
      duration: c.duration,
      summary: c.summary,
      keyTakeaways: c.keyTakeaways.map((text) => ({ text })),
      linkedPdfId: c.linkedPdfId ?? "",
    })),
  };
}

function mapTrackFromGlobal(
  g: Record<string, unknown>,
  prefix: ResourceTrack,
  fallback: TrackContent,
): TrackContent {
  const rawBooks = g[`${prefix}Books`];
  const rawPyqs = g[`${prefix}Pyqs`];
  const rawFlashcards = g[`${prefix}Flashcards`];
  const rawMcqs = g[`${prefix}Mcqs`];
  const rawClassNotes = g[`${prefix}ClassNotes`];

  return {
    key: prefix,
    label: String(g[`${prefix}Label`] || fallback.label),
    eyebrow: String(g[`${prefix}Eyebrow`] || fallback.eyebrow),
    title: String(g[`${prefix}Title`] || fallback.title),
    description: String(g[`${prefix}Description`] || fallback.description),
    books:
      Array.isArray(rawBooks) && rawBooks.length > 0
        ? rawBooks.map((item, idx) => {
            const b = item as Record<string, unknown>;
            const fb =
              fallback.books.find(
                (f) =>
                  f.id === String(b.itemId || "") ||
                  f.title === String(b.title || ""),
              ) ?? fallback.books[idx];
            return {
              id: String(b.itemId || fb?.id || `${prefix}-book-${idx}`),
              unitLabel: String(b.unitLabel || ""),
              badge: String(b.badge || ""),
              title: String(b.title || ""),
              subtitle: String(b.subtitle || ""),
              cover: resolveMediaUrl(
                b.coverImage,
                String(b.coverUrl || fb?.cover || ""),
              ),
              pdfUrl: resolveMediaUrl(
                b.pdfFile,
                String(b.pdfUrl || fb?.pdfUrl || ""),
              ),
              pagesHint: String(b.pagesHint || ""),
              topics: Array.isArray(b.topics)
                ? b.topics.map((t) => String((t as { name?: string }).name ?? ""))
                : [],
              ...(b.externalUrl ? { externalUrl: String(b.externalUrl) } : {}),
            };
          })
        : fallback.books,
    pyqs:
      Array.isArray(rawPyqs) && rawPyqs.length > 0
        ? rawPyqs.map((item, idx) => {
            const p = item as Record<string, unknown>;
            return {
              id: String(p.itemId || `${prefix}-pyq-${idx}`),
              year: String(p.year || ""),
              paper: String(p.paper || ""),
              marks: String(p.marks || ""),
              question: String(p.question || ""),
              thinkers: Array.isArray(p.thinkers)
                ? p.thinkers.map((t) => String((t as { name?: string }).name ?? ""))
                : [],
              framework: {
                intro: String(p.intro || ""),
                body: Array.isArray(p.body)
                  ? p.body.map((pt) => String((pt as { point?: string }).point ?? ""))
                  : [],
                conclusion: String(p.conclusion || ""),
              },
            };
          })
        : fallback.pyqs,
    flashcards:
      Array.isArray(rawFlashcards) && rawFlashcards.length > 0
        ? rawFlashcards.map((item, idx) => {
            const f = item as Record<string, unknown>;
            return {
              id: String(f.itemId || `${prefix}-fc-${idx}`),
              category: String(f.category || ""),
              front: String(f.front || ""),
              back: String(f.back || ""),
              keyWork: String(f.keyWork || ""),
            };
          })
        : fallback.flashcards,
    mcqs:
      Array.isArray(rawMcqs) && rawMcqs.length > 0
        ? rawMcqs.map((item, idx) => {
            const m = item as Record<string, unknown>;
            return {
              id: String(m.itemId || `${prefix}-mcq-${idx}`),
              topic: String(m.topic || ""),
              question: String(m.question || ""),
              options: Array.isArray(m.options)
                ? m.options.map((o) => String((o as { text?: string }).text ?? ""))
                : [],
              correctIndex: Number(m.correctIndex ?? 0),
              explanation: String(m.explanation || ""),
            };
          })
        : fallback.mcqs,
    classNotes:
      Array.isArray(rawClassNotes) && rawClassNotes.length > 0
        ? rawClassNotes.map((item, idx) => {
            const c = item as Record<string, unknown>;
            return {
              id: String(c.itemId || `${prefix}-cn-${idx}`),
              moduleNo: String(c.moduleNo || ""),
              title: String(c.title || ""),
              duration: String(c.duration || ""),
              summary: String(c.summary || ""),
              keyTakeaways: Array.isArray(c.keyTakeaways)
                ? c.keyTakeaways.map((k) =>
                    String((k as { text?: string }).text ?? ""),
                  )
                : [],
              ...(c.linkedPdfId ? { linkedPdfId: String(c.linkedPdfId) } : {}),
            };
          })
        : fallback.classNotes,
  };
}

async function ensureResourcesPageSeeded(
  payload: Awaited<ReturnType<typeof getPayload>>,
) {
  if (resourcesSeedPromise) return resourcesSeedPromise;
  resourcesSeedPromise = (async () => {
    try {
      const existing = await payload.findGlobal({
        slug: "resources-page",
        overrideAccess: true,
      });
      if (existing?.psirTitle) {
        const pyqLen = Array.isArray(existing.psirPyqs)
          ? existing.psirPyqs.length
          : 0;
        const fcLen = Array.isArray(existing.psirFlashcards)
          ? existing.psirFlashcards.length
          : 0;
        const mcqLen = Array.isArray(existing.psirMcqs)
          ? existing.psirMcqs.length
          : 0;
        const ugcPyqLen = Array.isArray(existing.ugcPyqs)
          ? existing.ugcPyqs.length
          : 0;
        const ugcFcLen = Array.isArray(existing.ugcFlashcards)
          ? existing.ugcFlashcards.length
          : 0;
        const ugcMcqLen = Array.isArray(existing.ugcMcqs)
          ? existing.ugcMcqs.length
          : 0;

        const patch: Record<string, unknown> = {};
        if (pyqLen <= 3 && fcLen <= 4 && mcqLen <= 3) {
          const psirSeed = serializeTrackForSeed("psir", resourceTracksData.psir);
          patch.psirPyqs = psirSeed.psirPyqs;
          patch.psirFlashcards = psirSeed.psirFlashcards;
          patch.psirMcqs = psirSeed.psirMcqs;
        }
        if (ugcPyqLen <= 1 && ugcFcLen <= 3 && ugcMcqLen <= 2) {
          const ugcSeed = serializeTrackForSeed("ugc", resourceTracksData.ugc);
          patch.ugcPyqs = ugcSeed.ugcPyqs;
          patch.ugcFlashcards = ugcSeed.ugcFlashcards;
          patch.ugcMcqs = ugcSeed.ugcMcqs;
        }

        for (const track of ["psir", "ugc", "gs2"] as const) {
          const fieldKey = `${track}Books` as const;
          const dbBooks = existing[fieldKey];
          const seedBooks = resourceTracksData[track].books;
          if (!Array.isArray(dbBooks) || dbBooks.length === 0) continue;

          let changed = false;
          const updatedBooks = dbBooks.map((item, idx) => {
            const b = item as Record<string, unknown>;
            const seed =
              seedBooks.find(
                (s) =>
                  s.id === String(b.itemId || "") ||
                  s.title === String(b.title || ""),
              ) ?? seedBooks[idx];
            if (!seed) return b;

            const currentPdfUrl = String(b.pdfUrl || "").trim();
            const currentBadge = String(b.badge || "").trim();
            const currentPagesHint = String(b.pagesHint || "").trim();
            const needsPdf = !currentPdfUrl && Boolean(seed.pdfUrl);
            const needsBadge =
              (!currentBadge || /^coming\s*soon$/i.test(currentBadge)) &&
              Boolean(seed.badge);
            const needsPagesHint =
              (!currentPagesHint || /^coming\s*soon$/i.test(currentPagesHint)) &&
              Boolean(seed.pagesHint);

            if (!needsPdf && !needsBadge && !needsPagesHint) return b;
            changed = true;
            return {
              ...b,
              ...(needsPdf ? { pdfUrl: seed.pdfUrl } : {}),
              ...(needsBadge ? { badge: seed.badge } : {}),
              ...(needsPagesHint ? { pagesHint: seed.pagesHint } : {}),
            };
          });

          if (changed) {
            patch[fieldKey] = updatedBooks;
          }
        }

        if (Object.keys(patch).length > 0) {
          await payload.updateGlobal({
            slug: "resources-page",
            overrideAccess: true,
            data: patch,
          });
        }
        return;
      }

      await payload.updateGlobal({
        slug: "resources-page",
        overrideAccess: true,
        data: {
          ...serializeTrackForSeed("psir", resourceTracksData.psir),
          ...serializeTrackForSeed("ugc", resourceTracksData.ugc),
          ...serializeTrackForSeed("gs2", resourceTracksData.gs2),
        } as Record<string, unknown>,
      });
    } catch (err) {
      console.error("ResourcesPage seed error:", err);
      resourcesSeedPromise = null;
    }
  })();
  return resourcesSeedPromise;
}

export const getCachedResourcesPage = createPublicCache<
  Record<ResourceTrack, TrackContent>
>(
  ["public-resources-page"],
  async () => {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    await ensureResourcesPageSeeded(payload);

    const g = (await payload.findGlobal({
      slug: "resources-page",
      depth: 1,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>;

    return {
      psir: mapTrackFromGlobal(g, "psir", resourceTracksData.psir),
      ugc: mapTrackFromGlobal(g, "ugc", resourceTracksData.ugc),
      gs2: mapTrackFromGlobal(g, "gs2", resourceTracksData.gs2),
    };
  },
  { tags: ["resources-page"] },
);

const DEFAULT_AI_HUB_CONTENT: AiPolScienceHubContent = {
  eyebrow: "Shashank Tyagi Sir · Mains Evaluation Framework",
  heading: "Choose your Answer Writing Programme",
  description:
    "Evaluated on Shashank Tyagi's Mains Framework — point by point against the model answer framework.",
  dailyBadge: "PSIR · Mentor-Led",
  dailyTitle: "Daily Answer Writing",
  dailyDescription:
    "One curated PSIR question every day with Shashank Tyagi Sir’s breakdown video and instant evaluation.",
  dailyBatchLabel: "Active Batch",
  dailyBatchDates: "23 Nov 2026 → 28 Feb 2027",
  dailyCtaLabel: "Open Daily Practice",
  coverageBadge: "PSIR · Self-Paced",
  coverageTitle: "Complete PSIR Coverage",
  coverageDescription:
    "Pick any Paper I or Paper II topic and question from the full syllabus bank and write at your own pace.",
  coverageBullet1: "Full Paper I & II topic selector",
  coverageBullet2: "Topic-wise Mains answer evaluation",
  coverageCtaLabel: "Open Question Bank",
  gsBadge: "GS Paper 2 · Daily",
  gsTitle: "GS Polity & IR Writing",
  gsDescription:
    "Daily Mains questions across Indian Constitution, Governance, and International Relations.",
  gsBullet1: "Constitutional & 2nd ARC linkage",
  gsBullet2: "Discussion breakdown included",
  gsCtaLabel: "Open GS Practice",
};

let aiHubSeedPromise: Promise<void> | null = null;

async function ensureAiPolSciencePageSeeded(
  payload: Awaited<ReturnType<typeof getPayload>>,
) {
  if (aiHubSeedPromise) return aiHubSeedPromise;
  aiHubSeedPromise = (async () => {
    try {
      const existing = await payload.findGlobal({
        slug: "ai-polscience-page",
        overrideAccess: true,
      });
      if (existing?.heading) return;

      await payload.updateGlobal({
        slug: "ai-polscience-page",
        overrideAccess: true,
        data: DEFAULT_AI_HUB_CONTENT,
      });
    } catch (err) {
      console.error("AiPolSciencePage seed error:", err);
      aiHubSeedPromise = null;
    }
  })();
  return aiHubSeedPromise;
}

export const getCachedAiPolScienceHub =
  createPublicCache<AiPolScienceHubContent>(
    ["public-ai-polscience-hub"],
    async () => {
      const payloadConfig = await config;
      const payload = await getPayload({ config: payloadConfig });

      await ensureAiPolSciencePageSeeded(payload);

      const g = await payload.findGlobal({
        slug: "ai-polscience-page",
        overrideAccess: true,
      });

      return {
        eyebrow: g?.eyebrow || DEFAULT_AI_HUB_CONTENT.eyebrow,
        heading: g?.heading || DEFAULT_AI_HUB_CONTENT.heading,
        description: g?.description || DEFAULT_AI_HUB_CONTENT.description,
        dailyBadge: g?.dailyBadge || DEFAULT_AI_HUB_CONTENT.dailyBadge,
        dailyTitle: g?.dailyTitle || DEFAULT_AI_HUB_CONTENT.dailyTitle,
        dailyDescription:
          g?.dailyDescription || DEFAULT_AI_HUB_CONTENT.dailyDescription,
        dailyBatchLabel:
          g?.dailyBatchLabel || DEFAULT_AI_HUB_CONTENT.dailyBatchLabel,
        dailyBatchDates:
          g?.dailyBatchDates || DEFAULT_AI_HUB_CONTENT.dailyBatchDates,
        dailyCtaLabel: g?.dailyCtaLabel || DEFAULT_AI_HUB_CONTENT.dailyCtaLabel,
        coverageBadge: g?.coverageBadge || DEFAULT_AI_HUB_CONTENT.coverageBadge,
        coverageTitle: g?.coverageTitle || DEFAULT_AI_HUB_CONTENT.coverageTitle,
        coverageDescription:
          g?.coverageDescription || DEFAULT_AI_HUB_CONTENT.coverageDescription,
        coverageBullet1:
          g?.coverageBullet1 || DEFAULT_AI_HUB_CONTENT.coverageBullet1,
        coverageBullet2:
          g?.coverageBullet2 || DEFAULT_AI_HUB_CONTENT.coverageBullet2,
        coverageCtaLabel:
          g?.coverageCtaLabel || DEFAULT_AI_HUB_CONTENT.coverageCtaLabel,
        gsBadge: g?.gsBadge || DEFAULT_AI_HUB_CONTENT.gsBadge,
        gsTitle: g?.gsTitle || DEFAULT_AI_HUB_CONTENT.gsTitle,
        gsDescription: g?.gsDescription || DEFAULT_AI_HUB_CONTENT.gsDescription,
        gsBullet1: g?.gsBullet1 || DEFAULT_AI_HUB_CONTENT.gsBullet1,
        gsBullet2: g?.gsBullet2 || DEFAULT_AI_HUB_CONTENT.gsBullet2,
        gsCtaLabel: g?.gsCtaLabel || DEFAULT_AI_HUB_CONTENT.gsCtaLabel,
      };
    },
    { tags: ["ai-polscience-page"] },
  );

export interface CurrentAffairCardItem {
  id: string;
  title: string;
  sourceUrl: string;
  publishedDate: string;
  trackerType: "psir" | "gs" | "both";
  syllabusTag: string;
  summaryBullets: string[];
  thinkers: string[];
  coreDebate: string;
  expectedQuestion: string;
  detailedAnalysis: string;
}

export const getCachedCurrentAffairs = createPublicCache<
  CurrentAffairCardItem[]
>(
  ["public-current-affairs"],
  async () => {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    const res = await payload.find({
      collection: "current-affairs" as never,
      sort: "-publishedDate",
      limit: 100,
      overrideAccess: true,
    });

    return (res.docs as unknown as Array<Record<string, unknown>>).map((doc) => {
      const bullets = Array.isArray(doc.summaryBullets)
        ? (doc.summaryBullets as Array<{ point?: string }>)
            .map((b) => (b?.point ?? "").trim())
            .filter(Boolean)
        : [];
      const thinkers = Array.isArray(doc.thinkers)
        ? (doc.thinkers as Array<{ name?: string }>)
            .map((t) => (t?.name ?? "").trim())
            .filter(Boolean)
        : [];

      return {
        id: String(doc.id ?? ""),
        title: String(doc.title ?? ""),
        sourceUrl: String(doc.sourceUrl ?? ""),
        publishedDate: String(doc.publishedDate ?? ""),
        trackerType: (doc.trackerType as "psir" | "gs" | "both") ?? "gs",
        syllabusTag: String(doc.syllabusTag ?? ""),
        summaryBullets: bullets,
        thinkers,
        coreDebate: String(doc.coreDebate ?? ""),
        expectedQuestion: String(doc.expectedQuestion ?? ""),
        detailedAnalysis: String(doc.detailedAnalysis ?? ""),
      };
    });
  },
  { tags: ["current-affairs"] },
);

export interface GlobalSeoData {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  ogImageUrl?: string;
  noIndex?: boolean;
  updatedAt?: string;
}

export type SeoGlobalSlug =
  | "home-page"
  | "resources-page"
  | "ai-polscience-page";

export async function getCachedGlobalSeo(
  slug: SeoGlobalSlug,
): Promise<GlobalSeoData> {
  const fetcher = createPublicCache<GlobalSeoData>(
    ["public-global-seo", slug],
    async () => {
      const payloadConfig = await config;
      const payload = await getPayload({ config: payloadConfig });

      const doc = (await payload.findGlobal({
        slug,
        depth: 1,
        overrideAccess: true,
      })) as unknown as {
        updatedAt?: string;
        seo?: {
          metaTitle?: string | null;
          metaDescription?: string | null;
          keywords?: string | null;
          ogImage?: unknown;
          noIndex?: boolean | null;
        } | null;
      } | null;

      const seo = doc?.seo;
      const ogImageUrl = resolveMediaUrl(seo?.ogImage, "");
      const keywords = seo?.keywords
        ? seo.keywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean)
        : undefined;

      return {
        metaTitle: seo?.metaTitle?.trim() || undefined,
        metaDescription: seo?.metaDescription?.trim() || undefined,
        keywords: keywords && keywords.length > 0 ? keywords : undefined,
        ogImageUrl: ogImageUrl || undefined,
        noIndex: Boolean(seo?.noIndex),
        updatedAt: doc?.updatedAt || undefined,
      };
    },
    { tags: [slug] },
  );

  return fetcher();
}
