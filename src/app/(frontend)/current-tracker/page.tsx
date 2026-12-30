import type { Metadata } from "next";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";

import config from "@/payload.config";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurrentTrackerClient } from "@/components/current-tracker/CurrentTrackerClient";
import { ResourcesAuthGate } from "@/components/ResourcesAuthGate";
import { ScrollRevealContainer } from "@/components/ui/ScrollRevealContainer";
import { getCachedCurrentAffairs } from "@/lib/server/publicCache";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const items = await getCachedCurrentAffairs().catch(() => []);
  const latestDate = items[0]?.publishedDate
    ? new Date(items[0].publishedDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : null;

  const description =
    items.length > 0 && latestDate
      ? `Daily curated Political Science, International Relations, and GS Paper 2 current affairs updates (${items.length} briefs tracked, updated ${latestDate}) mapped to the UPSC and UGC NET syllabus.`
      : "Daily curated Political Science, International Relations, and GS Paper 2 current affairs updates mapped to the UPSC and UGC NET syllabus.";

  return buildPageMetadata({
    title: "Current Affairs Tracker",
    description,
    path: "/current-tracker",
    keywords: [
      "PSIR Current Affairs",
      "UPSC Polity Current Affairs",
      "International Relations Current Affairs",
      "GS Paper 2 Current Tracker",
    ],
  });
}

export default async function CurrentTrackerPage() {
  const headers = await getHeaders();
  const payloadConfig = await config;
  const payload = await getPayload({ config: payloadConfig });

  const [{ user }, items] = await Promise.all([
    payload.auth({ headers }),
    getCachedCurrentAffairs(),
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

  if (!navUser) {
    return (
      <div className="min-h-screen text-[#0F172A]">
        <Navbar user={null} />
        <main>
          <ResourcesAuthGate
            eyebrow="THE POLSCIENCE · CURRENT AFFAIRS"
            title="Sign in to access Current Affairs Tracker"
            description="Sign in with your Gmail account to read daily curated PSIR & GS Current Affairs briefs, thinker linkages, and expected Mains questions."
            nextPath="/current-tracker"
          />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#0F172A]">
      <Navbar user={navUser} />
      <ScrollRevealContainer>
        <CurrentTrackerClient items={items} />
      </ScrollRevealContainer>
      <Footer />
    </div>
  );
}
