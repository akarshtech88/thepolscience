import { NextRequest, NextResponse } from "next/server";
import { headers as getHeaders } from "next/headers";
import { getPayload, type Where } from "payload";
import config from "@/payload.config";
import { checkAdminUser } from "@/collections/access";
import type { EvaluationResult } from "@/lib/ai-polscience/types";

function escapeCsvCell(raw: unknown): string {
  let str = raw == null ? "" : String(raw);
  // Neutralize spreadsheet formula injection on untrusted text
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function GET(req: NextRequest) {
  try {
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!checkAdminUser(user)) {
      return NextResponse.json(
        { error: "Forbidden: Admin access required." },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(req.url);
    const userIdFilter = searchParams.get("userId")?.trim();
    const manualReviewOnly = searchParams.get("manualReviewOnly") === "true";

    const clauses: Where[] = [];
    if (userIdFilter) {
      clauses.push({ user: { equals: userIdFilter } });
    }
    if (manualReviewOnly) {
      clauses.push({ manualReviewRequested: { equals: true } });
    }

    const where: Where | undefined =
      clauses.length > 1
        ? { and: clauses }
        : clauses.length === 1
          ? clauses[0]
          : undefined;

    const csvHeaders = [
      "Submission ID",
      "Submitted At",
      "Student Name",
      "Student Email",
      "Track",
      "Paper",
      "Question",
      "Mode",
      "Status",
      "Score",
      "Max Marks",
      "Band",
      "Word Count",
      "Dimension Scores",
      "Strengths",
      "Weak Points (Gaps)",
      "Improvement Tips",
      "Matched Thinkers",
      "Suggested Thinkers",
      "Model Used",
      "Tokens Input",
      "Tokens Output",
      "Manual Review Requested",
      "Error Message",
    ];

    const rows: string[] = [csvHeaders.map(escapeCsvCell).join(",")];

    let page = 1;
    let hasNextPage = true;

    while (hasNextPage && page <= 50) {
      const res = await payload.find({
        collection: "answer-submissions",
        where,
        sort: "-createdAt",
        limit: 200,
        page,
        depth: 1,
        overrideAccess: true,
      });

      for (const sub of res.docs) {
        const studentObj =
          typeof sub.user === "object" && sub.user !== null ? sub.user : null;
        const questionObj =
          typeof sub.question === "object" && sub.question !== null
            ? sub.question
            : null;

        const evalResult =
          sub.result && typeof sub.result === "object"
            ? (sub.result as unknown as EvaluationResult)
            : null;

        const dimensionsStr = evalResult?.dimensions?.length
          ? evalResult.dimensions
              .map((d) => `${d.label}: ${d.score}/${d.max}`)
              .join(" | ")
          : "";

        const strengthsStr = evalResult?.marginNotes?.length
          ? evalResult.marginNotes
              .filter((n) => n.type === "strength")
              .map((n) => `${n.section}: ${n.comment}`)
              .join(" | ")
          : "";

        const gapsStr = evalResult?.marginNotes?.length
          ? evalResult.marginNotes
              .filter((n) => n.type === "gap")
              .map((n) => `${n.section}: ${n.comment}`)
              .join(" | ")
          : "";

        const tipsStr = evalResult?.marginNotes?.length
          ? evalResult.marginNotes
              .filter((n) => n.type === "tip")
              .map((n) => `${n.section}: ${n.comment}`)
              .join(" | ")
          : "";

        const matchedThinkers = evalResult?.matchedThinkers?.length
          ? evalResult.matchedThinkers.join(", ")
          : "";

        const suggestedThinkers = evalResult?.suggestedThinkers?.length
          ? evalResult.suggestedThinkers.join(", ")
          : "";

        const rowCells = [
          sub.id,
          sub.createdAt ? new Date(sub.createdAt).toISOString() : "",
          studentObj?.name ?? "",
          studentObj?.email ?? "",
          sub.track,
          questionObj?.paper ?? "",
          questionObj?.questionText ?? "",
          sub.mode,
          sub.status,
          sub.score ?? evalResult?.score ?? "",
          sub.maxMarks ?? evalResult?.maxMarks ?? "",
          evalResult?.band ?? "",
          evalResult?.wordCount ?? "",
          dimensionsStr,
          strengthsStr,
          gapsStr,
          tipsStr,
          matchedThinkers,
          suggestedThinkers,
          sub.modelUsed ?? "",
          sub.tokensInput ?? "",
          sub.tokensOutput ?? "",
          sub.manualReviewRequested ? "YES" : "NO",
          sub.errorMessage ?? "",
        ];

        rows.push(rowCells.map(escapeCsvCell).join(","));
      }

      hasNextPage = res.hasNextPage;
      page += 1;
    }

    // UTF-8 BOM ensures Excel opens Unicode cleanly
    const csvContent = "\uFEFF" + rows.join("\r\n");
    const today = new Date().toISOString().slice(0, 10);

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="polscience-student-evaluations-${today}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("GET /api/admin/submissions/export error:", err);
    return NextResponse.json(
      { error: "Unable to export evaluations." },
      { status: 500 },
    );
  }
}
