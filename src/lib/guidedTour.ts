import { AppView, UserPlan, UserRole } from '../types';

export type TourPlanContext = 'guest' | 'freemium' | 'premium';

export type TourRoleContext =
  | 'guest'
  | 'freemium'
  | 'premium'
  | 'verificador'
  | 'distribuidor'
  | 'afiliado'
  | 'admin';

export type TourId =
  | 'filtros'
  | 'filtros-preferidos'
  | 'listados'
  | 'anuncio'
  | 'que-me-dira'
  | 'agenda'
  | 'tienda'
  | 'carrito'
  | 'pago'
  | 'guias-recursos'
  | 'cuenta'
  | 'mi-cuenta'
  | 'verificador'
  | 'crm'
  | 'ficha-anuncio'
  | 'hipoteca'
  | 'mis-anuncios'
  | 'chats'
  | 'tramites'
  | 'estadisticas'
  | 'tickets'
  | 'expedientes'
  | 'documentos';

export interface TourPrices {
  singleListing: number;
  access1d: number;
  access7d: number;
  access15d: number;
  access30d: number;
  access60d: number;
  visitConcierge: number;
  visitPerAppointment: number;
}

export const DEFAULT_TOUR_PRICES: TourPrices = {
  singleListing: 0.99,
  access1d: 3,
  access7d: 5,
  access15d: 7,
  access30d: 9,
  access60d: 10,
  visitConcierge: 95,
  visitPerAppointment: 10,
};

export function formatTourPrice(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (Math.abs(safe - Math.round(safe)) < 0.001) {
    return `${Math.round(safe)} €`;
  }
  return `${safe.toFixed(2).replace('.', ',')} €`;
}

export type TourActionSignalKey =
  | 'operation'
  | 'propertyType'
  | 'province'
  | 'city'
  | 'neighborhood'
  | 'price'
  | 'date'
  | 'hideStatus'
  | 'verification'
  | 'directSearch'
  | 'apply';

export interface TourFilterSignals {
  operation: string;
  propertyType: string;
  province: string;
  city: string;
  neighborhood: string;
  price: string;
  date: string;
  hideStatus: string;
  verification: string;
  directSearch: string;
  apply: string;
  counts?: {
    operation: number;
    propertyType: number;
    province: number;
    city: number;
    neighborhood: number;
  };
}

export interface TourDefinition {
  id: TourId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface GuidedTourStep {
  id: string;
  tourId: TourId;
  badge: string;
  title: string;
  summary: string;
  howTo: string;
  bullets: string[];
  targetSelector?: string;
  ensureView?: AppView;
  ensureDisplayMode?: 'list' | 'list2' | 'map';
  openMobileFilters?: boolean;
  ensureDesktopFiltersOpen?: boolean;
  ensureCartOpen?: boolean;
  autoExpandOffers?: boolean;
  autoExpandGuides?: boolean;
  scrollAlign?: 'start' | 'center' | 'end';
  preferPlacement?: 'right' | 'left' | 'bottom-bar' | 'left-gutter';
  actionLabel?: string;
  actionView?: AppView;
  signalKey?: TourActionSignalKey;
  autoAdvanceMode?: 'on-change' | 'multi-prompt' | 'on-click';
  advanceHint?: string;
  autoPlayMs?: number;
}

export interface SavedTourState {
  tourId?: TourId;
  stepIndex: number;
  minimized: boolean;
}

/** Standard ordered walkthrough for client accounts (Freemium / Guest / Premium). */
export const FULL_TOUR_ORDER: readonly TourId[] = [
  'filtros',
  'filtros-preferidos',
  'listados',
  'anuncio',
  'ficha-anuncio',
  'hipoteca',
  'que-me-dira',
  'agenda',
  'chats',
  'tramites',
  'documentos',
  'expedientes',
  'estadisticas',
  'tickets',
  'tienda',
  'carrito',
  'pago',
  'guias-recursos',
  'mi-cuenta',
  'cuenta',
];

export const TOUR_ROLE_LABELS: Record<TourRoleContext, string> = {
  guest: 'Vista previa',
  freemium: 'Freemium',
  premium: 'Premium',
  verificador: 'Verificador',
  distribuidor: 'Distribuidor',
  afiliado: 'Afiliado',
  admin: 'Admin',
};

export function resolveTourRole(input: {
  isAuthenticated?: boolean;
  isEffectiveAdmin?: boolean;
  role?: UserRole | null;
  plan?: UserPlan | TourPlanContext;
  isFreemiumRestricted?: boolean;
}): TourRoleContext {
  if (!input.isAuthenticated) return 'guest';
  if (input.isEffectiveAdmin) return 'admin';
  if (input.role === 'verificador' || input.role === 'captador') return 'verificador';
  if (input.role === 'distribuidor') return 'distribuidor';
  if (input.role === 'afiliado') return 'afiliado';
  if (input.isFreemiumRestricted || input.plan === 'freemium') return 'freemium';
  return 'premium';
}

export function getFullTourOrderForRole(role: TourRoleContext): readonly TourId[] {
  switch (role) {
    case 'admin':
      return [
        'filtros',
        'filtros-preferidos',
        'listados',
        'anuncio',
        'ficha-anuncio',
        'hipoteca',
        'que-me-dira',
        'agenda',
        'chats',
        'tramites',
        'documentos',
        'expedientes',
        'estadisticas',
        'tickets',
        'mis-anuncios',
        'tienda',
        'carrito',
        'pago',
        'guias-recursos',
        'mi-cuenta',
        'cuenta',
        'verificador',
        'crm',
      ];
    case 'verificador':
      return [
        'filtros',
        'filtros-preferidos',
        'listados',
        'anuncio',
        'ficha-anuncio',
        'que-me-dira',
        'verificador',
        'agenda',
        'chats',
        'estadisticas',
        'tickets',
        'mi-cuenta',
        'cuenta',
      ];
    case 'distribuidor':
    case 'afiliado':
      return [
        'filtros',
        'filtros-preferidos',
        'listados',
        'anuncio',
        'ficha-anuncio',
        'agenda',
        'chats',
        'estadisticas',
        'tickets',
        'crm',
        'mi-cuenta',
        'cuenta',
      ];
    case 'guest':
    case 'freemium':
    case 'premium':
    default:
      return FULL_TOUR_ORDER;
  }
}

const BASE_TOUR_DEFINITIONS: Record<TourId, TourDefinition> = {
  filtros: {
    id: 'filtros',
    label: 'Filtros y Mapa',
    shortLabel: 'Filtros',
    description: 'Paso a paso desde Tipo de operación (Alquiler/Venta), Guardar filtros y Cerca de mí hasta la barra Lista 1 / Lista 2 / Mapa.',
  },
  'filtros-preferidos': {
    id: 'filtros-preferidos',
    label: 'Mis filtros preferidos y Cerca de mí',
    shortLabel: 'Filtros guardados',
    description: 'Cómo guardar búsquedas con nombre, aplicarlas en 1 clic, renombrarlas y buscar por radio GPS en km.',
  },
  listados: {
    id: 'listados',
    label: 'Listados',
    shortLabel: 'Listados',
    description: 'Comparativa entre Lista 1 (tarjetas completas), Lista 2 (filas compactas con barra inferior y Notas) y Mapa.',
  },
  anuncio: {
    id: 'anuncio',
    label: 'Panel Anuncios',
    shortLabel: 'Anuncios',
    description: 'Adaptado a Lista 1 y Lista 2: dirección con portal, mapa, fotos, barra de acciones, Notas, informe y estados.',
  },
  'que-me-dira': {
    id: 'que-me-dira',
    label: 'Juego ¿QUÉ ME DIRÁ? (RAS y 2 Jugadores)',
    shortLabel: '¿Qué me dirá?',
    description: 'Paso a paso completo: apuestas RAS, 11 tipos, modo 2 Jugadores ciego, humor inmobiliario en estadísticas, histórico 100 y Excel/PDF.',
  },
  expedientes: {
    id: 'expedientes',
    label: 'Expedientes y archivo documental',
    shortLabel: 'Expedientes',
    description: 'Cómo crear expedientes dentro de Mi cuenta → Contratos, subir escrituras/nóminas/notas simples, buscar y usar el visor.',
  },
  documentos: {
    id: 'documentos',
    label: 'Generador de Contratos y Documentos',
    shortLabel: 'Documentos',
    description: 'Recorrido paso a paso por las 12 plantillas legales 2026/27, formulario guiado, vista A4, PDF, checklists y glosario.',
  },
  agenda: {
    id: 'agenda',
    label: 'Agenda de visitas',
    shortLabel: 'Agenda',
    description: 'Calendario mensual, nuevas visitas y avisos de horario.',
  },
  tienda: {
    id: 'tienda',
    label: 'Tienda',
    shortLabel: 'Tienda',
    description: 'Contacto suelto y pases de pago único sin renovaciones.',
  },
  carrito: {
    id: 'carrito',
    label: 'Carrito',
    shortLabel: 'Carrito',
    description: 'Artículos, cantidades, desglose de IVA y paso a pago.',
  },
  pago: {
    id: 'pago',
    label: 'Pago y tarjeta',
    shortLabel: 'Pago',
    description: 'Cómo pagar con tarjeta, PayPal o Bizum y completar la factura.',
  },
  'guias-recursos': {
    id: 'guias-recursos',
    label: 'Guías, Certificado y Recursos',
    shortLabel: 'Guías y recursos',
    description: 'Certificado de Solvencia, Historia de…, FAQ´S inmobiliarias (44), Blogs (17), Guías Premium (55) y FAQS de aplicación.',
  },
  cuenta: {
    id: 'cuenta',
    label: 'Mi cuenta',
    shortLabel: 'Mi cuenta',
    description: 'Perfil, facturas, listas privadas de seguimiento y contacto.',
  },
  'mi-cuenta': {
    id: 'mi-cuenta',
    label: 'Recorrido Mi cuenta (Panel completo)',
    shortLabel: 'Panel Mi cuenta',
    description: 'Menú con iconos y nueva sección Mi cuenta con acceso directo a todas las secciones, listas privadas y guías.',
  },
  verificador: {
    id: 'verificador',
    label: 'Panel Verificador',
    shortLabel: 'Verificador',
    description: 'Auditoría de anuncios, capturas de prueba y observaciones.',
  },
  crm: {
    id: 'crm',
    label: 'CRM',
    shortLabel: 'CRM',
    description: 'Gestión de red comercial, usuarios, verificadores y ajustes.',
  },
  'ficha-anuncio': {
    id: 'ficha-anuncio',
    label: 'Ficha completa de anuncio',
    shortLabel: 'Ficha anuncio',
    description: 'Galería, servicios, RastreaPisos Insights, chat, visita, contraoferta, hipoteca, reseñas y similares.',
  },
  hipoteca: {
    id: 'hipoteca',
    label: 'Calculadora hipotecaria',
    shortLabel: 'Hipoteca',
    description: 'Simulador de cuota mensual, intereses, impuestos/gastos y precio máximo asumible.',
  },
  'mis-anuncios': {
    id: 'mis-anuncios',
    label: 'Mis anuncios',
    shortLabel: 'Mis anuncios',
    description: 'Publicados, no publicados, borradores, búsqueda y alta rápida de propiedades.',
  },
  chats: {
    id: 'chats',
    label: 'Mis chats (WhatsApp y Telegram)',
    shortLabel: 'Chats',
    description: 'Historial agrupado por teléfono y envío directo de mensajes por WhatsApp o Telegram.',
  },
  tramites: {
    id: 'tramites',
    label: 'Mis trámites inmobiliarios',
    shortLabel: 'Trámites',
    description: 'Checklists de alquiler o compra y calculadora rápida de gastos de entrada.',
  },
  estadisticas: {
    id: 'estadisticas',
    label: 'Mis estadísticas por rol',
    shortLabel: 'Estadísticas',
    description: 'Indicadores y gráficos en tiempo real adaptados a tu tipo de usuario.',
  },
  tickets: {
    id: 'tickets',
    label: 'Soporte y tickets de ayuda',
    shortLabel: 'Soporte',
    description: 'Crea y sigue tus tickets de ayuda o contacta con info@rastreapisos.com.',
  },
};

export const TOUR_CATALOG: readonly TourDefinition[] = FULL_TOUR_ORDER.map(
  (id) => BASE_TOUR_DEFINITIONS[id]
);

export function getTourCatalogForRole(role: TourRoleContext): TourDefinition[] {
  const isPartner =
    role === 'verificador' || role === 'distribuidor' || role === 'afiliado';
  return getFullTourOrderForRole(role).map((id) => {
    const def = BASE_TOUR_DEFINITIONS[id];
    if (id === 'que-me-dira' && role === 'verificador') {
      return {
        ...def,
        description:
          'Incluye el modo Captación (26 preguntas, 6 secciones, objeción estrella y ganchos), duelo ciego 60 s, Histórico de 100 anuncios y Excel/PDF.',
      };
    }
    if (id === 'cuenta' && isPartner) {
      return {
        ...def,
        description: 'Perfil, cobros y comisiones, listas privadas y contacto.',
      };
    }
    if (id === 'crm' && role === 'admin') {
      return {
        ...def,
        shortLabel: 'CRM Admin',
        description: 'Jerarquía, verificadores, usuarios y control de Créditos.',
      };
    }
    return def;
  });
}

export function resolveContextualTourId(
  view: AppView,
  opts?: { cartDrawerOpen?: boolean; checkoutModalOpen?: boolean }
): TourId {
  if (opts?.checkoutModalOpen) return 'pago';
  if (opts?.cartDrawerOpen) return 'carrito';
  switch (view) {
    case 'filtros-preferidos':
      return 'filtros-preferidos';
    case 'que-me-dira':
      return 'que-me-dira';
    case 'certificado':
    case 'historia':
    case 'faq':
    case 'blogs':
    case 'guias':
    case 'asesoria-ia':
      return 'guias-recursos';
    case 'tienda':
      return 'tienda';
    case 'visitas':
      return 'agenda';
    case 'verificador':
      return 'verificador';
    case 'crm':
      return 'crm';
    case 'ficha-anuncio':
      return 'ficha-anuncio';
    case 'hipoteca':
      return 'hipoteca';
    case 'mis-propiedades':
      return 'mis-anuncios';
    case 'chats':
      return 'chats';
    case 'tramites':
      return 'tramites';
    case 'contratos':
      return 'documentos';
    case 'estadisticas':
      return 'estadisticas';
    case 'tickets':
      return 'tickets';
    case 'mi-cuenta':
      return 'mi-cuenta';
    case 'perfil':
    case 'facturas':
    case 'favoritos':
    case 'contactados':
    case 'no-contesta':
    case 'descartados':
    case 'no-disponibles':
    case 'me-rechaza':
    case 'alquilados':
    case 'inmobiliarias-encubiertas':
    case 'contactar':
    case 'faq-app':
      return 'cuenta';
    case 'buscar':
    default:
      return 'filtros';
  }
}

export function getTourStorageKey(userId?: string | null): string {
  const clean = (userId || '').trim() || 'guest';
  return `rastreapisos_tour_seen_v2:${clean}`;
}

export function getTourStateStorageKey(userId?: string | null): string {
  const clean = (userId || '').trim() || 'guest';
  return `rastreapisos_tour_state_v1:${clean}`;
}

export function hasSeenTour(userId?: string | null): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(getTourStorageKey(userId)) === '1';
  } catch {
    return true;
  }
}

export function markTourSeen(userId?: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getTourStorageKey(userId), '1');
  } catch {
    // ignore storage errors
  }
}

const VALID_TOUR_IDS = new Set<string>([
  'filtros',
  'listados',
  'anuncio',
  'agenda',
  'tienda',
  'carrito',
  'pago',
  'cuenta',
  'mi-cuenta',
  'verificador',
  'crm',
]);

export function parseSavedTourState(raw: string | null): SavedTourState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedTourState>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.stepIndex !== 'number' ||
      !Number.isFinite(parsed.stepIndex) ||
      typeof parsed.minimized !== 'boolean'
    ) {
      return null;
    }
    return {
      tourId:
        typeof parsed.tourId === 'string' && VALID_TOUR_IDS.has(parsed.tourId)
          ? (parsed.tourId as TourId)
          : undefined,
      stepIndex: Math.max(0, Math.floor(parsed.stepIndex)),
      minimized: parsed.minimized,
    };
  } catch {
    return null;
  }
}

export function loadSavedTourState(
  userId?: string | null
): SavedTourState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return parseSavedTourState(
      window.localStorage.getItem(getTourStateStorageKey(userId))
    );
  } catch {
    return null;
  }
}

export function saveTourState(
  userId: string | null | undefined,
  state: SavedTourState
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      getTourStateStorageKey(userId),
      JSON.stringify({
        tourId: state.tourId,
        stepIndex: Math.max(0, Math.floor(state.stepIndex)),
        minimized: Boolean(state.minimized),
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function clearSavedTourState(userId?: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(getTourStateStorageKey(userId));
  } catch {
    // ignore storage errors
  }
}

export type TourStripeMode = 'live' | 'test' | 'unconfigured';

export interface TourOptions {
  plan: TourPlanContext;
  role?: TourRoleContext;
  canAccessVerifier?: boolean;
  canAccessCrm?: boolean;
  unlockCredits?: number;
  creditsEnabled?: boolean;
  isAuthenticated?: boolean;
  freeWelcomeAvailable?: boolean;
  stripeMode?: TourStripeMode;
  listLayout?: 'list' | 'list2' | 'map';
  prices?: Partial<TourPrices>;
}

export type TourPlaybackSpeed = 'slow' | 'normal' | 'fast';

export interface TourSpeedOption {
  id: TourPlaybackSpeed;
  label: string;
  title: string;
  factor: number;
}

export const TOUR_SPEED_OPTIONS: readonly TourSpeedOption[] = [
  { id: 'slow', label: '0.6×', title: 'Lento (ideal para explicar)', factor: 1.65 },
  { id: 'normal', label: '1×', title: 'Velocidad normal', factor: 1 },
  { id: 'fast', label: '1.6×', title: 'Rápido', factor: 0.625 },
];

export function computeStepDurationMs(
  baseMs: number,
  speed: TourPlaybackSpeed
): number {
  const safeBase = Number.isFinite(baseMs) && baseMs > 0 ? baseMs : 3800;
  const clamped = Math.min(12000, Math.max(1200, safeBase));
  const opt =
    TOUR_SPEED_OPTIONS.find((item) => item.id === speed) ??
    TOUR_SPEED_OPTIONS[1];
  return Math.round(clamped * opt.factor);
}

const COLLAPSIBLE_FILTER_IDS = new Set<string>([
  'filter-operation',
  'filter-property-type',
  'filter-province',
  'filter-city',
  'filter-neighborhood',
  'filter-price',
  'filter-date',
]);

export function extractTourFilterId(selector?: string): string | null {
  if (!selector) return null;
  const match = selector.match(/\[data-tour="(filter-[a-z-]+)"\]/);
  if (!match) return null;
  return COLLAPSIBLE_FILTER_IDS.has(match[1]) ? match[1] : null;
}

export interface TourRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Avoids redundant setState renders when measured spotlight bounds match. */
export function hasSpotlightRectChanged(
  prev: TourRect | null,
  next: TourRect | null
): boolean {
  if (prev === next) return false;
  if (!prev || !next) return true;
  return (
    Math.round(prev.top) !== Math.round(next.top) ||
    Math.round(prev.left) !== Math.round(next.left) ||
    Math.round(prev.width) !== Math.round(next.width) ||
    Math.round(prev.height) !== Math.round(next.height)
  );
}

export type TourCardPlacement = 'right' | 'left' | 'top' | 'bottom';

export interface TourCardLayoutInput {
  viewportWidth: number;
  viewportHeight: number;
  headerBottom: number;
  targetRect: TourRect | null;
  preferPlacement?: 'right' | 'left' | 'bottom-bar' | 'left-gutter';
  /** Measured or estimated card height in px for side/docked clamping. */
  cardHeight?: number;
  /** Whether the user is viewing a full-page/wide target with no side gutter needed. */
  isFullPageTarget?: boolean;
}

export interface TourCardLayoutResult {
  placement: TourCardPlacement;
  /** Use compact horizontal docked strip (keeps >=65% of screen open for the target). */
  isCompactDock: boolean;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  width: number;
  maxHeight: number;
  /** Pixels reserved at top (below header) or bottom by the tour card for safe scrolling. */
  reservedTop: number;
  reservedBottom: number;
}

/**
 * Pure layout solver guaranteeing the guided tour card never covers the
 * spotlighted target on Desktop, Tablet, or Mobile viewports.
 */
export function computeTourCardLayout(
  input: TourCardLayoutInput
): TourCardLayoutResult {
  const vw = Math.max(320, Math.round(input.viewportWidth));
  const vh = Math.max(420, Math.round(input.viewportHeight));
  const headerBottom = Math.max(48, Math.min(Math.round(vh * 0.35), Math.round(input.headerBottom)));
  const margin = vw < 640 ? 8 : 14;
  const gap = vw < 640 ? 10 : 16;
  const target = input.targetRect;
  const isMobile = vw < 640;
  const isTablet = vw >= 640 && vw < 1024;

  // Helper to dock compactly at top or bottom with strict height cap so the target stays visible
  const dockVertical = (placement: 'top' | 'bottom'): TourCardLayoutResult => {
    const usableHeight = Math.max(150, vh - headerBottom - margin * 2);
    const maxDockRatio = isMobile ? 0.38 : isTablet ? 0.32 : 0.28;
    const hardCap = isMobile ? 250 : isTablet ? 240 : 215;
    const maxHeight = Math.max(
      Math.min(165, usableHeight),
      Math.min(hardCap, Math.round(usableHeight * maxDockRatio))
    );
    const width = Math.min(isMobile ? vw - margin * 2 : isTablet ? vw - margin * 2 : 760, vw - margin * 2);
    const left = Math.round((vw - width) / 2);
    const reserved = maxHeight + gap;

    if (placement === 'top') {
      return {
        placement: 'top',
        isCompactDock: true,
        top: headerBottom + margin,
        left,
        width,
        maxHeight,
        reservedTop: reserved,
        reservedBottom: 0,
      };
    }
    return {
      placement: 'bottom',
      isCompactDock: true,
      bottom: margin,
      left,
      width,
      maxHeight,
      reservedTop: 0,
      reservedBottom: reserved,
    };
  };

  if (!target || input.isFullPageTarget) {
    return dockVertical('bottom');
  }

  // Available free space around the spotlighted element
  const spaceRight = Math.max(0, vw - (target.left + target.width) - gap - margin);
  const spaceLeft = Math.max(0, target.left - gap - margin);
  const spaceAbove = Math.max(0, target.top - headerBottom - gap - margin);
  const spaceBelow = Math.max(0, vh - (target.top + target.height) - gap - margin);

  // On desktop (>= 1024px) try zero-overlap side placement first!
  // Allow up to 460px width so text wraps less and all step buttons stay visible with zero scroll.
  const minSideWidth = 280;
  const maxSideWidth = 460;

  if (!isMobile && !isTablet) {
    const pickRight = (): TourCardLayoutResult | null => {
      if (spaceRight < minSideWidth) return null;
      const width = Math.min(maxSideWidth, Math.floor(spaceRight));
      const left = Math.min(vw - width - margin, Math.round(target.left + target.width + gap));
      const maxHeight = Math.max(200, vh - headerBottom - margin * 2);
      const estH = Math.min(maxHeight, input.cardHeight ?? 340);
      const top = Math.max(
        headerBottom + margin,
        Math.min(vh - estH - margin, Math.round(target.top))
      );
      return {
        placement: 'right',
        isCompactDock: false,
        top,
        left,
        width,
        maxHeight,
        reservedTop: 0,
        reservedBottom: 0,
      };
    };

    const pickLeft = (): TourCardLayoutResult | null => {
      if (spaceLeft < minSideWidth) return null;
      const width = Math.min(maxSideWidth, Math.floor(spaceLeft));
      const left = Math.max(margin, Math.round(target.left - gap - width));
      const maxHeight = Math.max(200, vh - headerBottom - margin * 2);
      const estH = Math.min(maxHeight, input.cardHeight ?? 340);
      const top = Math.max(
        headerBottom + margin,
        Math.min(vh - estH - margin, Math.round(target.top))
      );
      return {
        placement: 'left',
        isCompactDock: false,
        top,
        left,
        width,
        maxHeight,
        reservedTop: 0,
        reservedBottom: 0,
      };
    };

    const prefer = input.preferPlacement;
    if (prefer === 'right') {
      const right = pickRight();
      if (right) return right;
      const left = pickLeft();
      if (left) return left;
    } else if (prefer === 'left' || prefer === 'left-gutter') {
      const left = pickLeft();
      if (left) return left;
      const right = pickRight();
      if (right) return right;
    } else {
      // For wide targets (like listing-card on desktop with sidebar open),
      // prefer whichever side gutter fits with zero overlap before docking vertically.
      const tryLeftFirst = spaceLeft >= spaceRight;
      const primary = tryLeftFirst ? pickLeft() : pickRight();
      if (primary) return primary;
      const secondary = tryLeftFirst ? pickRight() : pickLeft();
      if (secondary) return secondary;
    }
  }

  // Fallback (all Mobile, all Tablet, and Desktop targets with no side gutter):
  // Dock compactly on the vertical side with MORE free space so the target is unobstructed.
  const targetCenterY = target.top + target.height / 2;
  const safeMidY = headerBottom + (vh - headerBottom) / 2;
  if (spaceAbove > spaceBelow + 24) {
    return dockVertical('top');
  }
  if (spaceBelow > spaceAbove + 24) {
    return dockVertical('bottom');
  }
  return targetCenterY > safeMidY ? dockVertical('top') : dockVertical('bottom');
}

/**
 * Computes the minimal vertical scroll delta (px) needed to place a target rect
 * inside the safe viewport band not obscured by the sticky header or docked tour bar.
 */
export function computeSafeScrollDelta(input: {
  targetTop: number;
  targetHeight: number;
  viewportHeight: number;
  headerBottom: number;
  reservedTop: number;
  reservedBottom: number;
  align?: 'start' | 'center' | 'end';
}): number {
  const safeTop = input.headerBottom + input.reservedTop + 12;
  const safeBottom = input.viewportHeight - input.reservedBottom - 12;
  const safeHeight = Math.max(80, safeBottom - safeTop);
  const targetBottom = input.targetTop + input.targetHeight;

  // Already comfortably inside the safe visible band -> do not scroll!
  if (input.targetTop >= safeTop && targetBottom <= safeBottom) {
    return 0;
  }

  // Target taller than the safe band -> align its top to safeTop so headline & main info show
  if (input.targetHeight >= safeHeight || input.align === 'start') {
    return Math.round(input.targetTop - safeTop);
  }

  if (input.align === 'end') {
    return Math.round(targetBottom - safeBottom);
  }

  // Center inside the safe visible band
  const desiredTop = safeTop + (safeHeight - input.targetHeight) / 2;
  return Math.round(input.targetTop - desiredTop);
}

function effectiveRoleFromOpts(opts: TourOptions): TourRoleContext {
  if (opts.role) return opts.role;
  if (opts.plan === 'guest') return 'guest';
  if (opts.plan === 'freemium') return 'freemium';
  return 'premium';
}

function renumberBadges(steps: GuidedTourStep[], sectionLabel: string): GuidedTourStep[] {
  const total = steps.length;
  return steps.map((step, idx) => ({
    ...step,
    badge: `${sectionLabel} · ${idx + 1}/${total}`,
  }));
}

export function getGuidedTourStepsForId(
  tourId: TourId,
  opts: TourOptions
): GuidedTourStep[] {
  const role = effectiveRoleFromOpts(opts);
  const showCredits = opts.creditsEnabled === true;
  const credits = Math.max(0, Math.floor(opts.unlockCredits || 0));
  const prices: TourPrices = { ...DEFAULT_TOUR_PRICES, ...(opts.prices || {}) };
  const pSingle = formatTourPrice(prices.singleListing);
  const p1d = formatTourPrice(prices.access1d);
  const p7d = formatTourPrice(prices.access7d);
  const p15d = formatTourPrice(prices.access15d);
  const p30d = formatTourPrice(prices.access30d);
  const p60d = formatTourPrice(prices.access60d);
  const pConcierge = formatTourPrice(prices.visitConcierge);
  const pPerAppointment = formatTourPrice(prices.visitPerAppointment);

  const isLockedBuyer = role === 'guest' || role === 'freemium';
  const isPartner =
    role === 'verificador' || role === 'distribuidor' || role === 'afiliado';
  const hasFullReportAccess =
    role === 'premium' || role === 'admin' || role === 'verificador';

  switch (tourId) {
    case 'filtros':
      return renumberBadges(
        [
          {
            id: 'filtros-operacion',
            tourId: 'filtros',
            badge: '',
            title: 'Tipo de operación (Alquiler o Venta)',
            summary:
              'Empieza aquí eligiendo si buscas vivienda en alquiler, habitación o inmueble en venta.',
            howTo: 'El desplegable se abre automáticamente: marca una o varias opciones y sigue.',
            bullets: [
              'Puedes filtrar por Alquiler, Venta o combinar ambas a la vez.',
              'El contador entre paréntesis indica cuántos anuncios hay en cada categoría.',
              'Los rangos de precio y medias se adaptan automáticamente si eliges Venta.',
            ],
            targetSelector: '[data-tour="filter-operation"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            signalKey: 'operation',
            autoAdvanceMode: 'multi-prompt',
            advanceHint: 'Elige una o varias operaciones y pulsa «Siguiente».',
            autoPlayMs: 3600,
          },
          {
            id: 'filtros-tipo-inmueble',
            tourId: 'filtros',
            badge: '',
            title: 'Tipo de inmueble',
            summary:
              'Elige uno o varios tipos: Habitación, Piso, Estudio, Apartamento, Ático, Dúplex...',
            howTo: 'Se despliega solo para que veas todas las opciones y puedas escribir para buscar.',
            bullets: [
              'Puedes marcar varios tipos a la vez o pulsar «Marcar todos».',
              'Cada opción muestra el número exacto de anuncios disponibles.',
            ],
            targetSelector: '[data-tour="filter-property-type"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            signalKey: 'propertyType',
            autoAdvanceMode: 'multi-prompt',
            advanceHint: 'Marca uno o varios inmuebles y continúa.',
            autoPlayMs: 3600,
          },
          {
            id: 'filtros-provincia',
            tourId: 'filtros',
            badge: '',
            title: 'Elige tu Provincia',
            summary:
              'Selecciona la provincia donde buscas. Al elegirla pasamos automáticamente a Localidad.',
            howTo: 'Con el desplegable abierto, escribe el nombre o márcala directamente.',
            bullets: [
              'Solo aparecen provincias con anuncios activos.',
              'Al seleccionarla, el recorrido avanza solo al siguiente paso.',
            ],
            targetSelector: '[data-tour="filter-province"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            signalKey: 'province',
            autoAdvanceMode: 'on-change',
            advanceHint: 'Al elegir una provincia avanzamos solos a Localidad.',
            autoPlayMs: 3600,
          },
          {
            id: 'filtros-localidad',
            tourId: 'filtros',
            badge: '',
            title: 'Elige una o varias Localidades',
            summary:
              'Marca una ciudad o combina varias localidades cercanas para no perder oportunidades.',
            howTo: 'El desplegable se abre solo; marca todas las que te interesen y pulsa «Siguiente».',
            bullets: [
              'Las opciones se filtran según la provincia elegida.',
              'Puedes usar «Quitar marcas» para empezar de nuevo.',
            ],
            targetSelector: '[data-tour="filter-city"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            signalKey: 'city',
            autoAdvanceMode: 'multi-prompt',
            advanceHint: 'Marca una o varias localidades y pulsa «Siguiente».',
            autoPlayMs: 3800,
          },
          {
            id: 'filtros-barrio',
            tourId: 'filtros',
            badge: '',
            title: 'Afina por Barrio / zona',
            summary:
              'Si ya sabes dónde quieres vivir, marca uno o varios barrios concretos de tu ciudad.',
            howTo: 'Déjalo vacío para ver toda la ciudad o selecciona tus zonas preferidas.',
            bullets: [
              'Ideal para buscar cerca del trabajo, transporte o universidad.',
              'Puedes combinar tantos barrios como necesites.',
            ],
            targetSelector: '[data-tour="filter-neighborhood"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            signalKey: 'neighborhood',
            autoAdvanceMode: 'multi-prompt',
            advanceHint: 'Opcional: elige barrios o pulsa «Siguiente».',
            autoPlayMs: 3500,
          },
          {
            id: 'filtros-precio',
            tourId: 'filtros',
            badge: '',
            title: 'Rango de Precio (Mín / Máx)',
            summary:
              'Define tu mínimo y máximo mensual. Luego verás cada precio coloreado según la media de tu búsqueda.',
            howTo: 'Se despliega automáticamente para que fijes tu tope de presupuesto.',
            bullets: [
              'Verde = por debajo de la media · Azul = en la media · Naranja = por encima.',
              'La media del listado se recalcula según tus filtros activos.',
            ],
            targetSelector: '[data-tour="filter-price"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            signalKey: 'price',
            autoAdvanceMode: 'on-change',
            advanceHint: 'Al cambiar el precio avanzamos al siguiente filtro.',
            autoPlayMs: 3500,
          },
          {
            id: 'filtros-fecha',
            tourId: 'filtros',
            badge: '',
            title: 'Fecha de publicación',
            summary:
              'Prioriza los anuncios más recientes eligiendo una fecha desde y/o hasta.',
            howTo: 'Con el desplegable abierto elige el rango de fechas que quieres consultar.',
            bullets: [
              'Contactar primero a los anuncios recién publicados multiplica tus opciones.',
              'Puedes limpiar cada fecha en cualquier momento con el botón X.',
            ],
            targetSelector: '[data-tour="filter-date"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            signalKey: 'date',
            autoAdvanceMode: 'on-change',
            advanceHint: 'Elige una fecha o pulsa «Siguiente».',
            autoPlayMs: 3400,
          },
          {
            id: 'filtros-ocultar-contactados',
            tourId: 'filtros',
            badge: '',
            title: 'Ocultar YA HE CONTACTADO',
            summary:
              'Al marcar esta casilla desaparecen del listado los pisos que ya marcaste como contactados (fondo negro).',
            howTo: 'Márcala para centrarte solo en anuncios nuevos a los que aún no has escrito.',
            bullets: [
              'El número de la derecha te indica cuántos tienes contactados.',
              'Siempre puedes volver a verlos en Mi cuenta → Contactados.',
            ],
            targetSelector: '[data-tour="filter-hide-contacted"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3200,
          },
          {
            id: 'filtros-ocultar-no-contesta',
            tourId: 'filtros',
            badge: '',
            title: 'Ocultar NO CONTESTA',
            summary:
              'Esconde temporalmente los anuncios donde llamaste o escribiste y no te cogieron (fondo amarillo).',
            howTo: 'Desmárcala cuando quieras volver a reintentar la llamada más tarde.',
            bullets: [
              'Los conservas guardados en Mi cuenta → No contesta.',
              'Te ayuda a despejar el listado mientras buscas novedades.',
            ],
            targetSelector: '[data-tour="filter-hide-no-answer"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3200,
          },
          {
            id: 'filtros-ocultar-descartados',
            tourId: 'filtros',
            badge: '',
            title: 'Ocultar DESCARTAR',
            summary:
              'Quita de la vista los inmuebles que marcaste como descartados (fondo gris oscuro).',
            howTo: 'Actívala para no repetir pisos que ya sabes que no te encajan.',
            bullets: [
              'Si cambias de opinión, los tienes en Mi cuenta → Descartados.',
            ],
            targetSelector: '[data-tour="filter-hide-discarded"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3200,
          },
          {
            id: 'filtros-ocultar-no-disponible',
            tourId: 'filtros',
            badge: '',
            title: 'Ocultar NO DISPONIBLE',
            summary:
              'Oculta los pisos que marcaste como no disponibles (fondo morado).',
            howTo: 'Así tu búsqueda muestra solo viviendas activas.',
            bullets: [
              'Puedes revisar este historial en Mi cuenta → No disponibles.',
            ],
            targetSelector: '[data-tour="filter-hide-unavailable"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3200,
          },
          {
            id: 'filtros-ocultar-me-rechaza',
            tourId: 'filtros',
            badge: '',
            title: 'Ocultar ME RECHAZA',
            summary:
              'Esconde los anuncios en los que el propietario te rechazó por perfil o condiciones (fondo rojo).',
            howTo: 'Márcala para ahorrar tiempo y no volver a escribirles.',
            bullets: [
              'Quedan archivados en Mi cuenta → Me rechaza.',
            ],
            targetSelector: '[data-tour="filter-hide-rejected"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3200,
          },
          {
            id: 'filtros-ocultar-inmobiliaria-encubierta',
            tourId: 'filtros',
            badge: 'Nuevo',
            title: 'Ocultar INMOBILIARIA ENCUBIERTA',
            summary:
              'Esconde los anuncios cuyos teléfonos o fichas hayas marcado en tu lista negra como inmobiliaria encubierta.',
            howTo: 'Márcala para centrarte solo en particulares reales.',
            bullets: [
              'Puedes revisarlos o gestionarlos en Mi cuenta → Son inmobiliaria/s encubiertas.',
            ],
            targetSelector: '[data-tour="filter-hide-hidden-agency"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3300,
          },
          {
            id: 'filtros-solo-favoritos',
            tourId: 'filtros',
            badge: '',
            title: 'SOLO FAVORITOS',
            summary:
              'Muestra únicamente los anuncios que guardaste pulsando el corazón (tarjeta arcoíris).',
            howTo: 'Perfecto para comparar tus pisos preferidos antes de llamar o agendar.',
            bullets: [
              'También tienes un acceso directo en Mi cuenta → Favoritos.',
            ],
            targetSelector: '[data-tour="filter-only-favorites"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3300,
          },
          {
            id: 'filtros-solo-verificados',
            tourId: 'filtros',
            badge: '',
            title: 'ANUNCIO VERIFICADO',
            summary:
              'Muestra únicamente pisos ya revisados y comprobados por nuestro equipo de verificadores.',
            howTo: 'Actívala si quieres ir directo a los anuncios con sello verde e informe.',
            bullets: [
              'Cada anuncio verificado incluye fecha de revisión y capturas.',
            ],
            targetSelector: '[data-tour="filter-only-verified"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3300,
          },
          {
            id: 'filtros-solo-whatsapp',
            tourId: 'filtros',
            badge: '',
            title: 'CONTACTABLE POR WHATSAPP',
            summary:
              'Filtra solo propietarios que permiten escribir por WhatsApp directamente.',
            howTo: 'Úsala si prefieres enviar tu presentación por chat antes de llamar.',
            bullets: [
              'Ideal para combinarla con el botón «CHATEAR» de cada tarjeta.',
            ],
            targetSelector: '[data-tour="filter-only-whatsapp"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3300,
          },
          {
            id: 'filtros-propietario-responde',
            tourId: 'filtros',
            badge: '',
            title: 'EL PROPIETARIO RESPONDE',
            summary:
              'Deja visibles solo los anuncios donde hemos comprobado que el dueño contesta de verdad.',
            howTo: 'Te evita perder tiempo con anuncios antiguos o propietarios inactivos.',
            bullets: [
              'Combínala con «ANUNCIO VERIFICADO» para la máxima tasa de respuesta.',
            ],
            targetSelector: '[data-tour="filter-only-replies"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3300,
          },
          {
            id: 'filtros-telefonos-repetidos',
            tourId: 'filtros',
            badge: '',
            title: 'Anuncios por teléfono (repetidos)',
            summary:
              'Detecta propietarios que publican varios anuncios con el mismo número de teléfono.',
            howTo: 'Elige si ver solo teléfonos con 1 anuncio, 2 o más, o detectar posibles profesionales.',
            bullets: [
              'Muy útil para priorizar particulares con un único inmueble.',
            ],
            targetSelector: '[data-tour="filter-owner-repeat"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3500,
          },
          {
            id: 'filtros-busqueda-telefono',
            tourId: 'filtros',
            badge: '',
            title: 'Búsqueda directa por Teléfono',
            summary:
              'Escribe el teléfono del propietario (completo o parte de él) para encontrar todos sus anuncios al instante.',
            howTo: 'Omite el resto de filtros y pulsa Enter o «Aplicar».',
            bullets: [
              'Perfecto si viste un número y quieres comprobar si sigue en RastreaPisos.',
            ],
            targetSelector: '[data-tour="filter-direct-phone"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3400,
          },
          {
            id: 'filtros-busqueda-referencia',
            tourId: 'filtros',
            badge: '',
            title: 'Búsqueda directa por Referencia RP',
            summary:
              'Introduce el código único del anuncio (ej.: RP-0610) para abrir exactamente ese piso.',
            howTo: 'También funciona aunque el resto de filtros estuvieran distintos.',
            bullets: [
              'Copia la referencia desde la tarjeta del anuncio, tu agenda o soporte.',
            ],
            targetSelector: '[data-tour="filter-direct-ref"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3400,
          },
          {
            id: 'filtros-boton-aplicar',
            tourId: 'filtros',
            badge: '',
            title: 'Botón Aplicar (rojo)',
            summary:
              'Ejecuta todos los filtros que has elegido y actualiza inmediatamente el listado de anuncios.',
            howTo: 'Púlsalo tras cambiar tus criterios para ver el total exacto.',
            bullets: [
              'En móvil también cierra el panel de filtros para mostrarte los resultados.',
            ],
            targetSelector: '[data-tour="filters-apply"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'right',
            signalKey: 'apply',
            autoAdvanceMode: 'on-change',
            advanceHint: 'Pulsa «Aplicar» o «Siguiente» para continuar.',
            autoPlayMs: 3400,
          },
          {
            id: 'filtros-boton-ocultar',
            tourId: 'filtros',
            badge: '',
            title: 'Botón Ocultar (azul)',
            summary:
              'Pliega la barra lateral de filtros para que las tarjetas de anuncios ocupen todo el ancho de la pantalla.',
            howTo: 'Cuando quieras volver a filtrar, pulsa «Mostrar filtros» arriba.',
            bullets: [
              'No borra ninguno de los filtros que ya tienes aplicados.',
            ],
            targetSelector: '[data-tour="filters-hide"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'right',
            autoPlayMs: 3200,
          },
          {
            id: 'filtros-boton-limpiar',
            tourId: 'filtros',
            badge: '',
            title: 'Botón Limpiar (blanco)',
            summary:
              'Borra todos los filtros activos de un solo clic para volver a ver el listado completo desde cero.',
            howTo: 'Úsalo si quieres empezar una búsqueda nueva o ampliar tu zona.',
            bullets: [
              'Pulsa «Siguiente» y pasamos a revisar cada parte de un Anuncio.',
            ],
            targetSelector: '[data-tour="filters-clear"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'right',
            autoPlayMs: 3400,
          },
          {
            id: 'filtros-guardar-preferidos',
            tourId: 'filtros',
            badge: 'Nuevo',
            title: 'Guardar filtros y abrir Mis filtros',
            summary:
              'Guarda tu combinación actual (operación, zona, precio y radio GPS) con un nombre corto para reutilizarla en un solo clic.',
            howTo: 'Pulsa «Guardar filtros», escribe un nombre como «Hab. Benimaclet < 450 €» y recupéralo después en «Mis (N)» o en Mi cuenta → Mis filtros preferidos.',
            bullets: [
              'Ideal si vigilas varias zonas o presupuestos distintos.',
              'El contador «Mis (N)» indica cuántas búsquedas tienes guardadas.',
            ],
            targetSelector: '[data-testid="filters-save-toggle-btn"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3800,
          },
          {
            id: 'filtros-cerca-de-mi',
            tourId: 'filtros',
            badge: 'Nuevo',
            title: 'Buscar cerca de mí (radio GPS en km)',
            summary:
              'Activa tu ubicación aproximada para mostrar únicamente anuncios dentro del radio que elijas alrededor de ti.',
            howTo: 'Pulsa «Buscar cerca de mí», acepta el permiso del navegador y selecciona los kilómetros de distancia.',
            bullets: [
              'Puedes actualizar tu posición o quitar el radio en cualquier momento.',
              'Se guarda también si creas un filtro preferido.',
            ],
            targetSelector: '[data-testid="filters-nearby-btn"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3700,
          },
          {
            id: 'filtros-vista-mapa',
            tourId: 'filtros',
            badge: 'Actualizado',
            title: 'Cambiar entre Lista 1, Lista 2 y Mapa interactivo',
            summary:
              'Alterna entre la vista de tarjetas (Lista 1), la vista compacta en filas de 5 columnas (Lista 2) con barra inferior y recuadro de Notas, y el Mapa interactivo con el total exacto de resultados.',
            howTo: 'En el siguiente recorrido «Listados» te enseñamos paso a paso las diferencias entre Lista 1, Lista 2 y Mapa.',
            bullets: [
              'Lista 1 = tarjetas completas con guías y mensajes abiertos.',
              'Lista 2 = filas compactas con barra inferior de botones y Notas.',
              'En Mapa: círculos por localidades/barrios y marca azul «V» si incluyen Venta.',
            ],
            targetSelector: '[data-tour="view-mode-toggle"]',
            ensureView: 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4600,
          },
        ],
        'Filtros'
      );

    case 'filtros-preferidos':
      return renumberBadges(
        [
          {
            id: 'filtros-pref-guardar',
            tourId: 'filtros-preferidos',
            badge: '',
            title: 'Guardar tu búsqueda actual en 2 segundos',
            summary:
              'Justo debajo de «Aplicar / Ocultar / Limpiar» tienes el botón «Guardar filtros» para conservar cualquier combinación que marques.',
            howTo: 'Configura operación, zona, precio o extras, pulsa «Guardar filtros», escribe un nombre y confirma.',
            bullets: [
              'También guarda si activaste «Solo verificados» o un radio GPS «Cerca de mí».',
              'Así no tienes que repetir los mismos filtros cada día.',
            ],
            targetSelector: '[data-testid="filters-save-toggle-btn"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3900,
          },
          {
            id: 'filtros-pref-gps',
            tourId: 'filtros-preferidos',
            badge: '',
            title: 'Combinar con «Buscar cerca de mí»',
            summary:
              'Antes de guardar, puedes fijar un radio en kilómetros desde tu ubicación actual para recibir solo anuncios cercanos.',
            howTo: 'Pulsa «Buscar cerca de mí» y elige el radio en km que te interese.',
            bullets: [
              'Funciona tanto en móvil como en ordenador con geolocalización.',
              'El radio elegido queda guardado dentro del filtro preferido.',
            ],
            targetSelector: '[data-testid="filters-nearby-btn"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3800,
          },
          {
            id: 'filtros-pref-acceso',
            tourId: 'filtros-preferidos',
            badge: '',
            title: 'Acceso rápido desde «Mis (N)»',
            summary:
              'A la derecha de «Guardar filtros» ves el contador «Mis (N)» para abrir al instante todos tus filtros guardados.',
            howTo: 'Pulsa «Mis (N)» o entra desde Mi cuenta → Mis filtros preferidos.',
            bullets: [
              'Muestra el resumen claro de operación, inmueble, barrio, precio y radio.',
              'Sincronizado con tu sesión para tenerlos siempre a mano.',
            ],
            targetSelector: '[data-testid="filters-open-saved-btn"]',
            ensureView: 'buscar',
            ensureDesktopFiltersOpen: true,
            openMobileFilters: true,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 3700,
          },
          {
            id: 'filtros-pref-panel',
            tourId: 'filtros-preferidos',
            badge: '',
            title: 'Aplicar en 1 clic, renombrar o eliminar',
            summary:
              'En «Mis filtros preferidos» ves cada búsqueda en formato tarjeta con sus etiquetas resumidas y acciones directas.',
            howTo: 'Pulsa «Aplicar» para volver al listado ya filtrado, el lápiz para renombrar o la papelera para borrar.',
            bullets: [
              'Puedes crear tantos filtros como necesites (alquiler, compra, inversión, zonas).',
              'Desde «Crear nuevo filtro» vuelves directamente al buscador.',
            ],
            targetSelector: 'main',
            ensureView: 'filtros-preferidos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
        ],
        'Filtros guardados'
      );

    case 'listados':
      return renumberBadges(
        [
          {
            id: 'listados-selector-vistas',
            tourId: 'listados',
            badge: 'Nuevo',
            title: 'Selector Lista 1, Lista 2 y Mapa',
            summary:
              'Aquí decides cómo quieres ver tus resultados: «Lista 1» (tarjetas completas), «Lista 2» (filas compactas en ordenador) o «Mapa» (búsqueda visual sobre el mapa).',
            howTo: 'Tu preferencia entre Lista 1 y Lista 2 se guarda automáticamente en el navegador para la próxima vez.',
            bullets: [
              'El contador dentro de «Mapa» refleja el total exacto tras aplicar tus filtros.',
              'Puedes cambiar de vista en cualquier momento sin perder tus filtros activos.',
            ],
            targetSelector: '[data-tour="view-mode-toggle"]',
            ensureView: 'buscar',
            ensureDisplayMode: 'list',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'listados-ordenar',
            tourId: 'listados',
            badge: '',
            title: 'Ordenar resultados (recientes o precio)',
            summary:
              'Ordena tanto Lista 1 como Lista 2 por «Más recientes», «Precio: menor a mayor» o «Precio: mayor a menor».',
            howTo: 'Usa «Más recientes» para contactar primero los pisos que acaban de salir.',
            bullets: [
              'Al cambiar el orden se mantiene el mismo número de resultados y filtros.',
              'Funciona igual en Lista 1 y en Lista 2.',
            ],
            targetSelector: '[data-tour="catalog-sort"]',
            ensureView: 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3600,
          },
          {
            id: 'listados-colores-precio',
            tourId: 'listados',
            badge: '',
            title: 'Colores y medias de precio',
            summary:
              'En todas las vistas los precios se colorean según la media de tu búsqueda: Verde (baratos), Azul (en la media) y Naranja (por encima de la media).',
            howTo: 'Debajo ves las medias separadas de habitaciones, alquiler de inmuebles y venta.',
            bullets: [
              'Si cambias filtros de zona o tipo, las medias y colores se recalculan solos.',
              'Te ayuda a detectar oportunidades al instante sin hacer cuentas.',
            ],
            targetSelector: '[data-tour="catalog-price-legend"]',
            ensureView: 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3900,
          },
          {
            id: 'listados-lista-1',
            tourId: 'listados',
            badge: '',
            title: 'Vista Lista 1 (tarjetas completas)',
            summary:
              'Muestra cada anuncio en una tarjeta amplia con foto grande, datos, guías y cuadro de mensajes desplegados directamente.',
            howTo: 'Ideal en móvil o cuando prefieres revisar un anuncio completo con todo abierto sin desplegar nada.',
            bullets: [
              'Los botones «Ver Descripción», «Agendar visita» y «¿Cómo es la zona?» están junto a los detalles del piso.',
              'Las 5 Guías Premium y el cuadro de mensajes enviados se ven siempre expandidos.',
            ],
            targetSelector: '[data-tour="listing-card"]',
            ensureView: 'buscar',
            ensureDisplayMode: 'list',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'left-gutter',
            autoPlayMs: 4300,
          },
          {
            id: 'listados-lista-2-cabecera',
            tourId: 'listados',
            badge: 'Nuevo',
            title: 'Vista Lista 2 (5 columnas compactas)',
            summary:
              'Diseñada para escanear muchos anuncios rápido en una misma pantalla: FECHA / FOTO, CONTACTO, INMUEBLE Y ZONA, PRECIO / MSJS y ESTADO.',
            howTo: 'Cada fila tiene el 100 % de las funciones de Lista 1, pero más ordenadas y con paneles desplegables para Guías y Mensajes.',
            bullets: [
              'La Referencia RP aparece en la columna CONTACTO (y el enlace al portal solo con acceso activo).',
              'Pulsa «Mensajes (0)» en PRECIO / MSJS para abrir las plantillas de WhatsApp.',
            ],
            targetSelector: '[data-tour="catalog-list2-header"]',
            ensureView: 'buscar',
            ensureDisplayMode: 'list2',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
          {
            id: 'listados-lista-2-barra-acciones',
            tourId: 'listados',
            badge: 'Nuevo',
            title: 'Barra inferior de acciones en Lista 2',
            summary:
              'Debajo de las 5 columnas tienes en una sola fila todos los botones secundarios: Descripción, Agendar visita, ¿Cómo es la zona?, Guías (5), Informe del Verificador y Sin reportes / Reportes.',
            howTo: 'Pulsa «Guías (5)» para desplegar las 5 guías debajo de la fila; el resto abre su ventana directa.',
            bullets: [
              'Así la columna «INMUEBLE Y ZONA» queda mucho más limpia y fácil de leer.',
              'Si eres Verificador, también aparece aquí el botón verde «Verificar».',
            ],
            targetSelector: '[data-tour="listing-row-actions-bar"]',
            ensureView: 'buscar',
            ensureDisplayMode: 'list2',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
          {
            id: 'listados-lista-2-notas',
            tourId: 'listados',
            badge: 'Nuevo',
            title: 'Recuadro de NOTAS privadas (Lista 2)',
            summary:
              'Alineado justo debajo de la columna ESTADO tienes tu caja personal de Notas para apuntar lo que hablaste con el propietario (horario, fianza, impresión, etc.).',
            howTo: 'Escribe tu nota y sal del recuadro (o pulsa Ctrl+Enter) para guardarla automáticamente en privado en tu cuenta.',
            bullets: [
              'Solo tú puedes ver tus notas: nunca se comparten con otros usuarios.',
              'Se sincronizan con tus listas privadas en la nube.',
            ],
            targetSelector: '[data-tour="listing-row-notes"]',
            ensureView: 'buscar',
            ensureDisplayMode: 'list2',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'listados-mapa',
            tourId: 'listados',
            badge: '',
            title: 'Vista Mapa interactivo',
            summary:
              'Explora geográficamente todos los anuncios filtrados agrupados por círculos en provincias, localidades y barrios.',
            howTo: 'Haz zoom o pulsa un círculo para ver las viviendas exactas con su precio coloreado y la marca azul «V» si son de venta.',
            bullets: [
              'Pulsa cualquier pin para abrir un resumen con acceso directo al contacto.',
              'Usa «Lista 1» o «Lista 2» arriba para volver a los listados.',
            ],
            targetSelector: '[data-tour="view-mode-toggle"]',
            ensureView: 'buscar',
            ensureDisplayMode: 'map',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
        ],
        'Listados'
      );

    case 'anuncio': {
      const isList2 = opts.listLayout === 'list2';
      const unlockActionText =
        role === 'freemium'
          ? `desbloquear ese contacto (${pSingle}) o activar un pase (${p1d}, ${p7d}...)`
          : role === 'guest'
          ? `iniciar sesión y desbloquear ese contacto (${pSingle}) o activar un pase`
          : 'tener plan Premium activo';
      const showFreeGift = role === 'freemium' && opts.freeWelcomeAvailable === true;

      const steps: GuidedTourStep[] = [
        ...(isList2
          ? [
              {
                id: 'anuncio-lista2-estructura',
                tourId: 'anuncio' as TourId,
                badge: 'Lista 2',
                title: 'Recorrido adaptado a Lista 2 (5 columnas + barra inferior)',
                summary:
                  'Estás viendo la versión compacta Lista 2: arriba tienes 5 columnas (FECHA / FOTO, CONTACTO, INMUEBLE Y ZONA, PRECIO / MSJS y ESTADO), y debajo una barra única con los botones secundarios y tus NOTAS.',
                howTo: 'Si cambias a «Lista 1», este mismo recorrido se adapta automáticamente a la tarjeta completa.',
                bullets: [
                  'Recuerda: puedes ver la comparativa completa en Mi cuenta → Recorridos → Listados.',
                  'Todos los botones y estados hacen lo mismo que en Lista 1, pero ocupando menos altura.',
                ],
                targetSelector: '[data-tour="catalog-list2-header"]',
                ensureView: 'buscar' as AppView,
                ensureDisplayMode: 'list2' as const,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'start' as const,
                preferPlacement: 'bottom-bar' as const,
                autoPlayMs: 4200,
              },
            ]
          : []),
        {
          id: 'anuncio-tipo',
          tourId: 'anuncio',
          badge: 'Actualizado',
          title: 'Insignias ordenadas: Tipo, Particular y ALQUILER / VENTA',
          summary:
            isList2
              ? 'En la columna INMUEBLE Y ZONA ves siempre en este orden: 1º tipo de inmueble (Piso, Habitación, Estudio...), 2º Particular o Inmob. encubierta, y 3º ALQUILER o VENTA.'
              : 'De un vistazo ves siempre en este orden: 1º el tipo de inmueble (Piso, Habitación, Estudio...), 2º si es Particular o Inmobiliaria encubierta, y 3º si es ALQUILER o VENTA.',
          howTo: 'La etiqueta azul cielo «ALQUILER» indica renta mensual y la índigo «VENTA» indica compra (omitiendo «/ mes»).',
          bullets: [
            'En RastreaPisos solo se muestran anuncios de particulares.',
            'Si marcas el check de inmobiliaria encubierta, la segunda insignia cambia y la tarjeta se pinta en marrón.',
          ],
          targetSelector: '[data-tour="listing-type-badge"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'anuncio-favorito',
          tourId: 'anuncio',
          badge: '',
          title: 'Corazón de Favoritos (fondo arcoíris)',
          summary: isList2
            ? 'En Lista 2 el corazón está en la columna PRECIO / MSJS, junto al botón «Ayuda». Guarda este anuncio en tu lista privada de Favoritos.'
            : 'Guarda este anuncio en tu lista privada de Favoritos para localizarlo rápido cuando quieras.',
          howTo: 'Al marcarlo, el fondo de la tarjeta cambia a arcoíris (si no tiene otro estado marcado).',
          bullets: [
            'Puedes filtrar solo tus favoritos desde Filtros → SOLO FAVORITOS.',
            'También los ves agrupados en Mi cuenta → Favoritos.',
          ],
          targetSelector: '[data-tour="listing-favorite-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-titulo',
          tourId: 'anuncio',
          badge: '',
          title: 'Título del anuncio',
          summary:
            'Resume el inmueble y la zona principal tal como aparece en la publicación.',
          howTo: 'Léelo junto al barrio y los metros para decidir si abrir la descripción completa.',
          bullets: [
            'Te permite distinguir rápidamente pisos similares en la misma calle o zona.',
          ],
          targetSelector: '[data-tour="listing-title"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3000,
        },
        {
          id: 'anuncio-precio-color',
          tourId: 'anuncio',
          badge: '',
          title: 'Precio y por qué es de ese color',
          summary:
            'El color del precio te dice al instante si está barato, en la media o caro respecto a los anuncios filtrados.',
          howTo: 'Verde = más barato que la media · Azul = en la media · Naranja = por encima de la media.',
          bullets: [
            'Los precios en verde suelen volar antes: conviene contactar cuanto antes.',
            'Al cambiar tus filtros, el color se recalcula según tu nueva búsqueda.',
          ],
          targetSelector: '[data-tour="listing-price-row"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3800,
        },
        {
          id: 'anuncio-precio-porcentaje',
          tourId: 'anuncio',
          badge: '',
          title: 'Porcentaje caro o barato vs. la media',
          summary:
            'Muestra en porcentaje cuánto se desvía este alquiler respecto al precio medio actual de la zona o filtro.',
          howTo: 'Por ejemplo: un porcentaje negativo indica ahorro frente a la media; positivo indica más caro.',
          bullets: [
            'Te ayuda a detectar gangas reales sin hacer cálculos mentales.',
          ],
          targetSelector: '[data-tour="listing-price-percent"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'anuncio-m2',
          tourId: 'anuncio',
          badge: '',
          title: 'Metros cuadrados (m²)',
          summary:
            'Superficie aproximada del inmueble en metros cuadrados.',
          howTo: 'Compárala con el precio para valorar si merece la pena la relación calidad-precio.',
          bullets: [
            'Si un anuncio no incluye este dato en origen, se omite automáticamente.',
          ],
          targetSelector: '[data-tour="listing-area"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 2800,
        },
        {
          id: 'anuncio-habitaciones',
          tourId: 'anuncio',
          badge: '',
          title: 'Habitaciones',
          summary:
            'Indica el número total de habitaciones de la vivienda.',
          howTo: 'Úsalo para confirmar si encaja con el espacio que necesitas o para compartir.',
          bullets: [
            'En alquiler de habitación suele indicar el tamaño del piso donde se encuentra.',
          ],
          targetSelector: '[data-tour="listing-rooms"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 2800,
        },
        {
          id: 'anuncio-banos',
          tourId: 'anuncio',
          badge: '',
          title: 'Baños',
          summary:
            'Número de baños disponibles en el inmueble.',
          howTo: 'Muy práctico cuando compartes piso o vives en familia.',
          bullets: [
            'Aparece junto a los metros y habitaciones en cada tarjeta.',
          ],
          targetSelector: '[data-tour="listing-bathrooms"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 2800,
        },
        {
          id: 'anuncio-calidades',
          tourId: 'anuncio',
          badge: '',
          title: 'Calidades del inmueble',
          summary:
            'Cada anuncio muestra sus propias calidades según lo que indica el propietario: amueblado, terraza, aire acondicionado, calefacción, parking, etc.',
          howTo: 'No todos los pisos tienen las mismas etiquetas: aquí solo ves las confirmadas en este anuncio.',
          bullets: [
            'Lee también «Ver Descripción» para comprobar gastos incluidos o requisitos.',
          ],
          targetSelector: '[data-tour="listing-qualities"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'anuncio-ascensor',
          tourId: 'anuncio',
          badge: '',
          title: '¿Tiene Ascensor o Sin ascensor?',
          summary:
            'Este indicador te muestra claramente en cada anuncio si el edificio cuenta con ascensor o si no tiene ascensor.',
          howTo: 'Cada piso muestra el suyo: revísalo antes de agendar visita si lo necesitas.',
          bullets: [
            'Te ahorra llamadas innecesarias en fincas sin ascensor.',
          ],
          targetSelector: '[data-tour="listing-elevator"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-fecha-antiguedad',
          tourId: 'anuncio',
          badge: '',
          title: 'Fecha de publicación y antigüedad',
          summary:
            'Muestra exactamente cuándo se publicó el anuncio y cuántos días lleva activo («Hace X días»).',
          howTo: 'Cuanto más reciente sea, menos gente habrá llamado todavía.',
          bullets: [
            'Puedes ordenar o filtrar por fecha desde Filtros → Fecha de publicación.',
          ],
          targetSelector: '[data-tour="listing-published-date"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-disponibilidad',
          tourId: 'anuncio',
          badge: '',
          title: 'Porcentaje de que siga disponible',
          summary:
            'Estimación automática de probabilidad de que el piso siga libre calculada según la antigüedad del anuncio.',
          howTo: 'Los anuncios de hoy tienen mayor porcentaje; con el paso de los días baja progresivamente.',
          bullets: [
            'Es una ayuda orientativa para priorizar a quién llamar primero.',
            'En anuncios verificados puedes confirmar la respuesta real en el informe.',
          ],
          targetSelector: '[data-tour="listing-availability"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3700,
        },
        {
          id: 'anuncio-referencia',
          tourId: 'anuncio',
          badge: '',
          title: isList2 ? 'Referencia RastreaPisos (columna CONTACTO)' : 'Referencia RastreaPisos',
          summary: isList2
            ? isLockedBuyer
              ? 'En Lista 2 el código único (ej.: RP-0610) aparece en la columna CONTACTO, justo debajo de «CONTACTAR». El portal de origen permanece oculto hasta desbloquear el anuncio.'
              : 'En Lista 2 el código único (ej.: RP-0610) y el enlace al portal aparecen en la columna CONTACTO, justo debajo de «CONTACTAR».'
            : 'Cada anuncio tiene un código único (ej.: RP-0610) para localizarlo en segundos desde Filtros o al hablar con soporte.',
          howTo: 'Anótalo o pégalo en Filtros → Referencia RastreaPisos para volver directo a este inmueble.',
          bullets: [
            'Te permite identificar el piso aunque cambie de posición en el listado.',
            'También aparece en tu agenda de visitas y en tus pedidos.',
          ],
          targetSelector: '[data-tour="listing-reference"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3500,
        },
        {
          id: 'anuncio-direccion-mapa',
          tourId: 'anuncio',
          badge: '',
          title: 'Dirección, portal (Premium) y botón «Ver mapa»',
          summary:
            'Aquí ves la calle del inmueble. Si el anuncio incluye número de patio/portal, los usuarios Premium lo ven directamente junto a la dirección.',
          howTo: 'Pulsa «Ver mapa» al lado de la dirección para abrir una cajita con la ubicación del anuncio sobre el mapa.',
          bullets: [
            'Con plan Premium ves el número de portal exacto cuando está disponible.',
            'Desde la cajita del mapa puedes pulsar «Ver en el mapa» para saltar al mapa general centrado en ese piso.',
          ],
          targetSelector: '[data-tour="listing-address"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 4200,
        },
        ...(isList2
          ? [
              {
                id: 'anuncio-lista2-barra-acciones',
                tourId: 'anuncio' as TourId,
                badge: 'Lista 2',
                title: 'Barra inferior de acciones en Lista 2',
                summary:
                  'En Lista 2 todos los botones secundarios están reunidos en esta fila inferior bajo las 5 columnas: Descripción, Agendar visita, ¿Cómo es la zona?, Guías (5), Informe del Verificador y Sin reportes.',
                howTo: 'Así tienes las acciones rápidas en un solo vistazo horizontal, junto a tu recuadro de NOTAS.',
                bullets: [
                  'En Lista 1 estos botones se reparten dentro de la ficha superior e inferior.',
                  'Pulsa «Guías (5)» para desplegar las guías debajo de esta barra.',
                ],
                targetSelector: '[data-tour="listing-row-actions-bar"]',
                ensureView: 'buscar' as AppView,
                ensureDisplayMode: 'list2' as const,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'center' as const,
                preferPlacement: 'bottom-bar' as const,
                autoPlayMs: 4100,
              },
            ]
          : []),
        {
          id: 'anuncio-descripcion',
          tourId: 'anuncio',
          badge: 'Actualizado',
          title: isList2
            ? 'Botón Descripción (barra inferior · con voz)'
            : 'Botón Ver Descripción (con lectura por voz)',
          summary:
            'Abre el texto completo del anuncio con condiciones, estancia, gastos incluidos y observaciones del propietario o verificador. Ahora puedes escucharlo en voz alta.',
          howTo: isLockedBuyer
            ? `Si está capado, para descaparlo solo tienes que ${unlockActionText}.`
            : 'Pulsa el botón y usa «Escuchar» / «Parar locución» para oír el anuncio sin leer.',
          bullets: [
            'Incluye botón de locución en voz alta para escuchar cómodamente.',
            'Revisa fianza, duración mínima y requisitos antes de contactar.',
          ],
          targetSelector: '[data-tour="listing-description-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 4000,
        },
        {
          id: 'anuncio-agendar',
          tourId: 'anuncio',
          badge: '',
          title: isList2
            ? 'Botón Agendar visita (barra inferior)'
            : 'Botón Agendar visita → Agenda',
          summary:
            'Cuando acuerdes una cita con el propietario, guarda aquí el día y la hora para que no se te pase y aparezca en tu calendario.',
          howTo: isLockedBuyer
            ? `Si aparece capado, para descaparlo debes ${unlockActionText}.`
            : 'Añade fecha, hora y notas; se sincroniza al instante con Mi agenda.',
          bullets: [
            'Evitas solapar dos visitas a la misma hora.',
            'Puedes marcarla como pendiente, confirmada o realizada.',
          ],
          targetSelector: '[data-tour="listing-schedule-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3800,
        },
        {
          id: 'anuncio-zona',
          tourId: 'anuncio',
          badge: 'Nuevo',
          title: 'Botón ¿Cómo es la zona?',
          summary:
            'Abre un resumen del barrio o localidad con historia, perfil de la zona y referencias útiles antes de ir a visitar.',
          howTo: isList2
            ? 'En Lista 2 lo encuentras en la barra inferior junto a «Agendar visita».'
            : 'En Lista 1 está junto a «Ver Descripción» y «Agendar visita».',
          bullets: [
            'Te ayuda a comparar rápidamente dos barrios distintos.',
          ],
          targetSelector: '[data-tour="listing-zone-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-fotos',
          tourId: 'anuncio',
          badge: '',
          title: 'Botón Ver fotos reales del anuncio original',
          summary:
            'La imagen dibujada que ves en la tarjeta es orientativa. Al entrar en el anuncio original podrás comprobar si tiene fotos o no y cómo es el inmueble con las imágenes subidas directamente por el propietario.',
          howTo: isLockedBuyer
            ? `Si está bloqueado, para descaparlo solo necesitas ${unlockActionText}.`
            : 'Toca «VER FOTOS REALES DEL ANUNCIO ORIGINAL» para abrirlo en una pestaña nueva.',
          bullets: [
            'Así ves las fotos reales que subió el dueño directamente.',
            'También compruebas al instante si el anuncio sigue publicado.',
          ],
          targetSelector: '[data-tour="listing-photo-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'left-gutter',
          autoPlayMs: 4200,
        },
        {
          id: 'anuncio-verificado',
          tourId: 'anuncio',
          badge: '',
          title: 'Etiqueta VERIFICADO',
          summary:
            'El sello verde confirma que nuestro equipo de verificadores ha comprobado el anuncio manualmente (contacto, disponibilidad y si es particular).',
          howTo: 'Prioriza los pisos con esta etiqueta para ahorrar tiempo y evitar anuncios caducados.',
          bullets: [
            'Puedes filtrar solo verificados desde Filtros → ANUNCIO VERIFICADO.',
            'Al estar verificado, además puedes abrir su informe detallado.',
          ],
          targetSelector: '[data-tour="listing-verified-badge"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3700,
        },
        {
          id: 'anuncio-informe',
          tourId: 'anuncio',
          badge: 'Actualizado',
          title: hasFullReportAccess
            ? isList2
              ? 'Botón Informe del Verificador (barra inferior)'
              : 'Botón Informe del Verificador'
            : 'Botón Informe del Verificador (Premium)',
          summary: hasFullReportAccess
            ? 'Situado siempre justo antes de «Sin reportes». Abre el informe completo con capturas del anuncio, prueba de WhatsApp, observaciones y fecha exacta de comprobación (o aparece desactivado si aún no está verificado).'
            : `Situado justo antes de «Sin reportes». En anuncios verificados guarda las capturas e informe completo; para descaparlo desbloquea este contacto (${pSingle}) o activa un pase desde ${p1d}.`,
          howTo: hasFullReportAccess
            ? 'Pulsa «Informe del Verificador» para abrir las pruebas cuando el anuncio ya esté verificado.'
            : 'Con un pase activo ves todos los informes del verificador sin límite.',
          bullets: [
            'Aparece alineado inmediatamente antes de «Sin reportes».',
            'Muestra fecha, hora, si responde por WhatsApp y notas del verificador.',
          ],
          targetSelector: '[data-tour="listing-report-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 4000,
        },
        {
          id: 'anuncio-reportes',
          tourId: 'anuncio',
          badge: 'Nuevo',
          title: 'Botón Sin reportes / Reportes (comunidad)',
          summary:
            'Consulta si otros usuarios han reportado incidencias recientes en este anuncio (estafa, ya alquilado, agencia encubierta) o envía un aviso si detectas algún problema.',
          howTo: isList2
            ? 'En Lista 2 está al final de los botones de la barra inferior, justo antes del recuadro de NOTAS.'
            : 'En Lista 1 está junto a «Informe del Verificador» en el bloque de estados.',
          bullets: [
            'Te protege entre todos frente a anuncios dudosos o duplicados.',
          ],
          targetSelector: '[data-tour="listing-community-reports-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'anuncio-propietario-nombre',
          tourId: 'anuncio',
          badge: '',
          title: 'Nombre del propietario/a y anuncios con este teléfono',
          summary:
            'Si el propietario lo indica en su anuncio, verás su nombre aquí junto al icono correspondiente y el aviso si repite varios anuncios con el mismo teléfono.',
          howTo:
            'Pulsa sobre la frase «(N anuncios con este teléfono)» para filtrar y ver al instante todos los anuncios publicados con ese mismo número.',
          bullets: [
            'Si detectamos varios pisos del mismo número, verás el contador en color ámbar y podrás pulsarlo directamente.',
            'Para volver al listado completo solo tienes que pulsar «Quitar búsqueda» en la parte superior.',
            'Si el teléfono está bloqueado en tu cuenta, al pulsarlo se abrirán las opciones de acceso para desbloquearlo.',
          ],
          targetSelector: '[data-tour="listing-owner-name"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 4200,
        },
        {
          id: 'anuncio-telefono',
          tourId: 'anuncio',
          badge: '',
          title: 'Teléfono del propietario',
          summary: hasFullReportAccess
            ? 'Aquí ves el teléfono real completo listo para llamar al propietario directamente.'
            : 'El teléfono aparece capado con «X» para proteger los datos reales de particulares en cuentas sin acceso activo.',
          howTo: hasFullReportAccess
            ? 'Toca el número para iniciar la llamada desde tu móvil.'
            : `Para descaparlo, ${unlockActionText}.`,
          bullets: [
            'Una vez desbloqueado, el teléfono queda visible para ti sin caducar en ese contacto.',
            'Con un pase de días ves TODOS los teléfonos de todo el portal.',
          ],
          targetSelector: '[data-tour="listing-owner-phone"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3900,
        },
        {
          id: 'anuncio-contactar',
          tourId: 'anuncio',
          badge: '',
          title: 'Botón CONTACTAR',
          summary:
            'Abre el anuncio original para que puedas llamar o enviar un mensaje desde la publicación oficial del propietario.',
          howTo: isLockedBuyer
            ? `Si está capado, para descaparlo solo necesitas ${unlockActionText}.`
            : 'Púlsalo cuando quieras acceder directamente al anuncio original.',
          bullets: [
            'Al volver puedes marcar la casilla «Ya he contactado» para no repetir.',
          ],
          targetSelector: '[data-tour="listing-contact-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'anuncio-chatear',
          tourId: 'anuncio',
          badge: '',
          title: 'Botón CHATEAR (WhatsApp)',
          summary: showCredits
            ? `Lanza WhatsApp directo al propietario con un mensaje de presentación listo para enviar. Saldo actual: ${credits} ${credits === 1 ? 'crédito' : 'créditos'}.`
            : 'Lanza WhatsApp directo con el propietario y un mensaje de presentación listo para enviar en segundos.',
          howTo: isLockedBuyer
            ? `Si está capado, para descaparlo solo tienes que ${unlockActionText}.`
            : 'Personaliza el mensaje si quieres y envíalo al instante.',
          bullets: [
            'Los mensajes que envías se contabilizan en el cuadro de mensajes de la derecha.',
          ],
          targetSelector: '[data-tour="listing-chat-btn"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3700,
        },
        {
          id: 'anuncio-check-contactado',
          tourId: 'anuncio',
          badge: '',
          title: 'Check: Ya he contactado → Fondo NEGRO',
          summary:
            'Cuando ya has llamado o escrito al propietario, marca esta casilla para llevar tu control.',
          howTo: 'Al marcarlo, el fondo de todo el anuncio se pone en NEGRO para destacarlo claramente en el listado.',
          bullets: [
            'Se guarda en tu lista privada Mi cuenta → Contactados.',
            'Puedes ocultarlos cuando quieras desde Filtros.',
          ],
          targetSelector: '[data-tour="listing-check-contacted"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3500,
        },
        {
          id: 'anuncio-check-no-contesta',
          tourId: 'anuncio',
          badge: '',
          title: 'Check: No contesta → Fondo AMARILLO',
          summary:
            'Úsalo cuando has llamado o escrito y todavía no te han respondido.',
          howTo: 'Al marcarlo, el fondo del anuncio cambia a AMARILLO para que recuerdes reintentarlo.',
          bullets: [
            'Se guarda en Mi cuenta → No contesta.',
            'También puedes ocultarlos temporalmente desde Filtros.',
          ],
          targetSelector: '[data-tour="listing-check-no-answer"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-check-descartar',
          tourId: 'anuncio',
          badge: '',
          title: 'Check: Descartar → Fondo GRIS OSCURO',
          summary:
            'Marca esta casilla si el piso no encaja con lo que buscas (ubicación, precio o condiciones).',
          howTo: 'Al marcarlo, el fondo de la tarjeta se pone en GRIS OSCURO.',
          bullets: [
            'Se guarda en Mi cuenta → Descartados.',
            'Oculta los descartados en Filtros para limpiar tu búsqueda.',
          ],
          targetSelector: '[data-tour="listing-check-discarded"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-check-no-disponible',
          tourId: 'anuncio',
          badge: '',
          title: 'Check: No disponible → Fondo MORADO',
          summary:
            'Úsalo cuando el propietario te dice que ya no está disponible o está reservado temporalmente.',
          howTo: 'Al marcarlo, el fondo del anuncio cambia a MORADO.',
          bullets: [
            'Se guarda en Mi cuenta → No disponibles.',
            'Puedes ocultarlos desde Filtros para ver solo viviendas libres.',
          ],
          targetSelector: '[data-tour="listing-check-unavailable"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-check-me-rechaza',
          tourId: 'anuncio',
          badge: '',
          title: 'Check: Me rechaza → Fondo ROJO',
          summary:
            'Marca este estado si el propietario no acepta tu perfil o condiciones (ej. mascotas, estancia, contrato).',
          howTo: 'Al marcarlo, el fondo de la tarjeta se pone en ROJO para que lo veas al instante.',
          bullets: [
            'Se archiva en Mi cuenta → Me rechaza.',
            'Puedes ocultarlo en Filtros para no volver a llamarle.',
          ],
          targetSelector: '[data-tour="listing-check-rejected"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'anuncio-check-alquilado',
          tourId: 'anuncio',
          badge: '',
          title: 'Check: Alquilado → Se oculta del listado',
          summary:
            'Cuando el propietario te confirma que ya está alquilado, márcalo aquí para sacarlo de tu vista.',
          howTo: 'El anuncio se oculta automáticamente del listado principal y pasa a Mi cuenta → Alquilados.',
          bullets: [
            'Así no pierdes tiempo con pisos que ya se han cerrado.',
            'Si te equivocas, puedes recuperarlo desde Mi cuenta → Alquilados.',
          ],
          targetSelector: '[data-tour="listing-check-rented"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'anuncio-check-inmobiliaria-encubierta',
          tourId: 'anuncio',
          badge: 'Actualizado',
          title: 'Check: Es inmobiliaria encubierta (fondo marrón y lista negra)',
          summary:
            'Si sospechas o confirmas que un supuesto particular es una inmobiliaria, márcalo aquí: la tarjeta se colorea en marrón, sigue visible en el listado y pasa a tu lista negra.',
          howTo:
            'Al marcarlo, tanto el anuncio como otros del mismo teléfono quedan pintados en marrón, con etiqueta «Inmobiliaria encubierta», y se añaden a «Son inmobiliaria/s encubiertas».',
          bullets: [
            'No desaparece del listado ni vacía tus filtros actuales.',
            'Puedes quitarlo desmarcando el check o desde Mi cuenta → Son inmobiliaria/s encubiertas.',
          ],
          targetSelector: '[data-tour="listing-check-hidden-agency"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 4200,
        },
        ...(isList2
          ? [
              {
                id: 'anuncio-lista2-notas',
                tourId: 'anuncio' as TourId,
                badge: 'Lista 2',
                title: 'Recuadro de NOTAS privadas (bajo ESTADO)',
                summary:
                  'Exclusivo de la vista Lista 2: escribe aquí cualquier apunte personal sobre el anuncio (horario de llamada, requisitos, fianza o si ya acordaste cita).',
                howTo: 'Se guarda solo en tu cuenta al salir del recuadro o al pulsar Ctrl+Enter.',
                bullets: [
                  'Solo tú puedes ver y editar tus notas.',
                  'Siempre queda alineado bajo la columna ESTADO para tenerlo a mano.',
                ],
                targetSelector: '[data-tour="listing-row-notes"]',
                ensureView: 'buscar' as AppView,
                ensureDisplayMode: 'list2' as const,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'center' as const,
                preferPlacement: 'bottom-bar' as const,
                autoPlayMs: 4100,
              },
            ]
          : []),
        ...(role === 'premium' || role === 'admin'
          ? [
              ...(isList2
                ? [
                    {
                      id: 'anuncio-lista2-guias-boton',
                      tourId: 'anuncio' as TourId,
                      badge: 'Lista 2',
                      title: 'Botón desplegable Guías (5) en Lista 2',
                      summary:
                        'En Lista 2 las 5 Guías Premium están plegadas en este botón amarillo de la barra inferior para mantener cada fila compacta.',
                      howTo: 'Al pulsar «Guías (5)» se despliegan las 5 guías justo debajo de la fila. ¡Las abrimos ahora para ti!',
                      bullets: [
                        'En Lista 1 las 5 guías aparecen siempre abiertas en la tarjeta.',
                      ],
                      targetSelector: '[data-tour="listing-guides-toggle"]',
                      ensureView: 'buscar' as AppView,
                      ensureDisplayMode: 'list2' as const,
                      openMobileFilters: false,
                      ensureCartOpen: false,
                      scrollAlign: 'center' as const,
                      preferPlacement: 'bottom-bar' as const,
                      autoPlayMs: 3900,
                    },
                  ]
                : []),
              {
                id: 'anuncio-guia-anti-estafa',
                tourId: 'anuncio' as TourId,
                badge: '',
                title: 'Guía Premium: Alquilar sin que te estafen',
                summary:
                  'Exclusiva para usuarios Premium. Detecta en segundos anuncios falsos, reservas trampa y cobros adelantados antes de enviar un euro.',
                howTo:
                  'Púlsala para ver señales rojas, mensajes listos para copiar y descargarla con el logo de RastreaPisos.',
                bullets: [
                  'Incluye checklist interactivo guardado en tu navegador.',
                  'Puedes descargarla o guardarla en PDF con marca de agua de RastreaPisos.',
                ],
                targetSelector: '[data-tour="listing-guide-anti-estafa"]',
                ensureView: 'buscar' as AppView,
                autoExpandGuides: isList2,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'center' as const,
                preferPlacement: 'left-gutter' as const,
                autoPlayMs: 4000,
              },
              {
                id: 'anuncio-guia-documentos',
                tourId: 'anuncio' as TourId,
                badge: '',
                title: 'Guía Premium: Documentos que pide el propietario',
                summary:
                  'Exclusiva para usuarios Premium. Te enseña a preparar tu Carpeta de Inquilino en PDF según seas trabajador, autónomo, estudiante o extranjero.',
                howTo:
                  'Incluye trucos para proteger tu DNI con marca de agua y un botón para descargarla o imprimirla en PDF.',
                bullets: [
                  'Adelántate al resto de candidatos enviando todo en un solo archivo.',
                ],
                targetSelector: '[data-tour="listing-guide-documentos"]',
                ensureView: 'buscar' as AppView,
                autoExpandGuides: isList2,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'center' as const,
                preferPlacement: 'left-gutter' as const,
                autoPlayMs: 4000,
              },
              {
                id: 'anuncio-guia-encontrar-habitacion',
                tourId: 'anuncio' as TourId,
                badge: '',
                title: 'Guía Premium: Encontrar habitación ¡sin morir en el intento!',
                summary:
                  'Exclusiva para usuarios Premium. Plan práctico en 4 pasos para conseguir visitas rápido incluso en zonas con mucha demanda.',
                howTo:
                  'Abre la guía para copiar plantillas de primer mensaje y seguimiento tras 24 horas o descargarla con el logo de RastreaPisos.',
                bullets: [
                  'Te explica cómo destacar desde el primer WhatsApp y evitar errores típicos.',
                ],
                targetSelector: '[data-tour="listing-guide-encontrar-habitacion"]',
                ensureView: 'buscar' as AppView,
                autoExpandGuides: isList2,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'center' as const,
                preferPlacement: 'left-gutter' as const,
                autoPlayMs: 4000,
              },
              {
                id: 'anuncio-guia-motivos-rechazo',
                tourId: 'anuncio' as TourId,
                badge: '',
                title: 'Guía Premium: Por qué no alquilan y soluciones',
                summary:
                  'Exclusiva para usuarios Premium. Muestra los miedos reales de los propietarios particulares y la solución exacta para cada objeción.',
                howTo:
                  'Incluye comparativa «Problema → Solución», frase lista para responder y descarga directa con el logo de RastreaPisos.',
                bullets: [
                  'Convierte dudas sobre contrato o estancia en confianza inmediata.',
                ],
                targetSelector: '[data-tour="listing-guide-motivos-rechazo"]',
                ensureView: 'buscar' as AppView,
                autoExpandGuides: isList2,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'center' as const,
                preferPlacement: 'left-gutter' as const,
                autoPlayMs: 4000,
              },
              {
                id: 'anuncio-guia-cuanto-ganar',
                tourId: 'anuncio' as TourId,
                badge: '',
                title: 'Guía Premium: ¿Cuánto tienes que ganar?',
                summary:
                  'Exclusiva para usuarios Premium. Incluye calculadora rápida de solvencia (35 % y 40 %), tabla por precio y soluciones si vas justo.',
                howTo:
                  'Introduce el alquiler y tus ingresos netos (o la suma de pareja/compañeros) para saber al instante si pasas el filtro del seguro o propietario.',
                bullets: [
                  'Incluye el truco de las 14 pagas prorrateadas y mensajes para ofrecer aval.',
                ],
                targetSelector: '[data-tour="listing-guide-cuanto-ganar"]',
                ensureView: 'buscar' as AppView,
                autoExpandGuides: isList2,
                openMobileFilters: false,
                ensureCartOpen: false,
                scrollAlign: 'center' as const,
                preferPlacement: 'left-gutter' as const,
                autoPlayMs: 4200,
              },
            ]
          : []),
        {
          id: 'anuncio-cuadrado-mensajes',
          tourId: 'anuncio',
          badge: '',
          title: isList2
            ? 'Botón desplegable Mensajes (0) (columna PRECIO / MSJS)'
            : 'Cuadrado de mensajes enviados (0)',
          summary: isList2
            ? 'En Lista 2 aparece plegado como botón «Mensajes (0)» bajo el precio. Al principio está en 0 porque todavía NO tienes ningún mensaje enviado en este anuncio.'
            : 'Al principio aparece en 0 porque todavía NO tienes ningún mensaje enviado en este anuncio. Desde aquí podrás elegir los mejores mensajes preparados para chatear con el propietario/a directamente.',
          howTo: isList2
            ? 'Pulsa «Mensajes (0)» para desplegar las plantillas recomendadas (TOP 1, 2, 3) y lanzarlas directo a WhatsApp.'
            : 'Toca este cuadro para ver y escoger plantillas recomendadas (TOP 1, 2, 3) y lanzarlas directo a WhatsApp.',
          bullets: [
            'Te ahorra pensar qué escribir y mejora la respuesta del propietario.',
            'Cada mensaje que envías queda registrado en este contador.',
          ],
          targetSelector: '[data-tour="listing-messages-box"]',
          ensureView: 'buscar',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'left-gutter',
          autoPlayMs: 4200,
        },
      ];

      if (isLockedBuyer || role === 'admin') {
        steps.push(
          {
            id: 'anuncio-desbloqueo',
            tourId: 'anuncio',
            badge: '',
            title:
              role === 'admin'
                ? `Botón «Este contacto · ${pSingle}» (vista cliente)`
                : showFreeGift
                ? `1er contacto GRATIS · luego ${pSingle} o pase`
                : `Botón «Este contacto · ${pSingle}»`,
            summary: showFreeGift
              ? `¡Te regalamos tu primer contacto GRATIS! Pulsa «Desbloquear mi 1er contacto GRATIS» para comprobar un teléfono real. Después podrás abrir otros por ${pSingle}, aunque te sale mucho más a cuenta pasar al desplegable de demás planes.`
              : `Te permite comprar y desbloquear únicamente este contacto por ${pSingle} (pago único). Si vas a contactar varios pisos, te recomendamos pasar al siguiente botón desplegable con los demás planes porque te sale mucho más a cuenta.`,
            howTo: `Pases disponibles: 1 día (${p1d}), 7 días (${p7d}), 15 días (${p15d}), 30 días (${p30d}) y 60 días (${p60d}).`,
            bullets: [
              showFreeGift
                ? 'Tu contacto de bienvenida se guarda para siempre en tu cuenta.'
                : 'Al pulsar se añade al carrito con IVA incluido y factura automática.',
              'En el siguiente paso desplegamos el menú de planes para que compares ahorro.',
            ],
            targetSelector: showFreeGift
              ? '[data-tour="listing-buy-bar"]'
              : '[data-tour="listing-buy-single-btn"]',
            ensureView: 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
          {
            id: 'anuncio-ofertas-desplegable',
            tourId: 'anuncio',
            badge: '',
            title: `Botón «Desde ${p1d} · Ver ofertas» (¡más a cuenta!)`,
            summary: `Hemos abierto el desplegable de planes para que veas todas las opciones: por muy poco más que ${pSingle} tienes acceso ILIMITADO a TODOS los teléfonos, descripciones, fotos e informes sin renovaciones.`,
            howTo: `Elige entre 1 día (${p1d}), 7 días (${p7d}), 15 días (${p15d}), 30 días (${p30d}) o 60 días (${p60d}, mejor valor).`,
            bullets: [
              'Pago único sin suscripciones ni cobros sorpresa al terminar.',
              'Sale mucho más rentable en cuanto necesitas ver más de 3 pisos.',
            ],
            targetSelector: '[data-tour="listing-offers-panel"]',
            ensureView: 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            autoExpandOffers: true,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4600,
          }
        );
      }

      return renumberBadges(steps, 'Anuncios');
    }

    case 'agenda':
      return renumberBadges(
        [
          {
            id: 'agenda-nueva',
            tourId: 'agenda',
            badge: '',
            title: 'Tu botón Nueva visita',
            summary:
              'Desde aquí creas una visita manualmente aunque no venga de una tarjeta del listado.',
            howTo: 'Pulsa «Nueva visita» para elegir día, hora, dirección y notas.',
            bullets: [
              'También puedes agendar directo desde cada anuncio.',
              'Las citas quedan ordenadas por fecha y hora.',
            ],
            targetSelector: '[data-tour="visits-new-btn"]',
            ensureView: 'visitas',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3600,
          },
          {
            id: 'agenda-calendario',
            tourId: 'agenda',
            badge: '',
            title: 'Calendario mensual de visitas',
            summary:
              'Ve de un vistazo todas tus visitas del mes, cambia de estado (pendiente, confirmada, realizada) y añádelas a Google Calendar o descarga .ics.',
            howTo: 'Pulsa cualquier día marcado para revisar sus citas.',
            bullets: [
              'Te avisamos si dos visitas coinciden en horario.',
              isPartner
                ? 'Ideal para organizar tu jornada y citas.'
                : 'Ahora pasamos a ver la Tienda virtual.',
            ],
            targetSelector: '[data-tour="visits-calendar-grid"]',
            ensureView: 'visitas',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
        ],
        'Agenda'
      );

    case 'tienda': {
      const storeSteps: GuidedTourStep[] = [
        {
          id: 'tienda-portada',
          tourId: 'tienda',
          badge: '',
          title: 'Tienda virtual · Pago único',
          summary: showCredits
            ? `Compra un contacto suelto (${pSingle}), bonos de créditos sin suscripción mensual o un pase de acceso ilimitado.`
            : `Compra un contacto suelto (${pSingle}) o activa un pase de acceso ilimitado sin suscripción ni renovaciones automáticas.`,
          howTo: 'Todos los precios incluyen IVA y emiten factura al instante.',
          bullets: [
            'Sin permanencia ni cobros sorpresa.',
            'Acceso inmediato al confirmar el pago.',
          ],
          targetSelector: '[data-tour="store-credits-banner"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'start',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'tienda-packs-verificados',
          tourId: 'tienda',
          badge: '',
          title: 'Packs de anuncios verificados del día',
          summary:
            'Si hoy hay anuncios verificados disponibles por provincia, aquí aparecen en packs listos para añadir al carrito.',
          howTo: 'Te llevas anuncios recién comprobados por nuestro equipo.',
          bullets: [
            'Solo aparece cuando hay verificaciones activas en la jornada.',
          ],
          targetSelector: '[data-tour="store-verified-packs"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
      ];

      if (showCredits) {
        storeSteps.push(
          {
            id: 'tienda-pack-5',
            tourId: 'tienda',
            badge: '',
            title: 'Bono de 5 créditos',
            summary:
              'Pack de 5 desbloqueos individuales sin fecha de caducidad ni suscripción.',
            howTo: 'Pulsa «Añadir al carrito» si solo quieres abrir 5 contactos concretos.',
            bullets: ['Cada crédito abre un teléfono, descripción, fotos e informe.'],
            targetSelector: '[data-tour="store-product-pack_5"]',
            ensureView: 'tienda',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3400,
          },
          {
            id: 'tienda-pack-15',
            tourId: 'tienda',
            badge: '',
            title: 'Bono de 15 créditos',
            summary:
              'Pack ahorro de 15 desbloqueos individuales para usar a tu ritmo.',
            howTo: 'Pulsa «Añadir al carrito» para sumarlo a tu pedido.',
            bullets: ['Ideal si buscas sin prisa y prefieres gastar crédito a crédito.'],
            targetSelector: '[data-tour="store-product-pack_15"]',
            ensureView: 'tienda',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3400,
          }
        );
      }

      storeSteps.push(
        {
          id: 'tienda-pase-1d',
          tourId: 'tienda',
          badge: '',
          title: `Pase 1 día · ${p1d}`,
          summary: `Acceso ilimitado durante 24 horas a todos los teléfonos, descripciones, fotos e informes por ${p1d}.`,
          howTo: 'Perfecto para hacer una búsqueda intensiva hoy mismo y llamar a todo lo que te encaje.',
          bullets: ['Pago único sin renovación automática.'],
          targetSelector: '[data-tour="store-product-access_1d"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'tienda-pase-7d',
          tourId: 'tienda',
          badge: '',
          title: `Pase 7 días · ${p7d}`,
          summary: `Una semana completa de acceso ilimitado a todos los anuncios de particulares por ${p7d}.`,
          howTo: 'Muy recomendable si quieres seguir las novedades de toda la semana.',
          bullets: ['Sale mucho más a cuenta que pagar contactos sueltos.'],
          targetSelector: '[data-tour="store-product-access_7d"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'tienda-pase-15d',
          tourId: 'tienda',
          badge: '',
          title: `Pase 15 días · ${p15d}`,
          summary: `Dos semanas completas de acceso total por ${p15d} para buscar piso con margen y sin prisas.`,
          howTo: 'Pulsa «Añadir al carrito» para elegir este pase.',
          bullets: ['Incluye teléfonos, informes de verificación y agenda de visitas.'],
          targetSelector: '[data-tour="store-product-access_15d"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'tienda-pase-30d',
          tourId: 'tienda',
          badge: '',
          title: `Pase 30 días · ${p30d}`,
          summary: `Un mes entero de acceso ilimitado por ${p30d}, pago único y sin permanencia.`,
          howTo: 'Una de las opciones preferidas para mudanzas con fecha abierta.',
          bullets: ['Sin suscripciones: al pasar los 30 días no se vuelve a cobrar nada.'],
          targetSelector: '[data-tour="store-product-access_30d"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'tienda-pase-60d',
          tourId: 'tienda',
          badge: '',
          title: `Pase 60 días · ${p60d} (mejor valor)`,
          summary: `Dos meses completos de acceso total por solo ${p60d}: la mejor relación duración-precio de toda la tienda.`,
          howTo: 'Pulsa «Añadir al carrito» si quieres buscar piso con total tranquilidad.',
          bullets: ['Equivale a céntimos al día y sin ningún cobro recurrente.'],
          targetSelector: '[data-tour="store-product-access_60d"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'tienda-visitas-concierge',
          tourId: 'tienda',
          badge: '',
          title: `Servicio «Te ponemos visitas» · ${pConcierge}`,
          summary: `Nuestro equipo llama por ti a los propietarios y coordina las visitas según tus horarios y preferencias.`,
          howTo: 'Ideal si no tienes tiempo para llamar uno a uno.',
          bullets: ['Las citas confirmadas se van añadiendo a tu agenda.'],
          targetSelector: '[data-tour="store-product-visit_concierge"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'tienda-visita-cita',
          tourId: 'tienda',
          badge: '',
          title: `Por cita concertada · ${pPerAppointment}/cita`,
          summary: `Paga únicamente ${pPerAppointment} por cada visita real que te confirmemos con un propietario.`,
          howTo: 'Pulsa «Añadir al carrito» si prefieres pagar solo por cita cerrada.',
          bullets: ['Transparencia total y seguimiento en Mi agenda.'],
          targetSelector: '[data-tour="store-product-visit_per_appointment"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'tienda-individuales',
          tourId: 'tienda',
          badge: '',
          title: `Anuncios individuales a la carta (${pSingle})`,
          summary:
            'Aquí ves anuncios sueltos listos para añadir al carrito si solo te interesa desbloquear una vivienda concreta.',
          howTo: 'Recuerda: en cuanto quieras ver varios pisos, un pase por días te sale más barato.',
          bullets: ['Cada compra suelta desbloquea ese contacto para siempre en tu cuenta.'],
          targetSelector: '[data-tour="store-individual-section"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'tienda-diferido',
          tourId: 'tienda',
          badge: '',
          title: 'Servicio en diferido (búsqueda a medida)',
          summary:
            'Si buscas que nos encarguemos de todo de principio a fin, aquí tienes la información del servicio en diferido (1 mensualidad).',
          howTo: 'Contacta con nuestro equipo si prefieres un acompañamiento personalizado.',
          bullets: ['Solo para quienes quieren delegar la búsqueda completa.'],
          targetSelector: '[data-tour="store-deferred-info"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        },
        {
          id: 'tienda-seguridad',
          tourId: 'tienda',
          badge: '',
          title: 'Seguridad y pasarela de pago',
          summary:
            'Información legal, IVA incluido y confirmación de que nunca almacenamos los datos de tu tarjeta en nuestros servidores.',
          howTo: 'Todos los pedidos generan factura automática descargable en Mi cuenta.',
          bullets: ['Pago único seguro con Tarjeta, PayPal o Bizum.'],
          targetSelector: '[data-tour="store-gateway-info"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3400,
        },
        {
          id: 'tienda-ver-carrito',
          tourId: 'tienda',
          badge: '',
          title: 'Botón Ver carrito',
          summary:
            'Cuando tengas lo que necesitas, abre tu carrito para revisar el total con IVA y pasar a la guía de pago.',
          howTo: 'Pulsa «Ver carrito» o «Siguiente» para abrir el minirecorrido de Carrito.',
          bullets: ['Puedes añadir, cambiar cantidad o quitar artículos antes de pagar.'],
          targetSelector: '[data-tour="store-open-cart"]',
          ensureView: 'tienda',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3500,
        }
      );

      return renumberBadges(storeSteps, 'Tienda');
    }

    case 'carrito':
      return renumberBadges(
        [
          {
            id: 'carrito-items',
            tourId: 'carrito',
            badge: '',
            title: 'Tus artículos en el carrito',
            summary:
              'Aquí ves todo lo que has añadido: contactos sueltos, pases o servicios. Puedes cambiar cantidades o quitar lo que no necesites.',
            howTo: 'Usa + / − o el icono de papelera para ajustar tu pedido.',
            bullets: [
              'El carrito se guarda automáticamente en tu cuenta.',
              'Si está vacío, un botón te lleva directo a la Tienda.',
            ],
            targetSelector: '[data-tour="cart-items-area"]',
            ensureView: 'tienda',
            openMobileFilters: false,
            ensureCartOpen: true,
            scrollAlign: 'start',
            preferPlacement: 'left',
            autoPlayMs: 3800,
          },
          {
            id: 'carrito-resumen',
            tourId: 'carrito',
            badge: '',
            title: 'Resumen con IVA y paso a pago',
            summary:
              'Aquí se muestra la base imponible, el IVA y el total final. Al pulsar «Finalizar compra» se abre la pasarela de pago.',
            howTo: 'En el siguiente paso te enseñamos cómo pagar con Tarjeta, PayPal o Bizum.',
            bullets: ['Tras pagar, tu factura aparece al momento en Mi cuenta → Facturas.'],
            targetSelector: '[data-tour="cart-summary-area"]',
            ensureView: 'tienda',
            openMobileFilters: false,
            ensureCartOpen: true,
            scrollAlign: 'end',
            preferPlacement: 'left',
            autoPlayMs: 3900,
          },
        ],
        'Carrito'
      );

    case 'pago':
      return renumberBadges(
        [
          {
            id: 'pago-metodos',
            tourId: 'pago',
            badge: '',
            title: 'Elige tu método de pago',
            summary:
              'En la pasarela puedes elegir entre Tarjeta (Stripe Checkout cuando está activo), PayPal o Bizum.',
            howTo: 'Toca el botón de tu método preferido.',
            bullets: [
              'Pago único: no hay renovaciones automáticas.',
              'Tus datos de tarjeta nunca se guardan en nuestros servidores.',
            ],
            targetSelector: '[data-tour="checkout-methods"]',
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3800,
          },
          {
            id: 'pago-tarjeta',
            tourId: 'pago',
            badge: '',
            title: 'Cómo pagar con Tarjeta',
            summary:
              opts.stripeMode === 'live'
                ? 'Tu pago con tarjeta se realiza en la pasarela oficial y segura de Stripe (Visa, Mastercard, Apple Pay y Google Pay). Pulsa «Abrir pasarela segura de Stripe» para pagar en una pestaña oficial.'
                : opts.stripeMode === 'test'
                ? 'Stripe está conectado en modo pruebas (sk_test_). Pulsa «Abrir pasarela segura de Stripe» para probar el flujo completo sin cobros reales.'
                : 'Si Stripe está conectado, te abre su pantalla segura (Visa, Mastercard, Apple Pay, Google Pay). En modo prueba local puedes usar 4242 4242 4242 4242 con cualquier fecha futura y CVC.',
            howTo:
              opts.stripeMode === 'live' || opts.stripeMode === 'test'
                ? 'Tus datos bancarios se introducen únicamente en checkout.stripe.com y nunca pasan por nuestro servidor.'
                : 'Rellena titular, número, caducidad (MM/AA) y CVC si ves el formulario.',
            bullets: [
              opts.stripeMode === 'live'
                ? 'Pago real de cobro único, sin renovaciones automáticas.'
                : 'En modo prueba no se realiza ningún cobro real.',
              'Al confirmar, se activa tu contacto o pase al instante.',
            ],
            targetSelector: '[data-tour="checkout-card-section"]',
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
          {
            id: 'pago-factura',
            tourId: 'pago',
            badge: '',
            title: 'Datos para tu factura',
            summary:
              'Indica tu nombre completo y, si la necesitas fiscalmente, tu DNI/NIF/CIF, teléfono y dirección.',
            howTo: 'Si ya los guardaste en Mi cuenta → Perfil, se rellenan solos.',
            bullets: ['Cada compra incluye desglose de base imponible e IVA.'],
            targetSelector: '[data-tour="checkout-billing"]',
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3800,
          },
          {
            id: 'pago-confirmar',
            tourId: 'pago',
            badge: '',
            title: 'Confirmar y recibir tu factura',
            summary:
              'Pulsa «Pagar ahora» (o «Continuar con Stripe») para completar el pedido. Recibirás acceso inmediato y tu factura lista en Mi cuenta → Facturas.',
            howTo: 'En el siguiente paso recorremos cada sección de Mi cuenta.',
            bullets: [
              'Puedes descargar tu factura en HTML o exportar CSV.',
              'Si compraste un pase, verás el contador de tiempo en la barra superior.',
            ],
            targetSelector: '[data-tour="checkout-submit"]',
            scrollAlign: 'end',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
        ],
        'Pago'
      );

    case 'cuenta': {
      const billingLabel = isPartner ? 'Cobros' : 'Facturas';
      return renumberBadges(
        [
          {
            id: 'cuenta-menu',
            tourId: 'cuenta',
            badge: '',
            title: 'Menú de Mi cuenta',
            summary: `Desde aquí entras a Perfil, ${billingLabel}, Visitas/Agenda, tus listas privadas de seguimiento y Contactar.`,
            howTo: 'Todo lo que marcas en los anuncios se guarda en privado para ti.',
            bullets: [
              'Solo tú ves tus listas y notas personales.',
              'Tus datos se guardan en la nube al iniciar sesión con Google.',
            ],
            targetSelector: '[data-tour="header-account-menu"]',
            ensureView: 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3800,
          },
          {
            id: 'cuenta-perfil',
            tourId: 'cuenta',
            badge: '',
            title: 'Sección Perfil y copias',
            summary:
              'En «Perfil» actualizas tus datos de facturación y puedes guardar o restaurar copias de seguridad de tus listas.',
            howTo: opts.isAuthenticated
              ? 'Revisa que tu nombre, teléfono y correo estén al día.'
              : 'Inicia sesión con Google para activar tu perfil y guardado en la nube.',
            bullets: [
              'Tus datos de facturación se rellenan solos al comprar.',
              'Incluye enlace de copias en Google Drive.',
            ],
            targetSelector: 'main',
            ensureView: opts.isAuthenticated ? 'perfil' : 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3800,
          },
          {
            id: 'cuenta-facturas',
            tourId: 'cuenta',
            badge: '',
            title: isPartner ? 'Sección Cobros y comisiones' : 'Sección Facturas y descargas',
            summary: isPartner
              ? 'En «Cobros» revisas el estado de tus comisiones y pagos generados por tu actividad.'
              : 'En «Facturas» tienes el historial completo de tus compras, puedes ver cada factura detallada, imprimirla o descargarla en HTML/CSV.',
            howTo: opts.isAuthenticated
              ? isPartner
                ? 'Cada liquidación queda reflejada aquí con su importe y fecha.'
                : 'Cada pago queda reflejado aquí con base imponible, IVA y total.'
              : `Cuando entres con tu cuenta, tus ${billingLabel.toLowerCase()} aparecerán aquí automáticamente.`,
            bullets: [
              isPartner
                ? 'Seguimiento transparente de tu trabajo.'
                : 'Descarga individual o exportación CSV.',
              'Todo sincronizado con tu cuenta.',
            ],
            targetSelector: 'main',
            ensureView: opts.isAuthenticated ? 'facturas' : 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'cuenta-listas',
            tourId: 'cuenta',
            badge: '',
            title: 'Listas privadas de seguimiento',
            summary:
              'Todas tus marcas quedan ordenadas en secciones: Favoritos, Contactados, No contesta, Descartados, No disponibles, Me rechaza y Alquilados.',
            howTo: 'Pulsa cualquier lista desde el menú de Mi cuenta para retomar tus pisos.',
            bullets: [
              'Desde «Alquilados» recuperas anuncios ocultos del listado principal.',
              'Ahorra tiempo sabiendo a quién llamaste ya.',
            ],
            targetSelector: 'main',
            ensureView: opts.isAuthenticated ? 'favoritos' : 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3900,
          },
          {
            id: 'cuenta-inmobiliarias-encubiertas',
            tourId: 'cuenta',
            badge: 'Actualizado',
            title: 'Son inmobiliaria/s encubiertas · Lista negra',
            summary:
              'Consulta aquí todos los anuncios marcados como inmobiliaria encubierta (resaltados con fondo marrón) y gestiona la lista negra de teléfonos.',
            howTo:
              'Puedes añadir teléfonos manualmente o quitarlos para devolverlos a «Particular» y quitar el fondo marrón.',
            bullets: [
              'Cada teléfono muestra cuántos anuncios coinciden en el catálogo.',
              'Los anuncios marcados siguen visibles en marrón en el listado principal.',
            ],
            targetSelector: '[data-tour="hidden-agency-blacklist-panel"]',
            ensureView: 'inmobiliarias-encubiertas',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'cuenta-recorridos',
            tourId: 'cuenta',
            badge: 'Actualizado',
            title: 'Panel Recorridos con Listados, buscador y voz',
            summary:
              'Desde Mi cuenta → Recorridos puedes abrir el nuevo recorrido «Listados» (Lista 1, Lista 2 y Mapa), buscar cualquier explicación, reproducir la locución con PLAY y saltar al paso exacto sobre la pantalla real.',
            howTo: 'Pulsa «Ver sobre la pantalla real» en cualquier paso para ir directamente a esa parte de la aplicación.',
            bullets: [
              'El recorrido de Anuncios se adapta automáticamente si estás en Lista 1 o en Lista 2.',
              'También encontrarás las secciones «FAQ´S inmobiliarias» y «FAQS de aplicacion» actualizadas.',
            ],
            targetSelector: 'main',
            ensureView: 'recorridos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'cuenta-contactar',
            tourId: 'cuenta',
            badge: '',
            title: 'Sección Contactar y soporte',
            summary:
              '¿Tienes una duda con un anuncio, un pago o una factura? Escríbenos desde «Contactar» indicando la referencia RP si aplica.',
            howTo: 'El mensaje queda registrado en tu historial de soporte.',
            bullets: [
              'Respuesta directa del equipo de RastreaPisos.',
              role === 'admin' || isPartner
                ? 'Siguiente: herramientas de tu rol.'
                : '¡Has completado todo el recorrido de RastreaPisos!',
            ],
            targetSelector: 'main',
            ensureView: opts.isAuthenticated ? 'contactar' : 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3800,
          },
        ],
        'Mi cuenta'
      );
    }

    case 'mi-cuenta': {
      const billingLabel = isPartner ? 'Cobros' : 'Facturas';
      const steps: GuidedTourStep[] = [
        {
          id: 'mi-cuenta-menu-iconos',
          tourId: 'mi-cuenta',
          badge: '',
          title: 'Menú Mi cuenta con iconos',
          summary:
            'El menú superior ahora muestra un icono de color en cada opción para que identifiques al instante cada sección y puedas abrir el panel completo.',
          howTo:
            'Pulsa «Abrir Mi cuenta · Todas las secciones» arriba del menú desplegable para entrar al centro de control.',
          bullets: [
            'Cada columna agrupa Mi cuenta, Guías y recursos y Mis listas con sus iconos.',
            'Inicia sesión para acceder a todas tus guías, contratos y listas dentro de Mi cuenta.',
          ],
          targetSelector: opts.isAuthenticated
            ? '[data-tour="header-account-menu"]'
            : '[data-testid="nav-inicio-btn"]',
          ensureView: 'mi-cuenta',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'start',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3800,
        },
        {
          id: 'mi-cuenta-hero',
          tourId: 'mi-cuenta',
          badge: '',
          title: 'Nueva sección Mi cuenta',
          summary:
            'Aquí tienes reunidas todas las secciones de RastreaPisos en una sola pantalla con tarjetas claras, contadores actualizados y acceso directo.',
          howTo: 'En la cabecera ves tu correo, tu rol y el total de secciones disponibles.',
          bullets: [
            'Incluye un botón rápido para volver al buscador cuando quieras.',
            'Puedes lanzar este recorrido o abrir el listado completo desde la esquina superior derecha.',
          ],
          targetSelector: '[data-tour="account-hub-hero"]',
          ensureView: 'mi-cuenta',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'start',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3800,
        },
        {
          id: 'mi-cuenta-gestion',
          tourId: 'mi-cuenta',
          badge: '',
          title: 'Buscar y herramientas',
          summary:
            'Entra en un clic a Buscar anuncios, Mis filtros preferidos, Mis alertas, Chats, Mis trámites inmobiliarios, Mis estadísticas, Visitas / Mi agenda y el juego ¿QUÉ ME DIRÁ?.',
          howTo: 'Cada tarjeta muestra su contador para que sepas cuántas alertas, filtros o visitas tienes activas.',
          bullets: [
            'Las funciones privadas te piden iniciar sesión si estás en modo vista previa.',
            'Todo queda organizado sin tener que buscar en varios menús.',
          ],
          targetSelector: '[data-tour="account-hub-gestion"]',
          ensureView: 'mi-cuenta',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3900,
        },
        {
          id: 'mi-cuenta-bloque-cuenta',
          tourId: 'mi-cuenta',
          badge: '',
          title: `Perfil, ${billingLabel}, Tienda y Ayuda`,
          summary: `Desde este bloque accedes a tu Perfil con copias en Google Drive, tus ${billingLabel}, la Tienda, Contactar, FAQS de aplicacion y los Recorridos guiados.`,
          howTo: 'Pulsa cualquier tarjeta para abrir directamente esa sección.',
          bullets: [
            'Consulta y descarga tus comprobantes cuando lo necesites.',
            'Contacta con soporte sin salir de la plataforma.',
          ],
          targetSelector: '[data-tour="account-hub-cuenta"]',
          ensureView: 'mi-cuenta',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3900,
        },
      ];

      if (!isPartner) {
        steps.push({
          id: 'mi-cuenta-listas',
          tourId: 'mi-cuenta',
          badge: '',
          title: 'Mis listas privadas con contadores',
          summary:
            'Revisa tus pisos y habitaciones agrupados en Favoritos, Contactados, No contesta, Descartados, No disponibles, Me rechaza, Alquilados e Inmobiliarias encubiertas.',
          howTo: 'Cada tarjeta lleva su propio color e icono para distinguir cada estado de un vistazo.',
          bullets: [
            'Desde Alquilados puedes restaurar anuncios ocultos del listado.',
            'Desde Inmobiliarias encubiertas gestionas tu lista negra de teléfonos.',
          ],
          targetSelector: '[data-tour="account-hub-listas"]',
          ensureView: 'mi-cuenta',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 4000,
        });
      }

      steps.push(
        {
          id: 'mi-cuenta-guias',
          tourId: 'mi-cuenta',
          badge: '',
          title: 'Guías y recursos desde un solo sitio',
          summary:
            'Accede al Certificado de Solvencia, Historia de…, FAQ´S inmobiliarias, Blogs inmobiliarios y Guías Premium directamente desde Mi cuenta.',
          howTo: 'Ideal para preparar tus visitas, revisar contratos o comprobar documentación.',
          bullets: [
            'Las guías públicas y blogs están disponibles incluso antes de registrarte.',
            'También aparece Asesoría jurídica (IA) cuando está activada.',
          ],
          targetSelector: '[data-tour="account-hub-guias"]',
          ensureView: 'mi-cuenta',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'center',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3800,
        },
        {
          id: 'mi-cuenta-ayuda',
          tourId: 'mi-cuenta',
          badge: '',
          title: 'Repite este recorrido cuando quieras',
          summary:
            'Pulsa «Ver recorrido Mi cuenta» para repetir esta guía interactiva o «Listado de recorridos» para consultar todas las ayudas paso a paso.',
          howTo: 'Este recorrido también aparece dentro del listado general de Recorridos y guías de ayuda.',
          bullets: [
            'Puedes usarlo con voz, pausa o avance rápido.',
            '¡Ya controlas por completo la nueva sección Mi cuenta!',
          ],
          targetSelector: '[data-tour="account-hub-help"]',
          ensureView: 'mi-cuenta',
          openMobileFilters: false,
          ensureCartOpen: false,
          scrollAlign: 'start',
          preferPlacement: 'bottom-bar',
          autoPlayMs: 3600,
        }
      );

      return renumberBadges(steps, 'Recorrido Mi cuenta');
    }

    case 'verificador':
      return renumberBadges(
        [
          {
            id: 'verificador-acceso',
            tourId: 'verificador',
            badge: '',
            title: 'Panel de Verificador',
            summary:
              'Desde aquí gestionas tu jornada, verificas anuncios pendientes y auditas el contacto real con los propietarios.',
            howTo: 'Pulsa «Verificador» en la barra superior para entrar al panel.',
            bullets: [
              'Registra fecha, hora y estado de respuesta del propietario.',
              'Ideal para trabajar también junto con Mi agenda y Cobros.',
            ],
            targetSelector: '[data-tour="verifier-nav"]',
            ensureView: opts.canAccessVerifier ? 'verificador' : 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            actionLabel: 'Abrir Verificador',
            actionView: 'verificador',
            autoPlayMs: 3900,
          },
          {
            id: 'verificador-pruebas',
            tourId: 'verificador',
            badge: '',
            title: 'Capturas de prueba y observaciones',
            summary:
              'Sube las capturas del anuncio y del WhatsApp, marca si responde y añade observaciones con los botones rápidos.',
            howTo: 'Usa las plantillas rápidas para fecha de visita, estudiante/trabajador y autónomos.',
            bullets: [
              'Todo se guarda en la nube y en copia local automática.',
              'Las observaciones se publican en el anuncio y en el informe.',
            ],
            targetSelector: 'main',
            ensureView: opts.canAccessVerifier ? 'verificador' : 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4100,
          },
        ],
        'Verificador'
      );

    case 'crm':
      return renumberBadges(
        [
          {
            id: 'crm-principal',
            tourId: 'crm',
            badge: '',
            title: role === 'admin' ? 'CRM Admin · Control total' : 'CRM Red Comercial',
            summary:
              role === 'admin'
                ? 'Gestiona la jerarquía Central → Distribuidores → Afiliados → Clientes, los Verificadores, sus altas y la actividad de cada cuenta.'
                : 'Desde tu CRM gestionas tus altas, el seguimiento de tus clientes y las comisiones que te corresponden.',
            howTo:
              role === 'admin'
                ? 'Abre «CRM Admin» desde el menú de Mi cuenta para ver Listado, Árbol y Verificadores.'
                : 'Abre tu CRM desde el menú de Mi cuenta.',
            bullets:
              role === 'admin'
                ? [
                    'Puedes probar la vista de cualquier rol o cliente en tiempo real.',
                    'Los cambios se sincronizan al instante en Firestore.',
                  ]
                : [
                    'Sigue el estado de cada cliente que das de alta.',
                    'Consulta tus liquidaciones en Mi cuenta → Cobros.',
                  ],
            targetSelector: 'main',
            ensureView: opts.canAccessCrm ? 'crm' : 'buscar',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4100,
          },
          ...(role === 'admin'
            ? [
                {
                  id: 'crm-ajustes-creditos',
                  tourId: 'crm' as TourId,
                  badge: '',
                  title: 'Interruptor de Créditos (ocultos / activos)',
                  summary:
                    'Solo tú como Admin puedes mostrar u ocultar todo lo relacionado con créditos (botón, planes con créditos y textos de la ayuda) desde la cabecera del CRM.',
                  howTo: showCredits
                    ? 'Ahora están ACTIVOS. Pulsa el botón en el CRM para ocultarlos de nuevo.'
                    : 'Ahora están OCULTOS para los usuarios. Cuando quieras reactivarlos, pulsa «Créditos: Ocultos» en el CRM.',
                  bullets: [
                    'Al cambiarlo, la Tienda, los anuncios y esta guía se actualizan solos.',
                    '¡Has completado todo el recorrido de Administrador!',
                  ],
                  targetSelector: 'main',
                  ensureView: opts.canAccessCrm ? 'crm' : ('buscar' as AppView),
                  openMobileFilters: false,
                  ensureCartOpen: false,
                  scrollAlign: 'start' as const,
                  preferPlacement: 'bottom-bar' as const,
                  autoPlayMs: 4300,
                },
              ]
            : []),
        ],
        role === 'admin' ? 'CRM Admin' : 'CRM'
      );

    case 'que-me-dira':
      return renumberBadges(
        [
          {
            id: 'qmd-tour-activar',
            tourId: 'que-me-dira',
            badge: '',
            title: 'Activar o desactivar el juego en todos los anuncios',
            summary:
              'Con «¿QUÉ ME DIRÁ?» predices qué te responderá el propietario antes de escribirle o llamarle apostando RAS (la moneda del juego).',
            howTo: 'Usa este interruptor global para activar la ficha rápida dentro de cada anuncio, o desactivarlo cuando prefieras.',
            bullets: [
              'También puedes entrar siempre desde Mi cuenta → Juego ¿QUÉ ME DIRÁ? (RAS).',
              'Al lado del menú ves tu saldo actualizado de RAS disponibles.',
            ],
            targetSelector: '[data-testid="qmd-global-toggle-btn"]',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4100,
          },
          {
            id: 'qmd-tour-saldo',
            tourId: 'que-me-dira',
            badge: '',
            title: 'Saldo RAS disponibles, asignados y balance',
            summary:
              'Los 4 marcadores superiores muestran cuántos RAS tienes listos para apostar, los asignados según tu plan, los que están en juego y el balance neto resuelto.',
            howTo: 'Cada apuesta bloquea temporalmente sus RAS hasta que resuelves la respuesta real del propietario.',
            bullets: [
              'Los aciertos suman según cuota de dificultad (básica x1, media x2, alta x3).',
              'Las respuestas marcadas como «Nula» devuelven la apuesta con balance 0.',
            ],
            targetSelector: '[data-testid="qmd-available-ras"]',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4100,
          },
          {
            id: 'qmd-tour-categorias',
            tourId: 'que-me-dira',
            badge: '',
            title: '11 tipos de inmueble y modo Captación (26 preguntas)',
            summary:
              'Cada tipo de anuncio (Habitación, Vivienda, Venta, Garaje, Local, Oficina, Nave, Trastero, Terreno, Edificio y Captación) tiene su propia batería de preguntas y plantillas.',
            howTo: 'Selecciona una categoría en «Preguntas por tipo» para crear tu plantilla por defecto o guardar varias combinaciones.',
            bullets: [
              'Captación incluye 6 secciones: primer choque, motivación, precio, visita/encargo, objeción estrella y gancho que funciona.',
              'Diferencia claramente «no quiere agencias» de «no quiere exclusividad».',
            ],
            targetSelector: 'main',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4600,
          },
          {
            id: 'qmd-tour-apuesta-rapida',
            tourId: 'que-me-dira',
            badge: 'v2',
            title: 'Apuesta rápida, alerta de contradicción y máx. RAS/riesgo',
            summary:
              'Dentro de cada anuncio puedes marcar tus predicciones ágilmente, detectar al instante parejas contradictorias y ver cuánto puedes ganar o arriesgar antes de contactar.',
            howTo: 'Elige canal (WhatsApp/Llamada 24 h, Portal 48 h), revisa el resumen de «Máx. ganancia / Riesgo máx.» y confirma la apuesta.',
            bullets: [
              'Evita marcar a la vez opciones excluyentes (como SÍ responde y NO responde).',
              'La apuesta estrella «All-In» duplica tanto la ganancia como el riesgo.',
            ],
            targetSelector: 'main',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4500,
          },
          {
            id: 'qmd-tour-resolver',
            tourId: 'que-me-dira',
            badge: 'Paso 5',
            title: 'Resolver la apuesta con la respuesta real del propietario',
            summary:
              'Cuando te responda por WhatsApp, llamada o chat del portal, entra en «Mis apuestas» y marca qué dijo realmente en cada pregunta.',
            howTo: 'Pulsa SÍ, NO o Nula para cada respuesta real. El sistema liquida al instante los RAS ganados o perdidos y actualiza tu racha.',
            bullets: [
              'Si aciertas, multiplicas tu apuesta según la dificultad (x1, x2 o x3).',
              'Si el anuncio se retira sin respuesta, márcala como «Nula» y recuperas el 100%.',
            ],
            targetSelector: 'main',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
          {
            id: 'qmd-tour-duelo-2j',
            tourId: 'que-me-dira',
            badge: '¡Nuevo!',
            title: 'Modo 2 Jugadores: compite con tu compañer@',
            summary:
              'Abre la pestaña «2 Jugadores» para retar a tu pareja, amig@ o compañer@ de piso apostando sobre el mismo anuncio.',
            howTo: 'Pon vuestros nombres, activa «Ocultar rival (modo ciego)» si no queréis espiaros, marcad vuestras predicciones y pulsad «Resolver duelo y ver ganador».',
            bullets: [
              'Incluye marcador acumulado de victorias, empates y balance neto de RAS.',
              'Guarda automáticamente el historial de duelos en tu navegador.',
            ],
            targetSelector: '[data-testid="qmd-tab-duelo"]',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4600,
          },
          {
            id: 'qmd-tour-opciones',
            tourId: 'que-me-dira',
            badge: 'Pro',
            title: 'Opciones Pro, duelo ciego 60 s y racha x1.5',
            summary:
              'En «Opciones y Reglamento» configuras cuotas por dificultad, comodín All-In, regla para contradicciones, cartas de evento sorpresa y modo duelo.',
            howTo: 'Activa el modo duelo para desbloquear el temporizador de «Duelo ciego 60 s» con opción de ocultar/revelar tus elecciones.',
            bullets: [
              '3 partidas positivas seguidas activan un multiplicador x1.5 en la siguiente.',
              'Sube de rango: Novato → Ojeador → Captador Pro → Francotirador.',
            ],
            targetSelector: '[data-testid="qmd-tab-opciones"]',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4500,
          },
          {
            id: 'qmd-tour-historico',
            tourId: 'que-me-dira',
            badge: 'Histórico',
            title: 'Pestaña Histórico (registro de 100 anuncios)',
            summary:
              'Centraliza automáticamente tus partidas resueltas y añade registros manuales hasta 100 anuncios con panel superior de estadísticas en tiempo real.',
            howTo: 'Pulsa «Histórico», despliega «Ver las 100 filas» si quieres verla entera o usa «Añadir partida».',
            bullets: [
              'Desplegables de Modalidad, Canal, Evento Sorpresa y Resultado Comercial.',
              'Color verde/rojo automático en RAS Netos y nota «Qué me despistó».',
            ],
            targetSelector: '[data-testid="qmd-tab-historico"]',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4500,
          },
          {
            id: 'qmd-tour-estadisticas',
            tourId: 'que-me-dira',
            badge: 'Humor',
            title: 'Estadísticas, humor inmobiliario y reto semanal',
            summary:
              'Cruza tu puntería con el resultado real de cada contacto e incluye una tarjeta de chistes inmobiliarios que cambian según tu racha.',
            howTo: 'Pulsa «Estadísticas y Descargas» para leer zonas fuertes, mejor canal y cambiar el chiste con «Otro chiste» o saltar al duelo.',
            bullets: [
              'Mide tu promedio de RAS por anuncio y el ROI real de tu tiempo.',
              'Incluye el seguimiento de los últimos 7 días y objetivo del equipo.',
            ],
            targetSelector: '[data-testid="qmd-tab-estadisticas"]',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
          {
            id: 'qmd-tour-descargas',
            tourId: 'que-me-dira',
            badge: 'Exportar',
            title: 'Plantilla v2 descargable en Excel (.xlsx) y PDF',
            summary:
              'Llévate las fichas completas (Tabla A Alquiler, Tabla B Venta, Tabla C Captación, Histórico 100 y Reglamento) con fórmulas y formato condicional.',
            howTo: 'Desde «Estadísticas y Descargas» o «Histórico» descarga el archivo Excel o genera la versión imprimible en PDF.',
            bullets: [
              'Alertas de contradicción y desplegables rápidos (SÍ/NO/1/X) integrados en Excel.',
              'Perfecto para imprimir o compartir en sesiones de equipo.',
            ],
            targetSelector: 'main',
            ensureView: 'que-me-dira',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
        ],
        '¿Qué me dirá?'
      );

    case 'guias-recursos':
      return renumberBadges(
        [
          {
            id: 'recursos-certificado',
            tourId: 'guias-recursos',
            badge: '',
            title: 'Certificado de Inquilino Solvente (A+ a G)',
            summary:
              'Genera un perfil de solvencia claro para presentarte con ventaja ante propietarios que piden garantías antes de dar visita.',
            howTo: 'Ábrelo desde el menú superior «Guías y más» o desde Mi cuenta → Guías y recursos.',
            bullets: [
              'Evalúa ingresos, estabilidad y documentación en una escala visual A+ a G.',
              'Útil tanto en alquiler de pisos como en habitaciones.',
            ],
            targetSelector: 'main',
            ensureView: 'certificado',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'recursos-historia',
            tourId: 'guias-recursos',
            badge: '',
            title: 'Historia de… (contexto de barrio y ciudad)',
            summary:
              'Consulta información útil sobre la provincia, localidad, distrito o barrio antes de visitar o negociar un alquiler o compra.',
            howTo: 'También puedes abrirlo directamente desde el botón «¿Cómo es la zona?» de cada anuncio.',
            bullets: [
              'Ayuda a detectar si el precio está ajustado al entorno.',
              'Ideal para comparar barrios desconocidos antes de agendar visita.',
            ],
            targetSelector: 'main',
            ensureView: 'historia',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3900,
          },
          {
            id: 'recursos-faq-legal',
            tourId: 'guias-recursos',
            badge: '',
            title: 'FAQ´S inmobiliarias (44) y Blogs (17)',
            summary:
              'Resuelve dudas frecuentes de contratos, fianzas, empadronamiento, arras y compraventa en España sin salir de la plataforma.',
            howTo: 'Cambia entre la pestaña de preguntas legales y los 17 bloques/referencias de blogs.',
            bullets: [
              'Pensado para evitar errores habituales al firmar o entregar señales.',
              'Acceso rápido con buscador por tema.',
            ],
            targetSelector: 'main',
            ensureView: 'faq',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'recursos-guias-premium',
            tourId: 'guias-recursos',
            badge: '',
            title: 'Guías Premium por tipo de inmueble (55)',
            summary:
              'Manuales prácticos organizados por operación e inmueble (habitación, piso, garaje, local, compraventa…) con pasos accionables.',
            howTo: 'Entra desde «Guías y más → Guías Premium» para explorar las guías incluidas en tu plan.',
            bullets: [
              'Checklists anti-estafa, documentación, negociación y mensajes recomendados.',
              'Complementan las ayudas contextuales dentro de cada anuncio.',
            ],
            targetSelector: 'main',
            ensureView: 'guias',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4100,
          },
          {
            id: 'recursos-faqs-app',
            tourId: 'guias-recursos',
            badge: '',
            title: 'FAQS de aplicación (33)',
            summary:
              'Si tienes cualquier duda sobre filtros, alertas, pagos únicos, facturas o funciones de la web, aquí tienes todas las respuestas rápidas.',
            howTo: 'Siempre disponible en Mi cuenta → FAQS de aplicacion, junto al directorio de recorridos.',
            bullets: [
              'También puedes volver a «Recorridos y guías de ayuda» cuando quieras repasar una pantalla.',
            ],
            targetSelector: 'main',
            ensureView: 'faq-app',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3900,
          },
        ],
        'Guías y recursos'
      );
    case 'ficha-anuncio':
      return renumberBadges(
        [
          {
            id: 'ficha-galeria',
            tourId: 'ficha-anuncio',
            badge: '',
            title: 'Galería y navegación de la ficha',
            summary:
              'Recorre la ficha completa del inmueble, navega entre anuncios con Anterior/Siguiente, guarda en favoritos o comparte el resumen en 1 clic.',
            howTo: 'Pulsa Mapa para ver la ubicación exacta o «Añadir nota» para guardar tus apuntes privados.',
            bullets: [
              'Muestra antigüedad real de publicación y referencia RastreaPisos.',
              'Acceso rápido a fotos, mapa y guardado en favoritos.',
            ],
            targetSelector: '[data-tour="ficha-gallery"]',
            ensureView: 'ficha-anuncio',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 3800,
          },
          {
            id: 'ficha-servicios-insights',
            tourId: 'ficha-anuncio',
            badge: '',
            title: 'Servicios y RastreaPisos Insights',
            summary:
              'Compara el €/m² frente a la mediana real de la zona, revisa el alquiler/rentabilidad estimada en ventas y accede a trámites, certificado o alertas.',
            howTo: 'Todos los datos de comparación proceden en tiempo real del catálogo cargado.',
            bullets: [
              'Servicios rápidos: Hipoteca, Trámites, Certificado, Citas, Alertas y Soporte.',
              'RastreaPisos Insights muestra si está por debajo o por encima de la zona.',
            ],
            targetSelector: '[data-tour="ficha-insights"]',
            ensureView: 'ficha-anuncio',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'left',
            autoPlayMs: 4200,
          },
          {
            id: 'ficha-contacto-hipoteca',
            tourId: 'ficha-anuncio',
            badge: '',
            title: 'Chat, contraoferta, hipoteca y similares',
            summary:
              'Contacta por WhatsApp o Telegram, agenda una visita presencial, simula la hipoteca, lee o publica reseñas y explora propiedades similares.',
            howTo: 'Usa «Hacer una contraoferta» para preparar un mensaje listo en el cuadro de chat.',
            bullets: [
              'Simulador de hipotecas integrado con Fijo/Variable y gastos estimados.',
              'Propiedades similares ordenadas automáticamente por zona, tipo y precio.',
            ],
            targetSelector: '[data-tour="ficha-contact"]',
            ensureView: 'ficha-anuncio',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'left',
            autoPlayMs: 4200,
          },
        ],
        'Ficha de anuncio'
      );
    case 'hipoteca':
      return renumberBadges(
        [
          {
            id: 'hipoteca-modos',
            tourId: 'hipoteca',
            badge: '',
            title: 'Las 4 pestañas de la calculadora',
            summary:
              'Arriba a la derecha del simulador tienes cuatro modos para responder cualquier duda antes de comprar.',
            howTo:
              'Pulsa «Calcular cuota» para ver el pago mensual, «¿Qué precio puedo pagar?» para calcular tu máximo según ahorros e ingresos, «Comparar escenarios» para ver fijo/variable/mixto lado a lado o «Pedir estudio» para enviar tus datos.',
            bullets: [
              'La pestaña activa se ilumina en verde.',
              'Puedes cambiar de modo sin perder tus cifras principales.',
            ],
            targetSelector: '[data-tour="mortgage-modes"]',
            ensureView: 'hipoteca',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'hipoteca-controles',
            tourId: 'hipoteca',
            badge: '',
            title: 'Precio, ahorro aportado, plazo, interés y estado',
            summary:
              'En el panel izquierdo introduces los datos de tu compra y mueves los deslizadores para ver cómo cambia todo al instante.',
            howTo:
              'Escribe el «Precio del inmueble» o mueve su barra verde, ajusta el «Ahorro aportado (%)», el «Plazo en años», elige «Fijo» o «Variable» con el tipo de interés y marca «Segunda mano» u «Obra nueva».',
            bullets: [
              'El aviso azul recuerda la regla habitual: 20% de entrada más impuestos y gastos.',
              'Obra nueva y segunda mano aplican porcentajes de impuestos distintos.',
            ],
            targetSelector: '[data-tour="mortgage-controls"]',
            ensureView: 'hipoteca',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'right',
            autoPlayMs: 4500,
          },
          {
            id: 'hipoteca-simulador',
            tourId: 'hipoteca',
            badge: '',
            title: 'Resultados en tiempo real y desglose visual',
            summary:
              'A la derecha ves en grande «Tu cuota mensual», el importe total de la hipoteca, el porcentaje financiado y la suma de entrada más gastos estimados.',
            howTo:
              'Debajo tienes la barra de colores que separa Pago inicial, Hipoteca e Intereses totales para entender de un vistazo el coste real de la compra.',
            bullets: [
              'Pulsa «Volver a Mi cuenta» o «Ir al buscador» en la cabecera azul cuando termines.',
              'Puedes abrir esta misma guía en cualquier momento desde «Ver recorrido de Calculadora hipotecaria».',
            ],
            targetSelector: '[data-tour="mortgage-simulator"]',
            ensureView: 'hipoteca',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4500,
          },
        ],
        'Hipoteca'
      );
    case 'mis-anuncios':
      return renumberBadges(
        [
          {
            id: 'mis-anuncios-panel',
            tourId: 'mis-anuncios',
            badge: '',
            title: 'Organización por estado: Publicados, No publicados y Borradores',
            summary:
              'Arriba tienes tus pestañas de estado y el buscador para localizar cualquier propiedad por zona o referencia.',
            howTo:
              'Cambia de pestaña para revisar los anuncios activos, pausar los que no estén disponibles o retomar borradores sin terminar.',
            bullets: [
              'Como propietario verás el total publicado por ti; en modo Admin se muestra además el desglose global del catálogo.',
            ],
            targetSelector: 'main',
            ensureView: 'mis-propiedades',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'mis-anuncios-alta',
            tourId: 'mis-anuncios',
            badge: '',
            title: 'Publicar inmueble nuevo o con captura completa',
            summary:
              'Puedes añadir viviendas manualmente o pegar una captura del anuncio publicado en otra web.',
            howTo:
              'Usa la celda «Pega aquí la imagen ¡completa del anuncio!» (Ctrl+V o arrastra) y pulsa «Extraer datos y fotos» para autorrellenar la ficha y separar las imágenes.',
            bullets: [
              'Guarda borradores locales antes de publicar definitivamente.',
              'Incluye accesos directos a Trámites, Certificado, Calendario de citas y Soporte.',
            ],
            targetSelector: 'main',
            ensureView: 'mis-propiedades',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
        ],
        'Mis anuncios'
      );
    case 'chats':
      return renumberBadges(
        [
          {
            id: 'chats-panel',
            tourId: 'chats',
            badge: '',
            title: 'Pestañas y buscador de conversaciones',
            summary:
              'Todas tus conversaciones de WhatsApp y Telegram aparecen agrupadas por teléfono y anuncio.',
            howTo:
              'Usa las pestañas superiores y el buscador para filtrar por canal, barrio, nombre o teléfono y retomar cualquier chat en un clic.',
            bullets: [
              'Cada conversación incluye enlace directo para abrir la ficha del anuncio.',
            ],
            targetSelector: 'main',
            ensureView: 'chats',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'chats-plantillas',
            tourId: 'chats',
            badge: '',
            title: 'Plantillas rápidas y reenvío por WhatsApp / Telegram',
            summary:
              'No hace falta escribir el mismo mensaje una y otra vez cada vez que llamas o escribes a un anunciante.',
            howTo:
              'Selecciona una plantilla de primer contacto o seguimiento y pulsa el botón de WhatsApp o Telegram para continuar la conversación con el texto listo.',
            bullets: [
              'Todo queda ordenado cronológicamente para hacer seguimiento sin perder contactos.',
            ],
            targetSelector: 'main',
            ensureView: 'chats',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
        ],
        'Chats'
      );
    case 'tramites':
      return renumberBadges(
        [
          {
            id: 'tramites-panel',
            tourId: 'tramites',
            badge: '',
            title: 'Checklists paso a paso de alquiler o compra',
            summary:
              'Lleva un control ordenado de cada documento y paso desde la reserva hasta la firma del contrato o notaría.',
            howTo:
              'Elige la plantilla de alquiler o compraventa y ve marcando cada casilla conforme completes los trámites.',
            bullets: [
              'Evita olvidar fianzas, certificados, suministros o documentación obligatoria.',
            ],
            targetSelector: 'main',
            ensureView: 'tramites',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'tramites-gastos',
            tourId: 'tramites',
            badge: '',
            title: 'Cálculo orientativo de gastos asociados',
            summary:
              'Calcula cuánto necesitarás en total para entrada, fianza, ITP o IVA y gastos habituales de firma.',
            howTo:
              'Combínalo con los botones hacia la Calculadora hipotecaria y Mis estadísticas para tener todos los números claros.',
            bullets: [
              'Ideal para comparar cuánto dinero real debes reservar antes de firmar.',
            ],
            targetSelector: 'main',
            ensureView: 'tramites',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
        ],
        'Trámites'
      );
    case 'estadisticas':
      return renumberBadges(
        [
          {
            id: 'estadisticas-panel',
            tourId: 'estadisticas',
            badge: '',
            title: 'Indicadores reales según tu rol',
            summary:
              'Todos los números de esta pantalla se calculan en vivo según seas cliente, propietario, inmobiliaria, captador, verificador, afiliado, distribuidor o admin.',
            howTo:
              'Revisa las tarjetas superiores y el embudo para ver tu actividad de contactos, citas, anuncios y trámites.',
            bullets: [
              'No muestra datos de ejemplo: solo refleja la actividad real de tu cuenta.',
            ],
            targetSelector: 'main',
            ensureView: 'estadisticas',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'estadisticas-navegacion',
            tourId: 'estadisticas',
            badge: '',
            title: 'Pulsa cualquier indicador para actuar',
            summary:
              'Las métricas están enlazadas con su pantalla de trabajo para que puedas reaccionar al instante.',
            howTo:
              'Haz clic en cualquier indicador o barra para abrir directamente chats, agenda, anuncios o trámites.',
            bullets: [
              'Incluye canales de mensajería, citas agendadas y progreso de trámites.',
            ],
            targetSelector: 'main',
            ensureView: 'estadisticas',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
        ],
        'Estadísticas'
      );
    case 'tickets':
      return renumberBadges(
        [
          {
            id: 'tickets-panel',
            tourId: 'tickets',
            badge: '',
            title: 'Crear un nuevo ticket de soporte',
            summary:
              'Usa este panel para comunicar incidencias técnicas, dudas sobre pagos o consultas relacionadas con un anuncio.',
            howTo:
              'Completa el asunto, prioridad y descripción de tu consulta y pulsa enviar para registrarla en tu cuenta.',
            bullets: [
              'También puedes escribir directamente a info@rastreapisos.com si lo prefieres.',
            ],
            targetSelector: 'main',
            ensureView: 'tickets',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
          {
            id: 'tickets-seguimiento',
            tourId: 'tickets',
            badge: '',
            title: 'Filtrar y revisar el estado de tus tickets',
            summary:
              'Todos tus tickets quedan listados con su estado y prioridad para que sepas si están abiertos, en revisión o resueltos.',
            howTo:
              'Usa los filtros superiores para localizar cualquier ticket antiguo y revisar las respuestas del equipo.',
            bullets: [
              'Sincronizado junto con el resto de tus mensajes de contacto.',
            ],
            targetSelector: 'main',
            ensureView: 'tickets',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4000,
          },
        ],
        'Soporte'
      );

    case 'documentos':
      return renumberBadges(
        [
          {
            id: 'docs-tour-inicio',
            tourId: 'documentos',
            badge: 'Paso 1',
            title: 'Entra en Contratos dentro de Mi cuenta',
            summary:
              'Desde «Mi cuenta → Contratos» tienes el generador legal actualizado a 2026/27, checklists por operación, tus expedientes con visor y el glosario completo.',
            howTo: 'Usa las pestañas superiores para moverte entre Generador, Expedientes, Listas de documentos y Glosario.',
            bullets: [
              'Todos los documentos se generan al instante sin salir de la web.',
              'Funciona tanto para particulares como para agencias y propietarios.',
            ],
            targetSelector: '[data-testid="contratos-view"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'docs-tour-plantillas',
            tourId: 'documentos',
            badge: 'Paso 2',
            title: 'Elige entre 12 plantillas legales 2026/27',
            summary:
              'Incluye contrato de alquiler de vivienda habitual (LAU + Ley 12/2023 + IRAV), habitación, temporada, notas de encargo de venta/alquiler, hoja de visita, reconocimiento de honorarios, devolución de llaves y solicitudes de documentos.',
            howTo: 'Haz clic en la plantilla que necesites en el catálogo lateral para cargar su formulario específico.',
            bullets: [
              'Cada modelo incorpora cláusulas actualizadas de fianza, gastos e IRAV.',
              'Puedes cambiar de plantilla en cualquier momento sin perder tus expedientes.',
            ],
            targetSelector: '[data-testid="contratos-tab-generador"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4500,
          },
          {
            id: 'docs-tour-formulario',
            tourId: 'documentos',
            badge: 'Paso 3',
            title: 'Rellena el formulario guiado campo a campo',
            summary:
              'Introduce datos de propietario, inquilino o comprador, dirección, referencia catastral, renta, fianza, duración y cláusulas opcionales.',
            howTo: 'Completa los campos del panel izquierdo o usa los datos de ejemplo para probar cómo queda el contrato antes de personalizarlo.',
            bullets: [
              'En la hoja de devolución de llaves calcula automáticamente la fianza neta a devolver.',
              'Sin tecnicismos complicados: cada campo explica qué dato poner.',
            ],
            targetSelector: '[data-testid="contracts-generator-tab"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
          {
            id: 'docs-tour-vista-a4',
            tourId: 'documentos',
            badge: 'Paso 4',
            title: 'Vista previa A4 en vivo mientras escribes',
            summary:
              'A medida que rellenas el formulario, el documento legal completo se actualiza al segundo en formato folio A4 listo para firmar.',
            howTo: 'Revisa los datos, bloques de firmas y cláusulas finales directamente en el folio derecho.',
            bullets: [
              'Diseño limpio y profesional para imprimir o enviar por correo.',
              'Botón directo para imprimir o guardar como PDF.',
            ],
            targetSelector: '[data-testid="contract-a4-preview"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'docs-tour-guardar-exp',
            tourId: 'documentos',
            badge: 'Paso 5',
            title: 'Guarda el documento directo en tu expediente',
            summary:
              'Una vez listo el contrato o la hoja de visita, archívalo con un clic dentro del expediente del inmueble o cliente.',
            howTo: 'Pulsa «Guardar en expediente» para que quede catalogado junto a escrituras, notas simples o nóminas.',
            bullets: [
              'También puedes descargar o imprimir una copia en PDF al momento.',
            ],
            targetSelector: '[data-testid="contract-save-expediente-btn"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'docs-tour-checklists',
            tourId: 'documentos',
            badge: 'Paso 6',
            title: 'Listas de documentos (Checklists por operación)',
            summary:
              'Comprueba qué papeles pedir o preparar para venta, compra, alquiler de vivienda, habitación o solicitud de hipoteca.',
            howTo: 'Abre la pestaña «Checklists», marca cada documento conseguido y visualiza el porcentaje de avance al instante.',
            bullets: [
              'Evita olvidar nota simple, certificado energético, cédula o últimas nóminas.',
            ],
            targetSelector: '[data-testid="contratos-tab-checklists"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'docs-tour-glosario',
            tourId: 'documentos',
            badge: 'Paso 7',
            title: 'Glosario inmobiliario completo con buscador',
            summary:
              'Consulta qué es una nota simple, arras penitenciales, ITP, plusvalía, cédula, IBI, IRAV, contrato de mandato o escritura pública.',
            howTo: 'Pulsa «Glosario» y escribe cualquier término para leer su definición clara y qué documentación suele exigir.',
            bullets: [
              'Ideal para aprender rápido o explicárselo a un propietario o inquilino.',
            ],
            targetSelector: '[data-testid="contratos-tab-glosario"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4100,
          },
        ],
        'Documentos y Contratos'
      );

    case 'expedientes':
      return renumberBadges(
        [
          {
            id: 'exp-tour-pestana',
            tourId: 'expedientes',
            badge: 'Paso 1',
            title: 'Abre la sección Expedientes dentro de Mi cuenta',
            summary:
              'En «Mi cuenta → Contratos → Expedientes» guardas toda la documentación inmobiliaria ordenada por inmueble, operación o cliente.',
            howTo: 'Haz clic en la pestaña «Expedientes» para abrir tu bóveda documental privada.',
            bullets: [
              'Almacenamiento local privado en tu navegador (IndexedDB): rápido y sin subir tus archivos públicos.',
            ],
            targetSelector: '[data-testid="contratos-tab-expedientes"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'exp-tour-crear',
            tourId: 'expedientes',
            badge: 'Paso 2',
            title: 'Crea y nombra un nuevo expediente',
            summary:
              'Organiza cada operación con su propio nombre (por ejemplo: «Piso Calle Colón 14 · Venta» o «Alquiler Ruzafa 2027»).',
            howTo: 'Pulsa «Nuevo expediente», escribe el título, elige el tipo de operación y añade una nota opcional si quieres.',
            bullets: [
              'Puedes crear tantos expedientes como operaciones estés gestionando.',
            ],
            targetSelector: '[data-testid="new-expediente-btn"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'exp-tour-subir',
            tourId: 'expedientes',
            badge: 'Paso 3',
            title: 'Adjunta escrituras, notas simples, recibos y nóminas',
            summary:
              'Sube PDFs, imágenes o documentos de texto directamente desde tu ordenador o móvil al expediente seleccionado.',
            howTo: 'Selecciona un expediente y arrastra tus archivos o pulsa el botón de adjuntar documentos.',
            bullets: [
              'El sistema detecta automáticamente la categoría por el nombre del archivo (Escritura, Nota Simple, IBI, Nómina, Contrato, DNI, etc.).',
            ],
            targetSelector: '[data-testid="expediente-file-input"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4500,
          },
          {
            id: 'exp-tour-buscar',
            tourId: 'expedientes',
            badge: 'Paso 4',
            title: 'Catalogación automática y buscador instantáneo',
            summary:
              'Encuentra cualquier recibo, nómina o escritura al instante escribiendo el nombre, tipo o categoría en el buscador.',
            howTo: 'Usa el cuadro de búsqueda superior y los filtros de categoría para ir directo al documento que necesitas.',
            bullets: [
              'Perfecto cuando gestionas varios expedientes con decenas de papeles.',
            ],
            targetSelector: '[data-testid="vault-search-input"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'center',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4200,
          },
          {
            id: 'exp-tour-visor',
            tourId: 'expedientes',
            badge: 'Paso 5',
            title: 'Abre documentos con el visor sencillo integrado',
            summary:
              'Visualiza PDFs, fotos, contratos generados y archivos de texto directamente dentro de RastreaPisos sin necesidad de descargarlos cada vez.',
            howTo: 'Haz clic sobre cualquier documento de la lista para abrir el visor integrado, ampliarlo, descargarlo o eliminarlo.',
            bullets: [
              'Compatible con los contratos creados desde el Generador y archivos externos subidos por ti.',
            ],
            targetSelector: '[data-testid="contracts-expedientes-tab"]',
            ensureView: 'contratos',
            openMobileFilters: false,
            ensureCartOpen: false,
            scrollAlign: 'start',
            preferPlacement: 'bottom-bar',
            autoPlayMs: 4400,
          },
        ],
        'Expedientes'
      );
  }
}

export function getFullTourSteps(opts: TourOptions): GuidedTourStep[] {
  const role = effectiveRoleFromOpts(opts);
  const ordered = getFullTourOrderForRole(role);
  return ordered.flatMap((id) => getGuidedTourStepsForId(id, opts));
}

/** Backward-compatible helper used by existing tests and callers. */
export function getGuidedTourSteps(opts: TourOptions): GuidedTourStep[] {
  return getFullTourSteps(opts);
}
