export interface ExtractedPhotoRegion {
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0..1000
  label?: string;
  /** Optional index into the vertical slices sent to the AI for tall full-page captures. */
  sliceIndex?: number;
}

export interface VerticalSliceRect {
  index: number;
  sy: number;
  sh: number;
  label: string;
}

export type WatermarkMode = 'auto' | 'center' | 'bottom-right' | 'none';

export interface GalleryRowMetric {
  y: number;
  runWidth: number;
  x1: number;
  x2: number;
  edgeEnergy: number;
  isShadow?: boolean;
}

export interface GalleryBand {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface PreparedListingScreenshot {
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  isTall: boolean;
  /** When tall, overlapping vertical slices sent so text and photos stay crisp. */
  slices: Array<{ index: number; label: string; sy: number; sh: number; dataUrl: string }>;
}

export interface CroppedListingPhoto {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface ExtractedScreenshotPayload {
  sourcePortal?: string;
  sourceRef?: string;
  title?: string;
  operation?: string;
  type?: string;
  price?: string;
  communityFee?: string;
  deposit?: string;
  availableFrom?: string;
  city?: string;
  province?: string;
  neighborhood?: string;
  postalCode?: string;
  street?: string;
  streetNumber?: string;
  floor?: string;
  areaSqm?: string;
  usableAreaSqm?: string;
  rooms?: string;
  bathrooms?: string;
  yearBuilt?: string;
  orientation?: string;
  heating?: string;
  condition?: string;
  energyRating?: string;
  energyConsumption?: string;
  emissionsRating?: string;
  hasElevator?: boolean | null;
  isFurnished?: boolean | null;
  hasTerrace?: boolean | null;
  hasBalcony?: boolean | null;
  hasGarage?: boolean | null;
  hasStorage?: boolean | null;
  hasAirConditioning?: boolean | null;
  hasWardrobes?: boolean | null;
  hasPool?: boolean | null;
  hasGarden?: boolean | null;
  isExterior?: boolean | null;
  isEquippedKitchen?: boolean | null;
  hasSecurityDoor?: boolean | null;
  hasConcierge?: boolean | null;
  isAccessible?: boolean | null;
  petsAllowed?: boolean | null;
  featuresList?: string[];
  advertiserName?: string;
  phoneFull?: string;
  ownerEmail?: string;
  description?: string;
  isParticular?: boolean | null;
  summary?: string;
  photoRegions?: ExtractedPhotoRegion[];
}

export function isTallListingScreenshot(width: number, height: number): boolean {
  if (width <= 0 || height <= 0) return false;
  return height / width > 2.2 && height > 2400;
}

/**
 * Pure helper: splits a tall full-page screenshot (e.g. 1366x12748 Idealista capture)
 * into overlapping vertical slices so text and individual photos stay sharp.
 */
export function computeVerticalSlices(
  width: number,
  height: number,
  options?: { maxSlices?: number; targetRatio?: number; overlapRatio?: number }
): VerticalSliceRect[] {
  if (!isTallListingScreenshot(width, height)) {
    return [{ index: 0, sy: 0, sh: height, label: 'completa' }];
  }
  const maxSlices = Math.max(2, options?.maxSlices ?? 8);
  const targetSliceH = Math.max(1200, Math.round(width * (options?.targetRatio ?? 1.75)));
  const overlapPx = Math.round(targetSliceH * (options?.overlapRatio ?? 0.1));

  // If natural slice count fits within maxSlices, walk cleanly top-to-bottom.
  const step = Math.max(400, targetSliceH - overlapPx);
  const estimated = Math.ceil(Math.max(1, height - overlapPx) / step);

  if (estimated <= maxSlices) {
    const slices: VerticalSliceRect[] = [];
    let sy = 0;
    let idx = 0;
    while (sy < height && idx < maxSlices) {
      const sh = Math.min(targetSliceH, height - sy);
      slices.push({
        index: idx,
        sy,
        sh,
        label: idx === 0 ? 'cabecera' : sy + sh >= height ? 'pie' : `tramo-${idx + 1}`,
      });
      if (sy + sh >= height) break;
      sy += step;
      idx += 1;
    }
    return slices;
  }

  // Extremely tall capture: distribute maxSlices evenly across full height with overlap.
  const evenSpan = Math.ceil(height / maxSlices);
  const evenH = Math.min(height, Math.round(evenSpan * 1.1));
  const slices: VerticalSliceRect[] = [];
  for (let i = 0; i < maxSlices; i++) {
    const sy = Math.min(height - Math.min(evenH, height), Math.round(i * evenSpan * 0.96));
    const sh = Math.min(evenH, height - sy);
    slices.push({
      index: i,
      sy,
      sh,
      label: i === 0 ? 'cabecera' : i === maxSlices - 1 ? 'pie' : `tramo-${i + 1}`,
    });
  }
  return slices;
}

function clamp01k(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1000, value));
}

function computeIoU(
  a: [number, number, number, number],
  b: [number, number, number, number]
): number {
  const y1 = Math.max(a[0], b[0]);
  const x1 = Math.max(a[1], b[1]);
  const y2 = Math.min(a[2], b[2]);
  const x2 = Math.min(a[3], b[3]);
  const inter = Math.max(0, y2 - y1) * Math.max(0, x2 - x1);
  if (inter <= 0) return 0;
  const areaA = Math.max(0, a[2] - a[0]) * Math.max(0, a[3] - a[1]);
  const areaB = Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
  const union = areaA + areaB - inter;
  return union > 0 ? inter / union : 0;
}

/**
 * Sanitizes, filters noise, deduplicates overlapping boxes, and orders
 * normalized photo bounding boxes top-to-bottom, left-to-right.
 * Validates aspect ratio in pixel space when image dimensions are supplied so tall
 * full-page Idealista screenshots never drop normal vertical/landscape property photos.
 */
export function normalizePhotoRegions(
  rawRegions: unknown,
  maxCount = 16,
  imageSize?: { width: number; height: number }
): ExtractedPhotoRegion[] {
  if (!Array.isArray(rawRegions)) return [];

  const hasPixels = Boolean(imageSize && imageSize.width > 0 && imageSize.height > 0);
  const candidates: Array<{
    box_2d: [number, number, number, number];
    label: string;
    sliceIndex?: number;
    area: number;
  }> = [];

  for (const item of rawRegions) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as { box_2d?: unknown; label?: unknown; sliceIndex?: unknown };
    if (!Array.isArray(obj.box_2d) || obj.box_2d.length !== 4) continue;
    const [rawY1, rawX1, rawY2, rawX2] = obj.box_2d.map((n) => Number(n));
    if ([rawY1, rawX1, rawY2, rawX2].some((n) => !Number.isFinite(n))) continue;

    const y1 = clamp01k(Math.min(rawY1, rawY2));
    const y2 = clamp01k(Math.max(rawY1, rawY2));
    const x1 = clamp01k(Math.min(rawX1, rawX2));
    const x2 = clamp01k(Math.max(rawX1, rawX2));

    const height = y2 - y1;
    const width = x2 - x1;

    // Skip icons, badges, thin dividers, or full-page boxes
    const minH = hasPixels && imageSize!.height > 3000 ? 15 : 35;
    if (width < 55 || height < minH) continue;
    if (width > 970 && height > 920) continue;

    const ratio = hasPixels
      ? ((width / 1000) * imageSize!.width) / Math.max(1, (height / 1000) * imageSize!.height)
      : width / height;
    if (ratio > 5.5 || ratio < 0.2) continue;

    const label = typeof obj.label === 'string' ? obj.label.trim().slice(0, 40) : '';
    const sliceIndex =
      typeof obj.sliceIndex === 'number' && Number.isInteger(obj.sliceIndex) && obj.sliceIndex >= 0
        ? obj.sliceIndex
        : undefined;
    candidates.push({ box_2d: [y1, x1, y2, x2], label, sliceIndex, area: width * height });
  }

  // Keep larger boxes first when deduplicating heavily overlapping detections inside the same image/slice
  candidates.sort((a, b) => b.area - a.area);
  const kept: ExtractedPhotoRegion[] = [];

  for (const cand of candidates) {
    if (
      kept.some(
        (existing) =>
          (existing.sliceIndex ?? -1) === (cand.sliceIndex ?? -1) &&
          computeIoU(existing.box_2d, cand.box_2d) > 0.65
      )
    ) {
      continue;
    }
    kept.push({
      box_2d: cand.box_2d,
      label: cand.label,
      ...(cand.sliceIndex !== undefined ? { sliceIndex: cand.sliceIndex } : {}),
    });
    if (kept.length >= maxCount) break;
  }

  // Natural reading order: slice order, then top row to bottom row, left to right
  kept.sort((a, b) => {
    const sliceDiff = (a.sliceIndex ?? 0) - (b.sliceIndex ?? 0);
    if (sliceDiff !== 0) return sliceDiff;
    const rowDiff = a.box_2d[0] - b.box_2d[0];
    if (Math.abs(rowDiff) > 40) return rowDiff;
    return a.box_2d[1] - b.box_2d[1];
  });

  return kept;
}

/**
 * Computes pixel crop rectangles from natural image dimensions and normalized regions,
 * applying a tiny inward trim so portal borders rarely leak into the cropped photos.
 */
export function toPixelCropRect(
  region: ExtractedPhotoRegion,
  naturalWidth: number,
  naturalHeight: number
): { sx: number; sy: number; sw: number; sh: number } | null {
  if (naturalWidth < 100 || naturalHeight < 100) return null;
  const [y1, x1, y2, x2] = region.box_2d;
  const rawX = Math.round((x1 / 1000) * naturalWidth);
  const rawY = Math.round((y1 / 1000) * naturalHeight);
  const rawW = Math.round(((x2 - x1) / 1000) * naturalWidth);
  const rawH = Math.round(((y2 - y1) / 1000) * naturalHeight);

  const trimX = rawW > 120 ? Math.min(3, Math.round(rawW * 0.006)) : 0;
  const trimY = rawH > 120 ? Math.min(3, Math.round(rawH * 0.006)) : 0;

  const sx = Math.max(0, rawX + trimX);
  const sy = Math.max(0, rawY + trimY);
  const sw = Math.min(naturalWidth - sx, Math.max(0, rawW - trimX * 2));
  const sh = Math.min(naturalHeight - sy, Math.max(0, rawH - trimY * 2));

  if (sw < 60 || sh < 45) return null;
  return { sx, sy, sw, sh };
}

/**
 * Pure helper: decides where to stamp the INVERSIMEDIA logo badge so it cleanly
 * covers the source portal watermark on ALL extracted photographs.
 */
export function resolveWatermarkPlacement(
  sourcePortal: string | undefined,
  mode: WatermarkMode = 'auto'
): 'center' | 'bottom-right' | 'none' {
  if (mode === 'none') return 'none';
  if (mode === 'center' || mode === 'bottom-right') return mode;
  const portalNorm = String(sourcePortal || '').trim().toLowerCase();
  // Idealista stamps its semi-transparent wordmark dead center on every photo.
  if (portalNorm.includes('idealista')) return 'center';
  // Fotocasa, Pisos.com, Habitaclia, Yaencontre, Milanuncios & others stamp bottom-right.
  return 'bottom-right';
}

/**
 * Pure helper: groups contiguous stacked photo bands and selects ONLY the main
 * bottom vertical gallery (e.g. Idealista's "Fotos" column), skipping:
 *  - the smaller duplicated cover photo at the top of the page
 *  - trailing "Otros anuncios similares" cards below the map
 */
export function selectBottomGalleryBands(
  rawBands: GalleryBand[],
  imageHeight: number,
  options?: { isIdealista?: boolean }
): GalleryBand[] {
  const valid = rawBands.filter((b) => {
    const bw = b.x2 - b.x1;
    const bh = b.y2 - b.y1;
    if (bw < 180 || bh < 160) return false;
    const ratio = bw / Math.max(1, bh);
    return ratio >= 0.4 && ratio <= 3.6;
  });
  if (valid.length === 0) return [];

  const gapThreshold = Math.max(520, Math.round(imageHeight * 0.045));
  const groups: GalleryBand[][] = [[valid[0]]];
  for (let i = 1; i < valid.length; i++) {
    const prev = valid[i - 1];
    const curr = valid[i];
    const gap = curr.y1 - prev.y2;
    if (gap >= gapThreshold) {
      groups.push([curr]);
    } else {
      groups[groups.length - 1].push(curr);
    }
  }

  if (groups.length === 1) {
    return groups[0];
  }

  // Prefer multi-photo groups BELOW a smaller header/hero group (skipping group 0 when it is a top cover photo)
  const isTopHeroGroup = (g: GalleryBand[]) =>
    g.length <= 2 && g[0].y1 < Math.round(imageHeight * 0.16);

  const galleryCandidates = groups.filter((g, idx) => {
    if (idx === 0 && isTopHeroGroup(g) && groups.slice(1).some((other) => other.length >= 2)) {
      return false;
    }
    // Idealista "Otros anuncios similares" sits near the bottom after the map (usually > 68% down the page)
    if (options?.isIdealista && idx >= 2 && g[0].y1 > Math.round(imageHeight * 0.65)) {
      return false;
    }
    return true;
  });

  const pool = galleryCandidates.length > 0 ? galleryCandidates : groups;
  // Pick the richest contiguous stacked photo group (tie-break: earliest below header)
  let best = pool[0];
  for (let i = 1; i < pool.length; i++) {
    if (pool[i].length > best.length) {
      best = pool[i];
    }
  }
  return best;
}

/**
 * Pure helper: turns sampled horizontal row metrics from a tall screenshot into
 * contiguous gallery photo bands (trimming thin card borders and tolerating bright ceilings).
 */
export function computeGalleryBandsFromRowMetrics(
  rows: GalleryRowMetric[],
  imageWidth: number,
  imageHeight: number,
  options?: {
    isIdealista?: boolean;
    maxGapRows?: number;
    minBandHeight?: number;
    minAvgEdgeEnergy?: number;
  }
): ExtractedPhotoRegion[] {
  if (rows.length === 0 || imageWidth < 200 || imageHeight < 400) return [];

  const minRunW = Math.max(180, Math.round(imageWidth * 0.24));
  const maxGapRows = options?.maxGapRows ?? 2;
  const minBandHeight = options?.minBandHeight ?? Math.max(90, Math.round(imageWidth * 0.16));
  const minAvgEdgeEnergy = options?.minAvgEdgeEnergy ?? 6;
  const rawGroups: GalleryRowMetric[][] = [];
  let current: GalleryRowMetric[] = [];

  const flushCurrent = () => {
    if (current.length === 0) return;
    // Trim leading/trailing uniform card drop-shadow rows only (keep smooth bright ceilings!)
    let first = 0;
    let last = current.length - 1;
    while (first < last && current[first].isShadow) first += 1;
    while (last > first && current[last].isShadow) last -= 1;
    const trimmed = current.slice(first, last + 1);
    if (trimmed.length >= 2) {
      const bandH = trimmed[trimmed.length - 1].y - trimmed[0].y;
      const avgEdge =
        trimmed.reduce((sum, r) => sum + r.edgeEnergy, 0) / Math.max(1, trimmed.length);
      if (bandH >= minBandHeight && avgEdge >= minAvgEdgeEnergy) {
        rawGroups.push(trimmed);
      }
    }
    current = [];
  };

  for (const row of rows) {
    const isPhotoRow = row.runWidth >= minRunW && !row.isShadow;
    if (isPhotoRow) {
      if (current.length > 0 && row.y - current[current.length - 1].y > maxGapRows) {
        flushCurrent();
      }
      current.push(row);
    } else if (current.length > 0 && row.y - current[current.length - 1].y > maxGapRows) {
      flushCurrent();
    }
  }
  flushCurrent();

  const rawBands: GalleryBand[] = rawGroups.map((grp) => {
    // Use median-ish bounds from the inner 80% of rows to ignore outer card shadow quirks
    const sliceStart = Math.floor(grp.length * 0.1);
    const sliceEnd = Math.max(sliceStart + 1, Math.ceil(grp.length * 0.9));
    const inner = grp.slice(sliceStart, sliceEnd);
    const x1s = inner.map((r) => r.x1).sort((a, b) => a - b);
    const x2s = inner.map((r) => r.x2).sort((a, b) => a - b);
    const x1 = x1s[Math.max(0, Math.floor(x1s.length * 0.25))];
    const x2 = x2s[Math.min(x2s.length - 1, Math.floor(x2s.length * 0.75))];
    return {
      x1,
      y1: grp[0].y,
      x2,
      y2: grp[grp.length - 1].y,
    };
  });

  const selected = selectBottomGalleryBands(rawBands, imageHeight, options);
  return selected.map((b, idx) => ({
    label: `Foto ${idx + 1}`,
    box_2d: [
      clamp01k((b.y1 / imageHeight) * 1000),
      clamp01k((b.x1 / imageWidth) * 1000),
      clamp01k((b.y2 / imageHeight) * 1000),
      clamp01k((b.x2 / imageWidth) * 1000),
    ],
  }));
}

/**
 * Draws the official INVERSIMEDIA logo badge (#FF9400 + #595959 on crisp white rounded card)
 * directly on top of the cropped photo canvas to completely cover portal watermarks.
 */
function drawInversimediaWatermarkBadge(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  placement: 'center' | 'bottom-right'
): void {
  if (canvasWidth < 80 || canvasHeight < 60) return;

  // Logo native aspect ratio matches InversimediaLogo.tsx viewBox="0 0 404 76"
  const LOGO_ASPECT = 404 / 76;
  const isPortrait = canvasHeight > canvasWidth * 1.05;

  // Sized generously enough to cover 100% of Idealista's center wordmark or corner portal logos
  const targetBadgeW =
    placement === 'center'
      ? Math.round(canvasWidth * (isPortrait ? 0.58 : 0.45))
      : Math.round(canvasWidth * (isPortrait ? 0.38 : 0.28));

  const badgeW = Math.max(120, Math.min(canvasWidth - 16, targetBadgeW));
  const padX = Math.max(8, Math.round(badgeW * 0.055));
  const padY = Math.max(6, Math.round(badgeW * (placement === 'center' ? 0.044 : 0.032)));
  const logoW = badgeW - padX * 2;
  const logoH = logoW / LOGO_ASPECT;
  const badgeH = Math.round(logoH + padY * 2);

  let bx = 0;
  let by = 0;
  if (placement === 'center') {
    bx = Math.round((canvasWidth - badgeW) / 2);
    // Idealista renders its wordmark dead-center (slight optical midpoint around 50%)
    by = Math.round((canvasHeight - badgeH) / 2);
  } else {
    const margin = Math.max(8, Math.round(Math.min(canvasWidth, canvasHeight) * 0.025));
    bx = Math.max(4, canvasWidth - badgeW - margin);
    by = Math.max(4, canvasHeight - badgeH - margin);
  }

  const radius = Math.max(6, Math.round(badgeH * 0.2));

  ctx.save();
  // Opaque white rounded pill container ensures ZERO bleed-through of underlying portal watermark
  ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
  ctx.shadowBlur = Math.max(6, Math.round(badgeH * 0.22));
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.beginPath();
  ctx.moveTo(bx + radius, by);
  ctx.lineTo(bx + badgeW - radius, by);
  ctx.quadraticCurveTo(bx + badgeW, by, bx + badgeW, by + radius);
  ctx.lineTo(bx + badgeW, by + badgeH - radius);
  ctx.quadraticCurveTo(bx + badgeW, by + badgeH, bx + badgeW - radius, by + badgeH);
  ctx.lineTo(bx + radius, by + badgeH);
  ctx.quadraticCurveTo(bx, by + badgeH, bx, by + badgeH - radius);
  ctx.lineTo(bx, by + radius);
  ctx.quadraticCurveTo(bx, by, bx + radius, by);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(212, 173, 81, 0.45)';
  ctx.lineWidth = Math.max(1, badgeH * 0.022);
  ctx.stroke();

  // Scale into exact SVG viewBox coordinates (404 x 76) from src/components/InversimediaLogo.tsx
  const sx = logoW / 404;
  const sy = logoH / 76;
  ctx.translate(bx + padX, by + padY);
  ctx.scale(sx, sy);

  // i dot
  ctx.fillStyle = '#FF9400';
  ctx.beginPath();
  ctx.arc(18, 12, 8, 0, Math.PI * 2);
  ctx.fill();

  // i stem (rounded rect x=9, y=24, w=17, h=46, rx=4)
  ctx.fillStyle = '#595959';
  ctx.beginPath();
  ctx.moveTo(13, 24);
  ctx.lineTo(22, 24);
  ctx.quadraticCurveTo(26, 24, 26, 28);
  ctx.lineTo(26, 66);
  ctx.quadraticCurveTo(26, 70, 22, 70);
  ctx.lineTo(13, 70);
  ctx.quadraticCurveTo(9, 70, 9, 66);
  ctx.lineTo(9, 28);
  ctx.quadraticCurveTo(9, 24, 13, 24);
  ctx.closePath();
  ctx.fill();

  // M mark
  ctx.fillStyle = '#FF9400';
  ctx.beginPath();
  ctx.moveTo(25, 70);
  ctx.lineTo(25, 24);
  ctx.lineTo(39.5, 24);
  ctx.lineTo(52.5, 48.5);
  ctx.lineTo(65.5, 24);
  ctx.lineTo(80, 24);
  ctx.lineTo(80, 70);
  ctx.lineTo(66, 70);
  ctx.lineTo(66, 44.5);
  ctx.lineTo(56.2, 62.5);
  ctx.lineTo(48.8, 62.5);
  ctx.lineTo(39, 44.5);
  ctx.lineTo(39, 70);
  ctx.closePath();
  ctx.fill();

  // INVERSIMEDIA wordmark
  ctx.font = '800 35px Inter, "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#595959';
  ctx.fillText('INVERSI', 102, 55);
  const inversiW = ctx.measureText('INVERSI').width;
  ctx.fillStyle = '#FF9400';
  ctx.fillText('MEDIA', 102 + inversiW, 55);

  ctx.restore();
}

/**
 * Browser-only helper: scans a tall full-page screenshot canvas (e.g. Idealista GoFullPage)
 * to extract exact pixel bounds of every stacked photograph in the bottom "Fotos" gallery,
 * skipping the top hero duplicate and trailing "Otros anuncios similares" cards.
 */
function detectStackedGalleryRegionsFromImage(
  img: HTMLImageElement,
  sourcePortal?: string
): ExtractedPhotoRegion[] {
  const fullW = img.naturalWidth || img.width;
  const fullH = img.naturalHeight || img.height;
  if (!isTallListingScreenshot(fullW, fullH)) return [];

  const sampleScale = fullW > 700 ? 700 / fullW : 1;
  const sw = Math.max(1, Math.round(fullW * sampleScale));
  const sh = Math.max(1, Math.round(fullH * sampleScale));
  const off = document.createElement('canvas');
  off.width = sw;
  off.height = sh;
  const octx = off.getContext('2d');
  if (!octx) return [];
  octx.drawImage(img, 0, 0, sw, sh);

  let data: Uint8ClampedArray;
  try {
    data = octx.getImageData(0, 0, sw, sh).data;
  } catch {
    return [];
  }

  // Main listing column occupies roughly the left 66% on desktop portals (sidebar is on the right)
  const colStart = Math.round(sw * 0.045);
  const colEnd = Math.round(sw * 0.66);
  const rowStep = 1;
  const colStep = 2;

  const findRowRun = (y: number, threshold: number) => {
    const rowOff = y * sw * 4;
    let prevL =
      (data[rowOff + colStart * 4] +
        data[rowOff + colStart * 4 + 1] +
        data[rowOff + colStart * 4 + 2]) /
      3;
    let edgeEnergy = 0;
    let runStart = -1;
    let runEnd = -1;
    let bestW = 0;
    let bestX1 = 0;
    let bestX2 = 0;
    let minLuma = 255;
    let maxLuma = 0;
    let maxSat = 0;

    for (let x = colStart; x < colEnd; x += colStep) {
      const i = rowOff + x * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const l = (r + g + b) / 3;
      if (Math.abs(l - prevL) > 5) edgeEnergy += 1;
      prevL = l;

      const isNonWhite = r < threshold || g < threshold || b < threshold;
      if (isNonWhite) {
        if (l < minLuma) minLuma = l;
        if (l > maxLuma) maxLuma = l;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (sat > maxSat) maxSat = sat;
        if (runStart < 0) {
          runStart = x;
          runEnd = x;
        } else if (x - runEnd <= 5) {
          runEnd = x;
        } else {
          if (runEnd - runStart > bestW) {
            bestW = runEnd - runStart;
            bestX1 = runStart;
            bestX2 = runEnd;
          }
          runStart = x;
          runEnd = x;
        }
      }
    }
    if (runStart >= 0 && runEnd - runStart > bestW) {
      bestW = runEnd - runStart;
      bestX1 = runStart;
      bestX2 = runEnd;
    }

    // Only reject truly uniform neutral card drop-shadows (NOT smooth white ceilings inside photos!)
    const isShadow =
      minLuma >= 220 && maxLuma - minLuma <= 8 && edgeEnergy <= 3 && maxSat <= 5;
    return { runWidth: bestW, x1: bestX1, x2: bestX2, edgeEnergy, isShadow };
  };

  const metrics: GalleryRowMetric[] = [];
  for (let y = 0; y < sh; y += rowStep) {
    const m = findRowRun(y, 249);
    metrics.push({ y, ...m });
  }

  const regions = computeGalleryBandsFromRowMetrics(metrics, sw, sh, {
    isIdealista: String(sourcePortal || '').toLowerCase().includes('idealista'),
    maxGapRows: 2,
    minBandHeight: Math.max(90, Math.round(180 * sampleScale)),
    minAvgEdgeEnergy: 6,
  });

  // Refine each photo band individually:
  // 1) Ignore thin 1px outer card borders to compute tight horizontal bounds (zero white sidebars on portrait photos)
  // 2) Walk cautiously into adjacent bright ceiling/floor rows without leaking into grey card shadows or gaps
  const innerStart = Math.round(sw * 0.052);
  const innerEnd = Math.round(sw * 0.642);
  return regions.map((r) => {
    let y1Px = Math.max(0, Math.round((r.box_2d[0] / 1000) * sh));
    let y2Px = Math.min(sh - 1, Math.round((r.box_2d[2] / 1000) * sh));

    // Re-scan horizontal photo run inside the middle 76% of this band skipping outer card borders
    const syStart = Math.min(y2Px, y1Px + Math.round((y2Px - y1Px) * 0.12));
    const syEnd = Math.max(syStart, y2Px - Math.round((y2Px - y1Px) * 0.12));
    const bandX1s: number[] = [];
    const bandX2s: number[] = [];
    for (let y = syStart; y <= syEnd; y += 2) {
      const ro = y * sw * 4;
      let rs = -1;
      let re = -1;
      let bw = 0;
      let bx1 = 0;
      let bx2 = 0;
      for (let x = innerStart; x < innerEnd; x += 2) {
        const idx = ro + x * 4;
        const rr = data[idx];
        const gg = data[idx + 1];
        const bb = data[idx + 2];
        if (rr < 248 || gg < 248 || bb < 248) {
          if (rs < 0) {
            rs = x;
            re = x;
          } else if (x - re <= 6) {
            re = x;
          } else {
            if (re - rs > bw) {
              bw = re - rs;
              bx1 = rs;
              bx2 = re;
            }
            rs = x;
            re = x;
          }
        }
      }
      if (rs >= 0 && re - rs > bw) {
        bw = re - rs;
        bx1 = rs;
        bx2 = re;
      }
      if (bw >= Math.round(160 * sampleScale)) {
        bandX1s.push(bx1);
        bandX2s.push(bx2);
      }
    }
    bandX1s.sort((a, b) => a - b);
    bandX2s.sort((a, b) => a - b);
    const x1Px =
      bandX1s.length > 0
        ? bandX1s[Math.floor(bandX1s.length * 0.1)]
        : Math.max(0, Math.round((r.box_2d[1] / 1000) * sw));
    const x2Px =
      bandX2s.length > 0
        ? bandX2s[Math.min(bandX2s.length - 1, Math.floor(bandX2s.length * 0.9))]
        : Math.min(sw - 1, Math.round((r.box_2d[3] / 1000) * sw));

    const hasPhotoPixels = (yy: number): boolean => {
      if (yy < 0 || yy >= sh) return false;
      const ro = yy * sw * 4;
      let nonPure = 0;
      let total = 0;
      let minLuma = 255;
      let maxLuma = 0;
      let maxSat = 0;
      let edges = 0;
      let prevL = -1;
      for (let x = x1Px + 6; x < x2Px - 6; x += 4) {
        const idx = ro + x * 4;
        const rr = data[idx];
        const gg = data[idx + 1];
        const bb = data[idx + 2];
        const l = (rr + gg + bb) / 3;
        if (prevL >= 0 && Math.abs(l - prevL) > 5) edges += 1;
        prevL = l;
        total += 1;
        if (rr < 251 || gg < 251 || bb < 251) {
          nonPure += 1;
          if (l < minLuma) minLuma = l;
          if (l > maxLuma) maxLuma = l;
          const sat = Math.max(rr, gg, bb) - Math.min(rr, gg, bb);
          if (sat > maxSat) maxSat = sat;
        }
      }
      const isFlatShadow =
        minLuma >= 220 && maxLuma - minLuma <= 8 && edges <= 3 && maxSat <= 5;
      return !isFlatShadow && total > 0 && nonPure / total > 0.65;
    };

    // Walk up/down cautiously (only a few scaled px) while row clearly belongs to the photo frame
    const maxExpand = Math.round(160 * sampleScale);
    for (let step = 1; step <= maxExpand; step++) {
      if (y1Px - 1 < 0 || !hasPhotoPixels(y1Px - 1)) break;
      y1Px -= 1;
    }
    for (let step = 1; step <= maxExpand; step++) {
      if (y2Px + 1 >= sh || !hasPhotoPixels(y2Px + 1)) break;
      y2Px += 1;
    }

    return {
      label: r.label,
      box_2d: [
        clamp01k((y1Px / sh) * 1000),
        clamp01k((x1Px / sw) * 1000),
        clamp01k((y2Px / sh) * 1000),
        clamp01k((x2Px / sw) * 1000),
      ],
    };
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.round((base64.length * 3) / 4);
}

/**
 * Browser-only helper: prepares ANY listing screenshot (including very tall 1366x12748
 * full-page captures from Idealista, Fotocasa, Pisos.com, etc.) WITHOUT hitting the
 * 420 KB Firestore proof limit. Produces overlapping vertical slices when tall so AI OCR
 * and photo-region detection remain accurate on every section.
 */
export async function prepareListingScreenshotFile(
  file: File
): Promise<PreparedListingScreenshot> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecciona o pega un archivo de imagen válido (PNG, JPG o WebP).');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('La imagen supera el máximo de 25 MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('El archivo no contiene una imagen válida.'));
    el.src = rawDataUrl;
  });

  const origW = img.naturalWidth || img.width || 1;
  const origH = img.naturalHeight || img.height || 1;
  const maxW = 1280;
  const scale = origW > maxW ? maxW / origW : 1;
  const targetW = Math.max(1, Math.round(origW * scale));
  const targetH = Math.max(1, Math.round(origH * scale));
  const tall = isTallListingScreenshot(targetW, targetH);

  // Full-resolution canvas kept client-side for crisp photo cropping (raised cap for 14k+ Idealista captures)
  const MAX_CANVAS_H = 18000;
  const safeScale = targetH > MAX_CANVAS_H ? MAX_CANVAS_H / targetH : 1;
  const cw = Math.max(1, Math.round(targetW * safeScale));
  const ch = Math.max(1, Math.round(targetH * safeScale));

  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = cw;
  fullCanvas.height = ch;
  const fullCtx = fullCanvas.getContext('2d');
  if (!fullCtx) {
    throw new Error('Tu navegador no permite preparar la captura.');
  }
  fullCtx.fillStyle = '#ffffff';
  fullCtx.fillRect(0, 0, cw, ch);
  fullCtx.drawImage(img, 0, 0, cw, ch);

  const fullDataUrl = fullCanvas.toDataURL('image/jpeg', tall ? 0.78 : 0.85);

  if (!tall) {
    return {
      dataUrl: fullDataUrl,
      width: cw,
      height: ch,
      sizeBytes: estimateDataUrlBytes(fullDataUrl),
      isTall: false,
      slices: [],
    };
  }

  // Generate crisp overlapping vertical slices for the AI to read text + locate photos accurately
  const sliceRects = computeVerticalSlices(cw, ch, { maxSlices: 8, targetRatio: 1.75, overlapRatio: 0.1 });
  const slices: PreparedListingScreenshot['slices'] = [];
  for (const sr of sliceRects) {
    const sliceW = Math.min(cw, 1080);
    const sliceScale = sliceW / cw;
    const sliceH = Math.max(1, Math.round(sr.sh * sliceScale));
    const sc = document.createElement('canvas');
    sc.width = sliceW;
    sc.height = sliceH;
    const sctx = sc.getContext('2d');
    if (!sctx) continue;
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, sliceW, sliceH);
    sctx.drawImage(fullCanvas, 0, sr.sy, cw, sr.sh, 0, 0, sliceW, sliceH);
    const sliceDataUrl = sc.toDataURL('image/jpeg', 0.72);
    slices.push({
      index: sr.index,
      label: sr.label,
      sy: sr.sy,
      sh: sr.sh,
      dataUrl: sliceDataUrl,
    });
  }

  return {
    dataUrl: fullDataUrl,
    width: cw,
    height: ch,
    sizeBytes: estimateDataUrlBytes(fullDataUrl),
    isTall: true,
    slices,
  };
}

/**
 * Browser-only helper: stamps the INVERSIMEDIA logo over any standalone photo data URL
 * (used for manually uploaded photos or photos extracted from any portal).
 */
export async function stampInversimediaWatermarkOnDataUrl(
  dataUrl: string,
  options?: { sourcePortal?: string; watermarkMode?: WatermarkMode; quality?: number }
): Promise<string> {
  if (typeof document === 'undefined' || !dataUrl) return dataUrl;
  const placement = resolveWatermarkPlacement(options?.sourcePortal, options?.watermarkMode ?? 'auto');
  if (placement === 'none') return dataUrl;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo cargar la imagen para aplicar el logo.'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0);
  drawInversimediaWatermarkBadge(ctx, canvas.width, canvas.height, placement);
  return canvas.toDataURL('image/jpeg', options?.quality ?? 0.84);
}

/**
 * Browser-only helper: crops each detected photo region from a full-page listing screenshot
 * (or from one of its vertical slices) into an individual compressed JPEG data URL.
 * For Idealista / tall vertical galleries, also runs deterministic pixel-band detection
 * over the bottom "Fotos" column (skipping the duplicated top hero photo and "Otros anuncios similares")
 * so ALL photos are captured — never just 2 — and stamps the INVERSIMEDIA logo over portal watermarks.
 */
export async function cropPhotoRegionsFromDataUrl(
  screenshotDataUrl: string,
  rawRegions: unknown,
  options?: {
    maxWidth?: number;
    quality?: number;
    maxCount?: number;
    slices?: Array<{ index: number; sy: number; sh: number; dataUrl: string }>;
    sourcePortal?: string;
    watermarkMode?: WatermarkMode;
  }
): Promise<CroppedListingPhoto[]> {
  if (typeof document === 'undefined') {
    return [];
  }

  const maxWidth = options?.maxWidth ?? 960;
  const quality = options?.quality ?? 0.84;
  const maxCount = options?.maxCount ?? 30;
  const watermarkPlacement = resolveWatermarkPlacement(
    options?.sourcePortal,
    options?.watermarkMode ?? 'auto'
  );
  const slicesByIndex = new Map<number, { sy: number; sh: number; dataUrl: string }>();
  for (const s of options?.slices || []) {
    slicesByIndex.set(s.index, s);
  }

  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la captura para recortar fotos.'));
      el.src = src;
    });

  const baseImg = await loadImage(screenshotDataUrl);
  const fullW = baseImg.naturalWidth;
  const fullH = baseImg.naturalHeight;

  const isIdealista = String(options?.sourcePortal || '').toLowerCase().includes('idealista');
  const aiRegions = normalizePhotoRegions(rawRegions, maxCount, {
    width: fullW,
    height: fullH,
  });

  // For Idealista or ultra-tall full-page captures where AI only caught a few photos,
  // run deterministic bottom-gallery band detection (skips duplicated top cover photo!).
  let detectedGalleryRegions: ExtractedPhotoRegion[] = [];
  if (isTallListingScreenshot(fullW, fullH) && (isIdealista || aiRegions.length <= 3)) {
    detectedGalleryRegions = detectStackedGalleryRegionsFromImage(baseImg, options?.sourcePortal);
  }

  const useDetectedGallery =
    detectedGalleryRegions.length >= 2 &&
    (isIdealista || detectedGalleryRegions.length > aiRegions.length);

  const regions = useDetectedGallery
    ? detectedGalleryRegions.slice(0, maxCount)
    : aiRegions;

  if (regions.length === 0) return [];

  const results: CroppedListingPhoto[] = [];

  for (let idx = 0; idx < regions.length; idx++) {
    const region = regions[idx];
    const slice =
      !useDetectedGallery && region.sliceIndex !== undefined
        ? slicesByIndex.get(region.sliceIndex)
        : undefined;

    let rect: { sx: number; sy: number; sw: number; sh: number } | null = null;
    if (slice) {
      const local = toPixelCropRect(region, fullW, slice.sh);
      if (local) {
        rect = {
          sx: local.sx,
          sy: Math.max(0, Math.min(fullH - 1, slice.sy + local.sy)),
          sw: local.sw,
          sh: Math.min(fullH - Math.max(0, slice.sy + local.sy), local.sh),
        };
      }
    } else {
      rect = toPixelCropRect(region, fullW, fullH);
    }
    if (!rect || rect.sw < 60 || rect.sh < 45) continue;

    // Deduplicate identical crops overlapping across adjacent vertical slices
    if (
      results.some((existing) => {
        const meta = (existing as CroppedListingPhoto & { _rect?: typeof rect })._rect;
        if (!meta) return false;
        const y1 = Math.max(meta.sy, rect!.sy);
        const x1 = Math.max(meta.sx, rect!.sx);
        const y2 = Math.min(meta.sy + meta.sh, rect!.sy + rect!.sh);
        const x2 = Math.min(meta.sx + meta.sw, rect!.sx + rect!.sw);
        const inter = Math.max(0, y2 - y1) * Math.max(0, x2 - x1);
        if (inter <= 0) return false;
        const union = meta.sw * meta.sh + rect!.sw * rect!.sh - inter;
        return union > 0 && inter / union > 0.55;
      })
    ) {
      continue;
    }

    const scale = rect.sw > maxWidth ? maxWidth / rect.sw : 1;
    const width = Math.max(1, Math.round(rect.sw * scale));
    const height = Math.max(1, Math.round(rect.sh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(baseImg, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, width, height);

    // Stamp INVERSIMEDIA logo badge over portal watermark on ALL portals
    if (watermarkPlacement !== 'none') {
      drawInversimediaWatermarkBadge(ctx, width, height, watermarkPlacement);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const photo: CroppedListingPhoto & { _rect?: typeof rect } = {
      id: `crop-${Date.now().toString(36)}-${idx}`,
      name: region.label ? `${region.label}` : `Foto ${results.length + 1}`,
      dataUrl,
      width,
      height,
      sizeBytes: estimateDataUrlBytes(dataUrl),
      _rect: rect,
    };
    results.push(photo);
  }

  return results.map(({ id, name, dataUrl, width, height, sizeBytes }) => ({
    id,
    name,
    dataUrl,
    width,
    height,
    sizeBytes,
  }));
}

