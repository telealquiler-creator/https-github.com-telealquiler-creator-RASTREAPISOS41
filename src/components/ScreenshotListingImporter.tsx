import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  ExternalLink,
  FileText,
  Images,
  Loader2,
  ScanSearch,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { compressScreenshotFile } from '../lib/verifications';
import {
  type CroppedListingPhoto,
  type ExtractedScreenshotPayload,
  type PreparedListingScreenshot,
  type WatermarkMode,
  cropPhotoRegionsFromDataUrl,
  prepareListingScreenshotFile,
  stampInversimediaWatermarkOnDataUrl,
} from '../lib/screenshotPhotoCrop';
import {
  loadLocalQualitiesCatalog,
  reconcileAndUpsertQualities,
  saveLocalQualitiesCatalog,
  upsertQualitiesToFirestore,
} from '../lib/propertyQualities';

export type ExtractApplyMode = 'both' | 'data' | 'photos';

export const GOFULLPAGE_CHROME_STORE_URL =
  'https://chromewebstore.google.com/detail/gofullpage-full-page-scre/fdpohaocaechififmbbbbbknoalclacl';

export function GoFullPageGuide({
  variant = 'gold',
  compact = false,
}: {
  variant?: 'blue' | 'gold';
  compact?: boolean;
}) {
  const isGold = variant === 'gold';
  const wrapCls = isGold
    ? 'border-[#D4AD51]/50 bg-white text-[#473a15]'
    : 'border-[#7dd3fc] bg-white text-[#0f2942]';
  const linkCls = isGold
    ? 'bg-[#111317] text-[#F5D78E] hover:bg-[#23262e]'
    : 'bg-[#06143d] text-white hover:bg-[#102766]';

  return (
    <div
      data-testid="gofullpage-guide"
      className={`rounded-xl border px-3.5 py-2.5 text-[11.5px] leading-snug ${wrapCls}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-extrabold">
          Requisito para agentes: instala la extensión <span className="underline">GoFullPage</span> en Chrome
        </p>
        <a
          href={GOFULLPAGE_CHROME_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-extrabold transition-colors ${linkCls}`}
        >
          <span>Instalar GoFullPage</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
      {!compact && (
        <p className="mt-1 text-[11px] text-[#475569]">
          <strong>1.</strong> Abre la web del anuncio y pulsa el icono de <strong>GoFullPage</strong> (captura la página entera, datos y fotos).{' '}
          <strong>2.</strong> En la captura, haz clic derecho → <strong>«Copiar imagen»</strong> (o descarga el PNG).{' '}
          <strong>3.</strong> Pon el cursor en la <strong>celda en blanco</strong> de abajo y pulsa <strong>Ctrl+V</strong>.
        </p>
      )}
    </div>
  );
}

const SUPPORTED_PORTALS = [
  'Idealista',
  'Fotocasa',
  'Pisos.com',
  'Milanuncios',
  'Yaencontre',
  'Habitaclia',
  'Wallapop',
] as const;

interface ScreenshotListingImporterProps {
  title?: string;
  description?: string;
  variant?: 'blue' | 'gold';
  enableGlobalPaste?: boolean;
  showGoFullPageGuide?: boolean;
  onApplyExtracted: (payload: {
    data: ExtractedScreenshotPayload;
    photos: CroppedListingPhoto[];
    mode?: ExtractApplyMode;
    newlyCreatedQualities?: string[];
    canonicalFeatures?: string[];
  }) => void;
}

function dataUrlToImageFile(dataUrl: string, name = 'captura-pegada.png'): File | null {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return null;
  try {
    const mime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    const binary = atob(match[2].replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], name, { type: mime });
  } catch {
    return null;
  }
}

function isImageLikeFile(file: File | null | undefined): file is File {
  if (!file) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name || '');
}

function extractImageFromDataTransfer(dt: DataTransfer | null | undefined): File | null {
  if (!dt) return null;

  // 1. Standard clipboard items
  if (dt.items && dt.items.length > 0) {
    for (const item of Array.from(dt.items)) {
      if (item.kind === 'file') {
        const f = item.getAsFile();
        if (isImageLikeFile(f)) return f;
      }
    }
  }

  // 2. Fallback: clipboardData.files (some browsers/extensions populate files instead of items)
  if (dt.files && dt.files.length > 0) {
    for (const f of Array.from(dt.files)) {
      if (isImageLikeFile(f)) return f;
    }
  }

  // 3. HTML snippet containing <img src="data:image/...">
  const html = dt.getData?.('text/html') || '';
  if (html) {
    const dataImgMatch = html.match(/src=["'](data:image\/(?:png|jpeg|jpg|webp|gif);base64,[^"']+)["']/i);
    if (dataImgMatch?.[1]) {
      const f = dataUrlToImageFile(dataImgMatch[1], 'captura-html.png');
      if (f) return f;
    }
  }

  // 4. Plain text data URL
  const text = (dt.getData?.('text/plain') || '').trim();
  if (text.startsWith('data:image/')) {
    const f = dataUrlToImageFile(text, 'captura-url.png');
    if (f) return f;
  }

  return null;
}

export function ScreenshotListingImporter({
  title = 'Alta desde anuncio con captura completa (IA · solo agentes)',
  description = 'Compatible con Idealista, Fotocasa, Pisos.com, Milanuncios, Yaencontre, Habitaclia y Wallapop. Captura toda la página con GoFullPage, pega la imagen en la celda en blanco y carga sus datos, contacto del propietario y fotografías.',
  variant = 'gold',
  enableGlobalPaste = true,
  showGoFullPageGuide = true,
  onApplyExtracted,
}: ScreenshotListingImporterProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const manualPhotosRef = useRef<HTMLInputElement | null>(null);
  const pasteZoneRef = useRef<HTMLDivElement | null>(null);

  const [screenshotDataUrl, setScreenshotDataUrl] = useState('');
  const [screenshotSlices, setScreenshotSlices] = useState<PreparedListingScreenshot['slices']>([]);
  const [screenshotMeta, setScreenshotMeta] = useState<{ width: number; height: number; isTall: boolean } | null>(null);
  const [screenshotName, setScreenshotName] = useState('');
  const [analyzingMode, setAnalyzingMode] = useState<ExtractApplyMode | null>(null);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [agencyWarning, setAgencyWarning] = useState(false);
  const [detectedPortal, setDetectedPortal] = useState('');
  const [extractedData, setExtractedData] = useState<ExtractedScreenshotPayload | null>(null);
  const [extractedPhotos, setExtractedPhotos] = useState<CroppedListingPhoto[]>([]);
  const [appliedCount, setAppliedCount] = useState<number | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [pasteFocused, setPasteFocused] = useState(false);
  const [watermarkMode, setWatermarkMode] = useState<WatermarkMode>('auto');

  const analyzing = analyzingMode !== null;

  const handleFile = useCallback(async (file: File) => {
    const isImg = isImageLikeFile(file);
    if (!isImg) {
      setError('Sube o pega una imagen válida (PNG, JPG o WEBP).');
      return;
    }
    setError('');
    setSummary('');
    setAgencyWarning(false);
    setDetectedPortal('');
    setAppliedCount(null);
    setExtractedPhotos([]);
    setExtractedData(null);
    try {
      const prepared = await prepareListingScreenshotFile(file);
      setScreenshotDataUrl(prepared.dataUrl);
      setScreenshotSlices(prepared.slices);
      setScreenshotMeta({ width: prepared.width, height: prepared.height, isTall: prepared.isTall });
      setScreenshotName(file.name || 'captura-anuncio.png');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo preparar la captura.'
      );
    }
  }, []);

  useEffect(() => {
    if (!enableGlobalPaste) return;
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (pasteZoneRef.current && target && pasteZoneRef.current.contains(target)) {
        return;
      }
      const isTextField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      const imageFile = extractImageFromDataTransfer(event.clipboardData);
      if (imageFile) {
        if (!isTextField) event.preventDefault();
        void handleFile(imageFile);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [enableGlobalPaste, handleFile]);

  const handleAnalyze = async (mode: ExtractApplyMode = 'both') => {
    if (!screenshotDataUrl || analyzing) return;
    setAnalyzingMode(mode);
    setError('');
    setSummary('');
    setAgencyWarning(false);
    try {
      const bodyPayload =
        screenshotSlices.length > 0
          ? {
              slices: screenshotSlices.map((s) => ({
                index: s.index,
                label: s.label,
                dataUrl: s.dataUrl,
              })),
            }
          : { imageDataUrl: screenshotDataUrl };
      const res = await fetch('/api/extract-property-from-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: ExtractedScreenshotPayload;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(
          json.error ||
            'No se pudo analizar la captura. Puedes completar los campos manualmente.'
        );
        return;
      }

      const data = json.data;
      if (data.sourcePortal) setDetectedPortal(data.sourcePortal);

      let cropped: CroppedListingPhoto[] = [];
      if (mode === 'both' || mode === 'photos') {
        try {
          cropped = await cropPhotoRegionsFromDataUrl(
            screenshotDataUrl,
            data.photoRegions,
            {
              maxWidth: 960,
              quality: 0.84,
              maxCount: 30,
              slices: screenshotSlices.length > 0 ? screenshotSlices : undefined,
              sourcePortal: data.sourcePortal,
              watermarkMode,
            }
          );
        } catch {
          cropped = [];
        }
      }

      // Reconcile extracted featuresList into the shared deduplicated "denominador común" catalog
      let newlyCreatedQualities: string[] = [];
      let mergedQualitiesCount = 0;
      let canonicalFeatures: string[] = Array.isArray(data.featuresList) ? data.featuresList : [];
      if (mode !== 'photos' && Array.isArray(data.featuresList) && data.featuresList.length > 0) {
        const currentCatalog = loadLocalQualitiesCatalog();
        const reconciled = reconcileAndUpsertQualities(
          currentCatalog,
          data.featuresList,
          data.sourcePortal || 'Otro'
        );
        saveLocalQualitiesCatalog(reconciled.nextCatalog);
        newlyCreatedQualities = reconciled.newlyCreated.map((q) => q.canonicalName);
        mergedQualitiesCount = reconciled.mergedCount;
        canonicalFeatures = reconciled.canonicalLabels;
        if (reconciled.newlyCreated.length > 0 || reconciled.matchedRecords.length > 0) {
          void upsertQualitiesToFirestore([
            ...reconciled.newlyCreated,
            ...reconciled.matchedRecords,
          ]).catch(() => {
            // Keep local catalog update when offline/unauthenticated
          });
        }
      }

      setExtractedData({ ...data, featuresList: canonicalFeatures });
      if (mode === 'both' || mode === 'photos') {
        setExtractedPhotos(cropped);
        setAppliedCount(cropped.length);
      }
      if (mode !== 'photos') {
        setAgencyWarning(data.isParticular === false);
      }

      onApplyExtracted({
        data: mode === 'photos' ? {} : { ...data, featuresList: canonicalFeatures },
        photos: mode === 'data' ? extractedPhotos : cropped,
        mode,
        newlyCreatedQualities,
        canonicalFeatures,
      });

      const portalLabel = data.sourcePortal ? ` [${data.sourcePortal}]` : '';
      const watermarkHint =
        watermarkMode === 'none'
          ? ''
          : ' Logo INVERSIMEDIA aplicado sobre la marca de agua.';
      const qualityHintParts: string[] = [];
      if (newlyCreatedQualities.length > 0) {
        qualityHintParts.push(
          `+${newlyCreatedQualities.length} calidad${newlyCreatedQualities.length === 1 ? '' : 'es'} nueva${newlyCreatedQualities.length === 1 ? '' : 's'} creada${newlyCreatedQualities.length === 1 ? '' : 's'} en la BD`
        );
      }
      if (mergedQualitiesCount > 0) {
        qualityHintParts.push(
          `${mergedQualitiesCount} repetida${mergedQualitiesCount === 1 ? '' : 's'} fusionada${mergedQualitiesCount === 1 ? '' : 's'}`
        );
      }
      const qualityHint = qualityHintParts.length > 0 ? ` (${qualityHintParts.join(', ')}).` : '';

      if (mode === 'photos') {
        setSummary(
          cropped.length > 0
            ? `Se extrajeron y cargaron ${cropped.length} fotografía${cropped.length === 1 ? '' : 's'} desde la galería${portalLabel}.${watermarkHint}`
            : `No se detectaron fotos separables en esta captura${portalLabel}. Puedes subirlas manualmente debajo.`
        );
      } else if (mode === 'data') {
        const contactHint = data.phoneFull
          ? ` Teléfono detectado: ${data.phoneFull}.`
          : '';
        setSummary(
          `${data.summary || 'Datos cargados en el formulario'}${portalLabel}.${contactHint}${qualityHint}`
        );
      } else {
        const parts: string[] = [];
        if (data.summary) parts.push(`${data.summary}${portalLabel}`);
        if (data.phoneFull) parts.push(`Tel. detectado: ${data.phoneFull}.`);
        if (qualityHint) parts.push(qualityHint.trim());
        parts.push(
          cropped.length > 0
            ? `${cropped.length} foto${cropped.length === 1 ? '' : 's'} separada${cropped.length === 1 ? '' : 's'} añadida${cropped.length === 1 ? '' : 's'} a la ficha.${watermarkHint}`
            : 'Datos rellenados. No se detectaron fotos recortables en esta captura; puedes subirlas aparte.'
        );
        setSummary(parts.join(' '));
      }
    } catch {
      setError('Error de conexión al analizar la captura.');
    } finally {
      setAnalyzingMode(null);
    }
  };

  const handleRemovePhoto = (id: string) => {
    const next = extractedPhotos.filter((p) => p.id !== id);
    setExtractedPhotos(next);
    setAppliedCount(next.length);
    onApplyExtracted({ data: extractedData || {}, photos: next, mode: 'photos' });
  };

  const handleAddManualPhotos = async (files: File[]) => {
    if (files.length === 0) return;
    const added: CroppedListingPhoto[] = [];
    for (const file of files.slice(0, 12)) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const compressed = await compressScreenshotFile(file);
        const brandedUrl =
          watermarkMode === 'none'
            ? compressed.dataUrl
            : await stampInversimediaWatermarkOnDataUrl(compressed.dataUrl, {
                sourcePortal: detectedPortal,
                watermarkMode,
              });
        added.push({
          id: `man-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: (file.name || 'Foto').slice(0, 80),
          dataUrl: brandedUrl,
          width: compressed.width,
          height: compressed.height,
          sizeBytes: compressed.sizeBytes,
        });
      } catch {
        // ignore invalid file
      }
    }
    if (added.length > 0) {
      const next = [...extractedPhotos, ...added].slice(0, 30);
      setExtractedPhotos(next);
      setAppliedCount(next.length);
      onApplyExtracted({ data: extractedData || {}, photos: next, mode: 'photos' });
    }
  };

  const isGold = variant === 'gold';
  const boxCls = isGold
    ? 'border-[#D4AD51]/60 bg-[#FAF7EE]'
    : 'border-[#bfdbfe] bg-[#eff6ff]/70';
  const iconCls = isGold ? 'text-[#A68329]' : 'text-[#0073b7]';
  const uploadBtnCls = isGold
    ? 'border-[#D4AD51]/60 bg-white text-[#6B5416] hover:bg-[#f4ecd5]'
    : 'border-[#0073b7]/30 bg-white text-[#0073b7] hover:bg-[#e0f2fe]';
  const primaryBtnCls = isGold
    ? 'bg-[#111317] text-[#F5D78E] hover:bg-[#23262e]'
    : 'bg-[#06143d] text-white hover:bg-[#0f2342]';

  const handlePasteFromClipboardEvent = useCallback(
    (event: React.ClipboardEvent<HTMLDivElement>) => {
      const imageFile = extractImageFromDataTransfer(event.clipboardData);
      if (imageFile) {
        event.preventDefault();
        event.stopPropagation();
        void handleFile(imageFile);
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      const plainText = (event.clipboardData?.getData('text/plain') || '').trim();
      const htmlText = (event.clipboardData?.getData('text/html') || '').trim();
      if (/gofullpage/i.test(plainText) || /gofullpage/i.test(htmlText)) {
        setError(
          'Has pegado el enlace/texto de GoFullPage, no la imagen PNG. En GoFullPage haz clic derecho sobre la captura → «Copiar imagen» y pulsa Ctrl+V en la celda en blanco, o descarga el PNG y usa «Añadir captura».'
        );
      } else if (htmlText && /<img\s/i.test(htmlText)) {
        setError(
          'Se copió el enlace de una imagen en lugar de la imagen real. Haz clic derecho sobre la imagen → «Copiar imagen», o usa «Añadir captura».'
        );
      } else if (plainText) {
        setError(
          'En el portapapeles hay texto, no una imagen. Copia la captura como imagen (GoFullPage → clic derecho «Copiar imagen» o Win+Mayús+S) y pulsa Ctrl+V.'
        );
      } else {
        setError(
          'No se detectó ninguna imagen en el portapapeles. Copia una captura y pulsa Ctrl+V, o usa el botón «Añadir captura».'
        );
      }
    },
    [handleFile]
  );

  const handleReadClipboardButton = useCallback(async () => {
    setError('');
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.read === 'function') {
      try {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imageType = item.types.find((t) => t.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const ext = imageType.split('/')[1]?.replace('jpeg', 'jpg') || 'png';
            const file = new File([blob], `captura-pegada.${ext}`, { type: imageType });
            await handleFile(file);
            return;
          }
        }
        setError(
          'No hay ninguna imagen en el portapapeles ahora mismo. Copia la captura primero y vuelve a pulsar «Pegar» o Ctrl+V.'
        );
        return;
      } catch {
        // Permission denied in iframe or browser requires direct Ctrl+V
      }
    }
    pasteZoneRef.current?.focus();
    setError(
      'Tu navegador requiere pegar manualmente: el cursor ya está dentro de la celda, pulsa Ctrl+V (o botón derecho → Pegar) o usa «Añadir captura».'
    );
  }, [handleFile]);

  return (
    <div
      data-testid="screenshot-listing-importer"
      data-tour="ms-owner-screenshot-importer"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsDraggingOver(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) void handleFile(dropped);
      }}
      className={`rounded-2xl border p-4 sm:p-5 transition-colors ${boxCls} ${
        isDraggingOver ? 'ring-2 ring-[#D4AD51]' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#111317] sm:text-sm">
            <ScanSearch className={`h-4 w-4 shrink-0 ${iconCls}`} aria-hidden="true" />
            <span>{title}</span>
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#475569]">
            {description}
          </p>
          {/* Compatible portals strip */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {SUPPORTED_PORTALS.map((portal) => {
              const isDetected =
                detectedPortal.toLowerCase() === portal.toLowerCase();
              return (
                <span
                  key={portal}
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                    isDetected
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : isGold
                      ? 'border-[#D4AD51]/40 bg-white/80 text-[#6B5416]'
                      : 'border-blue-200 bg-white/80 text-blue-800'
                  }`}
                >
                  {portal}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="screenshot-importer-paste-btn"
            onClick={() => void handleReadClipboardButton()}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-extrabold transition-colors ${uploadBtnCls}`}
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pegar captura</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void handleFile(f);
            }}
          />
          <button
            type="button"
            data-testid="screenshot-importer-upload-btn"
            onClick={() => inputRef.current?.click()}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-extrabold transition-colors ${uploadBtnCls}`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{screenshotDataUrl ? 'Cambiar captura' : 'Añadir captura'}</span>
          </button>
        </div>
      </div>

      {/* GoFullPage Chrome extension guide (essential for full-page captures) */}
      {showGoFullPageGuide && (
        <div className="mt-3">
          <GoFullPageGuide variant={variant} />
        </div>
      )}

      {/* Real white paste cell styled like an input: blinking cursor + Ctrl+V + right-click Paste enabled even for pure PNG images */}
      <div className="mt-3 rounded-xl border-2 border-dashed border-[#D4AD51]/80 bg-white p-3.5 transition-all">
        <div
          ref={pasteZoneRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="false"
          aria-label="METE EL CURSOR DENTRO DE ESTA CELDA Y PEGA LA IMAGEN"
          data-testid="screenshot-importer-paste-cell"
          data-placeholder={
            screenshotDataUrl
              ? 'METE EL CURSOR AQUÍ Y PEGA OTRA IMAGEN (REEMPLAZA LA ACTUAL)'
              : 'METE EL CURSOR DENTRO DE ESTA CELDA Y PEGA LA IMAGEN'
          }
          spellCheck={false}
          onFocus={() => setPasteFocused(true)}
          onBlur={() => setPasteFocused(false)}
          onPaste={handlePasteFromClipboardEvent}
          onInput={(e) => {
            const el = e.currentTarget;
            const img = el.querySelector('img');
            if (img?.src && img.src.startsWith('data:image/')) {
              const f = dataUrlToImageFile(img.src, 'captura-pegada.png');
              el.innerHTML = '';
              if (f) {
                void handleFile(f);
                return;
              }
            }
            if (el.textContent) {
              el.textContent = '';
            }
          }}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
              return;
            }
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
            }
          }}
          className={`flex h-12 w-full cursor-text items-center overflow-hidden rounded-lg border-2 bg-white px-4 text-sm font-extrabold tracking-wide text-[#dc2626] caret-[#dc2626] outline-none transition-colors empty:before:pointer-events-none empty:before:text-[#dc2626] empty:before:content-[attr(data-placeholder)] ${
            pasteFocused
              ? 'border-[#dc2626] ring-2 ring-[#dc2626]/25'
              : isGold
              ? 'border-[#dc2626]/70 hover:border-[#dc2626]'
              : 'border-[#0073b7]/80 hover:border-[#0073b7]'
          }`}
        />
        <p className="mt-1.5 text-[11px] font-medium text-[#64748b]">
          {pasteFocused
            ? 'Cursor dentro de la celda: pulsa Ctrl+V (o botón derecho del ratón → Pegar).'
            : 'Haz clic en la celda superior, pulsa Ctrl+V o botón derecho → Pegar, arrastra el PNG/JPG o usa «Añadir captura».'}
        </p>
      </div>

      {screenshotDataUrl && (
        <div className="mt-3.5 space-y-3 rounded-xl border border-black/10 bg-white p-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <img
              src={screenshotDataUrl}
              alt="Vista previa de la captura completa del anuncio"
              className="h-24 w-36 shrink-0 rounded-lg border border-black/10 object-cover object-top"
            />
            <div className="min-w-0 flex-1 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-extrabold text-[#111317]">
                  {screenshotName || 'Captura cargada'}
                </p>
                {detectedPortal && (
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    {detectedPortal}
                  </span>
                )}
                {screenshotMeta?.isTall && screenshotSlices.length > 0 && (
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                    Captura completa · {screenshotSlices.length} tramos
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11.5px] leading-snug text-[#64748b]">
                Captura lista. Pulsa el botón inferior para cargar datos (título, características, descripción, nombre y teléfono del propietario) y/o fotografías desde la imagen.
              </p>
            </div>
            <button
              type="button"
              aria-label="Quitar captura"
              onClick={() => {
                setScreenshotDataUrl('');
                setScreenshotSlices([]);
                setScreenshotMeta(null);
                setScreenshotName('');
                setSummary('');
                setError('');
                setDetectedPortal('');
                setAgencyWarning(false);
                setAppliedCount(null);
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/10 text-[#64748b] hover:bg-slate-100 hover:text-[#111317]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Watermark coverage preference — INVERSIMEDIA logo covers Idealista & all portals */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2.5 text-[11.5px]">
            <label className="inline-flex flex-wrap items-center gap-2 font-bold text-[#334155]">
              <span>Tapar marca de agua con logo INVERSIMEDIA:</span>
              <select
                data-testid="screenshot-watermark-mode-select"
                value={watermarkMode}
                onChange={(e) => setWatermarkMode(e.target.value as WatermarkMode)}
                className="h-7 rounded-lg border border-[#D4AD51]/60 bg-[#FAF7EE] px-2 text-[11px] font-bold text-[#473a15] outline-none"
              >
                <option value="auto">Automático (Idealista centro · Otros esquina inf. der.)</option>
                <option value="center">Centro (tapa marca de Idealista)</option>
                <option value="bottom-right">Esquina inferior derecha</option>
                <option value="none">Sin logo</option>
              </select>
            </label>
            <span className="text-[10.5px] font-medium text-[#64748b]">
              Idealista escanea solo la galería inferior «Fotos» (sin duplicar portada)
            </span>
          </div>

          {/* Unmistakable load action buttons directly under the pasted/uploaded image */}
          <div className="flex flex-wrap items-center gap-2 border-t border-black/5 pt-3">
            <button
              type="button"
              data-testid="screenshot-importer-analyze-btn"
              disabled={analyzing}
              onClick={() => void handleAnalyze('both')}
              className={`inline-flex h-11 flex-1 min-w-[230px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold tracking-wide shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-55 sm:text-[13px] ${primaryBtnCls}`}
            >
              {analyzingMode === 'both' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {analyzingMode === 'both'
                  ? 'Cargando datos y fotografías…'
                  : 'Cargar datos y fotografías desde la imagen'}
              </span>
            </button>
            <button
              type="button"
              data-testid="screenshot-importer-data-only-btn"
              disabled={analyzing}
              onClick={() => void handleAnalyze('data')}
              className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold transition-colors disabled:opacity-50 ${uploadBtnCls}`}
            >
              {analyzingMode === 'data' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Solo datos</span>
            </button>
            <button
              type="button"
              data-testid="screenshot-importer-photos-only-btn"
              disabled={analyzing}
              onClick={() => void handleAnalyze('photos')}
              className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold transition-colors disabled:opacity-50 ${uploadBtnCls}`}
            >
              {analyzingMode === 'photos' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Images className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Solo fotografías</span>
            </button>
          </div>
        </div>
      )}

      {summary && (
        <p
          role="status"
          data-testid="screenshot-importer-summary"
          className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{summary}</span>
        </p>
      )}

      {agencyWarning && (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900"
        >
          Aviso: esta captura parece de una inmobiliaria o profesional. Revisa el nombre y teléfono del propietario antes de guardar.
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800"
        >
          {error}
        </p>
      )}

      {/* Extracted separated photos strip */}
      {(extractedPhotos.length > 0 || appliedCount !== null) && (
        <div
          data-testid="screenshot-importer-photos"
          className="mt-3 rounded-xl border border-black/10 bg-white p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#111317]">
              <Images className={`h-3.5 w-3.5 ${iconCls}`} aria-hidden="true" />
              <span>
                Fotografías separadas en la ficha ({extractedPhotos.length})
              </span>
            </p>
            <input
              ref={manualPhotosRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = '';
                if (files.length > 0) void handleAddManualPhotos(files);
              }}
            />
            <button
              type="button"
              onClick={() => manualPhotosRef.current?.click()}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#334155] hover:bg-slate-50"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>Añadir más fotos</span>
            </button>
          </div>

          {extractedPhotos.length === 0 ? (
            <p className="mt-2 text-[11px] text-[#64748b]">
              No se detectaron fotografías independientes dentro de la captura. Puedes subirlas manualmente aquí o en el apartado de Fotografías del formulario.
            </p>
          ) : (
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {extractedPhotos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="group relative overflow-hidden rounded-lg border border-black/10 bg-slate-50"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 rounded bg-[#111317]/85 px-1.5 py-0.5 text-[9.5px] font-bold text-[#D4AD51]">
                      Portada
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    aria-label={`Quitar ${photo.name}`}
                    className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white opacity-90 hover:bg-rose-600"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <p className="truncate px-1.5 py-1 text-[10px] font-semibold text-[#334155]">
                    {photo.name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
