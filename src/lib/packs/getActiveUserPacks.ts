import type { Payload } from "payload";
import type { ActiveUserPackSummary } from "@/lib/ai-polscience/types";

export async function getActiveUserPacks(
  payload: Payload,
  userId: string | number,
): Promise<ActiveUserPackSummary[]> {
  const nowIso = new Date().toISOString();

  const res = await payload.find({
    collection: "user-packs",
    where: {
      and: [
        { user: { equals: userId } },
        { status: { equals: "active" } },
        { questionsRemaining: { greater_than: 0 } },
      ],
    },
    sort: "expiresAt",
    limit: 20,
    depth: 1,
    overrideAccess: true,
  });

  return res.docs
    .filter((up) => !up.expiresAt || up.expiresAt > nowIso)
    .map((up) => {
      const packObj =
        typeof up.pack === "object" && up.pack !== null ? up.pack : null;
      return {
        id: String(up.id),
        packName: packObj?.name ?? "Active Pack",
        kind: (packObj?.kind ?? "pay_per_question") as
          | "pay_per_question"
          | "daily_programme"
          | "notes",
        questionsRemaining: up.questionsRemaining,
        questionsTotal: up.questionsTotal,
        expiresAt: up.expiresAt ?? null,
      };
    });
}
