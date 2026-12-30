import Image from "next/image";

export function PolSciencePageLoader() {
  return (
    <div
      role="status"
      aria-label="Loading PolScience"
      data-polscience-loader="true"
      className="flex min-h-[100dvh] w-full items-center justify-center  px-4 "
    >
      <style>{`
        @keyframes polscience-progress {
          0% { width: 8%; }
          40% { width: 55%; }
          80% { width: 84%; }
          100% { width: 94%; }
        }
      `}</style>

      <div className="flex flex-col items-center gap-5">
        <div className="relative h-20 w-20 overflow-hidden rounded-full border border-slate-200/90 bg-[#EFF6FF] shadow-md">
          <Image
            src="/images/shashank-avatar.png"
            alt="PolScience"
            fill
            sizes="80px"
            unoptimized
            priority
            className="object-cover object-center"
          />
        </div>

        <div className="text-center leading-tight">
          <p className="text-sm font-bold tracking-[0.2em] text-[#0F2A56] uppercase">
            THE POLSCIENCE
          </p>
          <p className="mt-1.5 text-xs font-medium text-slate-600">
            From the desk of Shashank Tyagi
          </p>
        </div>

        <div className="w-56 space-y-2">
          <div
            aria-hidden="true"
            className="h-0.5 w-full overflow-hidden rounded-full bg-slate-200/90"
          >
            <div
              style={{
                animation:
                  "polscience-progress 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards",
              }}
              className="h-full rounded-full bg-[#0F2A56]"
            />
          </div>
          <p className="text-center hidden font-mono text-[10px] font-medium tracking-wider text-slate-500 uppercase">
            Loading workspace...
          </p>
        </div>
      </div>
    </div>
  );
}
