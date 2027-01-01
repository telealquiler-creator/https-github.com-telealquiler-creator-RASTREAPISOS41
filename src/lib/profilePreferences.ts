export type ProfileTabId = 'opciones' | 'inmobiliaria' | 'privacidad';

/**
 * Only "inmobiliaria" accounts and Admin ("central" / isAdmin) see the
 * "Configuración inmobiliaria" tab in Mi perfil by default.
 */
export function canAccessRealEstateConfigTab(
  role?: string | null,
  isAdmin = false
): boolean {
  return Boolean(isAdmin || role === 'central' || role === 'inmobiliaria');
}

export type RealEstateProfileRole =
  | 'particular-inquilino'
  | 'comprador'
  | 'propietario'
  | 'profesional';

export type PreferredChatChannel = 'whatsapp' | 'telegram' | 'email';

export type NameVisibilityMode = 'first-name' | 'full-name' | 'alias';

export interface ProfileExtraPreferences {
  avatarDataUrl: string;
  firstName: string;
  lastName: string;
  contactEmail: string;
  // Configuración inmobiliaria
  reProfileType: RealEstateProfileRole;
  publicAlias: string;
  preferredOperation: 'Alquiler' | 'Venta' | 'Ambas';
  targetZones: string;
  budgetMin: string;
  budgetMax: string;
  publicBio: string;
  websiteUrl: string;
  preferredChannel: PreferredChatChannel;
  // Privacidad y gestión de datos
  nameVisibility: NameVisibilityMode;
  showPhoneToConfirmedContacts: boolean;
  showEmailInInquiries: boolean;
  // Avisos inmediatos
  notifyNewMessages: boolean;
  notifyFavoriteChanges: boolean;
  notifySavedSearches: boolean;
  notifyProceduresAndVisits: boolean;
  notifyAlertsByEmail: boolean;
  // Mis comunicaciones y publicidad (combinado con opciones existentes)
  commRealEstateOffers: boolean;
  commExternalServices: boolean;
  notifyMarketingEmails: boolean;
  commPlatformRecommendations: boolean;
  commPersonalizedContent: boolean;
  commPlanAndStoreOffers: boolean;
}

export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const clean = (fullName || '').trim().replace(/\s+/g, ' ');
  if (!clean) return { firstName: '', lastName: '' };
  const parts = clean.split(' ');
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts.slice(0, 2).join(' '),
    lastName: parts.slice(2).join(' '),
  };
}

export function joinFullName(firstName: string, lastName: string): string {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
}

export function createDefaultProfileExtras(
  displayName = '',
  email = ''
): ProfileExtraPreferences {
  const { firstName, lastName } = splitFullName(displayName);
  return {
    avatarDataUrl: '',
    firstName,
    lastName,
    contactEmail: email || '',
    reProfileType: 'particular-inquilino',
    publicAlias: '',
    preferredOperation: 'Alquiler',
    targetZones: '',
    budgetMin: '',
    budgetMax: '',
    publicBio: '',
    websiteUrl: '',
    preferredChannel: 'whatsapp',
    nameVisibility: 'first-name',
    showPhoneToConfirmedContacts: true,
    showEmailInInquiries: false,
    notifyNewMessages: true,
    notifyFavoriteChanges: true,
    notifySavedSearches: true,
    notifyProceduresAndVisits: true,
    notifyAlertsByEmail: true,
    commRealEstateOffers: false,
    commExternalServices: false,
    notifyMarketingEmails: false,
    commPlatformRecommendations: true,
    commPersonalizedContent: true,
    commPlanAndStoreOffers: false,
  };
}

const STORAGE_PREFIX = 'rastreapisos_profile_extras_v1:';

export function getProfileExtrasStorageKey(emailOrId?: string | null): string {
  const clean = (emailOrId || '').trim().toLowerCase() || 'guest';
  return `${STORAGE_PREFIX}${clean}`;
}

export function loadProfileExtras(
  emailOrId?: string | null,
  fallbackDisplayName = '',
  fallbackEmail = ''
): ProfileExtraPreferences {
  const defaults = createDefaultProfileExtras(fallbackDisplayName, fallbackEmail);
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;
    const raw = window.localStorage.getItem(getProfileExtrasStorageKey(emailOrId));
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      ...defaults,
      ...parsed,
      contactEmail:
        typeof parsed.contactEmail === 'string' && parsed.contactEmail.trim()
          ? parsed.contactEmail
          : defaults.contactEmail,
    };
  } catch {
    return defaults;
  }
}

export function saveProfileExtras(
  emailOrId: string | null | undefined,
  data: ProfileExtraPreferences
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      getProfileExtrasStorageKey(emailOrId),
      JSON.stringify(data)
    );
  } catch {
    // ignore storage errors
  }
}

export function clearProfileExtras(emailOrId?: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(getProfileExtrasStorageKey(emailOrId));
  } catch {
    // ignore storage errors
  }
}
