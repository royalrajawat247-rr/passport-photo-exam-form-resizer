import React from 'react';
import { Download, Printer } from 'lucide-react';
import { StudioIcon3D } from './StudioIcon3D';
import { SlidingToggle } from './SlidingToggle';
import type { PageFormat } from '../utils/photoMath';
import type { TranslationBundle } from '../i18n/translations';

interface A4SheetTabProps {
  t: TranslationBundle;
  hasUserPhoto: boolean;
  a4CanvasRef: React.RefObject<HTMLCanvasElement | null>;
  copiesCount: number;
  setCopiesCount: (n: number) => void;
  pageSize: PageFormat;
  setPageSize: (p: PageFormat) => void;
  showCutGuides: boolean;
  setShowCutGuides: (v: boolean) => void;
  gapSpacing: number;
  setGapSpacing: (v: number) => void;
  onDownloadPdf: () => void;
  onDownloadJpg: () => void;
  onPrintSheet: () => void;
  onTriggerHaptic: () => void;
}

export const A4SheetTab: React.FC<A4SheetTabProps> = ({
  t,
  hasUserPhoto,
  a4CanvasRef,
  copiesCount,
  setCopiesCount,
  pageSize,
  setPageSize,
  showCutGuides,
  setShowCutGuides,
  gapSpacing,
  setGapSpacing,
  onDownloadPdf,
  onDownloadJpg,
  onPrintSheet,
  onTriggerHaptic,
}) => {
  return (
    <div className="space-y-3.5">
      <section className="smoked-glass-card rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <StudioIcon3D iconKey="hero_a4_print" alt="A4 Print Sheet" sizeClass="w-10 h-10" />
            <span className="text-xs font-bold uppercase tracking-wider theme-gradient-text truncate">
              {t.a4Tab.title}
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-300 bg-black/50 px-2 py-0.5 rounded-lg border border-white/10 shrink-0">
            300 DPI
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{t.a4Tab.desc}</p>

        {/* Live 300 DPI Sheet Preview */}
        <div className="relative w-full h-72 bg-[#060913] rounded-xl border border-white/15 overflow-hidden flex items-center justify-center p-2">
          <canvas
            ref={a4CanvasRef}
            className="max-h-full max-w-full object-contain shadow-2xl rounded bg-white"
          />
          {!hasUserPhoto && (
            <div className="absolute bottom-3 inset-x-4 bg-black/80 backdrop-blur-md border border-white/15 rounded-xl px-3 py-1.5 text-center pointer-events-none">
              <span className="text-[11px] font-semibold text-sky-200">
                Upload a photo in Photo tab to populate real portraits
              </span>
            </div>
          )}
        </div>

        {/* Copies Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 block">
            {t.a4Tab.copiesCount}
          </label>
          <div className="grid grid-cols-6 gap-1.5">
            {[4, 6, 8, 12, 16, 24].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => {
                  onTriggerHaptic();
                  setCopiesCount(count);
                }}
                className={`shiny-3d-btn py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  copiesCount === count
                    ? 'theme-pill border-sky-400 text-white'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        {/* Page Format & Cut Guides Sliding Pill Switch */}
        <div className="grid grid-cols-2 gap-2.5 pt-1 items-end">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t.a4Tab.pageSize}
            </label>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic();
                  setPageSize('a4');
                }}
                className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  pageSize === 'a4'
                    ? 'theme-pill border-sky-400'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                A4 Sheet
              </button>
              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic();
                  setPageSize('4x6');
                }}
                className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  pageSize === '4x6'
                    ? 'theme-pill border-sky-400'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                4x6 Lab
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between bg-black/50 border border-white/15 rounded-xl px-3 py-2 gap-2">
            <span className="text-xs text-slate-300 whitespace-nowrap shrink-0">{t.a4Tab.cutGuides}</span>
            <SlidingToggle
              checked={showCutGuides}
              onChange={(val) => {
                onTriggerHaptic();
                setShowCutGuides(val);
              }}
              ariaLabel={t.a4Tab.cutGuides}
            />
          </div>
        </div>

        {/* Grid Gap Spacing */}
        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>{t.a4Tab.gapSpacing}</span>
            <span className="font-mono text-sky-300">{gapSpacing} px</span>
          </div>
          <input
            type="range"
            min={4}
            max={48}
            step={2}
            value={gapSpacing}
            onChange={(e) => setGapSpacing(Number(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />
        </div>
      </section>

      {/* Glossy 3D Export Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            onTriggerHaptic();
            onDownloadPdf();
          }}
          className="shiny-3d-btn flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white font-bold py-3 px-3 rounded-xl text-xs border border-white/25 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.a4Tab.downloadPdf}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onTriggerHaptic();
            onDownloadJpg();
          }}
          className="shiny-3d-btn flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold py-3 px-3 rounded-xl text-xs border border-white/25 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.a4Tab.downloadSheet}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          onTriggerHaptic();
          onPrintSheet();
        }}
        className="shiny-3d-btn w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs border border-white/20 cursor-pointer"
      >
        <Printer className="w-4 h-4 shrink-0" />
        <span>{t.a4Tab.printSheet}</span>
      </button>
    </div>
  );
};
