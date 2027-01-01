"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

const PRELOAD_RADIUS = 6;
const MAX_CACHED_PAGES = 40;

async function renderPdfPageToDataUrl(
  pdfDoc: PdfDocumentLike,
  pageNum: number,
): Promise<string> {
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale: 2.25 });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({
    canvasContext: ctx,
    viewport,
    canvas,
  }).promise;

  const dataUrl = canvas.toDataURL("image/jpeg", 0.93);
  const preImg = new window.Image();
  preImg.src = dataUrl;
  await preImg.decode().catch(() => {});
  return dataUrl;
}

interface LazyPdfPageProps {
  pdfDoc: PdfDocumentLike;
  pageNum: number;
  title: string;
  pageCacheRef: React.MutableRefObject<Map<number, string>>;
  inFlightRef: React.MutableRefObject<Map<number, Promise<string>>>;
  getActivePage: () => number;
  subscribeActivePage: (cb: (activePage: number) => void) => () => void;
}

function LazyPdfPage({
  pdfDoc,
  pageNum,
  title,
  pageCacheRef,
  inFlightRef,
  getActivePage,
  subscribeActivePage,
}: LazyPdfPageProps) {
  const [src, setSrc] = useState<string>(
    () => pageCacheRef.current.get(pageNum) ?? "",
  );

  useEffect(() => {
    let cancelled = false;

    const ensureRendered = (activePage: number) => {
      if (Math.abs(pageNum - activePage) > PRELOAD_RADIUS) return;

      const cached = pageCacheRef.current.get(pageNum);
      if (cached) {
        if (!cancelled) setSrc(cached);
        return;
      }

      let task = inFlightRef.current.get(pageNum);
      if (!task) {
        task = renderPdfPageToDataUrl(pdfDoc, pageNum)
          .then((dataUrl) => {
            if (dataUrl) {
              if (pageCacheRef.current.size >= MAX_CACHED_PAGES) {
                const oldestKey = pageCacheRef.current.keys().next().value;
                if (oldestKey !== undefined && Math.abs(oldestKey - getActivePage()) > PRELOAD_RADIUS) {
                  pageCacheRef.current.delete(oldestKey);
                }
              }
              pageCacheRef.current.set(pageNum, dataUrl);
            }
            inFlightRef.current.delete(pageNum);
            return dataUrl;
          })
          .catch(() => {
            inFlightRef.current.delete(pageNum);
            return "";
          });
        inFlightRef.current.set(pageNum, task);
      }

      task.then((dataUrl) => {
        if (!cancelled && dataUrl) {
          setSrc(dataUrl);
        }
      });
    };

    ensureRendered(getActivePage());
    const unsubscribe = subscribeActivePage(ensureRendered);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [pdfDoc, pageNum, pageCacheRef, inFlightRef, getActivePage, subscribeActivePage]);

  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span
          aria-hidden="true"
          className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-slate-400"
        />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${title} page ${pageNum}`}
      draggable={false}
      className="h-full w-full object-contain select-none"
    />
  );
}

export function PdfFlipbookModal({ book, onClose }: PdfFlipbookModalProps) {
  const [pdfDoc, setPdfDoc] = useState<PdfDocumentLike | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [bookReady, setBookReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jumpInput, setJumpInput] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bookSize, setBookSize] = useState({
    width: 460,
    height: 640,
    isMobile: false,
  });

  const modalRef = useRef<HTMLDivElement>(null);
  const flipBookRef = useRef<FlipBookHandle | null>(null);
  const touchGestureRef = useRef<{
    mode: "none" | "pinch" | "pan";
    startDist: number;
    startZoom: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  }>({
    mode: "none",
    startDist: 0,
    startZoom: 1,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
  });
  const pageCacheRef = useRef<Map<number, string>>(new Map());
  const inFlightRef = useRef<Map<number, Promise<string>>>(new Map());
  const activePageRef = useRef(0);
  const listenersRef = useRef<Set<(activePage: number) => void>>(new Set());

  const getActivePage = useRef(() => activePageRef.current).current;
  const subscribeActivePage = useRef(
    (cb: (activePage: number) => void) => {
      listenersRef.current.add(cb);
      return () => {
        listenersRef.current.delete(cb);
      };
    },
  ).current;

  const notifyActivePage = (nextPage: number) => {
    activePageRef.current = nextPage;
    setCurrentPage(nextPage);
    listenersRef.current.forEach((cb) => cb(nextPage));
  };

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

  // Pre-warm pdfjs-dist in the background so clicking Open Book is instant
  useEffect(() => {
    import("pdfjs-dist")
      .then((pdfjsLib) => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      })
      .catch(() => {});
  }, []);

  // Load PDF once and open immediately on the cover while LazyPdfPage streams pages 1-6
  useEffect(() => {
    if (!book) {
      setPdfDoc(null);
      setTotalPages(0);
      setCurrentPage(0);
      activePageRef.current = 0;
      setBookReady(false);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setError(null);
      return;
    }

    let cancelled = false;

    async function initPdf() {
      if (!book) return;
      pageCacheRef.current.clear();
      inFlightRef.current.clear();
      activePageRef.current = 0;
      setBookReady(false);
      setLoading(true);
      setError(null);
      setPdfDoc(null);
      setTotalPages(0);
      setCurrentPage(0);
      setZoom(1);
      setPan({ x: 0, y: 0 });

      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjsLib.getDocument({
          url: encodeURI(book.pdfUrl),
        });
        const pdf = (await loadingTask.promise) as unknown as PdfDocumentLike;
        if (cancelled) return;

        // Pre-render Page 1 (cover) before closing "Opening book..." loader so it appears instantly without a spinner
        const coverUrl = await renderPdfPageToDataUrl(pdf, 1).catch(() => "");
        if (cancelled) return;
        if (coverUrl) {
          pageCacheRef.current.set(1, coverUrl);
        }

        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
        setLoading(false);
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

  const handleJumpPage = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(jumpInput, 10);
    if (Number.isNaN(target) || target < 1 || target > totalPages) return;
    flipBookRef.current?.pageFlip()?.turnToPage(target - 1);
    setJumpInput("");
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && modalRef.current) {
      modalRef.current.requestFullscreen?.().then(() => setIsFullscreen(true));
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().then(() => setIsFullscreen(false));
    }
  };

  // Freeze HTMLFlipBook children so react-pageflip never re-runs updateFromHtml()
  const flipPages = useMemo(() => {
    if (!book || !pdfDoc || totalPages === 0) return [];
    return Array.from({ length: totalPages }, (_, idx) => {
      const pageNum = idx + 1;
      return (
        <div
          key={`page-${pageNum}`}
          className="relative flex h-full w-full items-center justify-center overflow-hidden border-r border-slate-200/80 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.12)]"
        >
          <LazyPdfPage
            pdfDoc={pdfDoc}
            pageNum={pageNum}
            title={book.title}
            pageCacheRef={pageCacheRef}
            inFlightRef={inFlightRef}
            getActivePage={getActivePage}
            subscribeActivePage={subscribeActivePage}
          />
        </div>
      );
    });
  }, [book, pdfDoc, totalPages, getActivePage, subscribeActivePage]);

  if (!book) return null;

  const isClosedCover = currentPage === 0 && !bookSize.isMobile;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${book.title} Book Reader`}
      className="fixed inset-0 z-[120] flex h-screen w-screen flex-col bg-[#F8FAFC]/95 text-[#0F172A]"
    >
      {/* Minimal Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <h3 className="font-heading text-sm font-semibold text-[#0F172A] sm:text-base">
            {book.title}
          </h3>
          {totalPages > 0 && (
            <span className="rounded-full border border-slate-200/90 bg-white/85 px-3 py-0.5 font-mono text-[11px] font-medium text-slate-600 shadow-2xs">
              {currentPage === 0
                ? `Cover · ${totalPages} pages`
                : `Page ${currentPage + 1}${
                    !bookSize.isMobile && currentPage + 2 <= totalPages
                      ? `–${currentPage + 2}`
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
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0F2A56] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#163A75]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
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
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden px-3 pb-3 sm:px-8"
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            touchGestureRef.current = {
              mode: "pinch",
              startDist: Math.hypot(dx, dy),
              startZoom: zoom,
              startX: 0,
              startY: 0,
              startPanX: pan.x,
              startPanY: pan.y,
            };
          } else if (e.touches.length === 1 && zoom > 1) {
            touchGestureRef.current = {
              mode: "pan",
              startDist: 0,
              startZoom: zoom,
              startX: e.touches[0].clientX,
              startY: e.touches[0].clientY,
              startPanX: pan.x,
              startPanY: pan.y,
            };
          }
        }}
        onTouchMove={(e) => {
          const g = touchGestureRef.current;
          if (g.mode === "pinch" && e.touches.length === 2 && g.startDist > 0) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const nextZoom = Math.min(
              2.5,
              Math.max(1, +(g.startZoom * (Math.hypot(dx, dy) / g.startDist)).toFixed(2)),
            );
            setZoom(nextZoom);
            if (nextZoom <= 1) setPan({ x: 0, y: 0 });
          } else if (g.mode === "pan" && e.touches.length === 1 && zoom > 1) {
            const nextX = g.startPanX + (e.touches[0].clientX - g.startX);
            const nextY = g.startPanY + (e.touches[0].clientY - g.startY);
            const maxX = Math.round((bookSize.width * (zoom - 1)) / 2 + 40);
            const maxY = Math.round((bookSize.height * (zoom - 1)) / 2 + 40);
            setPan({
              x: Math.max(-maxX, Math.min(maxX, nextX)),
              y: Math.max(-maxY, Math.min(maxY, nextY)),
            });
          }
        }}
        onTouchEnd={(e) => {
          if (e.touches.length === 0) {
            touchGestureRef.current.mode = "none";
          }
        }}
      >
        {(loading || (!bookReady && !error)) && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 text-slate-600">
            <span
              aria-hidden="true"
              className="h-7 w-7 animate-spin rounded-full border-[2.5px] border-[#0F2A56]/15 border-t-[#0F2A56]"
            />
            <p className="font-mono text-xs tracking-wider uppercase">
              Opening book...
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

        {!loading && flipPages.length > 0 && (
          <div
            className={[
              "flex items-center justify-center gap-3 transition-opacity duration-150 sm:gap-6",
              bookReady ? "opacity-100" : "opacity-0",
            ].join(" ")}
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
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              }}
              className={[
                "transition-transform duration-150 ease-out",
                zoom > 1 ? "pointer-events-none touch-none" : "",
              ].join(" ")}
            >
              <div
                className={[
                  bookReady
                    ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    : "",
                  isClosedCover ? "-translate-x-1/4" : "translate-x-0",
                ].join(" ")}
              >
                {/* @ts-expect-error react-pageflip ref typing */}
                <HTMLFlipBook
                  key={`${book.id}-${bookSize.width}-${bookSize.height}-${bookSize.isMobile}`}
                  ref={flipBookRef}
                  width={bookSize.width}
                  height={bookSize.height}
                  size="fixed"
                  usePortrait={bookSize.isMobile}
                  showCover={true}
                  startPage={0}
                  mobileScrollSupport={true}
                  onInit={() => requestAnimationFrame(() => setBookReady(true))}
                  onFlip={(e: { data: number }) => notifyActivePage(e.data)}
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
      {!loading && flipPages.length > 0 && (
        <div className="flex shrink-0 justify-center pb-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-slate-200/90 bg-white/85 px-3 py-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip()?.turnToPage(0)}
              aria-label="Cover"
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
              onClick={() => {
                setZoom((z) => {
                  const next = Math.max(0.75, +(z - 0.2).toFixed(2));
                  if (next <= 1) setPan({ x: 0, y: 0 });
                  return next;
                });
              }}
              aria-label="Zoom out"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="cursor-pointer rounded-full px-2 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))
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
                flipBookRef.current?.pageFlip()?.turnToPage(totalPages)
              }
              aria-label="Last page"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2A56]"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>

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
