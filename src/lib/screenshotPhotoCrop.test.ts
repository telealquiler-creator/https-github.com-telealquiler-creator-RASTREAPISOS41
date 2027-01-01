import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeVerticalSlices,
  isTallListingScreenshot,
  normalizePhotoRegions,
  resolveWatermarkPlacement,
  selectBottomGalleryBands,
  toPixelCropRect,
} from './screenshotPhotoCrop';

test('normalizePhotoRegions clamps, swaps inverted coords, and filters tiny noise', () => {
  const result = normalizePhotoRegions([
    { label: 'Salón', box_2d: [300, 420, 120, 80] }, // inverted coords
    { label: 'Icono', box_2d: [10, 10, 28, 30] }, // too small
    { label: 'Banner', box_2d: [0, 0, 990, 995] }, // full page noise
    { label: 'Cocina', box_2d: [-20, 500, 280, 1040] }, // out-of-bounds clamped
  ]);

  assert.equal(result.length, 2);
  assert.equal(result[0].label, 'Cocina');
  assert.deepEqual(result[0].box_2d, [0, 500, 280, 1000]);
  assert.equal(result[1].label, 'Salón');
  assert.deepEqual(result[1].box_2d, [120, 80, 300, 420]);
});

test('normalizePhotoRegions deduplicates heavily overlapping detections and orders reading flow', () => {
  const result = normalizePhotoRegions([
    { label: 'Salón duplicado', box_2d: [105, 55, 305, 445] },
    { label: 'Salón principal', box_2d: [100, 50, 310, 450] },
    { label: 'Dormitorio', box_2d: [100, 500, 300, 900] },
    { label: 'Baño', box_2d: [380, 50, 560, 420] },
  ]);

  assert.equal(result.length, 3);
  assert.deepEqual(
    result.map((r) => r.label),
    ['Salón principal', 'Dormitorio', 'Baño']
  );
});

test('normalizePhotoRegions keeps normal Idealista photos on ultra-tall full-page captures', () => {
  // Inside a 1366x12748 capture, a 680x900 photo has normalized width=498, height=71 (norm ratio 7.01, pixel ratio 0.75)
  const kept = normalizePhotoRegions(
    [
      { label: 'Dormitorio', box_2d: [200, 50, 271, 548] },
      { label: 'Cocina', box_2d: [280, 50, 351, 548] },
    ],
    16,
    { width: 1366, height: 12748 }
  );
  assert.equal(kept.length, 2);
  assert.deepEqual(kept.map((r) => r.label), ['Dormitorio', 'Cocina']);
});

test('computeVerticalSlices splits tall Idealista captures with overlap covering top to bottom', () => {
  assert.equal(isTallListingScreenshot(1280, 900), false);
  assert.equal(isTallListingScreenshot(1280, 11946), true);

  const slices = computeVerticalSlices(1280, 11946, { maxSlices: 6 });
  assert.equal(slices.length, 6);
  assert.equal(slices[0].sy, 0);
  assert.equal(slices[0].label, 'cabecera');
  const last = slices[slices.length - 1];
  assert.equal(last.label, 'pie');
  assert.equal(last.sy + last.sh, 11946);
  // Ensure every consecutive slice overlaps slightly
  for (let i = 1; i < slices.length; i++) {
    assert.ok(slices[i].sy < slices[i - 1].sy + slices[i - 1].sh);
  }
});

test('toPixelCropRect maps normalized box to valid pixel rect with small border trim', () => {
  const rect = toPixelCropRect(
    { label: 'Salón', box_2d: [100, 100, 500, 600] },
    1200,
    2000
  );
  assert.ok(rect);
  assert.ok(rect.sx >= 120 && rect.sx <= 123);
  assert.ok(rect.sy >= 200 && rect.sy <= 203);
  assert.ok(rect.sw > 580 && rect.sw <= 600);
  assert.ok(rect.sh > 780 && rect.sh <= 800);

  assert.equal(
    toPixelCropRect({ box_2d: [100, 100, 120, 120] }, 500, 500),
    null
  );
});

test('selectBottomGalleryBands skips duplicated top hero photo and trailing similar listings', () => {
  const bands = [
    // Top hero cover duplicate
    { x1: 332, y1: 118, x2: 610, y2: 450 },
    // Main 11-photo Idealista "Fotos" gallery below
    { x1: 232, y1: 2012, x2: 710, y2: 2650 },
    { x1: 232, y1: 2670, x2: 710, y2: 3300 },
    { x1: 232, y1: 3320, x2: 710, y2: 3940 },
    { x1: 232, y1: 3960, x2: 710, y2: 4598 },
    { x1: 232, y1: 4620, x2: 710, y2: 5246 },
    { x1: 72, y1: 5258, x2: 858, y2: 5672 },
    { x1: 232, y1: 5690, x2: 710, y2: 6366 },
    { x1: 232, y1: 6385, x2: 710, y2: 7016 },
    { x1: 232, y1: 7035, x2: 710, y2: 7666 },
    { x1: 72, y1: 7676, x2: 858, y2: 8208 },
    { x1: 232, y1: 8218, x2: 710, y2: 8858 },
    // Trailing "Otros anuncios similares"
    { x1: 62, y1: 11090, x2: 858, y2: 11702 },
    { x1: 62, y1: 11894, x2: 858, y2: 12242 },
  ];

  const picked = selectBottomGalleryBands(bands, 14201, { isIdealista: true });
  assert.equal(picked.length, 11);
  assert.equal(picked[0].y1, 2012);
  assert.equal(picked[picked.length - 1].y2, 8858);
});

test('resolveWatermarkPlacement covers Idealista center and other portals bottom-right', () => {
  assert.equal(resolveWatermarkPlacement('Idealista', 'auto'), 'center');
  assert.equal(resolveWatermarkPlacement('idealista', 'auto'), 'center');
  assert.equal(resolveWatermarkPlacement('Fotocasa', 'auto'), 'bottom-right');
  assert.equal(resolveWatermarkPlacement('Pisos.com', 'auto'), 'bottom-right');
  assert.equal(resolveWatermarkPlacement('Habitaclia', 'auto'), 'bottom-right');
  assert.equal(resolveWatermarkPlacement('Idealista', 'bottom-right'), 'bottom-right');
  assert.equal(resolveWatermarkPlacement('Idealista', 'none'), 'none');
});


