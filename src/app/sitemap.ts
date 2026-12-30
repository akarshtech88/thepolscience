import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";
import {
  getCachedCurrentAffairs,
  getCachedGlobalSeo,
} from "@/lib/server/publicCache";

function parseDateOrNow(value?: string | null): Date {
  if (!value) return new Date();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [affairs, homeSeo, resourcesSeo, aiSeo] = await Promise.all([
    getCachedCurrentAffairs().catch(() => []),
    getCachedGlobalSeo("home-page").catch(() => null),
    getCachedGlobalSeo("resources-page").catch(() => null),
    getCachedGlobalSeo("ai-polscience-page").catch(() => null),
  ]);

  const latestAffairDate = parseDateOrNow(affairs[0]?.publishedDate);
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  if (!homeSeo?.noIndex) {
    entries.push({
      url: `${siteUrl}/`,
      lastModified: parseDateOrNow(homeSeo?.updatedAt),
      changeFrequency: "weekly",
      priority: 1.0,
    });
  }

  if (!resourcesSeo?.noIndex) {
    entries.push({
      url: `${siteUrl}/resources`,
      lastModified: parseDateOrNow(resourcesSeo?.updatedAt),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  if (!aiSeo?.noIndex) {
    entries.push({
      url: `${siteUrl}/answer-evaluation`,
      lastModified: parseDateOrNow(aiSeo?.updatedAt),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  entries.push(
    {
      url: `${siteUrl}/courses`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/current-tracker`,
      lastModified: latestAffairDate,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/help-support`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  );

  return entries;
}
