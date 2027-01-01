import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Bell,
  Bookmark,
  Building2,
  Check,
  Euro,
  Home,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { FilterState, SavedFilterNearby } from '../types';
import { PRICE_OPTIONS } from '../data/listings';
import { buildDefaultAlertName } from '../lib/alerts';
import {
  BATHROOM_FILTER_OPTIONS,
  ELEVATOR_FILTER_OPTIONS,
  FEATURE_FILTER_OPTIONS,
  OPERATION_TYPE_FILTER_OPTIONS,
  PROPERTY_TYPE_FILTER_OPTIONS,
  ROOM_FILTER_OPTIONS,
  SALE_PRICE_OPTIONS,
  matchesFilterSearchOption,
  togglePropertyTypeSelection,
} from '../lib/listingFilters';
import { extractFirstName } from '../lib/whatsappTemplates';
import type { FilterFacetCounts } from './FilterSidebar';

interface OnboardingSnapshot {
  filters: FilterState;
  operations: string[];
  propertyTypes: string[];
  hideNoAnswer: boolean;
  hideRejected: boolean;
}

interface PremiumFiltersOnboardingModalProps {
  open: boolean;
  draftFilters: FilterState;
  onChangeFilters: (next: FilterState) => void;
  selectedOperations: string[];
  onChangeOperations: (next: string[]) => void;
  selectedPropertyTypes: string[];
  onChangePropertyTypes: (next: string[]) => void;
  onResetFilters: () => void;
  provinces: string[];
  cities: string[];
  neighborhoods: string[];
  portals?: string[];
  showPortalFilter?: boolean;
  roomOptions?: string[];
  bathroomOptions?: string[];
  areaRangeOptions?: string[];
  featureOptions?: string[];
  availableDates: string[];
  favoritesCount: number;
  repeatedOwnersCount?: number;
  facetCounts: FilterFacetCounts;
  draftHideNoAnswer: boolean;
  onDraftHideNoAnswerChange: (next: boolean) => void;
  draftHideRejected: boolean;
  onDraftHideRejectedChange: (next: boolean) => void;
  nearbyFilter?: SavedFilterNearby | null;
  nearbyStatus?: 'idle' | 'locating' | 'error';
  nearbyError?: string | null;
  onRequestNearby?: (radiusKm?: number) => void;
  onSelectManualNearby?: (zoneQuery: string, radiusKm?: number) => boolean | void;
  onChangeNearbyRadius?: (radiusKm: number) => void;
  onClearNearby?: () => void;
  userEmail: string;
  userDisplayName?: string;
  alertsAvailable: boolean;
  onSaveAndApply: (payload: {
    filters: FilterState;
    selectedOperations: string[];
    selectedPropertyTypes: string[];
    filterName: string;
    createAlert: boolean;
    alertEmail: string;
  }) => void;
  onSkip: (snapshot: OnboardingSnapshot | null) => void;
}

const STEPS = [
  { id: 'operacion', label: 'Operación', short: '1' },
  { id: 'tipo', label: 'Tipo', short: '2' },
  { id: 'ubicacion', label: 'Zona', short: '3' },
  { id: 'precio', label: 'Precio', short: '4' },
  { id: 'espacio', label: 'Hab. / Baños', short: '5' },
  { id: 'extras', label: 'Extras', short: '6' },
  { id: 'guardar', label: 'Guardar', short: '7' },
] as const;

function toggleArrayItem(list: readonly string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function formatPriceChoice(amount: number): string {
  return `${amount.toLocaleString('es-ES')} €`;
}

export function PremiumFiltersOnboardingModal({
  open,
  draftFilters,
  onChangeFilters,
  selectedOperations,
  onChangeOperations,
  selectedPropertyTypes,
  onChangePropertyTypes,
  onResetFilters,
  provinces,
  cities,
  neighborhoods,
  roomOptions,
  bathroomOptions,
  featureOptions,
  facetCounts,
  draftHideNoAnswer,
  draftHideRejected,
  userEmail,
  userDisplayName = '',
  alertsAvailable,
  onSaveAndApply,
  onSkip,
}: PremiumFiltersOnboardingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [zoneTab, setZoneTab] = useState<'provinces' | 'cities' | 'neighborhoods'>('cities');
  const [zoneQuery, setZoneQuery] = useState('');
  const [alertEmail, setAlertEmail] = useState<string>(userEmail);
  const [filterName, setFilterName] = useState<string>('');
  const snapshotRef = useRef<OnboardingSnapshot | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      snapshotRef.current = {
        filters: JSON.parse(JSON.stringify(draftFilters)) as FilterState,
        operations: [...selectedOperations],
        propertyTypes: [...selectedPropertyTypes],
        hideNoAnswer: draftHideNoAnswer,
        hideRejected: draftHideRejected,
      };
      setStepIdx(0);
      setZoneTab(cities.length > 0 ? 'cities' : provinces.length > 0 ? 'provinces' : 'neighborhoods');
      setZoneQuery('');
      setAlertEmail(userEmail);
      setFilterName('');
    }
    wasOpenRef.current = open;
  }, [
    open,
    draftFilters,
    selectedOperations,
    selectedPropertyTypes,
    draftHideNoAnswer,
    draftHideRejected,
    userEmail,
    cities.length,
    provinces.length,
  ]);

  // Lock background scroll while wizard is open so zero outer scrollbar appears
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip(snapshotRef.current);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onSkip]);

  const isSaleOnly =
    selectedOperations.length === 1 && selectedOperations[0] === 'Venta';
  const priceOptions = isSaleOnly ? SALE_PRICE_OPTIONS : PRICE_OPTIONS;

  const activeZoneOptions = useMemo(() => {
    const raw =
      zoneTab === 'provinces'
        ? provinces
        : zoneTab === 'cities'
        ? cities
        : neighborhoods;
    const filtered = zoneQuery.trim()
      ? raw.filter((item) => matchesFilterSearchOption(item, zoneQuery))
      : raw;
    return filtered.slice(0, 18);
  }, [zoneTab, provinces, cities, neighborhoods, zoneQuery]);

  const activeZoneCounts =
    zoneTab === 'provinces'
      ? facetCounts.provinces
      : zoneTab === 'cities'
      ? facetCounts.cities
      : facetCounts.neighborhoods;

  const selectedZoneList = draftFilters[zoneTab];

  const effectiveRooms = roomOptions && roomOptions.length > 0 ? roomOptions : [...ROOM_FILTER_OPTIONS];
  const effectiveBathrooms =
    bathroomOptions && bathroomOptions.length > 0 ? bathroomOptions : [...BATHROOM_FILTER_OPTIONS];
  const effectiveFeatures =
    featureOptions && featureOptions.length > 0 ? featureOptions : [...FEATURE_FILTER_OPTIONS];

  const summaryTags = useMemo(() => {
    const tags: string[] = [];
    if (selectedOperations.length > 0) tags.push(selectedOperations.join(', '));
    if (selectedPropertyTypes.length > 0) {
      tags.push(
        selectedPropertyTypes.includes('Viviendas')
          ? 'Viviendas'
          : selectedPropertyTypes.slice(0, 2).join(', ')
      );
    }
    const zones = [
      ...draftFilters.provinces,
      ...draftFilters.cities,
      ...draftFilters.neighborhoods,
    ];
    if (zones.length > 0) tags.push(zones.slice(0, 2).join(', '));
    if (draftFilters.minPrice || draftFilters.maxPrice) {
      tags.push(
        `${draftFilters.minPrice ? `${Number(draftFilters.minPrice).toLocaleString('es-ES')}€` : '0€'} – ${
          draftFilters.maxPrice ? `${Number(draftFilters.maxPrice).toLocaleString('es-ES')}€` : 'Sin máx.'
        }`
      );
    }
    if ((draftFilters.rooms?.length ?? 0) > 0) tags.push(draftFilters.rooms!.slice(0, 2).join(', '));
    if ((draftFilters.bathrooms?.length ?? 0) > 0) tags.push(draftFilters.bathrooms!.slice(0, 2).join(', '));
    if ((draftFilters.elevator?.length ?? 0) > 0) tags.push(draftFilters.elevator!.join(', '));
    if ((draftFilters.features?.length ?? 0) > 0) tags.push(draftFilters.features!.slice(0, 2).join(', '));
    return tags;
  }, [selectedOperations, selectedPropertyTypes, draftFilters]);

  if (!open) return null;

  const matchCount = facetCounts.total;
  const rawSuggestedName = buildDefaultAlertName({
    filters: draftFilters,
    selectedOperations,
    selectedPropertyTypes,
  });
  const suggestedName =
    rawSuggestedName === 'Alerta personalizada' ? '' : rawSuggestedName;

  const rawFirst = extractFirstName(userDisplayName);
  const firstName =
    rawFirst && !rawFirst.includes('@')
      ? rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1)
      : '';

  const isFirstStep = stepIdx === 0;
  const isLastStep = stepIdx === STEPS.length - 1;
  const currentStep = STEPS[stepIdx];
  const progressPct = ((stepIdx + 1) / STEPS.length) * 100;

  const handleSave = (createAlert: boolean) => {
    onSaveAndApply({
      filters: draftFilters,
      selectedOperations,
      selectedPropertyTypes,
      filterName: filterName.trim() || suggestedName || 'Mis filtros iniciales',
      createAlert,
      alertEmail: alertEmail || userEmail,
    });
  };

  const quickPriceCaps = isSaleOnly
    ? [150000, 250000, 350000, 500000]
    : [700, 900, 1200, 1500];

  return (
    <div
      data-testid="premium-filters-onboarding-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-onboarding-title"
      className="rp-auth-backdrop fixed inset-0 z-[140] flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#06143d]/65 p-2.5 backdrop-blur-[4px] sm:p-4"
      onClick={() => onSkip(snapshotRef.current)}
    >
      <div
        className="rp-auth-pop flex max-h-[calc(100dvh-20px)] w-full max-w-[580px] flex-col overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="rp-auth-energy-bar pointer-events-none h-1.5 w-full shrink-0"
        />

        {/* Compact header */}
        <div className="shrink-0 bg-[#0f2342] px-4 py-3 text-white sm:px-5 sm:py-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-wide text-[#fde047] uppercase">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span data-testid="premium-onboarding-welcome">
                  {firstName ? `¡Hola ${firstName}!` : '¡Bienvenid@!'} · Paso {stepIdx + 1} de {STEPS.length}
                </span>
              </p>
              <h2
                id="premium-onboarding-title"
                className="mt-0.5 truncate font-display text-lg font-extrabold tracking-tight text-white sm:text-xl"
              >
                {currentStep.id === 'operacion' && '¿Qué operación buscas?'}
                {currentStep.id === 'tipo' && '¿Qué tipo de inmueble?'}
                {currentStep.id === 'ubicacion' && '¿Dónde quieres buscar?'}
                {currentStep.id === 'precio' && (isSaleOnly ? 'Tu presupuesto de compra' : 'Tu presupuesto mensual')}
                {currentStep.id === 'espacio' && 'Habitaciones y baños'}
                {currentStep.id === 'extras' && 'Ascensor y extras'}
                {currentStep.id === 'guardar' && 'Guarda tu filtro'}
              </h2>
            </div>

            <button
              type="button"
              data-testid="onboarding-close-btn"
              aria-label="Cerrar asistente de filtros"
              onClick={(e) => {
                e.stopPropagation();
                onSkip(snapshotRef.current);
              }}
              className="group pointer-events-auto relative z-30 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#cbd5e1] transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4.5 w-4.5 transition-transform duration-200 group-hover:rotate-90" aria-hidden="true" />
            </button>
          </div>

          {/* Clickable step bar */}
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ff4d36] via-[#ff7a00] to-[#fde047] transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-1 overflow-x-auto pb-0.5">
            {STEPS.map((s, idx) => {
              const isCurrent = idx === stepIdx;
              const isDone = idx < stepIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold transition-colors ${
                    isCurrent
                      ? 'bg-[#ff4d36] text-white'
                      : isDone
                      ? 'bg-white/15 text-[#fde047] hover:bg-white/25'
                      : 'text-[#94a3b8] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {isDone ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : <span>{s.short}</span>}
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused single-filter step body — designed to fit without scrolling */}
        <div className="flex min-h-[210px] flex-1 flex-col justify-center overflow-y-auto px-4 py-4 sm:min-h-[235px] sm:px-5 sm:py-5">
          {currentStep.id === 'operacion' && (
            <div key="step-operacion" className="rp-auth-tab-pane space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {OPERATION_TYPE_FILTER_OPTIONS.map((op) => {
                  const active = selectedOperations.includes(op);
                  const count = facetCounts.operations[op] ?? 0;
                  const Icon = op === 'Venta' ? Building2 : Home;
                  return (
                    <button
                      key={op}
                      type="button"
                      onClick={() => onChangeOperations(toggleArrayItem(selectedOperations, op))}
                      className={`group flex flex-col items-center justify-center gap-2 rounded-2xl border-2 px-4 py-6 text-center transition-all ${
                        active
                          ? 'border-[#ff4d36] bg-[#fff4f2] text-[#0f2342] shadow-sm'
                          : 'border-[#e2e8f0] bg-[#f8fafc] text-[#334155] hover:border-[#0f2342] hover:bg-white'
                      }`}
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                          active
                            ? 'bg-[#ff4d36] text-white'
                            : 'bg-white text-[#0f2342] group-hover:bg-[#0f2342] group-hover:text-white'
                        }`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="text-base font-extrabold">{op}</span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#64748b] tabular-nums shadow-2xs">
                        {count} anuncios
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-center text-xs text-[#64748b]">
                Si no eliges ninguna, verás alquiler y venta juntos.
              </p>
            </div>
          )}

          {currentStep.id === 'tipo' && (
            <div key="step-tipo" className="rp-auth-tab-pane space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {PROPERTY_TYPE_FILTER_OPTIONS.map((type) => {
                  const active = selectedPropertyTypes.includes(type);
                  const count = facetCounts.propertyTypes[type] ?? 0;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        onChangePropertyTypes(togglePropertyTypeSelection(selectedPropertyTypes, type))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                        active
                          ? 'border-[#ff4d36] bg-[#ff4d36] text-white shadow-xs'
                          : 'border-[#d6dee8] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342] hover:bg-white'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{type}</span>
                      <span
                        className={`text-[10.5px] tabular-nums ${
                          active ? 'text-white/85' : 'text-[#64748b]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentStep.id === 'ubicacion' && (
            <div key="step-ubicacion" className="rp-auth-tab-pane space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-lg bg-[#f1f5f9] p-0.5 text-xs font-bold">
                  {(
                    [
                      ['provinces', 'Provincia'],
                      ['cities', 'Ciudad'],
                      ['neighborhoods', 'Barrio'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setZoneTab(key);
                        setZoneQuery('');
                      }}
                      className={`rounded-md px-2.5 py-1 transition-colors ${
                        zoneTab === key
                          ? 'bg-white text-[#0f2342] shadow-2xs'
                          : 'text-[#64748b] hover:text-[#0f2342]'
                      }`}
                    >
                      {label}
                      {draftFilters[key].length > 0 && (
                        <span className="ml-1 text-[#ff4d36]">({draftFilters[key].length})</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
                <input
                  type="text"
                  value={zoneQuery}
                  onChange={(e) => setZoneQuery(e.target.value)}
                  placeholder="Buscar zona..."
                  className="h-9 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] pr-3 pl-9 text-xs font-semibold text-[#0f2342] focus:border-[#0073b7] focus:bg-white focus:outline-none"
                />
              </div>

              {activeZoneOptions.length === 0 ? (
                <p className="rounded-xl bg-[#f8fafc] py-5 text-center text-xs font-medium text-[#64748b]">
                  No hay zonas con ese texto.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {activeZoneOptions.map((zone) => {
                    const active = selectedZoneList.includes(zone);
                    const count = activeZoneCounts[zone] ?? 0;
                    return (
                      <button
                        key={zone}
                        type="button"
                        onClick={() =>
                          onChangeFilters({
                            ...draftFilters,
                            [zoneTab]: toggleArrayItem(selectedZoneList, zone),
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#0073b7] bg-[#0073b7] text-white'
                            : 'border-[#d6dee8] bg-white text-[#0f2342] hover:border-[#0f2342]'
                        }`}
                      >
                        <MapPin className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                        <span>{zone}</span>
                        <span
                          className={`text-[10px] tabular-nums ${
                            active ? 'text-white/80' : 'text-[#64748b]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {currentStep.id === 'precio' && (
            <div key="step-precio" className="rp-auth-tab-pane space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 flex items-center gap-1 text-xs font-bold text-[#334155]">
                    <Euro className="h-3.5 w-3.5 text-[#0f2342]" aria-hidden="true" />
                    Mínimo
                  </span>
                  <select
                    value={draftFilters.minPrice}
                    onChange={(e) =>
                      onChangeFilters({ ...draftFilters, minPrice: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3 text-sm font-bold text-[#0f2342] focus:border-[#0073b7] focus:bg-white focus:outline-none"
                  >
                    <option value="">Sin mínimo</option>
                    {priceOptions.map((val) => (
                      <option key={`min-${val}`} value={String(val)}>
                        {formatPriceChoice(val)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 flex items-center gap-1 text-xs font-bold text-[#334155]">
                    <Euro className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
                    Máximo
                  </span>
                  <select
                    value={draftFilters.maxPrice}
                    onChange={(e) =>
                      onChangeFilters({ ...draftFilters, maxPrice: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3 text-sm font-bold text-[#0f2342] focus:border-[#0073b7] focus:bg-white focus:outline-none"
                  >
                    <option value="">Sin máximo</option>
                    {priceOptions.map((val) => (
                      <option key={`max-${val}`} value={String(val)}>
                        {formatPriceChoice(val)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
                  Tope rápido
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickPriceCaps.map((cap) => {
                    const active = draftFilters.maxPrice === String(cap);
                    return (
                      <button
                        key={cap}
                        type="button"
                        onClick={() =>
                          onChangeFilters({
                            ...draftFilters,
                            maxPrice: active ? '' : String(cap),
                          })
                        }
                        className={`rounded-xl border px-3 py-2 text-xs font-extrabold tabular-nums transition-colors ${
                          active
                            ? 'border-[#ff4d36] bg-[#ff4d36] text-white'
                            : 'border-[#d6dee8] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342]'
                        }`}
                      >
                        Hasta {formatPriceChoice(cap)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {currentStep.id === 'espacio' && (
            <div key="step-espacio" className="rp-auth-tab-pane space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#0f2342]">
                  <BedDouble className="h-4 w-4 text-[#0073b7]" aria-hidden="true" />
                  <span>Habitaciones</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {effectiveRooms.map((room) => {
                    const current = draftFilters.rooms ?? [];
                    const active = current.includes(room);
                    const count = facetCounts.rooms?.[room] ?? 0;
                    return (
                      <button
                        key={room}
                        type="button"
                        onClick={() =>
                          onChangeFilters({
                            ...draftFilters,
                            rooms: toggleArrayItem(current, room),
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#0073b7] bg-[#0073b7] text-white'
                            : 'border-[#d6dee8] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342]'
                        }`}
                      >
                        <span>{room}</span>
                        <span className={`text-[10.5px] tabular-nums ${active ? 'text-white/80' : 'text-[#64748b]'}`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#0f2342]">
                  <Bath className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
                  <span>Baños</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {effectiveBathrooms.map((bath) => {
                    const current = draftFilters.bathrooms ?? [];
                    const active = current.includes(bath);
                    const count = facetCounts.bathrooms?.[bath] ?? 0;
                    return (
                      <button
                        key={bath}
                        type="button"
                        onClick={() =>
                          onChangeFilters({
                            ...draftFilters,
                            bathrooms: toggleArrayItem(current, bath),
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#ff4d36] bg-[#ff4d36] text-white'
                            : 'border-[#d6dee8] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342]'
                        }`}
                      >
                        <span>{bath}</span>
                        <span className={`text-[10.5px] tabular-nums ${active ? 'text-white/80' : 'text-[#64748b]'}`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {currentStep.id === 'extras' && (
            <div key="step-extras" className="rp-auth-tab-pane space-y-4">
              <div>
                <p className="mb-2 text-xs font-extrabold text-[#0f2342]">Ascensor</p>
                <div className="flex flex-wrap gap-2">
                  {ELEVATOR_FILTER_OPTIONS.map((opt) => {
                    const current = draftFilters.elevator ?? [];
                    const active = current.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          onChangeFilters({
                            ...draftFilters,
                            elevator: toggleArrayItem(current, opt),
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#0f2342] bg-[#0f2342] text-white'
                            : 'border-[#d6dee8] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342]'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-extrabold text-[#0f2342]">Características</p>
                <div className="flex flex-wrap gap-1.5">
                  {effectiveFeatures.map((feat) => {
                    const current = draftFilters.features ?? [];
                    const active = current.includes(feat);
                    return (
                      <button
                        key={feat}
                        type="button"
                        onClick={() =>
                          onChangeFilters({
                            ...draftFilters,
                            features: toggleArrayItem(current, feat),
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#ff4d36] bg-[#ff4d36] text-white'
                            : 'border-[#d6dee8] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342]'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" aria-hidden="true" />}
                        <span>{feat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {currentStep.id === 'guardar' && (
            <div key="step-guardar" className="rp-auth-tab-pane space-y-3.5">
              {summaryTags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {summaryTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-[#eef2ff] px-2.5 py-1 text-xs font-bold text-[#1e3a8a]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-[#f8fafc] px-3 py-2 text-xs font-semibold text-[#64748b]">
                  Sin filtros marcados: se guardará la vista completa del catálogo.
                </p>
              )}

              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-[#06143d]">
                  <Bookmark className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
                  <span>Nombre del filtro</span>
                </span>
                <input
                  id="onboarding-filter-name-input"
                  type="text"
                  data-testid="onboarding-filter-name-input"
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                  maxLength={80}
                  placeholder={suggestedName || 'Ej: Piso 2 hab. Ruzafa < 1.100 €'}
                  className="h-10 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-semibold text-[#06143d] placeholder:text-[#64748b] focus:border-[#0073b7] focus:bg-white focus:outline-none"
                />
              </label>

              {matchCount === 0 && alertsAvailable && (
                <div
                  data-testid="onboarding-zero-results-alert-box"
                  className="rounded-xl border border-[#fcd34d] bg-[#fffbeb] p-3"
                >
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#92400e]">
                    <Bell className="h-3.5 w-3.5 shrink-0 text-[#b45309]" aria-hidden="true" />
                    <span>Ahora mismo hay 0 resultados. Avísame por correo:</span>
                  </p>
                  <input
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="mt-2 h-9 w-full rounded-lg border border-[#fcd34d] bg-white px-3 text-xs text-[#06143d]"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky wizard navigation footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span
              data-testid="onboarding-match-count"
              className={`rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                matchCount > 0
                  ? 'bg-[#e6f7ee] text-[#0b7a4b]'
                  : 'bg-[#fef3c7] text-[#92400e]'
              }`}
            >
              {matchCount} resultado{matchCount === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#64748b] hover:text-[#0f2342]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Limpiar</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isFirstStep ? (
              <button
                type="button"
                onClick={() => onSkip(snapshotRef.current)}
                className="h-9 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#475569] hover:bg-[#f1f5f9]"
              >
                Saltar
              </button>
            ) : (
              <button
                type="button"
                data-testid="onboarding-prev-btn"
                onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#0f2342] hover:bg-[#f1f5f9]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Anterior</span>
              </button>
            )}

            {!isLastStep ? (
              <button
                type="button"
                data-testid="onboarding-next-btn"
                onClick={() => setStepIdx((prev) => Math.min(STEPS.length - 1, prev + 1))}
                className="rp-cta-shine rp-tactile-btn inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] px-4 text-xs font-extrabold text-white shadow-[0_6px_16px_-6px_rgba(255,90,31,0.65)]"
              >
                <span>Siguiente</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                {alertsAvailable && matchCount === 0 && (
                  <button
                    type="button"
                    data-testid="onboarding-create-alert-btn"
                    onClick={() => handleSave(true)}
                    className="rp-cta-shine rp-tactile-btn inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] px-3.5 text-xs font-extrabold text-white shadow-[0_6px_16px_-6px_rgba(255,90,31,0.65)]"
                  >
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Guardar y alerta</span>
                  </button>
                )}
                <button
                  type="button"
                  data-testid="onboarding-save-filters-btn"
                  onClick={() => handleSave(false)}
                  className={`rp-tactile-btn inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-extrabold ${
                    matchCount === 0 && alertsAvailable
                      ? 'border border-[#0f2342] bg-white text-[#0f2342] hover:bg-[#f1f5f9]'
                      : 'rp-cta-shine bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] text-white shadow-[0_6px_16px_-6px_rgba(255,90,31,0.65)]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Finalizar y guardar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
