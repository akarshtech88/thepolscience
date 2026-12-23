"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

export function ResourcesAuthGate() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("polscience:open-auth", {
          detail: { next: "/resources" },
        }),
      );
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  const openLogin = () => {
    window.dispatchEvent(
      new CustomEvent("polscience:open-auth", {
        detail: { next: "/resources" },
      }),
    );
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 pt-28 pb-20">
      <div className="w-full max-w-md rounded-[28px] border border-white/85 bg-white/75 p-8 text-center shadow-[0_24px_60px_rgba(15,23,42,0.1)] backdrop-blur-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0F2A56]">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-semibold text-[#0F172A]">
          Sign in to access Study Desk
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          Please sign in with your Gmail or PolScience account to open PSIR
          handwritten books, PYQs, flashcards, and MCQs.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={openLogin}
            className="w-full cursor-pointer rounded-full bg-[#0F2A56] py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#163A75]"
          >
            Sign in with Gmail
          </button>
          <Link
            href="/"
            className="w-full rounded-full border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
