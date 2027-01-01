export type AlquilerCercaOperation = 'alquiler' | 'venta';

export interface AlquilerCercaCriteria {
  operation: AlquilerCercaOperation;
  province: string;
  municipalityOrDistrict: string;
  rooms: string;
  minSqm: string;
  propertyTypes: string[];
  mustHaves: string[];
  maxPrice: string;
  timeline: string;
  name: string;
  contact: string;
  notes: string;
  onlyPrivateOwners: boolean;
  includeMustHavesInGoogle: boolean;
}

export interface PortalDefinition {
  id: string;
  name: string;
  domain: string;
  homeUrl: string;
  description: string;
  supportsDirectSearch?: boolean;
}

export const SPANISH_PROVINCES: readonly string[] = [
  'Álava',
  'Albacete',
  'Alicante',
  'Almería',
  'Asturias',
  'Ávila',
  'Badajoz',
  'Barcelona',
  'Burgos',
  'Cáceres',
  'Cádiz',
  'Cantabria',
  'Castellón',
  'Ceuta',
  'Ciudad Real',
  'Córdoba',
  'Cuenca',
  'Girona',
  'Granada',
  'Guadalajara',
  'Guipúzcoa',
  'Huelva',
  'Huesca',
  'Illes Balears',
  'Jaén',
  'La Coruña',
  'La Rioja',
  'Las Palmas',
  'León',
  'Lleida',
  'Lugo',
  'Madrid',
  'Málaga',
  'Melilla',
  'Murcia',
  'Navarra',
  'Ourense',
  'Palencia',
  'Pontevedra',
  'Salamanca',
  'Santa Cruz de Tenerife',
  'Segovia',
  'Sevilla',
  'Soria',
  'Tarragona',
  'Teruel',
  'Toledo',
  'Valencia',
  'Valladolid',
  'Vizcaya',
  'Zamora',
  'Zaragoza',
];

export const PROPERTY_TYPE_OPTIONS: readonly string[] = [
  'Piso',
  'Ático',
  'Dúplex',
  'Casa o chalet',
  'Estudio',
  'Habitación',
  'Amueblado',
  'Sin muebles',
];

export const MUST_HAVE_OPTIONS: readonly string[] = [
  'Ascensor',
  'Garaje',
  'Terraza o balcón',
  'Exterior',
  'Se admiten mascotas',
  'Amueblado',
  'Aire acondicionado',
  'Calefacción',
  'Gastos incluidos',
  'Larga temporada',
];

export const RENTAL_PORTALS: readonly PortalDefinition[] = [
  {
    id: 'idealista',
    name: 'Idealista',
    domain: 'idealista.com',
    homeUrl: 'https://www.idealista.com/',
    description:
      'El de mayor inventario en España. Si solo vas a mirar uno, este.',
    supportsDirectSearch: true,
  },
  {
    id: 'fotocasa',
    name: 'Fotocasa',
    domain: 'fotocasa.es',
    homeUrl: 'https://www.fotocasa.es/',
    description:
      'El segundo por volumen. Tiene anuncios que no están en Idealista, sobre todo de agencias locales.',
  },
  {
    id: 'pisos',
    name: 'pisos.com',
    domain: 'pisos.com',
    homeUrl: 'https://www.pisos.com/',
    description: 'Fuerte en obra nueva y en promotoras.',
  },
  {
    id: 'habitaclia',
    name: 'Habitaclia',
    domain: 'habitaclia.com',
    homeUrl: 'https://www.habitaclia.com/',
    description: 'Muy fuerte en Cataluña y Levante.',
  },
  {
    id: 'yaencontre',
    name: 'yaencontre',
    domain: 'yaencontre.com',
    homeUrl: 'https://www.yaencontre.com/',
    description: 'Buen inventario de agencias medianas.',
  },
  {
    id: 'milanuncios',
    name: 'Milanuncios',
    domain: 'milanuncios.com',
    homeUrl: 'https://www.milanuncios.com/',
    description:
      'Donde más particulares publican sin agencia. Más ruido, pero también menos comisión.',
  },
  {
    id: 'badi',
    name: 'Badi',
    domain: 'badi.com',
    homeUrl: 'https://badi.com/',
    description:
      'Habitaciones y pisos compartidos, sobre todo en grandes ciudades.',
  },
  {
    id: 'spotahome',
    name: 'Spotahome',
    domain: 'spotahome.com',
    homeUrl: 'https://www.spotahome.com/',
    description:
      'Alquiler de temporada y media estancia, con vídeo del piso y reserva en remoto.',
  },
];

export const DEFAULT_ALQUILER_CERCA_CRITERIA: AlquilerCercaCriteria = {
  operation: 'alquiler',
  province: 'Valencia',
  municipalityOrDistrict: 'Valencia',
  rooms: '3',
  minSqm: '70',
  propertyTypes: ['Piso'],
  mustHaves: ['Ascensor'],
  maxPrice: '1700',
  timeline: '',
  name: '',
  contact: '',
  notes: '',
  onlyPrivateOwners: false,
  includeMustHavesInGoogle: false,
};

function slugifySpanishLocation(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parsePositiveNumber(raw: string): number | null {
  const cleaned = raw.replace(',', '.').replace(/[^\d.]/g, '');
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function buildGoogleQueryForPortal(
  criteria: AlquilerCercaCriteria,
  portalDomain?: string
): string {
  const parts: string[] = [];

  if (portalDomain && portalDomain.trim()) {
    parts.push(`site:${portalDomain.trim()}`);
  }

  parts.push(criteria.operation === 'venta' ? 'venta' : 'alquiler');

  if (criteria.propertyTypes.length > 0) {
    parts.push(criteria.propertyTypes[0].toLowerCase());
  }

  const rooms = parsePositiveNumber(criteria.rooms);
  if (rooms !== null) {
    const rounded = Math.round(rooms);
    parts.push(`${rounded} ${rounded === 1 ? 'habitacion' : 'habitaciones'}`);
  }

  const minSqm = parsePositiveNumber(criteria.minSqm);
  if (minSqm !== null) {
    parts.push(`${Math.round(minSqm)} m2`);
  }

  if (criteria.includeMustHavesInGoogle && criteria.mustHaves.length > 0) {
    const selected = criteria.mustHaves
      .slice(0, 3)
      .map((item) => item.toLowerCase());
    parts.push(...selected);
  }

  if (criteria.onlyPrivateOwners) {
    parts.push('particular');
  }

  const muni = criteria.municipalityOrDistrict.trim();
  const prov = criteria.province.trim();
  if (muni) {
    parts.push(muni);
  }
  if (prov && prov.toLowerCase() !== muni.toLowerCase()) {
    parts.push(prov);
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function buildGoogleSearchUrl(query: string): string {
  const clean = query.trim();
  return `https://www.google.com/search?q=${encodeURIComponent(clean)}`;
}

export function buildIdealistaDirectUrl(criteria: AlquilerCercaCriteria): string {
  const opSlug =
    criteria.operation === 'venta' ? 'venta-viviendas' : 'alquiler-viviendas';
  const provinceSlug = slugifySpanishLocation(criteria.province || 'valencia');
  if (!provinceSlug) {
    return `https://www.idealista.com/${opSlug}/`;
  }
  return `https://www.idealista.com/${opSlug}/${provinceSlug}-provincia/`;
}

export function buildInquiryMessage(criteria: AlquilerCercaCriteria): string {
  const opLabel = criteria.operation === 'venta' ? 'comprar' : 'alquilar';
  const typeLabel =
    criteria.propertyTypes.length > 0
      ? criteria.propertyTypes[0].toLowerCase()
      : 'piso';

  const muni = criteria.municipalityOrDistrict.trim();
  const prov = criteria.province.trim();
  let location = prov || 'tu zona';
  if (muni && prov && muni.toLowerCase() !== prov.toLowerCase()) {
    location = `${muni} (${prov})`;
  } else if (muni) {
    location = muni;
  }

  const lines: string[] = [
    'Buenos días,',
    '',
    `Estoy buscando ${typeLabel} para ${opLabel} en ${location}.`,
  ];

  const needDetails: string[] = [];
  const maxPrice = parsePositiveNumber(criteria.maxPrice);
  if (maxPrice !== null) {
    const formatted = Math.round(maxPrice).toLocaleString('es-ES');
    needDetails.push(
      criteria.operation === 'venta'
        ? `hasta ${formatted} €`
        : `hasta ${formatted} € al mes`
    );
  }
  const rooms = parsePositiveNumber(criteria.rooms);
  if (rooms !== null) {
    const rounded = Math.round(rooms);
    needDetails.push(`${rounded} ${rounded === 1 ? 'habitación' : 'habitaciones'}`);
  }
  const sqm = parsePositiveNumber(criteria.minSqm);
  if (sqm !== null) {
    needDetails.push(`mínimo ${Math.round(sqm)} m²`);
  }
  if (needDetails.length > 0) {
    lines.push(`Lo que necesito: ${needDetails.join(', ')}.`);
  }

  if (criteria.mustHaves.length > 0) {
    lines.push(
      `Me importa especialmente que tenga: ${criteria.mustHaves
        .map((m) => m.toLowerCase())
        .join(', ')}.`
    );
  }

  const timeline = criteria.timeline.trim();
  if (timeline) {
    lines.push(`Plazo previsto: ${timeline}.`);
  }

  const notes = criteria.notes.trim();
  if (notes) {
    lines.push(notes);
  }

  lines.push('');
  lines.push(
    criteria.operation === 'venta'
      ? '¿Sigue disponible o tienes algún inmueble similar en cartera? Si me confirmáis, podría concertar una visita esta misma semana.'
      : '¿Tenéis algo que encaje ahora mismo, o algo que vaya a entrar en cartera en las próximas semanas? Si me confirmáis disponibilidad, puedo visitarlo esta misma semana.'
  );

  const signatureParts = [criteria.name.trim(), criteria.contact.trim()].filter(Boolean);
  if (signatureParts.length > 0) {
    lines.push('');
    lines.push(`Un saludo,\n${signatureParts.join(' · ')}`);
  } else {
    lines.push('');
    lines.push('Gracias y un saludo.');
  }

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildMailtoShareUrl(
  criteria: AlquilerCercaCriteria,
  message: string
): string {
  const op = criteria.operation === 'venta' ? 'compra' : 'alquiler';
  const loc = criteria.municipalityOrDistrict.trim() || criteria.province.trim() || 'vivienda';
  const subject = `Interés en ${op} de vivienda en ${loc}`;
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

export function calculateAffordability(input: {
  netIncome: number;
  otherMonthlyDebts: number;
  maxEffortPct: number;
}): {
  disposableBase: number;
  recommendedMaxRent: number;
  leftoverAfterRent: number;
  clampedEffortPct: number;
} {
  const safeIncome = Math.max(0, Number.isFinite(input.netIncome) ? input.netIncome : 0);
  const safeDebts = Math.max(
    0,
    Number.isFinite(input.otherMonthlyDebts) ? input.otherMonthlyDebts : 0
  );
  const clampedEffortPct = Math.min(
    60,
    Math.max(10, Number.isFinite(input.maxEffortPct) ? input.maxEffortPct : 35)
  );
  const disposableBase = Math.max(0, safeIncome - safeDebts);
  const recommendedMaxRent = Math.round(disposableBase * (clampedEffortPct / 100));
  const leftoverAfterRent = Math.max(0, Math.round(disposableBase - recommendedMaxRent));

  return {
    disposableBase: Math.round(disposableBase),
    recommendedMaxRent,
    leftoverAfterRent,
    clampedEffortPct,
  };
}

export function calculateMoveInCost(input: {
  monthlyRent: number;
  depositMonths: number;
  extraGuaranteeMonths: number;
  setupCosts: number;
}): {
  firstMonth: number;
  legalDeposit: number;
  extraGuarantee: number;
  setupCosts: number;
  totalInitial: number;
} {
  const safeRent = Math.max(0, Number.isFinite(input.monthlyRent) ? input.monthlyRent : 0);
  const safeDeposit = Math.min(
    2,
    Math.max(0, Number.isFinite(input.depositMonths) ? input.depositMonths : 1)
  );
  const safeExtra = Math.min(
    4,
    Math.max(0, Number.isFinite(input.extraGuaranteeMonths) ? input.extraGuaranteeMonths : 0)
  );
  const safeSetup = Math.max(0, Number.isFinite(input.setupCosts) ? input.setupCosts : 0);

  const firstMonth = Math.round(safeRent);
  const legalDeposit = Math.round(safeRent * safeDeposit);
  const extraGuarantee = Math.round(safeRent * safeExtra);
  const setupCosts = Math.round(safeSetup);
  const totalInitial = firstMonth + legalDeposit + extraGuarantee + setupCosts;

  return {
    firstMonth,
    legalDeposit,
    extraGuarantee,
    setupCosts,
    totalInitial,
  };
}
