"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileUp,
  Lightbulb,
  Loader2,
  Lock,
  LogOut,
  PenLine,
  Play,
  Search,
  ShieldCheck,
  UploadCloud,
  User as UserIcon,
  X,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import { NewYearSaleBanner } from "@/components/offers/NewYearSaleBanner";
import { GoogleAuthModal } from "@/components/auth/GoogleAuthModal";
import type {
  ActiveUserPackSummary,
  AiPolScienceHubContent,
  EvaluationResult,
  PublicAnswerQuestion,
  PublicAnswerTopic,
  PublicDailyScheduleItem,
  PublicPackItem,
} from "@/lib/ai-polscience/types";
import type { NavbarUser } from "@/components/Navbar";
import { ClassNotesPricingModal } from "@/components/ClassNotesPricingModal";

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

type ProgramView =
  | "hub"
  | "daily-answer-writing"
  | "complete-coverage"
  | "gs-daily";

function formatScheduleDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return {
    dayMonthYear: dt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    weekday: dt.toLocaleDateString("en-IN", {
      weekday: "long",
      timeZone: "UTC",
    }),
  };
}

interface AiPolScienceClientProps {
  user?: NavbarUser | null;
  topics: PublicAnswerTopic[];
  dailySchedules: PublicDailyScheduleItem[];
  packs: PublicPackItem[];
  activeUserPack: ActiveUserPackSummary | null;
  activeUserPacks?: ActiveUserPackSummary[];
  maxFileMb: number;
  maxPdfPages: number;
  hubContent: AiPolScienceHubContent;
}

export function AiPolScienceClient({
  user,
  topics,
  dailySchedules,
  packs,
  activeUserPack,
  activeUserPacks,
  maxFileMb,
  maxPdfPages,
  hubContent,
}: AiPolScienceClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const programParam = searchParams.get("program");

  const initialHasPhone = Boolean(
    user?.phone && user.phone.replace(/\D/g, "").length === 10,
  );
  const requestedProgram: ProgramView | null =
    programParam === "daily-answer-writing" ||
    programParam === "complete-coverage" ||
    programParam === "gs-daily"
      ? programParam
      : null;

  const initialView: ProgramView = requestedProgram ?? "hub";

  const [hasPhone, setHasPhone] = useState(initialHasPhone);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [phoneSaving, setPhoneSaving] = useState(false);
  const phoneBackdropRef = useRef<HTMLDivElement>(null);
  const phoneCardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!phoneModalOpen) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (phoneBackdropRef.current) {
        gsap.fromTo(
          phoneBackdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, ease: "power2.out", clearProps: "opacity" },
        );
      }
      if (phoneCardRef.current) {
        gsap.fromTo(
          phoneCardRef.current,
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
  }, [phoneModalOpen]);

  const [view, setView] = useState<ProgramView>(initialView);
  const programmeSchedules = dailySchedules.filter((s) =>
    view === "gs-daily"
      ? s.programme === "gs-daily"
      : s.programme === "daily-answer-writing",
  );
  const [dateIdx, setDateIdx] = useState(
    Math.max(0, programmeSchedules.length - 1),
  );

  // Complete PSIR Coverage cascading Topic -> Question state
  const [selectedTopicId, setSelectedTopicId] = useState("");
  const [selectedQuestionId, setSelectedQuestionId] = useState("");
  const [questionYearFilter, setQuestionYearFilter] = useState<string>("all");
  const [questionSearch, setQuestionSearch] = useState("");
  const [topicMenuOpen, setTopicMenuOpen] = useState(false);
  const [questionMenuOpen, setQuestionMenuOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(true);

  const [inputMode, setInputMode] = useState<"upload" | "type">("upload");
  const [answerText, setAnswerText] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(
    null,
  );

  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [manualReviewRequested, setManualReviewRequested] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const sidebarRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      programParam === "daily-answer-writing" ||
      programParam === "complete-coverage" ||
      programParam === "gs-daily"
    ) {
      setView(programParam);
    } else {
      setView("hub");
    }
  }, [programParam]);

  useEffect(() => {
    if (!sidebarOpen || !sidebarRef.current) return;
    gsap.fromTo(
      sidebarRef.current,
      { x: -300, opacity: 0.6 },
      { x: 0, opacity: 1, duration: 0.38, ease: "power3.out" },
    );
  }, [sidebarOpen]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ctx = gsap.context(() => {
      if (view === "hub") {
        const header = stage.querySelector("[data-hub-header]");
        const hubCards = stage.querySelectorAll("[data-hub-card]");
        if (header) {
          gsap.fromTo(
            header,
            { y: 22, opacity: 0, filter: "blur(10px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.75,
              ease: "power3.out",
              clearProps: "transform,opacity,filter",
            },
          );
        }
        if (hubCards.length > 0) {
          gsap.fromTo(
            hubCards,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.1,
              delay: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
          );
        }
      } else {
        gsap.fromTo(
          stage,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
        );
      }
    }, stage);
    return () => ctx.revert();
  }, [view]);

  useEffect(() => {
    if (!result || !reportRef.current) return;
    gsap.fromTo(
      reportRef.current.children,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: "power3.out" },
    );
  }, [result]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, []);

  const stopPolling = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const openAuthModal = (nextUrl: string) => {
    window.dispatchEvent(
      new CustomEvent("polscience:open-auth", {
        detail: { next: nextUrl },
      }),
    );
  };

  const navigateProgram = (nextView: ProgramView) => {
    stopPolling();
    setEvaluating(false);
    setView(nextView);
    setResult(null);
    setSubmissionId(null);
    setManualReviewRequested(false);
    setReviewLoading(false);
    setEvalError(null);
    setUploadedFile(null);
    setUploadedFileName(null);
    setUploadedPreviewUrl(null);
    setAnswerText("");
    const nextSchedules = dailySchedules.filter((s) =>
      nextView === "gs-daily"
        ? s.programme === "gs-daily"
        : s.programme === "daily-answer-writing",
    );
    setDateIdx(Math.max(0, nextSchedules.length - 1));
    if (nextView === "hub") {
      router.push("/answer-evaluation", { scroll: false });
    } else {
      router.push(`/answer-evaluation?program=${nextView}`, { scroll: false });
    }
  };

  const psirTopics = topics.filter((t) => t.track === "psir");
  const selectedTopic = psirTopics.find((t) => t.id === selectedTopicId);
  const selectedCoverageQ = selectedTopic?.questions.find(
    (q) => q.id === selectedQuestionId,
  );

  const safeDateIdx =
    programmeSchedules.length > 0
      ? Math.min(dateIdx, programmeSchedules.length - 1)
      : 0;
  const activeSchedule = programmeSchedules[safeDateIdx] ?? null;

  const activeQuestionObj: PublicAnswerQuestion | null =
    view === "complete-coverage"
      ? (selectedCoverageQ ?? null)
      : (activeSchedule?.question ?? null);

  const activeQuestion = activeQuestionObj?.questionText ?? "";
  const activePaper = activeQuestionObj?.paper ?? "";
  const activeMaxMarks = activeQuestionObj?.maxMarks ?? 15;
  const activeWordLimit = activeQuestionObj?.wordLimit ?? 250;
  const activeMarksLabel = activeQuestionObj
    ? `${activeQuestionObj.maxMarks} Marks · ${activeQuestionObj.wordLimit} Words`
    : "";
  const activeVideoUrl =
    view === "complete-coverage" ? null : (activeSchedule?.videoUrl ?? null);

  const coverageUnlocked =
    view === "complete-coverage"
      ? Boolean(selectedCoverageQ)
      : Boolean(activeQuestionObj);

  const allActivePacks: ActiveUserPackSummary[] =
    activeUserPacks && activeUserPacks.length > 0
      ? activeUserPacks
      : activeUserPack
        ? [activeUserPack]
        : [];

  const programmeEligiblePacks: ActiveUserPackSummary[] =
    view === "complete-coverage"
      ? allActivePacks.filter(
          (p) => p.kind === "pay_per_question" || p.kind === "daily_programme",
        )
      : view === "daily-answer-writing" || view === "gs-daily"
        ? allActivePacks.filter((p) => p.kind === "daily_programme")
        : allActivePacks;

  const programmeActivePack: ActiveUserPackSummary | null =
    programmeEligiblePacks[0] ?? null;

  const programmeTotalRemaining = programmeEligiblePacks.reduce(
    (sum, p) => sum + p.questionsRemaining,
    0,
  );

  const profilePlanLabel =
    allActivePacks.length > 0
      ? allActivePacks.map((p) => p.packName).join(", ")
      : user?.plan === "pro"
        ? "Pro Pack"
        : "Free";

  const wordCount = answerText.trim()
    ? answerText.trim().split(/\s+/).length
    : 0;

  const displayName = user?.name || user?.email?.split("@")[0] || "Aspirant";
  const initial = displayName.charAt(0).toUpperCase();
  const formattedJoined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Member";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setEvalError(null);

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      setUploadedFile(null);
      setUploadedFileName(null);
      setUploadedPreviewUrl(null);
      setEvalError("Only PDF, JPG, PNG, or WEBP files are allowed.");
      e.target.value = "";
      return;
    }

    const maxBytes = maxFileMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadedFile(null);
      setUploadedFileName(null);
      setUploadedPreviewUrl(null);
      setEvalError(`File size exceeds the ${maxFileMb} MB limit.`);
      e.target.value = "";
      return;
    }

    if (file.type === "application/pdf") {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const buf = await file.arrayBuffer();
        const doc = await pdfjs.getDocument({ data: buf }).promise;
        const pageCount = doc.numPages;
        await doc.cleanup();

        if (pageCount > maxPdfPages) {
          setUploadedFile(null);
          setUploadedFileName(null);
          setUploadedPreviewUrl(null);
          setEvalError(
            `PDF has ${pageCount} pages. Maximum allowed is ${maxPdfPages} pages.`,
          );
          e.target.value = "";
          return;
        }
      } catch {
        setUploadedFile(null);
        setUploadedFileName(null);
        setUploadedPreviewUrl(null);
        setEvalError("Could not read PDF file. Please upload a valid PDF.");
        e.target.value = "";
        return;
      }
    }

    setUploadedFile(file);
    setUploadedFileName(file.name);
    if (file.type.startsWith("image/")) {
      setUploadedPreviewUrl(URL.createObjectURL(file));
    } else {
      setUploadedPreviewUrl(null);
    }
  };

  const handleEvaluate = async (skipPhoneCheck = false) => {
    setEvalError(null);
    if (!activeQuestionObj?.id || !activeQuestion.trim()) {
      setEvalError("Please select a topic and question first.");
      return;
    }
    if (inputMode === "type" && !answerText.trim()) {
      setEvalError("Please write your answer or switch to PDF/Photo upload.");
      return;
    }
    if (inputMode === "upload" && !uploadedFile) {
      setEvalError("Please upload your handwritten answer sheet PDF or image.");
      return;
    }

    if (!user) {
      openAuthModal(`/answer-evaluation?program=${view}`);
      return;
    }

    if (!hasPhone && !skipPhoneCheck) {
      setPhoneError(null);
      setPhoneModalOpen(true);
      return;
    }

    const track = view === "gs-daily" ? "gs2" : "psir";
    const fd = new FormData();
    fd.append("track", track);
    fd.append("questionId", activeQuestionObj.id);
    fd.append("mode", inputMode);
    if (inputMode === "upload" && uploadedFile) {
      fd.append("file", uploadedFile);
    } else {
      fd.append("answerText", answerText);
    }

    stopPolling();
    setSubmissionId(null);
    setManualReviewRequested(false);

    try {
      setEvaluating(true);
      const res = await fetch("/api/ai-polscience/evaluate", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();

      if (res.status === 402) {
        setEvalError(data?.error || "No active pack");
        setPricingOpen(true);
        setEvaluating(false);
        return;
      }

      if (!res.ok) {
        setEvalError(data?.error || "Evaluation failed.");
        setEvaluating(false);
        return;
      }

      const createdId = data?.submissionId as string | undefined;
      if (!createdId) {
        setEvalError("Unexpected response from evaluation server.");
        setEvaluating(false);
        return;
      }

      setSubmissionId(createdId);

      const pollOnce = async () => {
        try {
          const pollRes = await fetch(
            `/api/ai-polscience/evaluate/${createdId}`,
            { cache: "no-store" },
          );
          const pollData = await pollRes.json();
          if (!pollRes.ok) {
            stopPolling();
            setEvalError(pollData?.error || "Failed to fetch evaluation status.");
            setEvaluating(false);
            return;
          }

          if (pollData.status === "evaluated" && pollData.result) {
            stopPolling();
            setResult(pollData.result);
            setManualReviewRequested(Boolean(pollData.manualReviewRequested));
            setEvaluating(false);
            router.refresh();
          } else if (pollData.status === "failed") {
            stopPolling();
            setEvalError(
              pollData.errorMessage ||
                "Evaluation failed. No question credit was deducted.",
            );
            setEvaluating(false);
          } else if (pollData.status === "pending" && pollData.errorMessage) {
            // e.g. daily limit message: keep polling or show notice
            setEvalError(pollData.errorMessage);
          }
        } catch {
          // transient network error while polling; keep trying
        }
      };

      pollTimerRef.current = setInterval(pollOnce, 3000);
    } catch {
      setEvalError("Unable to reach evaluation server.");
      setEvaluating(false);
    }
  };

  const handleRequestManualReview = async () => {
    if (!submissionId || manualReviewRequested || reviewLoading) return;
    setEvalError(null);
    try {
      setReviewLoading(true);
      const res = await fetch(`/api/ai-polscience/evaluate/${submissionId}`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (!res.ok) {
        setEvalError(data?.error || "Could not request manual review.");
        return;
      }
      setManualReviewRequested(true);
    } catch {
      setEvalError("Unable to reach server for manual review request.");
    } finally {
      setReviewLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="relative min-h-screen pb-24 text-[#0F172A]">
      {/* PolScience Top App Bar */}
      <div className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-slate-200 bg-[#EFF6FF]">
              <Image
                src="/images/shashank-avatar.png"
                alt="Shashank Tyagi"
                fill
                sizes="72px"
                unoptimized
                className="object-cover"
              />
            </div>
            <div className="leading-none">
              <span className="block text-xs font-bold tracking-[0.09em] text-[#0F2A56] uppercase">
                THE POLSCIENCE
              </span>
              <span className="mt-1 block text-[10px] font-medium text-slate-500">
                From the desk of Shashank Tyagi
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/resources"
              className="hidden items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#0F2A56] shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Study Desk</span>
            </Link>

            <Link
              href="/current-tracker"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-emerald-50 sm:inline-flex"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              <span>Current Affairs Tracker</span>
            </Link>

            {user ? (
              <div
                onMouseEnter={() => setProfileOpen(true)}
                onMouseLeave={() => setProfileOpen(false)}
                className="relative"
              >
                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 p-1 shadow-xs transition-all hover:border-[#0F2A56]/30 hover:bg-white md:pr-3"
                >
                  <span className="relative h-7 w-7 shrink-0">
                    <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-xs font-bold text-white">
                      {user.avatarUrl && !imgError ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initial
                      )}
                    </span>
                    <span className="absolute -right-0.5 -bottom-0.5 z-10 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  </span>
                  <span className="hidden max-w-[110px] truncate text-xs font-semibold text-[#0F2A56] md:inline">
                    {displayName}
                  </span>
                </Link>

                {profileOpen && (
                  <div className="absolute top-full right-0 z-50 w-72 pt-2">
                    <div className="rounded-[22px] border border-white/90 bg-white/95 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.16)] backdrop-blur-2xl">
                      <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0F2A56] text-sm font-bold text-white">
                          {user.avatarUrl && !imgError ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.avatarUrl}
                              alt={displayName}
                              referrerPolicy="no-referrer"
                              onError={() => setImgError(true)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            initial
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {displayName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-2 text-xs text-slate-600">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#0F2A56]" />
                            Joined
                          </span>
                          <span className="font-mono text-[11px] font-medium text-[#0F172A]">
                            {formattedJoined}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-1 border-t border-slate-200/70 pt-3">
                        <Link
                          href="/profile"
                          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#0F2A56] hover:bg-slate-100/80"
                        >
                          <UserIcon className="h-3.5 w-3.5" />
                          <span>User Profile</span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("/answer-evaluation")}
                className="group/btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F2A56]/20 bg-white/80 p-1 pl-2.5 text-[11px] font-semibold whitespace-nowrap text-[#0F2A56] shadow-xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F2A56] hover:bg-white sm:gap-2 sm:pl-3.5 sm:text-xs"
              >
                <span>Sign In</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2A56] text-white sm:h-6 sm:w-6">
                  <AgencyArrow />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Stage */}
      <div
        ref={stageRef}
        className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8"
      >
        {view === "hub" ? (
          /* ================= VIEW 1: AI POLSCIENCE HUB ================= */
          <div>
            <header data-hub-header className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#0F2A56] uppercase">
                <PenLine className="h-3.5 w-3.5 text-[#0F766E]" />
                {hubContent.eyebrow}
              </span>
              <h1 className="mt-2.5 font-heading text-3xl leading-[1.1] font-normal tracking-[-0.025em] text-[#0F172A] sm:text-5xl">
                {hubContent.heading}
              </h1>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {hubContent.description.replace(
                  /topper['’]?s?\s+script\s+or\s+/gi,
                  "",
                )}
              </p>
            </header>

            <div className="mt-8">
              <NewYearSaleBanner />
            </div>

            <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              {/* Card 1: PSIR Daily Answer Writing */}
              <article
                data-hub-card
                className="group/btn flex flex-col justify-between rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-[background-color,box-shadow] duration-300 hover:bg-white hover:shadow-[0_22px_50px_rgba(15,23,42,0.1)]"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#0F2A56] px-3 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                    {hubContent.dailyBadge}
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-semibold text-[#0F172A]">
                    {hubContent.dailyTitle}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {hubContent.dailyDescription}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <li>• Daily curated Paper I &amp; II UPSC Mains question</li>
                    <li>• Evaluated on Shashank Tyagi&apos;s Mains Framework</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigateProgram("daily-answer-writing")}
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-between rounded-full bg-[#0F2A56] p-1.5 pl-4 text-xs font-semibold text-white transition-colors hover:bg-[#163A75]"
                >
                  <span>{hubContent.dailyCtaLabel}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                    <AgencyArrow />
                  </span>
                </button>
              </article>

              {/* Card 2: Complete PSIR Coverage */}
              <article
                data-hub-card
                className="group/btn flex flex-col justify-between rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-[background-color,box-shadow] duration-300 hover:bg-white hover:shadow-[0_22px_50px_rgba(15,23,42,0.1)]"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#0F766E] px-3 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                    {hubContent.coverageBadge}
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-semibold text-[#0F172A]">
                    {hubContent.coverageTitle}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {hubContent.coverageDescription}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <li>• {hubContent.coverageBullet1}</li>
                    <li>• {hubContent.coverageBullet2}</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigateProgram("complete-coverage")}
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-between rounded-full bg-[#0F766E] p-1.5 pl-4 text-xs font-semibold text-white transition-colors hover:bg-[#0D625B]"
                >
                  <span>{hubContent.coverageCtaLabel}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F766E]">
                    <AgencyArrow />
                  </span>
                </button>
              </article>

              {/* Card 3: GS Paper 2 Daily Answer Writing (hidden for now)
              <article
                data-hub-card
                className="group/btn flex flex-col justify-between rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-[background-color,box-shadow] duration-300 hover:bg-white hover:shadow-[0_22px_50px_rgba(15,23,42,0.1)]"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase">
                    {hubContent.gsBadge}
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-semibold text-[#0F172A]">
                    {hubContent.gsTitle}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {hubContent.gsDescription}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <li>• {hubContent.gsBullet1}</li>
                    <li>• {hubContent.gsBullet2}</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigateProgram("gs-daily")}
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-between rounded-full bg-[#0F766E] p-1.5 pl-4 text-xs font-semibold text-white transition-colors hover:bg-[#0D625B]"
                >
                  <span>{hubContent.gsCtaLabel}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F766E]">
                    <AgencyArrow />
                  </span>
                </button>
              </article>
              */}
            </div>
          </div>
        ) : (
          /* ================= VIEW 2: SUB-DETAIL STUDIO (Daily OR Complete Coverage) ================= */
          <div>
            {/* Sub-Detail Top Bar */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900/10 pb-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateProgram("hub")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#0F2A56] hover:bg-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Programmes</span>
                </button>
                <h1 className="font-heading text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                  {view === "complete-coverage"
                    ? "Complete PSIR Coverage"
                    : view === "gs-daily"
                      ? "GS Daily Answer Writing"
                      : "Daily Answer Writing"}
                </h1>
              </div>

              {/* Paid packs button hidden for Free Hobby mode
              <div className="flex flex-col items-end gap-1">
                ...
              </div>
              */}
            </header>

            {view === "complete-coverage" && (
              <div className="relative z-30 mt-6 rounded-[28px] border border-white/85 bg-white/80 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F766E] uppercase">
                    Step 1 · Select Topic &amp; Question
                  </span>
                  {selectedTopic && (
                    <span className="font-mono text-[10px] text-slate-500">
                      {
                        selectedTopic.questions.filter((q) => {
                          const matchYear =
                            questionYearFilter === "all" ||
                            q.paper.includes(questionYearFilter);
                          const term = questionSearch.trim().toLowerCase();
                          const matchSearch =
                            !term ||
                            q.questionText.toLowerCase().includes(term) ||
                            q.paper.toLowerCase().includes(term);
                          return matchYear && matchSearch;
                        }).length
                      }{" "}
                      PYQs available
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-12">
                  {/* Custom Frosted-Glass Topic Dropdown */}
                  <div className="relative md:col-span-6">
                    <span className="mb-1.5 block font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      Topic
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTopicMenuOpen((o) => !o);
                        setQuestionMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 text-left text-xs font-semibold text-[#0F172A] shadow-2xs transition-all hover:border-[#0F2A56]/35 hover:bg-white"
                    >
                      <span className="truncate">
                        {selectedTopic?.label || "Select a topic"}
                      </span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className={[
                          "h-4 w-4 shrink-0 text-[#0F2A56] transition-transform duration-200",
                          topicMenuOpen ? "rotate-180" : "rotate-0",
                        ].join(" ")}
                      >
                        <path
                          d="M4.5 6.25L8 9.75L11.5 6.25"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {topicMenuOpen && (
                      <div className="absolute right-0 left-0 z-40 mt-2 rounded-2xl border border-white/85 bg-white/95 p-1.5 shadow-[0_20px_50px_rgba(15,23,42,0.16)] backdrop-blur-2xl">
                        {psirTopics.map((t) => {
                          const active = selectedTopicId === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setSelectedTopicId(t.id);
                                setSelectedQuestionId("");
                                setQuestionYearFilter("all");
                                setQuestionSearch("");
                                setResult(null);
                                setTopicMenuOpen(false);
                              }}
                              className={[
                                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors",
                                active
                                  ? "bg-[#0F2A56] text-white"
                                  : "text-slate-700 hover:bg-[#EFF6FF] hover:text-[#0F2A56]",
                              ].join(" ")}
                            >
                              <span>{t.label}</span>
                              <span
                                className={[
                                  "font-mono text-[10px]",
                                  active ? "text-sky-200" : "text-slate-400",
                                ].join(" ")}
                              >
                                {t.questions.length} Qs
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Live Search */}
                  <div className="md:col-span-6">
                    <span className="mb-1.5 block font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      Search PYQ
                    </span>
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={questionSearch}
                        onChange={(e) => {
                          setQuestionSearch(e.target.value);
                          if (!questionMenuOpen) setQuestionMenuOpen(true);
                        }}
                        placeholder="Search by thinker, concept, or keyword..."
                        className="w-full rounded-2xl border border-slate-200/90 bg-white/95 py-3 pr-4 pl-9 text-xs font-medium text-[#0F172A] placeholder:text-slate-400 shadow-2xs transition-colors focus:border-[#0F2A56] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Year Filter Pills */}
                {selectedTopic && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {["all", "2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019"].map(
                      (yr) => {
                        const active = questionYearFilter === yr;
                        return (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => setQuestionYearFilter(yr)}
                            className={[
                              "cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition-colors",
                              active
                                ? "bg-[#0F2A56] text-white shadow-2xs"
                                : "border border-slate-200/90 bg-white/80 text-slate-600 hover:border-[#0F2A56]/30 hover:text-[#0F2A56]",
                            ].join(" ")}
                          >
                            {yr === "all" ? "All Years" : yr}
                          </button>
                        );
                      },
                    )}
                  </div>
                )}

                {/* Full-Width Question Dropdown */}
                <div className="relative mt-3.5">
                  <span className="mb-1.5 block font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Choose Question
                  </span>
                  <button
                    type="button"
                    disabled={!selectedTopic}
                    onClick={() => {
                      setQuestionMenuOpen((o) => !o);
                      setTopicMenuOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 text-left text-xs font-semibold text-[#0F172A] shadow-2xs transition-all hover:border-[#0F2A56]/35 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="truncate">
                      {selectedCoverageQ?.questionText ||
                        (selectedTopic
                          ? "Choose a question"
                          : "Select a topic first")}
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className={[
                        "h-4 w-4 shrink-0 text-[#0F2A56] transition-transform duration-200",
                        questionMenuOpen ? "rotate-180" : "rotate-0",
                      ].join(" ")}
                    >
                      <path
                        d="M4.5 6.25L8 9.75L11.5 6.25"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {questionMenuOpen && selectedTopic && (
                    <div className="absolute right-0 left-0 z-40 mt-2 max-h-80 space-y-1 overflow-y-auto overscroll-contain rounded-2xl border border-white/85 bg-white/95 p-1.5 pr-2 shadow-[0_20px_50px_rgba(15,23,42,0.16)] backdrop-blur-2xl">
                      {(() => {
                        const filtered = selectedTopic.questions.filter((q) => {
                          const matchYear =
                            questionYearFilter === "all" ||
                            q.paper.includes(questionYearFilter);
                          const term = questionSearch.trim().toLowerCase();
                          const matchSearch =
                            !term ||
                            q.questionText.toLowerCase().includes(term) ||
                            q.paper.toLowerCase().includes(term);
                          return matchYear && matchSearch;
                        });
                        if (filtered.length === 0) {
                          return (
                            <p className="px-3.5 py-4 text-center text-xs text-slate-500">
                              No PYQs match this filter.
                            </p>
                          );
                        }
                        return filtered.map((q) => {
                          const active = selectedQuestionId === q.id;
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => {
                                setSelectedQuestionId(q.id);
                                setResult(null);
                                setQuestionMenuOpen(false);
                              }}
                              className={[
                                "flex w-full cursor-pointer flex-col rounded-xl px-3.5 py-2.5 text-left transition-colors",
                                active
                                  ? "bg-[#0F2A56] text-white"
                                  : "text-slate-700 hover:bg-[#EFF6FF] hover:text-[#0F2A56]",
                              ].join(" ")}
                            >
                              <span className="text-xs font-semibold leading-snug">
                                {q.questionText}
                              </span>
                              <span
                                className={[
                                  "mt-1 font-mono text-[10px]",
                                  active ? "text-sky-200" : "text-slate-400",
                                ].join(" ")}
                              >
                                {q.paper} · {q.maxMarks} Marks · {q.wordLimit}{" "}
                                Words
                              </span>
                            </button>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              </div>
            )}

            {view === "complete-coverage" && !coverageUnlocked ? (
              <div className="mt-6 rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#0F2A56]/15 bg-[#EFF6FF] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-[#0F2A56] uppercase">
                    <PenLine className="h-3 w-3" />
                    <span>Shashank Tyagi · Mains Framework</span>
                  </span>
                  <span className="rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                    2019–2026 PYQs Ready
                  </span>
                </div>

                <h2 className="mt-5 font-heading text-2xl font-semibold tracking-[-0.02em] text-[#0F172A]">
                  Choose a Question Above to Begin Evaluation
                </h2>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  Pick any topic, filter by year or keyword, and select a UPSC
                  PSIR PYQ above to unlock handwritten answer sheet upload or
                  typed evaluation.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
                    <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F766E] uppercase">
                      01 · Choose PYQ
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#0F172A]">
                      Filter by Year &amp; Topic
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                      441+ solved UPSC PSIR PYQs across Paper I &amp; II.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
                    <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F766E] uppercase">
                      02 · Submit Sheet
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#0F172A]">
                      Upload PDF or Type
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                      Handwritten photo/PDF (up to {maxPdfPages} pages) or
                      direct typing.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
                    <span className="font-mono text-[10px] font-bold tracking-wider text-[#0F766E] uppercase">
                      03 · Get Scored
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#0F172A]">
                      Model Answer Check
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                      Intro–Body–Conclusion marks, margin notes &amp; mentor
                      review.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
            <>
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Pane: Date Stepper OR Selected Question Prompt */}
              <div className="space-y-5 lg:col-span-5">
                {view === "complete-coverage" && selectedCoverageQ ? (
                  <div className="rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl">
                    <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F766E] uppercase">
                      Selected Question
                    </span>
                    <blockquote className="mt-3 font-heading text-xl leading-snug font-normal text-[#0F172A]">
                      “{selectedCoverageQ.questionText}”
                    </blockquote>
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-4 font-mono text-[10.5px] text-slate-500">
                      <span className="rounded-md bg-[#EEF2F7] px-2.5 py-1 font-semibold text-[#0F2A56]">
                        {selectedCoverageQ.paper}
                      </span>
                      <span className="rounded-md bg-[#EEF2F7] px-2.5 py-1">
                        {selectedCoverageQ.maxMarks} Marks ·{" "}
                        {selectedCoverageQ.wordLimit} Words
                      </span>
                      <span className="rounded-md bg-[#EEF2F7] px-2.5 py-1">
                        Max {maxPdfPages} Pages · {maxFileMb} MB
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl">
                    {/* Clean Date Stepper */}
                    {programmeSchedules.length > 0 && activeSchedule ? (
                      <>
                        <div className="mb-5 flex items-center justify-between border-b border-slate-200/70 pb-4">
                          <button
                            type="button"
                            disabled={safeDateIdx <= 0}
                            onClick={() => {
                              setDateIdx((d) => Math.max(0, d - 1));
                              setResult(null);
                            }}
                            aria-label="Previous date"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F2A56] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>

                          <div className="text-center">
                            <p className="font-heading text-lg font-semibold text-[#0F172A]">
                              {formatScheduleDate(activeSchedule.date).dayMonthYear}
                            </p>
                            <p className="font-mono text-[10px] tracking-wider text-[#0F766E] uppercase">
                              {formatScheduleDate(activeSchedule.date).weekday} ·{" "}
                              {activeSchedule.qNo}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={safeDateIdx >= programmeSchedules.length - 1}
                            onClick={() => {
                              setDateIdx((d) =>
                                Math.min(programmeSchedules.length - 1, d + 1),
                              );
                              setResult(null);
                            }}
                            aria-label="Next date"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F2A56] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>

                        <blockquote className="font-heading text-xl leading-snug font-normal text-[#0F172A]">
                          “{activeQuestion}”
                        </blockquote>

                        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-4 font-mono text-[10.5px] text-slate-500">
                          <span className="rounded-md bg-[#EEF2F7] px-2.5 py-1 font-semibold text-[#0F2A56]">
                            {activePaper}
                          </span>
                          <span className="rounded-md bg-[#EEF2F7] px-2.5 py-1">
                            {activeMarksLabel}
                          </span>
                          <span className="rounded-md bg-[#EEF2F7] px-2.5 py-1">
                            Max {maxPdfPages} Pages · {maxFileMb} MB
                          </span>
                        </div>
                      </>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No scheduled question is available for today yet.
                      </p>
                    )}
                  </div>
                )}

                {/* Mentor Video Breakdown Card */}
                {activeVideoUrl ? (
                  <a
                    href={activeVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/btn flex items-center justify-between rounded-[22px] border border-white/85 bg-white/75 p-4 shadow-2xs backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2A56] text-white">
                        <Play className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">
                          Shashank Sir’s Question Breakdown
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Watch approach &amp; thinker framing
                        </p>
                      </div>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EEF2F7] text-[#0F2A56]">
                      <AgencyArrow />
                    </span>
                  </a>
                ) : view === "daily-answer-writing" ? (
                  <div className="flex items-center justify-between rounded-[22px] border border-white/85 bg-white/75 p-4 shadow-2xs backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2A56]/10 text-[#0F2A56]">
                        <Play className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">
                          Shashank Sir’s Question Breakdown
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Video approach &amp; thinker framing
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-[10px] font-semibold text-slate-500 uppercase">
                      Coming Soon
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Right Pane: Submission Canvas + Evaluation Scorecard */}
              <div className="space-y-6 lg:col-span-7">
                  <div className="rounded-[28px] border border-white/85 bg-white/75 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0F2A56] uppercase">
                        Submit Answer Sheet
                      </span>

                      <div className="inline-flex rounded-xl border border-slate-200 bg-[#EEF2F7] p-0.5">
                        <button
                          type="button"
                          onClick={() => setInputMode("upload")}
                          className={[
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold",
                            inputMode === "upload"
                              ? "bg-white text-[#0F2A56] shadow-2xs"
                              : "text-slate-600",
                          ].join(" ")}
                        >
                          <FileUp className="h-3 w-3" />
                          <span>PDF / Photo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setInputMode("type")}
                          className={[
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold",
                            inputMode === "type"
                              ? "bg-white text-[#0F2A56] shadow-2xs"
                              : "text-slate-600",
                          ].join(" ")}
                        >
                          <PenLine className="h-3 w-3" />
                          <span>Type</span>
                        </button>
                      </div>
                    </div>

                    {inputMode === "upload" ? (
                      <label className="flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0F2A56]/25 bg-[#F8FAFC]/80 p-6 text-center transition-colors hover:border-[#0F2A56]/50 hover:bg-white">
                        <input
                          type="file"
                          accept="application/pdf,image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        {uploadedPreviewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={uploadedPreviewUrl}
                            alt="Answer sheet preview"
                            className="max-h-36 rounded-xl object-contain shadow-xs"
                          />
                        ) : (
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0F2A56] text-white">
                            <UploadCloud className="h-5 w-5" />
                          </span>
                        )}
                        <p className="mt-3 text-xs font-semibold text-[#0F172A]">
                          {uploadedFileName
                            ? `Selected: ${uploadedFileName}`
                            : "Drop handwritten answer PDF or image here, or browse"}
                        </p>
                      </label>
                    ) : (
                      <div>
                        <textarea
                          rows={8}
                          value={answerText}
                          onChange={(e) => setAnswerText(e.target.value)}
                          placeholder="Write your introduction, scholar-substantiated arguments, contemporary Indian linkage, and conclusion..."
                          className="w-full rounded-2xl border border-slate-200/90 bg-white/95 p-4 text-sm leading-relaxed text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F2A56] focus:outline-none"
                        />
                        <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-500">
                          <span>Words: {wordCount} / {activeWordLimit}</span>
                          <span>{activeMaxMarks} Marks</span>
                        </div>
                      </div>
                    )}

                    {evalError && (
                      <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                        {evalError}
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={evaluating}
                      onClick={() => void handleEvaluate()}
                      className="group/btn mt-5 flex w-full cursor-pointer items-center justify-between rounded-full bg-[#0F2A56] p-1.5 pl-5 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(15,42,86,0.22)] transition-all hover:bg-[#163A75] disabled:opacity-60"
                    >
                      <span>
                        {evaluating
                          ? "Evaluating Answer..."
                          : "Submit for Evaluation"}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                        {evaluating ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <AgencyArrow />
                        )}
                      </span>
                    </button>
                  </div>

                {result && (
                  <div ref={reportRef} className="space-y-5">
                    <div className="rounded-[28px] border border-white/85 bg-white/85 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.07)] backdrop-blur-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-wider text-[#0F766E] uppercase">
                            <Award className="h-3.5 w-3.5" />
                            {result.band}
                          </span>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="font-heading text-4xl font-semibold text-[#0F2A56]">
                              {result.score}
                            </span>
                            <span className="font-mono text-sm text-slate-500">
                              / {result.maxMarks} Marks
                            </span>
                          </div>
                        </div>

                        <div className="text-right font-mono text-[11px] text-slate-500">
                          <p>{result.wordCount} words</p>
                          <p className="mt-0.5 uppercase">
                            {result.poweredBy === "gemini"
                              ? "Shashank Tyagi Sir Framework"
                              : "PSIR Rubric Engine"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 space-y-3 border-t border-slate-200/70 pt-4">
                        {result.dimensions.map((d) => {
                          const pct = Math.min(100, (d.score / d.max) * 100);
                          return (
                            <div key={d.label}>
                              <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                                <span>{d.label}</span>
                                <span className="font-mono text-[11px] text-[#0F2A56]">
                                  {d.score} / {d.max}
                                </span>
                              </div>
                              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  style={{ width: `${pct}%` }}
                                  className="h-full rounded-full bg-[#0F2A56]"
                                />
                              </div>
                              <p className="mt-1 text-[11px] text-slate-500">
                                {d.note}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div className="rounded-[24px] border border-white/85 bg-white/85 p-5 backdrop-blur-2xl">
                        <p className="font-mono text-[10.5px] font-bold tracking-wider text-[#0F2A56] uppercase">
                          Examiner Margin Notes
                        </p>
                        <div className="mt-3 space-y-2.5">
                          {result.marginNotes.map((note, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2.5 rounded-2xl bg-[#F8FAFC] p-3 text-xs text-slate-700"
                            >
                              {note.type === "strength" && (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              )}
                              {note.type === "gap" && (
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                              )}
                              {note.type === "tip" && (
                                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2A56]" />
                              )}
                              <div>
                                <span className="font-bold text-[#0F172A]">
                                  {note.section}:{" "}
                                </span>
                                <span>{note.comment}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[24px] border border-white/85 bg-white/85 p-5 backdrop-blur-2xl">
                        <p className="font-mono text-[10.5px] font-bold tracking-wider text-[#0F766E] uppercase">
                          Model Answer Framework
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {result.topperBenchmark.topperHighlight}
                        </p>
                        <ul className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-3 text-xs text-slate-700">
                          {result.topperBenchmark.modelStructure.map((s) => (
                            <li key={s} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F2A56]" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Manual review button removed */}
                  </div>
                )}
              </div>
            </div>

            {activeQuestion && (
              <section
                aria-label="Answer submission guidelines"
                className="mt-6 rounded-[28px] border border-white/85 bg-white/75 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)] backdrop-blur-2xl sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#0F766E] uppercase">
                      Mains Submission Guidelines
                    </span>
                    <h2 className="mt-0.5 font-heading text-lg font-semibold text-[#0F172A]">
                      Evaluation Checklist for This Question
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#0F2A56]/15 bg-[#EFF6FF] px-3 py-1 font-mono text-[10.5px] font-semibold text-[#0F2A56]">
                      {activeMaxMarks} Marks · Target {activeWordLimit} Words
                    </span>
                    <button
                      type="button"
                      onClick={() => setRulesOpen((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-[#0F2A56]/30 hover:text-[#0F2A56]"
                    >
                      <span>{rulesOpen ? "Hide" : "Show"}</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className={[
                          "h-3.5 w-3.5 transition-transform duration-200",
                          rulesOpen ? "rotate-180" : "rotate-0",
                        ].join(" ")}
                      >
                        <path
                          d="M4.5 6.25L8 9.75L11.5 6.25"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                {rulesOpen && (() => {
                  const minWords = Math.round(activeWordLimit * 0.3);
                  const maxWords = activeWordLimit * 1.5;
                  return (
                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200/70 pt-4 md:grid-cols-3">
                      <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/90 p-4">
                        <p className="font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase">
                          01 · Word &amp; File Limits
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-700">
                          Aim for{" "}
                          <span className="font-semibold text-[#0F172A]">
                            ~{activeWordLimit} words
                          </span>{" "}
                          (accepted range: {minWords}–{maxWords} words).
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] text-slate-600">
                          <span className="rounded-md bg-white px-2 py-0.5 shadow-2xs">
                            Max {maxPdfPages} Pages
                          </span>
                          <span className="rounded-md bg-white px-2 py-0.5 shadow-2xs">
                            Max {maxFileMb} MB
                          </span>
                          <span className="rounded-md bg-white px-2 py-0.5 shadow-2xs">
                            PDF / Photo
                          </span>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/90 p-4">
                        <p className="font-mono text-[10px] font-bold tracking-wider text-[#0F766E] uppercase">
                          02 · Sheet Clarity
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                          <li>
                            • Upload one complete answer per question in proper
                            page order.
                          </li>
                          <li>
                            • Use dark, legible ink in bright lighting; avoid
                            blurry or cropped photos.
                          </li>
                          <li>
                            • Exclude blank sheets, rough work, or textbook
                            pages.
                          </li>
                        </ul>
                      </div>

                      <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/90 p-4">
                        <p className="font-mono text-[10px] font-bold tracking-wider text-[#0F2A56] uppercase">
                          03 · Evaluation Standard
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                          <li>
                            • Evaluated strictly against Shashank Tyagi&apos;s
                            Model Answer Framework.
                          </li>
                          <li>
                            • Clear handwriting ensures accurate Intro, Body
                            &amp; Conclusion scoring.
                          </li>
                          <li>
                            • Instant line-by-line scoring &amp; examiner margin
                            notes on every submission.
                          </li>
                        </ul>
                      </div>
                    </div>
                  );
                })()}
              </section>
            )}
            </>
            )}
          </div>
        )}
      </div>

      {/* Pricing Packs Modal (disabled for Free Hobby mode)
      <ClassNotesPricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        packs={packs}
        activeUserPacks={allActivePacks}
        onPurchased={() => router.refresh()}
      />
      */}

      {/* Docked Left-Edge Editorial Menu Tab */}
      <button
        type="button"
        onClick={() => setSidebarOpen((s) => !s)}
        aria-label="Open study dashboard sidebar"
        className="group fixed top-1/2 left-0 z-40 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-2xl border border-l-0 border-white/25 bg-[#0F2A56]/95 py-3 pr-3 pl-2.5 text-white shadow-[0_12px_30px_rgba(15,42,86,0.28)] backdrop-blur-xl transition-all duration-200 hover:bg-[#163A75] hover:pl-3.5"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5"
        >
          <path
            d="M3 5.5H17M3 10H12.5M3 14.5H17"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Dashboard Sidebar */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-[4px]"
        >
          <aside
            ref={sidebarRef}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 flex-col justify-between border-r border-white/80 bg-white/90 p-5 shadow-[16px_0_50px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                <div>
                  <span className="block text-xs font-bold tracking-wider text-[#0F2A56] uppercase">
                    THE POLSCIENCE
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-500">
                    From the desk of Shashank Tyagi
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-1.5">
                <Link
                  href="/resources"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <BookOpen className="h-4 w-4 text-[#0F2A56]" />
                  <span>Study Desk (Books &amp; PYQs)</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    navigateProgram("hub");
                    setSidebarOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-[#0F2A56] px-3 py-2.5 text-left text-xs font-semibold text-white"
                >
                  <PenLine className="h-4 w-4" />
                  <span>Answer Evaluation</span>
                </button>
                <Link
                  href="/current-tracker"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  <span>Current Affairs Tracker</span>
                </Link>
                {user ? (
                  <Link
                    href="/profile"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <UserIcon className="h-4 w-4 text-[#0F2A56]" />
                    <span>User Profile</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      openAuthModal("/answer-evaluation");
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#0F2A56]/20 bg-[#EFF6FF] px-3 py-2.5 text-left text-xs font-semibold text-[#0F2A56]"
                  >
                    <UserIcon className="h-4 w-4" />
                    <span>Sign In with Gmail</span>
                  </button>
                )}
              </div>
            </div>

            {user && (
              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
                <p className="truncate text-xs font-semibold text-[#0F172A]">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.email}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {!user && <GoogleAuthModal />}

      {user && phoneModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="eval-phone-modal-title"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={() => setPhoneModalOpen(false)}
        >
          <div
            ref={phoneBackdropRef}
            aria-hidden="true"
            style={{
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            className="fixed inset-0 bg-white/10"
          />

          <div
            ref={phoneCardRef}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-[390px] overflow-hidden rounded-[28px] border border-white/80 bg-white/85 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.2)] backdrop-blur-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setPhoneModalOpen(false)}
              aria-label="Close phone number dialog"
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
                id="eval-phone-modal-title"
                className="mt-5 font-heading text-xl font-semibold tracking-[-0.02em] text-[#0F172A]"
              >
                Enter your Phone Number
              </h2>
              <p className="mt-1.5 max-w-[290px] text-xs leading-relaxed text-slate-600">
                One-time step before starting Answer Evaluation.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const digits = phoneInput.replace(/\D/g, "");
                if (digits.length !== 10) {
                  setPhoneError("Please enter a valid 10-digit phone number.");
                  return;
                }
                setPhoneError(null);
                setPhoneSaving(true);
                try {
                  const res = await fetch("/api/auth/phone", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ phone: digits }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setPhoneError(
                      data?.error || "Unable to save phone number.",
                    );
                    setPhoneSaving(false);
                    return;
                  }
                  setHasPhone(true);
                  setPhoneModalOpen(false);
                  setPhoneSaving(false);
                  void handleEvaluate(true);
                } catch {
                  setPhoneError("Network error. Please try again.");
                  setPhoneSaving(false);
                }
              }}
              className="mt-5"
            >
              <div className="mb-4 text-left">
                <label
                  htmlFor="eval-phone-input"
                  className="flex items-center justify-between text-[11.5px] font-medium text-slate-700"
                >
                  <span>Phone Number</span>
                  <span className="text-[10.5px] font-medium text-[#0F2A56]">
                    Required
                  </span>
                </label>
                <input
                  id="eval-phone-input"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  autoComplete="tel-national"
                  required
                  value={phoneInput}
                  onChange={(e) => {
                    const onlyDigits = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);
                    setPhoneInput(onlyDigits);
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
                  Used only for your benefit — receive your evaluated answer
                  copies and direct mentor guidance.
                </p>
              </div>

              <button
                type="submit"
                disabled={phoneSaving}
                className="group/btn flex w-full cursor-pointer items-center justify-between rounded-2xl bg-[#0F2A56] px-4 py-3.5 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#163A75] disabled:opacity-60"
              >
                <span>{phoneSaving ? "Saving..." : "Save & Continue"}</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F2A56]">
                  <AgencyArrow />
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
