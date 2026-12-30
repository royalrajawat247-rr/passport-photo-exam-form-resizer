import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXAM_PRESETS,
  evaluateExamCompliance,
  replaceConnectedBackgroundPixels,
} from './photoMath';

test('replaceConnectedBackgroundPixels soft feathering blends edge boundary pixels smoothly', () => {
  const w = 10;
  const h = 10;
  const data = new Uint8ClampedArray(w * h * 4);
  // Light background (240, 240, 240)
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = 240;
    data[i * 4 + 1] = 240;
    data[i * 4 + 2] = 240;
    data[i * 4 + 3] = 255;
  }
  // Dark subject block in center (40, 40, 40)
  for (let y = 3; y <= 7; y++) {
    for (let x = 3; x <= 7; x++) {
      const idx = (y * w + x) * 4;
      data[idx] = 40;
      data[idx + 1] = 40;
      data[idx + 2] = 40;
    }
  }

  replaceConnectedBackgroundPixels(data, w, h, [29, 78, 216], 45, 2);

  // Corner should be fully royal blue
  assert.equal(data[0], 29);
  assert.equal(data[1], 78);
  assert.equal(data[2], 216);

  // Subject border pixel (3,3) should be softly blended toward royal blue (> 40 blue channel, < 216)
  const edgeIdx = (3 * w + 3) * 4;
  assert.ok(data[edgeIdx + 2] > 40 && data[edgeIdx + 2] < 216, `expected feathered blue edge, got ${data[edgeIdx + 2]}`);

  // Deep interior pixel (5,5) stays untouched dark subject
  const centerIdx = (5 * w + 5) * 4;
  assert.equal(data[centerIdx], 40);
  assert.equal(data[centerIdx + 2], 40);
});

test('evaluateExamCompliance marks SSC preset READY when KB, size, face, and DOP pass', () => {
  const ssc = EXAM_PRESETS.find((p) => p.id === 'ssc_photo')!;
  const res = evaluateExamCompliance({
    preset: ssc,
    hasUserPhoto: true,
    outputKbNum: 38.2,
    targetKb: 40,
    widthPx: 413,
    heightPx: 595,
    faceDetected: true,
    hasNameStrip: true,
  });
  assert.equal(res.ready, true);
  assert.equal(res.passedCount, 4);
});

test('evaluateExamCompliance flags KB overflow and missing DOP strip on SSC preset', () => {
  const ssc = EXAM_PRESETS.find((p) => p.id === 'ssc_photo')!;
  const res = evaluateExamCompliance({
    preset: ssc,
    hasUserPhoto: true,
    outputKbNum: 75,
    targetKb: 50,
    widthPx: 413,
    heightPx: 595,
    faceDetected: false,
    hasNameStrip: false,
  });
  assert.equal(res.ready, false);
  assert.equal(res.checks.find((c) => c.id === 'kb')?.pass, false);
  assert.equal(res.checks.find((c) => c.id === 'face')?.pass, false);
  assert.equal(res.checks.find((c) => c.id === 'strip')?.pass, false);
});
