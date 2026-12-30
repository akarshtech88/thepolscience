import type { Metadata } from "next";

export const SITE_NAME = "THE POLSCIENCE";
export const SITE_TAGLINE = "From the Desk of Shashank Tyagi";
export const DEFAULT_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const DEFAULT_DESCRIPTION =
  "Structured Political Science & International Relations (PSIR) courses, GS Paper 2 Polity, UGC NET/JRF notes, AI answer evaluation, and daily current affairs from the desk of Shashank Tyagi.";

const PRODUCTION_FALLBACK_URL = "https://thepolscience.com";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return PRODUCTION_FALLBACK_URL;
}

interface BuildPageMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  ogImageUrl?: string;
  isHome?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
  ogImageUrl,
  isHome = false,
}: BuildPageMetadataInput): Metadata {
  const fullTitle = isHome ? title : `${title} | ${SITE_NAME}`;

  return {
    title: isHome ? { absolute: title } : title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: path,
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
