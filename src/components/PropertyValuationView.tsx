import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  FileText,
  Home,
  MapPin,
  PlusCircle,
  TrendingUp,
} from 'lucide-react';
import type { PropertyListing, PropertyType } from '../types';
import {
  CONDITION_OPTIONS,
  calculatePropertyValuation,
  type PropertyCondition,
  type ValuationExtras,
} from '../lib/valuation';

export interface ValuationPrefillPayload {
  city: string;
  neighborhood: string;
  propertyType: PropertyType;
  areaSqm: number;
  rooms: number;
  bathrooms: number;
  salePrice: number;
  rentPrice: number;
  extras: ValuationExtras;
}

interface PropertyValuationViewProps {
  listings: PropertyListing[];
  onBackHome: () => void;
  onPublishFromValuation: (prefill: ValuationPrefillPayload) => void;
  onOpenProcedures: () => void;
  onOpenMortgage: () => void;
  onOpenPlans?: () => void;
}

interface OfficialAppraisalRequest {
  id: string;
  purpose: string;
  address: string;
  city: string;
  areaSqm: number;
  propertyType: PropertyType;
  fullName: string;
  email: string;
  phone: string;
  notes: string;
  createdAt: string;
}

const APPRAISAL_STORAGE_KEY = 'rastreapisos_official_appraisals_v1';
const PROPERTY_TYPES: PropertyType[] = ['Piso', 'Ático', 'Estudio', 'Habitación'];

function formatEuro(val: number): string {
  return `${Math.round(val).toLocaleString('es-ES', { useGrouping: true })} €`;
}

export function PropertyValuationView({
  listings,
  onBackHome,
  onPublishFromValuation,
  onOpenProcedures,
  onOpenMortgage,
  onOpenPlans,
}: PropertyValuationViewProps) {
  const [activeTab, setActiveTab] = useState<'estimacion' | 'oficial'>('estimacion');
  const [showMoreExtras, setShowMoreExtras] = useState<boolean>(false);

  // Cities derived from real catalog
  const cities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of listings) {
      const c = (l.city || '').trim();
      if (c) counts.set(c, (counts.get(c) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30)
      .map(([c]) => c);
  }, [listings]);

  // Valuation form fields
  const [street, setStreet] = useState('');
  const [streetNumber, setStreetNumber] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState<string>(cities[0] || 'València');
  const [neighborhood, setNeighborhood] = useState<string>('');
  const [province, setProvince] = useState<string>('Valencia');
  const [block, setBlock] = useState('');
  const [stair, setStair] = useState('');
  const [floor, setFloor] = useState('');
  const [door, setDoor] = useState('');
  const [cadastralRef, setCadastralRef] = useState('');
  const [cadastralNotice, setCadastralNotice] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('Piso');
  const [areaSqm, setAreaSqm] = useState<number>(85);
  const [rooms, setRooms] = useState<number>(3);
  const [bathrooms, setBathrooms] = useState<number>(2);
  const [currentAskingPrice, setCurrentAskingPrice] = useState<string>('');
  const [condition, setCondition] = useState<PropertyCondition>('buen_estado');
  const [buildYear, setBuildYear] = useState<string>('2005');
  const [extraNotes, setExtraNotes] = useState('');
  const [extras, setExtras] = useState<ValuationExtras>({
    hasElevator: true,
    hasTerrace: false,
    hasBalcony: false,
    hasParking: false,
    hasAirConditioning: false,
    hasPool: false,
    isFurnished: false,
  });

  // Official appraisal request form state
  const [offPurpose, setOffPurpose] = useState('Hipoteca bancaria');
  const [offAddress, setOffAddress] = useState('');
  const [offCity, setOffCity] = useState(cities[0] || 'València');
  const [offArea, setOffArea] = useState(85);
  const [offType, setOffType] = useState<PropertyType>('Piso');
  const [offName, setOffName] = useState('');
  const [offEmail, setOffEmail] = useState('');
  const [offPhone, setOffPhone] = useState('');
  const [offNotes, setOffNotes] = useState('');
  const [offError, setOffError] = useState<string | null>(null);
  const [offSubmittedId, setOffSubmittedId] = useState<string | null>(null);

  const neighborhoods = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of listings) {
      if ((l.city || '').toLowerCase() !== city.toLowerCase()) continue;
      const nb = (l.neighborhood || '').trim();
      if (nb) counts.set(nb, (counts.get(nb) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 40)
      .map(([n]) => n);
  }, [listings, city]);

  const result = useMemo(
    () =>
      calculatePropertyValuation(listings, {
        city,
        neighborhood,
        propertyType,
        areaSqm,
        rooms,
        bathrooms,
        condition,
        extras,
      }),
    [listings, city, neighborhood, propertyType, areaSqm, rooms, bathrooms, condition, extras]
  );

  // Asking price vs. market estimate comparison
  const askingNumber = Number(currentAskingPrice);
  const askingDeltaPct =
    Number.isFinite(askingNumber) && askingNumber > 1000 && result.sale.estimated > 0
      ? Math.round(((askingNumber - result.sale.estimated) / result.sale.estimated) * 100)
      : null;

  const toggleExtra = (key: keyof ValuationExtras) => {
    setExtras((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCheckCadastral = () => {
    const cleaned = cadastralRef.trim().toUpperCase().replace(/\s+/g, '');
    if (cleaned.length !== 20 || !/^[A-Z0-9]{20}$/.test(cleaned)) {
      setCadastralNotice(
        'La referencia catastral española tiene 20 caracteres alfanuméricos. Revisa el código o consúltalo en el Catastro.'
      );
      return;
    }
    setCadastralRef(cleaned);
    setCadastralNotice(
      `Formato válido (${cleaned}). Puedes verificar superficie y año exacto en la Sede Electrónica del Catastro.`
    );
  };

  const handleSubmitOfficialAppraisal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offName.trim() || !offPhone.trim() || !offCity.trim()) {
      setOffError('Completa tu nombre, teléfono y ciudad para solicitar la tasación oficial.');
      return;
    }
    setOffError(null);
    const reqId = `TAS-${Date.now().toString().slice(-6)}`;
    const record: OfficialAppraisalRequest = {
      id: reqId,
      purpose: offPurpose,
      address: offAddress.trim(),
      city: offCity.trim(),
      areaSqm: Math.max(15, Number(offArea) || 85),
      propertyType: offType,
      fullName: offName.trim(),
      email: offEmail.trim(),
      phone: offPhone.trim(),
      notes: offNotes.trim(),
      createdAt: new Date().toISOString(),
    };
    try {
      const prev = JSON.parse(window.localStorage.getItem(APPRAISAL_STORAGE_KEY) || '[]');
      const next = Array.isArray(prev) ? [record, ...prev] : [record];
      window.localStorage.setItem(APPRAISAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setOffSubmittedId(reqId);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12" data-testid="valora-tu-casa-view">
      {/* 1. Navy Hero Header */}
      <section className="overflow-hidden rounded-3xl border border-[#dce3ec] bg-[#06143d] px-5 py-7 text-white sm:px-8 sm:py-9">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a inicio</span>
          </button>
          <span className="font-mono text-[11px] font-bold tracking-wide text-[#ff8f7f] uppercase">
            Valoración de inmuebles
          </span>
        </div>

        <div className="mt-5 max-w-3xl">
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Valora tu inmueble gratis y al instante
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
            Obtén una estimación orientativa en venta y alquiler calculada con los datos reales
            del catálogo de RastreaPisos, o solicita una tasación oficial homologada para
            bancos.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#fcd34d]/30 bg-[#92400e]/30 px-3 py-1.5 text-xs font-semibold text-[#fde68a]">
            La estimación online es orientativa y no sustituye una tasación oficial homologada.
          </p>
        </div>

        {/* 3 trust cards */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/12 bg-white/5 p-4">
            <TrendingUp className="h-5 w-5 text-[#34d399]" aria-hidden="true" />
            <p className="mt-2 font-display text-sm font-extrabold">Valoración precisa</p>
            <p className="mt-0.5 text-xs text-[#cbd5e1]">
              Calculada sobre precios reales y comparables activos del catálogo.
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-white/5 p-4">
            <MapPin className="h-5 w-5 text-[#ff8f7f]" aria-hidden="true" />
            <p className="mt-2 font-display text-sm font-extrabold">Análisis local</p>
            <p className="mt-0.5 text-xs text-[#cbd5e1]">
              Ajusta por municipio, barrio, superficie, estado de conservación y extras.
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-white/5 p-4">
            <FileCheck2 className="h-5 w-5 text-[#60a5fa]" aria-hidden="true" />
            <p className="mt-2 font-display text-sm font-extrabold">Tasación oficial</p>
            <p className="mt-0.5 text-xs text-[#cbd5e1]">
              Opción para solicitar informe homologado válido ante entidades bancarias.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Quick publish CTA banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce3ec] bg-white px-5 py-3.5">
        <p className="text-sm font-bold text-[#06143d]">
          ¿Quieres venderla o alquilarla sin comisiones? Publica tu anuncio gratis en 3 pasos.
        </p>
        <button
          type="button"
          onClick={() =>
            onPublishFromValuation({
              city,
              neighborhood,
              propertyType,
              areaSqm,
              rooms,
              bathrooms,
              salePrice: result.sale.estimated,
              rentPrice: result.rent.estimated,
              extras,
            })
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#09623d]"
        >
          <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Publicar anuncio gratis</span>
        </button>
      </div>

      {/* 3. Main 2-tab switcher: Estimación Gratis | Tasación Oficial */}
      <div
        role="tablist"
        aria-label="Modo de valoración de inmueble"
        className="grid grid-cols-2 rounded-2xl border border-[#dce3ec] bg-white p-1.5"
      >
        <button
          type="button"
          role="tab"
          data-testid="valuation-tab-estimacion"
          aria-selected={activeTab === 'estimacion'}
          onClick={() => setActiveTab('estimacion')}
          className={`flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-extrabold transition-colors sm:text-sm ${
            activeTab === 'estimacion'
              ? 'bg-[#06143d] text-white'
              : 'text-[#4f6278] hover:text-[#06143d]'
          }`}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Estimación Gratis (Catálogo)</span>
        </button>
        <button
          type="button"
          role="tab"
          data-testid="valuation-tab-oficial"
          aria-selected={activeTab === 'oficial'}
          onClick={() => setActiveTab('oficial')}
          className={`flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-extrabold transition-colors sm:text-sm ${
            activeTab === 'oficial'
              ? 'bg-[#06143d] text-white'
              : 'text-[#4f6278] hover:text-[#06143d]'
          }`}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>Tasación Oficial Homologada</span>
        </button>
      </div>

      {activeTab === 'estimacion' ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
          {/* Left rich property form */}
          <div className="space-y-4 rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-6">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#06143d]">
                Conoce el valor de cualquier inmueble
              </h2>
              <p className="mt-1 text-xs text-[#5c6f84]">
                Introduce la ubicación y características para actualizar el rango mínimo,
                estimado y máximo al instante.
              </p>
            </div>

            {/* Address block */}
            <div className="space-y-3 border-t border-[#eef2f6] pt-4">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_96px_112px]">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Dirección (opcional)</span>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Calle, avenida..."
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Número</span>
                  <input
                    type="text"
                    value={streetNumber}
                    onChange={(e) => setStreetNumber(e.target.value)}
                    placeholder="10"
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">C. Postal</span>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="46006"
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] tabular-nums"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Municipio *</span>
                  <select
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setNeighborhood('');
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
                  >
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Barrio / zona</span>
                  <select
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
                  >
                    <option value="">Toda la localidad ({city})</option>
                    {neighborhoods.map((nb) => (
                      <option key={nb} value={nb}>
                        {nb}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Provincia</span>
                  <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Bloque</span>
                  <input
                    type="text"
                    value={block}
                    onChange={(e) => setBlock(e.target.value)}
                    placeholder="A"
                    className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Escalera</span>
                  <input
                    type="text"
                    value={stair}
                    onChange={(e) => setStair(e.target.value)}
                    placeholder="1"
                    className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Planta</span>
                  <input
                    type="text"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    placeholder="3"
                    className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Puerta</span>
                  <input
                    type="text"
                    value={door}
                    onChange={(e) => setDoor(e.target.value)}
                    placeholder="A"
                    className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs text-[#06143d]"
                  />
                </label>
              </div>
            </div>

            {/* Cadastral Reference helper */}
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">
                  Referencia catastral (opcional)
                </span>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    maxLength={20}
                    value={cadastralRef}
                    onChange={(e) => {
                      setCadastralRef(e.target.value.toUpperCase());
                      setCadastralNotice('');
                    }}
                    placeholder="1234567AB1234B0001AB"
                    className="h-9 min-w-0 flex-1 rounded-lg border border-[#d6dee8] bg-white px-3 font-mono text-xs text-[#06143d]"
                  />
                  <button
                    type="button"
                    onClick={handleCheckCadastral}
                    className="h-9 shrink-0 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] hover:border-[#0f2342]"
                  >
                    Comprobar
                  </button>
                </div>
              </label>
              {cadastralNotice ? (
                <p className="mt-1.5 text-[11px] font-semibold text-[#0b7a4b]">
                  {cadastralNotice}
                </p>
              ) : (
                <a
                  href="https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx?buscar=S"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#0073b7] hover:underline"
                >
                  <span>Consultar en Sede Electrónica del Catastro</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>

            {/* Property Type + Key Dimensions */}
            <div>
              <span className="text-[11px] font-bold text-[#4f6278]">Tipo de propiedad *</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PROPERTY_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPropertyType(t)}
                    className={`h-9 rounded-lg border text-xs font-bold transition-colors ${
                      propertyType === t
                        ? 'border-[#06143d] bg-[#06143d] text-white'
                        : 'border-[#d6dee8] bg-white text-[#4f6278] hover:border-[#0f2342]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">m² construidos *</span>
                <input
                  type="number"
                  min={10}
                  max={600}
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(Math.max(10, Number(e.target.value) || 0))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs font-bold text-[#06143d] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Habitaciones *</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={rooms}
                  onChange={(e) => setRooms(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs font-bold text-[#06143d] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Baños *</span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs font-bold text-[#06143d] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Año construc.</span>
                <input
                  type="number"
                  min={1900}
                  max={2027}
                  value={buildYear}
                  onChange={(e) => setBuildYear(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] tabular-nums"
                />
              </label>
            </div>

            {/* Current asking price comparison */}
            <label className="block">
              <span className="text-[11px] font-bold text-[#4f6278]">
                Precio de venta actual o deseado (€, opcional)
              </span>
              <input
                type="number"
                min={0}
                value={currentAskingPrice}
                onChange={(e) => setCurrentAskingPrice(e.target.value)}
                placeholder="Ej. 275000 — para comparar tu precio vs. el mercado"
                className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs font-bold text-[#06143d] tabular-nums"
              />
            </label>

            {/* Condition */}
            <div>
              <span className="text-[11px] font-bold text-[#4f6278]">Estado de conservación *</span>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                {CONDITION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCondition(opt.value)}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      condition === opt.value
                        ? 'border-[#ff4d36] bg-[#fff5f3]'
                        : 'border-[#d6dee8] bg-white hover:border-[#0f2342]'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#06143d]">{opt.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#5c6f84]">{opt.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Extras */}
            <div className="space-y-2">
              <div className="flex flex-wrap gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#06143d]">
                  <input
                    type="checkbox"
                    checked={extras.hasParking}
                    onChange={() => toggleExtra('hasParking')}
                    className="h-4 w-4 accent-[#ff4d36]"
                  />
                  <span>Garaje (+5%)</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#06143d]">
                  <input
                    type="checkbox"
                    checked={extras.hasElevator}
                    onChange={() => toggleExtra('hasElevator')}
                    className="h-4 w-4 accent-[#ff4d36]"
                  />
                  <span>Ascensor (+5%)</span>
                </label>
              </div>
              <button
                type="button"
                onClick={() => setShowMoreExtras((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0073b7] hover:underline"
              >
                {showMoreExtras ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Más características</span>
              </button>
              {showMoreExtras && (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#eef2f6] bg-[#f8fafc] p-3">
                  {(
                    [
                      { key: 'hasTerrace', label: 'Terraza (+6%)' },
                      { key: 'hasBalcony', label: 'Balcón (+2%)' },
                      { key: 'hasAirConditioning', label: 'Aire acondicionado (+2,5%)' },
                      { key: 'hasPool', label: 'Piscina (+4,5%)' },
                      { key: 'isFurnished', label: 'Amueblado (+2%)' },
                    ] as const
                  ).map((ex) => (
                    <label
                      key={ex.key}
                      className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#06143d]"
                    >
                      <input
                        type="checkbox"
                        checked={extras[ex.key]}
                        onChange={() => toggleExtra(ex.key)}
                        className="h-4 w-4 accent-[#ff4d36]"
                      />
                      <span>{ex.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <label className="block">
              <span className="text-[11px] font-bold text-[#4f6278]">
                Características adicionales (opcional)
              </span>
              <textarea
                rows={2}
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder="Ej. Vistas despejadas, orientación sur, reforma integral de cocina..."
                className="mt-1 w-full rounded-lg border border-[#d6dee8] p-2.5 text-xs text-[#06143d]"
              />
            </label>
          </div>

          {/* Right instant results panel */}
          <div className="space-y-4">
            {/* Sale valuation card */}
            <div className="rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-[#06143d]">
                  Valoración estimada de venta
                </p>
                <span className="text-xs font-medium text-[#5c6f84] tabular-nums">
                  {result.sale.scopeLabel} · {result.sale.sampleCount} comparables
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-extrabold text-[#06143d] tabular-nums sm:text-4xl">
                {formatEuro(result.sale.estimated)}
              </p>
              <p className="mt-1 text-xs font-bold text-[#0b7a4b] tabular-nums">
                {result.sale.pricePerSqm.toLocaleString('es-ES', { useGrouping: true })} €/m² ajustado
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#e2e8f0] pt-4 text-center">
                <div>
                  <p className="text-[11px] font-semibold text-[#5c6f84]">Mínimo</p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#0f2342] tabular-nums">
                    {formatEuro(result.sale.min)}
                  </p>
                </div>
                <div className="rounded-lg bg-[#fff3f1] py-1">
                  <p className="text-[11px] font-semibold text-[#c8321e]">Estimado</p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#ff4d36] tabular-nums">
                    {formatEuro(result.sale.estimated)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#5c6f84]">Máximo</p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#0f2342] tabular-nums">
                    {formatEuro(result.sale.max)}
                  </p>
                </div>
              </div>

              {/* Asking vs Market comparison */}
              {askingDeltaPct !== null && (
                <div
                  className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-bold tabular-nums ${
                    askingDeltaPct > 8
                      ? 'border-[#fdba74] bg-[#fff7ed] text-[#9a3412]'
                      : askingDeltaPct < -8
                      ? 'border-[#86efac] bg-[#ecfdf5] text-[#065f46]'
                      : 'border-[#93c5fd] bg-[#eff6ff] text-[#1e40af]'
                  }`}
                >
                  Valoración vs. tu precio ({formatEuro(askingNumber)}):{' '}
                  {askingDeltaPct > 0
                    ? `+${askingDeltaPct}% por encima de la estimación.`
                    : askingDeltaPct < 0
                    ? `${askingDeltaPct}% por debajo de la estimación (muy competitivo).`
                    : 'Alineado con la media del mercado.'}
                </div>
              )}
            </div>

            {/* Rent valuation card */}
            <div className="rounded-2xl border border-[#bbf7d0] bg-[#ecfdf5] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-[#065f46]">
                  Valoración estimada de alquiler mensual
                </p>
                <span className="text-xs font-medium text-[#065f46]/80 tabular-nums">
                  {result.rent.scopeLabel} · {result.rent.sampleCount} comparables
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-3xl font-extrabold text-[#06143d] tabular-nums">
                  {formatEuro(result.rent.estimated)}
                  <span className="ml-1 font-sans text-sm font-semibold text-[#065f46]">
                    / mes
                  </span>
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#065f46] tabular-nums">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                  Rentabilidad bruta est. {result.grossYieldPct.toLocaleString('es-ES')}%
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#bbf7d0] pt-4 text-center">
                <div>
                  <p className="text-[11px] font-semibold text-[#065f46]">Mínimo</p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                    {formatEuro(result.rent.min)}
                  </p>
                </div>
                <div className="rounded-lg bg-white/85 py-1">
                  <p className="text-[11px] font-semibold text-[#065f46]">Estimado</p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#0b7a4b] tabular-nums">
                    {formatEuro(result.rent.estimated)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#065f46]">Máximo</p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                    {formatEuro(result.rent.max)}
                  </p>
                </div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="space-y-2.5 rounded-2xl border border-[#dce3ec] bg-white p-5">
              <button
                type="button"
                data-testid="valuation-publish-cta"
                onClick={() =>
                  onPublishFromValuation({
                    city,
                    neighborhood,
                    propertyType,
                    areaSqm,
                    rooms,
                    bathrooms,
                    salePrice: result.sale.estimated,
                    rentPrice: result.rent.estimated,
                    extras,
                  })
                }
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ff4d36] text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Publicar este anuncio gratis (3 pasos)</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onOpenProcedures}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#d6dee8] bg-white text-xs font-bold text-[#0f2342] hover:border-[#0f2342]"
                >
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ver trámites</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenMortgage}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#d6dee8] bg-white text-xs font-bold text-[#0f2342] hover:border-[#0f2342]"
                >
                  <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Simular hipoteca</span>
                </button>
              </div>
            </div>

            {/* Real comparables list */}
            {result.comparablesSale.length > 0 && (
              <div className="rounded-2xl border border-[#dce3ec] bg-white p-5">
                <h3 className="font-display text-sm font-extrabold text-[#06143d]">
                  Comparables reales utilizados ({result.comparablesSale.length})
                </h3>
                <div className="mt-3 divide-y divide-[#eef2f6]">
                  {result.comparablesSale.slice(0, 4).map((comp) => (
                    <div
                      key={comp.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#06143d]">
                          {comp.neighborhood || comp.city} · {comp.type}
                        </p>
                        <p className="text-[#5c6f84] tabular-nums">
                          {comp.areaSqm} m² · {comp.rooms} hab.
                        </p>
                      </div>
                      <span className="shrink-0 font-mono font-extrabold text-[#0f2342] tabular-nums">
                        {formatEuro(comp.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Official homologated appraisal request tab */
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#dce3ec] bg-white p-6 sm:p-8">
          {offSubmittedId ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#0b7a4b]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#06143d]">
                Solicitud registrada ({offSubmittedId})
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5c6f84]">
                Hemos guardado tu solicitud de tasación oficial homologada para{' '}
                <strong>{offCity}</strong>. Un tasador certificado contactará contigo para
                confirmar visita y presupuesto cerrado.
              </p>
              <button
                type="button"
                onClick={() => setOffSubmittedId(null)}
                className="mt-5 h-10 rounded-xl bg-[#06143d] px-5 text-xs font-extrabold text-white"
              >
                Solicitar otra tasación
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitOfficialAppraisal} className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#06143d]">
                  Solicitar tasación oficial homologada
                </h2>
                <p className="mt-1 text-xs text-[#5c6f84]">
                  Informe emitido por sociedad homologada por el Banco de España, válido para
                  hipotecas, herencias, divorcios o compraventas.
                </p>
              </div>
              {offError && (
                <p className="rounded-lg border border-[#fca5a5] bg-[#fee2e2] px-3 py-2 text-xs font-bold text-[#b91c1c]">
                  {offError}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Finalidad</span>
                  <select
                    value={offPurpose}
                    onChange={(e) => setOffPurpose(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
                  >
                    <option>Hipoteca bancaria</option>
                    <option>Compraventa entre particulares</option>
                    <option>Herencia o reparto</option>
                    <option>Disolución / divorcio</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Tipo de inmueble</span>
                  <select
                    value={offType}
                    onChange={(e) => setOffType(e.target.value as PropertyType)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px_100px]">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Dirección del inmueble</span>
                  <input
                    type="text"
                    value={offAddress}
                    onChange={(e) => setOffAddress(e.target.value)}
                    placeholder="Calle, número, planta..."
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Municipio *</span>
                  <input
                    type="text"
                    value={offCity}
                    onChange={(e) => setOffCity(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">m² aprox.</span>
                  <input
                    type="number"
                    min={15}
                    value={offArea}
                    onChange={(e) => setOffArea(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] tabular-nums"
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Nombre completo *</span>
                  <input
                    type="text"
                    value={offName}
                    onChange={(e) => setOffName(e.target.value)}
                    placeholder="Tu nombre"
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Teléfono *</span>
                  <input
                    type="tel"
                    value={offPhone}
                    onChange={(e) => setOffPhone(e.target.value)}
                    placeholder="600 000 000"
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold text-[#4f6278]">Correo</span>
                  <input
                    type="email"
                    value={offEmail}
                    onChange={(e) => setOffEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="mt-1 h-10 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d]"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[11px] font-bold text-[#4f6278]">Comentarios</span>
                <textarea
                  rows={2}
                  value={offNotes}
                  onChange={(e) => setOffNotes(e.target.value)}
                  placeholder="Urgencia, horario preferido de visita..."
                  className="mt-1 w-full rounded-lg border border-[#d6dee8] p-2.5 text-xs text-[#06143d]"
                />
              </label>
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center rounded-xl bg-[#ff4d36] text-xs font-extrabold text-white hover:bg-[#e63e28]"
              >
                Solicitar presupuesto de tasación oficial
              </button>
            </form>
          )}
        </div>
      )}

      {/* 4. Professional banner */}
      {onOpenPlans && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce3ec] bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#06143d] text-white">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#06143d]">
                ¿Eres profesional inmobiliario o captador?
              </p>
              <p className="text-xs text-[#5c6f84]">
                Utiliza el tasador, los comparables y el tablón de demandas con tu red comercial.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPlans}
            className="h-9 rounded-lg border border-[#06143d] bg-white px-4 text-xs font-extrabold text-[#06143d] hover:bg-[#06143d] hover:text-white"
          >
            Ver planes profesionales
          </button>
        </div>
      )}
    </div>
  );
}
