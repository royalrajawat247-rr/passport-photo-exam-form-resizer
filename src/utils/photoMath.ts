/**
 * Pure image, layout, and geometry calculations for Passport Photo & Exam Form Resizer.
 * Decoupled from DOM/React so all calculations are deterministic and unit-tested.
 */

export type PageFormat = 'a4' | '4x6';
export type BgReplaceMode = 'none' | 'white' | 'royalblue';
export type BgTintMode = 'white' | 'lightblue' | 'offwhite' | 'lightgrey' | 'original';

export interface ExamPreset {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  defaultKb: number;
  minKb?: number;
  maxKb?: number;
  aspect: number;
}

export const EXAM_PRESETS: ExamPreset[] = [
  { id: 'passport', name: 'Indian Passport', widthMm: 35, heightMm: 45, defaultKb: 100, minKb: 20, maxKb: 100, aspect: 35 / 45 },
  { id: 'ssc_photo', name: 'SSC / UPSC / Bank', widthMm: 35, heightMm: 45, defaultKb: 40, minKb: 20, maxKb: 50, aspect: 35 / 45 },
  { id: 'uppolice', name: 'UP Police / State', widthMm: 35, heightMm: 45, defaultKb: 50, minKb: 20, maxKb: 50, aspect: 35 / 45 },
  { id: 'signature', name: 'Exam Signature', widthMm: 60, heightMm: 20, defaultKb: 15, minKb: 10, maxKb: 20, aspect: 3 / 1 },
  { id: 'thumb', name: 'Thumb Impression', widthMm: 40, heightMm: 30, defaultKb: 40, minKb: 10, maxKb: 50, aspect: 4 / 3 },
  { id: 'pancard', name: 'PAN Card Photo', widthMm: 25, heightMm: 35, defaultKb: 50, minKb: 10, maxKb: 50, aspect: 25 / 35 },
  { id: 'custom', name: 'Custom Dimensions', widthMm: 35, heightMm: 45, defaultKb: 50, minKb: 5, maxKb: 200, aspect: 35 / 45 },
];

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function calculatePixelsForCm(widthCm: number, heightCm: number, dpi: number): { widthPx: number; heightPx: number } {
  const safeW = Math.max(0.1, Number.isFinite(widthCm) ? widthCm : 3.5);
  const safeH = Math.max(0.1, Number.isFinite(heightCm) ? heightCm : 4.5);
  const safeDpi = clamp(Number.isFinite(dpi) ? dpi : 300, 72, 1200);
  return {
    widthPx: Math.round((safeW / 2.54) * safeDpi),
    heightPx: Math.round((safeH / 2.54) * safeDpi),
  };
}

export function calculateTargetOutputDimensions(
  widthMm: number,
  heightMm: number,
  dpi: number = 300,
  hasNameStrip: boolean = false,
  stripHeightPx: number = 64
): { widthPx: number; photoHeightPx: number; totalHeightPx: number; stripHeightPx: number } {
  const safeW = Math.max(5, Number.isFinite(widthMm) ? widthMm : 35);
  const safeH = Math.max(5, Number.isFinite(heightMm) ? heightMm : 45);
  const widthPx = Math.round((safeW / 25.4) * dpi);
  const photoHeightPx = Math.round((safeH / 25.4) * dpi);
  const appliedStrip = hasNameStrip ? stripHeightPx : 0;
  return {
    widthPx,
    photoHeightPx,
    totalHeightPx: photoHeightPx + appliedStrip,
    stripHeightPx: appliedStrip,
  };
}

export function convertUnitToMm(value: number, unit: 'mm' | 'cm' | 'px', dpi: number = 300): number {
  const safeVal = Math.max(1, Number.isFinite(value) ? value : 35);
  if (unit === 'mm') return safeVal;
  if (unit === 'cm') return safeVal * 10;
  return (safeVal / dpi) * 25.4;
}

export interface SheetPlacement {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SheetLayout {
  canvasWidth: number;
  canvasHeight: number;
  cols: number;
  rows: number;
  placements: SheetPlacement[];
}

export function calculateSheetLayout(
  copiesCount: number,
  pageSize: PageFormat,
  imgWidth: number,
  imgHeight: number,
  gapSpacing: number = 14
): SheetLayout {
  const isA4 = pageSize === 'a4';
  const canvasWidth = isA4 ? 2480 : 1800;
  const canvasHeight = isA4 ? 3508 : 1200;
  const margin = isA4 ? 140 : 80;
  const printableW = canvasWidth - margin * 2;
  const printableH = canvasHeight - margin * 2;

  const safeCopies = clamp(Math.round(copiesCount), 1, 24);
  let cols: number;
  if (isA4) {
    cols = safeCopies <= 4 ? 2 : safeCopies <= 9 ? 3 : safeCopies <= 16 ? 4 : 4;
  } else {
    cols = safeCopies <= 4 ? 2 : safeCopies <= 8 ? 4 : safeCopies <= 16 ? 4 : 6;
  }
  const rows = Math.ceil(safeCopies / cols);

  const aspect = imgHeight > 0 && imgWidth > 0 ? imgHeight / imgWidth : 45 / 35;
  const maxCellW = Math.floor((printableW - (cols - 1) * gapSpacing) / cols);
  const maxCellH = Math.floor((printableH - (rows - 1) * gapSpacing) / rows);

  let photoW = maxCellW;
  let photoH = Math.floor(photoW * aspect);
  if (photoH > maxCellH) {
    photoH = maxCellH;
    photoW = Math.floor(photoH / aspect);
  }

  const totalGridW = cols * photoW + (cols - 1) * gapSpacing;
  const startX = Math.floor((canvasWidth - totalGridW) / 2);
  const totalGridH = rows * photoH + (rows - 1) * gapSpacing;
  const startY = Math.floor((canvasHeight - totalGridH) / 2);

  const placements: SheetPlacement[] = [];
  for (let i = 0; i < safeCopies; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    placements.push({
      x: startX + c * (photoW + gapSpacing),
      y: startY + r * (photoH + gapSpacing),
      width: photoW,
      height: photoH,
    });
  }

  return { canvasWidth, canvasHeight, cols, rows, placements };
}

export function getBackgroundColorHex(bgTint: BgTintMode, bgReplaceColor: BgReplaceMode): string {
  if (bgReplaceColor === 'white') return '#ffffff';
  if (bgReplaceColor === 'royalblue') return '#1d4ed8';
  switch (bgTint) {
    case 'white':
      return '#ffffff';
    case 'lightblue':
      return '#dff2fe';
    case 'offwhite':
      return '#f8fafc';
    case 'lightgrey':
      return '#e2e8f0';
    default:
      return '#ffffff';
  }
}

/**
 * Edge-connected flood-fill background color replacement on raw RGBA pixel data.
 * Samples border corners to find the background tone and replaces connected background
 * pixels smoothly without eating white shirts or eyes inside the subject silhouette.
 */
export function replaceConnectedBackgroundPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  targetRgb: [number, number, number],
  tolerance: number = 46,
  featherRadius: number = 0
): Uint8ClampedArray {
  if (width <= 0 || height <= 0 || data.length < width * height * 4) {
    return data;
  }

  // Sample top-left, top-right, and upper-side edge pixels for background reference
  const sampleCoords: [number, number][] = [
    [0, 0],
    [width - 1, 0],
    [Math.floor(width * 0.12), 0],
    [Math.floor(width * 0.88), 0],
    [0, Math.floor(height * 0.25)],
    [width - 1, Math.floor(height * 0.25)],
  ];

  let refR = 0;
  let refG = 0;
  let refB = 0;
  for (const [sx, sy] of sampleCoords) {
    const idx = (sy * width + sx) * 4;
    refR += data[idx];
    refG += data[idx + 1];
    refB += data[idx + 2];
  }
  refR = Math.round(refR / sampleCoords.length);
  refG = Math.round(refG / sampleCoords.length);
  refB = Math.round(refB / sampleCoords.length);

  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const isBgLike = (pixelIndex: number): boolean => {
    const off = pixelIndex * 4;
    const dr = data[off] - refR;
    const dg = data[off + 1] - refG;
    const db = data[off + 2] - refB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    // Also treat very bright neutral perimeter pixels as background
    const brightNeutral =
      data[off] > 210 &&
      data[off + 1] > 210 &&
      data[off + 2] > 210 &&
      Math.max(
        Math.abs(data[off] - data[off + 1]),
        Math.abs(data[off + 1] - data[off + 2])
      ) < 25;
    return dist <= tolerance || (dist <= tolerance * 1.45 && brightNeutral);
  };

  // Seed flood-fill from top, left, and right border pixels
  for (let x = 0; x < width; x++) {
    const topIdx = x;
    if (!visited[topIdx] && isBgLike(topIdx)) {
      visited[topIdx] = 1;
      queue[tail++] = topIdx;
    }
  }
  for (let y = 1; y < Math.floor(height * 0.85); y++) {
    const leftIdx = y * width;
    if (!visited[leftIdx] && isBgLike(leftIdx)) {
      visited[leftIdx] = 1;
      queue[tail++] = leftIdx;
    }
    const rightIdx = y * width + (width - 1);
    if (!visited[rightIdx] && isBgLike(rightIdx)) {
      visited[rightIdx] = 1;
      queue[tail++] = rightIdx;
    }
  }

  const [tr, tg, tb] = targetRgb;
  while (head < tail) {
    const curr = queue[head++];
    const off = curr * 4;
    data[off] = tr;
    data[off + 1] = tg;
    data[off + 2] = tb;
    data[off + 3] = 255;

    const cx = curr % width;
    const cy = Math.floor(curr / width);

    if (cx > 0) {
      const n = curr - 1;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cx < width - 1) {
      const n = curr + 1;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy > 0) {
      const n = curr - width;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy < height - 1) {
      const n = curr + width;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Optional soft edge feathering around hair/shoulders next to removed background
  const radius = Math.min(4, Math.max(0, Math.round(featherRadius)));
  if (radius > 0) {
    const snapshot = new Uint8ClampedArray(data);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (visited[idx]) continue;

        let minDist = radius + 1;
        const y0 = Math.max(0, y - radius);
        const y1 = Math.min(height - 1, y + radius);
        const x0 = Math.max(0, x - radius);
        const x1 = Math.min(width - 1, x + radius);

        for (let ny = y0; ny <= y1; ny++) {
          for (let nx = x0; nx <= x1; nx++) {
            if (visited[ny * width + nx]) {
              const d = Math.hypot(nx - x, ny - y);
              if (d < minDist) minDist = d;
            }
          }
        }

        if (minDist <= radius) {
          // Smooth blend stronger closer to background boundary (max ~62% blend at 1px)
          const blend = clamp((1 - (minDist - 0.5) / (radius + 0.5)) * 0.62, 0.08, 0.62);
          const off = idx * 4;
          data[off] = Math.round(snapshot[off] * (1 - blend) + tr * blend);
          data[off + 1] = Math.round(snapshot[off + 1] * (1 - blend) + tg * blend);
          data[off + 2] = Math.round(snapshot[off + 2] * (1 - blend) + tb * blend);
        }
      }
    }
  }

  return data;
}

/**
 * Pure threshold + contrast processor for Signature & Document Cleaner.
 */
export function cleanSignaturePixels(
  data: Uint8ClampedArray,
  threshold: number,
  contrastPct: number
): Uint8ClampedArray {
  const factor = contrastPct / 100;
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const adjusted = (gray - 128) * factor + 128;
    const val = adjusted > threshold ? 255 : 0;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
    data[i + 3] = 255;
  }
  return data;
}

export function estimateJpegBytesFromDataUrl(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const base64Len = dataUrl.length - commaIdx - 1;
  return Math.floor((base64Len * 3) / 4);
}

export interface ComplianceCheck {
  id: 'kb' | 'ratio' | 'face' | 'strip';
  label: string;
  detail: string;
  pass: boolean;
}

export interface ExamComplianceResult {
  ready: boolean;
  passedCount: number;
  totalCount: number;
  checks: ComplianceCheck[];
}

export function evaluateExamCompliance(params: {
  preset: ExamPreset;
  hasUserPhoto: boolean;
  outputKbNum: number | null;
  targetKb: number;
  widthPx: number;
  heightPx: number;
  faceDetected: boolean;
  hasNameStrip: boolean;
}): ExamComplianceResult {
  const { preset, hasUserPhoto, outputKbNum, targetKb, widthPx, heightPx, faceDetected, hasNameStrip } = params;
  const maxKb = preset.id === 'custom' ? targetKb : preset.maxKb ?? targetKb;
  const minKb = preset.id === 'custom' ? 5 : preset.minKb ?? 5;

  const kbPass = hasUserPhoto && outputKbNum !== null && outputKbNum <= Math.max(maxKb, targetKb) + 0.5 && outputKbNum >= minKb * 0.5;
  const kbDetail =
    !hasUserPhoto || outputKbNum === null
      ? `${minKb}–${targetKb} KB`
      : kbPass
      ? `${outputKbNum} KB`
      : outputKbNum > Math.max(maxKb, targetKb)
      ? `${outputKbNum} > ${Math.max(maxKb, targetKb)} KB`
      : `${outputKbNum} KB low`;

  const ratioPass = widthPx > 0 && heightPx > 0;
  const ratioDetail = `${widthPx}×${heightPx}`;

  const needsFace = preset.id !== 'signature' && preset.id !== 'thumb';
  const facePass = !needsFace ? true : hasUserPhoto && faceDetected;
  const faceDetail = !needsFace ? 'N/A' : !hasUserPhoto ? 'Upload' : faceDetected ? 'Centered' : 'Manual';

  const needsStrip = preset.id === 'ssc_photo' || preset.id === 'uppolice';
  const stripPass = needsStrip ? hasNameStrip : true;
  const stripDetail = needsStrip ? (hasNameStrip ? 'On' : 'Off') : hasNameStrip ? 'On' : 'Optional';

  const checks: ComplianceCheck[] = [
    { id: 'kb', label: 'KB', detail: kbDetail, pass: kbPass },
    { id: 'ratio', label: 'Size', detail: ratioDetail, pass: ratioPass },
    { id: 'face', label: 'Face', detail: faceDetail, pass: facePass },
    { id: 'strip', label: 'DOP', detail: stripDetail, pass: stripPass },
  ];

  const passedCount = checks.filter((c) => c.pass).length;
  return {
    ready: hasUserPhoto && passedCount === checks.length,
    passedCount,
    totalCount: checks.length,
    checks,
  };
}
