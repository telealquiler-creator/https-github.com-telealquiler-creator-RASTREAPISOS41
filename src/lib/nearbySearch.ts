import type { PropertyListing, SavedFilterNearby } from '../types';
import {
  formatDistanceKm,
  haversineDistanceKm,
  resolveListingCoords,
} from './listingMap';

export const NEARBY_RADIUS_OPTIONS_KM: ReadonlyArray<number> = [
  1, 2, 3, 5, 10, 20, 50,
];

export const DEFAULT_NEARBY_RADIUS_KM = 5;

export function getListingDistanceFromPointKm(
  listing: Pick<PropertyListing, 'id' | 'reference' | 'neighborhood' | 'city' | 'province'>,
  center: { lat: number; lng: number }
): number {
  const coords = resolveListingCoords(listing);
  return haversineDistanceKm(center, { lat: coords.lat, lng: coords.lng });
}

export function isListingWithinNearby(
  listing: Pick<PropertyListing, 'id' | 'reference' | 'neighborhood' | 'city' | 'province'>,
  nearby: SavedFilterNearby | null | undefined
): boolean {
  if (!nearby || !Number.isFinite(nearby.radiusKm) || nearby.radiusKm <= 0) {
    return true;
  }
  return getListingDistanceFromPointKm(listing, nearby) <= nearby.radiusKm;
}

export function buildNearbyDistanceMap(
  listings: ReadonlyArray<PropertyListing>,
  nearby: SavedFilterNearby | null | undefined
): Map<string, number> {
  const map = new Map<string, number>();
  if (!nearby) return map;
  for (const listing of listings) {
    map.set(listing.id, getListingDistanceFromPointKm(listing, nearby));
  }
  return map;
}

export function formatNearbyBadge(distanceKm: number): string {
  return `A ${formatDistanceKm(distanceKm)}`;
}

function normalizeZoneText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function resolveManualNearbyCenter(
  query: string,
  listings: ReadonlyArray<
    Pick<PropertyListing, 'id' | 'reference' | 'neighborhood' | 'city' | 'province'>
  >
): { lat: number; lng: number; label: string } | null {
  const needle = normalizeZoneText(query);
  if (!needle) return null;

  const exactNeighborhood = listings.find(
    (l) => l.neighborhood && normalizeZoneText(l.neighborhood) === needle
  );
  if (exactNeighborhood) {
    const coords = resolveListingCoords(exactNeighborhood);
    return {
      lat: coords.lat,
      lng: coords.lng,
      label: exactNeighborhood.neighborhood || exactNeighborhood.city,
    };
  }

  const exactCity = listings.find(
    (l) => l.city && normalizeZoneText(l.city) === needle
  );
  if (exactCity) {
    const coords = resolveListingCoords(exactCity);
    return { lat: coords.lat, lng: coords.lng, label: exactCity.city };
  }

  const exactProvince = listings.find(
    (l) => l.province && normalizeZoneText(l.province) === needle
  );
  if (exactProvince) {
    const coords = resolveListingCoords(exactProvince);
    return { lat: coords.lat, lng: coords.lng, label: exactProvince.province };
  }

  const partialMatch = listings.find((l) => {
    const combined = normalizeZoneText(
      `${l.neighborhood || ''} ${l.city || ''} ${l.province || ''}`
    );
    return combined.includes(needle);
  });
  if (partialMatch) {
    const coords = resolveListingCoords(partialMatch);
    const label =
      normalizeZoneText(partialMatch.neighborhood || '').includes(needle) &&
      partialMatch.neighborhood
        ? partialMatch.neighborhood
        : normalizeZoneText(partialMatch.city || '').includes(needle) &&
          partialMatch.city
        ? partialMatch.city
        : partialMatch.province || partialMatch.city;
    return { lat: coords.lat, lng: coords.lng, label };
  }

  return null;
}

