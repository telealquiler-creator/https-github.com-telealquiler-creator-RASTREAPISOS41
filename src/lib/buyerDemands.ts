import type { PropertyListing, PropertyType } from '../types';
import { isSaleListing } from './listingFilters';

export type DemandOperation = 'Alquiler' | 'Venta' | 'Habitación';
export type DemandSortKey = 'recent' | 'matches' | 'budget-desc' | 'budget-asc';

export interface BuyerDemandRecord {
  id: string;
  refCode?: string;
  authorName: string;
  operation: DemandOperation;
  propertyType: PropertyType;
  city: string;
  province?: string;
  neighborhood: string;
  minBudget?: number;
  maxBudget: number;
  minAreaSqm: number;
  minRooms: number;
  solvencyNote: string;
  message: string;
  contactPhone?: string;
  contactEmail?: string;
  createdAt: string; // ISO
  lat?: number;
  lng?: number;
  verified?: boolean;
  isSeed?: boolean;
}

export interface BuyerDemandFilters {
  operation: 'Todas' | DemandOperation;
  query: string;
  minBudgetFilter?: string;
  maxBudgetFilter: string;
  minRoomsFilter?: number;
  propertyType: 'Todos' | PropertyType;
}

export interface SellerQuickMatchInput {
  operation: DemandOperation;
  zone: string;
  price: number;
  rooms: number;
}

export interface ZoneDemandStat {
  key: string;
  label: string;
  city: string;
  count: number;
  buyCount: number;
  rentCount: number;
  roomCount: number;
  lat: number;
  lng: number;
}

const STORAGE_KEY = 'rastreapisos_buyer_demands_v2';
const LEGACY_STORAGE_KEY = 'rastreapisos_buyer_demands_v1';

export const DEMAND_OPERATION_META: Record<
  DemandOperation,
  {
    shortLabel: string;
    longLabel: string;
    roleBadge: string;
    verbLabel: string;
    colorHex: string;
    softBgClass: string;
    borderClass: string;
    textClass: string;
    tileBgClass: string;
    priceSuffix: string;
  }
> = {
  Venta: {
    shortLabel: 'Compra',
    longLabel: 'Compradores de vivienda',
    roleBadge: 'Comprador activo',
    verbLabel: 'Busca comprar',
    colorHex: '#ff4d36',
    softBgClass: 'bg-[#fff3f1]',
    borderClass: 'border-[#ffcdc6]',
    textClass: 'text-[#c8321e]',
    tileBgClass: 'bg-[#06143d]',
    priceSuffix: '',
  },
  Alquiler: {
    shortLabel: 'Alquiler vivienda',
    longLabel: 'Inquilinos que buscan vivienda',
    roleBadge: 'Inquilino activo',
    verbLabel: 'Busca alquilar',
    colorHex: '#0b7a4b',
    softBgClass: 'bg-[#ecfdf5]',
    borderClass: 'border-[#bbf7d0]',
    textClass: 'text-[#065f46]',
    tileBgClass: 'bg-[#0b5e3b]',
    priceSuffix: '/mes',
  },
  Habitación: {
    shortLabel: 'Habitación',
    longLabel: 'Inquilinos que buscan habitación',
    roleBadge: 'Busca habitación',
    verbLabel: 'Busca habitación',
    colorHex: '#0073b7',
    softBgClass: 'bg-[#eff6ff]',
    borderClass: 'border-[#bfdbfe]',
    textClass: 'text-[#075985]',
    tileBgClass: 'bg-[#0c4a6e]',
    priceSuffix: '/mes',
  },
};

export const SEED_BUYER_DEMANDS: ReadonlyArray<BuyerDemandRecord> = [
  {
    id: 'dem-seed-1',
    refCode: 'DEM-VAL-941',
    authorName: 'Lucía y Martín',
    operation: 'Alquiler',
    propertyType: 'Piso',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Russafa',
    minBudget: 800,
    maxBudget: 1150,
    minAreaSqm: 70,
    minRooms: 2,
    solvencyNote: '2 contratos indefinidos · ingresos conjuntos 3.900 €/mes',
    message:
      'Buscamos piso luminoso con balcón o terraza para larga estancia en Russafa o alrededores. Sin mascotas ni fumadores, listos para visitar esta semana.',
    contactEmail: 'busqueda.lucia@example.com',
    createdAt: '2026-12-30T10:30:00.000Z',
    lat: 39.4618,
    lng: -0.3712,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-2',
    refCode: 'DEM-VAL-938',
    authorName: 'Carlos M.',
    operation: 'Venta',
    propertyType: 'Piso',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Patraix',
    minBudget: 175000,
    maxBudget: 245000,
    minAreaSqm: 85,
    minRooms: 3,
    solvencyNote: 'Financiación pre-aprobada · entrada del 25% lista',
    message:
      'Compro directamente a particular. Busco vivienda exterior con ascensor, aunque requiera actualización de cocina o baño. Cierre ágil.',
    contactEmail: 'carlos.compra@example.com',
    createdAt: '2026-12-30T08:15:00.000Z',
    lat: 39.4596,
    lng: -0.3915,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-3',
    refCode: 'DEM-VAL-935',
    authorName: 'Sofía P.',
    operation: 'Habitación',
    propertyType: 'Habitación',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Benimaclet',
    minBudget: 320,
    maxBudget: 460,
    minAreaSqm: 12,
    minRooms: 1,
    solvencyNote: 'Estudiante de máster UPV · aval familiar',
    message:
      'Necesito habitación luminosa con escritorio y buena conexión de metro o tranvía hacia UPV/UV. Convivencia tranquila y entrada en febrero.',
    contactEmail: 'sofia.valencia@example.com',
    createdAt: '2026-12-29T19:00:00.000Z',
    lat: 39.4857,
    lng: -0.3585,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-4',
    refCode: 'DEM-TOR-927',
    authorName: 'Familia Navarro',
    operation: 'Venta',
    propertyType: 'Ático',
    city: 'Torrent',
    province: 'Valencia',
    neighborhood: 'Avenida al Vedat',
    minBudget: 210000,
    maxBudget: 295000,
    minAreaSqm: 100,
    minRooms: 3,
    solvencyNote: 'Venta previa cerrada · hipoteca baja pre-autorizada',
    message:
      'Buscamos ático o piso con amplia terraza y plaza de garaje en finca cuidada cerca del metro. Trato directo con propietarios.',
    contactEmail: 'navarro.familia@example.com',
    createdAt: '2026-12-29T14:20:00.000Z',
    lat: 39.4368,
    lng: -0.4662,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-5',
    refCode: 'DEM-VAL-919',
    authorName: 'Elena R.',
    operation: 'Alquiler',
    propertyType: 'Estudio',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'El Cabanyal',
    minBudget: 650,
    maxBudget: 860,
    minAreaSqm: 40,
    minRooms: 1,
    solvencyNote: 'Teletrabajadora indefinida · nómina demostrable',
    message:
      'Busco estudio o apartamento de 1 habitación reformado cerca del mar, con buena luz natural y fibra. Estancia mínima 12 meses.',
    contactEmail: 'elena.cabanyal@example.com',
    createdAt: '2026-12-28T17:45:00.000Z',
    lat: 39.4694,
    lng: -0.3282,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-6',
    refCode: 'DEM-VAL-912',
    authorName: 'Javier D.',
    operation: 'Venta',
    propertyType: 'Piso',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Arrancapins',
    minBudget: 250000,
    maxBudget: 340000,
    minAreaSqm: 95,
    minRooms: 3,
    solvencyNote: 'Compra para vivienda habitual · fondos propios + hipoteca fija',
    message:
      'Interesado en piso alto con balcón y buena orientación en Arrancapins o La Roqueta. Sin urgencia pero listo para señalizar si encaja.',
    contactEmail: 'javier.arrancapins@example.com',
    createdAt: '2026-12-28T11:10:00.000Z',
    lat: 39.4648,
    lng: -0.3863,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-7',
    refCode: 'DEM-VAL-904',
    authorName: 'Nuria y Pablo',
    operation: 'Alquiler',
    propertyType: 'Piso',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Benicalap',
    minBudget: 720,
    maxBudget: 950,
    minAreaSqm: 65,
    minRooms: 2,
    solvencyNote: 'Dos nóminas estables en sector sanitario y logística',
    message:
      'Buscamos piso amueblado o semi-amueblado con ascensor en Benicalap, Campanar o Nou Moles. Disponibilidad inmediata.',
    contactEmail: 'nuria.pablo@example.com',
    createdAt: '2026-12-27T16:40:00.000Z',
    lat: 39.4926,
    lng: -0.3917,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-8',
    refCode: 'DEM-VAL-898',
    authorName: 'Mateo L.',
    operation: 'Habitación',
    propertyType: 'Habitación',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Aiora',
    minBudget: 340,
    maxBudget: 480,
    minAreaSqm: 14,
    minRooms: 1,
    solvencyNote: 'Joven profesional · contrato indefinido en tecnología',
    message:
      'Busco habitación con cama doble, armario amplio y aire acondicionado o ventilador en piso compartido de 2-3 personas cerca del metro Ayora.',
    contactEmail: 'mateo.habitacion@example.com',
    createdAt: '2026-12-27T10:15:00.000Z',
    lat: 39.4658,
    lng: -0.3446,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-9',
    refCode: 'DEM-VAL-891',
    authorName: 'Marta S.',
    operation: 'Habitación',
    propertyType: 'Habitación',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Russafa',
    minBudget: 380,
    maxBudget: 540,
    minAreaSqm: 13,
    minRooms: 1,
    solvencyNote: 'Diseñadora freelance con ingresos recurrentes y aval',
    message:
      'Busco habitación exterior con balcón en Russafa, Gran Via o Monteolivete. Valoro limpieza, buena energía y luz natural.',
    contactEmail: 'marta.ruzafa@example.com',
    createdAt: '2026-12-26T20:05:00.000Z',
    lat: 39.4601,
    lng: -0.3738,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-10',
    refCode: 'DEM-VAL-884',
    authorName: 'Diego y Clara',
    operation: 'Venta',
    propertyType: 'Piso',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Campanar',
    minBudget: 240000,
    maxBudget: 330000,
    minAreaSqm: 90,
    minRooms: 3,
    solvencyNote: 'Ahorro superior al 30% · estudio bancario favorable',
    message:
      'Buscamos vivienda familiar en Campanar o junto al cauce del Turia, preferiblemente con 2 baños, garaje y zona comunitaria.',
    contactEmail: 'diego.clara@example.com',
    createdAt: '2026-12-26T12:30:00.000Z',
    lat: 39.4822,
    lng: -0.3976,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-11',
    refCode: 'DEM-VAL-876',
    authorName: 'Aitana G.',
    operation: 'Alquiler',
    propertyType: 'Piso',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Patraix',
    minBudget: 780,
    maxBudget: 1050,
    minAreaSqm: 68,
    minRooms: 2,
    solvencyNote: 'Profesora funcionaria · estabilidad máxima',
    message:
      'Necesito piso tranquilo cerca de metro Patraix o Jesús para larga temporada. Ideal si cuenta con aire acondicionado y cocina equipada.',
    contactEmail: 'aitana.docente@example.com',
    createdAt: '2026-12-25T15:10:00.000Z',
    lat: 39.4572,
    lng: -0.3948,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-12',
    refCode: 'DEM-GAN-868',
    authorName: 'Roberto F.',
    operation: 'Venta',
    propertyType: 'Piso',
    city: 'Gandia',
    province: 'Valencia',
    neighborhood: 'Playa de Gandia',
    minBudget: 140000,
    maxBudget: 215000,
    minAreaSqm: 75,
    minRooms: 2,
    solvencyNote: 'Compra al contado · disponibilidad para firmar en enero',
    message:
      'Busco apartamento con terraza y piscina en Playa de Gandia o Grau, preferiblemente con plaza de aparcamiento incluida.',
    contactEmail: 'roberto.gandia@example.com',
    createdAt: '2026-12-24T18:50:00.000Z',
    lat: 38.9978,
    lng: -0.1636,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-13',
    refCode: 'DEM-BUR-859',
    authorName: 'Lina V.',
    operation: 'Habitación',
    propertyType: 'Habitación',
    city: 'Burjassot',
    province: 'Valencia',
    neighborhood: 'Campus UV',
    minBudget: 260,
    maxBudget: 380,
    minAreaSqm: 11,
    minRooms: 1,
    solvencyNote: 'Investigadora predoctoral · beca oficial acreditada',
    message:
      'Busco habitación cerca del campus científico de Burjassot o parada de tranvía línea 4. Ambiente respetuoso y de estudio.',
    contactEmail: 'lina.burjassot@example.com',
    createdAt: '2026-12-24T11:25:00.000Z',
    lat: 39.5094,
    lng: -0.4152,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-14',
    refCode: 'DEM-VAL-848',
    authorName: 'Raúl y Sonia',
    operation: 'Alquiler',
    propertyType: 'Piso',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Quatre Carreres',
    minBudget: 850,
    maxBudget: 1200,
    minAreaSqm: 80,
    minRooms: 3,
    solvencyNote: 'Ingresos netos 4.400 €/mes · seguro de impago sin problema',
    message:
      'Buscamos vivienda de 3 habitaciones cerca de la Ciudad de las Artes, Malilla o Quatre Carreres. Muy interesados en fincas con ascensor y garaje.',
    contactEmail: 'raul.sonia@example.com',
    createdAt: '2026-12-23T17:00:00.000Z',
    lat: 39.4519,
    lng: -0.3614,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-15',
    refCode: 'DEM-PAT-836',
    authorName: 'Sergio B.',
    operation: 'Venta',
    propertyType: 'Piso',
    city: 'Paterna',
    province: 'Valencia',
    neighborhood: 'Valterna / La Cañada',
    minBudget: 195000,
    maxBudget: 270000,
    minAreaSqm: 95,
    minRooms: 3,
    solvencyNote: 'Hipoteca pre-aprobada · cierre en 60 días',
    message:
      'Compro piso con terraza y garaje en Valterna, Santa Rita o La Cañada. Preferible entorno familiar con zonas verdes.',
    contactEmail: 'sergio.paterna@example.com',
    createdAt: '2026-12-22T13:15:00.000Z',
    lat: 39.5056,
    lng: -0.4408,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-16',
    refCode: 'DEM-VAL-824',
    authorName: 'Camila H.',
    operation: 'Habitación',
    propertyType: 'Habitación',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Benimaclet',
    minBudget: 300,
    maxBudget: 430,
    minAreaSqm: 12,
    minRooms: 1,
    solvencyNote: 'MIR en hospital cercano · estancia mínima 1 año',
    message:
      'Busco habitación tranquila con gastos claros y buena conexión hacia Clínico o Blasco Ibáñez. Piso cuidado y no fumadores.',
    contactEmail: 'camila.mir@example.com',
    createdAt: '2026-12-21T09:40:00.000Z',
    lat: 39.4834,
    lng: -0.3541,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-17',
    refCode: 'DEM-SAG-815',
    authorName: 'Héctor y Ana',
    operation: 'Alquiler',
    propertyType: 'Ático',
    city: 'Sagunto',
    province: 'Valencia',
    neighborhood: 'Puerto de Sagunto',
    minBudget: 700,
    maxBudget: 950,
    minAreaSqm: 70,
    minRooms: 2,
    solvencyNote: 'Traslado laboral confirmado · dos contratos indefinidos',
    message:
      'Buscamos piso o ático luminoso en Puerto de Sagunto con buena salida a autovía y servicios a pie. Muy cuidadosos con el inmueble.',
    contactEmail: 'hector.sagunto@example.com',
    createdAt: '2026-12-20T16:10:00.000Z',
    lat: 39.6562,
    lng: -0.2248,
    verified: true,
    isSeed: true,
  },
  {
    id: 'dem-seed-18',
    refCode: 'DEM-VAL-802',
    authorName: 'Paula T.',
    operation: 'Habitación',
    propertyType: 'Habitación',
    city: 'València',
    province: 'Valencia',
    neighborhood: 'Extramurs',
    minBudget: 360,
    maxBudget: 500,
    minAreaSqm: 13,
    minRooms: 1,
    solvencyNote: 'Arquitecta junior · nómina fija y referencias',
    message:
      'Busco habitación con baño privado o compartido solo con una persona en Extramurs, El Botànic o Abastos.',
    contactEmail: 'paula.extramurs@example.com',
    createdAt: '2026-12-19T12:00:00.000Z',
    lat: 39.4706,
    lng: -0.3869,
    verified: true,
    isSeed: true,
  },
];

const FALLBACK_CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  valència: { lat: 39.4699, lng: -0.3763 },
  valencia: { lat: 39.4699, lng: -0.3763 },
  torrent: { lat: 39.4368, lng: -0.4662 },
  gandia: { lat: 38.9673, lng: -0.1806 },
  paterna: { lat: 39.503, lng: -0.4407 },
  burjassot: { lat: 39.5094, lng: -0.4152 },
  sagunto: { lat: 39.6798, lng: -0.2785 },
  mislata: { lat: 39.4754, lng: -0.4156 },
  alboraya: { lat: 39.4998, lng: -0.351 },
  cullera: { lat: 39.1656, lng: -0.2528 },
  xàtiva: { lat: 38.9906, lng: -0.5194 },
};

function normalizeText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function resolveDemandCoords(demand: BuyerDemandRecord): { lat: number; lng: number } {
  if (
    typeof demand.lat === 'number' &&
    typeof demand.lng === 'number' &&
    Number.isFinite(demand.lat) &&
    Number.isFinite(demand.lng)
  ) {
    return { lat: demand.lat, lng: demand.lng };
  }
  const cityKey = normalizeText(demand.city);
  return FALLBACK_CITY_COORDS[cityKey] ?? { lat: 39.4699, lng: -0.3763 };
}

export function formatDemandEuro(amount: number): string {
  return `${Math.round(amount).toLocaleString('es-ES', { useGrouping: true })} €`;
}

export function loadBuyerDemands(): BuyerDemandRecord[] {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as BuyerDemandRecord[];
      }
    }
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawV1) {
      const legacy = JSON.parse(rawV1);
      if (Array.isArray(legacy)) {
        const userCreated = (legacy as BuyerDemandRecord[]).filter((d) => !d.isSeed);
        if (userCreated.length > 0) {
          return [...userCreated, ...SEED_BUYER_DEMANDS];
        }
      }
    }
    return [...SEED_BUYER_DEMANDS];
  } catch {
    return [...SEED_BUYER_DEMANDS];
  }
}

export function saveBuyerDemands(records: BuyerDemandRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage errors
  }
}

export function filterBuyerDemands(
  records: ReadonlyArray<BuyerDemandRecord>,
  filters: BuyerDemandFilters
): BuyerDemandRecord[] {
  const q = normalizeText(filters.query);
  const minFilter = Number(filters.minBudgetFilter ?? '');
  const maxFilter = Number(filters.maxBudgetFilter);
  const hasMin = Number.isFinite(minFilter) && minFilter > 0;
  const hasMax = Number.isFinite(maxFilter) && maxFilter > 0;
  const minRooms = filters.minRoomsFilter ?? 0;

  return records.filter((item) => {
    if (filters.operation !== 'Todas' && item.operation !== filters.operation) {
      return false;
    }
    if (filters.propertyType !== 'Todos' && item.propertyType !== filters.propertyType) {
      return false;
    }
    if (hasMin && item.maxBudget < minFilter) {
      return false;
    }
    if (hasMax && item.maxBudget > maxFilter) {
      return false;
    }
    if (minRooms > 0 && item.minRooms < minRooms) {
      return false;
    }
    if (q) {
      const hay = normalizeText(
        `${item.refCode ?? ''} ${item.authorName} ${item.city} ${item.province ?? ''} ${item.neighborhood} ${item.message} ${item.solvencyNote}`
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getMatchingListingsForDemand(
  demand: BuyerDemandRecord,
  listings: ReadonlyArray<PropertyListing>
): PropertyListing[] {
  const targetCity = normalizeText(demand.city);
  const targetNb = normalizeText(demand.neighborhood.split('/')[0] || '');

  return listings.filter((listing) => {
    const sale = isSaleListing(listing);
    if (demand.operation === 'Venta' && !sale) return false;
    if (demand.operation === 'Alquiler' && (sale || listing.type === 'Habitación')) {
      return false;
    }
    if (demand.operation === 'Habitación' && (sale || listing.type !== 'Habitación')) {
      return false;
    }
    if (listing.price > demand.maxBudget * 1.05) return false;
    if (demand.minRooms > 1 && listing.rooms > 0 && listing.rooms < demand.minRooms) {
      return false;
    }
    const listingCity = normalizeText(listing.city || '');
    const listingNb = normalizeText(listing.neighborhood || '');
    const cityMatches =
      !targetCity || listingCity.includes(targetCity) || targetCity.includes(listingCity);
    if (!cityMatches) return false;
    if (targetNb && listingNb) {
      return listingNb.includes(targetNb) || targetNb.includes(listingNb) || cityMatches;
    }
    return true;
  });
}

export function countMatchingListingsForDemand(
  demand: BuyerDemandRecord,
  listings: ReadonlyArray<PropertyListing>
): number {
  return getMatchingListingsForDemand(demand, listings).length;
}

export function sortBuyerDemands(
  records: ReadonlyArray<BuyerDemandRecord>,
  sortBy: DemandSortKey,
  matchCountById?: Map<string, number>
): BuyerDemandRecord[] {
  const next = [...records];
  next.sort((a, b) => {
    if (sortBy === 'matches') {
      const diff = (matchCountById?.get(b.id) ?? 0) - (matchCountById?.get(a.id) ?? 0);
      if (diff !== 0) return diff;
    } else if (sortBy === 'budget-desc') {
      if (b.maxBudget !== a.maxBudget) return b.maxBudget - a.maxBudget;
    } else if (sortBy === 'budget-asc') {
      if (a.maxBudget !== b.maxBudget) return a.maxBudget - b.maxBudget;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  return next;
}

export function computeZoneDemandStats(
  records: ReadonlyArray<BuyerDemandRecord>
): ZoneDemandStat[] {
  const map = new Map<string, ZoneDemandStat>();
  for (const item of records) {
    const label =
      item.city.toLowerCase().includes('val') && item.neighborhood.trim()
        ? item.neighborhood.split('/')[0].trim()
        : item.city.trim();
    const key = normalizeText(label);
    const coords = resolveDemandCoords(item);
    const prev = map.get(key);
    if (prev) {
      prev.count += 1;
      if (item.operation === 'Venta') prev.buyCount += 1;
      else if (item.operation === 'Alquiler') prev.rentCount += 1;
      else prev.roomCount += 1;
    } else {
      map.set(key, {
        key,
        label,
        city: item.city,
        count: 1,
        buyCount: item.operation === 'Venta' ? 1 : 0,
        rentCount: item.operation === 'Alquiler' ? 1 : 0,
        roomCount: item.operation === 'Habitación' ? 1 : 0,
        lat: coords.lat,
        lng: coords.lng,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));
}

export function matchDemandsForSeller(
  records: ReadonlyArray<BuyerDemandRecord>,
  input: SellerQuickMatchInput
): BuyerDemandRecord[] {
  const targetZone = normalizeText(input.zone);
  const price = Number(input.price);
  const hasPrice = Number.isFinite(price) && price > 0;

  return records.filter((item) => {
    if (item.operation !== input.operation) return false;
    if (targetZone && targetZone !== 'todas') {
      const hay = normalizeText(`${item.city} ${item.neighborhood}`);
      if (!hay.includes(targetZone)) return false;
    }
    if (hasPrice && item.maxBudget < price * 0.92) {
      return false;
    }
    if (input.rooms > 0 && item.operation !== 'Habitación' && item.minRooms > input.rooms) {
      return false;
    }
    return true;
  });
}

export function validateBuyerDemandInput(input: {
  authorName: string;
  city: string;
  maxBudget: number;
  message: string;
  contactPhone: string;
  contactEmail: string;
}): string | null {
  if (!input.authorName.trim()) {
    return 'Indica tu nombre o cómo prefieres que te identifiquen.';
  }
  if (!input.city.trim()) {
    return 'Indica la ciudad o localidad donde buscas.';
  }
  if (!Number.isFinite(input.maxBudget) || input.maxBudget < 100) {
    return 'Indica un presupuesto máximo válido (mínimo 100 €).';
  }
  if (input.message.trim().length < 15) {
    return 'Añade una breve descripción de lo que buscas (mínimo 15 caracteres).';
  }
  if (!input.contactPhone.trim() && !input.contactEmail.trim()) {
    return 'Incluye al menos un teléfono/WhatsApp o correo de contacto.';
  }
  return null;
}

export function formatRelativeDemandDate(iso: string): string {
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return 'Activo';
  const days = Math.max(0, Math.floor((Date.now() - ts) / 86_400_000));
  if (days === 0) return 'Activo hoy';
  if (days === 1) return 'Hace 1 día';
  if (days <= 7) return `Hace ${days} días`;
  return new Date(iso).toLocaleDateString('es-ES');
}
