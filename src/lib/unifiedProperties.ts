import { ListingOperation, PropertyListing, PropertyType } from '../types';

export type PropertyOrigin = 'catalog' | 'owner';
export type OwnerPropertyStatus = 'activo' | 'pausado' | 'alquilado';

export interface UnifiedPropertyRecord extends PropertyListing {
  origin: PropertyOrigin;
  ownerUid?: string;
  ownerEmail?: string;
  ownerStatus?: OwnerPropertyStatus;
  photosCount?: number;
}

export interface OwnerPropertyDraft {
  operation: ListingOperation;
  type: PropertyType;
  price: string;
  city: string;
  province: string;
  neighborhood: string;
  street: string;
  streetNumber: string;
  areaSqm: string;
  rooms: string;
  bathrooms: string;
  hasElevator: boolean;
  isFurnished: boolean;
  hasTerrace: boolean;
  hasAirConditioning: boolean;
  advertiserName: string;
  phoneFull: string;
  description: string;
  confirmParticular: boolean;
}

const OWNER_PROPERTIES_STORAGE_KEY = 'rastreapisos_unified_owner_properties_v1';

export function createEmptyOwnerPropertyDraft(
  defaultName = '',
  defaultPhone = ''
): OwnerPropertyDraft {
  return {
    operation: 'Alquiler',
    type: 'Piso',
    price: '',
    city: 'València',
    province: 'Valencia',
    neighborhood: '',
    street: '',
    streetNumber: '',
    areaSqm: '',
    rooms: '2',
    bathrooms: '1',
    hasElevator: false,
    isFurnished: true,
    hasTerrace: false,
    hasAirConditioning: false,
    advertiserName: defaultName,
    phoneFull: defaultPhone,
    description: '',
    confirmParticular: false,
  };
}

export function validateOwnerPropertyDraft(draft: OwnerPropertyDraft): string | null {
  const priceNum = Number(draft.price);
  if (!Number.isFinite(priceNum) || priceNum <= 0) {
    return 'Indica un precio válido mayor que 0 €.';
  }
  if (!draft.city.trim()) {
    return 'Indica la localidad o ciudad.';
  }
  if (!draft.neighborhood.trim()) {
    return 'Indica el barrio o zona.';
  }
  const areaNum = Number(draft.areaSqm);
  if (!Number.isFinite(areaNum) || areaNum < 8) {
    return 'Indica los metros cuadrados (mínimo 8 m²).';
  }
  const roomsNum = Number(draft.rooms);
  if (!Number.isFinite(roomsNum) || roomsNum < 1) {
    return 'Indica al menos 1 habitación.';
  }
  if (!draft.advertiserName.trim()) {
    return 'Indica el nombre de contacto del propietario.';
  }
  const phoneDigits = draft.phoneFull.replace(/\D/g, '');
  if (phoneDigits.length < 9) {
    return 'Introduce un teléfono de contacto válido (mínimo 9 dígitos).';
  }
  if (!draft.confirmParticular) {
    return 'Confirma que eres el propietario particular o gestor directo sin comisión de agencia.';
  }
  return null;
}

export function maskSpanishPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(-9);
  if (digits.length < 9) return raw.trim();
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} xxx`;
}

export interface ExtractedPropertyScreenshotData {
  operation?: string;
  type?: string;
  price?: string;
  city?: string;
  province?: string;
  neighborhood?: string;
  street?: string;
  streetNumber?: string;
  areaSqm?: string;
  rooms?: string;
  bathrooms?: string;
  hasElevator?: boolean | null;
  isFurnished?: boolean | null;
  hasTerrace?: boolean | null;
  hasAirConditioning?: boolean | null;
  advertiserName?: string;
  phoneFull?: string;
  description?: string;
  isParticular?: boolean | null;
  summary?: string;
}

function normalizeDigits(raw: string | undefined): string {
  if (!raw) return '';
  return raw.replace(/[^\d]/g, '');
}

function normalizeOperation(raw: string | undefined): ListingOperation | null {
  const clean = (raw || '').trim().toLowerCase();
  if (!clean) return null;
  if (clean.includes('venta') || clean.includes('compra')) return 'Venta';
  if (clean.includes('alquil')) return 'Alquiler';
  return null;
}

function normalizePropertyType(raw: string | undefined): PropertyType | null {
  const clean = (raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (!clean) return null;
  if (clean.includes('habitac')) return 'Habitación';
  if (clean.includes('estudio') || clean.includes('loft')) return 'Estudio';
  if (clean.includes('atico')) return 'Ático';
  if (clean.includes('piso') || clean.includes('vivienda') || clean.includes('apart')) {
    return 'Piso';
  }
  return null;
}

export function applyExtractedScreenshotToDraft(
  current: OwnerPropertyDraft,
  extracted: ExtractedPropertyScreenshotData
): { next: OwnerPropertyDraft; filledFields: string[] } {
  const next: OwnerPropertyDraft = { ...current };
  const filledFields: string[] = [];

  const op = normalizeOperation(extracted.operation);
  if (op) {
    next.operation = op;
    filledFields.push('Operación');
  }
  const propType = normalizePropertyType(extracted.type);
  if (propType) {
    next.type = propType;
    filledFields.push('Tipo');
  }
  const priceDigits = normalizeDigits(extracted.price);
  if (priceDigits && Number(priceDigits) >= 50) {
    next.price = priceDigits;
    filledFields.push('Precio');
  }
  if (extracted.city?.trim()) {
    next.city = extracted.city.trim();
    filledFields.push('Localidad');
  }
  if (extracted.province?.trim()) {
    next.province = extracted.province.trim();
    filledFields.push('Provincia');
  }
  if (extracted.neighborhood?.trim()) {
    next.neighborhood = extracted.neighborhood.trim();
    filledFields.push('Barrio');
  }
  if (extracted.street?.trim()) {
    next.street = extracted.street.trim();
    filledFields.push('Calle');
  }
  if (extracted.streetNumber?.trim()) {
    next.streetNumber = extracted.streetNumber.trim();
  }
  const areaDigits = normalizeDigits(extracted.areaSqm);
  if (areaDigits && Number(areaDigits) >= 8) {
    next.areaSqm = areaDigits;
    filledFields.push('m²');
  }
  const roomsDigits = normalizeDigits(extracted.rooms);
  if (roomsDigits && Number(roomsDigits) >= 1) {
    next.rooms = roomsDigits;
    filledFields.push('Habitaciones');
  }
  const bathsDigits = normalizeDigits(extracted.bathrooms);
  if (bathsDigits && Number(bathsDigits) >= 1) {
    next.bathrooms = bathsDigits;
    filledFields.push('Baños');
  }
  if (typeof extracted.hasElevator === 'boolean') {
    next.hasElevator = extracted.hasElevator;
  }
  if (typeof extracted.isFurnished === 'boolean') {
    next.isFurnished = extracted.isFurnished;
  }
  if (typeof extracted.hasTerrace === 'boolean') {
    next.hasTerrace = extracted.hasTerrace;
  }
  if (typeof extracted.hasAirConditioning === 'boolean') {
    next.hasAirConditioning = extracted.hasAirConditioning;
  }
  if (extracted.advertiserName?.trim()) {
    next.advertiserName = extracted.advertiserName.trim();
    filledFields.push('Contacto');
  }
  const phoneDigits = normalizeDigits(extracted.phoneFull);
  if (phoneDigits.length >= 9) {
    next.phoneFull = extracted.phoneFull!.trim();
    filledFields.push('Teléfono');
  }
  if (extracted.description?.trim()) {
    next.description = extracted.description.trim();
    filledFields.push('Descripción');
  }
  if (extracted.isParticular === true) {
    next.confirmParticular = true;
  }

  return { next, filledFields };
}

export function formatSpanishDateDDMMYYYY(date: Date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function createOwnerPropertyRecord(params: {
  draft: OwnerPropertyDraft;
  ownerUid: string;
  ownerEmail?: string;
  existingCount?: number;
  existingRecord?: UnifiedPropertyRecord | null;
  now?: Date;
}): UnifiedPropertyRecord {
  const now = params.now ?? new Date();
  const iso = now.toISOString();
  const d = params.draft;
  const price = Math.round(Number(d.price));
  const areaSqm = Math.round(Number(d.areaSqm));
  const rooms = Math.max(1, Math.round(Number(d.rooms)));
  const bathrooms = Math.max(1, Math.round(Number(d.bathrooms) || 1));
  const phoneClean = d.phoneFull.trim();
  const existing = params.existingRecord;

  const seq = existing ? existing.reference : 9000 + (params.existingCount ?? 0) + 1;
  const id =
    existing?.id ??
    `rp-own-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const rastreaReference = existing?.rastreaReference ?? `RP-P${seq}`;

  const defaultDesc = `${d.type} en ${d.neighborhood.trim()} (${d.city.trim()}), ${areaSqm} m², ${rooms} ${
    rooms === 1 ? 'habitación' : 'habitaciones'
  } y ${bathrooms} ${bathrooms === 1 ? 'baño' : 'baños'}. Publicado directamente por propietario particular.`;

  return {
    id,
    reference: seq,
    rastreaReference,
    origin: 'owner',
    ownerUid: params.ownerUid,
    ownerEmail: params.ownerEmail,
    ownerStatus: existing?.ownerStatus ?? 'activo',
    type: d.type,
    operation: d.operation,
    availabilityLabel: 'Publicado directamente por propietario',
    neighborhood: d.neighborhood.trim(),
    price,
    previousPrice:
      existing && existing.price !== price ? existing.price : existing?.previousPrice,
    city: d.city.trim(),
    province: d.province.trim() || 'Valencia',
    areaSqm,
    rooms,
    bathrooms,
    hasElevator: d.hasElevator,
    isFurnished: d.isFurnished,
    hasTerrace: d.hasTerrace,
    hasAirConditioning: d.hasAirConditioning,
    publishedDate: existing?.publishedDate ?? formatSpanishDateDDMMYYYY(now),
    lastUpdatedDate: formatSpanishDateDDMMYYYY(now),
    addedAt: existing?.addedAt ?? iso,
    updatedAt: iso,
    daysAgo: 0,
    phoneMasked: maskSpanishPhone(phoneClean),
    phoneFull: phoneClean,
    street: d.street.trim() || d.neighborhood.trim(),
    streetNumber: d.streetNumber.trim() || undefined,
    advertiserName: d.advertiserName.trim(),
    description: d.description.trim() || defaultDesc,
    portal: 'Directo Propietario',
  };
}

/**
 * Unifies imported catalog listings and direct owner-submitted listings into ONE
 * deduplicated collection. Owner listings appear first and never duplicate an id.
 * By default paused/rented owner listings are hidden from the public catalog.
 */
export function mergeUnifiedListings(
  catalogListings: ReadonlyArray<PropertyListing>,
  ownerListings: ReadonlyArray<UnifiedPropertyRecord>,
  options?: { includeInactiveOwner?: boolean }
): UnifiedPropertyRecord[] {
  const includeInactive = Boolean(options?.includeInactiveOwner);
  const byId = new Map<string, UnifiedPropertyRecord>();

  for (const own of ownerListings) {
    if (!includeInactive && own.ownerStatus && own.ownerStatus !== 'activo') {
      continue;
    }
    byId.set(own.id, { ...own, origin: 'owner' });
  }

  for (const item of catalogListings) {
    if (byId.has(item.id)) continue;
    byId.set(item.id, {
      ...item,
      origin: 'catalog',
    });
  }

  return Array.from(byId.values());
}

export function isOwnerDirectListing(
  listing: Partial<UnifiedPropertyRecord> | null | undefined
): boolean {
  if (!listing) return false;
  return (
    listing.origin === 'owner' ||
    listing.portal === 'Directo Propietario' ||
    String(listing.id || '').startsWith('rp-own-')
  );
}

export function loadOwnerProperties(): UnifiedPropertyRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OWNER_PROPERTIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOwnerProperties(
  items: ReadonlyArray<UnifiedPropertyRecord>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      OWNER_PROPERTIES_STORAGE_KEY,
      JSON.stringify(items.slice(0, 1000))
    );
  } catch {
    // ignore storage errors
  }
}
