import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Home,
  LayoutGrid,
  List,
  Mail,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { PropertyListing, PropertyType } from '../types';
import {
  DEMAND_OPERATION_META,
  computeZoneDemandStats,
  filterBuyerDemands,
  formatDemandEuro,
  formatRelativeDemandDate,
  getMatchingListingsForDemand,
  loadBuyerDemands,
  matchDemandsForSeller,
  resolveDemandCoords,
  saveBuyerDemands,
  sortBuyerDemands,
  validateBuyerDemandInput,
  type BuyerDemandRecord,
  type DemandOperation,
  type DemandSortKey,
} from '../lib/buyerDemands';
import { BuyerDemandsMap } from './BuyerDemandsMap';

interface BuyerDemandsViewProps {
  listings?: PropertyListing[];
  onBackHome: () => void;
  onGoToSearch: () => void;
  onOpenValuation?: () => void;
  onOpenPublishFree?: () => void;
}

const OPERATIONS: Array<{ key: 'Todas' | DemandOperation; label: string }> = [
  { key: 'Todas', label: 'Todas las demandas' },
  { key: 'Venta', label: 'Compra' },
  { key: 'Alquiler', label: 'Alquiler vivienda' },
  { key: 'Habitación', label: 'Habitación' },
];

const TYPES: Array<'Todos' | PropertyType> = ['Todos', 'Piso', 'Ático', 'Estudio', 'Habitación'];
const PAGE_SIZE = 8;

export function BuyerDemandsView({
  listings = [],
  onBackHome,
  onGoToSearch,
  onOpenValuation,
  onOpenPublishFree,
}: BuyerDemandsViewProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [demands, setDemands] = useState<BuyerDemandRecord[]>(() => loadBuyerDemands());

  // Main board filters
  const [operation, setOperation] = useState<'Todas' | DemandOperation>('Todas');
  const [propertyType, setPropertyType] = useState<'Todos' | PropertyType>('Todos');
  const [minBudgetFilter, setMinBudgetFilter] = useState<string>('');
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<string>('');
  const [minRoomsFilter, setMinRoomsFilter] = useState<number>(0);
  const [query, setQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<DemandSortKey>('recent');
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'map'>('list');
  const [page, setPage] = useState<number>(1);

  // Interactive map state
  const [selectedDemandId, setSelectedDemandId] = useState<string | null>(null);
  const [focusedCoords, setFocusedCoords] = useState<{
    lat: number;
    lng: number;
    label?: string;
  } | null>(null);

  // 10-second matcher state
  const [sellerOp, setSellerOp] = useState<DemandOperation>('Alquiler');
  const [sellerZone, setSellerZone] = useState<string>('todas');
  const [sellerPrice, setSellerPrice] = useState<string>('1050');
  const [sellerRooms, setSellerRooms] = useState<number>(2);

  // Modals
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [offerTarget, setOfferTarget] = useState<BuyerDemandRecord | null>(null);
  const [offerNote, setOfferNote] = useState<string>('');
  const [copiedContact, setCopiedContact] = useState<boolean>(false);
  const [offerSentNotice, setOfferSentNotice] = useState<string>('');
  const [feedbackBanner, setFeedbackBanner] = useState<string>('');

  // New demand form fields
  const [authorName, setAuthorName] = useState('');
  const [formOp, setFormOp] = useState<DemandOperation>('Alquiler');
  const [formType, setFormType] = useState<PropertyType>('Piso');
  const [city, setCity] = useState('València');
  const [neighborhood, setNeighborhood] = useState('');
  const [minBudget, setMinBudget] = useState<string>('');
  const [maxBudget, setMaxBudget] = useState<number>(950);
  const [minAreaSqm, setMinAreaSqm] = useState<number>(65);
  const [minRooms, setMinRooms] = useState<number>(2);
  const [solvencyNote, setSolvencyNote] = useState('');
  const [message, setMessage] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // KPIs
  const counts = useMemo(() => {
    const now = Date.now();
    const weekAgo = now - 7 * 86_400_000;
    return {
      total: demands.length,
      buy: demands.filter((d) => d.operation === 'Venta').length,
      rent: demands.filter((d) => d.operation === 'Alquiler').length,
      room: demands.filter((d) => d.operation === 'Habitación').length,
      weekNew: demands.filter((d) => new Date(d.createdAt).getTime() >= weekAgo).length,
    };
  }, [demands]);

  // Real catalog match counts per demand
  const matchCountById = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of demands) {
      map.set(d.id, getMatchingListingsForDemand(d, listings).length);
    }
    return map;
  }, [demands, listings]);

  const zoneStats = useMemo(() => computeZoneDemandStats(demands), [demands]);

  const sellerMatches = useMemo(
    () =>
      matchDemandsForSeller(demands, {
        operation: sellerOp,
        zone: sellerZone,
        price: Number(sellerPrice) || 0,
        rooms: sellerRooms,
      }),
    [demands, sellerOp, sellerZone, sellerPrice, sellerRooms]
  );

  const filteredDemands = useMemo(() => {
    const base = filterBuyerDemands(demands, {
      operation,
      query,
      minBudgetFilter,
      maxBudgetFilter,
      minRoomsFilter,
      propertyType,
    });
    return sortBuyerDemands(base, sortBy, matchCountById);
  }, [
    demands,
    operation,
    query,
    minBudgetFilter,
    maxBudgetFilter,
    minRoomsFilter,
    propertyType,
    sortBy,
    matchCountById,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredDemands.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedDemands = useMemo(
    () => filteredDemands.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredDemands, safePage]
  );

  const offerMatchingListings = useMemo(
    () => (offerTarget ? getMatchingListingsForDemand(offerTarget, listings).slice(0, 4) : []),
    [offerTarget, listings]
  );

  const scrollToBoard = (nextOp?: 'Todas' | DemandOperation, nextZone?: string) => {
    if (nextOp) setOperation(nextOp);
    if (typeof nextZone === 'string') setQuery(nextZone);
    setPage(1);
    boardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenOffer = (demand: BuyerDemandRecord) => {
    setOfferTarget(demand);
    setCopiedContact(false);
    setOfferSentNotice('');
    setOfferNote(
      `Hola ${demand.authorName}, tengo una vivienda que encaja con tu búsqueda en ${demand.neighborhood || demand.city} (hasta ${formatDemandEuro(demand.maxBudget)}).`
    );
  };

  const handleFocusOnMap = (demand: BuyerDemandRecord) => {
    const coords = resolveDemandCoords(demand);
    setSelectedDemandId(demand.id);
    setFocusedCoords({ lat: coords.lat, lng: coords.lng, label: demand.neighborhood || demand.city });
    setViewMode('map');
    boardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleApplySellerMatcher = () => {
    setOperation(sellerOp);
    setQuery(sellerZone === 'todas' ? '' : sellerZone);
    setMinBudgetFilter(sellerPrice ? String(Math.round(Number(sellerPrice) * 0.9)) : '');
    setMaxBudgetFilter('');
    setMinRoomsFilter(0);
    setPage(1);
    boardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleClearFilters = () => {
    setOperation('Todas');
    setPropertyType('Todos');
    setMinBudgetFilter('');
    setMaxBudgetFilter('');
    setMinRoomsFilter(0);
    setQuery('');
    setPage(1);
  };

  const handleCreateDemand = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateBuyerDemandInput({
      authorName,
      city,
      maxBudget,
      message,
      contactPhone,
      contactEmail,
    });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    const refNumber = 945 + demands.length;
    const prefix = city.trim().slice(0, 3).toUpperCase() || 'VAL';
    const nextItem: BuyerDemandRecord = {
      id: `dem-${Date.now()}`,
      refCode: `DEM-${prefix}-${refNumber}`,
      authorName: authorName.trim(),
      operation: formOp,
      propertyType: formOp === 'Habitación' ? 'Habitación' : formType,
      city: city.trim(),
      province: 'Valencia',
      neighborhood: neighborhood.trim() || 'Cualquier zona',
      minBudget: Number(minBudget) > 0 ? Math.round(Number(minBudget)) : undefined,
      maxBudget: Math.round(maxBudget),
      minAreaSqm: Math.max(8, Math.round(minAreaSqm || 0)),
      minRooms: Math.max(1, Math.round(minRooms || 1)),
      solvencyNote: solvencyNote.trim() || 'Perfil verificado por contacto directo',
      message: message.trim(),
      contactPhone: contactPhone.trim() || undefined,
      contactEmail: contactEmail.trim() || undefined,
      createdAt: new Date().toISOString(),
      verified: true,
    };
    const updated = [nextItem, ...demands];
    setDemands(updated);
    saveBuyerDemands(updated);
    setFormOpen(false);
    setAuthorName('');
    setNeighborhood('');
    setMinBudget('');
    setSolvencyNote('');
    setMessage('');
    setContactPhone('');
    setContactEmail('');
    setOperation(formOp);
    setPage(1);
    setFeedbackBanner(
      `Demanda publicada (${nextItem.refCode}). Ya aparece visible para propietarios y profesionales.`
    );
  };

  const handleCopyContact = (value: string) => {
    try {
      navigator.clipboard?.writeText(value);
      setCopiedContact(true);
      window.setTimeout(() => setCopiedContact(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const activeHeadline =
    operation === 'Venta'
      ? `${filteredDemands.length} compradores buscando vivienda`
      : operation === 'Alquiler'
      ? `${filteredDemands.length} inquilinos buscando vivienda en alquiler`
      : operation === 'Habitación'
      ? `${filteredDemands.length} inquilinos buscando habitación`
      : `${filteredDemands.length} compradores e inquilinos buscando ahora`;

  const maxZoneCount = zoneStats[0]?.count || 1;
  const recentStrip = demands.slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12" data-testid="compradores-view">
      {/* 1. Dark Navy Hero inspired by Inversimedia KPI header */}
      <section className="overflow-hidden rounded-3xl border border-[#0f2342]/15 bg-[#06143d] text-white">
        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver a inicio</span>
            </button>
            <button
              type="button"
              data-testid="open-demand-form-btn"
              onClick={() => setFormOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Publicar qué busco</span>
            </button>
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] lg:items-end">
            <div>
              <p className="text-xs font-extrabold tracking-widest text-[#ff8f7f] uppercase">
                Cruce directo oferta y demanda · Sin intermediarios
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Ellos ya buscan casa o habitación. ¿Tienes la suya?
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
                Compradores, inquilinos de vivienda e inquilinos de habitación con
                presupuesto real y zona definida. Si tu inmueble encaja, contáctales al
                momento.
              </p>

              {/* Quick filter CTA buttons */}
              <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-nowrap sm:items-center">
                <button
                  type="button"
                  onClick={() => scrollToBoard('Venta')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#ff4d36] px-3 text-xs font-extrabold text-white whitespace-nowrap transition-colors hover:bg-[#e63e28]"
                >
                  <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Compra ({counts.buy})</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToBoard('Alquiler')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0b7a4b] px-3 text-xs font-extrabold text-white whitespace-nowrap transition-colors hover:bg-[#09623d]"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Alquiler ({counts.rent})</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToBoard('Habitación')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 text-xs font-extrabold text-white whitespace-nowrap transition-colors hover:bg-white/20"
                >
                  <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Habitación ({counts.room})</span>
                </button>
                {onOpenPublishFree && (
                  <button
                    type="button"
                    onClick={onOpenPublishFree}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white px-3 text-xs font-extrabold text-[#06143d] whitespace-nowrap transition-colors hover:bg-[#f4f6f9]"
                  >
                    <span>Tengo vivienda</span>
                  </button>
                )}
              </div>
            </div>

            {/* 4 live KPIs */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/12 bg-white/5 px-4 py-3.5">
                <p className="font-mono text-2xl font-extrabold text-[#ff6b57] tabular-nums sm:text-3xl">
                  {counts.buy}
                </p>
                <p className="mt-1 text-[11px] font-bold tracking-wide text-[#cbd5e1] uppercase">
                  Compradores
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/5 px-4 py-3.5">
                <p className="font-mono text-2xl font-extrabold text-[#34d399] tabular-nums sm:text-3xl">
                  {counts.rent}
                </p>
                <p className="mt-1 text-[11px] font-bold tracking-wide text-[#cbd5e1] uppercase">
                  Inquilinos piso
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/5 px-4 py-3.5">
                <p className="font-mono text-2xl font-extrabold text-[#60a5fa] tabular-nums sm:text-3xl">
                  {counts.room}
                </p>
                <p className="mt-1 text-[11px] font-bold tracking-wide text-[#cbd5e1] uppercase">
                  Habitación
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/5 px-4 py-3.5">
                <p className="font-mono text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                  {counts.weekNew}
                </p>
                <p className="mt-1 text-[11px] font-bold tracking-wide text-[#cbd5e1] uppercase">
                  Nuevos 7 días
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Calm horizontal strip of newest verified demands */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-white/10 bg-[#0b1f52] px-5 py-2.5 text-[11.5px] font-semibold text-[#e2e8f0] sm:px-8">
          <span className="shrink-0 font-mono text-[10.5px] font-extrabold tracking-wide text-[#34d399] uppercase">
            Últimas entradas:
          </span>
          {recentStrip.slice(0, 3).map((d) => {
            const meta = DEMAND_OPERATION_META[d.operation];
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleOpenOffer(d)}
                className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
              >
                <span className="font-bold text-white">{meta.shortLabel}</span> ·{' '}
                {d.neighborhood || d.city} · hasta {formatDemandEuro(d.maxBudget)}
                {meta.priceSuffix}
              </button>
            );
          })}
        </div>
      </section>

      {feedbackBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#86efac] bg-[#ecfdf5] px-4 py-3 text-xs font-bold text-[#065f46]"
        >
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner('')}
            aria-label="Cerrar aviso"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 2. "Descúbrelo en 10 segundos" interactive seller/owner matcher */}
      <section className="grid gap-4 rounded-3xl border border-[#dce3ec] bg-white p-5 sm:p-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
        <div>
          <p className="text-[11px] font-extrabold tracking-widest text-[#ff4d36] uppercase">
            ¿Tengo comprador o inquilino para mi casa o habitación?
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-[#06143d]">
            Descúbrelo en 10 segundos
          </h2>
          <p className="mt-1.5 text-sm text-[#5c6f84]">
            Indica el tipo de operación, zona y precio aproximado. Te mostramos cuántos
            demandantes encajan ahora mismo.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                { key: 'Venta', label: 'Quiero vender' },
                { key: 'Alquiler', label: 'Alquilar vivienda' },
                { key: 'Habitación', label: 'Alquilar habitación' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setSellerOp(opt.key);
                  setSellerPrice(
                    opt.key === 'Venta' ? '230000' : opt.key === 'Alquiler' ? '1000' : '420'
                  );
                }}
                className={`h-9 rounded-lg border px-3.5 text-xs font-extrabold transition-colors ${
                  sellerOp === opt.key
                    ? 'border-[#06143d] bg-[#06143d] text-white'
                    : 'border-[#d6dee8] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="text-[11px] font-bold text-[#4f6278]">Barrio o localidad</span>
              <select
                value={sellerZone}
                onChange={(e) => setSellerZone(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
              >
                <option value="todas">Cualquier zona</option>
                {zoneStats.slice(0, 12).map((z) => (
                  <option key={z.key} value={z.label}>
                    {z.label} ({z.count})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-bold text-[#4f6278]">
                Precio aprox. ({sellerOp === 'Venta' ? '€' : '€/mes'})
              </span>
              <input
                type="number"
                min={100}
                step={sellerOp === 'Venta' ? 5000 : 25}
                value={sellerPrice}
                onChange={(e) => setSellerPrice(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs font-bold text-[#06143d] tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-bold text-[#4f6278]">Habitaciones</span>
              <select
                value={sellerRooms}
                onChange={(e) => setSellerRooms(Number(e.target.value))}
                disabled={sellerOp === 'Habitación'}
                className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d] disabled:bg-[#f4f6f9]"
              >
                <option value={0}>Las que sean</option>
                <option value={1}>1 habitación</option>
                <option value={2}>2 habitaciones</option>
                <option value={3}>3 habitaciones</option>
                <option value={4}>4 o más</option>
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-[#06143d] p-6 text-white">
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#ff8f7f] uppercase">
            Clientes que encajan
          </p>
          <p
            data-testid="seller-matcher-count"
            className="mt-2 font-mono text-5xl font-extrabold text-white tabular-nums"
          >
            {sellerMatches.length}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#cbd5e1]">
            {sellerMatches.length > 0
              ? `Hay ${sellerMatches.length} ${sellerMatches.length === 1 ? 'demanda compatible' : 'demandas compatibles'} con tu ${sellerOp === 'Habitación' ? 'habitación' : 'vivienda'}.`
              : 'Prueba a ampliar la zona o ajustar el precio para encontrar más demandantes.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleApplySellerMatcher}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#0b7a4b] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#09623d]"
            >
              Ver demandas compatibles
            </button>
            {onOpenPublishFree && (
              <button
                type="button"
                onClick={onOpenPublishFree}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                Publicar anuncio gratis
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Demand map + "Dónde buscan más" bar ranking + recent tabular feed */}
      <section className="grid gap-4 rounded-3xl border border-[#dce3ec] bg-[#06143d] p-5 text-white sm:p-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="space-y-3">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#34d399] uppercase">
              Dónde buscan nuestros clientes
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold">
              El mapa de la demanda
            </h2>
            <p className="mt-1 text-xs text-[#cbd5e1]">
              Cada pin representa una búsqueda activa: Compra (C), Alquiler vivienda (A) o
              Habitación (H). Pulsa uno para ofrecer tu inmueble.
            </p>
          </div>
          <BuyerDemandsMap
            demands={demands}
            variant="section"
            selectedDemandId={selectedDemandId}
            focusedCoords={focusedCoords}
            matchCountById={matchCountById}
            onSelectDemand={(d) => setSelectedDemandId(d?.id ?? null)}
            onOfferProperty={handleOpenOffer}
            onFilterZone={(z) => scrollToBoard('Todas', z)}
          />
        </div>

        <div className="flex flex-col justify-between gap-4">
          {/* Top neighborhoods ranking bars */}
          <div className="rounded-2xl border border-white/12 bg-white/5 p-5">
            <h3 className="font-display text-lg font-extrabold text-white">
              Dónde buscan más
            </h3>
            <p className="mt-0.5 text-[11.5px] text-[#cbd5e1]">
              Pulsa un barrio o localidad para filtrar sus demandas.
            </p>
            <div className="mt-4 space-y-2.5">
              {zoneStats.slice(0, 7).map((zone) => {
                const widthPct = Math.max(12, Math.round((zone.count / maxZoneCount) * 100));
                return (
                  <button
                    key={zone.key}
                    type="button"
                    onClick={() => {
                      setFocusedCoords({ lat: zone.lat, lng: zone.lng, label: zone.label });
                      scrollToBoard('Todas', zone.label);
                    }}
                    className="group grid w-full grid-cols-[120px_minmax(0,1fr)_28px] items-center gap-2.5 text-left"
                  >
                    <span className="truncate text-xs font-bold text-[#e2e8f0] transition-colors group-hover:text-white">
                      {zone.label}
                    </span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-white/10">
                      <span
                        className="block h-full rounded-full bg-[#ff4d36] transition-all group-hover:bg-[#34d399]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </span>
                    <span className="text-right font-mono text-xs font-extrabold text-white tabular-nums">
                      {zone.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Monospace recent entries board */}
          <div className="rounded-2xl border border-white/12 bg-[#030b24] p-4">
            <p className="font-mono text-[10.5px] font-bold tracking-widest text-[#34d399] uppercase">
              Últimas demandas en entrar
            </p>
            <div className="mt-2.5 divide-y divide-white/10 font-mono text-[11px]">
              {demands.slice(0, 5).map((item) => {
                const meta = DEMAND_OPERATION_META[item.operation];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenOffer(item)}
                    className="flex w-full items-center justify-between gap-2 py-2 text-left transition-colors hover:text-[#34d399]"
                  >
                    <span className="min-w-0 truncate text-[#e2e8f0]">
                      {meta.shortLabel.toUpperCase()} · {item.neighborhood || item.city}
                    </span>
                    <span className="shrink-0 font-bold text-[#ff8f7f] tabular-nums">
                      {formatDemandEuro(item.maxBudget)}
                      {meta.priceSuffix}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Main Interactive Directory Board (iProWalia list + map + Inversimedia grid) */}
      <section ref={boardRef} className="scroll-mt-20 space-y-4">
        {/* Header row: count + view toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#06143d] tabular-nums">
              {activeHeadline}
            </h2>
            <p className="text-xs text-[#5c6f84]">
              Demandas reales y anónimas. Si tu vivienda o habitación encaja, ofrécesela
              directamente.
            </p>
          </div>
          <div
            role="group"
            aria-label="Cambiar vista de demandas"
            className="inline-flex rounded-xl border border-[#d6dee8] bg-white p-1"
          >
            <button
              type="button"
              data-testid="demands-view-list"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-extrabold transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#06143d] text-white'
                  : 'text-[#4f6278] hover:text-[#06143d]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Listado</span>
            </button>
            <button
              type="button"
              data-testid="demands-view-grid"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-extrabold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#06143d] text-white'
                  : 'text-[#4f6278] hover:text-[#06143d]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cuadrícula</span>
            </button>
            <button
              type="button"
              data-testid="demands-view-map"
              aria-pressed={viewMode === 'map'}
              onClick={() => setViewMode('map')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-extrabold transition-colors ${
                viewMode === 'map'
                  ? 'bg-[#06143d] text-white'
                  : 'text-[#4f6278] hover:text-[#06143d]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mapa</span>
            </button>
          </div>
        </div>

        {/* 4 clear operation tabs: Todas / Compra / Alquiler vivienda / Habitación */}
        <div className="grid grid-cols-2 border-b border-[#dce3ec] sm:grid-cols-4">
          {OPERATIONS.map((op) => {
            const count =
              op.key === 'Todas'
                ? counts.total
                : op.key === 'Venta'
                ? counts.buy
                : op.key === 'Alquiler'
                ? counts.rent
                : counts.room;
            const active = operation === op.key;
            return (
              <button
                key={op.key}
                type="button"
                data-testid={`demand-tab-${op.key.toLowerCase()}`}
                onClick={() => {
                  setOperation(op.key);
                  setPage(1);
                }}
                className={`border-b-2 px-3 py-3 text-xs font-extrabold transition-colors sm:text-sm ${
                  active
                    ? 'border-[#0b7a4b] text-[#06143d]'
                    : 'border-transparent text-[#5c6f84] hover:text-[#06143d]'
                }`}
              >
                {op.label}{' '}
                <span className="ml-1 font-mono text-[11px] font-bold text-[#0b7a4b] tabular-nums">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Sort chips strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#5c6f84] tabular-nums">
            Mostrando {filteredDemands.length} de {demands.length} demandas activas
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#5c6f84]">Ordenar por:</span>
            {(
              [
                { key: 'recent', label: 'Más recientes' },
                { key: 'matches', label: 'Más viviendas que encajan' },
                { key: 'budget-desc', label: 'Mayor presupuesto' },
                { key: 'budget-asc', label: 'Menor presupuesto' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key)}
                className={`h-7 rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${
                  sortBy === opt.key
                    ? 'border-[#06143d] bg-[#06143d] text-white'
                    : 'border-[#d6dee8] bg-white text-[#4f6278] hover:border-[#0f2342]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two-column layout: Sidebar (CTAs + Mini-map + Filters) | Content (List / Grid / Map) */}
        <div className="grid gap-5 lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start">
          {/* Left filter sidebar */}
          <aside className="space-y-4 rounded-2xl border border-[#dce3ec] bg-white p-4">
            <div className="space-y-2">
              {onOpenPublishFree && (
                <button
                  type="button"
                  onClick={onOpenPublishFree}
                  className="flex h-10 w-full items-center justify-center rounded-xl bg-[#0b7a4b] text-xs font-extrabold text-white transition-colors hover:bg-[#09623d]"
                >
                  Publicar mi vivienda gratis
                </button>
              )}
              <button
                type="button"
                onClick={onGoToSearch}
                className="flex h-9 w-full items-center justify-center rounded-xl border border-[#d6dee8] bg-white text-xs font-bold text-[#06143d] transition-colors hover:border-[#0f2342]"
              >
                Ver inmuebles disponibles
              </button>
            </div>

            {viewMode !== 'map' && (
              <BuyerDemandsMap
                demands={filteredDemands}
                variant="mini"
                onExpandToFullMap={() => setViewMode('map')}
              />
            )}

            <div className="space-y-3 border-t border-[#eef2f6] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#06143d]">Filtros</span>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-[11px] font-bold text-[#ff4d36] hover:underline"
                >
                  Limpiar
                </button>
              </div>

              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Zona o palabra clave</span>
                <div className="relative mt-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Russafa, Patraix, Torrent..."
                    className="h-9 w-full rounded-lg border border-[#d6dee8] pl-8 pr-2.5 text-xs text-[#06143d] placeholder:text-[#94a3b8]"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Tipo de inmueble</span>
                <select
                  value={propertyType}
                  onChange={(e) => {
                    setPropertyType(e.target.value as 'Todos' | PropertyType);
                    setPage(1);
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t === 'Todos' ? 'Indiferente' : t}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Presup. desde</span>
                  <input
                    type="number"
                    min={0}
                    value={minBudgetFilter}
                    onChange={(e) => {
                      setMinBudgetFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="€"
                    className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs text-[#06143d] tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Presup. hasta</span>
                  <input
                    type="number"
                    min={0}
                    value={maxBudgetFilter}
                    onChange={(e) => {
                      setMaxBudgetFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="€"
                    className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs text-[#06143d] tabular-nums"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Habitaciones mín.</span>
                <select
                  value={minRoomsFilter}
                  onChange={(e) => {
                    setMinRoomsFilter(Number(e.target.value));
                    setPage(1);
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
                >
                  <option value={0}>Indiferente</option>
                  <option value={1}>1+ habitación</option>
                  <option value={2}>2+ habitaciones</option>
                  <option value={3}>3+ habitaciones</option>
                </select>
              </label>
            </div>
          </aside>

          {/* Right column: Map OR List OR Grid */}
          <div className="min-w-0 space-y-3">
            {viewMode === 'map' ? (
              <BuyerDemandsMap
                demands={filteredDemands}
                variant="full"
                selectedDemandId={selectedDemandId}
                focusedCoords={focusedCoords}
                matchCountById={matchCountById}
                onSelectDemand={(d) => setSelectedDemandId(d?.id ?? null)}
                onOfferProperty={handleOpenOffer}
                onFilterZone={(z) => {
                  setQuery(z);
                  setViewMode('list');
                  setPage(1);
                }}
              />
            ) : filteredDemands.length === 0 ? (
              <div className="rounded-2xl border border-[#dce3ec] bg-white p-10 text-center">
                <p className="font-display text-lg font-extrabold text-[#06143d]">
                  No hay demandas con esos filtros
                </p>
                <p className="mt-1 text-xs text-[#5c6f84]">
                  Prueba a cambiar la operación o limpiar la zona de búsqueda.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 h-9 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : viewMode === 'list' ? (
              /* Horizontal iProWalia-inspired cards */
              <div className="space-y-3">
                {paginatedDemands.map((item) => {
                  const meta = DEMAND_OPERATION_META[item.operation];
                  const matchCount = matchCountById.get(item.id) ?? 0;
                  return (
                    <article
                      key={item.id}
                      data-testid="demand-list-card"
                      className="grid overflow-hidden rounded-2xl border border-[#dce3ec] bg-white transition-colors hover:border-[#0f2342]/30 sm:grid-cols-[200px_minmax(0,1fr)]"
                    >
                      {/* Branded tile column */}
                      <div
                        className={`flex flex-col justify-between p-4 text-white ${meta.tileBgClass}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-white/90">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{meta.roleBadge}</span>
                          </span>
                        </div>
                        <div className="my-4 flex items-center gap-2.5">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 font-display text-xl font-extrabold text-white">
                            {item.operation === 'Venta'
                              ? 'C'
                              : item.operation === 'Habitación'
                              ? 'H'
                              : 'A'}
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] font-bold tracking-wider text-white/75 uppercase">
                              {meta.shortLabel}
                            </p>
                            <p className="truncate text-xs font-extrabold text-white">
                              Hasta {formatDemandEuro(item.maxBudget)}
                              {meta.priceSuffix}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] tracking-wide text-white/70">
                            {item.refCode || item.id.toUpperCase()}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 font-display text-sm font-extrabold leading-snug">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#ff8f7f]" aria-hidden="true" />
                            <span className="truncate">{item.neighborhood || item.city}</span>
                          </p>
                          <p className="mt-1 text-[10.5px] font-semibold text-white/80">
                            {item.propertyType} · {item.city}
                          </p>
                        </div>
                      </div>

                      {/* Details column */}
                      <div className="flex flex-col justify-between gap-3 p-4 sm:p-5">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                                {item.operation === 'Habitación'
                                  ? `Busca habitación en ${item.neighborhood || item.city}`
                                  : `${meta.verbLabel} ${item.propertyType.toLowerCase()} en ${item.neighborhood || item.city}`}
                              </h3>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleFocusOnMap(item)}
                                  className="inline-flex items-center gap-1 font-bold text-[#0073b7] hover:underline"
                                >
                                  <MapPin className="h-3 w-3" aria-hidden="true" />
                                  <span>Ver en mapa</span>
                                </button>
                                <span className="text-[#64748b]">{item.city}</span>
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold text-[#64748b]">
                              {formatRelativeDemandDate(item.createdAt)}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-y border-[#eef2f6] py-2.5">
                            <div>
                              <p className="font-mono text-xl font-extrabold text-[#06143d] tabular-nums">
                                Hasta {formatDemandEuro(item.maxBudget)}
                                <span className="ml-0.5 font-sans text-xs font-semibold text-[#5c6f84]">
                                  {meta.priceSuffix}
                                </span>
                              </p>
                              {item.minBudget && (
                                <p className="text-[11px] text-[#64748b] tabular-nums">
                                  Desde {formatDemandEuro(item.minBudget)}
                                  {meta.priceSuffix}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-extrabold text-[#0b7a4b] tabular-nums">
                                Encaja con {matchCount}{' '}
                                {matchCount === 1 ? 'inmueble' : 'inmuebles'}
                              </p>
                              <p className="text-[10.5px] text-[#64748b]">
                                en el catálogo activo
                              </p>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#4f6278] tabular-nums">
                            <span>{item.propertyType}</span>
                            <span>{item.minRooms}+ hab.</span>
                            <span>Mín. {item.minAreaSqm} m²</span>
                            <span>{meta.shortLabel}</span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5c6f84]">
                            {item.solvencyNote} · {item.message}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleOpenOffer(item)}
                            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
                          >
                            Ofrecer mi {item.operation === 'Habitación' ? 'habitación' : 'vivienda'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setQuery(item.neighborhood || item.city);
                              setPage(1);
                            }}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#0f2342]"
                          >
                            Más demandas en {item.neighborhood || item.city}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* 3-column Inversimedia-inspired card grid */
              <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedDemands.map((item) => {
                  const meta = DEMAND_OPERATION_META[item.operation];
                  const matchCount = matchCountById.get(item.id) ?? 0;
                  return (
                    <article
                      key={item.id}
                      data-testid="demand-grid-card"
                      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dce3ec] bg-white transition-colors hover:border-[#0f2342]/30"
                    >
                      <div>
                        <div
                          className={`flex items-center justify-between px-4 py-2.5 text-white ${meta.tileBgClass}`}
                        >
                          <span className="font-mono text-[11px] font-bold">
                            {item.refCode || item.id}
                          </span>
                          <span className="text-[10.5px] font-extrabold uppercase tracking-wide">
                            {meta.shortLabel}
                          </span>
                        </div>
                        <div className="p-4">
                          <p className="text-[11px] font-semibold text-[#64748b]">
                            Desde {new Date(item.createdAt).toLocaleDateString('es-ES')}
                          </p>
                          <h3 className="mt-1 font-display text-base font-extrabold leading-snug text-[#06143d]">
                            {item.propertyType} en {item.neighborhood || item.city}
                          </h3>
                          <p className="mt-2 font-mono text-xl font-extrabold text-[#06143d] tabular-nums">
                            Hasta {formatDemandEuro(item.maxBudget)}
                            <span className="ml-0.5 font-sans text-xs font-semibold text-[#5c6f84]">
                              {meta.priceSuffix}
                            </span>
                          </p>
                          <p className="mt-1.5 flex items-center gap-1 text-[11.5px] font-bold text-[#0b7a4b] tabular-nums">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              Encaja con {matchCount} en catálogo
                            </span>
                          </p>
                          <p className="mt-2 line-clamp-2 text-xs text-[#5c6f84]">
                            {item.solvencyNote}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-[#eef2f6] p-3">
                        <button
                          type="button"
                          onClick={() => handleOpenOffer(item)}
                          className="h-9 w-full rounded-lg bg-[#06143d] text-xs font-extrabold text-white transition-colors hover:bg-[#ff4d36]"
                        >
                          Tengo {item.operation === 'Habitación' ? 'una habitación así' : 'una vivienda así'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {viewMode !== 'map' && totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-3">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] disabled:opacity-40"
                >
                  Anterior
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`h-9 w-9 rounded-lg border text-xs font-extrabold tabular-nums ${
                      safePage === p
                        ? 'border-[#06143d] bg-[#06143d] text-white'
                        : 'border-[#d6dee8] bg-white text-[#4f6278] hover:border-[#0f2342]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] disabled:opacity-40"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Zone chips cloud: "Zonas con más demandas" */}
      <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-6">
        <h3 className="font-display text-lg font-extrabold text-[#06143d]">
          Zonas con más compradores e inquilinos
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {zoneStats.map((z) => (
            <button
              key={z.key}
              type="button"
              onClick={() => scrollToBoard('Todas', z.label)}
              className="rounded-lg border border-[#d6dee8] bg-[#f8fafc] px-3 py-1.5 text-xs font-bold text-[#0f2342] tabular-nums transition-colors hover:border-[#06143d] hover:bg-[#06143d] hover:text-white"
            >
              {z.label} ({z.count})
            </button>
          ))}
        </div>
      </section>

      {/* 6. 3-step explainer + valuation banner */}
      <section className="grid gap-4 rounded-3xl border border-[#dce3ec] bg-[#06143d] p-6 text-white sm:p-8 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#ff8f7f] uppercase">
            Así de fácil
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            Tu vivienda o habitación, delante de quien ya la busca
          </h2>
          <p className="mt-2 text-sm text-[#cbd5e1]">
            Ahorra semanas publicando sin respuesta: contacta directamente con perfiles con
            presupuesto y solvencia declarada.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {onOpenValuation && (
              <button
                type="button"
                onClick={onOpenValuation}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
              >
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                <span>Valora tu vivienda gratis</span>
              </button>
            )}
            <a
              href="https://wa.me/34600000000?text=Hola%2C%20quiero%20ofrecer%20mi%20inmueble%20a%20demandas%20activas"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09623d]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Escríbenos por WhatsApp</span>
            </a>
          </div>
        </div>
        <div className="space-y-2.5">
          {[
            {
              step: '1',
              title: 'Elige la demanda que encaja',
              desc: 'Filtra por Compra, Alquiler vivienda o Habitación y comprueba cuántos inmuebles coinciden.',
            },
            {
              step: '2',
              title: 'Ofrece tu inmueble en un clic',
              desc: 'Usa el botón «Ofrecer mi vivienda» para preparar el mensaje con el código de demanda.',
            },
            {
              step: '3',
              title: 'Cierra la visita sin comisiones',
              desc: 'Acuerda día y hora directamente entre particular e interesado, o delega en agencia si lo prefieres.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-3.5 rounded-2xl border border-white/12 bg-white/5 p-4"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff4d36] font-mono text-sm font-extrabold text-white">
                {item.step}
              </span>
              <div>
                <p className="text-sm font-extrabold text-white">{item.title}</p>
                <p className="mt-0.5 text-xs text-[#cbd5e1]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Offer property / contact modal */}
      {offerTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Ofrecer mi inmueble a esta demanda"
          onClick={() => setOfferTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#dce3ec] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#0b7a4b]">
                  {offerTarget.refCode || offerTarget.id} ·{' '}
                  {DEMAND_OPERATION_META[offerTarget.operation].roleBadge}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-extrabold text-[#06143d]">
                  Ofrecer inmueble a {offerTarget.authorName}
                </h3>
                <p className="mt-0.5 text-xs text-[#5c6f84]">
                  {offerTarget.neighborhood || offerTarget.city} · Hasta{' '}
                  {formatDemandEuro(offerTarget.maxBudget)}
                  {DEMAND_OPERATION_META[offerTarget.operation].priceSuffix}
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar ventana"
                onClick={() => setOfferTarget(null)}
                className="rounded-lg p-1.5 text-[#5c6f84] hover:bg-[#f4f6f9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {offerMatchingListings.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] font-extrabold text-[#06143d] uppercase tracking-wide">
                  Tus inmuebles compatibles del catálogo
                </p>
                <div className="mt-2 grid max-h-36 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                  {offerMatchingListings.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() =>
                        setOfferNote(
                          `Hola ${offerTarget.authorName}, creo que encaja mi ${l.type.toLowerCase()} en ${l.neighborhood || l.city} (${formatDemandEuro(l.price)} · ${l.rooms} hab.). Ref: ${l.rastreaReference || l.id}.`
                        )
                      }
                      className="rounded-lg border border-[#d6dee8] bg-[#f8fafc] p-2 text-left text-[11px] transition-colors hover:border-[#ff4d36]"
                    >
                      <p className="truncate font-extrabold text-[#06143d]">
                        {l.neighborhood || l.city}
                      </p>
                      <p className="font-mono text-[#0b7a4b] tabular-nums">
                        {formatDemandEuro(l.price)} · {l.rooms} hab.
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="mt-4 block">
              <span className="text-[11px] font-bold text-[#4f6278]">Mensaje de presentación</span>
              <textarea
                rows={3}
                value={offerNote}
                onChange={(e) => setOfferNote(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d6dee8] p-2.5 text-xs text-[#06143d]"
              />
            </label>

            {offerSentNotice && (
              <p className="mt-2 rounded-lg border border-[#86efac] bg-[#ecfdf5] px-3 py-2 text-xs font-bold text-[#065f46]">
                {offerSentNotice}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {offerTarget.contactPhone && (
                <a
                  href={`https://wa.me/${offerTarget.contactPhone.replace(/\D/g, '')}?text=${encodeURIComponent(offerNote)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09623d]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Enviar por WhatsApp</span>
                </a>
              )}
              {offerTarget.contactEmail && (
                <a
                  href={`mailto:${offerTarget.contactEmail}?subject=${encodeURIComponent(`Propuesta para ${offerTarget.refCode || offerTarget.id}`)}&body=${encodeURIComponent(offerNote)}`}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#06143d] px-4 text-xs font-extrabold text-white hover:bg-[#1a3668]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Enviar correo</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  handleCopyContact(offerNote);
                  setOfferSentNotice('Mensaje copiado al portapapeles.');
                }}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] hover:border-[#0f2342]"
              >
                {copiedContact ? (
                  <>
                    <Check className="h-4 w-4 text-[#0b7a4b]" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New demand form modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Publicar demanda de vivienda o habitación"
          onClick={() => setFormOpen(false)}
        >
          <form
            onSubmit={handleCreateDemand}
            className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-[#dce3ec] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1 text-xs font-extrabold text-[#ff4d36] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Gratuito y anónimo</span>
                </p>
                <h2 className="mt-0.5 font-display text-xl font-extrabold text-[#06143d]">
                  Publica qué vivienda o habitación buscas
                </h2>
              </div>
              <button
                type="button"
                aria-label="Cerrar formulario"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-[#5c6f84] hover:bg-[#f4f6f9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <p className="rounded-lg border border-[#fca5a5] bg-[#fee2e2] px-3 py-2 text-xs font-bold text-[#b91c1c]">
                {formError}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">¿Qué necesitas?</span>
                <select
                  value={formOp}
                  onChange={(e) => {
                    const next = e.target.value as DemandOperation;
                    setFormOp(next);
                    if (next === 'Habitación') {
                      setFormType('Habitación');
                      setMaxBudget(450);
                      setMinRooms(1);
                    } else if (next === 'Venta') {
                      setFormType('Piso');
                      setMaxBudget(220000);
                    } else {
                      setFormType('Piso');
                      setMaxBudget(950);
                    }
                  }}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-bold text-[#06143d]"
                >
                  <option value="Venta">Comprar vivienda</option>
                  <option value="Alquiler">Alquilar vivienda</option>
                  <option value="Habitación">Alquilar habitación</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Tipo de inmueble</span>
                <select
                  value={formOp === 'Habitación' ? 'Habitación' : formType}
                  disabled={formOp === 'Habitación'}
                  onChange={(e) => setFormType(e.target.value as PropertyType)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d] disabled:bg-[#f4f6f9]"
                >
                  <option value="Piso">Piso</option>
                  <option value="Ático">Ático</option>
                  <option value="Estudio">Estudio</option>
                  <option value="Habitación">Habitación</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Nombre visible</span>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ej. Ana y Jorge"
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Ciudad / localidad</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Barrio preferido</span>
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Ej. Russafa, Benimaclet..."
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Desde (€)</span>
                <input
                  type="number"
                  min={0}
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  placeholder="Opcional"
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Hasta (€)</span>
                <input
                  type="number"
                  min={100}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs font-bold text-[#06143d] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Mín. m²</span>
                <input
                  type="number"
                  min={8}
                  value={minAreaSqm}
                  onChange={(e) => setMinAreaSqm(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Mín. habs.</span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={minRooms}
                  onChange={(e) => setMinRooms(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] tabular-nums"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-bold text-[#4f6278]">Perfil / solvencia</span>
              <input
                type="text"
                value={solvencyNote}
                onChange={(e) => setSolvencyNote(e.target.value)}
                placeholder="Ej. Contrato indefinido / estudiante con aval / hipoteca pre-aprobada"
                className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-bold text-[#4f6278]">Descripción de tu búsqueda</span>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Cuéntanos qué valoras: luz, terraza, metro cerca, fecha de entrada..."
                className="mt-1 w-full rounded-lg border border-[#d6dee8] p-2.5 text-xs text-[#06143d]"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Teléfono / WhatsApp</span>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="600 000 000"
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Correo electrónico</span>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="h-10 rounded-xl border border-[#d6dee8] px-4 text-xs font-bold text-[#4f6278]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-10 rounded-xl bg-[#ff4d36] px-5 text-xs font-extrabold text-white hover:bg-[#e63e28]"
              >
                Publicar demanda ahora
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
