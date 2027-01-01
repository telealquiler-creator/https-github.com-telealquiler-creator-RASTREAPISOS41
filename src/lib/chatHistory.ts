import type { PropertyListing } from '../types';
import type { ChatChannel } from '../components/WhatsAppModal';

export interface StoredChatLogItem {
  id: string;
  listingId: string;
  phoneDigits: string;
  channel: ChatChannel;
  message: string;
  sentAt: string; // ISO
}

export interface ChatHistoryEntry {
  listingId: string;
  listing: PropertyListing | null;
  rastreaReference: string;
  ownerName: string;
  phone: string;
  phoneDigits: string;
  operation: 'Alquiler' | 'Venta' | 'Desconocida';
  propertyType: string;
  price: number | null;
  rooms: number | null;
  bathrooms: number | null;
  areaSqm: number | null;
  city: string;
  neighborhood: string;
  lastSentAt: string;
  channelSummary: 'whatsapp' | 'telegram' | 'ambos';
  messages: Array<{
    id: string;
    channel: ChatChannel;
    message: string;
    sentAt: string;
  }>;
  samePhoneCount: number;
  samePhoneOtherMessagesCount: number;
}

export type ChatHistoryChannelFilter = 'all' | 'whatsapp' | 'telegram';

const CHAT_LOG_STORAGE_PREFIX = 'rastreapisos_chat_log_v1:';
const MAX_CHAT_LOG_ITEMS = 500;

export function normalizeChatPhoneDigits(rawPhone?: string | null): string {
  return (rawPhone || '').replace(/\D/g, '');
}

export function getChatLogStorageKey(userId?: string | null): string {
  const clean = (userId || '').trim() || 'guest';
  return `${CHAT_LOG_STORAGE_PREFIX}${clean}`;
}

export function loadChatLog(userId?: string | null): StoredChatLogItem[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(getChatLogStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredChatLogItem =>
        Boolean(
          item &&
            typeof item.listingId === 'string' &&
            typeof item.message === 'string' &&
            typeof item.sentAt === 'string' &&
            (item.channel === 'whatsapp' || item.channel === 'telegram')
        )
    );
  } catch {
    return [];
  }
}

export function appendChatLogEntry(
  userId: string | null | undefined,
  entry: Omit<StoredChatLogItem, 'id'>
): StoredChatLogItem[] {
  const current = loadChatLog(userId);
  const newItem: StoredChatLogItem = {
    ...entry,
    id: `${entry.listingId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  };
  const next = [newItem, ...current].slice(0, MAX_CHAT_LOG_ITEMS);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getChatLogStorageKey(userId), JSON.stringify(next));
    }
  } catch {
    // ignore storage errors
  }
  return next;
}

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function buildChatHistoryEntries(input: {
  listings: readonly PropertyListing[];
  whatsappMessages?: Record<string, string> | null;
  whatsappSentAt?: Record<string, string> | null;
  chatLog?: readonly StoredChatLogItem[];
  searchQuery?: string;
  channelFilter?: ChatHistoryChannelFilter;
}): ChatHistoryEntry[] {
  const listingById = new Map<string, PropertyListing>();
  for (const listing of input.listings) {
    listingById.set(listing.id, listing);
  }

  const messagesMap = new Map<
    string,
    Array<{ id: string; channel: ChatChannel; message: string; sentAt: string }>
  >();

  // 1) Start from the multi-message local log (preserves multiple templates & channel)
  for (const item of input.chatLog ?? []) {
    const trimmed = item.message.trim();
    if (!trimmed) continue;
    const bucket = messagesMap.get(item.listingId) ?? [];
    // Avoid duplicating exact same message & timestamp
    if (
      !bucket.some(
        (existing) =>
          existing.message === trimmed && existing.sentAt === item.sentAt
      )
    ) {
      bucket.push({
        id: item.id,
        channel: item.channel,
        message: trimmed,
        sentAt: item.sentAt,
      });
      messagesMap.set(item.listingId, bucket);
    }
  }

  // 2) Merge accountData.whatsappMessages so synced history always appears even across devices
  const waMessages = input.whatsappMessages ?? {};
  const waSentAt = input.whatsappSentAt ?? {};
  for (const [listingId, rawMsg] of Object.entries(waMessages)) {
    const trimmed = (rawMsg || '').trim();
    if (!trimmed) continue;
    const bucket = messagesMap.get(listingId) ?? [];
    const sentAt = waSentAt[listingId] || '';
    const alreadyExists = bucket.some((existing) => existing.message === trimmed);
    if (!alreadyExists) {
      bucket.push({
        id: `legacy-${listingId}`,
        channel: 'whatsapp',
        message: trimmed,
        sentAt,
      });
      messagesMap.set(listingId, bucket);
    }
  }

  // Build phone-level index for cross-listing count & template count
  const phoneListingsMap = new Map<string, Set<string>>();
  const phoneMessagesCountMap = new Map<string, number>();

  for (const [listingId, msgs] of messagesMap.entries()) {
    const listing = listingById.get(listingId) ?? null;
    const digits = normalizeChatPhoneDigits(listing?.phoneFull);
    if (digits) {
      const set = phoneListingsMap.get(digits) ?? new Set<string>();
      set.add(listingId);
      phoneListingsMap.set(digits, set);
      phoneMessagesCountMap.set(
        digits,
        (phoneMessagesCountMap.get(digits) ?? 0) + msgs.length
      );
    }
  }

  const entries: ChatHistoryEntry[] = [];
  for (const [listingId, msgs] of messagesMap.entries()) {
    if (msgs.length === 0) continue;
    const sortedMsgs = [...msgs].sort((a, b) =>
      (b.sentAt || '').localeCompare(a.sentAt || '')
    );
    const hasWa = sortedMsgs.some((m) => m.channel === 'whatsapp');
    const hasTg = sortedMsgs.some((m) => m.channel === 'telegram');
    const channelSummary: 'whatsapp' | 'telegram' | 'ambos' =
      hasWa && hasTg ? 'ambos' : hasTg ? 'telegram' : 'whatsapp';

    const listing = listingById.get(listingId) ?? null;
    const phoneDigits = normalizeChatPhoneDigits(listing?.phoneFull);
    const samePhoneCount = phoneDigits
      ? phoneListingsMap.get(phoneDigits)?.size ?? 1
      : 1;
    const totalPhoneMsgs = phoneDigits
      ? phoneMessagesCountMap.get(phoneDigits) ?? sortedMsgs.length
      : sortedMsgs.length;

    entries.push({
      listingId,
      listing,
      rastreaReference:
        listing?.rastreaReference ||
        (listing ? `RP-${String(listing.reference).padStart(4, '0')}` : listingId),
      ownerName: listing?.advertiserName || 'Propietario',
      phone: listing?.phoneFull || '',
      phoneDigits,
      operation: listing?.operation || 'Desconocida',
      propertyType: listing?.rawPropertyType || listing?.type || 'Inmueble',
      price: listing ? listing.price : null,
      rooms: listing ? listing.rooms : null,
      bathrooms: listing ? listing.bathrooms : null,
      areaSqm: listing ? listing.areaSqm : null,
      city: listing?.city || '',
      neighborhood: listing?.neighborhood || '',
      lastSentAt: sortedMsgs[0]?.sentAt || '',
      channelSummary,
      messages: sortedMsgs,
      samePhoneCount,
      samePhoneOtherMessagesCount: Math.max(0, totalPhoneMsgs - sortedMsgs.length),
    });
  }

  // Sort newest first
  entries.sort((a, b) => (b.lastSentAt || '').localeCompare(a.lastSentAt || ''));

  const channelFilter = input.channelFilter ?? 'all';
  const query = normalizeSearch(input.searchQuery || '');

  return entries.filter((entry) => {
    if (channelFilter === 'whatsapp') {
      if (entry.channelSummary === 'telegram') return false;
    } else if (channelFilter === 'telegram') {
      if (entry.channelSummary === 'whatsapp') return false;
    }
    if (!query) return true;
    const haystack = normalizeSearch(
      [
        entry.rastreaReference,
        entry.ownerName,
        entry.phone,
        entry.phoneDigits,
        entry.operation,
        entry.propertyType,
        entry.city,
        entry.neighborhood,
        entry.price !== null ? String(entry.price) : '',
        ...entry.messages.map((m) => m.message),
      ].join(' ')
    );
    return query.split(/\s+/).every((token) => haystack.includes(token));
  });
}
