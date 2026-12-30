import { revalidatePath, revalidateTag } from "next/cache";
import Parser from "rss-parser";
import { generateObject } from "ai";
import { groq } from "@ai-sdk/groq";
import { z } from "zod";
import { getPayload } from "payload";
import config from "@/payload.config";

const RSS_FEEDS = [
  {
    name: "The Hindu Editorial",
    url: "https://www.thehindu.com/opinion/editorial/feeder/default.rss",
  },
  {
    name: "Indian Express Explained",
    url: "https://indianexpress.com/section/explained/feed/",
  },
  {
    name: "Indian Express Editorial",
    url: "https://indianexpress.com/section/opinion/editorials/feed/",
  },
  {
    name: "PIB",
    url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Reg=3",
  },
];

const RECENT_WINDOW_MS = 48 * 60 * 60 * 1000;
const CONCURRENCY = 4;
const MAX_NEW_ITEMS_PER_RUN = 12;
const TIME_BUDGET_MS = 42_000;
const MODEL_CHAIN = [
  process.env.GROQ_MODEL || "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
];

async function analyzeWithGroqFallback(prompt: string) {
  let lastError: unknown;
  for (const modelId of MODEL_CHAIN) {
    try {
      const { object } = await generateObject({
        model: groq(modelId),
        schema: currentAffairSchema,
        prompt,
      });
      return object;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const status =
        typeof err === "object" && err !== null && "statusCode" in err
          ? (err as { statusCode?: number }).statusCode
          : undefined;
      // Only fall back on rate limit / model availability errors
      if (status === 429 || msg.includes("Rate limit") || msg.includes("429")) {
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

const currentAffairSchema = z.object({
  isRelevant: z
    .boolean()
    .describe(
      "True only if relevant to UPSC CSE (PSIR Optional or GS Polity, Governance, IR, Economy, Society, Environment). False for sports, entertainment, local crime, or trivial news.",
    ),
  trackerType: z
    .enum(["psir", "gs", "both"])
    .describe("Classify as psir, gs, or both."),
  syllabusTag: z
    .string()
    .describe(
      'Short UPSC syllabus tag, e.g. "PSIR Paper II · India-US Relations" or "GS Paper II · Federalism".',
    ),
  summaryBullets: z
    .array(z.string())
    .max(5)
    .describe("Up to 5 crisp, exam-ready summary bullet points."),
  thinkers: z
    .array(z.string())
    .describe(
      'Relevant political thinkers or scholars (e.g. "Kautilya", "Hans Morgenthau", "Amartya Sen"). Empty array if none apply.',
    ),
  coreDebate: z
    .string()
    .describe("Concise pros vs cons / analytical tension in 2-3 sentences."),
  expectedQuestion: z
    .string()
    .describe("One UPSC Mains-style expected question based on this news."),
  detailedAnalysis: z
    .string()
    .describe(
      "Comprehensive UPSC exam-focused explanation in 2-3 clear paragraphs: background/context, key constitutional/policy/IR dimensions, challenges, and way forward.",
    ),
});

export interface CurrentTrackerSyncResult {
  ok: boolean;
  fetched: number;
  created: number;
  skippedExisting: number;
  skippedIrrelevant: number;
  failed: number;
}

export async function runCurrentTrackerSync(): Promise<CurrentTrackerSyncResult> {
  const startedAt = Date.now();
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const parser = new Parser({ timeout: 10000 });
  const payloadConfig = await config;
  const payload = await getPayload({ config: payloadConfig });

  const cutoffMs = Date.now() - RECENT_WINDOW_MS;

  const feedResults = await Promise.allSettled(
    RSS_FEEDS.map(async (feed) => {
      const parsed = await parser.parseURL(feed.url);
      return (parsed.items ?? [])
        .map((item) => ({
          feedName: feed.name,
          title: (item.title ?? "").trim(),
          sourceUrl: (item.link ?? "").trim(),
          publishedDate:
            item.isoDate || item.pubDate || new Date().toISOString(),
          snippet: (item.contentSnippet || item.content || "").trim(),
        }))
        .filter((item) => {
          const ms = new Date(item.publishedDate).getTime();
          return Number.isNaN(ms) || ms >= cutoffMs;
        });
    }),
  );

  const rawItems = feedResults.flatMap((res) =>
    res.status === "fulfilled" ? res.value : [],
  );

  const seenUrls = new Set<string>();
  const validItems = rawItems.filter((item) => {
    if (!item.title || !item.sourceUrl || seenUrls.has(item.sourceUrl)) {
      return false;
    }
    seenUrls.add(item.sourceUrl);
    return true;
  });

  const existingDocs =
    validItems.length > 0
      ? await payload.find({
          collection: "current-affairs",
          where: {
            sourceUrl: { in: validItems.map((i) => i.sourceUrl) },
          },
          limit: validItems.length,
          overrideAccess: true,
        })
      : { docs: [] };

  const existingUrls = new Set(
    existingDocs.docs.map((doc) => doc.sourceUrl),
  );
  const newItems = validItems
    .filter((item) => !existingUrls.has(item.sourceUrl))
    .sort(
      (a, b) =>
        new Date(b.publishedDate).getTime() -
        new Date(a.publishedDate).getTime(),
    )
    .slice(0, MAX_NEW_ITEMS_PER_RUN);

  let created = 0;
  const skippedExisting = validItems.length - existingUrls.size;
  let skippedIrrelevant = 0;
  let failed = 0;

  for (let i = 0; i < newItems.length; i += CONCURRENCY) {
    if (Date.now() - startedAt > TIME_BUDGET_MS) {
      break;
    }
    const chunk = newItems.slice(i, i + CONCURRENCY);
    await Promise.all(
      chunk.map(async (item) => {
        try {
          const prompt = [
            "You are a senior UPSC CSE & PSIR Optional mentor.",
            "Be strict: set isRelevant=true ONLY for high-yield UPSC Prelims/Mains topics (Polity, Constitution, Governance, International Relations, Economy, Environment, Social Justice, S&T). Set isRelevant=false for routine ministerial events, sports, entertainment, or low-value local news.",
            "Classification rules for trackerType:",
            '- "psir": Political Theory, Thinkers, Indian Government & Politics, Comparative Politics, or International Relations.',
            '- "gs": Economy, MSME, Banking, Agriculture, Water, Health, Mining, Environment, Infrastructure, Science & Tech.',
            '- "both": ONLY when the topic is directly relevant to BOTH PSIR (Paper I/II) AND GS Paper II (such as Foreign Policy, Diplomacy, Constitutional Law, Federalism, Judiciary, Rights). Never use "both" for pure Economy/MSME/Health/Water/Mining articles.',
            `Source: ${item.feedName}`,
            `Title: ${item.title}`,
            `Content: ${item.snippet.slice(0, 1200)}`,
          ].join("\n\n");

          const object = await analyzeWithGroqFallback(prompt);

          if (!object.isRelevant) {
            skippedIrrelevant += 1;
            return;
          }

          const isoDate = new Date(item.publishedDate);
          const publishedDate = Number.isNaN(isoDate.getTime())
            ? new Date().toISOString()
            : isoDate.toISOString();

          await payload.create({
            collection: "current-affairs",
            overrideAccess: true,
            data: {
              title: item.title,
              sourceUrl: item.sourceUrl,
              publishedDate,
              trackerType: object.trackerType,
              syllabusTag: object.syllabusTag,
              summaryBullets: object.summaryBullets
                .slice(0, 5)
                .map((point) => ({ point })),
              thinkers: object.thinkers.map((name) => ({ name })),
              coreDebate: object.coreDebate,
              expectedQuestion: object.expectedQuestion,
              detailedAnalysis: object.detailedAnalysis,
            },
          });

          created += 1;
        } catch (err) {
          failed += 1;
          console.error("Current Tracker item failed:", item.sourceUrl, err);
        }
      }),
    );
  }

  if (created > 0) {
    revalidateTag("current-affairs", "max");
    revalidatePath("/current-tracker");
  }

  return {
    ok: true,
    fetched: validItems.length,
    created,
    skippedExisting,
    skippedIrrelevant,
    failed,
  };
}
