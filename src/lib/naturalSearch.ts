import type { PropertyType } from '../types';

export interface ParsedNaturalSearch {
  rawQuery: string;
  operation: 'Alquiler' | 'Venta' | null;
  propertyType: PropertyType | null;
  city: string | null;
  neighborhood: string | null;
  minAreaSqm: number | null;
  maxPrice: number | null;
  minRooms: number | null;
  features: string[];
  summaryChips: string[];
}

export interface SavedNaturalSearchEntry {
  query: string;
  operation: 'Alquiler' | 'Venta';
  summary: string;
  savedAt: string;
}

const LAST_SEARCH_KEY = 'rastreapisos_last_natural_search_v1';

const KNOWN_NEIGHBORHOODS: ReadonlyArray<{ pattern: RegExp; canonical: string; city: string }> = [
  { pattern: /\b(ruzafa|russafa)\b/i, canonical: 'Russafa', city: 'València' },
  { pattern: /\bbenimaclet\b/i, canonical: 'Benimaclet', city: 'València' },
  { pattern: /\b(cabanyal|cabañal|canyamelar)\b/i, canonical: 'El Cabanyal', city: 'València' },
  { pattern: /\bmalvarrosa\b/i, canonical: 'Playa de la Malvarrosa', city: 'València' },
  { pattern: /\baiora|ayora\b/i, canonical: 'Aiora', city: 'València' },
  { pattern: /\bpatraix\b/i, canonical: 'Patraix', city: 'València' },
  { pattern: /\bmalilla\b/i, canonical: 'Malilla', city: 'València' },
  { pattern: /\bmestalla\b/i, canonical: 'Mestalla', city: 'València' },
  { pattern: /\bel carme|el carmen\b/i, canonical: 'El Carme', city: 'València' },
  { pattern: /\bgran via|gran vía\b/i, canonical: 'Gran Via', city: 'València' },
  { pattern: /\bpla del remei\b/i, canonical: 'El Pla del Remei', city: 'València' },
  { pattern: /\barrancapins\b/i, canonical: 'Arrancapins', city: 'València' },
  { pattern: /\bbenicalap\b/i, canonical: 'Benicalap', city: 'València' },
  { pattern: /\bnou moles\b/i, canonical: 'Nou Moles', city: 'València' },
  { pattern: /\btorrefiel\b/i, canonical: 'Torrefiel', city: 'València' },
  { pattern: /\bmonteolivete\b/i, canonical: 'Monteolivete', city: 'València' },
  { pattern: /\bl'?amistat\b/i, canonical: "L'Amistat", city: 'València' },
  { pattern: /\bciutat jardi|ciudad jardin\b/i, canonical: 'Ciutat Jardí', city: 'València' },
];

const KNOWN_CITIES: ReadonlyArray<{ pattern: RegExp; canonical: string }> = [
  { pattern: /\b(valencia|valència)\b/i, canonical: 'València' },
  { pattern: /\bgandia|gandía\b/i, canonical: 'Gandia' },
  { pattern: /\btorrent|torrente\b/i, canonical: 'Torrent' },
  { pattern: /\bpaterna\b/i, canonical: 'Paterna' },
  { pattern: /\bburjassot\b/i, canonical: 'Burjassot' },
  { pattern: /\bmislata\b/i, canonical: 'Mislata' },
  { pattern: /\bsagunto|puerto de sagunto\b/i, canonical: 'Sagunto' },
  { pattern: /\bcullera\b/i, canonical: 'Cullera' },
  { pattern: /\balzira\b/i, canonical: 'Alzira' },
  { pattern: /\boliva\b/i, canonical: 'Oliva-Playa de Oliva' },
  { pattern: /\bxativa|xàtiva|jativa\b/i, canonical: 'Xàtiva' },
  { pattern: /\bsueca\b/i, canonical: 'Sueca' },
  { pattern: /\bmanises\b/i, canonical: 'Manises' },
  { pattern: /\balboraya\b/i, canonical: 'Alboraya' },
  { pattern: /\bmoncada\b/i, canonical: 'Moncada' },
  { pattern: /\bmadrid\b/i, canonical: 'Madrid' },
  { pattern: /\bbarcelona\b/i, canonical: 'Barcelona' },
  { pattern: /\balicante\b/i, canonical: 'Alicante' },
];

function stripAccents(raw: string): string {
  return raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function parseNaturalSearchQuery(
  rawQuery: string,
  fallbackOperation: 'Alquiler' | 'Venta' | null = null
): ParsedNaturalSearch {
  const cleaned = rawQuery.trim();
  const normalized = stripAccents(cleaned.toLowerCase());

  let operation: 'Alquiler' | 'Venta' | null = fallbackOperation;
  if (/\b(compra|comprar|venta|en venta|vender)\b/i.test(normalized)) {
    operation = 'Venta';
  } else if (/\b(alquiler|alquilar|en alquiler|renta)\b/i.test(normalized)) {
    operation = 'Alquiler';
  }

  let propertyType: PropertyType | null = null;
  if (/\b(habitacion|habitaciones|cuarto|compartir)\b/i.test(normalized)) {
    propertyType = 'Habitación';
  } else if (/\b(atico|aticos)\b/i.test(normalized)) {
    propertyType = 'Ático';
  } else if (/\b(estudio|estudios|loft)\b/i.test(normalized)) {
    propertyType = 'Estudio';
  } else if (/\b(piso|pisos|vivienda|apartamento|casa)\b/i.test(normalized)) {
    propertyType = 'Piso';
  }

  let neighborhood: string | null = null;
  let city: string | null = null;

  for (const nb of KNOWN_NEIGHBORHOODS) {
    if (nb.pattern.test(normalized) || nb.pattern.test(cleaned)) {
      neighborhood = nb.canonical;
      city = nb.city;
      break;
    }
  }

  if (!city) {
    for (const c of KNOWN_CITIES) {
      if (c.pattern.test(normalized) || c.pattern.test(cleaned)) {
        city = c.canonical;
        break;
      }
    }
  }

  // Area: e.g. "80 m2", "80m²", "desde 95 metros"
  let minAreaSqm: number | null = null;
  const areaMatch = normalized.match(/(\d{2,3})\s*(?:m²|m2\b|metros\b|mts\b)/i);
  if (areaMatch) {
    const val = Number(areaMatch[1]);
    if (val >= 15 && val <= 500) {
      minAreaSqm = val;
    }
  }

  // Price: e.g. "hasta 950 €", "menos de 200.000€", "max 250k", "1200 euros"
  let maxPrice: number | null = null;
  const kMatch = normalized.match(
    /(?:hasta|max(?:imo)?|menos de|por debajo de)?\s*(\d{2,4})\s*k\b/i
  );
  const euroMatch = normalized.match(
    /(?:hasta|max(?:imo)?|menos de|por debajo de|presupuesto)?\s*(\d{1,3}(?:[.,]\d{3})|\d{3,7})\s*(?:€|eur\b|euros?\b)/i
  );
  if (kMatch && Number(kMatch[1]) >= 20) {
    maxPrice = Number(kMatch[1]) * 1000;
  } else if (euroMatch) {
    const numStr = euroMatch[1].replace(/[.,]/g, '');
    const parsed = Number(numStr);
    if (parsed >= 150 && parsed <= 5000000) {
      maxPrice = parsed;
    }
  }

  // Bedrooms: e.g. "3 habitaciones", "2 habs", "2 dormitorios"
  let minRooms: number | null = null;
  const roomMatch = normalized.match(
    /\b([1-6])\s*(?:hab(?:itacion(?:es)?|s)?|dorm(?:itorio(?:s)?)?)\b/i
  );
  if (roomMatch) {
    minRooms = Number(roomMatch[1]);
  }

  const features: string[] = [];
  if (/\bterraza\b/i.test(normalized)) features.push('Terraza');
  if (/\bascensor\b/i.test(normalized)) features.push('Ascensor');
  if (/\bamueblado|amueblada\b/i.test(normalized)) features.push('Amueblado');
  if (/\bgaraje|parking|plaza\b/i.test(normalized)) features.push('Garaje');
  if (/\bpiscina\b/i.test(normalized)) features.push('Piscina');
  if (/\bbalcon\b/i.test(normalized)) features.push('Balcón');
  if (/\baire acondicionado|a\/c|climatizacion\b/i.test(normalized)) {
    features.push('Aire acondicionado');
  }

  const summaryChips: string[] = [];
  if (operation) summaryChips.push(operation);
  if (propertyType) summaryChips.push(propertyType);
  if (neighborhood) summaryChips.push(neighborhood);
  else if (city) summaryChips.push(city);
  if (minAreaSqm) summaryChips.push(`≥ ${minAreaSqm} m²`);
  if (minRooms) summaryChips.push(`${minRooms}+ hab.`);
  if (maxPrice) summaryChips.push(`≤ ${maxPrice.toLocaleString('es-ES')} €`);
  for (const f of features) summaryChips.push(f);

  return {
    rawQuery: cleaned,
    operation,
    propertyType,
    city,
    neighborhood,
    minAreaSqm,
    maxPrice,
    minRooms,
    features,
    summaryChips,
  };
}

export function loadLastNaturalSearch(): SavedNaturalSearchEntry | null {
  try {
    const raw = window.localStorage.getItem(LAST_SEARCH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedNaturalSearchEntry>;
    if (typeof parsed.query === 'string' && parsed.query.trim()) {
      return {
        query: parsed.query.trim(),
        operation: parsed.operation === 'Venta' ? 'Venta' : 'Alquiler',
        summary: typeof parsed.summary === 'string' ? parsed.summary : parsed.query.trim(),
        savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLastNaturalSearch(entry: SavedNaturalSearchEntry): void {
  try {
    window.localStorage.setItem(LAST_SEARCH_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function isAgencySuspectAdvertiser(advertiserName?: string): boolean {
  if (!advertiserName) return false;
  const n = stripAccents(advertiserName.toLowerCase()).trim();
  return (
    /\binmo[a-z0-9]*/.test(n) ||
    /[a-z0-9]+group\b/.test(n) ||
    /\b(real estate|fincas|grupo|group|gestion|gestiones|agencia|soluciones|solutions|servicios|consultoria|asesoria|asesores|broker|properties|propiedades|bienes raices|inmueble|inmuebles|viviendas|homes|estates|flats|rooms|roomia|room rent|finance|capital|inversion|inversiones|holding|holdings|business|arquitectos|sl|s\.l\.|slu|s\.l\.u\.|sa|s\.a\.)\b/.test(
      n
    )
  );
}
