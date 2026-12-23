import { NextResponse, after } from "next/server";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";
import config from "@/payload.config";
import { checkAdminUser } from "@/collections/access";
import { processSubmission } from "@/lib/ai-polscience/processor";

export const maxDuration = 60;

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production." }, { status: 404 });
  }

  try {
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!checkAdminUser(user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const qRes = await payload.find({
      collection: "answer-questions",
      where: { isActive: { equals: true } },
      limit: 1,
      overrideAccess: true,
    });
    const question = qRes.docs[0];
    if (!question) {
      return NextResponse.json(
        { error: "No active AnswerQuestion found in database." },
        { status: 400 },
      );
    }

    const sampleText =
      "In A Theory of Justice, John Rawls uses the Original Position and Veil of Ignorance as a heuristic device. Communitarian thinkers like Michael Sandel argue this presupposes an unencumbered self, Charles Taylor critiques atomism through the social thesis, and Michael Walzer emphasizes spheres of justice rooted in shared social meanings. Rawls later clarifies in Political Liberalism that his conception is political, not metaphysical.";

    const createdIds: Array<string | number> = [];

    for (let i = 1; i <= 10; i++) {
      const sub = await payload.create({
        collection: "answer-submissions",
        overrideAccess: true,
        data: {
          user: user.id,
          question: question.id,
          track: question.track,
          mode: "type",
          answerText: `[Burst Test #${i}] ${sampleText}`,
          status: "pending",
          maxMarks: question.maxMarks,
          attempts: 0,
        },
      });
      createdIds.push(sub.id);
    }

    after(async () => {
      await Promise.all(
        createdIds.map((id) => processSubmission(payload, id)),
      );
    });

    return NextResponse.json({
      ok: true,
      count: createdIds.length,
      submissionIds: createdIds.map(String),
    });
  } catch (err) {
    console.error("POST /api/admin-test/burst error:", err);
    return NextResponse.json(
      { error: "Failed to queue burst test submissions." },
      { status: 500 },
    );
  }
}
