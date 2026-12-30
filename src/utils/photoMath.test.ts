import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePixelsForCm,
  calculateTargetOutputDimensions,
  calculateSheetLayout,
  convertUnitToMm,
  replaceConnectedBackgroundPixels,
  cleanSignaturePixels,
  getBackgroundColorHex,
} from './photoMath';

test('calculatePixelsForCm calculates standard 3.5x4.5cm at 300 DPI accurately', () => {
  const res = calculatePixelsForCm(3.5, 4.5, 300);
  assert.equal(res.widthPx, 413);
  assert.equal(res.heightPx, 531);
});

test('calculateTargetOutputDimensions adds strip height only when enabled', () => {
  const withoutStrip = calculateTargetOutputDimensions(35, 45, 300, false, 64);
  assert.equal(withoutStrip.widthPx, 413);
  assert.equal(withoutStrip.photoHeightPx, 531);
  assert.equal(withoutStrip.totalHeightPx, 531);

  const withStrip = calculateTargetOutputDimensions(35, 45, 300, true, 64);
  assert.equal(withStrip.totalHeightPx, 595);
  assert.equal(withStrip.stripHeightPx, 64);
});

test('convertUnitToMm converts cm and px properly', () => {
  assert.equal(convertUnitToMm(3.5, 'cm'), 35);
  assert.equal(Math.round(convertUnitToMm(413, 'px', 300)), 35);
});

test('calculateSheetLayout places exact copy counts within A4 and 4x6 bounds', () => {
  const a4Eight = calculateSheetLayout(8, 'a4', 413, 531, 14);
  assert.equal(a4Eight.canvasWidth, 2480);
  assert.equal(a4Eight.canvasHeight, 3508);
  assert.equal(a4Eight.placements.length, 8);
  for (const p of a4Eight.placements) {
    assert.ok(p.x >= 0 && p.x + p.width <= a4Eight.canvasWidth);
    assert.ok(p.y >= 0 && p.y + p.height <= a4Eight.canvasHeight);
  }

  const labSix = calculateSheetLayout(6, '4x6', 413, 531, 10);
  assert.equal(labSix.canvasWidth, 1800);
  assert.equal(labSix.canvasHeight, 1200);
  assert.equal(labSix.placements.length, 6);
});

test('replaceConnectedBackgroundPixels replaces border background without touching enclosed dark subject', () => {
  // 5x5 image: border is light grey (230,230,230), center 3x3 is dark skin/hair (60,40,30) with an enclosed white pixel (255,255,255) at (2,2)
  const w = 5;
  const h = 5;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const isBorder = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      if (isBorder) {
        data[idx] = 230; data[idx + 1] = 230; data[idx + 2] = 230; data[idx + 3] = 255;
      } else if (x === 2 && y === 2) {
        data[idx] = 255; data[idx + 1] = 255; data[idx + 2] = 255; data[idx + 3] = 255;
      } else {
        data[idx] = 60; data[idx + 1] = 40; data[idx + 2] = 30; data[idx + 3] = 255;
      }
    }
  }

  replaceConnectedBackgroundPixels(data, w, h, [29, 78, 216], 40);

  // Corner (0,0) should become Royal Blue (29,78,216)
  assert.equal(data[0], 29);
  assert.equal(data[1], 78);
  assert.equal(data[2], 216);

  // Center enclosed pixel (2,2) should stay untouched white (255,255,255)
  const centerIdx = (2 * w + 2) * 4;
  assert.equal(data[centerIdx], 255);
  assert.equal(data[centerIdx + 1], 255);
  assert.equal(data[centerIdx + 2], 255);
});

test('cleanSignaturePixels turns dim grey paper white and dark ink black', () => {
  const data = new Uint8ClampedArray([
    190, 190, 190, 255, // dim paper -> white
    70, 70, 70, 255,    // dark ink -> black
  ]);
  cleanSignaturePixels(data, 150, 120);
  assert.equal(data[0], 255);
  assert.equal(data[4], 0);
});

test('getBackgroundColorHex resolves replacement colors over tint colors', () => {
  assert.equal(getBackgroundColorHex('lightblue', 'royalblue'), '#1d4ed8');
  assert.equal(getBackgroundColorHex('lightgrey', 'white'), '#ffffff');
  assert.equal(getBackgroundColorHex('lightblue', 'none'), '#dff2fe');
});
