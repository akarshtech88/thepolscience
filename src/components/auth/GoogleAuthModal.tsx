"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { gsap } from "@/lib/gsap";

function AgencyArrow({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className={`absolute inset-0 transition-transform duration-300 ease-out group-hover/btn:translate-x-full group-hover/btn:-translate-y-full ${className}`}
      >
        <path
          d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className={`absolute inset-0 -translate-x-full translate-y-full transition-transform duration-300 ease-out group-hover/btn:translate-x-0 group-hover/btn:translate-y-0 ${className}`}
      >
        <path
          d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function GoogleAuthModal() {
  const [open, setOpen] = useState(false);
  const [nextPath, setNextPath] = useState("/resources");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const authBackdropRef = useRef<HTMLDivElement>(null);
  const authCardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (authBackdropRef.current) {
        gsap.fromTo(
          authBackdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, ease: "power2.out", clearProps: "opacity" },
        );
      }
      if (authCardRef.current) {
        gsap.fromTo(
          authCardRef.current,
          { y: 20, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.36,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        );
      }
    });

    return () => ctx.revert();
  }, [open]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ next?: string }>).detail;
      if (detail?.next) setNextPath(detail.next);
      setPhoneError(null);
      setGoogleLoading(false);
      setOpen(true);
    };
    window.addEventListener("polscience:open-auth", onOpen);
    return () => window.removeEventListener("polscience:open-auth", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const isAnswerEvalAuth = nextPath.startsWith("/answer-evaluation");

  const handleGoogleSignIn = () => {
    if (isAnswerEvalAuth) {
      const digits = phone.replace(/\D/g, "");
      if (digits.length !== 10) {
        setPhoneError("Please enter a valid 10-digit phone number.");
        return;
      }
      setPhoneError(null);
      setGoogleLoading(true);
      window.location.assign(
        `/api/auth/google?next=${encodeURIComponent(nextPath)}&redirect=1&phone=${encodeURIComponent(digits)}`,
      );
      return;
    }

    setPhoneError(null);
    setGoogleLoading(true);
    window.location.assign(
      `/api/auth/google?next=${encodeURIComponent(nextPath)}&redirect=1`,
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={() => setOpen(false)}
    >
      <div
        ref={authBackdropRef}
        aria-hidden="true"
        style={{
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
        className="fixed inset-0 bg-white/10"
      />

      <div
        ref={authCardRef}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-[390px] overflow-hidden rounded-[28px] border border-white/80 bg-white/80 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.2)] backdrop-blur-2xl sm:p-7"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-500 transition-colors hover:bg-white hover:text-[#0F172A]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white bg-[#EFF6FF] shadow-xs">
            <Image
              src="/images/shashank-avatar.png"
              alt="Shashank Tyagi"
              fill
              sizes="88px"
              unoptimized
              className="object-cover object-center"
            />
          </div>
          <div className="mt-2.5 flex flex-col items-center leading-none">
            <span className="text-[13px] font-bold tracking-[0.09em] text-[#0F2A56] uppercase">
              THE POLSCIENCE
            </span>
            <span className="mt-1 text-[10.5px] font-medium whitespace-nowrap tracking-tight text-slate-600">
              From the desk of Shashank Tyagi
            </span>
          </div>

          <h2
            id="signin-modal-title"
            className="mt-5 font-heading text-xl font-semibold tracking-[-0.02em] text-[#0F172A]"
          >
            Continue to THE POLSCIENCE
          </h2>
          <p className="mt-1.5 max-w-[280px] text-xs leading-relaxed text-slate-600">
            Sign in to open courses, PDF books, Current Tracker and Answer
            Evaluation.
          </p>
        </div>

        <div className="mt-5">
          {isAnswerEvalAuth && (
            <div className="mb-3.5 text-left">
              <label
                htmlFor="modal-auth-phone"
                className="flex items-center justify-between text-[11.5px] font-medium text-slate-700"
              >
                <span>Phone Number</span>
                <span className="text-[10.5px] font-medium text-[#0F2A56]">
                  Required
                </span>
              </label>
              <input
                id="modal-auth-phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel-national"
                required
                value={phone}
                onChange={(e) => {
                  const onlyDigits = e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10);
                  setPhone(onlyDigits);
                  if (phoneError) setPhoneError(null);
                }}
                placeholder="Enter 10-digit mobile number"
                className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 shadow-2xs transition-colors focus:border-[#0F2A56] focus:outline-none"
              />
              {phoneError && (
                <p className="mt-1.5 text-[11px] font-medium text-rose-600">
                  {phoneError}
                </p>
              )}
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500">
                Used only for your benefit — receive your evaluated answer copies
                and direct mentor guidance.
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleSignIn}
            className="group/btn flex w-full cursor-pointer items-center justify-between rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3.5 text-sm font-semibold text-[#0F172A] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] disabled:opacity-60"
          >
            <span className="flex items-center gap-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0"
              >
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>
                {googleLoading ? "Connecting..." : "Continue with Google"}
              </span>
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[#0F2A56] transition-colors group-hover/btn:bg-[#0F2A56] group-hover/btn:text-white">
              <AgencyArrow />
            </span>
          </button>

          <p className="mt-4 text-center text-[11px] text-slate-500">
            By continuing you agree to the Terms and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
