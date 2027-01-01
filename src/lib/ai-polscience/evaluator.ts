import { GoogleGenAI } from "@google/genai";
import type { EvaluationResult } from "./types";

export interface EvaluateInput {
  questionText: string;
  paper: string;
  maxMarks: number;
  wordLimit: number;
  modelAnswer?: string | null;
  markingScheme?: string | null;
  topperScript?: string | null;
  mode: "upload" | "type";
  answerText?: string;
  fileBuffer?: Buffer;
  fileMimeType?: string;
}

export interface EvaluateOutput {
  result: EvaluationResult;
  modelUsed: string;
  tokensInput: number;
  tokensOutput: number;
  attempts: number;
}

const KNOWN_SCHOLARS = [
  "Plato",
  "Aristotle",
  "Machiavelli",
  "Hobbes",
  "Locke",
  "Rousseau",
  "Mill",
  "Marx",
  "Gramsci",
  "Arendt",
  "Rawls",
  "Nozick",
  "Sen",
  "Ambedkar",
  "Gandhi",
  "Kautilya",
  "Savarkar",
  "Morgenthau",
  "Waltz",
  "Mearsheimer",
  "Wendt",
  "Keohane",
  "Nye",
  "Austin",
  "Kothari",
  "Jaishankar",
  "Menon",
  "Green",
  "Laski",
  "Popper",
  "Sandel",
  "Taylor",
  "Walzer",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatusError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("429") ||
    msg.includes("503") ||
    msg.toLowerCase().includes("quota") ||
    msg.toLowerCase().includes("rate") ||
    msg.toLowerCase().includes("overloaded") ||
    msg.toLowerCase().includes("unavailable")
  );
}

function buildPrompt(input: EvaluateInput): string {
  const hasModelAnswer = Boolean(input.modelAnswer?.trim());
  const hasMarkingScheme = Boolean(input.markingScheme?.trim());
  const hasTopperScript = Boolean(input.topperScript?.trim());

  const topperLine = hasTopperScript
    ? `Topper reference script (source of truth for benchmark):\n${input.topperScript!.trim()}\n`
    : "Topper reference script: Not provided. Derive topperBenchmark strictly from the teacher's model answer and marking scheme.\n";

  return `You are a strict, impartial UPSC Political Science and International Relations (PSIR) Mains answer examiner.
Question: ${input.questionText}
Paper: ${input.paper}. Maximum marks: ${input.maxMarks}. Word limit: ${input.wordLimit} words.

Teacher's model answer (ONLY source of truth):
${hasModelAnswer ? input.modelAnswer!.trim() : "Evaluate strictly against the question demand and marking scheme below."}

Marking scheme (exact rubric & mark split):
${hasMarkingScheme ? input.markingScheme!.trim() : `Introduction, Body, Conclusion summing to ${input.maxMarks} marks.`}

${topperLine}
STRICT PRODUCTION RULES (NO EXCEPTIONS):
1. Read the student's answer (attached PDF/image or typed text). If handwriting or image is unreadable/blurry, state that clearly and do NOT guess or fabricate text.
2. Judge ONLY against the teacher's model answer, marking scheme, and topper reference above. NEVER invent content the student did not write.
3. NEVER introduce external thinkers, scholars, books, or concepts into suggestedThinkers, marginNotes, or topperBenchmark that are NOT in the teacher's model answer, marking scheme, topper reference, or the student's own answer.
4. EXACT DIMENSIONS: If the marking scheme specifies section names and mark weights (e.g. "Intro (3M), Body (8M), Conclusion (4M)"), you MUST use those exact dimension labels and max values, summing strictly to ${input.maxMarks}. Do NOT add extra dimensions like "Structure" or split marks differently unless the marking scheme has no breakdown.
5. REALISTIC UPSC CALIBRATION & WORD LIMIT: Grade like a strict UPSC Mains examiner (typical solid answer: 55%-70% of maxMarks; truly exceptional concise answer within word limit: 72%-82%; reserve >85% only for near-perfect answers within word limit). If the student's wordCount exceeds ${input.wordLimit} words by more than 20%, deduct marks proportionally in the relevant dimension(s) and flag the word-limit breach in marginNotes.
6. MATH CONSISTENCY: The sum of dimension scores MUST equal the overall "score", and the sum of dimension max values MUST equal ${input.maxMarks}.
7. Return ONLY valid JSON matching this exact shape:
{
  "score": number,
  "maxMarks": ${input.maxMarks},
  "band": string,
  "wordCount": number,
  "dimensions": [{"label": string, "score": number, "max": number, "note": string}],
  "matchedThinkers": [string],
  "suggestedThinkers": [string],
  "marginNotes": [{"type": "strength" | "gap" | "tip", "section": string, "comment": string}],
  "topperBenchmark": {"topperHighlight": string, "modelStructure": [string]}
}`;
}

function normalizeEvaluationJson(
  raw: Record<string, unknown>,
  maxMarks: number,
  fallbackWordCount: number,
): EvaluationResult {
  const dimensions = Array.isArray(raw.dimensions)
    ? raw.dimensions.map((d: Record<string, unknown>) => {
        const max = Math.max(0.5, Number(d?.max ?? maxMarks / 4) || maxMarks / 4);
        const score = Math.max(
          0,
          Math.min(max, +(Number(d?.score ?? 0) || 0).toFixed(1)),
        );
        return {
          label: String(d?.label ?? "Criterion"),
          score,
          max,
          note: String(d?.note ?? ""),
        };
      })
    : [];

  const rawScore =
    dimensions.length > 0
      ? dimensions.reduce((sum, d) => sum + d.score, 0)
      : Number(raw.score ?? 0);

  const clampedScore = Math.max(
    0,
    Math.min(maxMarks, Number.isFinite(rawScore) ? +rawScore.toFixed(1) : 0),
  );

  const marginNotes = Array.isArray(raw.marginNotes)
    ? raw.marginNotes.map((n: Record<string, unknown>) => {
        const t = String(n?.type ?? "tip");
        const type: "strength" | "gap" | "tip" =
          t === "strength" || t === "gap" ? t : "tip";
        return {
          type,
          section: String(n?.section ?? "General"),
          comment: String(n?.comment ?? ""),
        };
      })
    : [];

  const tb =
    raw.topperBenchmark && typeof raw.topperBenchmark === "object"
      ? (raw.topperBenchmark as Record<string, unknown>)
      : {};

  return {
    score: clampedScore,
    maxMarks,
    band: String(
      raw.band ||
        (clampedScore / maxMarks >= 0.65
          ? "Topper-Ready"
          : clampedScore / maxMarks >= 0.45
            ? "Good Mains Standard"
            : "Needs Improvement"),
    ),
    wordCount: Number(raw.wordCount ?? fallbackWordCount) || fallbackWordCount,
    dimensions,
    matchedThinkers: Array.isArray(raw.matchedThinkers)
      ? raw.matchedThinkers.map(String)
      : [],
    suggestedThinkers: Array.isArray(raw.suggestedThinkers)
      ? raw.suggestedThinkers.map(String)
      : [],
    marginNotes,
    topperBenchmark: {
      topperHighlight: String(
        tb.topperHighlight ??
          "Anchor every UPSC answer with a crisp definition, named scholars, and contemporary Indian/global linkage.",
      ),
      modelStructure: Array.isArray(tb.modelStructure)
        ? tb.modelStructure.map(String)
        : [],
    },
    poweredBy: "gemini",
  };
}

export function runDeterministicRubricFallback(
  input: EvaluateInput,
): EvaluationResult {
  const answerText = input.answerText || "";
  const words = answerText.trim() ? answerText.trim().split(/\s+/).length : 0;
  const maxMarks = input.maxMarks || 15;
  const lower = `${input.questionText} ${answerText}`.toLowerCase();

  const matched = KNOWN_SCHOLARS.filter((s) =>
    answerText.toLowerCase().includes(s.toLowerCase()),
  );
  const suggested = KNOWN_SCHOLARS.filter(
    (s) =>
      lower.includes(s.toLowerCase()) &&
      !matched.some((m) => m.toLowerCase() === s.toLowerCase()),
  ).slice(0, 4);

  const wordRatio = Math.min(1, words / (input.wordLimit || 200));
  const introScore = +(Math.min(1, 0.5 + wordRatio * 0.45) * (maxMarks * 0.2)).toFixed(1);
  const thinkerScore = +(
    Math.min(1, 0.3 + matched.length * 0.22) *
    (maxMarks * 0.3)
  ).toFixed(1);
  const structureScore = +(
    Math.min(1, 0.45 + (answerText.includes("\n") ? 0.4 : 0.15)) *
    (maxMarks * 0.3)
  ).toFixed(1);
  const linkScore = +(
    Math.min(
      1,
      0.35 +
        (lower.includes("india") || lower.includes("article") ? 0.45 : 0.15),
    ) *
    (maxMarks * 0.2)
  ).toFixed(1);

  const totalScore = Math.min(
    maxMarks,
    +(introScore + thinkerScore + structureScore + linkScore).toFixed(1),
  );

  return {
    score: totalScore,
    maxMarks,
    band:
      totalScore / maxMarks >= 0.65
        ? "Topper-Ready"
        : totalScore / maxMarks >= 0.48
          ? "Strong Mains Standard"
          : "Needs Substantiation",
    wordCount: words,
    dimensions: [
      {
        label: "Introduction",
        score: introScore,
        max: +(maxMarks * 0.2).toFixed(1),
        note: "Evaluated via fallback rubric engine.",
      },
      {
        label: "Content & Thinkers",
        score: thinkerScore,
        max: +(maxMarks * 0.3).toFixed(1),
        note:
          matched.length > 0
            ? `Cited: ${matched.join(", ")}.`
            : "Add named scholars from your lecture notes.",
      },
      {
        label: "Structure",
        score: structureScore,
        max: +(maxMarks * 0.3).toFixed(1),
        note: "Use clear subheadings for Intro, Body, and Conclusion.",
      },
      {
        label: "Contemporary Linkage",
        score: linkScore,
        max: +(maxMarks * 0.2).toFixed(1),
        note: "Connect theory to Indian constitutional or IR examples.",
      },
    ],
    matchedThinkers: matched,
    suggestedThinkers: suggested,
    marginNotes: [
      {
        type: matched.length >= 2 ? "strength" : "gap",
        section: "Scholarly Depth",
        comment:
          matched.length >= 2
            ? `Good inclusion of ${matched.join(", ")}.`
            : "Add relevant thinkers from your PSIR Quote Kit.",
      },
      {
        type: "tip",
        section: "Conclusion",
        comment:
          "Conclude with a balanced normative-practical synthesis within the word limit.",
      },
    ],
    topperBenchmark: {
      topperHighlight:
        "Model answers anchor every response with a crisp definition, 3–4 named scholars, and 1 contemporary illustration.",
      modelStructure: [
        "Intro (30 words): Define core concept + thinker.",
        "Body (130 words): Arguments + counter-thinkers.",
        "Conclusion (40 words): Balanced synthesis.",
      ],
    },
    poweredBy: "rubric-engine",
  };
}

export async function evaluateAnswer(
  input: EvaluateInput,
): Promise<EvaluateOutput> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const primaryModel =
    process.env.GEMINI_MODEL_PRIMARY || "gemini-3.5-flash-lite";
  const backupModel =
    process.env.GEMINI_MODEL_BACKUP || "gemini-3.1-flash-lite";
  const forcePrimaryFail = process.env.FORCE_PRIMARY_FAIL === "true";

  const ai = new GoogleGenAI({ apiKey });
  const promptText = buildPrompt(input);
  const fallbackWords = input.answerText?.trim()
    ? input.answerText.trim().split(/\s+/).length
    : 0;

  const contents: Array<
    string | { inlineData: { data: string; mimeType: string } }
  > = [promptText];

  if (input.mode === "upload" && input.fileBuffer && input.fileMimeType) {
    contents.push({
      inlineData: {
        data: input.fileBuffer.toString("base64"),
        mimeType: input.fileMimeType,
      },
    });
  } else if (input.answerText) {
    contents.push(`Student's typed answer:\n${input.answerText}`);
  }

  const modelsToTry = [primaryModel, backupModel];
  const backoffs = [2000, 4000];
  let attempts = 0;
  let lastError: unknown = null;

  for (const modelName of modelsToTry) {
    for (let retry = 0; retry <= 2; retry++) {
      attempts += 1;
      const startedAt = Date.now();
      try {
        if (forcePrimaryFail && modelName === primaryModel) {
          throw new Error("503 Service Unavailable (FORCE_PRIMARY_FAIL)");
        }

        const callModel = (withThinking: boolean) =>
          ai.models.generateContent({
            model: modelName,
            contents,
            config: withThinking
              ? {
                  responseMimeType: "application/json",
                  thinkingConfig: { thinkingBudget: 512 },
                }
              : {
                  responseMimeType: "application/json",
                },
          });

        let response;
        let usedThinking = true;
        try {
          response = await callModel(true);
        } catch (argErr) {
          const msg = argErr instanceof Error ? argErr.message : String(argErr);
          if (msg.includes("400") || msg.includes("INVALID_ARGUMENT")) {
            usedThinking = false;
            response = await callModel(false);
          } else {
            throw argErr;
          }
        }

        const rawText = response.text ?? "";
        let parsed: Record<string, unknown> | null = null;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          // Retry once if invalid JSON
          attempts += 1;
          const retryRes = await callModel(usedThinking);
          parsed = JSON.parse(retryRes.text ?? "");
        }

        if (!parsed || typeof parsed !== "object") {
          throw new Error("Model returned invalid JSON structure.");
        }

        const tokensInput = response.usageMetadata?.promptTokenCount ?? 0;
        const tokensOutput = response.usageMetadata?.candidatesTokenCount ?? 0;
        const modelUsed = response.modelVersion || modelName;
        const durationMs = Date.now() - startedAt;

        console.log(
          `[AI PolScience] requested=${modelName} used=${modelUsed} tokens_in=${tokensInput} tokens_out=${tokensOutput} duration=${durationMs}ms attempts=${attempts}`,
        );

        return {
          result: normalizeEvaluationJson(
            parsed,
            input.maxMarks,
            fallbackWords,
          ),
          modelUsed,
          tokensInput,
          tokensOutput,
          attempts,
        };
      } catch (err) {
        lastError = err;
        const durationMs = Date.now() - startedAt;
        console.error(
          `[AI PolScience] model=${modelName} attempt=${retry + 1} duration=${durationMs}ms error=`,
          err instanceof Error ? err.message : err,
        );

        if (isRetryableStatusError(err) && retry < 2) {
          await sleep(backoffs[retry]);
          continue;
        }
        break;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Evaluation service is temporarily busy. Please try again in a moment.");
}
