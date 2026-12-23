import { Suspense } from "react";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";

import config from "@/payload.config";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AiPolScienceClient } from "@/components/ai-polscience/AiPolScienceClient";
import { ResourcesAuthGate } from "@/components/ResourcesAuthGate";
import { getActiveUserPacks } from "@/lib/packs/getActiveUserPacks";
import {
  getCachedAiPolScienceCatalog,
  getCachedAiPolScienceHub,
} from "@/lib/server/publicCache";

export default async function AiPolSciencePage() {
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

  const [
    { publicTopics, publicSchedules, publicPacks },
    hubContent,
    activeUserPacks,
  ] = await Promise.all([
    getCachedAiPolScienceCatalog(),
    getCachedAiPolScienceHub(),
    getActiveUserPacks(payload, navUser.id),
  ]);

  const activeUserPack = activeUserPacks[0] ?? null;

  const maxFileMb = Number(process.env.MAX_FILE_MB || 5);
  const maxPdfPages = Number(process.env.MAX_PDF_PAGES || 4);

  return (
    <div className="min-h-screen text-[#0F172A]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-6 pt-20 pb-20 text-sm text-slate-500">
            Loading AI PolScience...
          </div>
        }
      >
        <AiPolScienceClient
          user={navUser}
          topics={publicTopics}
          dailySchedules={publicSchedules}
          packs={publicPacks}
          activeUserPack={activeUserPack}
          activeUserPacks={activeUserPacks}
          maxFileMb={maxFileMb}
          maxPdfPages={maxPdfPages}
          hubContent={hubContent}
        />
      </Suspense>
    </div>
  );
}
