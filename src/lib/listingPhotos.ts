import JSZip from 'jszip';

const SUPPORTED_IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif)$/i;

export function isSupportedPhotoFileName(name: string): boolean {
  const clean = (name || '').trim();
  if (!clean) return false;
  if (clean.includes('__MACOSX/') || /(^|\/)\._/.test(clean)) return false;
  return SUPPORTED_IMAGE_EXT_RE.test(clean);
}

export function inferImageMimeType(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

export async function extractImagesFromZipFile(
  zipFile: File,
  maxImages = 30
): Promise<{ files: File[]; skippedCount: number }> {
  const buffer = await zipFile.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const candidates = Object.values(zip.files)
    .filter((entry) => !entry.dir && isSupportedPhotoFileName(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  const files: File[] = [];
  let skippedCount = 0;

  for (const entry of candidates) {
    if (files.length >= maxImages) {
      skippedCount += 1;
      continue;
    }
    try {
      const blob = await entry.async('blob');
      const baseName = entry.name.split('/').pop() || `foto-${files.length + 1}.jpg`;
      const mimeType =
        blob.type && blob.type.startsWith('image/')
          ? blob.type
          : inferImageMimeType(baseName);
      files.push(new File([blob], baseName, { type: mimeType }));
    } catch {
      skippedCount += 1;
    }
  }

  return { files, skippedCount };
}
