import React from 'react';
import { Download, FileText } from 'lucide-react';
import { StudioIcon3D } from './StudioIcon3D';
import { calculatePixelsForCm } from '../utils/photoMath';
import type { TranslationBundle } from '../i18n/translations';

interface ToolsTabProps {
  t: TranslationBundle;
  sigSrc: string | null;
  setSigSrc: (url: string | null) => void;
  cleanedSigUrl: string | null;
  sigThreshold: number;
  setSigThreshold: (v: number) => void;
  sigContrast: number;
  setSigContrast: (v: number) => void;
  sigTargetKb: number;
  setSigTargetKb: (v: number) => void;
  sigOutputKb: string;
  sigCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  calcW: number;
  setCalcW: (v: number) => void;
  calcH: number;
  setCalcH: (v: number) => void;
  calcDpi: number;
  setCalcDpi: (v: number) => void;
  onDownload: (url: string, filename: string) => void;
  onTriggerHaptic: () => void;
}

export const ToolsTab: React.FC<ToolsTabProps> = ({
  t,
  sigSrc,
  setSigSrc,
  cleanedSigUrl,
  sigThreshold,
  setSigThreshold,
  sigContrast,
  setSigContrast,
  sigTargetKb,
  setSigTargetKb,
  sigOutputKb,
  sigCanvasRef,
  calcW,
  setCalcW,
  calcH,
  setCalcH,
  calcDpi,
  setCalcDpi,
  onDownload,
  onTriggerHaptic,
}) => {
  const { widthPx, heightPx } = calculatePixelsForCm(calcW, calcH, calcDpi);

  return (
    <div className="space-y-3.5">
      {/* 1. Batch Signature & Document Cleaner */}
      <section className="smoked-glass-card rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <StudioIcon3D iconKey="ctrl_sig" alt="Signature Cleaner" sizeClass="w-9 h-9" />
            <span className="text-xs font-bold uppercase tracking-wider theme-gradient-text truncate">
              {t.toolsTab.sigTitle}
            </span>
          </div>
          <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-500/30 shrink-0">
            100% Crisp
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{t.toolsTab.sigDesc}</p>

        <div className="relative w-full h-36 bg-[#060913] rounded-xl border border-white/15 overflow-hidden flex items-center justify-center">
          {cleanedSigUrl ? (
            <img
              src={cleanedSigUrl}
              alt="Cleaned Signature"
              className="max-h-full max-w-full object-contain rounded bg-white p-2 shadow-xl"
            />
          ) : (
            <div className="text-center p-4 text-slate-400">
              <FileText className="w-7 h-7 mx-auto mb-1 opacity-55" />
              <p className="text-xs">Upload signature or document scan</p>
            </div>
          )}
        </div>

        <label
          onClick={onTriggerHaptic}
          className="shiny-3d-btn flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white font-bold py-2.5 px-4 rounded-xl cursor-pointer text-xs border border-white/20"
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>{t.toolsTab.uploadSig}</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) => setSigSrc(ev.target?.result as string);
              reader.readAsDataURL(file);
            }}
            className="hidden"
          />
        </label>

        {sigSrc && (
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>{t.toolsTab.threshold}</span>
                <span className="font-mono text-sky-300">{sigThreshold}</span>
              </div>
              <input
                type="range"
                min={80}
                max={220}
                value={sigThreshold}
                onChange={(e) => setSigThreshold(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>{t.toolsTab.contrast}</span>
                <span className="font-mono text-sky-300">{sigContrast}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={200}
                value={sigContrast}
                onChange={(e) => setSigContrast(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            {/* Exact Target KB Box */}
            <div className="bg-black/45 border border-white/12 rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sig-target-kb" className="text-[11px] font-bold text-slate-200">
                  Exact Target KB
                </label>
                <span
                  data-testid="sig-output-kb"
                  className="text-[11px] font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 rounded-lg"
                >
                  {sigOutputKb} / {sigTargetKb} KB
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="sig-target-kb"
                  type="number"
                  min={5}
                  max={100}
                  step={1}
                  value={sigTargetKb}
                  onChange={(e) => setSigTargetKb(Math.max(5, Math.min(100, Number(e.target.value) || 15)))}
                  className="w-20 bg-black/70 border border-white/20 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-white outline-none focus:border-amber-400"
                />
                <div className="grid grid-cols-4 gap-1 flex-1">
                  {[10, 15, 20, 50].map((kb) => (
                    <button
                      key={kb}
                      type="button"
                      onClick={() => {
                        onTriggerHaptic();
                        setSigTargetKb(kb);
                      }}
                      className={`py-1.5 rounded-lg border text-[10px] font-mono font-bold cursor-pointer transition-all ${
                        sigTargetKb === kb
                          ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {kb}K
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onTriggerHaptic();
                if (cleanedSigUrl) onDownload(cleanedSigUrl, `cleaned-signature-${sigTargetKb}kb.jpg`);
              }}
              className="shiny-3d-btn w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold py-2.5 rounded-xl text-xs border border-white/25 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{t.toolsTab.downloadSig}</span>
            </button>
          </div>
        )}
      </section>

      <canvas ref={sigCanvasRef} className="hidden" />

      {/* 2. Quick KB & DPI Calculator */}
      <section className="smoked-glass-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center gap-2">
          <StudioIcon3D iconKey="ctrl_calc" alt="DPI Calculator" sizeClass="w-9 h-9" />
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
              {t.toolsTab.calcTitle}
            </h2>
            <p className="text-[11px] text-slate-300">{t.toolsTab.calcDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">{t.toolsTab.widthCm}</label>
            <input
              type="number"
              step="0.1"
              min={0.5}
              value={calcW}
              onChange={(e) => setCalcW(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-sky-400 font-mono"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">{t.toolsTab.heightCm}</label>
            <input
              type="number"
              step="0.1"
              min={0.5}
              value={calcH}
              onChange={(e) => setCalcH(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-sky-400 font-mono"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">{t.toolsTab.dpiSelect}</label>
            <select
              value={calcDpi}
              onChange={(e) => setCalcDpi(Number(e.target.value))}
              className="w-full bg-black/70 border border-white/15 rounded-xl px-2 py-2 text-xs text-white outline-none focus:border-sky-400 font-mono"
            >
              <option value={150}>150 DPI</option>
              <option value={200}>200 DPI</option>
              <option value={300}>300 DPI</option>
              <option value={600}>600 DPI</option>
            </select>
          </div>
        </div>

        <div className="bg-black/50 border border-white/15 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-slate-300">{t.toolsTab.calculatedPixels}</span>
          <span className="font-mono font-bold text-sky-300 text-sm">
            {widthPx} x {heightPx} px
          </span>
        </div>
      </section>

      {/* 3. Completely Blank Sandboxed 300x250 Ad Slot */}
      <section className="smoked-glass-card rounded-2xl p-3.5 flex flex-col items-center justify-center space-y-2">
        <div
          style={{
            width: '300px',
            height: '250px',
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '10px',
            overflow: 'hidden',
          }}
        >
          <iframe
            srcDoc="<!DOCTYPE html><html><head><style>html,body{margin:0;padding:0;background:transparent;}</style></head><body></body></html>"
            width="300"
            height="250"
            style={{ border: 'none', background: 'transparent' }}
            title="Sponsored Content"
            sandbox="allow-scripts"
          />
        </div>
        <span className="text-[11px] font-semibold text-slate-400 tracking-wider">
          Sponsored • RR Tech Labs
        </span>
      </section>
    </div>
  );
};
