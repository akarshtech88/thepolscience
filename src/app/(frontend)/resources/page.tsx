import type { Metadata } from "next";
import { Suspense } from "react";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";

import config from "@/payload.config";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ResourcesDetailClient } from "@/components/resources/ResourcesDetailClient";
import { ResourcesAuthGate } from "@/components/ResourcesAuthGate";
import {
  getCachedGlobalSeo,
  getCachedResourcesPage,
} from "@/lib/server/publicCache";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getCachedGlobalSeo("resources-page").catch(() => null);

  return buildPageMetadata({
    title: seo?.metaTitle || "Learning Resources & Courses",
    description:
      seo?.metaDescription ||
      "Access structured PSIR Optional notes, 8-year PYQ compilations, PSIR Quote & Basic Kits, UGC NET/JRF materials, and GS Paper 2 Polity resources by Shashank Tyagi.",
    path: "/resources",
    keywords: seo?.keywords ?? [
      "PSIR Optional Notes",
      "PSIR PYQs",
      "PSIR Quote Kit",
      "PSIR Basic Kit",
      "UGC NET Political Science",
      "GS Paper 2 Polity Notes",
    ],
    ogImageUrl: seo?.ogImageUrl,
    noIndex: seo?.noIndex,
  });
}

export default async function ResourcesPage() {
  const headers = await getHeaders();
  const payloadConfig = await config;
  const payload = await getPayload({ config: payloadConfig });
  const { user } = await payload.auth({ headers });

  const navUser = user
    ? {
        id: user.id,
        email: user.email,
        name: user.name ?? null,
        avatarUrl: user.avatarUrl ?? null,
        role: user.role ?? null,
        plan: user.plan ?? null,
        authProvider: user.authProvider ?? null,
        createdAt: user.createdAt ?? null,
        updatedAt: user.updatedAt ?? null,
      }
    : null;

  if (!navUser) {
    return (
      <div className="min-h-screen text-[#0F172A]">
        <Navbar user={null} />
        <main>
          <ResourcesAuthGate />
        </main>
        <Footer />
      </div>
    );
  }

  const tracksData = await getCachedResourcesPage();

  // Logged-in SaaS App Shell (No homepage Navbar or Footer)
  return (
    <div className="min-h-screen text-[#0F172A]">
      <Suspense fallback={null}>
        <ResourcesDetailClient user={navUser} tracksData={tracksData} />
      </Suspense>
    </div>
  );
}
