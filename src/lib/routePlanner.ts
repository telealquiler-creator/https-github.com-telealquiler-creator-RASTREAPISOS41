import { haversineDistanceKm, type GeoPoint } from './listingMap';

export type TransportMode = 'driving' | 'transit' | 'bicycling' | 'walking';

export interface RouteAnchor {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

export interface RouteEstimate {
  mode: TransportMode;
  label: string;
  straightDistanceKm: number;
  estimatedDistanceKm: number;
  durationMinutes: number;
  durationLabel: string;
  co2Kg: number;
  googleMapsUrl: string;
  osmUrl: string;
}

export const VALENCIA_ROUTE_ORIGINS: ReadonlyArray<RouteAnchor> = [
  { id: 'estacion_norte', label: 'Estación del Norte (València)', lat: 39.4671, lng: -0.3772 },
  { id: 'joaquin_sorolla', label: 'Estación AVE Joaquín Sorolla', lat: 39.4596, lng: -0.3821 },
  { id: 'ayuntamiento', label: 'Plaza del Ayuntamiento', lat: 39.4699, lng: -0.3763 },
  { id: 'universidades', label: 'Campus UPV / Tarongers', lat: 39.4812, lng: -0.3453 },
  { id: 'hospital_fe', label: 'Hospital La Fe', lat: 39.4429, lng: -0.3755 },
  { id: 'aeropuerto', label: 'Aeropuerto de València (Manises)', lat: 39.4893, lng: -0.4816 },
  { id: 'ciudad_artes', label: 'Ciudad de las Artes y las Ciencias', lat: 39.4549, lng: -0.3505 },
  { id: 'playa_malvarrosa', label: 'Playa de la Malvarrosa', lat: 39.4783, lng: -0.3249 },
];

const MODE_CONFIG: Record<
  TransportMode,
  {
    label: string;
    detourFactor: number;
    avgSpeedKmh: number;
    waitPenaltyMin: number;
    co2PerKmKg: number;
    gmapMode: string;
    osmEngine: string;
  }
> = {
  driving: {
    label: 'Coche',
    detourFactor: 1.28,
    avgSpeedKmh: 28,
    waitPenaltyMin: 3,
    co2PerKmKg: 0.145,
    gmapMode: 'driving',
    osmEngine: 'fossgis_osrm_car',
  },
  transit: {
    label: 'Transporte público',
    detourFactor: 1.35,
    avgSpeedKmh: 19,
    waitPenaltyMin: 7,
    co2PerKmKg: 0.041,
    gmapMode: 'transit',
    osmEngine: 'fossgis_osrm_car',
  },
  bicycling: {
    label: 'Bicicleta',
    detourFactor: 1.18,
    avgSpeedKmh: 15,
    waitPenaltyMin: 1,
    co2PerKmKg: 0,
    gmapMode: 'bicycling',
    osmEngine: 'fossgis_osrm_bike',
  },
  walking: {
    label: 'A pie',
    detourFactor: 1.15,
    avgSpeedKmh: 4.8,
    waitPenaltyMin: 0,
    co2PerKmKg: 0,
    gmapMode: 'walking',
    osmEngine: 'fossgis_osrm_foot',
  },
};

export function formatDurationMinutes(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes));
  if (safe < 60) return `${safe} min`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function estimateRoute(
  origin: GeoPoint,
  destination: GeoPoint,
  mode: TransportMode
): RouteEstimate {
  const cfg = MODE_CONFIG[mode];
  const straightDistanceKm = haversineDistanceKm(origin, destination);
  const estimatedDistanceKm = Math.round(straightDistanceKm * cfg.detourFactor * 10) / 10;

  // Suburban / intercity trips drive faster than dense city center
  const effectiveSpeed =
    mode === 'driving' && estimatedDistanceKm > 10
      ? 58
      : mode === 'transit' && estimatedDistanceKm > 12
      ? 32
      : cfg.avgSpeedKmh;

  const rawMinutes = (estimatedDistanceKm / effectiveSpeed) * 60 + cfg.waitPenaltyMin;
  const durationMinutes = Math.max(1, Math.round(rawMinutes));
  const co2Kg = Math.round(estimatedDistanceKm * cfg.co2PerKmKg * 100) / 100;

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=${cfg.gmapMode}`;
  const osmUrl = `https://www.openstreetmap.org/directions?engine=${cfg.osmEngine}&route=${origin.lat}%2C${origin.lng}%3B${destination.lat}%2C${destination.lng}`;

  return {
    mode,
    label: cfg.label,
    straightDistanceKm: Math.round(straightDistanceKm * 10) / 10,
    estimatedDistanceKm,
    durationMinutes,
    durationLabel: formatDurationMinutes(durationMinutes),
    co2Kg,
    googleMapsUrl,
    osmUrl,
  };
}

export function estimateAllModes(origin: GeoPoint, destination: GeoPoint): RouteEstimate[] {
  const modes: TransportMode[] = ['driving', 'transit', 'bicycling', 'walking'];
  return modes.map((mode) => estimateRoute(origin, destination, mode));
}
