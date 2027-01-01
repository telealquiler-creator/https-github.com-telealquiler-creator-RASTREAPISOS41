import type { PropertyListing, PropertyType } from '../types';
import { isSaleListing } from './listingFilters';

export type PropertyCondition =
  | 'a_reformar'
  | 'buen_estado'
  | 'reformado'
  | 'obra_nueva';

export interface ValuationExtras {
  hasElevator: boolean;
  hasTerrace: boolean;
  hasBalcony: boolean;
  hasParking: boolean;
  hasAirConditioning: boolean;
  hasPool: boolean;
  isFurnished: boolean;
}

export interface ValuationInput {
  city: string;
  neighborhood: string;
  propertyType: PropertyType;
  areaSqm: number;
  rooms: number;
  bathrooms: number;
  condition: PropertyCondition;
  extras: ValuationExtras;
}

export interface ValuationRange {
  min: number;
  estimated: number;
  max: number;
  pricePerSqm: number;
  sampleCount: number;
  scopeLabel: string;
}

export interface ValuationResult {
  sale: ValuationRange;
  rent: ValuationRange;
  grossYieldPct: number;
  conditionFactor: number;
  extrasBonusPct: number;
  comparablesSale: PropertyListing[];
  comparablesRent: PropertyListing[];
}

export const CONDITION_OPTIONS: ReadonlyArray<{
  value: PropertyCondition;
  label: string;
  description: string;
  factor: number;
}> = [
  {
    value: 'a_reformar',
    label: 'A reformar',
    description: 'Necesita actualización integral de cocina, baños o instalaciones.',
    factor: 0.84,
  },
  {
    value: 'buen_estado',
    label: 'Buen estado',
    description: 'Listo para entrar a vivir con mantenimiento correcto.',
    factor: 1.0,
  },
  {
    value: 'reformado',
    label: 'Reformado',
    description: 'Reforma reciente, buenas calidades y carpintería actualizada.',
    factor: 1.12,
  },
  {
    value: 'obra_nueva',
    label: 'Obra nueva',
    description: 'Estreno o menos de 5 años, alta eficiencia energética.',
    factor: 1.22,
  },
];

function normalizeText(value?: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

export function computeExtrasBonusPct(extras: ValuationExtras): number {
  let pct = 0;
  if (extras.hasElevator) pct += 5;
  if (extras.hasTerrace) pct += 6;
  if (extras.hasBalcony) pct += 2;
  if (extras.hasParking) pct += 5;
  if (extras.hasAirConditioning) pct += 2.5;
  if (extras.hasPool) pct += 4.5;
  if (extras.isFurnished) pct += 2;
  return Math.min(20, pct);
}

function pickComparables(
  pool: PropertyListing[],
  input: ValuationInput,
  saleMode: boolean
): { items: PropertyListing[]; scopeLabel: string } {
  const byOp = pool.filter((l) => isSaleListing(l) === saleMode && l.price > 0 && l.areaSqm >= 10);
  const sameType = byOp.filter((l) => l.type === input.propertyType);
  const baseOp = sameType.length >= 4 ? sameType : byOp;

  const targetNb = normalizeText(input.neighborhood);
  const targetCity = normalizeText(input.city);

  if (targetNb) {
    const nbMatches = baseOp.filter(
      (l) =>
        normalizeText(l.neighborhood) === targetNb ||
        normalizeText(l.neighborhood).includes(targetNb)
    );
    if (nbMatches.length >= 3) {
      return { items: nbMatches, scopeLabel: input.neighborhood };
    }
  }

  if (targetCity) {
    const cityMatches = baseOp.filter(
      (l) =>
        normalizeText(l.city) === targetCity ||
        normalizeText(l.city).includes(targetCity)
    );
    if (cityMatches.length >= 3) {
      return { items: cityMatches, scopeLabel: input.city };
    }
  }

  return {
    items: baseOp,
    scopeLabel: 'Media general del catálogo',
  };
}

function buildRangeFromComparables(
  items: PropertyListing[],
  scopeLabel: string,
  input: ValuationInput,
  conditionFactor: number,
  extrasBonusPct: number,
  saleMode: boolean
): ValuationRange {
  const area = Math.max(15, Math.min(600, input.areaSqm || 75));
  const fallbackPerSqm = saleMode ? 2450 : 12.2;

  const validRates = items
    .map((l) => l.price / Math.max(10, l.areaSqm))
    .filter((rate) =>
      saleMode
        ? rate >= 450 && rate <= 12000
        : rate >= 4 && rate <= 45
    );

  const basePerSqm = validRates.length > 0 ? median(validRates) : fallbackPerSqm;

  // Mild size elasticity: smaller units have slightly higher €/m²
  const sizeFactor =
    area <= 45 ? 1.12 : area <= 70 ? 1.04 : area >= 150 ? 0.92 : area >= 120 ? 0.96 : 1.0;

  // Mild bathroom adjustment for larger flats
  const bathBonus = input.bathrooms >= 3 ? 0.04 : input.bathrooms === 2 ? 0.02 : 0;

  const adjustedPerSqm =
    basePerSqm * conditionFactor * sizeFactor * (1 + extrasBonusPct / 100 + bathBonus);

  const rawEstimated = adjustedPerSqm * area;
  const spread = validRates.length >= 12 ? 0.09 : validRates.length >= 5 ? 0.12 : 0.15;

  const roundStep = saleMode ? 1000 : 10;
  const roundVal = (n: number) => Math.max(roundStep, Math.round(n / roundStep) * roundStep);

  const estimated = roundVal(rawEstimated);
  const min = roundVal(rawEstimated * (1 - spread));
  const max = roundVal(rawEstimated * (1 + spread));

  return {
    min,
    estimated,
    max,
    pricePerSqm: Math.round(adjustedPerSqm * (saleMode ? 1 : 10)) / (saleMode ? 1 : 10),
    sampleCount: validRates.length,
    scopeLabel,
  };
}

export function calculatePropertyValuation(
  listings: PropertyListing[],
  input: ValuationInput
): ValuationResult {
  const conditionEntry =
    CONDITION_OPTIONS.find((opt) => opt.value === input.condition) ?? CONDITION_OPTIONS[1];
  const extrasBonusPct = computeExtrasBonusPct(input.extras);

  const saleComp = pickComparables(listings, input, true);
  const rentComp = pickComparables(listings, input, false);

  const sale = buildRangeFromComparables(
    saleComp.items,
    saleComp.scopeLabel,
    input,
    conditionEntry.factor,
    extrasBonusPct,
    true
  );

  // For rooms, rent uses flat comparison; for whole units condition has slightly softer impact
  const rentCondFactor = 1 + (conditionEntry.factor - 1) * 0.65;
  const rent = buildRangeFromComparables(
    rentComp.items,
    rentComp.scopeLabel,
    input,
    rentCondFactor,
    extrasBonusPct * 0.75,
    false
  );

  const grossYieldPct =
    sale.estimated > 0
      ? Math.round(((rent.estimated * 12) / sale.estimated) * 1000) / 10
      : 0;

  const sortByArea = (arr: PropertyListing[]) =>
    [...arr]
      .sort(
        (a, b) =>
          Math.abs(a.areaSqm - input.areaSqm) - Math.abs(b.areaSqm - input.areaSqm)
      )
      .slice(0, 3);

  return {
    sale,
    rent,
    grossYieldPct,
    conditionFactor: conditionEntry.factor,
    extrasBonusPct,
    comparablesSale: sortByArea(saleComp.items),
    comparablesRent: sortByArea(rentComp.items),
  };
}

export interface NeighborhoodProfile {
  id: string;
  neighborhood: string;
  city: string;
  province: string;
  totalCount: number;
  saleCount: number;
  rentCount: number;
  avgSalePrice: number | null;
  avgRentPrice: number | null;
  avgSalePerSqm: number | null;
  avgRentPerSqm: number | null;
  avgAreaSqm: number | null;
  grossYieldPct: number | null;
  transportHint: string;
  lifestyleHint: string;
  servicesHint: string;
}

const NEIGHBORHOOD_META: Record<
  string,
  { transport: string; lifestyle: string; services: string }
> = {
  russafa: {
    transport: 'Metro L10, Xàtiva (L3/L5/L9), EMT 6/7/8/14',
    lifestyle: 'Gastronomía, terrazas, vida cultural y calles peatonales',
    services: 'Mercado de Ruzafa, centros de salud, colegios y gimnasios',
  },
  ruzafa: {
    transport: 'Metro L10, Xàtiva (L3/L5/L9), EMT 6/7/8/14',
    lifestyle: 'Gastronomía, terrazas, vida cultural y calles peatonales',
    services: 'Mercado de Ruzafa, centros de salud, colegios y gimnasios',
  },
  benimaclet: {
    transport: 'Metro L3/L9 y tranvía L4/L6 directo a universidades',
    lifestyle: 'Ambiente joven, plazas tranquilas y carril bici',
    services: 'Supermercados de proximidad, huerta y centros deportivos',
  },
  aiora: {
    transport: 'Metro Ayora (L5/L7) a 10 min del centro y de la playa',
    lifestyle: 'Barrio residencial bien conectado y parques familiares',
    services: 'Farmacias, comercios locales, colegios y centro cívico',
  },
  'el cabanyal': {
    transport: 'Tranvía L4/L6/L8 y cercanías Cabañal',
    lifestyle: 'Cercanía al mar, casas modernistas y paseo marítimo',
    services: 'Mercado del Cabanyal, instalaciones náuticas y restauración',
  },
  patraix: {
    transport: 'Metro Patraix (L1/L2/L7) y varias líneas EMT',
    lifestyle: 'Tranquilo, familiar y con plaza central histórica',
    services: 'Hospital Peset, colegios concertados y zonas verdes',
  },
  malilla: {
    transport: 'Líneas EMT directas al centro y acceso rápido V-30',
    lifestyle: 'Zona residencial moderna con grandes parques nuevos',
    services: 'Hospital La Fe, supermercados amplios y pistas deportivas',
  },
  'nou moles': {
    transport: 'Metro Avinguda del Cid / Nou d’Octubre (L3/L5/L9)',
    lifestyle: 'Barrio tradicional junto al Jardín del Turia',
    services: 'Comercio diario, ambulatorio y conexión rápida al centro',
  },
  mestalla: {
    transport: 'Metro Aragón (L5/L7) y Facultats (L3/L9)',
    lifestyle: 'Residencial consolidado, cercano a río y universidades',
    services: 'Clínicas, colegios, restaurantes y gran oferta comercial',
  },
};

export function computeNeighborhoodProfiles(
  listings: PropertyListing[],
  minListings = 8
): NeighborhoodProfile[] {
  const buckets = new Map<
    string,
    {
      neighborhood: string;
      city: string;
      province: string;
      items: PropertyListing[];
    }
  >();

  for (const l of listings) {
    const nb = (l.neighborhood || '').trim();
    const city = (l.city || '').trim();
    if (!nb || nb.toLowerCase() === 'zona sin especificar' || !city) continue;
    const key = `${normalizeText(city)}::${normalizeText(nb)}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.items.push(l);
    } else {
      buckets.set(key, {
        neighborhood: nb,
        city,
        province: l.province || 'Valencia',
        items: [l],
      });
    }
  }

  const profiles: NeighborhoodProfile[] = [];
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.items.length < minListings) continue;
    const saleItems = bucket.items.filter((l) => isSaleListing(l) && l.price > 0);
    const rentItems = bucket.items.filter((l) => !isSaleListing(l) && l.price > 0);

    const avgSalePrice =
      saleItems.length > 0
        ? Math.round(saleItems.reduce((s, l) => s + l.price, 0) / saleItems.length)
        : null;
    const avgRentPrice =
      rentItems.length > 0
        ? Math.round(rentItems.reduce((s, l) => s + l.price, 0) / rentItems.length)
        : null;

    const salePerSqmVals = saleItems
      .filter((l) => l.areaSqm >= 15)
      .map((l) => l.price / l.areaSqm)
      .filter((r) => r >= 450 && r <= 12000);
    const rentPerSqmVals = rentItems
      .filter((l) => l.areaSqm >= 15 && l.type !== 'Habitación')
      .map((l) => l.price / l.areaSqm)
      .filter((r) => r >= 4 && r <= 45);

    const avgSalePerSqm =
      salePerSqmVals.length > 0 ? Math.round(median(salePerSqmVals)) : null;
    const avgRentPerSqm =
      rentPerSqmVals.length > 0
        ? Math.round(median(rentPerSqmVals) * 10) / 10
        : null;

    const areaVals = bucket.items.filter((l) => l.areaSqm >= 10).map((l) => l.areaSqm);
    const avgAreaSqm =
      areaVals.length > 0
        ? Math.round(areaVals.reduce((s, n) => s + n, 0) / areaVals.length)
        : null;

    const grossYieldPct =
      avgSalePrice && avgRentPrice && avgSalePrice > 0
        ? Math.round(((avgRentPrice * 12) / avgSalePrice) * 1000) / 10
        : null;

    const nbKey = normalizeText(bucket.neighborhood);
    const meta = NEIGHBORHOOD_META[nbKey] ?? {
      transport: `Conexiones de autobús y red urbana de ${bucket.city}`,
      lifestyle: 'Entorno residencial con actividad local y servicios diarios',
      services: 'Comercios de proximidad, farmacias, centros educativos y parques',
    };

    profiles.push({
      id: key,
      neighborhood: bucket.neighborhood,
      city: bucket.city,
      province: bucket.province,
      totalCount: bucket.items.length,
      saleCount: saleItems.length,
      rentCount: rentItems.length,
      avgSalePrice,
      avgRentPrice,
      avgSalePerSqm,
      avgRentPerSqm,
      avgAreaSqm,
      grossYieldPct,
      transportHint: meta.transport,
      lifestyleHint: meta.lifestyle,
      servicesHint: meta.services,
    });
  }

  return profiles.sort((a, b) => b.totalCount - a.totalCount);
}
