import type { Payload } from "payload";
import {
  evaluateAnswer,
  runDeterministicRubricFallback,
} from "./evaluator";

function getMaxConcurrency(): number {
  const val = Number(process.env.AI_MAX_CONCURRENCY || 10);
  return Number.isFinite(val) && val >= 1 ? Math.floor(val) : 10;
}

export function getPacificDateYYYYMMDD(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Los_Angeles",
  });
}

export async function checkAndIncrementDailyUsage(
  payload: Payload,
): Promise<{ allowed: boolean; count: number; limit: number }> {
  const limit = Number(process.env.DAILY_REQUEST_LIMIT || 450);
  const dateStr = getPacificDateYYYYMMDD();

  const existing = await payload.find({
    collection: "usage-counter",
    where: { date: { equals: dateStr } },
    limit: 1,
    overrideAccess: true,
  });

  if (existing.docs.length === 0) {
    await payload.create({
      collection: "usage-counter",
      overrideAccess: true,
      data: { date: dateStr, count: 1 },
    });
    return { allowed: true, count: 1, limit };
  }

  const doc = existing.docs[0];
  if (doc.count >= limit) {
    return { allowed: false, count: doc.count, limit };
  }

  const updated = await payload.update({
    collection: "usage-counter",
    id: doc.id,
    data: { count: doc.count + 1 },
    overrideAccess: true,
  });

  return { allowed: true, count: updated.count, limit };
}

export async function findEligibleUserPack(
  payload: Payload,
  userId: string | number,
  isDailyQuestion: boolean,
) {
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

  for (const up of res.docs) {
    if (up.expiresAt && up.expiresAt <= nowIso) {
      await payload.update({
        collection: "user-packs",
        id: up.id,
        data: { status: "expired" },
        overrideAccess: true,
      });
      continue;
    }

    const packKind =
      typeof up.pack === "object" && up.pack !== null ? up.pack.kind : null;

    if (packKind === "notes") continue;
    if (isDailyQuestion && packKind === "daily_programme") return up;
    if (packKind === "pay_per_question") return up;
  }

  return null;
}

async function atomicDecrementUserPack(
  payload: Payload,
  userPackId: string | number,
): Promise<boolean> {
  const current = await payload.findByID({
    collection: "user-packs",
    id: userPackId,
    overrideAccess: true,
  });

  if (!current || current.status !== "active" || current.questionsRemaining <= 0) {
    return false;
  }

  const nextRemaining = current.questionsRemaining - 1;
  const updated = await payload.update({
    collection: "user-packs",
    where: {
      and: [
        { id: { equals: userPackId } },
        { status: { equals: "active" } },
        { questionsRemaining: { equals: current.questionsRemaining } },
      ],
    },
    data: {
      questionsRemaining: nextRemaining,
      status: nextRemaining <= 0 ? "exhausted" : "active",
    },
    overrideAccess: true,
  });

  return updated.docs.length > 0;
}

export async function processSubmission(
  payload: Payload,
  submissionId: string | number,
  options?: {
    userPackId?: string | number | null;
    isDailyQuestion?: boolean;
    inlineFileBuffer?: Buffer;
    inlineFileMimeType?: string;
  },
): Promise<void> {
  let didClaimSlot = false;
  try {
    const maxConcurrency = getMaxConcurrency();
    // Enforce configurable max concurrency across database
    const evaluatingRes = await payload.find({
      collection: "answer-submissions",
      where: { status: { equals: "evaluating" } },
      limit: maxConcurrency + 1,
      overrideAccess: true,
    });

    if (evaluatingRes.totalDocs >= maxConcurrency) {
      return;
    }

    // Atomic claim: pending -> evaluating
    const existing = await payload.findByID({
      collection: "answer-submissions",
      id: submissionId,
      depth: 1,
      overrideAccess: true,
    });
    if (!existing || existing.status !== "pending") return;

    const claimed = await payload.update({
      collection: "answer-submissions",
      where: {
        and: [
          { id: { equals: submissionId } },
          { status: { equals: "pending" } },
        ],
      },
      data: {
        status: "evaluating",
        attempts: (existing.attempts ?? 0) + 1,
        errorMessage: "",
      },
      overrideAccess: true,
    });

    if (claimed.docs.length === 0) return;
    didClaimSlot = true;

    // Check daily Gemini limit
    const usage = await checkAndIncrementDailyUsage(payload);
    if (!usage.allowed) {
      await payload.update({
        collection: "answer-submissions",
        id: submissionId,
        data: {
          status: "pending",
          errorMessage: "High demand, your answer will be evaluated shortly.",
        },
        overrideAccess: true,
      });
      return;
    }

    const questionId =
      typeof existing.question === "object" && existing.question !== null
        ? existing.question.id
        : existing.question;

    const question = await payload.findByID({
      collection: "answer-questions",
      id: questionId,
      overrideAccess: true,
    });

    if (!question) {
      await payload.update({
        collection: "answer-submissions",
        id: submissionId,
        data: { status: "failed", errorMessage: "Question not found." },
        overrideAccess: true,
      });
      return;
    }

    let fileBuffer: Buffer | undefined = options?.inlineFileBuffer;
    let fileMimeType: string | undefined = options?.inlineFileMimeType;

    if (!fileBuffer && existing.mode === "upload" && existing.file) {
      const mediaDoc =
        typeof existing.file === "object"
          ? existing.file
          : await payload.findByID({
              collection: "media",
              id: existing.file,
              overrideAccess: true,
            });

      if (mediaDoc?.url && /^https?:\/\//i.test(mediaDoc.url)) {
        const res = await fetch(mediaDoc.url);
        if (res.ok) {
          fileBuffer = Buffer.from(await res.arrayBuffer());
          fileMimeType = mediaDoc.mimeType || "application/pdf";
        }
      } else if (mediaDoc?.filename) {
        const fs = await import("fs/promises");
        const path = await import("path");
        const filePath = path.resolve(process.cwd(), "media", mediaDoc.filename);
        fileBuffer = await fs.readFile(filePath);
        fileMimeType = mediaDoc.mimeType || "application/pdf";
      }
    }

    const evalInput = {
      questionText: question.questionText,
      paper: question.paper,
      maxMarks: question.maxMarks,
      wordLimit: question.wordLimit,
      modelAnswer: question.modelAnswer,
      markingScheme: question.markingScheme,
      topperScript: question.topperScript,
      mode: existing.mode as "upload" | "type",
      answerText: existing.answerText || undefined,
      fileBuffer,
      fileMimeType,
    };

    let outputResult;
    let modelUsed = "";
    let tokensInput = 0;
    let tokensOutput = 0;
    let attempts = existing.attempts ?? 1;

    try {
      const aiOut = await evaluateAnswer(evalInput);
      outputResult = aiOut.result;
      modelUsed = aiOut.modelUsed;
      tokensInput = aiOut.tokensInput;
      tokensOutput = aiOut.tokensOutput;
      attempts = (existing.attempts ?? 0) + aiOut.attempts;
    } catch (aiErr) {
      if (existing.mode === "type") {
        outputResult = runDeterministicRubricFallback(evalInput);
        modelUsed = "rubric-engine";
      } else {
        await payload.update({
          collection: "answer-submissions",
          id: submissionId,
          data: {
            status: "failed",
            errorMessage:
              aiErr instanceof Error
                ? aiErr.message
                : "Evaluation failed. Please try again.",
          },
          overrideAccess: true,
        });
        return;
      }
    }

    // Deduct 1 question credit ONLY when status becomes evaluated
    const userId =
      typeof existing.user === "object" && existing.user !== null
        ? existing.user.id
        : existing.user;

    const userObj =
      typeof existing.user === "object" && existing.user !== null
        ? existing.user
        : await payload.findByID({
            collection: "users",
            id: userId,
            overrideAccess: true,
          });

    const paidPlansEnabled = process.env.ENABLE_PAID_PLANS === "true";
    const legacyProUnlimited =
      userObj?.plan === "pro" &&
      process.env.ENABLE_LEGACY_PRO_UNLIMITED === "true";

    if (paidPlansEnabled && !legacyProUnlimited) {
      const targetPackId =
        options?.userPackId ??
        (
          await findEligibleUserPack(
            payload,
            userId,
            Boolean(options?.isDailyQuestion),
          )
        )?.id;

      if (!targetPackId) {
        await payload.update({
          collection: "answer-submissions",
          id: submissionId,
          data: {
            status: "failed",
            errorMessage: "No active pack available to deduct credit.",
          },
          overrideAccess: true,
        });
        return;
      }

      const deducted = await atomicDecrementUserPack(payload, targetPackId);
      if (!deducted) {
        await payload.update({
          collection: "answer-submissions",
          id: submissionId,
          data: {
            status: "failed",
            errorMessage:
              "Your pack has no remaining questions. Please purchase a new pack.",
          },
          overrideAccess: true,
        });
        return;
      }
    }

    await payload.update({
      collection: "answer-submissions",
      id: submissionId,
      data: {
        status: "evaluated",
        result: outputResult as unknown as Record<string, unknown>,
        score: outputResult.score,
        maxMarks: outputResult.maxMarks,
        modelUsed,
        tokensInput,
        tokensOutput,
        attempts,
        errorMessage: "",
      },
      overrideAccess: true,
    });
  } catch (err) {
    console.error("processSubmission unexpected error:", err);
    await payload
      .update({
        collection: "answer-submissions",
        id: submissionId,
        data: {
          status: "failed",
          errorMessage: "Unexpected error during evaluation. No credit deducted.",
        },
        overrideAccess: true,
      })
      .catch(() => {});
  } finally {
    if (didClaimSlot) {
      try {
        const nextQueued = await payload.find({
          collection: "answer-submissions",
          where: {
            and: [
              { status: { equals: "pending" } },
              {
                or: [
                  { errorMessage: { exists: false } },
                  { errorMessage: { equals: "" } },
                ],
              },
            ],
          },
          sort: "createdAt",
          limit: 1,
          overrideAccess: true,
        });
        const nextDoc = nextQueued.docs[0];
        if (nextDoc) {
          await processSubmission(payload, nextDoc.id);
        }
      } catch (drainErr) {
        console.error("Queue drain error:", drainErr);
      }
    }
  }
}
