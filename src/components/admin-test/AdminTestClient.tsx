"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Loader2,
  Play,
  RefreshCw,
} from "lucide-react";

export interface AdminTestSubmissionRow {
  id: string;
  studentEmail: string;
  questionText: string;
  status: string;
  score: number | null;
  maxMarks: number | null;
  modelUsed: string;
  tokensInput: number | null;
  tokensOutput: number | null;
  manualReviewRequested: boolean;
  errorMessage: string;
  createdAt: string;
}

interface AdminTestClientProps {
  pacificDate: string;
  todayCount: number;
  dailyLimit: number;
  submissions: AdminTestSubmissionRow[];
}

export function AdminTestClient({
  pacificDate,
  todayCount,
  dailyLimit,
  submissions,
}: AdminTestClientProps) {
  const router = useRouter();
  const [bursting, setBursting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSendBurst = async () => {
    setMessage(null);
    setError(null);
    try {
      setBursting(true);
      const res = await fetch("/api/admin-test/burst", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Burst test failed.");
        return;
      }
      setMessage(
        `Queued ${data.count} test submissions. Click Refresh in a few seconds to inspect results.`,
      );
      router.refresh();
    } catch {
      setError("Network error while sending test submissions.");
    } finally {
      setBursting(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-10 text-[#0F172A] sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/answer-evaluation"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2A56] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Answer Evaluation</span>
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-semibold">
            Dev Admin Test Console
          </h1>
          <p className="text-xs text-slate-500">
            Pacific Date: {pacificDate} · Development Only
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/api/admin/submissions/export"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F2A56] hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Evaluations CSV</span>
          </a>
          <a
            href="/api/admin/submissions/export?manualReviewOnly=true"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F2A56] hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Manual Review CSV</span>
          </a>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F2A56] hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            disabled={bursting}
            onClick={handleSendBurst}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F2A56] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A75] disabled:opacity-60"
          >
            {bursting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            <span>
              {bursting
                ? "Sending 10..."
                : "Send 10 Test Submissions at Once"}
            </span>
          </button>
        </div>
      </div>

      {/* Daily Counter Card */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Today&apos;s Gemini Requests (Pacific)
          </p>
          <p className="mt-1 font-heading text-3xl font-semibold text-[#0F2A56]">
            {todayCount}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {dailyLimit}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Showing Latest
          </p>
          <p className="mt-1 font-heading text-3xl font-semibold text-[#0F2A56]">
            {submissions.length}{" "}
            <span className="text-sm font-normal text-slate-400">
              submissions
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Manual Review Flagged
          </p>
          <p className="mt-1 font-heading text-3xl font-semibold text-[#0F2A56]">
            {submissions.filter((s) => s.manualReviewRequested).length}
          </p>
        </div>
      </div>

      {message && (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      {/* Last 20 Submissions Table */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[10px] text-slate-500 uppercase">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3">Tokens (In/Out)</th>
              <th className="px-4 py-3">Review</th>
              <th className="px-4 py-3">Error</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {submissions.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-mono text-[11px]">{s.id}</td>
                <td className="px-4 py-3">{s.studentEmail}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono">
                  {s.score != null ? `${s.score}/${s.maxMarks ?? ""}` : "—"}
                </td>
                <td className="px-4 py-3 font-mono text-[11px]">
                  {s.modelUsed || "—"}
                </td>
                <td className="px-4 py-3 font-mono text-[11px]">
                  {s.tokensInput != null
                    ? `${s.tokensInput} / ${s.tokensOutput ?? 0}`
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  {s.manualReviewRequested ? "YES" : "—"}
                </td>
                <td className="max-w-[220px] truncate px-4 py-3 text-rose-600">
                  {s.errorMessage || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
