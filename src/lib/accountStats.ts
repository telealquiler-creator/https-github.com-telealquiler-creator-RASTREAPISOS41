import type { PropertyListing, UserAccountData } from '../types';
import type { StoredChatLogItem } from './chatHistory';

export interface AccountStatsSummary {
  totalCatalog: number;
  favoritesCount: number;
  contactedCount: number;
  noAnswerCount: number;
  discardedCount: number;
  unavailableCount: number;
  rejectedCount: number;
  rentedCount: number;
  hiddenAgenciesCount: number;
  visitsCount: number;
  savedFiltersCount: number;
  alertsCount: number;
  chatsListingsCount: number;
  totalMessagesSent: number;
  whatsappMessagesCount: number;
  telegramMessagesCount: number;
  contactRatePct: number;
  visitRatePct: number;
  avgFavoritePrice: number | null;
  avgContactedPrice: number | null;
  avgFavoriteArea: number | null;
  operationBreakdown: Array<{ label: string; count: number; pct: number }>;
  typeBreakdown: Array<{ label: string; count: number; pct: number }>;
}

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

export function computeAccountStats(input: {
  listings: readonly PropertyListing[];
  accountData: Pick<
    UserAccountData,
    | 'favorites'
    | 'contacted'
    | 'discarded'
    | 'unavailable'
    | 'rented'
    | 'whatsappMessages'
  >;
  noAnswerIds?: readonly string[];
  rejectedIds?: readonly string[];
  hiddenAgenciesCount?: number;
  visitsCount?: number;
  savedFiltersCount?: number;
  alertsCount?: number;
  chatLog?: readonly StoredChatLogItem[];
}): AccountStatsSummary {
  const byId = new Map<string, PropertyListing>();
  for (const item of input.listings) byId.set(item.id, item);

  const favListings = input.accountData.favorites
    .map((id) => byId.get(id))
    .filter((l): l is PropertyListing => Boolean(l));
  const contactedListings = input.accountData.contacted
    .map((id) => byId.get(id))
    .filter((l): l is PropertyListing => Boolean(l));

  const trackedIds = new Set<string>([
    ...input.accountData.favorites,
    ...input.accountData.contacted,
    ...(input.noAnswerIds ?? []),
    ...input.accountData.discarded,
    ...input.accountData.unavailable,
    ...(input.rejectedIds ?? []),
    ...input.accountData.rented,
  ]);
  const trackedListings = Array.from(trackedIds)
    .map((id) => byId.get(id))
    .filter((l): l is PropertyListing => Boolean(l));

  const waMessagesMap = input.accountData.whatsappMessages ?? {};
  const log = input.chatLog ?? [];
  const chatListingsSet = new Set<string>(Object.keys(waMessagesMap));
  let waCount = 0;
  let tgCount = 0;
  const seenLogMsgKeys = new Set<string>();
  for (const entry of log) {
    chatListingsSet.add(entry.listingId);
    seenLogMsgKeys.add(`${entry.listingId}::${entry.message.trim()}`);
    if (entry.channel === 'telegram') tgCount += 1;
    else waCount += 1;
  }
  for (const [listingId, msg] of Object.entries(waMessagesMap)) {
    const trimmed = (msg || '').trim();
    if (!trimmed) continue;
    if (!seenLogMsgKeys.has(`${listingId}::${trimmed}`)) {
      waCount += 1;
    }
  }

  const totalMessagesSent = waCount + tgCount;
  const favoritesCount = input.accountData.favorites.length;
  const contactedCount = input.accountData.contacted.length;
  const visitsCount = input.visitsCount ?? 0;

  const contactRatePct =
    favoritesCount > 0 ? Math.min(100, Math.round((contactedCount / favoritesCount) * 100)) : 0;
  const visitRatePct =
    contactedCount > 0 ? Math.min(100, Math.round((visitsCount / contactedCount) * 100)) : 0;

  const opCounts = new Map<string, number>();
  const typeCounts = new Map<string, number>();
  for (const l of trackedListings) {
    const op = l.operation || 'Alquiler';
    opCounts.set(op, (opCounts.get(op) ?? 0) + 1);
    const tp = l.type || 'Piso';
    typeCounts.set(tp, (typeCounts.get(tp) ?? 0) + 1);
  }
  const trackedTotal = trackedListings.length;
  const toBreakdown = (map: Map<string, number>) =>
    Array.from(map.entries())
      .map(([label, count]) => ({
        label,
        count,
        pct: trackedTotal > 0 ? Math.round((count / trackedTotal) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

  return {
    totalCatalog: input.listings.length,
    favoritesCount,
    contactedCount,
    noAnswerCount: (input.noAnswerIds ?? []).length,
    discardedCount: input.accountData.discarded.length,
    unavailableCount: input.accountData.unavailable.length,
    rejectedCount: (input.rejectedIds ?? []).length,
    rentedCount: input.accountData.rented.length,
    hiddenAgenciesCount: input.hiddenAgenciesCount ?? 0,
    visitsCount,
    savedFiltersCount: input.savedFiltersCount ?? 0,
    alertsCount: input.alertsCount ?? 0,
    chatsListingsCount: chatListingsSet.size,
    totalMessagesSent,
    whatsappMessagesCount: waCount,
    telegramMessagesCount: tgCount,
    contactRatePct,
    visitRatePct,
    avgFavoritePrice: avg(favListings.map((l) => l.price).filter((p) => p > 0)),
    avgContactedPrice: avg(contactedListings.map((l) => l.price).filter((p) => p > 0)),
    avgFavoriteArea: avg(favListings.map((l) => l.areaSqm).filter((a) => a > 0)),
    operationBreakdown: toBreakdown(opCounts),
    typeBreakdown: toBreakdown(typeCounts),
  };
}
