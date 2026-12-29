import React, { useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';

interface MonitorFrameProps {
  children: React.ReactNode;
}

export const MonitorFrame: React.FC<MonitorFrameProps> = ({ children }) => {
  const { portal, customerView, adminView } = useStore();
  const viewportRef = useRef<HTMLDivElement>(null);

  // Scroll smoothly back to the top inside the monitor display whenever route/portal changes
  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [portal, customerView, adminView]);

  return (
    <div className="ff-studio-bg h-screen w-full overflow-hidden flex flex-col items-center justify-center px-2 sm:px-5 lg:px-8 py-1.5 sm:py-2.5">
      {/* Tall Desktop Demo Monitor with Matte-Black Stand */}
      <div className="w-full max-w-[1480px] h-full flex flex-col items-center justify-center min-h-0">
        {/* Matte-Black Monitor Chassis */}
        <div
          className="w-full flex-1 min-h-0 flex flex-col rounded-[14px] bg-[#111318] p-[8px] sm:p-[11px] pb-[6px] shadow-[0_26px_65px_-20px_rgba(15,23,42,0.45),0_4px_16px_-4px_rgba(15,23,42,0.3)] ring-1 ring-slate-700/60"
          role="region"
          aria-label="FutureFusion Marketing Demo Monitor Screen"
        >
          {/* Slim Top Camera Dot */}
          <div className="no-print flex justify-center pb-[4px] shrink-0">
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#07080b] ring-1 ring-slate-600/80 flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="w-[2.5px] h-[2.5px] rounded-full bg-slate-500/80" />
            </span>
          </div>

          {/* Maximized Inner Glass Screen Viewport */}
          <div className="flex-1 min-h-0 w-full rounded-[5px] overflow-hidden bg-white ring-1 ring-black/80">
            <div
              id="monitor-screen-viewport"
              ref={viewportRef}
              className="monitor-viewport relative w-full h-full overflow-y-auto overflow-x-hidden bg-white flex flex-col"
            >
              {children}
            </div>
          </div>

          {/* Slim Matte-Black Monitor Chin */}
          <div className="no-print h-6 shrink-0 flex items-center justify-between px-3">
            <span className="w-8" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-[0.28em] uppercase text-slate-400 select-none">
              FutureFusion
            </span>
            <span className="w-8 flex justify-end" aria-hidden="true">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90" />
            </span>
          </div>
        </div>

        {/* Matte-Black Monitor Stand & Base */}
        <div className="no-print shrink-0 flex flex-col items-center select-none pointer-events-none">
          <div className="w-24 sm:w-32 h-5 sm:h-6 bg-gradient-to-b from-[#0b0d12] via-[#1b1f27] to-[#111318] shadow-[inset_0_4px_10px_rgba(0,0,0,0.65)] ring-1 ring-white/5 [clip-path:polygon(14%_0%,86%_0%,100%_100%,0%_100%)]" />
          <div className="w-52 sm:w-72 h-2.5 sm:h-3 rounded-t-sm rounded-b-lg bg-gradient-to-b from-[#232833] via-[#151820] to-[#0b0d12] shadow-[0_10px_22px_-6px_rgba(0,0,0,0.55)] ring-1 ring-white/10" />
        </div>
      </div>
    </div>
  );
};
