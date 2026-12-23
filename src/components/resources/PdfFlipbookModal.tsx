"use client";

import { useEffect, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import type { PdfBookItem } from "@/data/resourcesData";

interface PdfFlipbookModalProps {
  book: PdfBookItem | null;
  onClose: () => void;
}

interface FlipBookHandle {
  pageFlip: () => {
    flipPrev: () => void;
    flipNext: () => void;
    turnToPage: (page: number) => void;
  };
}

interface PdfDocumentLike {
  numPages: number;
  getPage: (pageNumber: number) => Promise<{
    getViewport: (opts: { scale: number }) => { width: number; height: number };
    render: (opts: {
      canvasContext: CanvasRenderingContext2D;
      viewport: { width: number; height: number };
      canvas: HTMLCanvasElement;
    }) => { promise: Promise<void> };
  }>;
}

const BATCH_SIZE = 20;

export function PdfFlipbookModal({ book, onClose }: PdfFlipbookModalProps) {
  const [pdfDoc, setPdfDoc] = useState<PdfDocumentLike | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [batchStart, setBatchStart] = useState(1); // 1-indexed start page of current 20-page window
  const [pageImages, setPageImages] = useState<string[]>([]);
  const [loadedCount, setLoadedCount] = useState(0);
  const [targetCount, setTargetCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pendingTargetPage, setPendingTargetPage] = useState<number | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jumpInput, setJumpInput] = useState("");
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bookSize, setBookSize] = useState({
    width: 460,
    height: 640,
    isMobile: false,
  });

  const modalRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const flipBookRef = useRef<FlipBookHandle | null>(null);

  // Compute responsive page dimensions
  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;
      const maxH = Math.max(420, vh - 150);
      const maxSingleW = isMobile ? vw - 48 : Math.floor((vw - 180) / 2);
      const heightFromW = Math.round(maxSingleW / 0.72);
      const height = Math.min(maxH, heightFromW, 820);
      const width = Math.round(height * 0.72);
      setBookSize({ width, height, isMobile });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Lock body scroll & keyboard navigation
  useEffect(() => {
    if (!book) return;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") flipBookRef.current?.pageFlip()?.flipNext();
      if (e.key === "ArrowLeft") flipBookRef.current?.pageFlip()?.flipPrev();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [book, onClose]);

  // Step 1: Load PDF document metadata once per book
  useEffect(() => {
    if (!book) {
      setPdfDoc(null);
      setTotalPages(0);
      setBatchStart(1);
      setPageImages([]);
      setCurrentPage(0);
      setZoom(1);
      setError(null);
      return;
    }

    let cancelled = false;

    async function initPdf() {
      if (!book) return;
      setLoading(true);
      setError(null);
      setPdfDoc(null);
      setTotalPages(0);
      setBatchStart(1);
      setPageImages([]);
      setCurrentPage(0);
      setZoom(1);

      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjsLib.getDocument({
          url: encodeURI(book.pdfUrl),
        });
        const pdf = (await loadingTask.promise) as unknown as PdfDocumentLike;

        if (!cancelled) {
          setPdfDoc(pdf);
          setTotalPages(pdf.numPages);
        }
      } catch (err) {
        console.error("Failed to open PDF:", err);
        if (!cancelled) {
          setError("Unable to load PDF.");
          setLoading(false);
        }
      }
    }

    initPdf();

    return () => {
      cancelled = true;
    };
  }, [book]);

  // Step 2: Render current 20-page window so HTMLFlipBook stays fast and never crashes
  useEffect(() => {
    if (!pdfDoc || totalPages === 0) return;

    let cancelled = false;

    async function renderBatch() {
      if (!pdfDoc) return;
      const start = batchStart;
      const end = Math.min(totalPages, start + BATCH_SIZE - 1);
      const count = end - start + 1;

      setLoading(true);
      setPageImages([]);
      setLoadedCount(0);
      setTargetCount(count);
      setCurrentPage(0);

      const rendered: string[] = new Array(count);
      let done = 0;

      try {
        for (let s = start; s <= end; s += 4) {
          if (cancelled) return;
          const batchNums = Array.from(
            { length: Math.min(4, end - s + 1) },
            (_, idx) => s + idx,
          );

          await Promise.all(
            batchNums.map(async (pageNum) => {
              const page = await pdfDoc.getPage(pageNum);
              if (cancelled) return;
              const viewport = page.getViewport({ scale: 1.75 });
              const canvas = document.createElement("canvas");
              const ctx = canvas.getContext("2d");
              if (!ctx) return;

              canvas.width = viewport.width;
              canvas.height = viewport.height;

              await page.render({
                canvasContext: ctx,
                viewport,
                canvas,
              }).promise;

              rendered[pageNum - start] = canvas.toDataURL("image/webp", 0.92);
              done += 1;
              if (!cancelled) {
                setLoadedCount(done);
              }
            }),
          );
        }

        if (!cancelled) {
          setPageImages(rendered.filter(Boolean));
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to render PDF batch:", err);
        if (!cancelled) {
          setError("Unable to render PDF pages.");
          setLoading(false);
        }
      }
    }

    renderBatch();

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, totalPages, batchStart]);

  // GSAP entrance & jump to pending page if user used "Go to page"
  useEffect(() => {
    if (loading || pageImages.length === 0 || !stageRef.current) return;
    gsap.fromTo(
      stageRef.current,
      { scale: 0.96, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.35, ease: "power3.out" },
    );

    if (pendingTargetPage !== null) {
      const hasCover = batchStart === 1;
      const localIndex =
        pendingTargetPage - batchStart + (hasCover ? 1 : 0);
      const timer = setTimeout(() => {
        flipBookRef.current?.pageFlip()?.turnToPage(Math.max(0, localIndex));
        setPendingTargetPage(null);
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [loading, pageImages.length, batchStart, pendingTargetPage]);

  const handleJumpPage = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(jumpInput, 10);
    if (Number.isNaN(target) || target < 1 || target > totalPages) return;

    const targetBatchStart =
      Math.floor((target - 1) / BATCH_SIZE) * BATCH_SIZE + 1;

    if (targetBatchStart === batchStart) {
      const hasCover = batchStart === 1;
      const localIndex = target - batchStart + (hasCover ? 1 : 0);
      flipBookRef.current?.pageFlip()?.turnToPage(Math.max(0, localIndex));
    } else {
      setPendingTargetPage(target);
      setBatchStart(targetBatchStart);
    }
    setJumpInput("");
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && modalRef.current) {
      modalRef.current.requestFullscreen?.().then(() => setIsFullscreen(true));
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().then(() => setIsFullscreen(false));
    }
  };

  if (!book) return null;

  const hasCover = batchStart === 1;
  const isClosedCover = hasCover && currentPage === 0 && !bookSize.isMobile;
  const batchEnd = Math.min(totalPages, batchStart + pageImages.length - 1);

  const actualPageStart = hasCover
    ? currentPage === 0
      ? 0
      : batchStart + currentPage - 1
    : batchStart + currentPage;

  const hasPrevBatch = batchStart > 1;
  const hasNextBatch = batchEnd < totalPages;

  const flipPages = [
    ...(hasCover
      ? [
          <div
            key="front-cover"
            className="relative h-full w-full overflow-hidden bg-white shadow-[0_22px_60px_rgba(15,23,42,0.2)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={book.cover}
              alt={book.title}
              draggable={false}
              className="h-full w-full object-cover object-top select-none"
            />
          </div>,
        ]
      : []),
    ...pageImages.map((src, idx) => (
      <div
        key={`${batchStart}-${idx}`}
        className="relative flex h-full w-full items-center justify-center overflow-hidden border-r border-slate-200/80 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.12)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={`${book.title} page ${batchStart + idx}`}
          draggable={false}
          className="h-full w-full object-contain select-none"
        />
      </div>
    )),
  ];

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${book.title} Book Reader`}
      className="fixed inset-0 z-[120] flex h-screen w-screen flex-col bg-[#F8FAFC]/92 text-[#0F172A] backdrop-blur-2xl"
    >
      {/* Minimal Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <h3 className="font-heading text-sm font-semibold text-[#0F172A] sm:text-base">
            {book.title}
          </h3>
          {totalPages > 0 && (
            <span className="rounded-full border border-slate-200/90 bg-white/85 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
              {actualPageStart === 0
                ? `Cover · ${totalPages} pages`
                : `Page ${actualPageStart}${
                    !bookSize.isMobile && actualPageStart + 1 <= batchEnd
                      ? `–${actualPageStart + 1}`
                      : ""
                  } / ${totalPages}`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {totalPages > 0 && (
            <form
              onSubmit={handleJumpPage}
              className="hidden items-center gap-1 sm:flex"
            >
              <input
                type="number"
                min={1}
                max={totalPages}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder={`1–${totalPages}`}
                className="h-9 w-24 rounded-full border border-slate-200/90 bg-white/85 px-3 font-mono text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F2A56] focus:outline-none"
              />
            </form>
          )}

          <a
            href={encodeURI(book.pdfUrl)}
            download
            aria-label="Download PDF"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3.5 text-xs font-semibold text-[#0F172A] shadow-2xs transition-colors hover:bg-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close book reader"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/90 bg-white/85 text-slate-700 shadow-2xs transition-colors hover:bg-white hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Full-Screen Book Stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-3 pb-3 sm:px-8">
        {loading && (
          <div className="flex flex-col items-center gap-3 text-slate-600">
            <Loader2 className="h-7 w-7 animate-spin text-[#0F2A56]" />
            <p className="font-mono text-xs tracking-wider uppercase">
              {targetCount > 0
                ? `Loading pages ${batchStart}–${Math.min(
                    totalPages,
                    batchStart + targetCount - 1,
                  )} (${loadedCount}/${targetCount})`
                : "Opening book..."}
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-sm text-slate-700">{error}</p>
            <a
              href={encodeURI(book.pdfUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0F2A56] px-4 py-2 text-xs font-semibold text-white"
            >
              Open PDF
            </a>
          </div>
        )}

        {!loading && pageImages.length > 0 && (
          <div
            ref={stageRef}
            className="flex items-center justify-center gap-3 sm:gap-6"
          >
            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip()?.flipPrev()}
              aria-label="Previous page"
              className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/90 bg-white/90 text-[#0F172A] shadow-sm transition-transform hover:scale-105 hover:bg-white sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              style={{ transform: `scale(${zoom})` }}
              className="transition-transform duration-200 ease-out"
            >
              <div
                className={[
                  "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isClosedCover ? "-translate-x-1/4" : "translate-x-0",
                ].join(" ")}
              >
                {/* @ts-expect-error react-pageflip ref typing */}
                <HTMLFlipBook
                  key={`${book.id}-${batchStart}-${bookSize.width}-${bookSize.height}-${bookSize.isMobile}`}
                  ref={flipBookRef}
                  width={bookSize.width}
                  height={bookSize.height}
                  size="fixed"
                  usePortrait={bookSize.isMobile}
                  showCover={hasCover}
                  startPage={0}
                  mobileScrollSupport={true}
                  onFlip={(e: { data: number }) => setCurrentPage(e.data)}
                >
                  {flipPages}
                </HTMLFlipBook>
              </div>
            </div>

            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip()?.flipNext()}
              aria-label="Next page"
              className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/90 bg-white/90 text-[#0F172A] shadow-sm transition-transform hover:scale-105 hover:bg-white sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Floating Control Bar */}
      {!loading && pageImages.length > 0 && (
        <div className="flex shrink-0 justify-center pb-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-slate-200/90 bg-white/85 px-3 py-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            {hasPrevBatch && (
              <button
                type="button"
                onClick={() =>
                  setBatchStart((s) => Math.max(1, s - BATCH_SIZE))
                }
                className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0F2A56] hover:bg-slate-100"
              >
                ← Prev {BATCH_SIZE}
              </button>
            )}

            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip()?.turnToPage(0)}
              aria-label="Start of section"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip()?.flipPrev()}
              aria-label="Previous page"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="mx-1 h-4 w-px bg-slate-200" />

            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))
              }
              aria-label="Zoom out"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="cursor-pointer rounded-full px-2 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))
              }
              aria-label="Zoom in"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <div className="mx-1 h-4 w-px bg-slate-200" />

            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip()?.flipNext()}
              aria-label="Next page"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                flipBookRef.current
                  ?.pageFlip()
                  ?.turnToPage(
                    hasCover ? pageImages.length : pageImages.length - 1,
                  )
              }
              aria-label="End of section"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>

            {hasNextBatch && (
              <button
                type="button"
                onClick={() => setBatchStart((s) => s + BATCH_SIZE)}
                className="cursor-pointer rounded-full bg-[#0F2A56] px-3 py-1 font-mono text-[11px] font-semibold text-white hover:bg-[#163A75]"
              >
                Next {Math.min(BATCH_SIZE, totalPages - batchEnd)} →
              </button>
            )}

            <div className="mx-1 h-4 w-px bg-slate-200" />

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
