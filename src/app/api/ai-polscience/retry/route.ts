import { NextRequest, NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";
import { processSubmission } from "@/lib/ai-polscience/processor";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    const authHeader = req.headers.get("authorization");
    const headerSecret = req.headers.get("x-cron-secret");

    if (
      !secret ||
      (authHeader !== `Bearer ${secret}` && headerSecret !== secret)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    // 1. Move submissions stuck in "evaluating" for > 5 minutes back to "pending"
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const stuckRes = await payload.find({
      collection: "answer-submissions",
      where: {
        and: [
          { status: { equals: "evaluating" } },
          { updatedAt: { less_than: fiveMinutesAgo } },
        ],
      },
      limit: 20,
      overrideAccess: true,
    });

    for (const doc of stuckRes.docs) {
      await payload.update({
        collection: "answer-submissions",
        id: doc.id,
        data: { status: "pending" },
        overrideAccess: true,
      });
    }

    // 2. Process up to 3 pending submissions
    const pendingRes = await payload.find({
      collection: "answer-submissions",
      where: { status: { equals: "pending" } },
      sort: "createdAt",
      limit: 3,
      overrideAccess: true,
    });

    await Promise.all(
      pendingRes.docs.map((doc) => processSubmission(payload, doc.id)),
    );

    return NextResponse.json({
      resetStuck: stuckRes.docs.length,
      processed: pendingRes.docs.length,
    });
  } catch (err) {
    console.error("POST /api/ai-polscience/retry error:", err);
    return NextResponse.json(
      { error: "Retry worker failed." },
      { status: 500 },
    );
  }
}
