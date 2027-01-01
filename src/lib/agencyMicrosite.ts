export type AgencyOperation = 'Venta' | 'Alquiler';
export type AgencyPropertyType = 'Piso' | 'Ático' | 'Chalet' | 'Estudio' | 'Habitación' | 'Local';
export type AgencyPropertyStatus = 'disponible' | 'reservado' | 'vendido' | 'alquilado';
export type AgencyClientType = 'Vendedor' | 'Comprador' | 'Inquilino' | 'Propietario' | 'Inversor';
export type AgencyClientStatus = 'Nuevo' | 'En seguimiento' | 'Visita agendada' | 'Cerrado' | 'Pausado';
export type AgencyChatMode = 'schedule' | 'always_on' | 'always_off';

export interface AgencyThemeColors {
  primaryDark: string; // Obsidian header, dark CTA, contact & footer
  accent: string; // Warm brass gold accent
  accentText: string; // Text color on accent buttons
  canvas: string; // Light page background
  surfaceAlt: string; // Alternate soft band background (blog, SEO)
  textDark: string; // Primary body text on light backgrounds
  textMuted: string; // Secondary metadata text
}

export interface AgencyKpi {
  value: string;
  label: string;
}

export interface AgencyServiceItem {
  number: string;
  title: string;
  description: string;
}

export interface AgencyProperty {
  id: string;
  reference: string;
  title: string;
  operation: AgencyOperation;
  propertyType: AgencyPropertyType;
  price: number;
  city: string;
  neighborhood: string;
  address: string;
  areaSqm: number;
  rooms: number;
  bathrooms: number;
  floor: string;
  description: string;
  imageUrl: string;
  gallery?: string[];
  features: string[];
  lat: number;
  lng: number;
  status: AgencyPropertyStatus;
  featured: boolean;
  previousPrice?: number;
  hasElevator?: boolean;
  isFurnished?: boolean;
  condition?: 'Obra nueva' | 'Reformado' | 'Buen estado' | 'A reformar';
  energyRating?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  energyConsumption?: string;
  emissionsRating?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  orientation?: string;
  heating?: string;
  yearBuilt?: number;
  communityFee?: number;
  deposit?: string;
  availableFrom?: string;
  petsAllowed?: boolean;
  published?: boolean;
  /** Private agent-only owner contact fields (never exposed on the public microsite). */
  ownerName?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  ownerIdDoc?: string;
  coOwnerName?: string;
  coOwnerPhone?: string;
  coOwnerEmail?: string;
  coOwnerSharePct?: string;
  cadastralRef?: string;
  ownerNotes?: string;
  /** Optional link to the microsite agent and/or partner agency managing this property. */
  assignedAgentId?: string;
  assignedAgencyId?: string;
  createdAt: string;
}

export interface AgencyAgent {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  photoUrl: string;
  /** Optional link to a partner agency so agency totals sum its agents' properties. */
  agencyId?: string;
  visible: boolean;
  createdAt: string;
}

export interface AgencyPartnerAgency {
  id: string;
  name: string;
  city: string;
  province: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl: string;
  visible: boolean;
  createdAt: string;
}

export interface AgencyClient {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: AgencyClientType;
  status: AgencyClientStatus;
  notes: string;
  createdAt: string;
}

export interface AgencyBuyerDemand {
  id: string;
  referenceCode?: string;
  name: string;
  phone: string;
  email: string;
  operation: AgencyOperation;
  propertyType: AgencyPropertyType;
  zones: string;
  minBudget: number;
  maxBudget: number;
  minRooms: number;
  urgency: 'Alta' | 'Media' | 'Flexible';
  imageUrl?: string;
  verified?: boolean;
  notes: string;
  createdAt: string;
}

export interface AgencyBlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverUrl: string;
  readingTime: string;
  publishedAt: string;
  published: boolean;
  body: string;
}

export interface AgencyCustomPage {
  id: string;
  slug: string;
  navLabel: string;
  title: string;
  subtitle: string;
  body: string;
  published: boolean;
  createdAt: string;
}

export interface AgencyChatSchedule {
  enabled: boolean;
  mode: AgencyChatMode;
  timezone: string;
  activeDays: number[]; // 0 = Dom, 1 = Lun ... 6 = Sab
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  greetingMessage: string;
  offlineMessage: string;
}

export interface AgencyChatMessage {
  id: string;
  sender: 'visitor' | 'agency';
  text: string;
  createdAt: string;
}

export interface AgencyChatSession {
  id: string;
  visitorName: string;
  visitorContact: string;
  status: 'open' | 'closed';
  wasOnline: boolean;
  createdAt: string;
  updatedAt: string;
  messages: AgencyChatMessage[];
}

export interface AgencyContactInquiry {
  id: string;
  agencySlug: string;
  targetEmail: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  source:
    | 'contact_form'
    | 'chat_offline'
    | 'property_detail'
    | 'review_feedback'
    | 'valuation'
    | 'inheritance'
    | 'owner_intake'
    | 'fast_sale';
  propertyRef?: string;
  createdAt: string;
  read: boolean;
  serverDelivered?: boolean;
}

export interface AgencyWhistleblowerReport {
  id: string;
  code: string;
  factType: string;
  relation: string;
  description: string;
  occurredAt: string;
  involvedPersons: string;
  anonymous: boolean;
  reporterName?: string;
  reporterContact?: string;
  status: 'Recibida' | 'En revisión' | 'Cerrada';
  createdAt: string;
  responseNote?: string;
}

export interface AgencyReview {
  id: string;
  rating: number;
  authorName: string;
  comment: string;
  createdAt: string;
}

export type AgencyDocumentCategory =
  | 'Nota simple'
  | 'Certificado energético (CEE)'
  | 'Cédula habitabilidad'
  | 'Encargo de venta/alquiler'
  | 'Contrato de arras'
  | 'Contrato de alquiler'
  | 'DNI / Escritura'
  | 'Plano / Fotos'
  | 'Recibo IBI / Comunidad'
  | 'Otro';

export interface AgencyDocument {
  id: string;
  title: string;
  category: AgencyDocumentCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl?: string;
  externalUrl?: string;
  linkedPropertyId?: string;
  linkedDossierId?: string;
  notes?: string;
  createdAt: string;
}

export type AgencyDossierStage =
  | 'Captación'
  | 'Documentación'
  | 'En visitas'
  | 'Oferta / Arras'
  | 'Notaría / Firma'
  | 'Cerrado';

export interface AgencyDossierChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface AgencyDossierNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface AgencyDossier {
  id: string;
  code: string;
  title: string;
  operation: AgencyOperation;
  propertyId: string;
  buyerDemandId?: string;
  stage: AgencyDossierStage;
  checklist: AgencyDossierChecklistItem[];
  notes: AgencyDossierNote[];
  createdAt: string;
  updatedAt: string;
}

export interface AgencyMicrositeConfig {
  id: string;
  slug: string;
  name: string;
  monogram: string;
  tagline: string;
  isRecommended: boolean;
  isTemplate: boolean;
  published: boolean;
  city: string;
  officeAddress: string;
  phone: string;
  whatsapp: string;
  contactEmail: string;
  heroKicker: string;
  heroHeadlineLead: string;
  heroHeadlineAccent: string;
  heroSubtitle: string;
  heroImageUrl: string;
  manifestoKicker: string;
  manifestoHeadlineLead: string;
  manifestoHeadlineAccent: string;
  manifestoBody: string;
  sellKicker: string;
  sellHeadline: string;
  sellBody: string;
  sellCtaLabel: string;
  sellImageUrl: string;
  contactKicker: string;
  contactHeadline: string;
  contactSubtitle: string;
  legalFooter: string;
  officeLat: number;
  officeLng: number;
  googleReviewsUrl?: string;
  mortgagePartnerNote?: string;
  reviews?: AgencyReview[];
  whistleblowerReports?: AgencyWhistleblowerReport[];
  kpis: AgencyKpi[];
  services: AgencyServiceItem[];
  colors: AgencyThemeColors;
  chatSchedule: AgencyChatSchedule;
  properties: AgencyProperty[];
  clients: AgencyClient[];
  buyers: AgencyBuyerDemand[];
  blogPosts: AgencyBlogPost[];
  customPages: AgencyCustomPage[];
  chatSessions: AgencyChatSession[];
  inquiries: AgencyContactInquiry[];
  documents?: AgencyDocument[];
  dossiers?: AgencyDossier[];
  agents?: AgencyAgent[];
  partnerAgencies?: AgencyPartnerAgency[];
  showAgentsSection?: boolean;
  showPartnerAgenciesSection?: boolean;
  updatedAt: string;
}

export interface AgencyColorPreset {
  id: string;
  name: string;
  colors: AgencyThemeColors;
}

export const AGENCY_COLOR_PRESETS: ReadonlyArray<AgencyColorPreset> = [
  {
    id: 'obsidian-gold',
    name: 'Obsidiana y Oro (INVERSIMEDIA)',
    colors: {
      primaryDark: '#111317',
      accent: '#D4AD51',
      accentText: '#111317',
      canvas: '#FFFFFF',
      surfaceAlt: '#F6F5F1',
      textDark: '#14171D',
      textMuted: '#5F6570',
    },
  },
  {
    id: 'navy-coral',
    name: 'Marino y Terracota',
    colors: {
      primaryDark: '#0C1E38',
      accent: '#E05A47',
      accentText: '#FFFFFF',
      canvas: '#FFFFFF',
      surfaceAlt: '#F3F6FA',
      textDark: '#0F2342',
      textMuted: '#53647A',
    },
  },
  {
    id: 'forest-brass',
    name: 'Bosque y Latón',
    colors: {
      primaryDark: '#13261F',
      accent: '#C9A45C',
      accentText: '#13261F',
      canvas: '#FCFCFA',
      surfaceAlt: '#F1F4F1',
      textDark: '#182A23',
      textMuted: '#55665E',
    },
  },
  {
    id: 'slate-azure',
    name: 'Pizarra y Azul Cobalto',
    colors: {
      primaryDark: '#141B26',
      accent: '#2B6CB0',
      accentText: '#FFFFFF',
      canvas: '#FFFFFF',
      surfaceAlt: '#F4F6F9',
      textDark: '#17202C',
      textMuted: '#596678',
    },
  },
  {
    id: 'espresso-sand',
    name: 'Espresso y Arena',
    colors: {
      primaryDark: '#231A15',
      accent: '#C79B6D',
      accentText: '#1D1511',
      canvas: '#FFFEFC',
      surfaceAlt: '#F6F1EC',
      textDark: '#2A201A',
      textMuted: '#6B5D54',
    },
  },
];

export const WEEKDAY_SHORT_LABELS: ReadonlyArray<{ day: number; label: string }> = [
  { day: 1, label: 'Lun' },
  { day: 2, label: 'Mar' },
  { day: 3, label: 'Mié' },
  { day: 4, label: 'Jue' },
  { day: 5, label: 'Vie' },
  { day: 6, label: 'Sáb' },
  { day: 0, label: 'Dom' },
];

export const RESERVED_APP_SLUGS = new Set([
  'api',
  'assets',
  'src',
  'public',
  'buscar',
  'inicio',
  'perfil',
  'facturas',
  'favoritos',
  'tienda',
  'guias',
  'faq',
  'blogs',
  'crm',
  'verificador',
  'visitas',
  'contactar',
  'agencia',
  'planes',
  'hipoteca',
  'barrios',
  'compradores',
  'herramientas',
]);

const STORAGE_KEY = 'rastreapisos_agency_microsites_v1';
const BANNER_DISMISSED_KEY = 'rastreapisos_recommended_agency_dismissed_v1';

export function normalizeAgencySlug(raw: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  if (!cleaned || RESERVED_APP_SLUGS.has(cleaned)) {
    return cleaned ? `${cleaned}-inmobiliaria` : 'mi-inmobiliaria';
  }
  return cleaned;
}

export function buildAgencyMonogram(name: string): string {
  const parts = (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'IM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

export function parseMicrositeSlugFromPath(
  pathname: string,
  search = ''
): { slug: string; pageSlug: string | null } | null {
  if (search) {
    const params = new URLSearchParams(search);
    const querySlug = params.get('microsite');
    if (querySlug) {
      return {
        slug: querySlug.toLowerCase().trim(),
        pageSlug: params.get('pagina') || null,
      };
    }
  }

  const trimmed = (pathname || '/').replace(/^\/+|\/+$/g, '');
  if (!trimmed || trimmed === 'index.html') return null;

  const segments = trimmed.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  const candidate = segments[0].toLowerCase();
  if (
    candidate.includes('.') ||
    RESERVED_APP_SLUGS.has(candidate)
  ) {
    return null;
  }

  return {
    slug: candidate,
    pageSlug: segments[1] ? segments[1].toLowerCase() : null,
  };
}

export function buildMicrositePath(slug: string, pageSlug?: string | null): string {
  const safeSlug = encodeURIComponent(slug.toLowerCase().trim());
  if (pageSlug) {
    return `/${safeSlug}/${encodeURIComponent(pageSlug.toLowerCase().trim())}`;
  }
  return `/${safeSlug}`;
}

export interface ChatAvailabilityStatus {
  isOnline: boolean;
  reason: 'online' | 'disabled' | 'forced_online' | 'forced_offline' | 'outside_days' | 'outside_hours';
  label: string;
  scheduleSummary: string;
}

function parseMinutes(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim());
  if (!m) return -1;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return -1;
  return h * 60 + min;
}

export function formatScheduleSummary(schedule: AgencyChatSchedule): string {
  if (!schedule.enabled) return 'Chat desactivado';
  const ordered = [1, 2, 3, 4, 5, 6, 0];
  const active = ordered.filter((d) => schedule.activeDays.includes(d));
  const names: Record<number, string> = {
    1: 'Lun',
    2: 'Mar',
    3: 'Mié',
    4: 'Jue',
    5: 'Vie',
    6: 'Sáb',
    0: 'Dom',
  };
  let daysLabel = 'Sin días activos';
  if (active.length === 7) {
    daysLabel = 'Todos los días';
  } else if (
    active.length === 5 &&
    active[0] === 1 &&
    active[4] === 5
  ) {
    daysLabel = 'Lun–Vie';
  } else if (active.length > 0) {
    daysLabel = active.map((d) => names[d]).join(', ');
  }
  return `${daysLabel} · ${schedule.startTime}–${schedule.endTime}`;
}

export function evaluateChatAvailability(
  schedule: AgencyChatSchedule,
  now: Date = new Date()
): ChatAvailabilityStatus {
  const summary = formatScheduleSummary(schedule);
  if (!schedule.enabled) {
    return {
      isOnline: false,
      reason: 'disabled',
      label: 'Chat no disponible',
      scheduleSummary: summary,
    };
  }
  if (schedule.mode === 'always_on') {
    return {
      isOnline: true,
      reason: 'forced_online',
      label: 'En línea ahora',
      scheduleSummary: 'Disponible en directo',
    };
  }
  if (schedule.mode === 'always_off') {
    return {
      isOnline: false,
      reason: 'forced_offline',
      label: 'Fuera de horario',
      scheduleSummary: summary,
    };
  }

  let dayOfWeek = now.getDay();
  let currentMinutes = now.getHours() * 60 + now.getMinutes();

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: schedule.timezone || 'Europe/Madrid',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value;
    const hourStr = parts.find((p) => p.type === 'hour')?.value;
    const minuteStr = parts.find((p) => p.type === 'minute')?.value;
    const map: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    if (weekdayStr && weekdayStr in map) dayOfWeek = map[weekdayStr];
    const h = Number(hourStr);
    const min = Number(minuteStr);
    if (Number.isFinite(h) && Number.isFinite(min)) {
      currentMinutes = (h === 24 ? 0 : h) * 60 + min;
    }
  } catch {
    // fallback to local browser clock
  }

  if (!schedule.activeDays.includes(dayOfWeek)) {
    return {
      isOnline: false,
      reason: 'outside_days',
      label: 'Fuera de horario',
      scheduleSummary: summary,
    };
  }

  const startMin = parseMinutes(schedule.startTime);
  const endMin = parseMinutes(schedule.endTime);
  if (startMin < 0 || endMin < 0 || startMin === endMin) {
    return {
      isOnline: false,
      reason: 'outside_hours',
      label: 'Fuera de horario',
      scheduleSummary: summary,
    };
  }

  const withinHours =
    startMin < endMin
      ? currentMinutes >= startMin && currentMinutes < endMin
      : currentMinutes >= startMin || currentMinutes < endMin;

  return {
    isOnline: withinHours,
    reason: withinHours ? 'online' : 'outside_hours',
    label: withinHours ? 'En línea ahora' : 'Fuera de horario',
    scheduleSummary: summary,
  };
}

export interface AgencyPropertyFilter {
  operation?: 'Todos' | AgencyOperation;
  propertyType?: 'Todos' | AgencyPropertyType;
  city?: string;
  neighborhood?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  minArea?: number | null;
  maxArea?: number | null;
  rooms?: string[];
  bathrooms?: string[];
  elevator?: string[];
  areaRanges?: string[];
  features?: string[];
  status?: 'Todos' | AgencyPropertyStatus;
  condition?: string;
  energyGroup?: 'Todos' | 'A-C' | 'D-E' | 'F-G';
  onlyFeatured?: boolean;
  onlyWithPhoto?: boolean;
  onlyPriceDrop?: boolean;
  petsAllowed?: boolean;
  sortBy?: 'recientes' | 'precio_asc' | 'precio_desc' | 'metros_desc' | 'eur_m2_asc';
  query?: string;
}

function normalizeSearchText(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function agencyPropertyHasElevator(item: AgencyProperty): boolean {
  if (typeof item.hasElevator === 'boolean') return item.hasElevator;
  const hay = normalizeSearchText(`${item.floor} ${item.features.join(' ')}`);
  if (hay.includes('sin ascensor')) return false;
  return hay.includes('ascensor');
}

export function agencyPropertyRoomsLabel(rooms: number): string {
  if (!Number.isFinite(rooms) || rooms <= 0) return 'Sin especificar';
  if (rooms === 1) return '1 habitación';
  if (rooms === 2) return '2 habitaciones';
  if (rooms === 3) return '3 habitaciones';
  if (rooms === 4) return '4 habitaciones';
  return '5 o más';
}

export function agencyPropertyBathroomsLabel(bathrooms: number): string {
  if (!Number.isFinite(bathrooms) || bathrooms <= 0) return 'Sin especificar';
  if (bathrooms === 1) return '1 baño';
  if (bathrooms === 2) return '2 baños';
  if (bathrooms === 3) return '3 baños';
  return '4 o más';
}

export function agencyPropertyAreaRangeLabel(areaSqm: number): string {
  if (!Number.isFinite(areaSqm) || areaSqm <= 0) return 'Sin especificar';
  if (areaSqm <= 40) return 'Hasta 40 m²';
  if (areaSqm <= 60) return '41 – 60 m²';
  if (areaSqm <= 80) return '61 – 80 m²';
  if (areaSqm <= 100) return '81 – 100 m²';
  if (areaSqm <= 150) return '101 – 150 m²';
  return 'Más de 150 m²';
}

export function agencyPropertyFeatureMatches(
  item: AgencyProperty,
  featureLabel: string
): boolean {
  const target = normalizeSearchText(featureLabel);
  if (target === 'precio rebajado') {
    return typeof item.previousPrice === 'number' && item.previousPrice > item.price;
  }
  if (target === 'amueblado' && item.isFurnished === true) return true;
  const hay = normalizeSearchText(
    `${item.features.join(' ')} ${item.title} ${item.description}`
  );
  if (target === 'garaje') return hay.includes('garaje');
  if (target === 'parking') return hay.includes('parking') || hay.includes('garaje');
  if (target === 'aire acondicionado') {
    return hay.includes('aire acondicionado') || hay.includes('climatiz');
  }
  return hay.includes(target);
}

export function filterAgencyProperties(
  properties: AgencyProperty[],
  filter: AgencyPropertyFilter
): AgencyProperty[] {
  const op = filter.operation || 'Todos';
  const type = filter.propertyType || 'Todos';
  const city = normalizeSearchText(filter.city || '');
  const neighborhood = normalizeSearchText(filter.neighborhood || '');
  const q = normalizeSearchText(filter.query || '');
  const min =
    typeof filter.minPrice === 'number' && Number.isFinite(filter.minPrice) && filter.minPrice > 0
      ? filter.minPrice
      : null;
  const max =
    typeof filter.maxPrice === 'number' && Number.isFinite(filter.maxPrice) && filter.maxPrice > 0
      ? filter.maxPrice
      : null;
  const minArea =
    typeof filter.minArea === 'number' && Number.isFinite(filter.minArea) && filter.minArea > 0
      ? filter.minArea
      : null;
  const maxArea =
    typeof filter.maxArea === 'number' && Number.isFinite(filter.maxArea) && filter.maxArea > 0
      ? filter.maxArea
      : null;

  const filtered = properties.filter((item) => {
    if (op !== 'Todos' && item.operation !== op) return false;
    if (type !== 'Todos' && item.propertyType !== type) return false;
    if (filter.status && filter.status !== 'Todos' && item.status !== filter.status) {
      return false;
    }
    if (city && city !== 'todas' && city !== 'todos' && normalizeSearchText(item.city) !== city) {
      return false;
    }
    if (
      neighborhood &&
      neighborhood !== 'todos' &&
      neighborhood !== 'todas' &&
      normalizeSearchText(item.neighborhood) !== neighborhood
    ) {
      return false;
    }
    if (min !== null && item.price < min) return false;
    if (max !== null && item.price > max) return false;
    if (minArea !== null && item.areaSqm < minArea) return false;
    if (maxArea !== null && item.areaSqm > maxArea) return false;
    if (filter.rooms && filter.rooms.length > 0) {
      if (!filter.rooms.includes(agencyPropertyRoomsLabel(item.rooms))) return false;
    }
    if (filter.bathrooms && filter.bathrooms.length > 0) {
      if (!filter.bathrooms.includes(agencyPropertyBathroomsLabel(item.bathrooms))) return false;
    }
    if (filter.elevator && filter.elevator.length > 0) {
      const label = agencyPropertyHasElevator(item) ? 'Con ascensor' : 'Sin ascensor';
      if (!filter.elevator.includes(label)) return false;
    }
    if (filter.areaRanges && filter.areaRanges.length > 0) {
      if (!filter.areaRanges.includes(agencyPropertyAreaRangeLabel(item.areaSqm))) return false;
    }
    if (filter.features && filter.features.length > 0) {
      const allMatch = filter.features.every((f) => agencyPropertyFeatureMatches(item, f));
      if (!allMatch) return false;
    }
    if (
      filter.condition &&
      filter.condition !== 'Todos' &&
      item.condition !== filter.condition
    ) {
      return false;
    }
    if (filter.energyGroup && filter.energyGroup !== 'Todos') {
      const r = item.energyRating;
      if (!r) return false;
      if (filter.energyGroup === 'A-C' && !['A', 'B', 'C'].includes(r)) return false;
      if (filter.energyGroup === 'D-E' && !['D', 'E'].includes(r)) return false;
      if (filter.energyGroup === 'F-G' && !['F', 'G'].includes(r)) return false;
    }
    if (filter.onlyFeatured && !item.featured) return false;
    if (filter.onlyWithPhoto && !item.imageUrl?.trim()) return false;
    if (filter.onlyPriceDrop) {
      if (!(typeof item.previousPrice === 'number' && item.previousPrice > item.price)) {
        return false;
      }
    }
    if (filter.petsAllowed && !item.petsAllowed) return false;
    if (q) {
      const haystack = normalizeSearchText(
        `${item.title} ${item.city} ${item.neighborhood} ${item.address} ${item.reference} ${item.propertyType} ${item.features.join(' ')} ${item.description}`
      );
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sortBy = filter.sortBy || 'recientes';
  if (sortBy === 'precio_asc') {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'precio_desc') {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  if (sortBy === 'metros_desc') {
    return [...filtered].sort((a, b) => b.areaSqm - a.areaSqm);
  }
  if (sortBy === 'eur_m2_asc') {
    return [...filtered].sort(
      (a, b) =>
        (a.areaSqm > 0 ? a.price / a.areaSqm : Number.MAX_SAFE_INTEGER) -
        (b.areaSqm > 0 ? b.price / b.areaSqm : Number.MAX_SAFE_INTEGER)
    );
  }
  return [...filtered].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function formatAgencyPrice(price: number, operation: AgencyOperation): string {
  const formatted = Math.round(price || 0).toLocaleString('es-ES');
  return operation === 'Alquiler' ? `${formatted} €/mes` : `${formatted} €`;
}

export function formatSpanishLongDate(isoOrDate: string): string {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export interface AgencyValuationInput {
  operation: AgencyOperation;
  propertyType: AgencyPropertyType;
  zone: string;
  areaSqm: number;
  rooms: number;
  bathrooms: number;
  condition: 'Obra nueva' | 'Reformado' | 'Buen estado' | 'A reformar';
  hasElevator: boolean;
  hasTerrace: boolean;
  hasGarage: boolean;
}

export interface AgencyValuationResult {
  low: number;
  mid: number;
  high: number;
  eurPerSqm: number;
  zoneLabel: string;
  confidence: 'Alta' | 'Media';
}

const VALENCIA_ZONE_BASE_SALE_SQM: Record<string, number> = {
  'sant francesc': 4650,
  'gran via': 4350,
  ruzafa: 4180,
  eixample: 4250,
  'el botanic': 3750,
  arrancapins: 3580,
  trinitat: 3150,
  benimaclet: 3290,
  aiora: 2980,
  'cami fondo': 2790,
  'la petxina': 2890,
  jesus: 2520,
  torrent: 1890,
  paiporta: 1980,
  villamarchante: 1580,
  godelleta: 1490,
};

const VALENCIA_ZONE_BASE_RENT_SQM: Record<string, number> = {
  'sant francesc': 18.5,
  'gran via': 17.6,
  ruzafa: 17.2,
  eixample: 17.0,
  'el botanic': 15.8,
  arrancapins: 15.0,
  trinitat: 14.1,
  benimaclet: 14.4,
  aiora: 13.8,
  'cami fondo': 13.2,
  'la petxina': 13.5,
  jesus: 12.1,
  torrent: 10.6,
  paiporta: 10.8,
  villamarchante: 9.2,
  godelleta: 8.8,
};

export function estimateAgencyValuation(input: AgencyValuationInput): AgencyValuationResult {
  const safeArea = Math.max(15, Math.min(800, Number(input.areaSqm) || 85));
  const zoneKey = normalizeSearchText(input.zone);
  const saleBase = VALENCIA_ZONE_BASE_SALE_SQM[zoneKey];
  const rentBase = VALENCIA_ZONE_BASE_RENT_SQM[zoneKey];
  const baseSqm =
    input.operation === 'Alquiler'
      ? rentBase ?? 13.5
      : saleBase ?? 2950;

  let factor = 1;
  if (input.propertyType === 'Ático') factor += 0.14;
  if (input.propertyType === 'Chalet') factor += 0.08;
  if (input.propertyType === 'Estudio') factor += 0.04;
  if (input.propertyType === 'Local') factor -= 0.12;

  if (input.condition === 'Obra nueva') factor += 0.18;
  else if (input.condition === 'Reformado') factor += 0.1;
  else if (input.condition === 'A reformar') factor -= 0.16;

  if (input.hasElevator) factor += 0.04;
  if (input.hasTerrace) factor += 0.07;
  if (input.hasGarage) factor += 0.05;
  if (input.bathrooms >= 2) factor += 0.03;

  const eurPerSqm =
    input.operation === 'Alquiler'
      ? Number((baseSqm * factor).toFixed(1))
      : Math.round(baseSqm * factor);

  const rawMid = safeArea * eurPerSqm;
  const roundUnit = input.operation === 'Alquiler' ? 25 : 1000;
  const mid = Math.round(rawMid / roundUnit) * roundUnit;
  const low = Math.round((mid * 0.93) / roundUnit) * roundUnit;
  const high = Math.round((mid * 1.07) / roundUnit) * roundUnit;

    return {
    low,
    mid,
    high,
    eurPerSqm,
    zoneLabel: input.zone.trim() || 'Valencia',
    confidence: saleBase !== undefined ? 'Alta' : 'Media',
  };
}

export interface AgencyMortgageInput {
  price: number;
  savings: number;
  years: number;
  interestRatePct: number;
  isNewBuild: boolean;
}

export interface AgencyMortgageResult {
  monthlyPayment: number;
  loanAmount: number;
  downPaymentForProperty: number;
  purchaseCosts: number;
  minSavingsRecommended: number;
  recommendedNetIncome: number;
  costsLabel: string;
  insufficientSavings: boolean;
}

export function calculateAgencyMortgage(input: AgencyMortgageInput): AgencyMortgageResult {
  const price = Math.max(10000, Number(input.price) || 0);
  const savings = Math.max(0, Number(input.savings) || 0);
  const years = Math.max(5, Math.min(40, Number(input.years) || 30));
  const annualRate = Math.max(0, Math.min(15, Number(input.interestRatePct) || 0)) / 100;

  // Comunidad Valenciana approximate purchase costs:
  // Segunda mano: ITP (~10%) + notaría/registro/gestoría/tasación (~1.5%..2%) ≈ 11.5%
  // Obra nueva: IVA (10%) + AJD (1.5%) + notaría/registro/gestoría/tasación (~1.5%) ≈ 13%
  const costsRate = input.isNewBuild ? 0.13 : 0.115;
  const purchaseCosts = Math.round(price * costsRate);
  const downPaymentForProperty = Math.max(0, savings - purchaseCosts);
  const loanAmount = Math.max(0, price - downPaymentForProperty);

  const months = years * 12;
  const monthlyRate = annualRate / 12;
  let monthlyPayment = 0;
  if (loanAmount > 0 && months > 0) {
    if (monthlyRate === 0) {
      monthlyPayment = loanAmount / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyPayment = (loanAmount * monthlyRate * factor) / (factor - 1);
    }
  }
  const roundedMonthly = Math.round(monthlyPayment);
  const minSavingsRecommended = Math.round(price * 0.2 + purchaseCosts);
  const recommendedNetIncome = Math.round(roundedMonthly / 0.35);

  return {
    monthlyPayment: roundedMonthly,
    loanAmount: Math.round(loanAmount),
    downPaymentForProperty: Math.round(downPaymentForProperty),
    purchaseCosts,
    minSavingsRecommended,
    recommendedNetIncome,
    costsLabel: input.isNewBuild
      ? 'Gastos de compra aprox. (IVA, AJD, notaría...)'
      : 'Gastos de compra aprox. (ITP, notaría...)',
    insufficientSavings: savings < minSavingsRecommended,
  };
}

export function matchBuyerDemands(
  buyers: AgencyBuyerDemand[],
  criteria: {
    operation: AgencyOperation;
    zone?: string;
    price?: number | null;
    rooms?: number | null;
  }
): AgencyBuyerDemand[] {
  const norm = (s: string) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  const targetZone = norm(criteria.zone || '');
  const price =
    typeof criteria.price === 'number' && Number.isFinite(criteria.price) && criteria.price > 0
      ? criteria.price
      : null;
  const rooms =
    typeof criteria.rooms === 'number' && Number.isFinite(criteria.rooms) && criteria.rooms > 0
      ? criteria.rooms
      : null;

  return buyers.filter((b) => {
    if (b.operation !== criteria.operation) return false;
    if (targetZone && targetZone !== 'otra') {
      const zHay = norm(b.zones);
      if (!zHay.includes(targetZone)) return false;
    }
    if (price !== null) {
      // A demand matches if the owner's asking price is within the buyer's max budget (with 5% flexibility)
      if (price > b.maxBudget * 1.05) return false;
    }
    if (rooms !== null && b.minRooms > 0) {
      if (rooms < b.minRooms) return false;
    }
    return true;
  });
}

export function computeDemandZoneStats(
  buyers: AgencyBuyerDemand[]
): Array<{ zone: string; count: number; ventaCount: number; alquilerCount: number }> {
  const map = new Map<string, { zone: string; count: number; ventaCount: number; alquilerCount: number }>();
  for (const b of buyers) {
    const tokens = (b.zones || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    for (const token of tokens) {
      const key = token
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const existing = map.get(key) || { zone: token, count: 0, ventaCount: 0, alquilerCount: 0 };
      existing.count += 1;
      if (b.operation === 'Venta') existing.ventaCount += 1;
      else existing.alquilerCount += 1;
      map.set(key, existing);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.zone.localeCompare(b.zone, 'es'));
}

export function formatDemandDateEs(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function createInversimediaDefaultMicrosite(): AgencyMicrositeConfig {
  const nowIso = new Date().toISOString();
  return {
    id: 'agency-inversimedia',
    slug: 'inversimedia',
    name: 'INVERSIMEDIA',
    monogram: 'IM',
    tagline: 'Gestión inmobiliaria con criterio.',
    isRecommended: true,
    isTemplate: true,
    published: true,
    city: 'Valencia',
    officeAddress: 'Calle Marques del Turia, 45, 1er Piso, Oficina 1 · 46005 Valencia',
    phone: '+34 685 36 75 33',
    whatsapp: '34685367533',
    contactEmail: 'inversimedia@gmail.com',
    heroKicker: 'VALENCIA · VENTA · ALQUILER · INVERSIÓN',
    heroHeadlineLead: 'Tu próximo lugar',
    heroHeadlineAccent: 'empieza aquí.',
    heroSubtitle:
      'Una inmobiliaria diferente: selección cuidada, estrategia real y trato cercano.',
    heroImageUrl: '/src/assets/images/inversimedia_hero_staircase_1798715722538.jpg',
    manifestoKicker: 'INVERSIMEDIA',
    manifestoHeadlineLead: 'Inmobiliaria con criterio.',
    manifestoHeadlineAccent: 'Diseñada para decidir mejor.',
    manifestoBody:
      'Seleccionamos y presentamos cada inmueble para que entiendas lo importante, hasta el último detalle.',
    sellKicker: 'VENDE CON INVERSIMEDIA',
    sellHeadline: 'Tu inmueble merece más que un anuncio.',
    sellBody:
      'Fotografía, estrategia de precio, difusión multicanal y seguimiento comercial desde el primer minuto.',
    sellCtaLabel: 'Quiero vender mi inmueble',
    sellImageUrl: '/src/assets/images/inversimedia_sell_lounge_1798715722898.jpg',
    contactKicker: 'HABLEMOS',
    contactHeadline: '¿Buscas casa o quieres vender?',
    contactSubtitle: 'Cuéntanos qué necesitas. Te respondemos con una propuesta concreta.',
    legalFooter:
      'INVERSIMEDIA · Calle Marqués del Turia, 45, 1.er Piso, Oficina 1, Valencia. Las consultas del formulario se envían directamente a inversimedia@gmail.com.',
    officeLat: 39.4666,
    officeLng: -0.3694,
    kpis: [
      { value: '13', label: 'Inmuebles en cartera' },
      { value: '335', label: 'Clientes asesorados' },
      { value: 'Valencia', label: 'Zona principal' },
    ],
    services: [
      {
        number: '01',
        title: 'Valoración de viviendas',
        description:
          'Calculamos el valor real de tu inmueble con comparables actualizados del barrio y una estrategia de salida realista.',
      },
      {
        number: '02',
        title: 'Venta de inmuebles',
        description:
          'Nos encargamos de la ficha editorial, fotos, visitas cualificadas, negociación y acompañamiento hasta notaría.',
      },
      {
        number: '03',
        title: 'Alquiler de viviendas',
        description:
          'Gestionamos publicación, filtrado de solvencia, seguro de impagos, contrato LAU y entrega de llaves sin fricciones.',
      },
      {
        number: '04',
        title: 'Asesoramiento a compradores',
        description:
          'Analizamos documentación, cargas, potencial de reforma e impuestos para que decidas con datos claros antes de firmar.',
      },
    ],
    colors: { ...AGENCY_COLOR_PRESETS[0].colors },
    chatSchedule: {
      enabled: true,
      mode: 'schedule',
      timezone: 'Europe/Madrid',
      activeDays: [1, 2, 3, 4, 5],
      startTime: '09:00',
      endTime: '20:00',
      greetingMessage:
        'Hola, somos el equipo de INVERSIMEDIA. Estamos en línea para resolver tus dudas sobre pisos en venta, alquiler o valoración.',
      offlineMessage:
        'Ahora mismo estamos fuera de horario (L–V 09:00–20:00). Déjanos tu consulta y la recibiremos en inversimedia@gmail.com para responderte al abrir.',
    },
    properties: [
      {
        id: 'im-prop-1',
        reference: 'IM-1042',
        assignedAgentId: 'agent-jose-antonio',
        assignedAgencyId: 'partner-im-alboraya',
        title: 'Habitación luminosa en piso compartido en Jesús',
        operation: 'Alquiler',
        propertyType: 'Habitación',
        price: 600,
        previousPrice: 650,
        city: 'Valencia',
        neighborhood: 'Jesús',
        address: 'C/ Gaspar Aguilar, Jesús',
        areaSqm: 18,
        rooms: 1,
        bathrooms: 1,
        floor: '3.ª con ascensor',
        description:
          'Habitación exterior muy luminosa con cama doble de 150 cm, escritorio ergonómico, armario empotrado de gran capacidad y cerradura individual. Ubicada en un piso recién reformado y silencioso junto al metro de Jesús, supermercados y zonas verdes. Ambiente tranquilo ideal para profesionales o estudiantes de máster. Cocina equipada con electrodomésticos modernos, salón compartido amplio y conexión wifi de fibra de alta velocidad incluida en la organización de la vivienda.',
        imageUrl: '/src/assets/images/bedroom_double_modern_1798385724357.jpg',
        gallery: [
          '/src/assets/images/bedroom_double_modern_1798385724357.jpg',
          '/src/assets/images/sketch_rp12_bright_kitchen_1798378915249.jpg',
          '/src/assets/images/sketch_rp13_modern_bath_1798378916396.jpg',
          '/src/assets/images/sketch_rp7_shared_living_1798378402387.jpg',
          '/src/assets/images/barrio_jesus_1798590580195.jpg',
        ],
        features: [
          'Ascensor',
          'Amueblado',
          'Wifi fibra',
          'Escritorio',
          'Armario empotrado',
          'Aire acondicionado',
          'Cocina equipada',
          'Cerradura en puerta',
          'Gastos transparentes',
        ],
        lat: 39.4573,
        lng: -0.3887,
        status: 'disponible',
        featured: true,
        hasElevator: true,
        isFurnished: true,
        condition: 'Reformado',
        energyRating: 'D',
        energyConsumption: '108 kWh/m² año',
        emissionsRating: 'D',
        orientation: 'Sur / Exterior',
        heating: 'Bomba de calor / frío',
        yearBuilt: 1998,
        deposit: '1 mes de fianza',
        availableFrom: 'Disponible ya',
        petsAllowed: false,
        createdAt: nowIso,
      },
      {
        id: 'im-prop-2',
        assignedAgentId: 'agent-jose-antonio',
        assignedAgencyId: 'partner-im-alboraya',
        reference: 'IM-1048',
        title: 'Piso amueblado de 1 habitación con terraza en Aiora',
        operation: 'Alquiler',
        propertyType: 'Piso',
        price: 1250,
        city: 'Valencia',
        neighborhood: 'Aiora',
        address: 'C/ de les Illes Canàries, Aiora',
        areaSqm: 62,
        rooms: 1,
        bathrooms: 1,
        floor: '4.ª con ascensor',
        description:
          'Vivienda completamente equipada y lista para entrar a vivir en una de las calles mejor comunicadas de Aiora. Destaca por su cocina abierta de diseño, salón con salida directa a una terraza privada soleada orientada al este y dormitorio doble con amplio almacenamiento. Excelente conexión a pie con el Jardín del Turia, la Ciudad de las Artes y el metro Ayora. Finca cuidada con ascensor y vecinos tranquilos.',
        imageUrl: '/src/assets/images/sketch_rp12_bright_kitchen_1798378915249.jpg',
        gallery: [
          '/src/assets/images/sketch_rp12_bright_kitchen_1798378915249.jpg',
          '/src/assets/images/sketch_rp15_sunny_terrace_1798378916920.jpg',
          '/src/assets/images/bedroom_double_med_1798385722931.jpg',
          '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
          '/src/assets/images/sketch_rp13_modern_bath_1798378916396.jpg',
        ],
        features: [
          'Terraza privada',
          'Aire acondicionado',
          'Ascensor',
          'Amueblado',
          'Cocina americana',
          'Ventanas Climalit',
          'Electrodomésticos',
          'Puerta blindada',
          'Cerca del metro',
        ],
        lat: 39.4659,
        lng: -0.3472,
        status: 'disponible',
        featured: true,
        hasElevator: true,
        isFurnished: true,
        condition: 'Reformado',
        energyRating: 'C',
        energyConsumption: '84 kWh/m² año',
        emissionsRating: 'C',
        orientation: 'Este (sol de mañana)',
        heating: 'Split frío / calor',
        yearBuilt: 2006,
        deposit: '1 mes de fianza',
        availableFrom: 'Entrada inmediata',
        petsAllowed: false,
        createdAt: nowIso,
      },
      {
        id: 'im-prop-3',
        assignedAgentId: 'agent-jose-antonio',
        assignedAgencyId: 'partner-im-alboraya',
        reference: 'IM-1051',
        title: 'Piso reformado con terraza y ascensor en Aiora',
        operation: 'Alquiler',
        propertyType: 'Piso',
        price: 1100,
        previousPrice: 1180,
        city: 'Valencia',
        neighborhood: 'Aiora',
        address: 'Av. del Puerto, Aiora',
        areaSqm: 74,
        rooms: 2,
        bathrooms: 1,
        floor: '2.ª con ascensor',
        description:
          'Espacioso salón-comedor con ventanales climalit y salida a balcón-terraza, cocina americana a estrenar con encimera de cuarzo y dos dormitorios silenciosos con ventilación cruzada. Vivienda muy funcional situada en plena Avenida del Puerto, a un paso de comercios, colegios, transporte público y carril bici hacia la playa de la Malvarrosa. Reforma integral con iluminación LED y baño moderno con plato de ducha.',
        imageUrl: '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
        gallery: [
          '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
          '/src/assets/images/sketch_rp12_bright_kitchen_1798378915249.jpg',
          '/src/assets/images/bedroom_single_nordic_1798385721674.jpg',
          '/src/assets/images/sketch_rp5_corner_balcony_1798378400131.jpg',
          '/src/assets/images/sketch_rp13_modern_bath_1798378916396.jpg',
        ],
        features: [
          'Ascensor',
          'Ventanas Climalit',
          'Cocina equipada',
          'Balcón / Terraza',
          'Ventilación cruzada',
          'Iluminación LED',
          'Ducha con mampara',
          'Suelo porcelánico',
          'Transporte cercano',
        ],
        lat: 39.4638,
        lng: -0.3511,
        status: 'disponible',
        featured: true,
        hasElevator: true,
        isFurnished: false,
        condition: 'Reformado',
        energyRating: 'B',
        energyConsumption: '59 kWh/m² año',
        emissionsRating: 'B',
        orientation: 'Noreste / Suroeste',
        heating: 'Aire acondicionado inverter',
        yearBuilt: 2002,
        deposit: '1 mes de fianza',
        availableFrom: 'Disponible ya',
        petsAllowed: true,
        createdAt: nowIso,
      },
      {
        id: 'im-prop-4',
        assignedAgentId: 'agent-jose-antonio',
        assignedAgencyId: 'partner-im-alboraya',
        reference: 'IM-2015',
        title: 'Piso exterior de 3 habitaciones y 2 baños en Camí Fondo',
        operation: 'Venta',
        propertyType: 'Piso',
        price: 225000,
        city: 'Valencia',
        neighborhood: 'Camí Fondo',
        address: 'C/ de l’Alguer, Camí Fondo',
        areaSqm: 98,
        rooms: 3,
        bathrooms: 2,
        floor: '5.ª con ascensor',
        description:
          'Luminoso piso familiar listo para entrar a vivir, a cinco minutos de la Ciudad de las Artes y las Ciencias. Finca cuidada con patio renovado.',
        imageUrl: '/src/assets/images/news_valuation_interior_1798706920565.jpg',
        features: ['Exterior', 'Ascensor', '2 baños completos', 'Orientación sur'],
        lat: 39.4622,
        lng: -0.3563,
        status: 'disponible',
        featured: true,
        previousPrice: 235000,
        hasElevator: true,
        isFurnished: false,
        condition: 'Buen estado',
        energyRating: 'D',
        petsAllowed: true,
        createdAt: nowIso,
      },
      {
        id: 'im-prop-5',
        assignedAgentId: 'agent-ana-maria',
        assignedAgencyId: 'partner-im-alfafar',
        reference: 'IM-2023',
        title: 'Chalet independiente con piscina en Villamarchante',
        operation: 'Venta',
        propertyType: 'Chalet',
        price: 239000,
        city: 'Villamarchante',
        neighborhood: 'Urbanización',
        address: 'Partida Les Rambles, Villamarchante',
        areaSqm: 168,
        rooms: 4,
        bathrooms: 2,
        floor: '2 plantas',
        description:
          'Vivienda unifamiliar sobre parcela de 650 m² con piscina privada, porche cubierto, garaje para dos coches y rápido acceso a Valencia por CV-35.',
        imageUrl: '/src/assets/images/chalet_particular_valencia_1798708382861.jpg',
        features: ['Piscina privada', 'Jardín 650 m²', 'Garaje', 'Terraza'],
        lat: 39.5664,
        lng: -0.6184,
        status: 'disponible',
        featured: true,
        createdAt: nowIso,
      },
      {
        id: 'im-prop-6',
        assignedAgentId: 'agent-ana-maria',
        assignedAgencyId: 'partner-im-alfafar',
        reference: 'IM-2031',
        title: 'Ático con terraza soleada en Eixample / Ruzafa',
        operation: 'Venta',
        propertyType: 'Ático',
        price: 365000,
        city: 'Valencia',
        neighborhood: 'Ruzafa',
        address: 'C/ de Sueca, Ruzafa',
        areaSqm: 108,
        rooms: 2,
        bathrooms: 2,
        floor: '6.ª con ascensor',
        description:
          'Ático de diseño en finca clásica rehabilitada, con terraza privativa de 28 m², carpintería de roble y aislamiento acústico integral.',
        imageUrl: '/src/assets/images/sketch_rp15_sunny_terrace_1798378916920.jpg',
        features: ['Terraza 28 m²', 'Finca clásica', 'Ascensor', 'Domótica'],
        lat: 39.4614,
        lng: -0.3719,
        status: 'disponible',
        featured: true,
        previousPrice: 379000,
        hasElevator: true,
        isFurnished: false,
        condition: 'Reformado',
        energyRating: 'B',
        petsAllowed: true,
        createdAt: nowIso,
      },
    ],
    clients: [
      {
        id: 'im-cli-1',
        name: 'Laura Martínez',
        email: 'laura.m@ejemplo.es',
        phone: '612 340 118',
        type: 'Vendedor',
        status: 'En seguimiento',
        notes: 'Interesada en valorar piso de 3 habitaciones en Ruzafa antes de verano.',
        createdAt: nowIso,
      },
      {
        id: 'im-cli-2',
        name: 'Carlos Navarro',
        email: 'c.navarro@ejemplo.es',
        phone: '645 812 093',
        type: 'Comprador',
        status: 'Visita agendada',
        notes: 'Hipoteca preaprobada hasta 260.000 €. Prioriza Aiora y Camí Fondo.',
        createdAt: nowIso,
      },
    ],
    buyers: [
      {
        id: 'im-buy-1',
        referenceCode: '927',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Piso',
        zones: 'Torrent',
        minBudget: 180000,
        maxBudget: 279000,
        minRooms: 3,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
        verified: true,
        notes: 'Busca vivienda con ascensor y balcón cerca del metro.',
        createdAt: '2026-12-21T10:00:00.000Z',
      },
      {
        id: 'im-buy-2',
        referenceCode: '808',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Piso',
        zones: 'Torrent',
        minBudget: 190000,
        maxBudget: 279000,
        minRooms: 3,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/news_valuation_interior_1798706920565.jpg',
        verified: true,
        notes: 'Financiación revisada, preferencia por garaje.',
        createdAt: '2026-12-17T10:00:00.000Z',
      },
      {
        id: 'im-buy-3',
        referenceCode: '738',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Piso',
        zones: 'Arrancapins',
        minBudget: 250000,
        maxBudget: 330000,
        minRooms: 3,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/sketch_rp15_sunny_terrace_1798378916920.jpg',
        verified: true,
        notes: 'Prioriza luz natural, finca cuidada y 2 baños.',
        createdAt: '2026-12-14T11:00:00.000Z',
      },
      {
        id: 'im-buy-4',
        referenceCode: '725',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Piso',
        zones: 'Arrancapins',
        minBudget: 240000,
        maxBudget: 330000,
        minRooms: 2,
        urgency: 'Media',
        imageUrl: '/src/assets/images/hero_mediterranean_home_1798706920403.jpg',
        verified: true,
        notes: 'Abierto a pequeña actualización si tiene buena distribución.',
        createdAt: '2026-12-14T09:00:00.000Z',
      },
      {
        id: 'im-buy-5',
        referenceCode: '630',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Chalet',
        zones: 'Godelleta',
        minBudget: 300000,
        maxBudget: 490000,
        minRooms: 4,
        urgency: 'Media',
        imageUrl: '/src/assets/images/chalet_particular_valencia_1798708382861.jpg',
        verified: true,
        notes: 'Familia busca chalet con parcela y piscina.',
        createdAt: '2026-12-08T10:00:00.000Z',
      },
      {
        id: 'im-buy-6',
        referenceCode: '555',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Piso',
        zones: 'Trinitat',
        minBudget: 220000,
        maxBudget: 299000,
        minRooms: 3,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/sketch_rp12_bright_kitchen_1798378915249.jpg',
        verified: true,
        notes: 'Cercanía a Jardines del Real / Viveros.',
        createdAt: '2026-12-05T10:00:00.000Z',
      },
      {
        id: 'im-buy-7',
        referenceCode: '495',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Piso',
        zones: 'La Petxina',
        minBudget: 210000,
        maxBudget: 285000,
        minRooms: 3,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/barrio_russafa_1798590109417.jpg',
        verified: true,
        notes: 'Entrada ahorrada y disponibilidad para firmar arras.',
        createdAt: '2026-12-03T10:00:00.000Z',
      },
      {
        id: 'im-buy-8',
        referenceCode: '472',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Ático',
        zones: 'Ruzafa',
        minBudget: 290000,
        maxBudget: 390000,
        minRooms: 2,
        urgency: 'Flexible',
        imageUrl: '/src/assets/images/barrio_eixample_1798590110033.jpg',
        verified: true,
        notes: 'Prioriza terraza soleada y finca con ascensor.',
        createdAt: '2026-12-02T10:00:00.000Z',
      },
      {
        id: 'im-buy-9',
        referenceCode: '471',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Venta',
        propertyType: 'Piso',
        zones: 'Gran Vía',
        minBudget: 280000,
        maxBudget: 420000,
        minRooms: 3,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/inversimedia_sell_lounge_1798715722898.jpg',
        verified: true,
        notes: 'Comprador directo sin necesidad de venta previa.',
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'im-buy-10',
        referenceCode: '910',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'Aiora',
        minBudget: 900,
        maxBudget: 1200,
        minRooms: 2,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/sketch_rp12_bright_kitchen_1798378915249.jpg',
        verified: true,
        notes: 'Contrato indefinido, solvencia verificada para seguro de impagos.',
        createdAt: '2026-12-28T10:00:00.000Z',
      },
      {
        id: 'im-buy-11',
        referenceCode: '906',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'Arrancapins',
        minBudget: 950,
        maxBudget: 1200,
        minRooms: 2,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
        verified: true,
        notes: 'Pareja trabajadora, entrada inmediata.',
        createdAt: '2026-12-27T10:00:00.000Z',
      },
      {
        id: 'im-buy-12',
        referenceCode: '899',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'Ruzafa',
        minBudget: 900,
        maxBudget: 1250,
        minRooms: 1,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/bedroom_double_modern_1798385724357.jpg',
        verified: true,
        notes: 'Larga estancia, sin mascotas.',
        createdAt: '2026-12-26T10:00:00.000Z',
      },
      {
        id: 'im-buy-13',
        referenceCode: '894',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'El Botanic',
        minBudget: 750,
        maxBudget: 999,
        minRooms: 1,
        urgency: 'Media',
        imageUrl: '/src/assets/images/barrio_carmen_1798590110141.jpg',
        verified: true,
        notes: 'Profesional en remoto con nómina estable.',
        createdAt: '2026-12-25T10:00:00.000Z',
      },
      {
        id: 'im-buy-14',
        referenceCode: '888',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'La Petxina',
        minBudget: 700,
        maxBudget: 850,
        minRooms: 1,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/barrio_patraix_1798590147697.jpg',
        verified: true,
        notes: 'Busca piso tranquilo y luminoso.',
        createdAt: '2026-12-24T10:00:00.000Z',
      },
      {
        id: 'im-buy-15',
        referenceCode: '881',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'Paiporta',
        minBudget: 850,
        maxBudget: 1200,
        minRooms: 2,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/news_neighborhood_street_1798706921054.jpg',
        verified: true,
        notes: 'Familia con dos contratos indefinidos.',
        createdAt: '2026-12-23T10:00:00.000Z',
      },
      {
        id: 'im-buy-16',
        referenceCode: '874',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'Benimaclet',
        minBudget: 850,
        maxBudget: 1250,
        minRooms: 2,
        urgency: 'Media',
        imageUrl: '/src/assets/images/barrio_benimaclet_1798590109974.jpg',
        verified: true,
        notes: 'Prefiere piso amueblado cerca de tranvía/metro.',
        createdAt: '2026-12-22T10:00:00.000Z',
      },
      {
        id: 'im-buy-17',
        referenceCode: '869',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Ático',
        zones: 'Playa de Farnals',
        minBudget: 950,
        maxBudget: 1250,
        minRooms: 2,
        urgency: 'Flexible',
        imageUrl: '/src/assets/images/barrio_cabanyal_1798590110630.jpg',
        verified: true,
        notes: 'Larga estancia cerca del mar.',
        createdAt: '2026-12-20T10:00:00.000Z',
      },
      {
        id: 'im-buy-18',
        referenceCode: '862',
        name: 'Cliente verificado',
        phone: '685 367 533',
        email: 'inversimedia@gmail.com',
        operation: 'Alquiler',
        propertyType: 'Piso',
        zones: 'Gran Vía',
        minBudget: 1100,
        maxBudget: 1500,
        minRooms: 2,
        urgency: 'Alta',
        imageUrl: '/src/assets/images/inversimedia_hero_staircase_1798715722538.jpg',
        verified: true,
        notes: 'Ejecutivo con solvencia contrastada.',
        createdAt: '2026-12-19T10:00:00.000Z',
      },
    ],
    blogPosts: [
      {
        id: 'im-blog-1',
        slug: 'donde-se-firma-mas-en-valencia',
        title: 'Dónde se firma más en Valencia: códigos postales, precios y operaciones',
        excerpt:
          'Precio por m² y número de compraventas reales en nuevos códigos postales de Valencia, comparados con los pisos de INVERSIMEDIA. Con consejos prácticos.',
        category: 'Mercado',
        coverUrl: '/src/assets/images/barrio_russafa_1798590109417.jpg',
        readingTime: '4 min',
        publishedAt: '2026-12-30',
        published: true,
        body: 'Ruzafa (46006), Aiora (46022), Camí Fondo (46023) y Arrancapins (46007) siguen concentrando buena parte de las operaciones reales en Valencia ciudad. Los compradores valoran cada vez más la eficiencia energética, la luz natural y contar con terraza o balcón exterior.\n\nAnalizar los cierres reales por código postal evita guiarse únicamente por precios de anuncio inflados y permite negociar con argumentos sólidos.',
      },
      {
        id: 'im-blog-2',
        slug: 'hipoteca-en-valencia-2027',
        title: 'Hipoteca en Valencia: lo que pagarás de más en enero de 2027',
        excerpt:
          'El euríbor cierra diciembre al alza. Calculamos cuánto sube tu hipoteca en enero según el código postal de tu piso en Valencia y el alquiler.',
        category: 'Hipotecas',
        coverUrl: '/src/assets/images/news_mortgage_keys_1798706920563.jpg',
        readingTime: '5 min',
        publishedAt: '2026-12-28',
        published: true,
        body: 'Antes de firmar una compra o revisar una hipoteca variable conviene comparar el esfuerzo mensual frente al alquiler en la misma zona. Con una entrada del 20% más gastos, el tipo fijo o mixto competitivo sigue aportando estabilidad presupuestaria.\n\nEn INVERSIMEDIA te ayudamos a preparar la documentación financiera antes de iniciar visitas para llegar con fuerza a la negociación.',
      },
      {
        id: 'im-blog-3',
        slug: 'inmuebles-nuevos-esta-semana-valencia',
        title: 'Inmuebles nuevos esta semana en Valencia: 5 en venta y 3 alquileres',
        excerpt:
          'Nuevos inmuebles de INVERSIMEDIA en Valencia: pisos en Aiora, Camí Fondo, Ruzafa y chalet en Villamarchante. Precios y perfil ideal.',
        category: 'Novedades',
        coverUrl: '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
        readingTime: '3 min',
        publishedAt: '2026-12-27',
        published: true,
        body: 'Esta semana incorporamos viviendas listas para entrar a vivir en Aiora, Camí Fondo y Jesús, además de un ático reformado en Ruzafa con terraza privativa.\n\nSi buscas una tipología concreta, puedes dejarnos tu solicitud en la sección de Compradores e inquilinos para recibir aviso antes de su publicación abierta.',
      },
      {
        id: 'im-blog-4',
        slug: 'precio-de-salida-y-dinero-neto',
        title: 'Precio de salida y dinero neto: calcula tu piso en Valencia antes de vender',
        excerpt:
          'Calcula el precio de tu piso en Valencia con €/m² por distrito y descubre cuánto te queda tras IRPF y plusvalía municipal antes de ponerlo a la venta.',
        category: 'Venta',
        coverUrl: '/src/assets/images/news_valuation_interior_1798706920565.jpg',
        readingTime: '5 min',
        publishedAt: '2026-12-25',
        published: true,
        body: 'Vender por encima de mercado suele provocar el efecto contrario: el anuncio se estanca y acaba sufriendo rebajas mayores semanas después. Contrastar precios de cierre recientes del barrio y estimar desde el día uno los gastos de venta (plusvalía municipal, cancelación registral e IRPF si procede) te da una foto fiel del importe neto.\n\nUsa nuestra herramienta de valoración gratuita o consúltanos en inversimedia@gmail.com.',
      },
      {
        id: 'im-blog-5',
        slug: 'precio-medio-euros-m2-valencia',
        title: 'Precio medio o euros por m²: por qué el titular engaña en Valencia',
        excerpt:
          'Del Notariado a la cartera de INVERSIMEDIA: compara euros por m² en Valencia por código postal y aprende a no fiarte solo del precio medio.',
        category: 'Mercado',
        coverUrl: '/src/assets/images/barrio_eixample_1798590110033.jpg',
        readingTime: '4 min',
        publishedAt: '2026-12-23',
        published: true,
        body: 'No cuesta lo mismo una vivienda interior sin ascensor que un quinto exterior con terraza en la misma calle. Comparar siempre por €/m² útil, altura, estado de reforma y orientación permite acertar tanto al comprar como al fijar un precio de salida realista.',
      },
      {
        id: 'im-blog-6',
        slug: 'pon-precio-a-tu-piso-5-pasos',
        title: 'Pon precio a tu piso: 5 pasos para calcular su valor en Valencia',
        excerpt:
          'Cómo calcular el valor de tu piso en Valencia: precios por distrito, comparables, impuestos al vender y un ejemplo con números.',
        category: 'Venta',
        coverUrl: '/src/assets/images/inversimedia_sell_lounge_1798715722898.jpg',
        readingTime: '6 min',
        publishedAt: '2026-12-21',
        published: true,
        body: 'Paso 1: define los metros útiles reales. Paso 2: selecciona al menos tres comparables vendidos en los últimos 6 meses. Paso 3: ajusta por ascensor, terraza, luz y reforma. Paso 4: revisa la demanda activa en tu barrio. Paso 5: fija un margen de negociación sensato.',
      },
      {
        id: 'im-blog-7',
        slug: 'guia-gastos-comprar-vivienda-valencia',
        title: 'Guía de gastos al comprar vivienda en Valencia: ITP, notaría y registro',
        excerpt:
          'ITP, notaría, registro y gestoría: cuánto cuesta comprar una vivienda en Valencia, con ejemplos claros y qué cambia si es obra nueva.',
        category: 'Compra',
        coverUrl: '/src/assets/images/sketch_rp12_bright_kitchen_1798378915249.jpg',
        readingTime: '5 min',
        publishedAt: '2026-12-19',
        published: true,
        body: 'Al precio de compraventa hay que añadir los impuestos y gastos de formalización (en vivienda usada, ITP autonómico más notaría, registro y gestoría; en obra nueva, IVA y AJD). Planificar este colchón desde el principio evita sorpresas antes de la firma.',
      },
      {
        id: 'im-blog-8',
        slug: 'alquiler-valencia-como-preparar-piso',
        title: 'Alquiler en Valencia: cómo preparar tu piso para cerrar antes',
        excerpt:
          'Pequeñas mejoras de iluminación, orden y documentación que reducen el tiempo vacío y atraen inquilinos solventes.',
        category: 'Alquiler',
        coverUrl: '/src/assets/images/news_neighborhood_street_1798706921054.jpg',
        readingTime: '4 min',
        publishedAt: '2026-12-16',
        published: true,
        body: 'Antes de publicar una vivienda en alquiler conviene tener lista la documentación técnica, el certificado de eficiencia energética y una descripción clara de qué incluye la renta mensual.\n\nUna buena presentación fotográfica y un contrato ajustado a la LAU multiplican las solicitudes cualificadas desde el primer día.',
      },
    ],
    customPages: [
      {
        id: 'im-page-1',
        slug: 'nosotros',
        navLabel: 'Nosotros',
        title: 'Una agencia pensada para decidir con calma y datos',
        subtitle: 'Transparencia, selección real de producto y trato cercano en Valencia.',
        body: 'En INVERSIMEDIA trabajamos con una cartera seleccionada para dedicar tiempo real a cada propietario y a cada comprador.\n\nDesde la primera valoración hasta el cierre ante notaría centralizamos fotografía, filtrado de solvencia, gestión de visitas y coordinación documental.\n\nPuedes contactarnos directamente en inversimedia@gmail.com o a través del formulario de esta página.',
        published: true,
        createdAt: nowIso,
      },
    ],
    chatSessions: [],
    inquiries: [],
    agents: getDefaultInversimediaAgents(),
    partnerAgencies: getDefaultInversimediaPartnerAgencies(),
    showAgentsSection: true,
    showPartnerAgenciesSection: true,
    updatedAt: nowIso,
  };
}

export function cloneAgencyTemplate(
  template: AgencyMicrositeConfig,
  params: {
    name: string;
    slug?: string;
    contactEmail: string;
    city?: string;
    phone?: string;
    whatsapp?: string;
  }
): AgencyMicrositeConfig {
  const safeName = params.name.trim() || 'Nueva Inmobiliaria';
  const safeSlug = normalizeAgencySlug(params.slug || safeName);
  const safeEmail = params.contactEmail.trim() || template.contactEmail;
  const safeCity = (params.city || template.city || 'Valencia').trim();
  const nowIso = new Date().toISOString();

  return {
    ...template,
    id: `agency-${safeSlug}-${Date.now().toString(36)}`,
    slug: safeSlug,
    name: safeName,
    monogram: buildAgencyMonogram(safeName),
    isRecommended: false,
    isTemplate: false,
    published: true,
    city: safeCity,
    officeAddress: `Calle Principal, ${safeCity}`,
    phone: (params.phone || template.phone).trim(),
    whatsapp: (params.whatsapp || template.whatsapp).replace(/\D+/g, ''),
    contactEmail: safeEmail,
    heroKicker: `${safeCity.toUpperCase()} · VENTA · ALQUILER · INVERSIÓN`,
    manifestoKicker: safeName.toUpperCase(),
    sellKicker: `VENDE CON ${safeName.toUpperCase()}`,
    legalFooter: `${safeName} · ${safeCity}. Las consultas enviadas se dirigen a ${safeEmail}.`,
    kpis: [
      { value: '0', label: 'Inmuebles en cartera' },
      { value: '100%', label: 'Atención directa' },
      { value: safeCity, label: 'Zona principal' },
    ],
    colors: { ...template.colors },
    services: template.services.map((s) => ({ ...s })),
    chatSchedule: {
      ...template.chatSchedule,
      activeDays: [...template.chatSchedule.activeDays],
      greetingMessage: `Hola, somos el equipo de ${safeName}. Estamos en línea para ayudarte.`,
      offlineMessage: `Ahora estamos fuera de horario. Déjanos tu mensaje y lo recibiremos en ${safeEmail}.`,
    },
    properties: [],
    clients: [],
    buyers: [],
    blogPosts: [],
    customPages: [],
    chatSessions: [],
    inquiries: [],
    agents: [],
    partnerAgencies: [],
    showAgentsSection: true,
    showPartnerAgenciesSection: true,
    updatedAt: nowIso,
  };
}

export function normalizeAgencyPhoneForTel(phone: string): string {
  const digits = (phone || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[6789]/.test(digits)) return `+34${digits}`;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  return `+${digits}`;
}

export function normalizeAgencyWhatsappDigits(whatsapp: string, fallbackPhone = ''): string {
  const raw = (whatsapp || '').replace(/\D+/g, '');
  const digits = raw || (fallbackPhone || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[6789]/.test(digits)) return `34${digits}`;
  if (digits.startsWith('00')) return digits.slice(2);
  return digits;
}

export function formatSpanishPhoneDisplay(value: string): string {
  const digits = (value || '').replace(/\D+/g, '');
  if (digits.length === 11 && digits.startsWith('34')) {
    const local = digits.slice(2);
    return `+34 ${local.slice(0, 3)} ${local.slice(3, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
  }
  if (digits.length === 9 && /^[6789]/.test(digits)) {
    return `+34 ${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
  }
  return value;
}

export function loadAllAgencyMicrosites(): AgencyMicrositeConfig[] {
  const defaultIm = createInversimediaDefaultMicrosite();
  if (typeof window === 'undefined') return [defaultIm];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [defaultIm];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [defaultIm];
    const valid = parsed
      .filter(
        (item): item is AgencyMicrositeConfig =>
          Boolean(item && typeof item === 'object' && typeof item.slug === 'string')
      )
      .map((item) => {
        if (item.slug.toLowerCase() === 'inversimedia') {
          const waDigits = (item.whatsapp || '').replace(/\D+/g, '');
          const phoneDigits = (item.phone || '').replace(/\D+/g, '');
          const needsWaFix = !waDigits || waDigits === '34637658528';
          const needsPhoneFix = !phoneDigits || phoneDigits === '685367533';
          const needsAgentsSeed = !Array.isArray(item.agents);
          const needsPartnersSeed = !Array.isArray(item.partnerAgencies);
          const defaultAgentMap = new Map(
            defaultIm.properties.map((p) => [p.id, { agentId: p.assignedAgentId, agencyId: p.assignedAgencyId }])
          );
          const hydratedProps = item.properties.map((p) => {
            if (p.assignedAgentId || p.assignedAgencyId) return p;
            const mapped = defaultAgentMap.get(p.id);
            return mapped ? { ...p, assignedAgentId: mapped.agentId, assignedAgencyId: mapped.agencyId } : p;
          });
          if (needsWaFix || needsPhoneFix || needsAgentsSeed || needsPartnersSeed) {
            return {
              ...item,
              phone: needsPhoneFix ? '+34 685 36 75 33' : item.phone,
              whatsapp: needsWaFix ? '34685367533' : item.whatsapp,
              agents: needsAgentsSeed ? defaultIm.agents : item.agents,
              partnerAgencies: needsPartnersSeed ? defaultIm.partnerAgencies : item.partnerAgencies,
              showAgentsSection: item.showAgentsSection ?? true,
              showPartnerAgenciesSection: item.showPartnerAgenciesSection ?? true,
              properties: hydratedProps,
            };
          }
        }
        return item;
      });
    if (valid.length === 0) return [defaultIm];
    const hasInversimedia = valid.some((a) => a.slug === 'inversimedia');
    return hasInversimedia ? valid : [defaultIm, ...valid];
  } catch {
    return [defaultIm];
  }
}

export function saveAllAgencyMicrosites(sites: AgencyMicrositeConfig[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
  } catch {
    // ignore storage quota errors
  }
}

export function upsertAgencyMicrosite(
  sites: AgencyMicrositeConfig[],
  updated: AgencyMicrositeConfig
): AgencyMicrositeConfig[] {
  const normalized: AgencyMicrositeConfig = {
    ...updated,
    updatedAt: new Date().toISOString(),
  };
  const idx = sites.findIndex((s) => s.id === normalized.id || s.slug === normalized.slug);
  const next =
    idx >= 0
      ? sites.map((s, i) => (i === idx ? normalized : s))
      : [...sites, normalized];
  saveAllAgencyMicrosites(next);
  return next;
}

export function deleteAgencyMicrosite(
  sites: AgencyMicrositeConfig[],
  id: string
): AgencyMicrositeConfig[] {
  const next = sites.filter((s) => s.id !== id || s.slug === 'inversimedia');
  saveAllAgencyMicrosites(next);
  return next;
}

export function findAgencyBySlug(
  sites: AgencyMicrositeConfig[],
  slug: string
): AgencyMicrositeConfig | null {
  const target = (slug || '').toLowerCase().trim();
  if (!target) return null;
  return sites.find((s) => s.slug.toLowerCase() === target) || null;
}

export function getRecommendedAgency(
  sites: AgencyMicrositeConfig[]
): AgencyMicrositeConfig | null {
  return (
    sites.find((s) => s.isRecommended && s.published) ||
    sites.find((s) => s.slug === 'inversimedia') ||
    null
  );
}

export function isRecommendedBannerDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(BANNER_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

export function dismissRecommendedBanner(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BANNER_DISMISSED_KEY, '1');
  } catch {
    // ignore
  }
}

export function getDefaultInversimediaAgents(): AgencyAgent[] {
  const nowIso = '2026-01-15T09:00:00.000Z';
  return [
    {
      id: 'agent-jose-antonio',
      name: 'Jose Antonio Valls Serra',
      role: 'Agente inmobiliario · INVERSIMEDIA',
      phone: '637658528',
      email: 'telealquiler@gmail.com',
      photoUrl: '',
      agencyId: 'partner-im-alboraya',
      visible: true,
      createdAt: nowIso,
    },
    {
      id: 'agent-ana-maria',
      name: 'Ana María Pérez Fernandez',
      role: 'Agente inmobiliario · INVERSIMEDIA',
      phone: '685367533',
      email: 'anavalen78@gmail.com',
      photoUrl: '',
      agencyId: 'partner-im-alfafar',
      visible: true,
      createdAt: nowIso,
    },
  ];
}

export function getDefaultInversimediaPartnerAgencies(): AgencyPartnerAgency[] {
  const nowIso = '2026-01-15T09:00:00.000Z';
  return [
    {
      id: 'partner-im-alboraya',
      name: 'INVERSIMEDIA ALBORAYA',
      city: 'Valencia',
      province: 'Valencia',
      address: 'Gran Vía Marqués del Túria, 45, 1.ª altura, oficina 1',
      phone: '685337536',
      email: 'inversimedia@gmail.com',
      website: 'https://rastreapisos.com/inversimedia',
      logoUrl: '',
      visible: true,
      createdAt: nowIso,
    },
    {
      id: 'partner-im-alfafar',
      name: 'INVERSIMEDIA ALFAFAR',
      city: 'Valencia',
      province: 'Valencia',
      address: 'Gran Vía Marqués del Túria, 45, 1.ª altura, oficina 1',
      phone: '685337536',
      email: 'inversimedia@gmail.com',
      website: 'https://rastreapisos.com/inversimedia',
      logoUrl: '',
      visible: true,
      createdAt: nowIso,
    },
    {
      id: 'partner-im-mislata',
      name: 'INVERSIMEDIA MISLATA',
      city: 'Valencia',
      province: 'Valencia',
      address: 'Gran Vía Marqués del Túria, 45, 1.ª altura, oficina 1',
      phone: '685337536',
      email: 'inversimedia@gmail.com',
      website: 'https://rastreapisos.com/inversimedia',
      logoUrl: '',
      visible: true,
      createdAt: nowIso,
    },
  ];
}

export function getPropertiesForAgent(
  properties: AgencyProperty[],
  agentId: string
): AgencyProperty[] {
  if (!agentId) return [];
  return properties.filter((p) => p.assignedAgentId === agentId);
}

export function getAgentsForPartnerAgency(
  agents: AgencyAgent[],
  agencyId: string
): AgencyAgent[] {
  if (!agencyId) return [];
  return agents.filter((a) => a.agencyId === agencyId);
}

/**
 * Returns the deduplicated union of properties directly linked to a partner agency
 * plus all properties belonging to any agent assigned to that agency.
 */
export function getPropertiesForPartnerAgency(
  properties: AgencyProperty[],
  agents: AgencyAgent[],
  agencyId: string
): AgencyProperty[] {
  if (!agencyId) return [];
  const agentIds = new Set(
    agents.filter((a) => a.agencyId === agencyId).map((a) => a.id)
  );
  return properties.filter(
    (p) =>
      p.assignedAgencyId === agencyId ||
      (p.assignedAgentId ? agentIds.has(p.assignedAgentId) : false)
  );
}

export function filterAgencyAgents(
  agents: AgencyAgent[],
  query: string,
  agencyId = '',
  partnerAgencies: AgencyPartnerAgency[] = []
): AgencyAgent[] {
  const q = normalizeSearchText(query || '');
  const agencyNameMap = new Map(
    partnerAgencies.map((a) => [a.id, normalizeSearchText(a.name)])
  );
  return agents.filter((agent) => {
    if (agencyId && agent.agencyId !== agencyId) return false;
    if (!q) return true;
    const agencyName = agent.agencyId ? agencyNameMap.get(agent.agencyId) || '' : '';
    return (
      normalizeSearchText(agent.name).includes(q) ||
      normalizeSearchText(agent.role).includes(q) ||
      normalizeSearchText(agent.email).includes(q) ||
      normalizeSearchText(agent.phone).includes(q) ||
      agencyName.includes(q)
    );
  });
}

export function filterPartnerAgencies(
  partnerAgencies: AgencyPartnerAgency[],
  query: string,
  province = ''
): AgencyPartnerAgency[] {
  const q = normalizeSearchText(query || '');
  const prov = normalizeSearchText(province || '');
  return partnerAgencies.filter((pa) => {
    if (prov && normalizeSearchText(pa.province) !== prov) return false;
    if (!q) return true;
    return (
      normalizeSearchText(pa.name).includes(q) ||
      normalizeSearchText(pa.city).includes(q) ||
      normalizeSearchText(pa.province).includes(q) ||
      normalizeSearchText(pa.address).includes(q)
    );
  });
}

