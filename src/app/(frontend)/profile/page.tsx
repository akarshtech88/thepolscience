import { headers as getHeaders } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";

import config from "@/payload.config";
import { UserProfileClient } from "@/components/profile/UserProfileClient";
import { getActiveUserPacks } from "@/lib/packs/getActiveUserPacks";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Student Profile",
  description: "Manage your THE POLSCIENCE student account and active packs.",
  path: "/profile",
  noIndex: true,
});

export default async function ProfilePage() {
  const headers = await getHeaders();
  const payloadConfig = await config;
  const payload = await getPayload({ config: payloadConfig });
  const { user } = await payload.auth({ headers });

  if (!user) {
    redirect("/resources");
  }

  const activeUserPacks = await getActiveUserPacks(payload, user.id);

  return (
    <UserProfileClient
      user={{
        id: user.id,
        email: user.email,
        name: user.name ?? null,
        avatarUrl: user.avatarUrl ?? null,
        role: user.role ?? null,
        plan: user.plan ?? null,
        authProvider: user.authProvider ?? null,
        createdAt: user.createdAt ?? null,
        updatedAt: user.updatedAt ?? null,
      }}
      activeUserPacks={activeUserPacks}
    />
  );
}
