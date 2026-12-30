import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAutoAlignFromBox, computeAutoAlignFromImageData } from './faceCenter';

test('computeAutoAlignFromBox centers an off-center face horizontally and vertically', () => {
  const res = computeAutoAlignFromBox(
    { x: 600, y: 120, width: 200, height: 240 },
    1000,
    800
  );
  assert.equal(res.detected, true);
  assert.equal(res.method, 'face-detector');
  assert.ok(res.panX < 0, 'face right of center should shift left (negative panX)');
  assert.ok(res.panY > 0, 'face high in frame should shift down (positive panY)');
  assert.ok(res.zoom >= 1 && res.zoom <= 1.85);
});

test('computeAutoAlignFromImageData detects an off-center warm skin region and aligns it', () => {
  const w = 100;
  const h = 100;
  const data = new Uint8ClampedArray(w * h * 4);
  // Neutral dark-grey studio background
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 40;
    data[i + 1] = 48;
    data[i + 2] = 60;
    data[i + 3] = 255;
  }
  // Draw a synthetic face patch slightly to the right
  for (let y = 20; y < 58; y++) {
    for (let x = 58; x < 84; x++) {
      const idx = (y * w + x) * 4;
      data[idx] = 212;
      data[idx + 1] = 160;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  const res = computeAutoAlignFromImageData(data, w, h);
  assert.equal(res.detected, true);
  assert.equal(res.method, 'skin-centroid');
  assert.ok(res.panX < 0, 'off-center right face should produce negative panX');
});

test('computeAutoAlignFromImageData falls back safely on uniform blank background', () => {
  const w = 60;
  const h = 60;
  const data = new Uint8ClampedArray(w * h * 4).fill(255);
  const res = computeAutoAlignFromImageData(data, w, h);
  assert.equal(res.detected, false);
  assert.equal(res.method, 'center');
  assert.equal(res.zoom, 1);
  assert.equal(res.panX, 0);
  assert.equal(res.panY, 0);
});
