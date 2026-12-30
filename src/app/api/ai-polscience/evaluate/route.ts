import { NextRequest, NextResponse, after } from "next/server";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";
import config from "@/payload.config";
import {
  findEligibleUserPack,
  processSubmission,
} from "@/lib/ai-polscience/processor";

export const maxDuration = 60;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

async function getPdfPageCount(buffer: Buffer): Promise<number> {
  const raw = buffer.toString("latin1");
  if (!raw.slice(0, 1024).includes("%PDF-")) {
    throw new Error("Invalid PDF header");
  }

  try {
    const [{ pathToFileURL }, path, pdfjs] = await Promise.all([
      import("node:url"),
      import("node:path"),
      import("pdfjs-dist/legacy/build/pdf.mjs"),
    ]);
    const workerPath = path.join(
      process.cwd(),
      "node_modules",
      "pdfjs-dist",
      "legacy",
      "build",
      "pdf.worker.mjs",
    );
    pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
    }).promise;
    const pages = doc.numPages;
    await doc.cleanup();
    return pages;
  } catch (err) {
    // If pdfjs worker fails to load in Next.js server bundle, fall back to
    // lightweight PDF structure inspection (rejecting encrypted PDFs).
    if (/\/Encrypt\b/.test(raw)) {
      throw err;
    }
    const pageMatches = raw.match(/\/Type\s*\/Page(?![sA-Za-z])/g);
    if (pageMatches && pageMatches.length > 0) {
      return pageMatches.length;
    }
    const countMatch = raw.match(/\/Type\s*\/Pages\b[\s\S]{0,400}?\/Count\s+(\d+)/);
    if (countMatch?.[1]) {
      return Number(countMatch[1]);
    }
    throw err;
  }
}

export async function POST(req: NextRequest) {
  try {
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to evaluate your answer." },
        { status: 401 },
      );
    }

    const formData = await req.formData();
    const track = String(formData.get("track") ?? "psir") as "psir" | "gs2";
    const questionId = String(formData.get("questionId") ?? "").trim();
    const mode = String(formData.get("mode") ?? "type") as "upload" | "type";
    const answerText = String(formData.get("answerText") ?? "").trim();
    const fileEntry = formData.get("file");

    if (!questionId) {
      return NextResponse.json(
        { error: "Please select a question first." },
        { status: 400 },
      );
    }

    if (mode !== "upload" && mode !== "type") {
      return NextResponse.json(
        { error: "Invalid submission mode." },
        { status: 400 },
      );
    }

    // Look up question on server (never trust client question text or marks)
    const question = await payload
      .findByID({
        collection: "answer-questions",
        id: questionId,
        overrideAccess: true,
      })
      .catch(() => null);

    if (!question || !question.isActive) {
      return NextResponse.json(
        { error: "Selected question is not available." },
        { status: 404 },
      );
    }

    // Check if this question is part of a daily schedule
    const dailyRes = await payload.find({
      collection: "daily-schedule",
      where: { question: { equals: question.id } },
      limit: 1,
      overrideAccess: true,
    });
    const isDailyQuestion = dailyRes.docs.length > 0;

    // Paid plan pack gating (disabled in Free Hobby mode; set ENABLE_PAID_PLANS=true to re-enable)
    const paidPlansEnabled = process.env.ENABLE_PAID_PLANS === "true";
    const legacyProUnlimited =
      user.plan === "pro" &&
      process.env.ENABLE_LEGACY_PRO_UNLIMITED === "true";

    let eligiblePack = null;
    if (paidPlansEnabled && !legacyProUnlimited) {
      eligiblePack = await findEligibleUserPack(
        payload,
        user.id,
        isDailyQuestion,
      );
      if (!eligiblePack) {
        return NextResponse.json(
          { error: "No active pack" },
          { status: 402 },
        );
      }
    }

    // Reject if student already has a pending or evaluating submission
    const inFlightRes = await payload.find({
      collection: "answer-submissions",
      where: {
        and: [
          { user: { equals: user.id } },
          { status: { in: ["pending", "evaluating"] } },
        ],
      },
      limit: 1,
      overrideAccess: true,
    });

    if (inFlightRes.totalDocs > 0) {
      return NextResponse.json(
        {
          error:
            "You already have an answer being evaluated. Please wait for it to finish.",
        },
        { status: 409 },
      );
    }

    const maxFileMb = Number(process.env.MAX_FILE_MB || 5);
    const maxPdfPages = Number(process.env.MAX_PDF_PAGES || 4);

    let mediaId: number | undefined;
    let inlineFileBuffer: Buffer | undefined;
    let inlineFileMimeType: string | undefined;

    if (mode === "upload") {
      if (!(fileEntry instanceof File) || fileEntry.size === 0) {
        return NextResponse.json(
          { error: "Please attach a PDF or image of your answer sheet." },
          { status: 400 },
        );
      }

      if (!ALLOWED_MIME_TYPES.has(fileEntry.type)) {
        return NextResponse.json(
          { error: "Only PDF, JPG, PNG, or WebP files are allowed." },
          { status: 400 },
        );
      }

      if (fileEntry.size > maxFileMb * 1024 * 1024) {
        return NextResponse.json(
          { error: `File is too large. Maximum allowed size is ${maxFileMb} MB.` },
          { status: 400 },
        );
      }

      const arrayBuffer = await fileEntry.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (fileEntry.type === "application/pdf") {
        try {
          const pages = await getPdfPageCount(buffer);
          if (pages > maxPdfPages) {
            return NextResponse.json(
              {
                error: `PDF has ${pages} pages. Maximum allowed is ${maxPdfPages} pages.`,
              },
              { status: 400 },
            );
          }
        } catch {
          return NextResponse.json(
            { error: "Could not read PDF. Please upload a valid, unencrypted PDF." },
            { status: 400 },
          );
        }
      }

      inlineFileBuffer = buffer;
      inlineFileMimeType = fileEntry.type;

      try {
        const mediaDoc = await payload.create({
          collection: "media",
          overrideAccess: true,
          data: {
            alt: `Answer sheet by ${user.email}`,
          },
          file: {
            data: buffer,
            mimetype: fileEntry.type,
            name: fileEntry.name || "answer-sheet",
            size: fileEntry.size,
          },
        });

        mediaId = mediaDoc.id;
      } catch (mediaErr) {
        // On serverless platforms with read-only disk (e.g. Vercel without R2),
        // continue evaluation using the in-memory file buffer.
        console.warn(
          "Media disk upload skipped (read-only filesystem):",
          mediaErr instanceof Error ? mediaErr.message : mediaErr,
        );
      }
    } else if (!answerText) {
      return NextResponse.json(
        { error: "Please write your answer before submitting." },
        { status: 400 },
      );
    }

    const submission = await payload.create({
      collection: "answer-submissions",
      overrideAccess: true,
      data: {
        user: user.id,
        question: question.id,
        track: track === "gs2" ? "gs2" : "psir",
        mode,
        file: mediaId,
        answerText: mode === "type" ? answerText : undefined,
        status: "pending",
        maxMarks: question.maxMarks,
        attempts: 0,
      },
    });

    const userPackId = eligiblePack?.id ?? null;

    after(async () => {
      await processSubmission(payload, submission.id, {
        userPackId,
        isDailyQuestion,
        inlineFileBuffer,
        inlineFileMimeType,
      });
    });

    return NextResponse.json({
      submissionId: String(submission.id),
      status: "pending",
    });
  } catch (err) {
    console.error("POST /api/ai-polscience/evaluate error:", err);
    return NextResponse.json(
      { error: "Unable to submit your answer right now. Please try again." },
      { status: 500 },
    );
  }
}
