import { Suspense } from "react";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";

import config from "@/payload.config";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ResourcesDetailClient } from "@/components/resources/ResourcesDetailClient";
import { ResourcesAuthGate } from "@/components/ResourcesAuthGate";
// import { PolSciencePageLoader } from "@/components/PolSciencePageLoader";
import { getCachedResourcesPage } from "@/lib/server/publicCache";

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
