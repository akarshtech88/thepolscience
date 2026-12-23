import { NextRequest, NextResponse } from "next/server";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";
import config from "@/payload.config";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const submission = await payload
      .findByID({
        collection: "answer-submissions",
        id,
        overrideAccess: true,
      })
      .catch(() => null);

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 },
      );
    }

    const ownerId =
      typeof submission.user === "object" && submission.user !== null
        ? submission.user.id
        : submission.user;

    if (String(ownerId) !== String(user.id) && user.role === "student") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({
      id: String(submission.id),
      status: submission.status,
      result: submission.result ?? null,
      errorMessage: submission.errorMessage || null,
      manualReviewRequested: Boolean(submission.manualReviewRequested),
    });
  } catch (err) {
    console.error("GET /api/ai-polscience/evaluate/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to check evaluation status." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const submission = await payload
      .findByID({
        collection: "answer-submissions",
        id,
        overrideAccess: true,
      })
      .catch(() => null);

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 },
      );
    }

    const ownerId =
      typeof submission.user === "object" && submission.user !== null
        ? submission.user.id
        : submission.user;

    if (String(ownerId) !== String(user.id)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await payload.update({
      collection: "answer-submissions",
      id: submission.id,
      data: { manualReviewRequested: true },
      overrideAccess: true,
    });

    return NextResponse.json({ ok: true, manualReviewRequested: true });
  } catch (err) {
    console.error("PATCH /api/ai-polscience/evaluate/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to request manual review." },
      { status: 500 },
    );
  }
}
