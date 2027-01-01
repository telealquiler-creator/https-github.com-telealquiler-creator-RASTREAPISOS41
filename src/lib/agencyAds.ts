import type { AgencyMicrositeConfig } from './agencyMicrosite';

export const AGENCY_ADS_SETTINGS_STORAGE_KEY = 'rastreapisos_agency_ads_settings_v1';

export interface AgencyAdsSettings {
  enabled: boolean;
  /** Insert an agency ad banner after every N listings. Clamped between 1 and 50. */
  everyNListings: number;
  /** When enabled, rotates distinct copy, icons, CTAs and light/dark styles to avoid banner blindness. */
  avoidInvisibilityEffect: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export const DEFAULT_AGENCY_ADS_SETTINGS: AgencyAdsSettings = {
  enabled: true,
  everyNListings: 5,
  avoidInvisibilityEffect: true,
};

export type AgencyAdTheme = 'dark' | 'light';
export type AgencyAdIconKey =
  | 'award'
  | 'star'
  | 'sparkles'
  | 'shield'
  | 'trending'
  | 'key'
  | 'landmark'
  | 'compass';

export interface AgencyAdCreativeVariant {
  id: string;
  badge: string;
  headlineTemplate: string;
  sublineTemplate: string;
  ctaTemplate: string;
  theme: AgencyAdTheme;
  surfaceBg: string;
  borderColor: string;
  accentColor: string;
  accentTextColor: string;
  eyebrowColor: string;
  icon: AgencyAdIconKey;
}

/**
 * 8 genuinely different ad creatives (alternating dark/light surfaces, distinct
 * angles, badges, headlines, and CTAs) so that even when only one agency exists
 * (INVERSIMEDIA), consecutive banners never feel repetitive or "invisible".
 */
export const AGENCY_AD_VARIANTS: ReadonlyArray<AgencyAdCreativeVariant> = [
  {
    id: 'mejor-agencia',
    badge: 'Destacada',
    headlineTemplate: 'Descubre la mejor agencia de {city}',
    sublineTemplate:
      '{name}: estrategia local, filtrado real de interesados y acompañamiento hasta notaría.',
    ctaTemplate: 'Conocer {name}',
    theme: 'dark',
    surfaceBg: '#0f1215',
    borderColor: 'rgba(212, 173, 81, 0.5)',
    accentColor: '#d4ad51',
    accentTextColor: '#0f1215',
    eyebrowColor: '#e6c873',
    icon: 'award',
  },
  {
    id: 'mejor-valorada',
    badge: 'Valoración destacada',
    headlineTemplate: 'Descubre la inmobiliaria mejor valorada en {city}',
    sublineTemplate:
      'Trato cercano, transparencia total en cada paso y opiniones reales de clientes con {name}.',
    ctaTemplate: 'Ver opiniones y servicios',
    theme: 'light',
    surfaceBg: '#fffdf7',
    borderColor: 'rgba(212, 173, 81, 0.65)',
    accentColor: '#0f2342',
    accentTextColor: '#ffffff',
    eyebrowColor: '#9a7116',
    icon: 'star',
  },
  {
    id: 'equipo-experto',
    badge: 'Asesoramiento experto',
    headlineTemplate: '¿Vendes o alquilas sin perder tiempo? Confía en {name}',
    sublineTemplate:
      'Nos encargamos de la valoración, fotografía, visitas filtradas y redacción de contratos.',
    ctaTemplate: 'Hablar con un experto',
    theme: 'dark',
    surfaceBg: '#06143d',
    borderColor: 'rgba(52, 211, 153, 0.45)',
    accentColor: '#34d399',
    accentTextColor: '#06281d',
    eyebrowColor: '#6ee7b7',
    icon: 'sparkles',
  },
  {
    id: 'compradores-solventes',
    badge: 'Selección rigurosa',
    headlineTemplate: 'Filtra inquilinos y compradores solventes desde el día uno',
    sublineTemplate:
      'Menos llamadas inútiles y más operaciones seguras con el equipo local de {name}.',
    ctaTemplate: 'Cómo trabajamos',
    theme: 'light',
    surfaceBg: '#f0f9ff',
    borderColor: '#7dd3fc',
    accentColor: '#0073b7',
    accentTextColor: '#ffffff',
    eyebrowColor: '#0369a1',
    icon: 'shield',
  },
  {
    id: 'precio-real',
    badge: 'Valoración local',
    headlineTemplate: '¿Sabes cuánto vale realmente tu vivienda en {city}?',
    sublineTemplate:
      'Pide una valoración precisa basada en cierres reales del barrio con los especialistas de {name}.',
    ctaTemplate: 'Pedir orientación',
    theme: 'dark',
    surfaceBg: '#1d1916',
    borderColor: 'rgba(245, 158, 11, 0.5)',
    accentColor: '#f59e0b',
    accentTextColor: '#1d1916',
    eyebrowColor: '#fbbf24',
    icon: 'trending',
  },
  {
    id: 'llave-en-mano',
    badge: 'Gestión integral',
    headlineTemplate: 'Tu operación en buenas manos: fotos, visitas y notaría',
    sublineTemplate:
      'Delega toda la gestión inmobiliaria en {name} con un único interlocutor en {city}.',
    ctaTemplate: 'Explorar microsite',
    theme: 'light',
    surfaceBg: '#ffffff',
    borderColor: '#cbd5e1',
    accentColor: '#ff4d36',
    accentTextColor: '#ffffff',
    eyebrowColor: '#b91c1c',
    icon: 'key',
  },
  {
    id: 'herencias-cambios',
    badge: 'Herencias y cambios',
    headlineTemplate: '¿Has heredado un piso o necesitas vender para comprar?',
    sublineTemplate:
      'En {name} coordinamos trámites, valoración y calendario para que no te preocupes por nada.',
    ctaTemplate: 'Consultar sin compromiso',
    theme: 'dark',
    surfaceBg: '#23131b',
    borderColor: 'rgba(212, 173, 81, 0.45)',
    accentColor: '#d4ad51',
    accentTextColor: '#1b0f15',
    eyebrowColor: '#f0d589',
    icon: 'landmark',
  },
  {
    id: 'cercania-local',
    badge: 'Inmobiliaria local',
    headlineTemplate: 'Conoce la agencia de referencia que domina tu barrio',
    sublineTemplate:
      'Cartera seleccionada, respuesta rápida por WhatsApp y oficina en {city} con {name}.',
    ctaTemplate: 'Visitar {name}',
    theme: 'light',
    surfaceBg: '#ecfdf5',
    borderColor: '#6ee7b7',
    accentColor: '#065f46',
    accentTextColor: '#ffffff',
    eyebrowColor: '#047857',
    icon: 'compass',
  },
];

export function normalizeEveryNListings(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return DEFAULT_AGENCY_ADS_SETTINGS.everyNListings;
  const rounded = Math.round(num);
  return Math.max(1, Math.min(50, rounded));
}

export function normalizeAgencyAdsSettings(
  raw: unknown
): AgencyAdsSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_AGENCY_ADS_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    enabled:
      typeof obj.enabled === 'boolean'
        ? obj.enabled
        : DEFAULT_AGENCY_ADS_SETTINGS.enabled,
    everyNListings: normalizeEveryNListings(obj.everyNListings),
    avoidInvisibilityEffect:
      typeof obj.avoidInvisibilityEffect === 'boolean'
        ? obj.avoidInvisibilityEffect
        : DEFAULT_AGENCY_ADS_SETTINGS.avoidInvisibilityEffect,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : undefined,
    updatedBy: typeof obj.updatedBy === 'string' ? obj.updatedBy : undefined,
  };
}

export function loadAgencyAdsSettingsLocal(): AgencyAdsSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_AGENCY_ADS_SETTINGS };
    }
    const raw = window.localStorage.getItem(AGENCY_ADS_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AGENCY_ADS_SETTINGS };
    return normalizeAgencyAdsSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_AGENCY_ADS_SETTINGS };
  }
}

export function saveAgencyAdsSettingsLocal(
  next: AgencyAdsSettings
): AgencyAdsSettings {
  const normalized = normalizeAgencyAdsSettings(next);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(
        AGENCY_ADS_SETTINGS_STORAGE_KEY,
        JSON.stringify(normalized)
      );
    }
  } catch {
    // ignore storage quota errors
  }
  return normalized;
}

/**
 * Returns the 0-based ad slot index to render right after listing at `listingIndex`,
 * or null if no ad should appear at this position.
 */
export function getAgencyAdSlotAfterListing(
  listingIndex: number,
  renderedCount: number,
  settings: AgencyAdsSettings
): number | null {
  if (!settings.enabled) return null;
  const interval = normalizeEveryNListings(settings.everyNListings);
  if (renderedCount < interval) return null;
  // Avoid placing an ad directly after the very last visible item
  if (listingIndex < 0 || listingIndex >= renderedCount - 1) return null;
  const oneBased = listingIndex + 1;
  if (oneBased % interval !== 0) return null;
  return Math.floor(oneBased / interval) - 1;
}

export interface ResolvedAgencyAdSlot {
  slotNumber: number;
  agency: AgencyMicrositeConfig;
  variant: AgencyAdCreativeVariant;
}

export function formatAgencyAdText(
  template: string,
  agency: Pick<AgencyMicrositeConfig, 'name' | 'city'>
): string {
  const city = (agency.city || 'Valencia').trim();
  const name = (agency.name || 'Agencia recomendada').trim();
  return template.replace(/\{city\}/g, city).replace(/\{name\}/g, name);
}

/**
 * Resolves which agency and creative variant belong to `slotNumber`.
 * If only one agency exists (e.g. INVERSIMEDIA), rotates through all 8
 * distinct creatives when `avoidInvisibilityEffect` is enabled.
 */
export function resolveAgencyAdSlot(
  slotNumber: number,
  agencies: ReadonlyArray<AgencyMicrositeConfig>,
  settings: AgencyAdsSettings,
  offset = 0
): ResolvedAgencyAdSlot | null {
  if (!settings.enabled || agencies.length === 0) return null;
  const safeSlot = Math.max(0, Math.floor(slotNumber) + Math.floor(offset));
  const agency = agencies[safeSlot % agencies.length];
  const variant = settings.avoidInvisibilityEffect
    ? AGENCY_AD_VARIANTS[safeSlot % AGENCY_AD_VARIANTS.length]
    : AGENCY_AD_VARIANTS[0];
  return {
    slotNumber: safeSlot,
    agency,
    variant,
  };
}
