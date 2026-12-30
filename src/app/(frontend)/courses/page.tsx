import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";

import config from "@/payload.config";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NewYearSaleSection } from "@/components/offers/NewYearSaleSection";
import { ScrollRevealContainer } from "@/components/ui/ScrollRevealContainer";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Live PSIR Optional Courses",
  description:
    "Explore Shashank Tyagi's live UPSC PSIR Optional 2027–28 Batch 2 and Target 300+ courses — New Year's Resolution Sale with 65% Off and Free Resolution Kit.",
  path: "/courses",
  keywords: [
    "PSIR Optional Live Course",
    "PSIR Optional 2027 2028",
    "PSIR Target 300+",
    "Shashank Tyagi PSIR Batch",
  ],
});

export default async function CoursesPage() {
  const headers = await getHeaders();
  const payloadConfig = await config;
  const payload = await getPayload({ config: payloadConfig });
  const { user } = await payload.auth({ headers });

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

  return (
    <div className="min-h-screen text-[#0F172A]">
      <Navbar user={navUser} />
      <ScrollRevealContainer>
        <main className="pt-20 md:pt-24">
          <NewYearSaleSection />
        </main>
      </ScrollRevealContainer>
      <Footer />
    </div>
  );
}
