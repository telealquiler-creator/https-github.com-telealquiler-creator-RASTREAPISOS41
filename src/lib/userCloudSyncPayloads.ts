import type { FilterState, SavedFilterNearby, SavedFilterPreset } from '../types';
import type { PropertyAlert } from './alerts';
import type {
  ContractsDraftRecord,
  DocumentCategoryId,
  ExpedienteRecord,
  ExpedienteStatus,
  OperationKind,
  VaultDocumentMeta,
} from './contractsTypes';
import type {
  ProcedureCategory,
  ProcedureStatus,
  UserProcedureRecord,
} from './realEstateProcedures';
import type {
  SupportTicketItem,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from './supportTickets';

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;
export const MAX_INLINE_DOC_TEXT_CHARS = 180_000;

export const EMPTY_CLOUD_FILTERS: FilterState = {
  type: '',
  provinces: [],
  cities: [],
  neighborhoods: [],
  minPrice: '',
  maxPrice: '',
  publicationDateFrom: '',
  publicationDateTo: '',
  referenceQuery: '',
  phoneQuery: '',
  onlyFavorites: false,
  hideContacted: false,
  hideDiscarded: false,
  hideUnavailable: false,
  hideNoAnswer: false,
  hideRejected: false,
  onlyVerified: false,
  onlyWhatsAppContactable: false,
  onlyOwnerReplies: false,
  ownerRepeatFilter: 'all',
  photoFilter: 'all',
  portals: [],
  rooms: [],
  bathrooms: [],
  elevator: [],
  areaRanges: [],
  features: [],
};

export function sanitizeCloudDocId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 128);
  if (cleaned && VALID_ID_RE.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function clip(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.length > maxLen ? value.slice(0, maxLen) : value;
}

export function sanitizeCloudStringList(
  raw: unknown,
  maxLen: number,
  maxItemLen = 200
): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.trim().length > 0) {
      out.push(item.slice(0, maxItemLen));
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

export function sanitizeCloudFilterState(
  raw: Partial<FilterState> | undefined
): FilterState {
  const f = raw || EMPTY_CLOUD_FILTERS;
  const type: FilterState['type'] =
    f.type === 'Habitación' ||
    f.type === 'Piso' ||
    f.type === 'Estudio' ||
    f.type === 'Ático'
      ? f.type
      : '';
  const ownerRepeatFilter: FilterState['ownerRepeatFilter'] =
    f.ownerRepeatFilter === 'unique' || f.ownerRepeatFilter === 'repeated'
      ? f.ownerRepeatFilter
      : 'all';
  const photoFilter: FilterState['photoFilter'] =
    f.photoFilter === 'with' || f.photoFilter === 'without'
      ? f.photoFilter
      : 'all';
  return {
    type,
    provinces: sanitizeCloudStringList(f.provinces, 100),
    cities: sanitizeCloudStringList(f.cities, 200),
    neighborhoods: sanitizeCloudStringList(f.neighborhoods, 300),
    minPrice: clip(f.minPrice, 20),
    maxPrice: clip(f.maxPrice, 20),
    publicationDateFrom: clip(f.publicationDateFrom, 20),
    publicationDateTo: clip(f.publicationDateTo, 20),
    referenceQuery: clip(f.referenceQuery, 60),
    phoneQuery: clip(f.phoneQuery, 40),
    onlyFavorites: Boolean(f.onlyFavorites),
    hideContacted: Boolean(f.hideContacted),
    hideDiscarded: Boolean(f.hideDiscarded),
    hideUnavailable: Boolean(f.hideUnavailable),
    hideNoAnswer: Boolean(f.hideNoAnswer),
    hideRejected: Boolean(f.hideRejected),
    onlyVerified: Boolean(f.onlyVerified),
    onlyWhatsAppContactable: Boolean(f.onlyWhatsAppContactable),
    onlyOwnerReplies: Boolean(f.onlyOwnerReplies),
    ownerRepeatFilter,
    photoFilter,
    portals: sanitizeCloudStringList(f.portals, 50),
    rooms: sanitizeCloudStringList(f.rooms, 20),
    bathrooms: sanitizeCloudStringList(f.bathrooms, 20),
    elevator: sanitizeCloudStringList(f.elevator, 10),
    areaRanges: sanitizeCloudStringList(f.areaRanges, 20),
    features: sanitizeCloudStringList(f.features, 30),
  };
}

export function sanitizeCloudNearby(raw: unknown): SavedFilterNearby | null {
  if (!raw || typeof raw !== 'object') return null;
  const n = raw as Partial<SavedFilterNearby>;
  const lat = Number(n.lat);
  const lng = Number(n.lng);
  const radiusKm = Number(n.radiusKm);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(radiusKm)) {
    return null;
  }
  return {
    lat: Math.max(-90, Math.min(90, lat)),
    lng: Math.max(-180, Math.min(180, lng)),
    radiusKm: Math.max(0.5, Math.min(200, radiusKm)),
    label: clip(n.label, 120) || 'Mi ubicación',
  };
}

export const VALID_PROC_CATEGORIES = new Set<ProcedureCategory>([
  'alquiler',
  'compra',
  'financiacion',
  'documentacion',
]);
export const VALID_PROC_STATUSES = new Set<ProcedureStatus>([
  'en-curso',
  'pendiente',
  'completado',
]);
export const VALID_EXP_OPERATIONS = new Set<OperationKind>([
  'venta',
  'compra',
  'alquiler_vivienda',
  'alquiler_habitacion',
  'hipoteca',
  'gestion_agencia',
  'otro',
]);
export const VALID_EXP_STATUSES = new Set<ExpedienteStatus>([
  'en_curso',
  'pendiente_docs',
  'firma_proxima',
  'cerrado',
]);
export const VALID_DOC_CATEGORIES = new Set<DocumentCategoryId>([
  'escrituras',
  'nota_simple',
  'ibi_catastro',
  'nominas_solvencia',
  'contratos_arras',
  'cee_tecnicos',
  'comunidad_suministros',
  'hipoteca_banca',
  'identificacion',
  'fianza_pagos',
  'impuestos_hacienda',
  'otros',
]);
export const VALID_TICKET_CATEGORIES = new Set<TicketCategory>([
  'soporte',
  'anuncio',
  'facturacion',
  'tramites',
  'sugerencia',
]);
export const VALID_TICKET_PRIORITIES = new Set<TicketPriority>([
  'baja',
  'media',
  'alta',
]);
export const VALID_TICKET_STATUSES = new Set<TicketStatus>([
  'abierto',
  'en-revision',
  'resuelto',
]);

export function buildSavedFilterData(
  userId: string,
  preset: SavedFilterPreset
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const id = sanitizeCloudDocId(preset.id, 'flt');
  return {
    ownerId: userId,
    id,
    name: clip(preset.name?.trim() || 'Filtro preferido', 80) || 'Filtro preferido',
    filters: sanitizeCloudFilterState(preset.filters),
    selectedOperations: sanitizeCloudStringList(preset.selectedOperations, 10, 40),
    selectedPropertyTypes: sanitizeCloudStringList(preset.selectedPropertyTypes, 20, 40),
    hideNoAnswer: Boolean(preset.hideNoAnswer),
    hideRejected: Boolean(preset.hideRejected),
    nearby: sanitizeCloudNearby(preset.nearby),
    createdAtText: clip(preset.createdAt || nowIso, 40) || nowIso,
    updatedAtText: clip(preset.updatedAt || nowIso, 40) || nowIso,
  };
}

export function buildAlertData(
  userId: string,
  alert: PropertyAlert
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const id = sanitizeCloudDocId(alert.id, 'alt');
  const payload: Record<string, unknown> = {
    ownerId: userId,
    id,
    name: clip(alert.name?.trim() || 'Alerta de búsqueda', 80) || 'Alerta de búsqueda',
    email: clip(alert.email?.trim() || '', 200),
    active: alert.active !== false,
    filters: sanitizeCloudFilterState(alert.filters),
    selectedOperations: sanitizeCloudStringList(alert.selectedOperations, 10, 40),
    selectedPropertyTypes: sanitizeCloudStringList(alert.selectedPropertyTypes, 20, 40),
    createdAtText: clip(alert.createdAt || nowIso, 40) || nowIso,
    updatedAtText: clip(alert.updatedAt || nowIso, 40) || nowIso,
  };
  if (typeof alert.lastCheckedAt === 'string' && alert.lastCheckedAt) {
    payload.lastCheckedAt = clip(alert.lastCheckedAt, 40);
  }
  if (typeof alert.lastMatchCount === 'number' && Number.isFinite(alert.lastMatchCount)) {
    payload.lastMatchCount = Math.max(0, Math.min(1_000_000, Math.round(alert.lastMatchCount)));
  }
  return payload;
}

export function buildProcedureData(
  userId: string,
  record: UserProcedureRecord
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const id = sanitizeCloudDocId(record.id, 'proc');
  const category: ProcedureCategory = VALID_PROC_CATEGORIES.has(record.category)
    ? record.category
    : 'alquiler';
  const status: ProcedureStatus = VALID_PROC_STATUSES.has(record.status)
    ? record.status
    : 'en-curso';
  const steps = Array.isArray(record.steps)
    ? record.steps.slice(0, 50).map((s, idx) => ({
        id: sanitizeCloudDocId(s?.id || `s-${idx}`, 's'),
        label: clip(s?.label || 'Paso', 200) || 'Paso',
        done: Boolean(s?.done),
      }))
    : [];
  const payload: Record<string, unknown> = {
    ownerId: userId,
    id,
    templateId: clip(record.templateId || 'custom', 80) || 'custom',
    title: clip(record.title || 'Trámite', 160) || 'Trámite',
    category,
    status,
    notes: clip(record.notes || '', 2000),
    steps,
    createdAtText: clip(record.createdAt || nowIso, 40) || nowIso,
    updatedAtText: clip(record.updatedAt || nowIso, 40) || nowIso,
  };
  if (typeof record.listingRef === 'string' && record.listingRef.trim()) {
    payload.listingRef = clip(record.listingRef.trim(), 80);
  }
  return payload;
}

export function buildExpedienteData(
  userId: string,
  exp: ExpedienteRecord
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const id = sanitizeCloudDocId(exp.id, 'exp');
  const operation: OperationKind = VALID_EXP_OPERATIONS.has(exp.operation)
    ? exp.operation
    : 'alquiler_vivienda';
  const status: ExpedienteStatus = VALID_EXP_STATUSES.has(exp.status)
    ? exp.status
    : 'en_curso';
  const payload: Record<string, unknown> = {
    ownerId: userId,
    id,
    name: clip(exp.name || 'Expediente', 160) || 'Expediente',
    operation,
    status,
    address: clip(exp.address || '', 240),
    reference: clip(exp.reference || '', 80),
    clientName: clip(exp.clientName || '', 120),
    notes: clip(exp.notes || '', 2000),
    createdAtText: clip(exp.createdAt || nowIso, 40) || nowIso,
    updatedAtText: clip(exp.updatedAt || nowIso, 40) || nowIso,
  };
  if (typeof exp.clientPhone === 'string' && exp.clientPhone.trim()) {
    payload.clientPhone = clip(exp.clientPhone.trim(), 40);
  }
  return payload;
}

export function isTextLikeDocument(mimeType: string, fileName: string): boolean {
  const mime = (mimeType || '').toLowerCase();
  return (
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    /\.(txt|md|csv|html|htm|json)$/i.test(fileName || '')
  );
}

export function buildDocumentData(
  userId: string,
  docMeta: VaultDocumentMeta
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const id = sanitizeCloudDocId(docMeta.id, 'doc');
  const category: DocumentCategoryId = VALID_DOC_CATEGORIES.has(docMeta.category)
    ? docMeta.category
    : 'otros';
  const hasSafeText =
    typeof docMeta.contentText === 'string' &&
    docMeta.contentText.length > 0 &&
    docMeta.contentText.length <= MAX_INLINE_DOC_TEXT_CHARS;
  const payload: Record<string, unknown> = {
    ownerId: userId,
    id,
    expedienteId: sanitizeCloudDocId(docMeta.expedienteId, 'exp'),
    title: clip(docMeta.title || 'Documento', 200) || 'Documento',
    fileName: clip(docMeta.fileName || 'documento', 200) || 'documento',
    category,
    mimeType: clip(docMeta.mimeType || 'application/octet-stream', 100),
    sizeBytes:
      typeof docMeta.sizeBytes === 'number' && Number.isFinite(docMeta.sizeBytes)
        ? Math.max(0, Math.min(500_000_000, Math.floor(docMeta.sizeBytes)))
        : 0,
    tags: sanitizeCloudStringList(docMeta.tags, 20, 40),
    notes: clip(docMeta.notes || '', 2000),
    source: docMeta.source === 'generado' ? 'generado' : 'upload',
    contentStoredInCloud: Boolean(hasSafeText),
    createdAtText: clip(docMeta.createdAt || nowIso, 40) || nowIso,
    updatedAtText: clip(docMeta.updatedAt || nowIso, 40) || nowIso,
  };
  if (typeof docMeta.templateId === 'string' && docMeta.templateId.trim()) {
    payload.templateId = clip(docMeta.templateId.trim(), 80);
  }
  if (hasSafeText && typeof docMeta.contentText === 'string') {
    payload.contentText = docMeta.contentText;
  }
  return payload;
}

export function buildContractDraftData(
  userId: string,
  draft: ContractsDraftRecord
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const id = sanitizeCloudDocId(draft.id, 'drf');
  const values: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(draft.values || {})) {
    if (count >= 120) break;
    if (typeof v === 'string' && k.length > 0 && k.length <= 80) {
      values[k] = v.slice(0, 2000);
      count += 1;
    }
  }
  return {
    ownerId: userId,
    id,
    templateId: clip(draft.templateId || 'alquiler-vivienda-2026', 80),
    title: clip(draft.title || 'Borrador', 160) || 'Borrador',
    values,
    updatedAtText: clip(draft.updatedAt || nowIso, 40) || nowIso,
  };
}

export function buildTicketData(
  userId: string,
  ticket: SupportTicketItem
): Record<string, unknown> {
  const nowIso = new Date().toISOString();
  const id = sanitizeCloudDocId(ticket.id, 'tkt');
  const payload: Record<string, unknown> = {
    ownerId: userId,
    id,
    code: clip(ticket.code || 'TK-0001', 24) || 'TK-0001',
    subject: clip(ticket.subject || 'Consulta', 160) || 'Consulta',
    message: clip(ticket.message || '-', 3000) || '-',
    category: VALID_TICKET_CATEGORIES.has(ticket.category) ? ticket.category : 'soporte',
    priority: VALID_TICKET_PRIORITIES.has(ticket.priority) ? ticket.priority : 'media',
    status: VALID_TICKET_STATUSES.has(ticket.status) ? ticket.status : 'abierto',
    source: ticket.source === 'contactar' ? 'contactar' : 'ticket',
    createdAtText: clip(ticket.createdAt || nowIso, 40) || nowIso,
    updatedAtText: clip(ticket.updatedAt || nowIso, 40) || nowIso,
  };
  if (typeof ticket.listingRef === 'string' && ticket.listingRef.trim()) {
    payload.listingRef = clip(ticket.listingRef.trim(), 80);
  }
  return payload;
}

export interface UserCloudPreferences {
  premiumOnboardingSeen: boolean;
  contractsChecklistChecked: Record<string, boolean>;
  contractsChecklistNotes: Record<string, string>;
}

export function sanitizeUserPreferences(raw: unknown): UserCloudPreferences {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const checked: Record<string, boolean> = {};
  if (obj.contractsChecklistChecked && typeof obj.contractsChecklistChecked === 'object') {
    let count = 0;
    for (const [k, v] of Object.entries(obj.contractsChecklistChecked as Record<string, unknown>)) {
      if (count >= 300) break;
      if (k.length > 0 && k.length <= 120 && typeof v === 'boolean') {
        checked[k] = v;
        count += 1;
      }
    }
  }
  const notes: Record<string, string> = {};
  if (obj.contractsChecklistNotes && typeof obj.contractsChecklistNotes === 'object') {
    let count = 0;
    for (const [k, v] of Object.entries(obj.contractsChecklistNotes as Record<string, unknown>)) {
      if (count >= 300) break;
      if (k.length > 0 && k.length <= 120 && typeof v === 'string') {
        notes[k] = v.slice(0, 1000);
        count += 1;
      }
    }
  }
  return {
    premiumOnboardingSeen: Boolean(obj.premiumOnboardingSeen),
    contractsChecklistChecked: checked,
    contractsChecklistNotes: notes,
  };
}

/**
 * Computes added/changed items and removed IDs between two snapshots so views
 * can push minimal targeted Firestore writes without rewriting the whole collection.
 */
export function diffRecordsById<T extends { id: string; updatedAt?: string }>(
  prevList: readonly T[],
  nextList: readonly T[]
): { upserted: T[]; deletedIds: string[] } {
  const prevMap = new Map<string, string>();
  for (const item of prevList) {
    prevMap.set(item.id, JSON.stringify(item));
  }
  const nextIds = new Set<string>();
  const upserted: T[] = [];
  for (const item of nextList) {
    nextIds.add(item.id);
    if (prevMap.get(item.id) !== JSON.stringify(item)) {
      upserted.push(item);
    }
  }
  const deletedIds: string[] = [];
  for (const id of prevMap.keys()) {
    if (!nextIds.has(id)) {
      deletedIds.push(id);
    }
  }
  return { upserted, deletedIds };
}
