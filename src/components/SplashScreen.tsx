import React, { useEffect, useState } from 'react';
import appEmblem from '../assets/images/rr_passport_emblem_1798647024734.jpg';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      onFinish();
    };

    // Start smooth fade-out at 1300ms right after progress hits 100%
    const enterTimer = window.setTimeout(() => {
      setFading(true);
    }, 1300);

    // Unconditional 1800ms safety fallback so splash can NEVER freeze offline
    const fallbackTimer = window.setTimeout(() => {
      finishOnce();
    }, 1800);

    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [onFinish]);

  return (
    <div
      data-testid="app-splash-screen"
      aria-label="Passport Photo & Exam Form Resizer Loading"
      className={`fixed inset-0 z-50 min-h-[100dvh] w-full bg-[#000000] flex flex-col justify-between items-center px-6 py-10 transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top balance spacer */}
      <div className="h-6 shrink-0" aria-hidden="true" />

      {/* Center hero emblem + typography + smooth progress bar (NO outer box, NO tap prompt) */}
      <div className="flex flex-col items-center text-center max-w-sm w-full">
        <div className="relative mb-6">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-full bg-emerald-500/18 blur-3xl pointer-events-none"
          />
          <img
            src={appEmblem}
            alt="Passport Photo & Exam Form Resizer"
            className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl object-cover shadow-[0_0_52px_rgba(16,185,129,0.28)]"
          />
        </div>

        <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
          Passport Photo &amp; Exam Form Resizer
        </h1>

        <p className="mt-1.5 text-sm font-semibold text-slate-300 tracking-wide">
          by RR Tech Labs
        </p>

        <p className="mt-3 text-xs font-medium text-slate-400 tracking-wide">
          300 DPI Studio Crop • Exact KB • 100% Offline
        </p>

        {/* Smooth 1.2s gradient progress bar */}
        <div className="mt-7 w-56 sm:w-64 h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            data-testid="splash-progress-bar"
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 animate-splash-progress shadow-[0_0_12px_rgba(45,212,191,0.55)]"
          />
        </div>
      </div>

      {/* Bottom pinned company branding */}
      <div className="flex flex-col items-center gap-0.5 text-center shrink-0">
        <span className="text-[10px] font-semibold tracking-[0.28em] uppercase text-slate-500">
          POWERED BY
        </span>
        <span className="text-sm font-extrabold tracking-[0.18em] bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          RR TECH LABS
        </span>
        <span className="text-[11px] font-medium text-slate-400 tracking-wide">
          @rrtech_labs_official
        </span>
      </div>
    </div>
  );
};
