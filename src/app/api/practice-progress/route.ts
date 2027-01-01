import { NextRequest, NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";

const VALID_TRACKS = new Set(["psir", "ugc", "gs2"]);

export async function POST(req: NextRequest) {
  try {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers: req.headers });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const track = String(body?.track ?? "").trim();
    if (!VALID_TRACKS.has(track)) {
      return NextResponse.json({ error: "Invalid track" }, { status: 400 });
    }

    const mcqAttempted = Math.max(0, Math.floor(Number(body?.mcqAttempted ?? 0) || 0));
    const mcqCorrect = Math.max(0, Math.floor(Number(body?.mcqCorrect ?? 0) || 0));
    const flashcardsViewed = Math.max(0, Math.floor(Number(body?.flashcardsViewed ?? 0) || 0));
    const flashcardsMastered = Math.max(0, Math.floor(Number(body?.flashcardsMastered ?? 0) || 0));

    if (
      mcqAttempted === 0 &&
      mcqCorrect === 0 &&
      flashcardsViewed === 0 &&
      flashcardsMastered === 0
    ) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const existing = await payload.find({
      collection: "practice-progress",
      where: {
        and: [
          { user: { equals: user.id } },
          { track: { equals: track } },
        ],
      },
      limit: 1,
      overrideAccess: true,
    });

    const now = new Date().toISOString();

    if (existing.docs.length > 0) {
      const doc = existing.docs[0];
      await payload.update({
        collection: "practice-progress",
        id: doc.id,
        overrideAccess: true,
        data: {
          userEmail: user.email,
          mcqAttempted: Math.max(Number(doc.mcqAttempted ?? 0), mcqAttempted),
          mcqCorrect: Math.max(Number(doc.mcqCorrect ?? 0), mcqCorrect),
          flashcardsViewed: Math.max(Number(doc.flashcardsViewed ?? 0), flashcardsViewed),
          flashcardsMastered: Math.max(Number(doc.flashcardsMastered ?? 0), flashcardsMastered),
          lastActivityAt: now,
        },
      });
    } else {
      await payload.create({
        collection: "practice-progress",
        overrideAccess: true,
        data: {
          user: user.id,
          userEmail: user.email,
          track: track as "psir" | "ugc" | "gs2",
          mcqAttempted,
          mcqCorrect,
          flashcardsViewed,
          flashcardsMastered,
          lastActivityAt: now,
        },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Practice progress sync error:", err);
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
