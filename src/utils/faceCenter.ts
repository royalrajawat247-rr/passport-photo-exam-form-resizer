export interface FaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AutoAlignResult {
  detected: boolean;
  zoom: number;
  panX: number;
  panY: number;
  method: 'face-detector' | 'skin-centroid' | 'center';
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Given a detected face bounding box in source-image pixel coordinates,
 * compute crop pan/zoom so the face sits centered horizontally with eyes
 * near ~36% from the top of the passport frame.
 */
export function computeAutoAlignFromBox(
  box: FaceBox,
  imgW: number,
  imgH: number,
  method: 'face-detector' | 'skin-centroid' = 'face-detector'
): AutoAlignResult {
  if (imgW <= 0 || imgH <= 0 || box.width <= 0 || box.height <= 0) {
    return { detected: false, zoom: 1, panX: 0, panY: 0, method: 'center' };
  }

  const faceCenterX = (box.x + box.width * 0.5) / imgW;
  const faceCenterY = (box.y + box.height * 0.45) / imgH;
  const faceHeightRatio = box.height / imgH;

  // Target face height ~46-54% of passport frame height
  const targetZoom = clamp(0.48 / Math.max(0.18, faceHeightRatio), 1, 1.85);

  // App.tsx crop formula:
  //   sx = (imgW - sw) / 2 - cropPanX * (imgW / 3)
  //   sy = (imgH - sh) / 2 - cropPanY * (imgH / 3)
  // Desired offset moves detected center toward (0.5, 0.44)
  const panX = clamp((0.5 - faceCenterX) * 3, -0.85, 0.85);
  const panY = clamp((0.44 - faceCenterY) * 3, -0.85, 0.85);

  return {
    detected: true,
    zoom: Math.round(targetZoom * 100) / 100,
    panX: Math.round(panX * 1000) / 1000,
    panY: Math.round(panY * 1000) / 1000,
    method,
  };
}

/**
 * Pure offline YCbCr skin-tone clustering fallback for browsers without the
 * native FaceDetector API. Finds the central-upper face bounding box.
 */
export function computeAutoAlignFromImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number
): AutoAlignResult {
  if (width < 12 || height < 12) {
    return { detected: false, zoom: 1, panX: 0, panY: 0, method: 'center' };
  }

  let count = 0;
  let sumX = 0;
  let sumY = 0;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  // Focus gently away from outer 6% border to avoid wall/desk noise
  const xStart = Math.floor(width * 0.06);
  const xEnd = Math.ceil(width * 0.94);
  const yStart = Math.floor(height * 0.04);
  const yEnd = Math.ceil(height * 0.82);

  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Standard YCbCr skin-tone envelope (robust across diverse skin tones)
      const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

      if (yVal > 45 && cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173) {
        count++;
        sumX += x;
        sumY += y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const area = (xEnd - xStart) * (yEnd - yStart);
  const ratio = count / Math.max(1, area);
  if (count < 40 || ratio < 0.02 || ratio > 0.72) {
    return { detected: false, zoom: 1, panX: 0, panY: 0, method: 'center' };
  }

  const cx = sumX / count;
  const cy = sumY / count;
  const boxW = Math.min(width * 0.85, Math.max(12, maxX - minX));
  const boxH = Math.min(height * 0.85, Math.max(12, maxY - minY));

  return computeAutoAlignFromBox(
    {
      x: cx - boxW * 0.5,
      y: cy - boxH * 0.5,
      width: boxW,
      height: boxH,
    },
    width,
    height,
    'skin-centroid'
  );
}

/**
 * Offline automated face detection & centering helper.
 * Uses native FaceDetector when supported, falling back to YCbCr skin-centroid analysis.
 */
export async function detectAndAlignFace(img: HTMLImageElement): Promise<AutoAlignResult> {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (!imgW || !imgH) {
    return { detected: false, zoom: 1, panX: 0, panY: 0, method: 'center' };
  }

  // 1) Try native browser FaceDetector API when available
  try {
    const NativeFaceDetector = (window as Window & {
      FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => {
        detect: (input: HTMLImageElement) => Promise<Array<{ boundingBox: DOMRectReadOnly }>>;
      };
    }).FaceDetector;

    if (typeof NativeFaceDetector === 'function') {
      const detector = new NativeFaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await detector.detect(img);
      if (faces.length > 0 && faces[0].boundingBox) {
        const bb = faces[0].boundingBox;
        return computeAutoAlignFromBox(
          { x: bb.x, y: bb.y, width: bb.width, height: bb.height },
          imgW,
          imgH,
          'face-detector'
        );
      }
    }
  } catch {
    // Gracefully fall back to offline canvas analysis
  }

  // 2) Offline canvas YCbCr skin-centroid fallback
  try {
    const sampleMax = 160;
    const scale = Math.min(1, sampleMax / Math.max(imgW, imgH));
    const sw = Math.max(16, Math.round(imgW * scale));
    const sh = Math.max(16, Math.round(imgH * scale));
    const offscreen = document.createElement('canvas');
    offscreen.width = sw;
    offscreen.height = sh;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return { detected: false, zoom: 1, panX: 0, panY: 0, method: 'center' };
    ctx.drawImage(img, 0, 0, sw, sh);
    const pixels = ctx.getImageData(0, 0, sw, sh).data;
    return computeAutoAlignFromImageData(pixels, sw, sh);
  } catch {
    return { detected: false, zoom: 1, panX: 0, panY: 0, method: 'center' };
  }
}
