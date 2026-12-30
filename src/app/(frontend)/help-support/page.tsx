import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";

import config from "@/payload.config";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HelpSupportClient } from "@/components/help-support/HelpSupportClient";
import { ScrollRevealContainer } from "@/components/ui/ScrollRevealContainer";
import { helpSupportData } from "@/lib/help/helpData";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Help & Student Support",
  description:
    "Get answers to frequently asked questions, course access guidance, and direct student support from THE POLSCIENCE team.",
  path: "/help-support",
});

export interface StudentSupportTicket {
  id: string;
  topic: string;
  message: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export default async function HelpSupportPage() {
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

  let userTickets: StudentSupportTicket[] = [];
  if (navUser?.id) {
    const ticketsRes = await payload.find({
      collection: "support-tickets",
      where: { user: { equals: navUser.id } },
      sort: "-createdAt",
      limit: 20,
      overrideAccess: true,
    });
    userTickets = ticketsRes.docs.map((t) => ({
      id: String(t.id),
      topic: t.topic,
      message: t.message,
      status: t.status as "open" | "in_progress" | "resolved",
      createdAt: t.createdAt ?? "",
    }));
  }

  return (
    <div className="min-h-screen text-ink">
      <Navbar user={navUser} />
      <ScrollRevealContainer>
        <main>
          <HelpSupportClient
            content={helpSupportData}
            userEmail={navUser?.email ?? null}
            userTickets={userTickets}
          />
        </main>
      </ScrollRevealContainer>
      <Footer />
    </div>
  );
}
