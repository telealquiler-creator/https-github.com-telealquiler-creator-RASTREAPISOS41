import type { PropertyListing } from '../types';

export interface HiddenAgencyBlacklistEntry {
  phone: string;
  reason: string;
  advertiserName?: string;
  addedAt: string;
  sourceListingId?: string;
}

export interface HiddenAgencyState {
  listingIds: string[];
  phones: HiddenAgencyBlacklistEntry[];
}

export const HIDDEN_AGENCY_STORAGE_KEY =
  'rastreapisos_hidden_agency_blacklist_v1';

export function createEmptyHiddenAgencyState(): HiddenAgencyState {
  return {
    listingIds: [],
    phones: [],
  };
}

export function normalizeBlacklistPhone(raw?: string | null): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

export function formatBlacklistPhone(raw?: string | null): string {
  const digits = normalizeBlacklistPhone(raw);
  if (digits.length === 9) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return digits || (raw || '').trim();
}

export function getBlacklistEntryForListing(
  listing: Pick<PropertyListing, 'id' | 'phoneFull' | 'secondaryPhone'>,
  state: HiddenAgencyState
): HiddenAgencyBlacklistEntry | null {
  const primaryPhone = normalizeBlacklistPhone(listing.phoneFull);
  const secondaryPhone = normalizeBlacklistPhone(listing.secondaryPhone);
  for (const entry of state.phones) {
    const entryPhone = normalizeBlacklistPhone(entry.phone);
    if (!entryPhone) continue;
    if (entryPhone === primaryPhone || (secondaryPhone && entryPhone === secondaryPhone)) {
      return entry;
    }
  }
  return null;
}

export function isListingHiddenAgency(
  listing: Pick<PropertyListing, 'id' | 'phoneFull' | 'secondaryPhone'>,
  state: HiddenAgencyState
): boolean {
  if (state.listingIds.includes(listing.id)) return true;
  return Boolean(getBlacklistEntryForListing(listing, state));
}

export function toggleListingHiddenAgency(
  listing: Pick<PropertyListing, 'id' | 'phoneFull' | 'secondaryPhone' | 'advertiserName'>,
  state: HiddenAgencyState,
  options?: { reason?: string; nowIso?: string }
): { state: HiddenAgencyState; added: boolean } {
  const nowIso = options?.nowIso || new Date().toISOString();
  const reason = (options?.reason || '').trim() || 'Marcado como inmobiliaria encubierta';
  const normalizedPhone = normalizeBlacklistPhone(listing.phoneFull);
  const alreadyFlagged = isListingHiddenAgency(listing, state);

  if (alreadyFlagged) {
    return {
      added: false,
      state: {
        listingIds: state.listingIds.filter((id) => id !== listing.id),
        phones: normalizedPhone
          ? state.phones.filter(
              (entry) => normalizeBlacklistPhone(entry.phone) !== normalizedPhone
            )
          : state.phones,
      },
    };
  }

  const nextListingIds = state.listingIds.includes(listing.id)
    ? state.listingIds
    : [listing.id, ...state.listingIds];

  const hasPhone =
    normalizedPhone.length >= 6 &&
    state.phones.some(
      (entry) => normalizeBlacklistPhone(entry.phone) === normalizedPhone
    );

  const nextPhones =
    normalizedPhone.length >= 6 && !hasPhone
      ? [
          {
            phone: normalizedPhone,
            reason,
            ...(listing.advertiserName ? { advertiserName: listing.advertiserName } : {}),
            addedAt: nowIso,
            sourceListingId: listing.id,
          },
          ...state.phones,
        ]
      : state.phones;

  return {
    added: true,
    state: {
      listingIds: nextListingIds,
      phones: nextPhones,
    },
  };
}

export function addPhoneToBlacklist(
  state: HiddenAgencyState,
  rawPhone: string,
  options?: { reason?: string; advertiserName?: string; nowIso?: string }
): { state: HiddenAgencyState; added: boolean; error?: string } {
  const phone = normalizeBlacklistPhone(rawPhone);
  if (phone.length < 9) {
    return {
      state,
      added: false,
      error: 'Introduce un teléfono válido de al menos 9 dígitos.',
    };
  }
  const exists = state.phones.some(
    (entry) => normalizeBlacklistPhone(entry.phone) === phone
  );
  if (exists) {
    return {
      state,
      added: false,
      error: 'Este teléfono ya está en la lista negra.',
    };
  }

  const entry: HiddenAgencyBlacklistEntry = {
    phone,
    reason: (options?.reason || '').trim() || 'Añadido manualmente a la lista negra',
    ...(options?.advertiserName?.trim()
      ? { advertiserName: options.advertiserName.trim() }
      : {}),
    addedAt: options?.nowIso || new Date().toISOString(),
  };

  return {
    added: true,
    state: {
      ...state,
      phones: [entry, ...state.phones],
    },
  };
}

export function removePhoneFromBlacklist(
  state: HiddenAgencyState,
  rawPhone: string,
  allListings?: Pick<PropertyListing, 'id' | 'phoneFull' | 'secondaryPhone'>[]
): HiddenAgencyState {
  const targetPhone = normalizeBlacklistPhone(rawPhone);
  const removedSourceIds = new Set<string>();
  const nextPhones = state.phones.filter((entry) => {
    const match = normalizeBlacklistPhone(entry.phone) === targetPhone;
    if (match && entry.sourceListingId) {
      removedSourceIds.add(entry.sourceListingId);
    }
    return !match;
  });

  if (allListings) {
    for (const listing of allListings) {
      if (
        normalizeBlacklistPhone(listing.phoneFull) === targetPhone ||
        normalizeBlacklistPhone(listing.secondaryPhone) === targetPhone
      ) {
        removedSourceIds.add(listing.id);
      }
    }
  }

  return {
    listingIds: state.listingIds.filter((id) => !removedSourceIds.has(id)),
    phones: nextPhones,
  };
}

export function loadHiddenAgencyState(): HiddenAgencyState {
  if (typeof window === 'undefined') return createEmptyHiddenAgencyState();
  try {
    const raw = window.localStorage.getItem(HIDDEN_AGENCY_STORAGE_KEY);
    if (!raw) return createEmptyHiddenAgencyState();
    const parsed = JSON.parse(raw) as Partial<HiddenAgencyState>;
    const listingIds = Array.isArray(parsed.listingIds)
      ? Array.from(
          new Set(
            parsed.listingIds.filter(
              (id): id is string => typeof id === 'string' && id.trim().length > 0
            )
          )
        )
      : [];
    const phones = Array.isArray(parsed.phones)
      ? parsed.phones.filter(
          (entry): entry is HiddenAgencyBlacklistEntry =>
            Boolean(entry) &&
            typeof entry.phone === 'string' &&
            normalizeBlacklistPhone(entry.phone).length >= 6
        )
      : [];
    return { listingIds, phones };
  } catch {
    return createEmptyHiddenAgencyState();
  }
}

export function saveHiddenAgencyState(state: HiddenAgencyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      HIDDEN_AGENCY_STORAGE_KEY,
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}
