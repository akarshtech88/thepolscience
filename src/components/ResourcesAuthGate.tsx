"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

interface ResourcesAuthGateProps {
  title?: string;
  description?: string;
  nextPath?: string;
  eyebrow?: string;
}

export function ResourcesAuthGate({
  title = "Sign in to access Study Desk",
  description = "Sign in with your Gmail account to open PSIR short notes, PYQs, flashcards, MCQs, and Answer Evaluation.",
  nextPath = "/resources",
  eyebrow = "THE POLSCIENCE · STUDY DESK",
}: ResourcesAuthGateProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("polscience:open-auth", {
          detail: { next: nextPath },
        }),
      );
    }, 150);
    return () => clearTimeout(timer);
  }, [nextPath]);

  const openLogin = () => {
    window.dispatchEvent(
      new CustomEvent("polscience:open-auth", {
        detail: { next: nextPath },
      }),
    );
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 pt-28 pb-20">
      <div className="w-full max-w-md rounded-[28px] border border-white/85 bg-white/85 p-8 text-center shadow-[0_24px_60px_rgba(15,23,42,0.1)] backdrop-blur-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200/80 bg-[#EFF6FF] text-[#0F2A56] shadow-2xs">
          <Lock className="h-5 w-5" />
        </div>
        <p className="mt-4 font-mono text-[10px] font-bold tracking-[0.16em] text-[#0F766E] uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-[#0F172A]">
          {title}
        </h1>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
          {description}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={openLogin}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#0F2A56] py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#163A75]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
            >
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            <span>Continue with Gmail</span>
          </button>
          <Link
            href="/"
            className="w-full rounded-full border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
