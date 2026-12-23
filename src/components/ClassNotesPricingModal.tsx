"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Loader2, Scale, X } from "lucide-react";
import { gsap } from "@/lib/gsap";
import type {
  ActiveUserPackSummary,
  PublicPackItem,
} from "@/lib/ai-polscience/types";

interface ClassNotesPricingModalProps {
  open: boolean;
  onClose: () => void;
  packs?: PublicPackItem[];
  activeUserPacks?: ActiveUserPackSummary[];
  onPurchased?: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const payPerQuestionPacks = [
  { title: "3 Questions", meta: "3 questions · validity 15 days", price: "₹75" },
  {
    title: "10 Questions",
    meta: "10 questions · validity 1 month",
    price: "₹245",
  },
  {
    title: "25 Questions",
    meta: "25 questions · validity 2 months",
    price: "₹600",
  },
  {
    title: "50 Questions",
    meta: "50 questions · validity 4 months",
    price: "₹1,050",
  },
  {
    title: "100 Questions",
    meta: "100 questions · validity 6 months",
    price: "₹1,900",
    bestValue: true,
  },
];

const mentorLedPacks = [
  {
    title: "Daily Answer Writing",
    meta: "100 questions · Active 2026–2027 Batch",
    price: "₹3,000",
    bestValue: true,
  },
  {
    title: "Daily Answer Writing + Class Notes",
    meta: "100 questions · printed notes included",
    price: "₹5,100",
  },
  {
    title: "PSIR Class Notes",
    meta: "Paper I + Paper II · Set of booklets · Courier included",
    price: "₹2,100",
    subPrice: "One-time",
  },
];

export function ClassNotesPricingModal({
  open,
  onClose,
  packs,
  activeUserPacks,
  onPurchased,
}: ClassNotesPricingModalProps) {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [fetchedPacks, setFetchedPacks] = useState<PublicPackItem[]>([]);
  const [fetchedActivePacks, setFetchedActivePacks] = useState<
    ActiveUserPackSummary[]
  >([]);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    if ((!packs || packs.length === 0) && fetchedPacks.length === 0) {
      fetch("/api/packs")
        .then((r) => r.json())
        .then((data) => {
          if (active && Array.isArray(data?.packs)) {
            setFetchedPacks(data.packs);
          }
        })
        .catch(() => {});
    }
    if (!activeUserPacks) {
      fetch("/api/packs/me")
        .then((r) => r.json())
        .then((data) => {
          if (active && Array.isArray(data?.activePacks)) {
            setFetchedActivePacks(data.activePacks);
          }
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [open, packs, fetchedPacks.length, activeUserPacks]);

  const effectiveActivePacks = activeUserPacks ?? fetchedActivePacks;
  const activeByName = new Map<string, number>();
  for (const ap of effectiveActivePacks) {
    activeByName.set(
      ap.packName,
      (activeByName.get(ap.packName) ?? 0) + ap.questionsRemaining,
    );
  }

  const effectivePacks = packs && packs.length > 0 ? packs : fetchedPacks;

  const leftPacks =
    effectivePacks.length > 0
      ? effectivePacks
          .filter((p) => p.kind === "pay_per_question")
          .map((p) => ({
            id: p.id,
            title: p.name,
            meta: p.description || `${p.questionCount} questions · validity ${p.validityDays} days`,
            price: `₹${p.priceInr.toLocaleString("en-IN")}`,
            bestValue: p.badge?.toUpperCase() === "BEST VALUE",
          }))
      : payPerQuestionPacks.map((p) => ({ ...p, id: "" }));

  const rightPacks =
    effectivePacks.length > 0
      ? effectivePacks
          .filter((p) => p.kind === "daily_programme" || p.kind === "notes")
          .map((p) => ({
            id: p.id,
            title: p.name,
            meta: p.description || "",
            price: `₹${p.priceInr.toLocaleString("en-IN")}`,
            bestValue: p.badge?.toUpperCase() === "BEST VALUE",
            subPrice: p.kind === "notes" ? "One-time" : undefined,
          }))
      : mentorLedPacks.map((p) => ({ ...p, id: "" }));

  const allDisplayPacks = [...leftPacks, ...rightPacks];
  const defaultPack =
    allDisplayPacks.find((p) => p.bestValue) ?? allDisplayPacks[0];

  const [selectedPack, setSelectedPack] = useState<string>(
    defaultPack?.title || "100 Questions",
  );
  const [selectedPackId, setSelectedPackId] = useState<string>(
    defaultPack?.id || "",
  );

  useEffect(() => {
    if (effectivePacks.length === 0) return;
    const match = allDisplayPacks.find((p) => p.title === selectedPack);
    if (match?.id) {
      setSelectedPackId(match.id);
    } else if (defaultPack) {
      setSelectedPack(defaultPack.title);
      setSelectedPackId(defaultPack.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePacks.length]);

  const handleBuyPack = async () => {
    setBuyError(null);
    const activePackObj =
      allDisplayPacks.find((p) => p.id === selectedPackId) ??
      allDisplayPacks.find((p) => p.title === selectedPack);

    if (!activePackObj?.id) {
      setBuyError("Loading pack details. Please try again in a moment.");
      return;
    }

    try {
      setBuying(true);
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setBuyError("Unable to load Razorpay Checkout. Please check your connection.");
        setBuying(false);
        return;
      }

      const res = await fetch("/api/packs/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId: activePackObj.id }),
      });
      const data = await res.json();

      if (!res.ok) {
        setBuyError(data?.error || "Could not start payment.");
        setBuying(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "PolScience",
        description: data.packName || selectedPack,
        order_id: data.orderId,
        prefill: {
          name: data.user?.name || "",
          email: data.user?.email || "",
        },
        theme: { color: "#0F2A56" },
        modal: {
          ondismiss: () => {
            setBuying(false);
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/packs/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setBuyError(
                verifyData?.error || "Payment verification failed. Contact support.",
              );
              setBuying(false);
              return;
            }
            setBuying(false);
            onPurchased?.();
            router.refresh();
            onClose();
          } catch {
            setBuyError("Network error while verifying payment.");
            setBuying(false);
          }
        },
      });

      rzp.on("payment.failed", () => {
        setBuyError("Payment failed or was cancelled. No amount was charged.");
        setBuying(false);
      });

      rzp.open();
    } catch {
      setBuyError("Unable to reach payment server.");
      setBuying(false);
    }
  };

  useEffect(() => {
    if (!open || !cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { y: 20, scale: 0.96, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.35, ease: "power3.out" },
    );
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="PSIR Evaluation & Class Notes Packs"
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        style={{
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
        }}
        className="fixed inset-0 bg-slate-900/25"
      />

      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border border-white/85 bg-[#F8FAFC]/95 p-5 shadow-[0_32px_90px_rgba(15,23,42,0.22)] backdrop-blur-2xl sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pricing"
          className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:text-[#0F172A]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Left Column: Pay Per Question — Complete PSIR Coverage */}
          <div className="rounded-[24px] border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F2A56]">
                <Scale className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F2A56] uppercase">
                  Pay Per Question
                </p>
                <h3 className="mt-0.5 font-heading text-xl font-semibold text-[#0F172A]">
                  Complete PSIR Coverage
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Point-by-point comparison with a verified topper script or a
                  model answer — coverage, structure and linkages.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {leftPacks.map((pack) => {
                const isSelected = selectedPack === pack.title;
                return (
                  <button
                    key={pack.title}
                    type="button"
                                        onClick={() => {
                      setSelectedPack(pack.title);
                      setSelectedPackId(pack.id);
                    }}
                    className={[
                      "relative flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all",
                      isSelected || pack.bestValue
                        ? "border-[#0F2A56]/40 bg-[#EFF6FF]/60"
                        : "border-slate-200/90 bg-white hover:border-slate-300",
                    ].join(" ")}
                  >
                    {pack.bestValue && (
                      <span className="absolute -top-2.5 left-3 rounded-full bg-[#0F2A56] px-2.5 py-0.5 font-mono text-[9px] font-bold text-white uppercase">
                        Best Value
                      </span>
                    )}
                    {activeByName.has(pack.title) && (
                      <span className="absolute -top-2.5 right-3 rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[9px] font-bold text-white uppercase">
                        Active · {activeByName.get(pack.title)} Left
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {pack.title}
                      </p>
                      <p className="text-[11px] text-slate-500">{pack.meta}</p>
                    </div>
                    <span className="font-heading text-lg font-semibold text-[#0F2A56]">
                      {pack.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Mentor-Led Programme — Daily Answer Writing */}
          <div className="flex flex-col justify-between rounded-[24px] border border-slate-200/90 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F2A56]">
                  <Calendar className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F2A56] uppercase">
                    Mentor-Led Programme
                  </p>
                  <h3 className="mt-0.5 font-heading text-xl font-semibold text-[#0F172A]">
                    Daily Answer Writing
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Questions across the programme dates, each evaluated on
                    submission and followed by a Shashank Tyagi discussion
                    video.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {rightPacks.map((pack) => {
                  const isSelected = selectedPack === pack.title;
                  return (
                    <button
                      key={pack.title}
                      type="button"
                                          onClick={() => {
                      setSelectedPack(pack.title);
                      setSelectedPackId(pack.id);
                    }}
                      className={[
                        "relative flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all",
                        isSelected || pack.bestValue
                          ? "border-[#0F2A56]/40 bg-[#EFF6FF]/60"
                          : "border-slate-200/90 bg-white hover:border-slate-300",
                      ].join(" ")}
                    >
                      {pack.bestValue && (
                        <span className="absolute -top-2.5 left-3 rounded-full bg-[#0F2A56] px-2.5 py-0.5 font-mono text-[9px] font-bold text-white uppercase">
                          Best Value
                        </span>
                      )}
                      <div className="pr-3">
                        <p className="text-sm font-semibold text-[#0F172A]">
                          {pack.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {pack.meta}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="font-heading text-lg font-semibold text-[#0F2A56]">
                          {pack.price}
                        </span>
                        {pack.subPrice && (
                          <span className="block text-[10px] text-slate-400">
                            {pack.subPrice}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {buyError && (
              <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {buyError}
              </p>
            )}

            <button
              type="button"
              disabled={buying}
              onClick={handleBuyPack}
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F2A56] py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#163A75] disabled:opacity-60"
            >
              {buying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                {buying ? "Opening Razorpay..." : `Buy ${selectedPack}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
