import { headers as getHeaders } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getPayload } from "payload";
import config from "@/payload.config";
import { checkAdminUser } from "@/collections/access";
import { getPacificDateYYYYMMDD } from "@/lib/ai-polscience/processor";
import {
  AdminTestClient,
  type AdminTestSubmissionRow,
} from "@/components/admin-test/AdminTestClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Admin Test",
  description: "Internal evaluation testing utility.",
  path: "/admin-test",
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function AdminTestPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const headers = await getHeaders();
  const payloadConfig = await config;
  const payload = await getPayload({ config: payloadConfig });
  const { user } = await payload.auth({ headers });

  if (!user) {
    redirect("/admin");
  }
  if (!checkAdminUser(user)) {
    notFound();
  }

  const pacificDate = getPacificDateYYYYMMDD();
  const dailyLimit = Number(process.env.DAILY_REQUEST_LIMIT || 450);

  const [usageRes, submissionsRes] = await Promise.all([
    payload.find({
      collection: "usage-counter",
      where: { date: { equals: pacificDate } },
      limit: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: "answer-submissions",
      sort: "-createdAt",
      limit: 20,
      depth: 1,
      overrideAccess: true,
    }),
  ]);

  const todayCount = usageRes.docs[0]?.count ?? 0;

  const rows: AdminTestSubmissionRow[] = submissionsRes.docs.map((doc) => {
    const studentObj =
      typeof doc.user === "object" && doc.user !== null ? doc.user : null;
    const qObj =
      typeof doc.question === "object" && doc.question !== null
        ? doc.question
        : null;
    return {
      id: String(doc.id),
      studentEmail: studentObj?.email ?? "—",
      questionText: qObj?.questionText ?? "—",
      status: doc.status,
      score: doc.score ?? null,
      maxMarks: doc.maxMarks ?? null,
      modelUsed: doc.modelUsed ?? "",
      tokensInput: doc.tokensInput ?? null,
      tokensOutput: doc.tokensOutput ?? null,
      manualReviewRequested: Boolean(doc.manualReviewRequested),
      errorMessage: doc.errorMessage ?? "",
      createdAt: doc.createdAt ?? "",
    };
  });

  return (
    <AdminTestClient
      pacificDate={pacificDate}
      todayCount={todayCount}
      dailyLimit={dailyLimit}
      submissions={rows}
    />
  );
}
