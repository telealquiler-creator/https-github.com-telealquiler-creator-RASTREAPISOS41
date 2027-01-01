import type { FilterState, PropertyListing } from '../types';
import {
  getListingAreaRangeLabel,
  getListingBathroomsLabel,
  getListingElevatorLabel,
  getListingFeatureLabels,
  getListingOperationLabel,
  getListingRoomsLabel,
  getListingSubTypeLabel,
  matchesLocationSelection,
  matchesPropertyTypeFilter,
} from './listingFilters';
import { buildSavedFilterSummary } from './savedFilters';

export interface AlertSettings {
  enabled: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

export const DEFAULT_ALERT_SETTINGS: AlertSettings = {
  enabled: true,
  updatedAt: null,
  updatedBy: null,
};

export interface PropertyAlert {
  id: string;
  name: string;
  email: string;
  active: boolean;
  filters: FilterState;
  selectedOperations: string[];
  selectedPropertyTypes: string[];
  createdAt: string;
  updatedAt: string;
  lastCheckedAt?: string | null;
  lastMatchCount?: number;
}

const ALERT_SETTINGS_KEY = 'rastreapisos_alert_settings_v1';
const USER_ALERTS_KEY_PREFIX = 'rastreapisos_user_alerts_v1:';
const PREMIUM_ONBOARDING_KEY_PREFIX = 'rastreapisos_premium_filters_onboarding_v1:';

export function sanitizeAlertSettings(raw: unknown): AlertSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_ALERT_SETTINGS };
  }
  const obj = raw as {
    enabled?: unknown;
    updatedAt?: unknown;
    updatedBy?: unknown;
  };
  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_ALERT_SETTINGS.enabled,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : null,
    updatedBy: typeof obj.updatedBy === 'string' ? obj.updatedBy : null,
  };
}

export function loadAlertSettingsLocal(): AlertSettings {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_ALERT_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(ALERT_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_ALERT_SETTINGS };
    return sanitizeAlertSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_ALERT_SETTINGS };
  }
}

export function saveAlertSettingsLocal(settings: AlertSettings): AlertSettings {
  const clean = sanitizeAlertSettings(settings);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ALERT_SETTINGS_KEY, JSON.stringify(clean));
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

function alertsKeyForUser(userId: string): string {
  return `${USER_ALERTS_KEY_PREFIX}${userId || 'guest'}`;
}

function onboardingKeyForUser(userId: string): string {
  return `${PREMIUM_ONBOARDING_KEY_PREFIX}${userId || 'guest'}`;
}

export function sanitizePropertyAlerts(raw: unknown): PropertyAlert[] {
  if (!Array.isArray(raw)) return [];
  const out: PropertyAlert[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<PropertyAlert>;
    if (typeof obj.id !== 'string' || !obj.id.trim()) continue;
    if (!obj.filters || typeof obj.filters !== 'object') continue;
    const nowIso = new Date().toISOString();
    out.push({
      id: obj.id,
      name:
        typeof obj.name === 'string' && obj.name.trim()
          ? obj.name.trim().slice(0, 80)
          : 'Alerta de búsqueda',
      email: typeof obj.email === 'string' ? obj.email.trim() : '',
      active: obj.active !== false,
      filters: obj.filters as FilterState,
      selectedOperations: Array.isArray(obj.selectedOperations)
        ? obj.selectedOperations.filter((x): x is string => typeof x === 'string')
        : [],
      selectedPropertyTypes: Array.isArray(obj.selectedPropertyTypes)
        ? obj.selectedPropertyTypes.filter((x): x is string => typeof x === 'string')
        : [],
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : nowIso,
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : nowIso,
      lastCheckedAt: typeof obj.lastCheckedAt === 'string' ? obj.lastCheckedAt : null,
      lastMatchCount:
        typeof obj.lastMatchCount === 'number' && Number.isFinite(obj.lastMatchCount)
          ? Math.max(0, Math.round(obj.lastMatchCount))
          : undefined,
    });
  }
  return out;
}

export function loadUserAlerts(userId: string): PropertyAlert[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(alertsKeyForUser(userId));
    if (!raw) return [];
    return sanitizePropertyAlerts(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveUserAlerts(userId: string, alerts: PropertyAlert[]): PropertyAlert[] {
  const clean = sanitizePropertyAlerts(alerts);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(alertsKeyForUser(userId), JSON.stringify(clean));
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

export function hasSeenPremiumFiltersOnboarding(userId: string): boolean {
  if (typeof window === 'undefined' || !userId) return true;
  try {
    return window.localStorage.getItem(onboardingKeyForUser(userId)) === '1';
  } catch {
    return false;
  }
}

export function markPremiumFiltersOnboardingSeen(userId: string): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.setItem(onboardingKeyForUser(userId), '1');
  } catch {
    // ignore storage errors
  }
}

export function canUserReceiveAlerts(params: {
  isPremium: boolean;
  globalEnabled: boolean;
  userAllowed?: boolean;
}): boolean {
  return params.isPremium && params.globalEnabled && params.userAllowed !== false;
}

export function summarizeAlertFilters(alert: {
  filters: FilterState;
  selectedOperations: string[];
  selectedPropertyTypes: string[];
}): string[] {
  return buildSavedFilterSummary({
    filters: alert.filters,
    selectedOperations: alert.selectedOperations,
    selectedPropertyTypes: alert.selectedPropertyTypes,
  });
}

export function buildDefaultAlertName(input: {
  filters: FilterState;
  selectedOperations: string[];
  selectedPropertyTypes: string[];
}): string {
  const parts: string[] = [];
  if (input.selectedPropertyTypes.length > 0) {
    const shortTypes = input.selectedPropertyTypes.filter((t) => t !== 'Viviendas');
    if (shortTypes.length > 0) {
      parts.push(shortTypes.slice(0, 2).join(', '));
    } else {
      parts.push('Viviendas');
    }
  } else if (input.filters.type) {
    parts.push(input.filters.type);
  }
  if (input.selectedOperations.length > 0) {
    parts.push(input.selectedOperations.join('/'));
  }
  if (input.filters.cities.length > 0) {
    parts.push(input.filters.cities[0]);
  } else if (input.filters.provinces.length > 0) {
    parts.push(input.filters.provinces[0]);
  }
  if (input.filters.maxPrice) {
    const maxNum = Number(input.filters.maxPrice);
    if (Number.isFinite(maxNum) && maxNum > 0) {
      parts.push(`≤ ${maxNum.toLocaleString('es-ES')} €`);
    }
  }
  const built = parts.join(' · ').trim();
  return (built || 'Alerta personalizada').slice(0, 80);
}

export function createPropertyAlert(input: {
  name?: string;
  email: string;
  filters: FilterState;
  selectedOperations: string[];
  selectedPropertyTypes: string[];
  lastMatchCount?: number;
  now?: Date;
}): PropertyAlert {
  const nowIso = (input.now ?? new Date()).toISOString();
  const autoName = buildDefaultAlertName({
    filters: input.filters,
    selectedOperations: input.selectedOperations,
    selectedPropertyTypes: input.selectedPropertyTypes,
  });
  const cleanName = (input.name ?? '').trim().slice(0, 80) || autoName;

  return {
    id: `alt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: input.email.trim(),
    active: true,
    filters: JSON.parse(JSON.stringify(input.filters)) as FilterState,
    selectedOperations: [...input.selectedOperations],
    selectedPropertyTypes: [...input.selectedPropertyTypes],
    createdAt: nowIso,
    updatedAt: nowIso,
    lastCheckedAt: nowIso,
    lastMatchCount:
      typeof input.lastMatchCount === 'number' && Number.isFinite(input.lastMatchCount)
        ? Math.max(0, Math.round(input.lastMatchCount))
        : undefined,
  };
}

export function doesListingMatchAlertCriteria(
  item: PropertyListing,
  criteria: {
    filters: FilterState;
    selectedOperations: string[];
    selectedPropertyTypes: string[];
  }
): boolean {
  const f = criteria.filters;

  if (criteria.selectedOperations.length > 0) {
    if (!criteria.selectedOperations.includes(getListingOperationLabel(item))) {
      return false;
    }
  }

  if (criteria.selectedPropertyTypes.length > 0) {
    const subType = getListingSubTypeLabel(item);
    if (!matchesPropertyTypeFilter(subType, criteria.selectedPropertyTypes)) {
      return false;
    }
  } else if (f.type && item.type !== f.type) {
    return false;
  }

  if (
    f.provinces.length > 0 &&
    !matchesLocationSelection(item.province, f.provinces)
  ) {
    return false;
  }
  if (
    f.cities.length > 0 &&
    !matchesLocationSelection(item.city, f.cities)
  ) {
    return false;
  }
  if (
    f.neighborhoods.length > 0 &&
    !matchesLocationSelection(item.neighborhood, f.neighborhoods)
  ) {
    return false;
  }

  if (f.minPrice) {
    const min = Number(f.minPrice);
    if (!Number.isNaN(min) && item.price < min) return false;
  }
  if (f.maxPrice) {
    const max = Number(f.maxPrice);
    if (!Number.isNaN(max) && item.price > max) return false;
  }

  if (f.rooms && f.rooms.length > 0) {
    if (!f.rooms.includes(getListingRoomsLabel(item.rooms))) return false;
  }
  if (f.bathrooms && f.bathrooms.length > 0) {
    if (!f.bathrooms.includes(getListingBathroomsLabel(item.bathrooms))) return false;
  }
  if (f.elevator && f.elevator.length > 0) {
    if (!f.elevator.includes(getListingElevatorLabel(item.hasElevator))) return false;
  }
  if (f.areaRanges && f.areaRanges.length > 0) {
    if (!f.areaRanges.includes(getListingAreaRangeLabel(item.areaSqm))) return false;
  }
  if (f.features && f.features.length > 0) {
    const itemFeatures = getListingFeatureLabels(item);
    if (!f.features.every((feat) => itemFeatures.includes(feat))) return false;
  }
  if (f.photoFilter === 'with' && item.noPhoto) return false;
  if (f.photoFilter === 'without' && !item.noPhoto) return false;

  return true;
}

export function countMatchingListingsForAlert(
  listings: ReadonlyArray<PropertyListing>,
  criteria: {
    filters: FilterState;
    selectedOperations: string[];
    selectedPropertyTypes: string[];
  }
): number {
  let count = 0;
  for (const item of listings) {
    if (doesListingMatchAlertCriteria(item, criteria)) {
      count += 1;
    }
  }
  return count;
}

export interface AlertEmailCostEstimate {
  emailsPerMonth: number;
  matchingCostEur: number;
  freeTierAllowance: number;
  extraEmails: number;
  estimatedLowEur: number;
  estimatedHighEur: number;
  fitsInFreeTier: boolean;
}

/**
 * Estimates monthly cost of sending property alert emails using typical
 * transactional email provider pricing (Resend / Brevo / SES):
 * - Matching & storing alerts in app/DB: 0 €
 * - Free tier allowance: ~3.000 emails/month (100/day) at 0 €
 * - Overage/paid range: ~0,10 € to 1,00 € per 1.000 emails
 */
export function estimateMonthlyAlertEmailCost(rawEmailsPerMonth: number): AlertEmailCostEstimate {
  const emailsPerMonth = Number.isFinite(rawEmailsPerMonth)
    ? Math.max(0, Math.round(rawEmailsPerMonth))
    : 0;
  const freeTierAllowance = 3000;
  const extraEmails = Math.max(0, emailsPerMonth - freeTierAllowance);
  const fitsInFreeTier = emailsPerMonth <= freeTierAllowance;
  const estimatedLowEur = fitsInFreeTier ? 0 : Number(((extraEmails / 1000) * 0.1).toFixed(2));
  const estimatedHighEur = fitsInFreeTier ? 0 : Number(((extraEmails / 1000) * 1.0).toFixed(2));

  return {
    emailsPerMonth,
    matchingCostEur: 0,
    freeTierAllowance,
    extraEmails,
    estimatedLowEur,
    estimatedHighEur,
    fitsInFreeTier,
  };
}
