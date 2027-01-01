import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Eye,
  FileText,
  FolderOpen,
  FolderPlus,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  DocumentCategoryId,
  ExpedienteRecord,
  ExpedienteStatus,
  OperationKind,
  VaultDocumentMeta,
} from '../lib/contractsTypes';
import {
  DOCUMENT_CATEGORIES,
  OPERATION_LABELS,
  computeExpedienteMissingCategories,
  getCategoryMeta,
  suggestDocumentCategory,
} from '../lib/contractsChecklists';
import {
  filterVaultDocuments,
  formatFileSize,
} from '../lib/contractsStorage';

interface ContractsExpedientesTabProps {
  expedientes: ExpedienteRecord[];
  documents: VaultDocumentMeta[];
  onCreateExpediente: (input: {
    name: string;
    operation: OperationKind;
    status: ExpedienteStatus;
    address: string;
    reference: string;
    clientName: string;
    notes: string;
  }) => ExpedienteRecord;
  onUpdateExpediente: (id: string, patch: Partial<ExpedienteRecord>) => void;
  onDeleteExpediente: (id: string) => void;
  onUploadFiles: (params: {
    files: File[];
    expedienteId: string;
    categoryOverride?: DocumentCategoryId | 'auto';
    tags?: string[];
  }) => Promise<void>;
  onOpenViewer: (doc: VaultDocumentMeta) => void;
  onDeleteDocument: (docId: string) => void;
}

const STATUS_LABELS: Record<ExpedienteStatus, string> = {
  en_curso: 'En curso',
  pendiente_docs: 'Pendiente docs',
  firma_proxima: 'Firma próxima',
  cerrado: 'Cerrado',
};

export function ContractsExpedientesTab({
  expedientes,
  documents,
  onCreateExpediente,
  onUpdateExpediente,
  onDeleteExpediente,
  onUploadFiles,
  onOpenViewer,
  onDeleteDocument,
}: ContractsExpedientesTabProps) {
  const [selectedExpId, setSelectedExpId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategoryId | 'all'>('all');
  const [operationFilter, setOperationFilter] = useState<OperationKind | 'all'>('all');
  const [uploadCategory, setUploadCategory] = useState<DocumentCategoryId | 'auto'>('auto');
  const [uploadTags, setUploadTags] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showNewExpForm, setShowNewExpForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newOp, setNewOp] = useState<OperationKind>('venta');
  const [newStatus, setNewStatus] = useState<ExpedienteStatus>('en_curso');
  const [newAddress, setNewAddress] = useState('');
  const [newRef, setNewRef] = useState('');
  const [newClient, setNewClient] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedExpediente = useMemo(
    () => (selectedExpId !== 'all' ? expedientes.find((e) => e.id === selectedExpId) : undefined),
    [expedientes, selectedExpId]
  );

  const filteredDocs = useMemo(
    () =>
      filterVaultDocuments(documents, expedientes, {
        query: searchQuery,
        expedienteId: selectedExpId,
        category: categoryFilter,
        operation: operationFilter,
      }),
    [documents, expedientes, searchQuery, selectedExpId, categoryFilter, operationFilter]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<DocumentCategoryId, number>();
    const pool =
      selectedExpId === 'all'
        ? documents
        : documents.filter((d) => d.expedienteId === selectedExpId);
    for (const d of pool) {
      map.set(d.category, (map.get(d.category) ?? 0) + 1);
    }
    return map;
  }, [documents, selectedExpId]);

  const missingCategories = useMemo(() => {
    if (!selectedExpediente) return [];
    const present = documents
      .filter((d) => d.expedienteId === selectedExpediente.id)
      .map((d) => d.category);
    return computeExpedienteMissingCategories(selectedExpediente.operation, present);
  }, [selectedExpediente, documents]);

  const handleCreateExp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = onCreateExpediente({
      name: newName.trim(),
      operation: newOp,
      status: newStatus,
      address: newAddress.trim(),
      reference: newRef.trim(),
      clientName: newClient.trim(),
      notes: newNotes.trim(),
    });
    setSelectedExpId(created.id);
    setNewName('');
    setNewAddress('');
    setNewRef('');
    setNewClient('');
    setNewNotes('');
    setShowNewExpForm(false);
  };

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    let targetId = selectedExpId;
    if (targetId === 'all') {
      if (expedientes.length > 0) {
        targetId = expedientes[0].id;
      } else {
        const autoExp = onCreateExpediente({
          name: 'Expediente general inmobiliario',
          operation: 'otro',
          status: 'en_curso',
          address: '',
          reference: 'RP-EXP-GENERAL',
          clientName: '',
          notes: 'Creado automáticamente al adjuntar tu primer documento.',
        });
        targetId = autoExp.id;
      }
      setSelectedExpId(targetId);
    }

    setUploading(true);
    try {
      const tags = uploadTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await onUploadFiles({
        files,
        expedienteId: targetId,
        categoryOverride: uploadCategory,
        tags,
      });
      setUploadTags('');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-testid="contracts-expedientes-tab">
      {/* Left column: Expedientes list */}
      <aside className="space-y-3 lg:col-span-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-extrabold text-[#06143d]">
            Expedientes ({expedientes.length})
          </h2>
          <button
            type="button"
            data-testid="new-expediente-btn"
            onClick={() => setShowNewExpForm((v) => !v)}
            className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-[#0f2342] px-3 text-xs font-extrabold text-white hover:bg-[#ff4d36]"
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nuevo expediente</span>
          </button>
        </div>

        {showNewExpForm && (
          <form
            onSubmit={handleCreateExp}
            data-testid="new-expediente-form"
            className="space-y-2.5 rounded-2xl border border-[#0f2342]/20 bg-white p-4"
          >
            <h3 className="font-display text-xs font-extrabold text-[#0f2342]">
              Nombrar nuevo expediente
            </h3>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej.: Venta C/ Colón 14, 3ºB — García"
              data-testid="expediente-name-input"
              className="h-9 w-full rounded-lg border border-[#cbd5e1] px-3 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newOp}
                onChange={(e) => setNewOp(e.target.value as OperationKind)}
                aria-label="Tipo de operación"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs text-[#0f2342]"
              >
                {(Object.keys(OPERATION_LABELS) as OperationKind[]).map((k) => (
                  <option key={k} value={k}>
                    {OPERATION_LABELS[k]}
                  </option>
                ))}
              </select>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as ExpedienteStatus)}
                aria-label="Estado del expediente"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs text-[#0f2342]"
              >
                {(Object.keys(STATUS_LABELS) as ExpedienteStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {STATUS_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
            <input
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Dirección del inmueble"
              className="h-9 w-full rounded-lg border border-[#cbd5e1] px-3 text-xs text-[#0f2342]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={newClient}
                onChange={(e) => setNewClient(e.target.value)}
                placeholder="Cliente / titular"
                className="h-9 rounded-lg border border-[#cbd5e1] px-3 text-xs text-[#0f2342]"
              />
              <input
                value={newRef}
                onChange={(e) => setNewRef(e.target.value)}
                placeholder="Referencia (opcional)"
                className="h-9 rounded-lg border border-[#cbd5e1] px-3 text-xs text-[#0f2342]"
              />
            </div>
            <textarea
              rows={2}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Notas del expediente…"
              className="w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-xs text-[#0f2342]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewExpForm(false)}
                className="h-8 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#4f6278]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                data-testid="expediente-create-submit"
                className="h-8 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09613c]"
              >
                Crear expediente
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setSelectedExpId('all')}
            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
              selectedExpId === 'all'
                ? 'border-[#0f2342] bg-[#0f2342] text-white'
                : 'border-[#dce3ec] bg-white text-[#0f2342] hover:border-[#0f2342]/40'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-extrabold">
              <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Todos los documentos</span>
            </span>
            <span className="font-mono text-xs font-bold tabular-nums opacity-80">
              {documents.length}
            </span>
          </button>

          {expedientes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white p-4 text-center text-xs text-[#64748b]">
              Crea tu primer expediente para organizar escrituras, notas simples, IBI, nóminas y contratos por operación.
            </div>
          ) : (
            expedientes.map((ex) => {
              const count = documents.filter((d) => d.expedienteId === ex.id).length;
              const active = ex.id === selectedExpId;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedExpId(ex.id)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#0f2342] bg-[#0f2342] text-white'
                      : 'border-[#dce3ec] bg-white text-[#0f2342] hover:border-[#0f2342]/40'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold">{ex.name}</p>
                    <p
                      className={`mt-0.5 truncate text-[11px] ${
                        active ? 'text-white/75' : 'text-[#64748b]'
                      }`}
                    >
                      {OPERATION_LABELS[ex.operation]} · {STATUS_LABELS[ex.status]}
                      {ex.clientName ? ` · ${ex.clientName}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-xs font-bold tabular-nums ${
                      active ? 'text-white' : 'text-[#4f6278]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right column: Selected expediente + Upload + Catalog + Search */}
      <div className="space-y-4 lg:col-span-8">
        {selectedExpediente && (
          <div className="rounded-2xl border border-[#dce3ec] bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-base font-extrabold text-[#06143d]">
                  {selectedExpediente.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#4f6278]">
                  {OPERATION_LABELS[selectedExpediente.operation]}
                  {selectedExpediente.address ? ` · ${selectedExpediente.address}` : ''}
                  {selectedExpediente.reference ? ` · Ref.: ${selectedExpediente.reference}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedExpediente.status}
                  onChange={(e) =>
                    onUpdateExpediente(selectedExpediente.id, {
                      status: e.target.value as ExpedienteStatus,
                    })
                  }
                  aria-label="Cambiar estado del expediente"
                  className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-bold text-[#0f2342]"
                >
                  {(Object.keys(STATUS_LABELS) as ExpedienteStatus[]).map((k) => (
                    <option key={k} value={k}>
                      {STATUS_LABELS[k]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteExpediente(selectedExpediente.id);
                    setSelectedExpId('all');
                  }}
                  aria-label={`Eliminar expediente ${selectedExpediente.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {missingCategories.length > 0 && (
              <div className="flex flex-wrap items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  <strong>Pendiente de adjuntar según operación:</strong>{' '}
                  {missingCategories.map((c) => getCategoryMeta(c).shortLabel).join(', ')}.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Upload dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              void handleFilesSelected(e.dataTransfer.files);
            }
          }}
          className={`rounded-2xl border-2 border-dashed p-5 transition-colors ${
            isDragging
              ? 'border-[#ff4d36] bg-[#fff5f3]'
              : 'border-[#cbd5e1] bg-white hover:border-[#0f2342]/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            data-testid="expediente-file-input"
            onChange={(e) => {
              if (e.target.files?.length) {
                void handleFilesSelected(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f2342] text-white">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-sm font-extrabold text-[#06143d]">
                  {uploading ? 'Guardando y catalogando…' : 'Adjuntar documentos al expediente'}
                </p>
                <p className="mt-0.5 text-xs text-[#4f6278]">
                  Arrastra aquí PDF, imágenes, TXT/CSV o Word (escrituras, notas simples, recibos de IBI, nóminas, contratos…). Se clasifican automáticamente por nombre.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Seleccionar archivos</span>
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as DocumentCategoryId | 'auto')}
              aria-label="Categoría al adjuntar"
              className="h-8 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-xs font-semibold text-[#0f2342]"
            >
              <option value="auto">Catalogación automática (recomendado)</option>
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <input
              value={uploadTags}
              onChange={(e) => setUploadTags(e.target.value)}
              placeholder="Etiquetas opcionales (ej. firmado, 2026, copia)"
              className="h-8 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-xs text-[#0f2342]"
            />
          </div>
          <p className="mt-2 text-[11px] text-[#64748b]">
            Ejemplo automático: «Nota_Simple.pdf» → {getCategoryMeta(suggestDocumentCategory('Nota_Simple.pdf')).shortLabel} · «IBI_2026.pdf» → {getCategoryMeta(suggestDocumentCategory('IBI_2026.pdf')).shortLabel} · «Nomina_Nov.pdf» → {getCategoryMeta(suggestDocumentCategory('Nomina_Nov.pdf')).shortLabel}.
          </p>
        </div>

        {/* Search & catalog filters */}
        <div className="space-y-3 rounded-2xl border border-[#dce3ec] bg-white p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                aria-hidden="true"
              />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="vault-search-input"
                placeholder="Buscar por archivo, expediente, cliente, etiqueta…"
                className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] pr-3 pl-9 text-xs text-[#0f2342] focus:border-[#0f2342] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as DocumentCategoryId | 'all')}
                aria-label="Filtrar catálogo por categoría"
                className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-semibold text-[#0f2342]"
              >
                <option value="all">Todas las categorías</option>
                {DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.shortLabel} ({categoryCounts.get(cat.id) ?? 0})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <select
                value={operationFilter}
                onChange={(e) => setOperationFilter(e.target.value as OperationKind | 'all')}
                aria-label="Filtrar por tipo de operación"
                className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-semibold text-[#0f2342]"
              >
                <option value="all">Todas las operaciones</option>
                {(Object.keys(OPERATION_LABELS) as OperationKind[]).map((op) => (
                  <option key={op} value={op}>
                    {OPERATION_LABELS[op]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active category summary */}
          <div className="flex flex-wrap gap-1.5">
            {DOCUMENT_CATEGORIES.filter((c) => (categoryCounts.get(c.id) ?? 0) > 0).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setCategoryFilter((prev) => (prev === cat.id ? 'all' : cat.id))
                }
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  categoryFilter === cat.id
                    ? 'border-[#0f2342] bg-[#0f2342] text-white'
                    : 'border-[#e2e8f0] bg-[#f8fafc] text-[#334155] hover:border-[#0f2342]/40'
                }`}
              >
                {cat.shortLabel}{' '}
                <span className="font-mono tabular-nums">{categoryCounts.get(cat.id)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Document table */}
        <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
          {filteredDocs.length === 0 ? (
            <div className="p-10 text-center">
              <FileText className="mx-auto h-9 w-9 text-[#94a3b8]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-[#06143d]">
                {documents.length === 0
                  ? 'Todavía no hay documentos en tu archivo'
                  : 'Ningún documento coincide con tu búsqueda'}
              </p>
              <p className="mt-1 text-xs text-[#64748b]">
                Adjunta escrituras, notas simples, recibos de IBI o nóminas arriba, o pulsa «Guardar en expediente» desde el Generador.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[11px] font-extrabold text-[#4f6278]">
                    <th className="px-4 py-3">Documento</th>
                    <th className="px-3 py-3">Categoría</th>
                    <th className="px-3 py-3">Expediente</th>
                    <th className="px-3 py-3 text-right">Tamaño</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2f6]">
                  {filteredDocs.map((doc) => {
                    const exp = expedientes.find((e) => e.id === doc.expedienteId);
                    const cat = getCategoryMeta(doc.category);
                    return (
                      <tr key={doc.id} className="hover:bg-[#f8fafc]">
                        <td className="px-4 py-3">
                          <p className="font-bold text-[#06143d]">{doc.title}</p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748b]">
                            <span className="truncate max-w-[220px]">{doc.fileName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {new Date(doc.createdAt).toLocaleDateString('es-ES')}
                            </span>
                            {doc.source === 'generado' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#0b7a4b]">Generado</span>
                              </>
                            )}
                          </p>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="text-[11px] font-bold text-[#334155]">
                            {cat.shortLabel}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-[11px] font-medium text-[#475569]">
                            {exp?.name ?? 'Sin expediente'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-[11px] text-[#475569] tabular-nums whitespace-nowrap">
                          {formatFileSize(doc.sizeBytes)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              data-testid={`open-doc-${doc.id}`}
                              onClick={() => onOpenViewer(doc)}
                              className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#0f2342] px-2.5 text-[11px] font-bold text-white hover:bg-[#ff4d36]"
                            >
                              <Eye className="h-3 w-3" aria-hidden="true" />
                              <span>Ver</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Eliminar ${doc.title}`}
                              onClick={() => onDeleteDocument(doc.id)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-700 hover:bg-rose-600 hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
