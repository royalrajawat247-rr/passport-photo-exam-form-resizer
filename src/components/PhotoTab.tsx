import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FlipHorizontal2,
  Grid,
  Lock,
  Move,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import { StudioIcon3D } from './StudioIcon3D';
import { SlidingToggle } from './SlidingToggle';
import {
  EXAM_PRESETS,
  calculateTargetOutputDimensions,
  convertUnitToMm,
  evaluateExamCompliance,
  type BgReplaceMode,
  type BgTintMode,
  type ExamPreset,
} from '../utils/photoMath';
import type { StudioIconKey } from '../utils/studioIcons3d';
import type { TranslationBundle } from '../i18n/translations';

const PRESET_ICON_MAP: Record<string, StudioIconKey> = {
  passport: 'preset_passport',
  ssc_photo: 'preset_ssc',
  uppolice: 'preset_uppolice',
  signature: 'preset_signature',
  thumb: 'preset_thumb',
  pancard: 'preset_pancard',
  custom: 'preset_custom',
};

interface PhotoTabProps {
  t: TranslationBundle;
  hasUserPhoto: boolean;
  originalDataUrl: string | null;
  outputDataUrl: string | null;
  outputKb: string;
  outputKbNum: number | null;
  outputDimensions: string;
  faceDetected: boolean;
  selectedPreset: ExamPreset;
  onSelectPreset: (preset: ExamPreset) => void;
  customW: number;
  setCustomW: (v: number) => void;
  customH: number;
  setCustomH: (v: number) => void;
  customUnit: 'mm' | 'cm' | 'px';
  setCustomUnit: (u: 'mm' | 'cm' | 'px') => void;
  targetKb: number;
  setTargetKb: (v: number) => void;
  bgReplaceColor: BgReplaceMode;
  setBgReplaceColor: (v: BgReplaceMode) => void;
  bgTolerance: number;
  setBgTolerance: (v: number) => void;
  bgFeather: number;
  setBgFeather: (v: number) => void;
  bgTint: BgTintMode;
  setBgTint: (v: BgTintMode) => void;
  hasNameStrip: boolean;
  setHasNameStrip: (v: boolean) => void;
  candidateName: string;
  setCandidateName: (v: string) => void;
  photoDate: string;
  setPhotoDate: (v: string) => void;
  fontSize: number;
  setFontSize: (v: number) => void;
  brightness: number;
  setBrightness: (v: number) => void;
  contrast: number;
  setContrast: (v: number) => void;
  cropZoom: number;
  setCropZoom: (v: number) => void;
  cropPanX: number;
  setCropPanX: React.Dispatch<React.SetStateAction<number>>;
  cropPanY: number;
  setCropPanY: React.Dispatch<React.SetStateAction<number>>;
  cropRotateDeg: number;
  setCropRotateDeg: React.Dispatch<React.SetStateAction<number>>;
  cropTiltDeg: number;
  setCropTiltDeg: (v: number) => void;
  cropFlipX: boolean;
  setCropFlipX: React.Dispatch<React.SetStateAction<boolean>>;
  onResetCrop: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onDownload: (url: string, filename: string) => void;
  onTriggerHaptic: () => void;
}

export const PhotoTab: React.FC<PhotoTabProps> = ({
  t,
  hasUserPhoto,
  originalDataUrl,
  outputDataUrl,
  outputKb,
  outputKbNum,
  outputDimensions,
  faceDetected,
  selectedPreset,
  onSelectPreset,
  customW,
  setCustomW,
  customH,
  setCustomH,
  customUnit,
  setCustomUnit,
  targetKb,
  setTargetKb,
  bgReplaceColor,
  setBgReplaceColor,
  bgTolerance,
  setBgTolerance,
  bgFeather,
  setBgFeather,
  bgTint,
  setBgTint,
  hasNameStrip,
  setHasNameStrip,
  candidateName,
  setCandidateName,
  photoDate,
  setPhotoDate,
  fontSize,
  setFontSize,
  brightness,
  setBrightness,
  contrast,
  setContrast,
  cropZoom,
  setCropZoom,
  setCropPanX,
  setCropPanY,
  cropRotateDeg,
  setCropRotateDeg,
  cropTiltDeg,
  setCropTiltDeg,
  cropFlipX,
  setCropFlipX,
  onResetCrop,
  onFileUpload,
  onRemovePhoto,
  onDownload,
  onTriggerHaptic,
}) => {
  const [showFacialGrid, setShowFacialGrid] = useState(true);
  const [adjustPhotoUnlocked, setAdjustPhotoUnlocked] = useState(false);
  const [isComparingOriginal, setIsComparingOriginal] = useState(false);
  const [photoAnimKey, setPhotoAnimKey] = useState(0);
  const prevHasPhotoRef = useRef(hasUserPhoto);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boothUploadInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    if (hasUserPhoto && !prevHasPhotoRef.current) {
      setPhotoAnimKey((k) => k + 1);
      setAdjustPhotoUnlocked(false);
    }
    if (!hasUserPhoto) {
      setAdjustPhotoUnlocked(false);
      setIsComparingOriginal(false);
    }
    prevHasPhotoRef.current = hasUserPhoto;
  }, [hasUserPhoto]);

  const handleLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setPhotoAnimKey((k) => k + 1);
      setAdjustPhotoUnlocked(false);
    }
    onFileUpload(e);
  };

  const handleClearPhoto = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onTriggerHaptic();
    setAdjustPhotoUnlocked(false);
    setIsComparingOriginal(false);
    if (boothUploadInputRef.current) boothUploadInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    onRemovePhoto();
  };

  const activeWidthMm =
    selectedPreset.id === 'custom'
      ? convertUnitToMm(customW, customUnit, 300)
      : selectedPreset.widthMm;
  const activeHeightMm =
    selectedPreset.id === 'custom'
      ? convertUnitToMm(customH, customUnit, 300)
      : selectedPreset.heightMm;
  const previewDims = calculateTargetOutputDimensions(
    activeWidthMm,
    activeHeightMm,
    300,
    hasNameStrip,
    64
  );
  const activeAspect = Math.max(
    0.35,
    Math.min(3.5, previewDims.widthPx / Math.max(1, previewDims.totalHeightPx))
  );
  const photoAreaRatio = hasNameStrip
    ? previewDims.photoHeightPx / Math.max(1, previewDims.totalHeightPx)
    : 1;
  const compliance = evaluateExamCompliance({
    preset: selectedPreset,
    hasUserPhoto,
    outputKbNum,
    targetKb,
    widthPx: previewDims.widthPx,
    heightPx: previewDims.totalHeightPx,
    faceDetected,
    hasNameStrip,
  });

  // Draw biometric passport studio booth preview + optional facial grid directly on <canvas>
  // (Display-only: never modifies App.tsx offscreen export canvas)
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 420;
    const h = Math.round(w / activeAspect);
    canvas.width = w;
    canvas.height = h;
    const photoAreaBottom = hasNameStrip ? Math.round(h * photoAreaRatio) : h;

    const drawGuidesOnCanvas = (bottomY: number, isEmptyBooth: boolean) => {
      const pad = 12;
      const bLen = 15;
      const bracketBottom = Math.max(pad + bLen + 8, bottomY - pad);
      ctx.save();

      // Ultra-thin inner hairline frame
      ctx.strokeStyle = isEmptyBooth ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 0.75;
      ctx.strokeRect(pad + 0.5, pad + 0.5, w - pad * 2 - 1, bracketBottom - pad - 1);

      // Subtle millimeter ruler ticks (empty booth or when grid is active)
      if (isEmptyBooth) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        const topTickCount = 12;
        for (let i = 1; i < topTickCount; i++) {
          const tx = pad + ((w - pad * 2) * i) / topTickCount;
          const len = i % 3 === 0 ? 5.5 : 3;
          ctx.moveTo(tx, pad);
          ctx.lineTo(tx, pad + len);
        }
        const sideTickCount = 12;
        for (let i = 1; i < sideTickCount; i++) {
          const ty = pad + ((bracketBottom - pad) * i) / sideTickCount;
          const len = i % 3 === 0 ? 5.5 : 3;
          ctx.moveTo(pad, ty);
          ctx.lineTo(pad + len, ty);
          ctx.moveTo(w - pad, ty);
          ctx.lineTo(w - pad - len, ty);
        }
        ctx.stroke();
      }

      // 4 ultra-thin subtle corner viewfinder brackets
      ctx.strokeStyle = isEmptyBooth ? 'rgba(125, 211, 252, 0.68)' : 'rgba(2, 132, 199, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(pad, pad + bLen); ctx.lineTo(pad, pad); ctx.lineTo(pad + bLen, pad);
      ctx.moveTo(w - pad - bLen, pad); ctx.lineTo(w - pad, pad); ctx.lineTo(w - pad, pad + bLen);
      ctx.moveTo(pad, bracketBottom - bLen); ctx.lineTo(pad, bracketBottom); ctx.lineTo(pad + bLen, bracketBottom);
      ctx.moveTo(w - pad - bLen, bracketBottom); ctx.lineTo(w - pad, bracketBottom); ctx.lineTo(w - pad, bracketBottom - bLen);
      ctx.stroke();

      // Optional Facial Grid Overlay (subtle Rule of Thirds + Center Symmetry Axis)
      if (showFacialGrid) {
        ctx.strokeStyle = isEmptyBooth ? 'rgba(226, 232, 240, 0.10)' : 'rgba(255, 255, 255, 0.20)';
        ctx.lineWidth = 0.65;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(w / 3, pad); ctx.lineTo(w / 3, bracketBottom);
        ctx.moveTo((w * 2) / 3, pad); ctx.lineTo((w * 2) / 3, bracketBottom);
        ctx.moveTo(pad, bottomY / 3); ctx.lineTo(w - pad, bottomY / 3);
        ctx.moveTo(pad, (bottomY * 2) / 3); ctx.lineTo(w - pad, (bottomY * 2) / 3);
        ctx.stroke();

        // Delicate gold center vertical symmetry axis
        ctx.strokeStyle = isEmptyBooth ? 'rgba(251, 191, 36, 0.36)' : 'rgba(251, 191, 36, 0.48)';
        ctx.lineWidth = 0.75;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(w / 2, pad);
        ctx.lineTo(w / 2, bracketBottom);
        ctx.stroke();
      }

      // Automated ideal EYE LEVEL (34%) & CHIN LINE (72%) ultra-thin alignment guides
      const eyeY = Math.round(bottomY * 0.34);
      const chinY = Math.round(bottomY * 0.72);

      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = isEmptyBooth ? 'rgba(56, 189, 248, 0.62)' : 'rgba(14, 165, 233, 0.62)';
      ctx.beginPath();
      ctx.moveTo(pad, eyeY);
      ctx.lineTo(w - pad, eyeY);
      ctx.stroke();

      ctx.strokeStyle = isEmptyBooth ? 'rgba(52, 211, 153, 0.62)' : 'rgba(16, 185, 129, 0.62)';
      ctx.beginPath();
      ctx.moveTo(pad, chinY);
      ctx.lineTo(w - pad, chinY);
      ctx.stroke();

      // Tiny ideal eye/chin anchor ticks along center axis
      if (showFacialGrid) {
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
        ctx.beginPath();
        ctx.arc(w / 2, eyeY, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(110, 231, 183, 0.85)';
        ctx.beginPath();
        ctx.arc(w / 2, chinY, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ultra-compact subtle pill tags pushed cleanly to the right rail (never crowding face)
      ctx.setLineDash([]);
      ctx.font = '700 12px ui-monospace, SFMono-Regular, monospace';
      ctx.textBaseline = 'middle';

      const drawBadge = (label: string, y: number, color: string, dotColor: string) => {
        const textW = ctx.measureText(label).width;
        const badgeW = textW + 20;
        const bx = w - badgeW - pad - 2;
        const by = y - 10;
        ctx.fillStyle = 'rgba(5, 8, 16, 0.76)';
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.88;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.roundRect(bx, by, badgeW, 20, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(bx + 7.5, y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = color;
        ctx.fillText(label, bx + 13.5, y + 0.5);
        ctx.globalAlpha = 1;
      };

      drawBadge('EYE LEVEL', eyeY, '#7dd3fc', '#38bdf8');
      drawBadge('CHIN LINE', chinY, '#6ee7b7', '#34d399');

      // Subtle shoulder-width auto-centering guideline box for manual cropping
      if (showFacialGrid) {
        const shW = w * 0.68;
        const shX = (w - shW) / 2;
        const shTop = Math.round(bottomY * 0.745);
        const shH = Math.max(24, Math.round(bottomY * 0.945) - shTop);
        ctx.save();
        ctx.strokeStyle = isEmptyBooth ? 'rgba(251, 191, 36, 0.28)' : 'rgba(245, 158, 11, 0.42)';
        ctx.lineWidth = 0.85;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.roundRect(shX, shTop, shW, shH, 14);
        ctx.stroke();

        // Tiny center alignment notch on top shoulder line
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(w / 2, shTop - 3);
        ctx.lineTo(w / 2, shTop + 3);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };

    const activeSrc = isComparingOriginal && originalDataUrl ? originalDataUrl : outputDataUrl;
    if (hasUserPhoto && activeSrc) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#060913';
        ctx.fillRect(0, 0, w, h);

        const scale = Math.min(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = (w - dw) / 2;
        const dy = (h - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);

        if (!isComparingOriginal) {
          const actualBottomY = hasNameStrip ? Math.round(dy + dh * photoAreaRatio) : h;
          drawGuidesOnCanvas(actualBottomY, false);
        }
      };
      img.src = activeSrc;
    } else {
      // Flagship Biometric Passport Studio Booth Backdrop (zero cartoon face)
      // 1. Matte charcoal studio cyclorama sweep
      const sweepGrad = ctx.createLinearGradient(0, 0, 0, photoAreaBottom);
      sweepGrad.addColorStop(0, '#0f1628');
      sweepGrad.addColorStop(0.55, '#090d19');
      sweepGrad.addColorStop(1, '#04060c');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Overhead studio softbox key light bloom
      const softboxGrad = ctx.createRadialGradient(
        w * 0.5,
        photoAreaBottom * 0.28,
        12,
        w * 0.5,
        photoAreaBottom * 0.34,
        w * 0.68
      );
      softboxGrad.addColorStop(0, 'rgba(148, 179, 224, 0.24)');
      softboxGrad.addColorStop(0.45, 'rgba(56, 102, 168, 0.09)');
      softboxGrad.addColorStop(1, 'rgba(4, 6, 12, 0)');
      ctx.fillStyle = softboxGrad;
      ctx.fillRect(0, 0, w, photoAreaBottom);

      // 3. Opposing faint studio rim light flares (left cyan-blue, right subtle emerald-teal)
      const leftRim = ctx.createRadialGradient(0, photoAreaBottom * 0.45, 4, 0, photoAreaBottom * 0.45, w * 0.45);
      leftRim.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      leftRim.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = leftRim;
      ctx.fillRect(0, 0, w, photoAreaBottom);

      const rightRim = ctx.createRadialGradient(w, photoAreaBottom * 0.58, 4, w, photoAreaBottom * 0.58, w * 0.45);
      rightRim.addColorStop(0, 'rgba(52, 211, 153, 0.11)');
      rightRim.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = rightRim;
      ctx.fillRect(0, 0, w, photoAreaBottom);

      // 4. Delicate floor vignette at lower studio bay
      const vignette = ctx.createRadialGradient(
        w * 0.5,
        photoAreaBottom * 0.46,
        w * 0.18,
        w * 0.5,
        photoAreaBottom * 0.48,
        Math.max(w, photoAreaBottom) * 0.68
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.58)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, photoAreaBottom);

      // 5. Calibrated Biometric Head-Oval Guide Ring (technical reticle only, zero cartoon face)
      const ovalCx = w * 0.5;
      const ovalCy = photoAreaBottom * 0.47;
      const ovalRx = w * 0.21;
      const ovalRy = photoAreaBottom * 0.245;

      ctx.save();
      // Faint outer halo ring
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(ovalCx, ovalCy, ovalRx + 14, ovalRy + 14, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Primary dashed biometric oval
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.ellipse(ovalCx, ovalCy, ovalRx, ovalRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Solid calibrated anchor ticks at crown top, chin apex, and horizontal cheeks
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ovalCx - 7, ovalCy - ovalRy); ctx.lineTo(ovalCx + 7, ovalCy - ovalRy);
      ctx.moveTo(ovalCx - 7, ovalCy + ovalRy); ctx.lineTo(ovalCx + 7, ovalCy + ovalRy);
      ctx.moveTo(ovalCx - ovalRx - 4, ovalCy); ctx.lineTo(ovalCx - ovalRx + 4, ovalCy);
      ctx.moveTo(ovalCx + ovalRx - 4, ovalCy); ctx.lineTo(ovalCx + ovalRx + 4, ovalCy);
      ctx.stroke();

      // Subtle technical shoulder alignment bracket (minimal arc cue only, no figure)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.arc(ovalCx, photoAreaBottom * 1.15, w * 0.42, Math.PI * 1.24, Math.PI * 1.76);
      ctx.stroke();
      ctx.restore();

      const stripReserve = h - photoAreaBottom;
      drawGuidesOnCanvas(photoAreaBottom, true);

      // 6. Realistic Matte Photo-Paper Caption Strip (preview only)
      if (hasNameStrip && stripReserve > 8) {
        const paperGrad = ctx.createLinearGradient(0, photoAreaBottom, 0, h);
        paperGrad.addColorStop(0, '#fbfcfe');
        paperGrad.addColorStop(0.55, '#eef2f7');
        paperGrad.addColorStop(1, '#dfe5ef');
        ctx.fillStyle = paperGrad;
        ctx.fillRect(0, photoAreaBottom, w, stripReserve);

        // Soft crease drop shadow from photo bay onto paper strip
        const creaseShadow = ctx.createLinearGradient(0, photoAreaBottom, 0, photoAreaBottom + 9);
        creaseShadow.addColorStop(0, 'rgba(2, 6, 23, 0.22)');
        creaseShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
        ctx.fillStyle = creaseShadow;
        ctx.fillRect(0, photoAreaBottom, w, 9);

        // Crisp paper cut hairline divider
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, photoAreaBottom + 0.5);
        ctx.lineTo(w, photoAreaBottom + 0.5);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 13.5px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          (candidateName || 'YOUR FULL NAME').toUpperCase(),
          w / 2,
          photoAreaBottom + stripReserve * 0.36
        );
        ctx.fillStyle = '#475569';
        ctx.font = '700 10.5px ui-monospace, SFMono-Regular, monospace';
        ctx.fillText(
          `DOP: ${photoDate || '18.12.2026'}`,
          w / 2,
          photoAreaBottom + stripReserve * 0.72
        );
      }
    }
  }, [hasUserPhoto, outputDataUrl, originalDataUrl, isComparingOriginal, activeAspect, photoAreaRatio, showFacialGrid, hasNameStrip, candidateName, photoDate]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasUserPhoto || !adjustPhotoUnlocked) return;
    dragStateRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasUserPhoto || !adjustPhotoUnlocked || !dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    const dy = e.clientY - dragStateRef.current.lastY;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastY = e.clientY;
    setCropPanX((prev) => Math.max(-0.85, Math.min(0.85, prev + dx * 0.004)));
    setCropPanY((prev) => Math.max(-0.85, Math.min(0.85, prev + dy * 0.004)));
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  return (
    <div className="space-y-3.5">
      {/* 1. Compact Biometric Passport Studio Booth & Photo Crop Preview */}
      <section className="smoked-glass-card rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <StudioIcon3D iconKey="ctrl_crop" alt="Studio Crop" sizeClass="w-7 h-7" />
            <span className="text-[11px] font-bold uppercase tracking-wider theme-gradient-text truncate">
              {t.photoTab.uploadTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onTriggerHaptic();
              setShowFacialGrid((prev) => !prev);
            }}
            aria-pressed={showFacialGrid}
            className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              showFacialGrid
                ? 'theme-pill'
                : 'bg-white/5 border-white/15 text-slate-400 hover:text-white'
            }`}
          >
            <Grid className="w-3 h-3 shrink-0" />
            <span>{t.photoTab.facialGrid}</span>
          </button>
        </div>

        {/* Sleek Compact Centered Passport Frame (max-w-[240px] max-h-[300px]) */}
        <div
          key={photoAnimKey}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            aspectRatio: String(activeAspect),
            touchAction: hasUserPhoto && adjustPhotoUnlocked ? 'none' : 'pan-y',
            borderColor:
              hasUserPhoto && adjustPhotoUnlocked
                ? 'rgba(56, 189, 248, 0.78)'
                : 'color-mix(in srgb, var(--accent-1) 36%, rgba(255, 255, 255, 0.22))',
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 12px 28px rgba(0, 0, 0, 0.8), 0 0 18px color-mix(in srgb, var(--accent-1) 14%, transparent)',
            transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease, border-color 0.25s ease',
          }}
          className={`relative w-full max-w-[240px] max-h-[300px] mx-auto rounded-2xl border overflow-hidden bg-[#04060c] ${
            hasUserPhoto
              ? `${adjustPhotoUnlocked ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'} animate-photo-load-in`
              : ''
          }`}
        >
          <canvas
            ref={previewCanvasRef}
            data-testid="photo-preview-canvas"
            aria-label={hasUserPhoto ? 'Photo crop preview canvas' : 'Biometric studio booth viewfinder canvas'}
            className="w-full h-full object-contain block"
          />

          {/* Subtle Top-Center Frosted Dimension & KB Badge */}
          {!isComparingOriginal && (
            <div
              className={`absolute top-2 inset-x-0 flex justify-center pointer-events-none z-10 ${
                hasUserPhoto ? 'px-8' : 'px-4'
              }`}
            >
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/48 backdrop-blur-sm border border-white/15 text-[8.5px] font-mono font-medium text-slate-200 whitespace-nowrap">
                <span
                  className="w-1 h-1 rounded-full shrink-0"
                  style={{ background: 'var(--accent-1)' }}
                />
                {outputDimensions} • {outputKb}
              </span>
            </div>
          )}

          {/* Top-Right Remove Photo (×) Button */}
          {hasUserPhoto && (
            <button
              type="button"
              onClick={handleClearPhoto}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Remove Photo"
              title="Remove Photo"
              className="absolute top-1.5 right-1.5 z-20 w-6 h-6 rounded-full bg-black/72 hover:bg-rose-600/90 border border-white/25 text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {isComparingOriginal && hasUserPhoto && (
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500/90 text-black text-[9px] font-black tracking-wider uppercase shadow-lg pointer-events-none z-10">
              ORIGINAL
            </div>
          )}

          {!hasUserPhoto && (
            <div
              className="absolute inset-x-0 flex justify-center pointer-events-auto z-10"
              style={{
                bottom: hasNameStrip
                  ? `calc(${((1 - photoAreaRatio) * 100).toFixed(2)}% + 10px)`
                  : '14px',
              }}
            >
              <label
                onClick={onTriggerHaptic}
                className="shiny-3d-btn cursor-pointer inline-flex items-center gap-1.5 bg-gradient-to-r from-sky-500/95 via-blue-600/95 to-indigo-600/95 backdrop-blur-md text-white font-bold py-1.5 px-3 rounded-full text-[11px] border border-white/30 shadow-[0_6px_20px_rgba(14,165,233,0.4)]"
              >
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-white/80 opacity-75 animate-ping" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white ring-1 ring-sky-200/60" />
                </span>
                <span>{t.photoTab.tapToUpload}</span>
                <input
                  ref={boothUploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLocalFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Scroll-Safe "Adjust Photo" Lock Pill (OFF by default so vertical scrolling stays smooth) */}
        {hasUserPhoto && (
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                onTriggerHaptic();
                setAdjustPhotoUnlocked((prev) => !prev);
              }}
              aria-pressed={adjustPhotoUnlocked}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold transition-all cursor-pointer ${
                adjustPhotoUnlocked
                  ? 'bg-sky-500/20 border-sky-400/70 text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.28)]'
                  : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {adjustPhotoUnlocked ? (
                <Move className="w-3 h-3 shrink-0" />
              ) : (
                <Lock className="w-3 h-3 shrink-0" />
              )}
              <span>{adjustPhotoUnlocked ? 'Adjust Photo: ON (Drag)' : 'Adjust Photo'}</span>
            </button>
          </div>
        )}

        {/* Live Portal Pass / Fail Checklist Badge */}
        <div
          data-testid="portal-compliance-strip"
          className={`rounded-xl border px-2.5 py-2 space-y-1.5 ${
            compliance.ready
              ? 'bg-emerald-500/10 border-emerald-400/40'
              : 'bg-black/45 border-white/12'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {compliance.ready ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              )}
              <span className={`text-[10px] font-bold uppercase tracking-wider ${compliance.ready ? 'text-emerald-300' : 'text-amber-200'}`}>
                {compliance.ready ? 'Portal Ready' : `Portal Check · ${compliance.passedCount}/${compliance.totalCount}`}
              </span>
            </div>
            {hasUserPhoto && originalDataUrl && (
              <button
                type="button"
                aria-label="Hold to compare original photo"
                aria-pressed={isComparingOriginal}
                onPointerDown={() => setIsComparingOriginal(true)}
                onPointerUp={() => setIsComparingOriginal(false)}
                onPointerLeave={() => setIsComparingOriginal(false)}
                onPointerCancel={() => setIsComparingOriginal(false)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer select-none transition-all ${
                  isComparingOriginal
                    ? 'bg-amber-500 text-black border-amber-300'
                    : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Hold Compare</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {compliance.checks.map((chk) => (
              <div
                key={chk.id}
                className={`rounded-lg px-1.5 py-1 border text-center ${
                  chk.pass
                    ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
                    : 'bg-amber-500/10 border-amber-400/30 text-amber-200'
                }`}
              >
                <div className="text-[9px] font-bold uppercase opacity-80">{chk.label}</div>
                <div className="text-[9px] font-mono truncate">{chk.detail}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Upload Buttons (Glossy 3D Shiny) */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <label
            onClick={onTriggerHaptic}
            className="shiny-3d-btn flex items-center justify-center gap-1.5 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold py-2.5 px-2 rounded-xl cursor-pointer text-[11px] border border-white/20"
          >
            <StudioIcon3D iconKey="nav_photo" alt="Gallery" sizeClass="w-5 h-5" />
            <span>{t.photoTab.galleryBtn}</span>
            <input ref={galleryInputRef} type="file" accept="image/*" onChange={handleLocalFileUpload} className="hidden" />
          </label>
          <label
            onClick={onTriggerHaptic}
            className="shiny-3d-btn flex items-center justify-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white font-bold py-2.5 px-2 rounded-xl cursor-pointer text-[11px] border border-white/20"
          >
            <StudioIcon3D iconKey="preset_passport" alt="Camera" sizeClass="w-5 h-5" />
            <span>{t.photoTab.cameraBtn}</span>
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleLocalFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Interactive Zoom / Brightness / Contrast Controls */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              {t.photoTab.adjustments}
            </span>
            <button
              type="button"
              onClick={() => {
                onTriggerHaptic();
                onResetCrop();
              }}
              className="text-[10px] font-semibold text-sky-300 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              {t.photoTab.resetCrop}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <div>
              <div className="flex justify-between text-slate-400 mb-0.5">
                <span>{t.photoTab.zoom}</span>
                <span className="font-mono text-white">{cropZoom.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={2.4}
                step={0.05}
                value={cropZoom}
                onChange={(e) => setCropZoom(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-0.5">
                <span>{t.photoTab.brightness}</span>
                <span className="font-mono text-white">{brightness}%</span>
              </div>
              <input
                type="range"
                min={70}
                max={135}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-0.5">
                <span>{t.photoTab.contrast}</span>
                <span className="font-mono text-white">{contrast}%</span>
              </div>
              <input
                type="range"
                min={75}
                max={140}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Rotate, Straighten Tilt, and Mirror Flip */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic();
                  setCropRotateDeg((d) => (d + 270) % 360);
                }}
                className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 text-[10px] font-bold text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-sky-300" />
                <span>90° L</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic();
                  setCropRotateDeg((d) => (d + 90) % 360);
                }}
                className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 text-[10px] font-bold text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCw className="w-3 h-3 text-sky-300" />
                <span>90° R</span>
              </button>
              <button
                type="button"
                aria-pressed={cropFlipX}
                onClick={() => {
                  onTriggerHaptic();
                  setCropFlipX((f) => !f);
                }}
                className={`py-1.5 px-2 rounded-xl border text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  cropFlipX
                    ? 'theme-pill border-sky-400'
                    : 'bg-white/5 hover:bg-white/10 border-white/12 text-slate-200'
                }`}
              >
                <FlipHorizontal2 className="w-3 h-3" />
                <span>Mirror</span>
              </button>
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                <span>Straighten Tilt</span>
                <span className="font-mono text-white">{cropTiltDeg.toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={-15}
                max={15}
                step={0.5}
                value={cropTiltDeg}
                onChange={(e) => setCropTiltDeg(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Offline Background Color Replacement */}
      <section className="smoked-glass-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center gap-2">
          <StudioIcon3D iconKey="ctrl_glow" alt="Background Replacement" sizeClass="w-9 h-9" />
          <h2 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
            {t.photoTab.bgReplaceHeader}
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'none' as const, label: t.photoTab.bgOriginal, swatch: 'bg-slate-700' },
            { id: 'white' as const, label: t.photoTab.bgWhite, swatch: 'bg-white' },
            { id: 'royalblue' as const, label: t.photoTab.bgRoyalBlue, swatch: 'bg-blue-600' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTriggerHaptic();
                setBgReplaceColor(item.id);
              }}
              className={`shiny-3d-btn py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                bgReplaceColor === item.id
                  ? 'theme-pill border-sky-400 shadow-lg'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <span className={`w-3 h-3 rounded-full ${item.swatch} border border-black/40 shrink-0`} />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Tolerance & Soft Edge Feather sliders when replacing background */}
        {bgReplaceColor !== 'none' && (
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10 text-[10px]">
            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>Tolerance</span>
                <span className="font-mono text-amber-300">{bgTolerance}</span>
              </div>
              <input
                type="range"
                min={18}
                max={95}
                step={1}
                value={bgTolerance}
                onChange={(e) => setBgTolerance(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>Edge Feather</span>
                <span className="font-mono text-sky-300">{bgFeather} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={1}
                value={bgFeather}
                onChange={(e) => setBgFeather(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
          </div>
        )}
      </section>

      {/* 3. Exam & ID Presets */}
      <section className="smoked-glass-card rounded-2xl p-3.5 space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
          {t.photoTab.presetsHeader}
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {EXAM_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onTriggerHaptic();
                onSelectPreset(preset);
              }}
              className={`shiny-3d-btn p-2 rounded-xl border text-left flex items-center gap-2 cursor-pointer ${
                selectedPreset.id === preset.id
                  ? 'theme-pill border-sky-400'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <StudioIcon3D
                iconKey={PRESET_ICON_MAP[preset.id] || 'preset_passport'}
                alt={preset.name}
                sizeClass="w-10 h-10"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">{preset.name}</div>
                <div className="text-[10px] text-slate-400 truncate">
                  {preset.id === 'custom'
                    ? `${customW}x${customH} ${customUnit}`
                    : `${preset.widthMm / 10}x${preset.heightMm / 10} cm · ${preset.defaultKb}KB`}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Custom Dimension Inputs */}
        {selectedPreset.id === 'custom' && (
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">{t.photoTab.widthLabel}</label>
              <input
                type="number"
                min={1}
                step="0.1"
                value={customW}
                onChange={(e) => setCustomW(Math.max(1, Number(e.target.value)))}
                className="w-full bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">{t.photoTab.heightLabel}</label>
              <input
                type="number"
                min={1}
                step="0.1"
                value={customH}
                onChange={(e) => setCustomH(Math.max(1, Number(e.target.value)))}
                className="w-full bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">{t.photoTab.unitLabel}</label>
              <select
                value={customUnit}
                onChange={(e) => setCustomUnit(e.target.value as 'mm' | 'cm' | 'px')}
                className="w-full bg-black/70 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white outline-none focus:border-sky-400"
              >
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="px">px</option>
              </select>
            </div>
          </div>
        )}
      </section>

      {/* 4. Exact Target KB Compressor & Background Tint */}
      <section className="smoked-glass-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StudioIcon3D iconKey="hero_exact_kb" alt="KB Compressor" sizeClass="w-9 h-9" />
            <span className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
              {t.photoTab.targetKbHeader}
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-500/30">
            {targetKb} KB
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={200}
          step={5}
          value={targetKb}
          onChange={(e) => setTargetKb(Number(e.target.value))}
          className="w-full accent-sky-400 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
          <span>10 KB (Sig)</span>
          <span>50 KB (SSC/Bank)</span>
          <span>200 KB</span>
        </div>

        <div className="pt-2 border-t border-white/10">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-2">
            {t.photoTab.bgTintHeader}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'white' as const, label: 'White', bg: 'bg-white' },
              { id: 'lightblue' as const, label: 'Sky Blue', bg: 'bg-sky-200' },
              { id: 'offwhite' as const, label: 'Off-White', bg: 'bg-slate-100' },
              { id: 'lightgrey' as const, label: 'Grey', bg: 'bg-slate-300' },
            ].map((tint) => (
              <button
                key={tint.id}
                type="button"
                onClick={() => {
                  onTriggerHaptic();
                  setBgTint(tint.id);
                }}
                className={`py-1.5 px-1.5 rounded-lg border text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  bgTint === tint.id
                    ? 'theme-pill border-sky-400'
                    : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${tint.bg} border border-black/40 shrink-0`} />
                <span className="truncate">{tint.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Name & DOP Strip Editor (Sliding Pill Toggle) */}
      <section className="smoked-glass-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <StudioIcon3D iconKey="ctrl_sliders" alt="Name & Date Strip" sizeClass="w-9 h-9" />
            <span className="text-xs font-bold uppercase tracking-wider theme-gradient-text truncate">
              {t.photoTab.nameDateHeader}
            </span>
          </div>
          <SlidingToggle
            checked={hasNameStrip}
            onChange={(val) => {
              onTriggerHaptic();
              setHasNameStrip(val);
            }}
            ariaLabel={t.photoTab.nameDateHeader}
          />
        </div>

        {hasNameStrip && (
          <div className="space-y-2 pt-1">
            <input
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder={t.photoTab.namePlaceholder}
              className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-400 outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={photoDate}
                onChange={(e) => setPhotoDate(e.target.value)}
                placeholder={t.photoTab.datePlaceholder}
                className="bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-400 outline-none font-mono"
              />
              <div className="flex items-center gap-2 bg-black/50 border border-white/15 rounded-xl px-3 py-1">
                <span className="text-[10px] text-slate-400 shrink-0">{t.photoTab.fontSize}</span>
                <input
                  type="range"
                  min={10}
                  max={22}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 6. Glossy 3D Shiny Download Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            onTriggerHaptic();
            if (outputDataUrl) onDownload(outputDataUrl, 'passport-photo-exam.jpg');
          }}
          className="shiny-3d-btn flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold py-3 px-4 rounded-xl text-xs border border-white/25 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.photoTab.downloadJpg}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onTriggerHaptic();
            if (outputDataUrl) onDownload(outputDataUrl, 'passport-photo-exam.png');
          }}
          className="shiny-3d-btn flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold py-3 px-4 rounded-xl text-xs border border-white/25 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.photoTab.downloadPng}</span>
        </button>
      </div>
    </div>
  );
};
