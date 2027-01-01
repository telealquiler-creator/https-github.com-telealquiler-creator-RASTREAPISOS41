import { useEffect, useState } from 'react';
import {
  Download,
  FileText,
  Printer,
  RotateCw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  DocumentCategoryId,
  ExpedienteRecord,
  VaultDocumentMeta,
} from '../lib/contractsTypes';
import { DOCUMENT_CATEGORIES, getCategoryMeta } from '../lib/contractsChecklists';
import { loadVaultBlob } from '../lib/contractsIdb';
import { formatFileSize } from '../lib/contractsStorage';

interface ContractsDocumentViewerProps {
  doc: VaultDocumentMeta;
  expediente?: ExpedienteRecord;
  expedientes: ExpedienteRecord[];
  onClose: () => void;
  onUpdateMeta: (id: string, patch: Partial<Pick<VaultDocumentMeta, 'title' | 'category' | 'expedienteId' | 'notes' | 'tags'>>) => void;
  onDelete: (id: string) => void;
}

export function ContractsDocumentViewer({
  doc,
  expediente,
  expedientes,
  onClose,
  onUpdateMeta,
  onDelete,
}: ContractsDocumentViewerProps) {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const [editTitle, setEditTitle] = useState(doc.title);
  const [editCategory, setEditCategory] = useState<DocumentCategoryId>(doc.category);
  const [editExpId, setEditExpId] = useState(doc.expedienteId);
  const [editTags, setEditTags] = useState(doc.tags.join(', '));
  const [editNotes, setEditNotes] = useState(doc.notes);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setEditTitle(doc.title);
    setEditCategory(doc.category);
    setEditExpId(doc.expedienteId);
    setEditTags(doc.tags.join(', '));
    setEditNotes(doc.notes);
    setZoom(1);
    setRotation(0);
    setSavedNotice(false);
  }, [doc]);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setLoading(true);
    setBlob(null);
    setTextContent(null);
    setObjectUrl(null);

    void loadVaultBlob(doc.id).then(async (loaded) => {
      if (!active) return;
      const effectiveBlob =
        loaded ||
        (typeof doc.contentText === 'string' && doc.contentText.length > 0
          ? new Blob([doc.contentText], {
              type: doc.mimeType || 'text/html;charset=utf-8',
            })
          : null);
      if (!effectiveBlob) {
        setLoading(false);
        return;
      }
      setBlob(effectiveBlob);
      createdUrl = URL.createObjectURL(effectiveBlob);
      setObjectUrl(createdUrl);

      const isTextLike =
        doc.mimeType.startsWith('text/') ||
        doc.mimeType === 'application/json' ||
        /\.(txt|md|csv|html|htm)$/i.test(doc.fileName);
      if (isTextLike) {
        if (typeof doc.contentText === 'string' && doc.contentText.length > 0 && !loaded) {
          if (active) setTextContent(doc.contentText);
        } else {
          try {
            const text = await effectiveBlob.text();
            if (active) setTextContent(text);
          } catch {
            // leave null
          }
        }
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [doc.id, doc.mimeType, doc.fileName, doc.contentText]);

  const isImage = doc.mimeType.startsWith('image/');
  const isPdf = doc.mimeType === 'application/pdf' || /\.pdf$/i.test(doc.fileName);
  const isHtmlDoc = doc.mimeType === 'text/html' || /\.(html|htm)$/i.test(doc.fileName);
  const isPlainText = !isHtmlDoc && (doc.mimeType.startsWith('text/') || /\.(txt|md|csv)$/i.test(doc.fileName));
  const categoryMeta = getCategoryMeta(doc.category);

  const handleDownload = () => {
    if (!objectUrl) return;
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = doc.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = editTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onUpdateMeta(doc.id, {
      title: editTitle.trim() || doc.title,
      category: editCategory,
      expedienteId: editExpId,
      notes: editNotes.trim(),
      tags,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handlePrint = () => {
    if (isHtmlDoc && textContent) {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.setAttribute('sandbox', 'allow-same-origin allow-modals');
      document.body.appendChild(iframe);
      iframe.srcdoc = textContent;
      iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        window.setTimeout(() => iframe.remove(), 1200);
      };
      return;
    }
    if (objectUrl && isPdf) {
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visor de documento: ${doc.title}`}
      data-testid="contracts-document-viewer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/65 p-3 backdrop-blur-sm sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-extrabold text-[#06143d]">
              {doc.title}
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#4f6278]">
              <span className="truncate">{doc.fileName}</span>
              <span aria-hidden="true">·</span>
              <span>{categoryMeta.shortLabel}</span>
              {expediente && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{expediente.name}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatFileSize(doc.sizeBytes)}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {isImage && (
              <>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  aria-label="Alejar imagen"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6dee8] bg-white text-[#0f2342] hover:bg-[#eef2f6]"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  aria-label="Acercar imagen"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6dee8] bg-white text-[#0f2342] hover:bg-[#eef2f6]"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  aria-label="Rotar imagen"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6dee8] bg-white text-[#0f2342] hover:bg-[#eef2f6]"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
            {(isHtmlDoc || isPdf) && blob && (
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#0f2342] hover:bg-[#eef2f6]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Imprimir</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleDownload}
              disabled={!objectUrl}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0f2342] px-3 text-xs font-bold text-white hover:bg-[#ff4d36] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Descargar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6dee8] bg-white text-[#4f6278] hover:bg-[#fee2e2] hover:text-[#b91c1c]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body: preview + metadata editor */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          <div className="min-h-[340px] overflow-auto bg-[#e9edf3] p-4 lg:col-span-8">
            {loading ? (
              <div className="flex h-full min-h-[300px] items-center justify-center text-sm font-semibold text-[#4f6278]">
                Cargando archivo…
              </div>
            ) : !blob ? (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#cbd5e1] bg-white p-6 text-center">
                <FileText className="h-10 w-10 text-[#94a3b8]" aria-hidden="true" />
                <p className="text-sm font-bold text-[#06143d]">Archivo binario no disponible en este navegador</p>
                <p className="max-w-md text-xs text-[#64748b]">
                  Los metadatos del expediente siguen guardados. Si subiste el archivo en otro navegador o borraste datos locales, vuelve a adjuntarlo.
                </p>
              </div>
            ) : isPdf && objectUrl ? (
              <iframe
                title={doc.title}
                src={objectUrl}
                className="h-[68vh] w-full rounded-xl border border-[#cbd5e1] bg-white"
              />
            ) : isImage && objectUrl ? (
              <div className="flex min-h-[360px] items-center justify-center overflow-auto rounded-xl bg-white/70 p-4">
                <img
                  src={objectUrl}
                  alt={doc.title}
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transition: 'transform 160ms ease-out',
                  }}
                  className="max-h-[64vh] max-w-full rounded-lg object-contain shadow-sm"
                />
              </div>
            ) : isHtmlDoc && textContent ? (
              <iframe
                title={doc.title}
                srcDoc={textContent}
                sandbox=""
                className="h-[68vh] w-full rounded-xl border border-[#cbd5e1] bg-white"
              />
            ) : isPlainText && textContent !== null ? (
              <pre className="min-h-[320px] whitespace-pre-wrap break-words rounded-xl border border-[#cbd5e1] bg-white p-5 font-mono text-xs leading-relaxed text-[#0f172a]">
                {textContent}
              </pre>
            ) : (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border border-[#cbd5e1] bg-white p-8 text-center">
                <FileText className="h-12 w-12 text-[#0f2342]/70" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-extrabold text-[#06143d]">{doc.fileName}</p>
                  <p className="mt-1 text-xs text-[#4f6278]">
                    Este formato ({doc.mimeType || 'archivo'}) no admite vista previa directa. Descárgalo para abrirlo en Word, Excel u otra aplicación.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f2342] px-4 text-xs font-extrabold text-white hover:bg-[#ff4d36]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Descargar documento</span>
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSaveMeta}
            className="flex flex-col gap-3 overflow-y-auto border-t border-[#e2e8f0] bg-white p-4 lg:col-span-4 lg:border-t-0 lg:border-l"
          >
            <h4 className="font-display text-sm font-extrabold text-[#06143d]">
              Catalogación y ficha
            </h4>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#334155]" htmlFor="viewer-title">
                Título del documento
              </label>
              <input
                id="viewer-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#334155]" htmlFor="viewer-exp">
                Expediente
              </label>
              <select
                id="viewer-exp"
                value={editExpId}
                onChange={(e) => setEditExpId(e.target.value)}
                className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
              >
                {expedientes.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#334155]" htmlFor="viewer-cat">
                Categoría
              </label>
              <select
                id="viewer-cat"
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as DocumentCategoryId)}
                className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
              >
                {DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#334155]" htmlFor="viewer-tags">
                Etiquetas (separadas por coma)
              </label>
              <input
                id="viewer-tags"
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                placeholder="firmado, 2026, urgente"
                className="w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#334155]" htmlFor="viewer-notes">
                Notas internas
              </label>
              <textarea
                id="viewer-notes"
                rows={4}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Observaciones, caducidad, referencia bancaria…"
                className="w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
              />
            </div>

            <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3 text-[11px] text-[#475569] space-y-1">
              <p><strong>Origen:</strong> {doc.source === 'generado' ? 'Generado en RastreaPisos' : 'Adjuntado desde dispositivo'}</p>
              <p><strong>Añadido:</strong> {new Date(doc.createdAt).toLocaleString('es-ES')}</p>
              <p><strong>Tipo MIME:</strong> {doc.mimeType || 'desconocido'}</p>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => onDelete(doc.id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Eliminar</span>
              </button>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f2342] px-4 text-xs font-extrabold text-white hover:bg-[#ff4d36]"
              >
                <span>{savedNotice ? 'Cambios guardados' : 'Guardar ficha'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
