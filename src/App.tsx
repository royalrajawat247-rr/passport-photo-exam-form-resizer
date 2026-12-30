import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Globe } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { translations, type Language } from './i18n/translations';
import {
  EXAM_PRESETS,
  calculateSheetLayout,
  calculateTargetOutputDimensions,
  cleanSignaturePixels,
  convertUnitToMm,
  estimateJpegBytesFromDataUrl,
  getBackgroundColorHex,
  replaceConnectedBackgroundPixels,
  type BgReplaceMode,
  type BgTintMode,
  type ExamPreset,
  type PageFormat,
} from './utils/photoMath';
import { detectAndAlignFace } from './utils/faceCenter';
import { StudioIcon3D } from './components/StudioIcon3D';
import { SplashScreen } from './components/SplashScreen';
import appEmblem from './assets/images/rr_passport_emblem_1798647024734.jpg';
import {
  BackgroundSceneCanvas,
  SCENE_THEMES,
  ThemeOrbButton,
} from './components/ThemeOrbAndBackdrop';
import { HubSheet } from './components/HubSheet';
import { PhotoTab } from './components/PhotoTab';
import { A4SheetTab } from './components/A4SheetTab';
import { ToolsTab } from './components/ToolsTab';
import { SettingsTab } from './components/SettingsTab';

type AppTab = 'photo' | 'a4Sheet' | 'tools' | 'settings';

function readStoredNumber(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readStoredBoolean(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('photo');
  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem('rr_passport_lang') === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });
  const t = translations[lang];

  // Theme scene & Neon Glow Intensity (default 160%)
  const [sceneIndex, setSceneIndex] = useState<number>(() =>
    Math.max(0, Math.floor(readStoredNumber('rr_passport_scene_idx', 0)))
  );
  const [neonGlowPct, setNeonGlowPct] = useState<number>(() =>
    readStoredNumber('rr_passport_glow_pct', 160)
  );
  const [isHubOpen, setIsHubOpen] = useState(false);

  // Settings & Defaults
  const [defaultQualityPref, setDefaultQualityPref] = useState<number>(() =>
    readStoredNumber('rr_passport_quality', 80)
  );
  const [defaultDopToggle, setDefaultDopToggle] = useState<boolean>(() =>
    readStoredBoolean('rr_passport_dop_v2', false)
  );
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(() =>
    readStoredBoolean('rr_passport_haptic', true)
  );

  // PWA Install Prompt
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showInstallToast, setShowInstallToast] = useState(false);

  // Photo processing state
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [originalDataUrl, setOriginalDataUrl] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [hasUserPhoto, setHasUserPhoto] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<ExamPreset>(EXAM_PRESETS[0]);
  const [customW, setCustomW] = useState(35);
  const [customH, setCustomH] = useState(45);
  const [customUnit, setCustomUnit] = useState<'mm' | 'cm' | 'px'>('mm');
  const [targetKb, setTargetKb] = useState<number>(EXAM_PRESETS[0].defaultKb);
  const [bgReplaceColor, setBgReplaceColor] = useState<BgReplaceMode>('none');
  const [bgTolerance, setBgTolerance] = useState<number>(48);
  const [bgFeather, setBgFeather] = useState<number>(1);
  const [bgTint, setBgTint] = useState<BgTintMode>('white');
  const [hasNameStrip, setHasNameStrip] = useState<boolean>(false);
  const [candidateName, setCandidateName] = useState('YOUR FULL NAME');
  const [photoDate, setPhotoDate] = useState('18.12.2026');
  const [fontSize, setFontSize] = useState(14);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropPanX, setCropPanX] = useState(0);
  const [cropPanY, setCropPanY] = useState(0);
  const [cropRotateDeg, setCropRotateDeg] = useState(0);
  const [cropTiltDeg, setCropTiltDeg] = useState(0);
  const [cropFlipX, setCropFlipX] = useState(false);

  const [outputDataUrl, setOutputDataUrl] = useState<string | null>(null);
  const [outputPngUrl, setOutputPngUrl] = useState<string | null>(null);
  const [outputKb, setOutputKb] = useState('Ready');
  const [outputKbNum, setOutputKbNum] = useState<number | null>(null);
  const [outputDimensions, setOutputDimensions] = useState('413 x 595 px');

  // A4 Sheet state
  const [copiesCount, setCopiesCount] = useState(8);
  const [pageSize, setPageSize] = useState<PageFormat>('a4');
  const [showCutGuides, setShowCutGuides] = useState(true);
  const [gapSpacing, setGapSpacing] = useState(16);
  const a4CanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tools Tab state
  const [sigSrc, setSigSrc] = useState<string | null>(null);
  const [sigThreshold, setSigThreshold] = useState(145);
  const [sigContrast, setSigContrast] = useState(130);
  const [sigTargetKb, setSigTargetKb] = useState(15);
  const [sigOutputKb, setSigOutputKb] = useState('—');
  const [cleanedSigUrl, setCleanedSigUrl] = useState<string | null>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [calcW, setCalcW] = useState(3.5);
  const [calcH, setCalcH] = useState(4.5);
  const [calcDpi, setCalcDpi] = useState(300);

  const activeTheme = SCENE_THEMES[sceneIndex % SCENE_THEMES.length];

  // Sync dynamic theme CSS variables & localStorage preferences
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent-1', activeTheme.accent1);
    root.style.setProperty('--accent-2', activeTheme.accent2);
    root.style.setProperty('--accent-3', activeTheme.accent3);
    root.style.setProperty('--neon-glow', String(Math.max(0, neonGlowPct / 200)));
    try {
      localStorage.setItem('rr_passport_scene_idx', String(sceneIndex));
      localStorage.setItem('rr_passport_glow_pct', String(neonGlowPct));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTheme, sceneIndex, neonGlowPct]);

  useEffect(() => {
    try {
      localStorage.setItem('rr_passport_lang', lang);
      localStorage.setItem('rr_passport_quality', String(defaultQualityPref));
      localStorage.setItem('rr_passport_dop_v2', String(defaultDopToggle));
      localStorage.setItem('rr_passport_haptic', String(hapticEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang, defaultQualityPref, defaultDopToggle, hapticEnabled]);

  useEffect(() => {
    setHasNameStrip(defaultDopToggle);
  }, [defaultDopToggle]);

  // Scrub any previously persisted uploaded photo keys from browser storage on load
  useEffect(() => {
    const clearPhotoKeys = (store: Storage | undefined) => {
      if (!store) return;
      try {
        const toRemove: string[] = [];
        for (let i = 0; i < store.length; i++) {
          const key = store.key(i);
          if (!key) continue;
          if (key === 'rr_passport_dop') {
            toRemove.push(key);
            continue;
          }
          if (/(photo|upload|preview|sourceimage|image_data)/i.test(key) && !key.startsWith('rr_passport_scene')) {
            toRemove.push(key);
          }
        }
        toRemove.forEach((k) => store.removeItem(k));
      } catch {
        // Ignore storage errors
      }
    };
    clearPhotoKeys(typeof localStorage !== 'undefined' ? localStorage : undefined);
    clearPhotoKeys(typeof sessionStorage !== 'undefined' ? sessionStorage : undefined);

    if (typeof indexedDB !== 'undefined' && typeof indexedDB.databases === 'function') {
      indexedDB
        .databases()
        .then((dbs) => {
          dbs.forEach((db) => {
            if (db.name && /(photo|passport|image|upload)/i.test(db.name)) {
              indexedDB.deleteDatabase(db.name);
            }
          });
        })
        .catch(() => undefined);
    }
  }, []);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const triggerHaptic = useCallback(() => {
    if (hapticEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(12);
    }
  }, [hapticEnabled]);

  const handleInstallClick = () => {
    if (installPrompt && typeof installPrompt.prompt === 'function') {
      installPrompt.prompt();
      installPrompt.userChoice?.then(() => setInstallPrompt(null)).catch(() => undefined);
    } else {
      setShowInstallToast(true);
      setTimeout(() => setShowInstallToast(false), 4500);
    }
  };

  const handleClearLocalData = () => {
    try {
      localStorage.removeItem('rr_passport_scene_idx');
      localStorage.removeItem('rr_passport_glow_pct');
      localStorage.removeItem('rr_passport_lang');
      localStorage.removeItem('rr_passport_quality');
      localStorage.removeItem('rr_passport_dop');
      localStorage.removeItem('rr_passport_dop_v2');
      localStorage.removeItem('rr_passport_haptic');
    } catch {
      // Ignore storage errors
    }
    setLang('en');
    setSceneIndex(0);
    setNeonGlowPct(160);
    setDefaultQualityPref(80);
    setDefaultDopToggle(false);
    setHasNameStrip(false);
    setHapticEnabled(true);
  };

  // Keep dimensions label synced even when no photo is uploaded yet
  useEffect(() => {
    const activeWidthMm =
      selectedPreset.id === 'custom'
        ? convertUnitToMm(customW, customUnit, 300)
        : selectedPreset.widthMm;
    const activeHeightMm =
      selectedPreset.id === 'custom'
        ? convertUnitToMm(customH, customUnit, 300)
        : selectedPreset.heightMm;

    const dims = calculateTargetOutputDimensions(
      activeWidthMm,
      activeHeightMm,
      300,
      hasNameStrip,
      64
    );
    setOutputDimensions(`${dims.widthPx} x ${dims.totalHeightPx} px`);
    if (!hasUserPhoto) {
      setOutputKb(`~${targetKb} KB`);
      setOutputKbNum(null);
      setOutputDataUrl(null);
      setOutputPngUrl(null);
      return;
    }

    if (!sourceImage) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    canvas.width = dims.widthPx;
    canvas.height = dims.totalHeightPx;

    const baseBg = getBackgroundColorHex(bgTint, bgReplaceColor);
    ctx.fillStyle = baseBg;
    ctx.fillRect(0, 0, dims.widthPx, dims.totalHeightPx);

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;

    const photoAreaH = dims.photoHeightPx;
    const totalAngleDeg = cropRotateDeg + cropTiltDeg;
    const isQuarterTurn = Math.abs(cropRotateDeg % 180) === 90;
    const effImgW = isQuarterTurn ? sourceImage.height : sourceImage.width;
    const effImgH = isQuarterTurn ? sourceImage.width : sourceImage.height;

    const scale = Math.max(dims.widthPx / effImgW, photoAreaH / effImgH) * cropZoom;
    const drawW = sourceImage.width * scale;
    const drawH = sourceImage.height * scale;
    const offsetX = cropPanX * (dims.widthPx / 3);
    const offsetY = cropPanY * (photoAreaH / 3);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, dims.widthPx, photoAreaH);
    ctx.clip();
    ctx.translate(dims.widthPx / 2 + offsetX, photoAreaH / 2 + offsetY);
    if (totalAngleDeg !== 0) {
      ctx.rotate((totalAngleDeg * Math.PI) / 180);
    }
    if (cropFlipX) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(sourceImage, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    ctx.filter = 'none';

    if (bgReplaceColor !== 'none') {
      const imgData = ctx.getImageData(0, 0, dims.widthPx, photoAreaH);
      const targetRgb: [number, number, number] =
        bgReplaceColor === 'white' ? [255, 255, 255] : [29, 78, 216];
      replaceConnectedBackgroundPixels(
        imgData.data,
        dims.widthPx,
        photoAreaH,
        targetRgb,
        bgTolerance,
        bgFeather
      );
      ctx.putImageData(imgData, 0, 0);
    }

    if (hasNameStrip) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, photoAreaH, dims.widthPx, dims.stripHeightPx);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, photoAreaH);
      ctx.lineTo(dims.widthPx, photoAreaH);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = `bold ${Math.round(fontSize * 1.9)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        (candidateName || 'YOUR FULL NAME').toUpperCase(),
        dims.widthPx / 2,
        photoAreaH + dims.stripHeightPx * 0.36
      );

      ctx.fillStyle = '#334155';
      ctx.font = `600 ${Math.round(fontSize * 1.45)}px monospace`;
      ctx.fillText(
        `DOP: ${photoDate || '18.12.2026'}`,
        dims.widthPx / 2,
        photoAreaH + dims.stripHeightPx * 0.74
      );
    }

    let low = 0.05;
    let high = 0.98;
    let bestDataUrl = canvas.toDataURL('image/jpeg', defaultQualityPref / 100);

    for (let i = 0; i < 6; i++) {
      const mid = (low + high) / 2;
      const candidateUrl = canvas.toDataURL('image/jpeg', mid);
      const kb = estimateJpegBytesFromDataUrl(candidateUrl) / 1024;
      if (kb <= targetKb) {
        bestDataUrl = candidateUrl;
        low = mid;
      } else {
        high = mid;
      }
    }

    const finalKb = Math.round((estimateJpegBytesFromDataUrl(bestDataUrl) / 1024) * 10) / 10;
    setOutputDataUrl(bestDataUrl);
    setOutputPngUrl(canvas.toDataURL('image/png'));
    setOutputKb(`${finalKb} KB`);
    setOutputKbNum(finalKb);
  }, [
    sourceImage,
    hasUserPhoto,
    selectedPreset,
    customW,
    customH,
    customUnit,
    targetKb,
    bgTint,
    bgReplaceColor,
    bgTolerance,
    bgFeather,
    hasNameStrip,
    candidateName,
    photoDate,
    fontSize,
    brightness,
    contrast,
    cropZoom,
    cropPanX,
    cropPanY,
    cropRotateDeg,
    cropTiltDeg,
    cropFlipX,
    defaultQualityPref,
  ]);

  // Render A4 / 4x6 Sheet (real photo when uploaded, clean empty frame guides when empty — ZERO cartoon face)
  useEffect(() => {
    if (activeTab !== 'a4Sheet') return;
    const canvas = a4CanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const activeWidthMm =
      selectedPreset.id === 'custom'
        ? convertUnitToMm(customW, customUnit, 300)
        : selectedPreset.widthMm;
    const activeHeightMm =
      selectedPreset.id === 'custom'
        ? convertUnitToMm(customH, customUnit, 300)
        : selectedPreset.heightMm;
    const dims = calculateTargetOutputDimensions(
      activeWidthMm,
      activeHeightMm,
      300,
      hasNameStrip,
      64
    );

    const drawLayout = (img?: HTMLImageElement) => {
      const layout = calculateSheetLayout(
        copiesCount,
        pageSize,
        img ? img.width : dims.widthPx,
        img ? img.height : dims.totalHeightPx,
        gapSpacing
      );
      canvas.width = layout.canvasWidth;
      canvas.height = layout.canvasHeight;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const box of layout.placements) {
        if (img) {
          ctx.drawImage(img, box.x, box.y, box.width, box.height);
        } else {
          ctx.fillStyle = '#f1f5f9';
          ctx.fillRect(box.x, box.y, box.width, box.height);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 3;
          ctx.strokeRect(box.x + 8, box.y + 8, box.width - 16, box.height - 16);
          ctx.fillStyle = '#64748b';
          ctx.font = `bold ${Math.max(20, Math.round(box.width * 0.1))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('PHOTO', box.x + box.width / 2, box.y + box.height / 2);
        }

        if (showCutGuides) {
          ctx.save();
          ctx.strokeStyle = '#94a3b8';
          ctx.setLineDash([8, 6]);
          ctx.lineWidth = 2;
          ctx.strokeRect(box.x - 1, box.y - 1, box.width + 2, box.height + 2);
          ctx.restore();
        }
      }
    };

    if (hasUserPhoto && outputDataUrl) {
      const img = new Image();
      img.onload = () => drawLayout(img);
      img.src = outputDataUrl;
    } else {
      drawLayout();
    }
  }, [
    activeTab,
    hasUserPhoto,
    outputDataUrl,
    copiesCount,
    pageSize,
    showCutGuides,
    gapSpacing,
    selectedPreset,
    customW,
    customH,
    customUnit,
    hasNameStrip,
  ]);

  // Process Signature / Document Cleaner on Tools Tab
  useEffect(() => {
    if (!sigSrc) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      cleanSignaturePixels(imgData.data, sigThreshold, sigContrast);
      ctx.putImageData(imgData, 0, 0);

      // 6-step binary-search JPEG compression to stay safely under sigTargetKb
      let low = 0.08;
      let high = 0.96;
      let bestUrl = canvas.toDataURL('image/jpeg', 0.5);
      for (let i = 0; i < 6; i++) {
        const mid = (low + high) / 2;
        const candidateUrl = canvas.toDataURL('image/jpeg', mid);
        const kb = estimateJpegBytesFromDataUrl(candidateUrl) / 1024;
        if (kb <= sigTargetKb) {
          bestUrl = candidateUrl;
          low = mid;
        } else {
          high = mid;
        }
      }
      const finalSigKb = Math.round((estimateJpegBytesFromDataUrl(bestUrl) / 1024) * 10) / 10;
      setSigOutputKb(`${finalSigKb} KB`);
      setCleanedSigUrl(bestUrl);
    };
    img.src = sigSrc;
  }, [sigSrc, sigThreshold, sigContrast, sigTargetKb]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        setHasUserPhoto(true);
        setOriginalDataUrl(result);
        setSourceImage(img);
        setCropZoom(1);
        setCropPanX(0);
        setCropPanY(0);
        setCropRotateDeg(0);
        setCropTiltDeg(0);
        setCropFlipX(false);
        setFaceDetected(false);
        detectAndAlignFace(img)
          .then((align) => {
            if (align.detected) {
              setFaceDetected(true);
              setCropZoom(align.zoom);
              setCropPanX(align.panX);
              setCropPanY(align.panY);
            }
          })
          .catch(() => undefined);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = useCallback(() => {
    setHasUserPhoto(false);
    setOriginalDataUrl(null);
    setSourceImage(null);
    setOutputDataUrl(null);
    setOutputPngUrl(null);
    setOutputKbNum(null);
    setOutputKb(`~${targetKb} KB`);
    setFaceDetected(false);
    setBgReplaceColor('none');
    setCropZoom(1);
    setCropPanX(0);
    setCropPanY(0);
    setCropRotateDeg(0);
    setCropTiltDeg(0);
    setCropFlipX(false);
    setBrightness(100);
    setContrast(100);
  }, [targetKb]);

  const downloadFile = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadPdfSheet = () => {
    const canvas = a4CanvasRef.current;
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF({
      orientation: pageSize === 'a4' ? 'portrait' : 'landscape',
      unit: 'mm',
      format: pageSize === 'a4' ? 'a4' : [152.4, 101.6],
    });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`rr-tech-labs-${pageSize}-sheet.pdf`);
  };

  const handleDownloadSheetJpg = () => {
    const canvas = a4CanvasRef.current;
    if (!canvas) return;
    downloadFile(canvas.toDataURL('image/jpeg', 0.95), `rr-tech-labs-${pageSize}-sheet.jpg`);
  };

  const navItems: {
    id: AppTab;
    label: string;
    iconKey: 'nav_photo' | 'nav_a4' | 'nav_tools' | 'nav_settings';
  }[] = [
    { id: 'photo', label: t.tabs.photo, iconKey: 'nav_photo' },
    { id: 'a4Sheet', label: t.tabs.a4Sheet, iconKey: 'nav_a4' },
    { id: 'tools', label: t.tabs.tools, iconKey: 'nav_tools' },
    { id: 'settings', label: t.tabs.settings, iconKey: 'nav_settings' },
  ];

  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 font-sans pb-24 select-none antialiased relative overflow-x-hidden">
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* Live 60fps GPU-Only 3D Background Scene Canvas strictly behind all cards (z-index: 0) */}
      <BackgroundSceneCanvas sceneIndex={sceneIndex} neonGlowPct={neonGlowPct} />

      {/* Full-Width Edge-to-Edge Frosted Smoked-Glass Sticky Header */}
      <header className="w-full sticky top-0 z-40 bg-[#08080e]/82 backdrop-blur-[12px] border-b border-white/10 px-3 py-2 flex items-center justify-between gap-2 shadow-xl">
        <button
          type="button"
          onClick={() => {
            triggerHaptic();
            setIsHubOpen(true);
          }}
          className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer active:scale-[0.98] transition-transform"
        >
          {/* Photorealistic 3D Camera Aperture & Passport Frame Emblem */}
          <img
            src={appEmblem}
            alt="RR"
            className="w-9 h-9 rounded-xl object-cover shrink-0 border border-emerald-400/25 shadow-[0_0_12px_rgba(16,185,129,0.22)]"
          />
          <div className="min-w-0">
            <h1 className="text-xs font-bold leading-tight truncate theme-gradient-text">
              {t.appTitle}
            </h1>
            <span className="text-[10px] font-medium text-slate-400 tracking-wide block truncate">
              {t.subtitle}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
            }}
            className="shiny-3d-btn px-2.5 py-1 rounded-full border text-[11px] font-bold flex items-center gap-1 theme-pill cursor-pointer"
          >
            <Globe className="w-3 h-3 shrink-0" />
            <span>{lang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}</span>
          </button>

          <ThemeOrbButton
            sceneIndex={sceneIndex}
            onCycleScene={() => {
              triggerHaptic();
              setSceneIndex((prev) => (prev + 1) % SCENE_THEMES.length);
            }}
          />
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-md mx-auto p-3.5 relative z-10">
        {activeTab === 'photo' && (
          <PhotoTab
            t={t}
            hasUserPhoto={hasUserPhoto}
            originalDataUrl={originalDataUrl}
            outputDataUrl={outputDataUrl}
            outputKb={outputKb}
            outputKbNum={outputKbNum}
            outputDimensions={outputDimensions}
            faceDetected={faceDetected}
            selectedPreset={selectedPreset}
            onSelectPreset={(preset) => {
              setSelectedPreset(preset);
              setTargetKb(preset.defaultKb);
            }}
            customW={customW}
            setCustomW={setCustomW}
            customH={customH}
            setCustomH={setCustomH}
            customUnit={customUnit}
            setCustomUnit={setCustomUnit}
            targetKb={targetKb}
            setTargetKb={setTargetKb}
            bgReplaceColor={bgReplaceColor}
            setBgReplaceColor={setBgReplaceColor}
            bgTolerance={bgTolerance}
            setBgTolerance={setBgTolerance}
            bgFeather={bgFeather}
            setBgFeather={setBgFeather}
            bgTint={bgTint}
            setBgTint={setBgTint}
            hasNameStrip={hasNameStrip}
            setHasNameStrip={setHasNameStrip}
            candidateName={candidateName}
            setCandidateName={setCandidateName}
            photoDate={photoDate}
            setPhotoDate={setPhotoDate}
            fontSize={fontSize}
            setFontSize={setFontSize}
            brightness={brightness}
            setBrightness={setBrightness}
            contrast={contrast}
            setContrast={setContrast}
            cropZoom={cropZoom}
            setCropZoom={setCropZoom}
            cropPanX={cropPanX}
            setCropPanX={setCropPanX}
            cropPanY={cropPanY}
            setCropPanY={setCropPanY}
            cropRotateDeg={cropRotateDeg}
            setCropRotateDeg={setCropRotateDeg}
            cropTiltDeg={cropTiltDeg}
            setCropTiltDeg={setCropTiltDeg}
            cropFlipX={cropFlipX}
            setCropFlipX={setCropFlipX}
            onResetCrop={() => {
              setCropZoom(1);
              setCropPanX(0);
              setCropPanY(0);
              setCropRotateDeg(0);
              setCropTiltDeg(0);
              setCropFlipX(false);
              setBrightness(100);
              setContrast(100);
            }}
            onFileUpload={handleFileUpload}
            onRemovePhoto={handleRemovePhoto}
            onDownload={(url, filename) => {
              if (filename.endsWith('.png') && outputPngUrl) {
                downloadFile(outputPngUrl, filename);
              } else {
                downloadFile(url, filename);
              }
            }}
            onTriggerHaptic={triggerHaptic}
          />
        )}

        {activeTab === 'a4Sheet' && (
          <A4SheetTab
            t={t}
            hasUserPhoto={hasUserPhoto}
            a4CanvasRef={a4CanvasRef}
            copiesCount={copiesCount}
            setCopiesCount={setCopiesCount}
            pageSize={pageSize}
            setPageSize={setPageSize}
            showCutGuides={showCutGuides}
            setShowCutGuides={setShowCutGuides}
            gapSpacing={gapSpacing}
            setGapSpacing={setGapSpacing}
            onDownloadPdf={handleDownloadPdfSheet}
            onDownloadJpg={handleDownloadSheetJpg}
            onPrintSheet={() => window.print()}
            onTriggerHaptic={triggerHaptic}
          />
        )}

        {activeTab === 'tools' && (
          <ToolsTab
            t={t}
            sigSrc={sigSrc}
            setSigSrc={setSigSrc}
            cleanedSigUrl={cleanedSigUrl}
            sigThreshold={sigThreshold}
            setSigThreshold={setSigThreshold}
            sigContrast={sigContrast}
            setSigContrast={setSigContrast}
            sigTargetKb={sigTargetKb}
            setSigTargetKb={setSigTargetKb}
            sigOutputKb={sigOutputKb}
            sigCanvasRef={sigCanvasRef}
            calcW={calcW}
            setCalcW={setCalcW}
            calcH={calcH}
            setCalcH={setCalcH}
            calcDpi={calcDpi}
            setCalcDpi={setCalcDpi}
            onDownload={downloadFile}
            onTriggerHaptic={triggerHaptic}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            t={t}
            lang={lang}
            setLang={setLang}
            defaultQualityPref={defaultQualityPref}
            setDefaultQualityPref={setDefaultQualityPref}
            defaultDopToggle={defaultDopToggle}
            setDefaultDopToggle={setDefaultDopToggle}
            hapticEnabled={hapticEnabled}
            setHapticEnabled={setHapticEnabled}
            neonGlowPct={neonGlowPct}
            setNeonGlowPct={setNeonGlowPct}
            showInstallToast={showInstallToast}
            onInstallClick={handleInstallClick}
            onClearLocalData={handleClearLocalData}
            onTriggerHaptic={triggerHaptic}
          />
        )}
      </main>

      {/* Bottom 4-Tab Native App Navigation Bar */}
      <nav
        aria-label="Primary Tabs"
        className="fixed bottom-0 inset-x-0 z-40 px-2.5 mb-2 pointer-events-none"
      >
        <div
          className="max-w-md mx-auto h-[78px] rounded-2xl px-2 py-2 bg-[#0a0c12]/90 backdrop-blur-2xl border flex items-center justify-between gap-1.5 shadow-2xl pointer-events-auto transition-colors duration-300"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent-1) 28%, rgba(255, 255, 255, 0.14))',
          }}
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                aria-current={isActive ? 'page' : undefined}
                style={
                  isActive
                    ? {
                        background: 'color-mix(in srgb, var(--accent-1) 15%, rgba(10, 12, 18, 0.6))',
                        borderColor: 'color-mix(in srgb, var(--accent-1) 54%, rgba(255, 255, 255, 0.16))',
                        color: 'color-mix(in srgb, var(--accent-1) 82%, #ffffff)',
                        boxShadow: '0 4px 16px color-mix(in srgb, var(--accent-1) 18%, transparent)',
                      }
                    : undefined
                }
                className={`flex-1 h-[64px] rounded-xl flex flex-col items-center justify-center gap-0.5 pb-1.5 pt-1 border transition-all cursor-pointer relative ${
                  isActive
                    ? ''
                    : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-white/5'
                }`}
              >
                <StudioIcon3D iconKey={item.iconKey} alt={item.label} sizeClass="w-[34px] h-[34px]" />
                <span className="text-[11px] font-semibold tracking-tight leading-[1.25] whitespace-nowrap">
                  {item.label}
                </span>
                {isActive && (
                  <span
                    className="absolute bottom-1 w-5 h-0.5 rounded-full"
                    style={{ background: 'var(--accent-1)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* RR Tech Labs Hub Sheet */}
      <HubSheet isOpen={isHubOpen} onClose={() => setIsHubOpen(false)} />
    </div>
  );
}

export default App;
