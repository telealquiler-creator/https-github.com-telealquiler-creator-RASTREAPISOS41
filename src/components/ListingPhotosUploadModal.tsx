import { useEffect, useRef, useState } from 'react';
import {
  FileArchive,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PropertyListing, VerificationProofImage } from '../types';
import { compressScreenshotFile } from '../lib/verifications';
import { extractImagesFromZipFile } from '../lib/listingPhotos';

interface ListingPhotosUploadModalProps {
  open: boolean;
  listing: PropertyListing | null;
  verifierUid: string;
  existingPhotos: VerificationProofImage[];
  onClose: () => void;
  onAddPhotos: (listingId: string, photos: VerificationProofImage[]) => Promise<void>;
  onDeletePhoto: (listingId: string, photoId: string) => void;
}

export function ListingPhotosUploadModal({
  open,
  listing,
  verifierUid,
  existingPhotos,
  onClose,
  onAddPhotos,
  onDeletePhoto,
}: ListingPhotosUploadModalProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const zipInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setNotice('');
      setError('');
      setBusy(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || !listing) return null;

  const processImageFiles = async (files: File[], sourceLabel: string) => {
    if (files.length === 0) {
      setError('No se encontraron imágenes válidas (.jpg, .png, .webp, .gif).');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const added: VerificationProofImage[] = [];
      for (const file of files.slice(0, 30)) {
        const compressed = await compressScreenshotFile(file);
        added.push({
          id: `lp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          listingId: listing.id,
          verificationId: listing.id,
          verifierUid: verifierUid || 'verificador',
          kind: 'foto_inmueble',
          caption: (file.name || 'Foto del anuncio').slice(0, 120),
          dataUrl: compressed.dataUrl,
          seenPhone: '',
          width: compressed.width,
          height: compressed.height,
          sizeBytes: compressed.sizeBytes,
          uploadedAt: new Date().toISOString(),
        });
      }
      await onAddPhotos(listing.id, added);
      setNotice(
        `Se ${added.length === 1 ? 'ha cargado 1 foto' : `han cargado ${added.length} fotos`} (${sourceLabel}).`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron procesar las fotos seleccionadas.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSingleImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    const images = selected.filter((f) => f.type.startsWith('image/'));
    await processImageFiles(images, 'una a una');
  };

  const handleZipChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const zipFile = e.target.files?.[0];
    e.target.value = '';
    if (!zipFile) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { files, skippedCount } = await extractImagesFromZipFile(zipFile, 30);
      if (files.length === 0) {
        setError('El archivo .zip no contiene imágenes válidas (.jpg, .png, .webp, .gif).');
        setBusy(false);
        return;
      }
      await processImageFiles(
        files,
        skippedCount > 0 ? `archivo .zip · ${skippedCount} omitidas` : 'archivo .zip'
      );
    } catch {
      setError('No se pudo abrir el archivo .zip. Comprueba que no esté dañado.');
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-[#06143d]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-listing-photos-title"
      data-testid="upload-listing-photos-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dce3ec] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#eef2f6] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="upload-listing-photos-title"
              className="flex items-center gap-2 font-display text-lg font-extrabold text-[#06143d]"
            >
              <ImagePlus className="h-5 w-5 text-[#0073b7]" aria-hidden="true" />
              <span>Cargar fotos del anuncio</span>
            </h2>
            <p className="mt-0.5 truncate text-xs font-medium text-[#5c6f84]">
              {`${listing.type} en ${listing.neighborhood || listing.city}${listing.city && listing.neighborhood ? ` · ${listing.city}` : ''} · ${listing.price} €`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#dce3ec] text-[#475569] hover:bg-slate-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Hidden file pickers */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => void handleSingleImagesChange(e)}
            className="sr-only"
          />
          <input
            ref={zipInputRef}
            type="file"
            accept=".zip,application/zip,application/x-zip-compressed"
            onChange={(e) => void handleZipChange(e)}
            className="sr-only"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              data-testid="upload-photos-single-btn"
              onClick={() => imageInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#0073b7] bg-[#f0f9ff] px-4 py-5 text-center transition-colors hover:bg-[#e0f2fe] disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#0073b7]" aria-hidden="true" />
              ) : (
                <Upload className="h-6 w-6 text-[#0073b7]" aria-hidden="true" />
              )}
              <span className="text-sm font-extrabold text-[#06143d]">
                Subir fotos una a una
              </span>
              <span className="text-[11px] text-[#475569]">
                Selecciona 1 o varias imágenes (.jpg, .png, .webp)
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              data-testid="upload-photos-zip-btn"
              onClick={() => zipInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#0b7a4b] bg-[#f0fdf4] px-4 py-5 text-center transition-colors hover:bg-[#dcfce7] disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#0b7a4b]" aria-hidden="true" />
              ) : (
                <FileArchive className="h-6 w-6 text-[#0b7a4b]" aria-hidden="true" />
              )}
              <span className="text-sm font-extrabold text-[#06143d]">
                Subir archivo .zip
              </span>
              <span className="text-[11px] text-[#475569]">
                Extrae automáticamente las fotos del .zip (máx. 30)
              </span>
            </button>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
              {error}
            </p>
          )}
          {notice && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              {notice}
            </p>
          )}

          {/* Gallery of uploaded photos */}
          <div>
            <p className="mb-2 text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
              Fotos cargadas ({existingPhotos.length})
            </p>
            {existingPhotos.length === 0 ? (
              <p className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-6 text-center text-xs text-[#64748b]">
                Todavía no se han cargado fotos para este anuncio.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {existingPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-xl border border-[#dce3ec] bg-[#f8fafc]"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={photo.caption || 'Foto del anuncio'}
                      className="h-28 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onDeletePhoto(listing.id, photo.id)}
                      aria-label={`Eliminar foto ${photo.caption || ''}`}
                      className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[#06143d]/80 text-white hover:bg-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {photo.caption && (
                      <p className="truncate px-2 py-1 text-[10px] font-medium text-[#475569]">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#eef2f6] bg-[#f8fafc] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center rounded-xl bg-[#06143d] px-4 text-xs font-extrabold text-white hover:bg-[#102766]"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
