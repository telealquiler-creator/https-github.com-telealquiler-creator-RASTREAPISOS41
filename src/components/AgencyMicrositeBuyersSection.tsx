import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Search,
} from 'lucide-react';
import {
  type AgencyBuyerDemand,
  type AgencyMicrositeConfig,
  type AgencyOperation,
  computeDemandZoneStats,
  formatDemandDateEs,
  matchBuyerDemands,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeBuyersSectionProps {
  agency: AgencyMicrositeConfig;
  onContactWithDemand: (message: string, subject: string) => void;
  onGoToValuation: () => void;
}

const ITEMS_PER_PAGE = 8;

const ZONE_MAP_COORDS: Record<string, { x: number; y: number }> = {
  godella: { x: 24, y: 18 },
  'playa de farnals': { x: 78, y: 18 },
  villamarchante: { x: 14, y: 31 },
  villamarxant: { x: 14, y: 31 },
  trinitat: { x: 50, y: 32 },
  benimaclet: { x: 64, y: 30 },
  'la carrasca': { x: 74, y: 40 },
  'el carme': { x: 43, y: 39 },
  'la petxina': { x: 32, y: 48 },
  'el botanic': { x: 46, y: 48 },
  'sant francesc': { x: 53, y: 48 },
  arrancapins: { x: 37, y: 58 },
  'gran via': { x: 51, y: 58 },
  ruzafa: { x: 49, y: 65 },
  aiora: { x: 70, y: 54 },
  'cami fondo': { x: 69, y: 61 },
  'penya-roja': { x: 67, y: 69 },
  godelleta: { x: 12, y: 58 },
  torrent: { x: 21, y: 74 },
  paiporta: { x: 33, y: 84 },
  'na rovella': { x: 56, y: 79 },
};

function resolveZoneCoords(zone: string, idx: number): { x: number; y: number } {
  const key = (zone || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  if (key in ZONE_MAP_COORDS) return ZONE_MAP_COORDS[key];
  const angle = (idx * 2.39996) % (Math.PI * 2);
  const radius = 16 + (idx % 5) * 6;
  return {
    x: Math.max(12, Math.min(86, 50 + Math.cos(angle) * radius)),
    y: Math.max(18, Math.min(84, 50 + Math.sin(angle) * radius * 0.72)),
  };
}

export function AgencyMicrositeBuyersSection({
  agency,
  onContactWithDemand,
  onGoToValuation,
}: AgencyMicrositeBuyersSectionProps) {
  const [matcherOp, setMatcherOp] = useState<AgencyOperation>('Venta');
  const [matcherZone, setMatcherZone] = useState('');
  const [matcherPrice, setMatcherPrice] = useState('');
  const [matcherRooms, setMatcherRooms] = useState('');

  const [listOp, setListOp] = useState<AgencyOperation>('Venta');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [zoneQuery, setZoneQuery] = useState('');
  const [page, setPage] = useState(1);

  const buyersOnly = useMemo(
    () => agency.buyers.filter((b) => b.operation === 'Venta'),
    [agency.buyers]
  );
  const tenantsOnly = useMemo(
    () => agency.buyers.filter((b) => b.operation === 'Alquiler'),
    [agency.buyers]
  );
  const newThisWeek = useMemo(() => {
    const cutoff = Date.now() - 14 * 86_400_000;
    return agency.buyers.filter((b) => new Date(b.createdAt).getTime() >= cutoff).length;
  }, [agency.buyers]);

  const zoneStats = useMemo(
    () => computeDemandZoneStats(agency.buyers),
    [agency.buyers]
  );
  const topZones = zoneStats.slice(0, 7);
  const maxZoneCount = topZones[0]?.count || 1;

  const latestDemands = useMemo(
    () =>
      [...agency.buyers]
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .slice(0, 5),
    [agency.buyers]
  );

  const tickerText = useMemo(() => {
    if (agency.buyers.length === 0) return [];
    return agency.buyers.slice(0, 8).map((b) => {
      const who = b.operation === 'Alquiler' ? 'Nuevo inquilino' : 'Nuevo comprador';
      const budget =
        b.operation === 'Alquiler'
          ? `hasta ${b.maxBudget.toLocaleString('es-ES')} €/mes`
          : `hasta ${b.maxBudget.toLocaleString('es-ES')} €`;
      return `${who} · ${b.zones.split(',')[0].trim()} · ${budget}`;
    });
  }, [agency.buyers]);

  const matchedDemands = useMemo(
    () =>
      matchBuyerDemands(agency.buyers, {
        operation: matcherOp,
        zone: matcherZone,
        price: matcherPrice ? Number(matcherPrice) : null,
        rooms: matcherRooms ? Number(matcherRooms) : null,
      }),
    [agency.buyers, matcherOp, matcherZone, matcherPrice, matcherRooms]
  );

  const filteredList = useMemo(() => {
    const base = listOp === 'Venta' ? buyersOnly : tenantsOnly;
    const minVal = minPrice ? Number(minPrice) : null;
    const maxVal = maxPrice ? Number(maxPrice) : null;
    const zNorm = zoneQuery
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

    return base.filter((b) => {
      if (minVal !== null && Number.isFinite(minVal) && b.maxBudget < minVal) return false;
      if (maxVal !== null && Number.isFinite(maxVal) && b.minBudget > maxVal) return false;
      if (zNorm) {
        const h = `${b.zones} ${b.propertyType} ${b.notes} ${b.referenceCode || ''}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!h.includes(zNorm)) return false;
      }
      return true;
    });
  }, [listOp, buyersOnly, tenantsOnly, minPrice, maxPrice, zoneQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredList.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleJumpToList = (op: AgencyOperation, zone?: string) => {
    setListOp(op);
    if (typeof zone === 'string') setZoneQuery(zone);
    setPage(1);
    document.getElementById('agency-demands-grid')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDemandCta = (b: AgencyBuyerDemand) => {
    const ref = b.referenceCode ? `N.º ${b.referenceCode}` : b.id;
    const budget =
      b.operation === 'Alquiler'
        ? `${b.maxBudget.toLocaleString('es-ES')} €/mes`
        : `${b.maxBudget.toLocaleString('es-ES')} €`;
    onContactWithDemand(
      `Hola, tengo una vivienda que podría encajar con la demanda ${ref} (${b.operation === 'Venta' ? 'Comprador' : 'Inquilino'} en ${b.zones}, hasta ${budget}).`,
      `Tengo una vivienda para la demanda ${ref}`
    );
  };

  const safeWhatsapp = agency.whatsapp.replace(/\D+/g, '');

  return (
    <div data-testid="microsite-buyers-view">
      {/* Dark Hero */}
      <section
        className="px-5 py-14 text-white sm:px-8 sm:py-16"
        style={{ backgroundColor: agency.colors.primaryDark }}
      >
        <div className="mx-auto max-w-6xl">
          <p
            className="text-xs font-semibold uppercase tracking-[0.14em]"
            style={{ color: agency.colors.accent }}
          >
            Cartera de clientes de {agency.name}
          </p>
          <h1 className="mt-4 max-w-3xl font-editorial-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
            Ellos ya buscan casa.
            <br />
            <span className="italic" style={{ color: agency.colors.accent }}>
              ¿Tienes la suya?
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Compradores e inquilinos verificados que buscan vivienda ahora mismo. Si la tuya
            encaja, te ponemos en contacto y gestionamos la operación con total discreción.
          </p>

          <div className="mt-8 flex flex-wrap gap-8 sm:gap-12">
            <div>
              <p
                className="font-editorial-serif text-4xl font-bold tabular-nums sm:text-5xl"
                style={{ color: agency.colors.accent }}
              >
                {buyersOnly.length}
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">
                Compradores
              </p>
            </div>
            <div>
              <p
                className="font-editorial-serif text-4xl font-bold tabular-nums sm:text-5xl"
                style={{ color: agency.colors.accent }}
              >
                {tenantsOnly.length}
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">
                Inquilinos
              </p>
            </div>
            <div>
              <p
                className="font-editorial-serif text-4xl font-bold tabular-nums sm:text-5xl"
                style={{ color: agency.colors.accent }}
              >
                {newThisWeek}
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">
                Recientes
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleJumpToList('Venta')}
              className="h-11 rounded-full px-6 text-xs font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              Ver compradores
            </button>
            <button
              type="button"
              onClick={() => handleJumpToList('Alquiler')}
              className="h-11 rounded-full border border-white/25 bg-white/5 px-6 text-xs font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-white/15"
            >
              Ver inquilinos
            </button>
            <button
              type="button"
              onClick={() =>
                onContactWithDemand(
                  'Hola, tengo una vivienda disponible para ofrecer a vuestra cartera de compradores e inquilinos.',
                  'Tengo una vivienda para vuestra cartera'
                )
              }
              className="h-11 rounded-full bg-[#22c55e] px-6 text-xs font-extrabold uppercase tracking-wide text-[#06210f] transition-opacity hover:opacity-90"
            >
              Tengo una vivienda
            </button>
          </div>
        </div>
      </section>

      {/* Brass ticker bar */}
      {tickerText.length > 0 && (
        <div
          className="overflow-x-auto px-4 py-2.5 text-xs font-bold whitespace-nowrap"
          style={{
            backgroundColor: agency.colors.accent,
            color: agency.colors.accentText,
          }}
        >
          <div className="mx-auto flex max-w-6xl items-center gap-8">
            {tickerText.map((entry, idx) => (
              <span key={idx} className="inline-flex shrink-0 items-center gap-2">
                <span aria-hidden="true">•</span>
                <span>{entry}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Matcher Calculator */}
      <section className="px-5 py-14 sm:px-8 sm:py-16" style={{ backgroundColor: agency.colors.canvas }}>
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 lg:grid-cols-[1.25fr_0.9fr]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: agency.colors.accent }}>
              ¿Tengo comprador para mi casa?
            </p>
            <h2 className="mt-2 font-editorial-serif text-3xl font-semibold sm:text-4xl" style={{ color: agency.colors.textDark }}>
              Descúbrelo en 10 segundos
            </h2>
            <p className="mt-2 max-w-xl text-sm" style={{ color: agency.colors.textMuted }}>
              Dinos dónde está tu vivienda y por cuánto la venderías o alquilarías. Te decimos
              al momento cuántos clientes de nuestra cartera encajan con ella.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {(['Venta', 'Alquiler'] as AgencyOperation[]).map((op) => {
                const active = matcherOp === op;
                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setMatcherOp(op)}
                    className="h-11 rounded-lg border text-xs font-extrabold uppercase tracking-wide transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: agency.colors.accent,
                            borderColor: agency.colors.accent,
                            color: agency.colors.accentText,
                          }
                        : {
                            backgroundColor: '#ffffff',
                            borderColor: '#e2e8f0',
                            color: agency.colors.textDark,
                          }
                    }
                  >
                    {op === 'Venta' ? 'Quiero vender' : 'Quiero alquilar'}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold" style={{ color: agency.colors.textDark }}>
                  Barrio o zona
                </label>
                <select
                  value={matcherZone}
                  onChange={(e) => setMatcherZone(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#d6d3cb] bg-white px-3 text-sm text-[#14171D]"
                >
                  <option value="">Cualquier zona de {agency.city}</option>
                  {zoneStats.map((z) => (
                    <option key={z.zone} value={z.zone}>
                      {z.zone} ({z.count})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold" style={{ color: agency.colors.textDark }}>
                  {matcherOp === 'Venta'
                    ? 'Precio aproximado de venta (€)'
                    : 'Alquiler mensual aproximado (€/mes)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={matcherPrice}
                  onChange={(e) => setMatcherPrice(e.target.value)}
                  placeholder={matcherOp === 'Venta' ? 'Ej.: 260000' : 'Ej.: 1100'}
                  className="h-11 w-full rounded-lg border border-[#d6d3cb] bg-white px-3 text-sm text-[#14171D] tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold" style={{ color: agency.colors.textDark }}>
                  Habitaciones
                </label>
                <select
                  value={matcherRooms}
                  onChange={(e) => setMatcherRooms(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#d6d3cb] bg-white px-3 text-sm text-[#14171D]"
                >
                  <option value="">Las que sean</option>
                  <option value="1">1 habitación</option>
                  <option value="2">2 habitaciones</option>
                  <option value="3">3 habitaciones</option>
                  <option value="4">4 o más habitaciones</option>
                </select>
              </div>
            </div>
          </div>

          <div
            className="flex flex-col justify-center rounded-2xl p-7 text-white sm:p-8"
            style={{ backgroundColor: agency.colors.primaryDark }}
          >
            <p
              className="text-[11px] font-bold uppercase tracking-[0.14em]"
              style={{ color: agency.colors.accent }}
            >
              Clientes que encajan
            </p>
            <p
              data-testid="matcher-count"
              className="mt-4 font-editorial-serif text-6xl font-bold tabular-nums"
              style={{ color: agency.colors.accent }}
            >
              {matchedDemands.length}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              {matchedDemands.length > 0
                ? `Tenemos ${matchedDemands.length} ${matchedDemands.length === 1 ? 'demanda verificada' : 'demandas verificadas'} de ${matcherOp === 'Venta' ? 'compra' : 'alquiler'} compatibles con estos criterios.`
                : 'Prueba a ampliar la zona o ajustar el precio para ver más clientes compatibles.'}
            </p>
            <button
              type="button"
              onClick={() =>
                onContactWithDemand(
                  `Hola, he usado el buscador de demandas (${matcherOp}${matcherZone ? ` en ${matcherZone}` : ''}${matcherPrice ? `, ${matcherPrice} €` : ''}) y me salen ${matchedDemands.length} clientes compatibles.`,
                  'Consulta sobre compradores compatibles'
                )
              }
              className="mt-6 inline-flex h-11 w-fit items-center justify-center rounded-full bg-[#22c55e] px-6 text-xs font-extrabold uppercase tracking-wide text-[#06210f] transition-opacity hover:opacity-90"
            >
              Cuéntanos tu vivienda
            </button>
          </div>
        </div>
      </section>

      {/* Demand Map & Split-flap Latest Demands */}
      <section
        className="px-5 py-14 text-white sm:px-8 sm:py-16"
        style={{ backgroundColor: agency.colors.primaryDark }}
      >
        <div className="mx-auto max-w-6xl">
          <p
            className="text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: agency.colors.accent }}
          >
            Dónde buscan nuestros clientes
          </p>
          <h2 className="mt-2 font-editorial-serif text-3xl font-semibold sm:text-4xl">
            El mapa de la demanda en {agency.city}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-white/70">
            Cada punto dorado representa un barrio con clientes buscando ahora mismo. Pulsa
            una zona para filtrar la cartera.
          </p>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.3fr_0.9fr]">
            {/* Spatial Demand Map */}
            <div className="relative h-[380px] overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d11]">
              <svg
                viewBox="0 0 100 100"
                className="h-full w-full"
                aria-label={`Mapa de demanda por zonas en ${agency.city}`}
              >
                <defs>
                  <pattern id="rp-demand-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path
                      d="M 10 0 L 0 0 0 10"
                      fill="none"
                      stroke="rgba(212,173,81,0.08)"
                      strokeWidth="0.3"
                    />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#rp-demand-grid)" />
                {/* Subtle coastline curve */}
                <path
                  d="M 85 0 Q 78 30 82 60 T 92 100"
                  fill="none"
                  stroke="rgba(212,173,81,0.22)"
                  strokeWidth="0.6"
                  strokeDasharray="2 2"
                />
                {zoneStats.map((z, idx) => {
                  const pt = resolveZoneCoords(z.zone, idx);
                  const r = 2.6 + Math.min(3.5, z.count * 0.9);
                  return (
                    <g
                      key={z.zone}
                      onClick={() => handleJumpToList(z.ventaCount >= z.alquilerCount ? 'Venta' : 'Alquiler', z.zone)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={r}
                        fill={agency.colors.accent}
                        fillOpacity="0.9"
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 0.9}
                        textAnchor="middle"
                        fontSize="2.7"
                        fontWeight="700"
                        fill={agency.colors.accentText}
                      >
                        {z.count}
                      </text>
                      <text
                        x={pt.x + r + 1.2}
                        y={pt.y + 1}
                        fontSize="2.6"
                        fontWeight="600"
                        fill="#f8fafc"
                      >
                        {z.zone}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute right-4 bottom-3 text-[11px] font-medium text-white/55">
                {agency.buyers.length} demandas activas · {zoneStats.length} zonas
              </div>
            </div>

            <div className="space-y-4">
              {/* Top zones bars */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="font-editorial-serif text-lg font-semibold text-white">
                  Dónde buscan más
                </h3>
                <div className="mt-4 space-y-2.5">
                  {topZones.map((z) => {
                    const widthPct = Math.max(12, Math.round((z.count / maxZoneCount) * 100));
                    return (
                      <button
                        key={z.zone}
                        type="button"
                        onClick={() =>
                          handleJumpToList(
                            z.ventaCount >= z.alquilerCount ? 'Venta' : 'Alquiler',
                            z.zone
                          )
                        }
                        className="group grid w-full grid-cols-[110px_1fr_28px] items-center gap-3 text-left text-xs"
                      >
                        <span className="truncate font-semibold text-white/85 group-hover:text-white">
                          {z.zone}
                        </span>
                        <span className="h-2.5 overflow-hidden rounded-full bg-white/10">
                          <span
                            className="block h-full rounded-full transition-all"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: agency.colors.accent,
                            }}
                          />
                        </span>
                        <span className="text-right font-mono font-bold tabular-nums text-white/80">
                          {z.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Split-flap board */}
              <div className="rounded-2xl border border-white/10 bg-[#080a0e] p-5">
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: agency.colors.accent }}
                >
                  Últimas demandas en entrar
                </p>
                <div className="mt-3 space-y-1.5 font-mono text-[11px] tracking-wider">
                  {latestDemands.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded bg-white/[0.04] px-2.5 py-1.5 text-white/90"
                    >
                      <span style={{ color: agency.colors.accent }}>
                        {d.operation === 'Alquiler' ? 'ALQUILA' : 'COMPRA '}
                      </span>
                      <span className="flex-1 truncate text-white/85">
                        {d.zones.split(',')[0].trim().toUpperCase()}
                      </span>
                      <span className="shrink-0 tabular-nums text-white">
                        {d.operation === 'Alquiler'
                          ? `${d.maxBudget.toLocaleString('es-ES')}€/M`
                          : `${Math.round(d.maxBudget / 1000)}K €`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Buyers & Tenants Grid */}
      <section
        id="agency-demands-grid"
        className="px-5 py-14 sm:px-8 sm:py-16"
        style={{ backgroundColor: agency.colors.canvas }}
      >
        <div className="mx-auto max-w-6xl">
          <p
            className="text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: agency.colors.accent }}
          >
            Elige a quién enseñarle tu vivienda
          </p>
          <h2
            className="mt-2 font-editorial-serif text-3xl font-semibold sm:text-4xl"
            style={{ color: agency.colors.textDark }}
          >
            Nuestros compradores e inquilinos
          </h2>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: agency.colors.textMuted }}>
            Pulsa «Tengo una vivienda así» en la demanda que encaje con la tuya. La foto es de
            referencia orientativa de nuestra cartera.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setListOp('Venta');
                setPage(1);
              }}
              className="h-11 rounded-lg border text-xs font-extrabold uppercase tracking-wide transition-colors"
              style={
                listOp === 'Venta'
                  ? {
                      backgroundColor: agency.colors.accent,
                      borderColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }
                  : {
                      backgroundColor: '#ffffff',
                      borderColor: '#e2e8f0',
                      color: agency.colors.textDark,
                    }
              }
            >
              Ver compradores ({buyersOnly.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setListOp('Alquiler');
                setPage(1);
              }}
              className="h-11 rounded-lg border text-xs font-extrabold uppercase tracking-wide transition-colors"
              style={
                listOp === 'Alquiler'
                  ? {
                      backgroundColor: agency.colors.accent,
                      borderColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }
                  : {
                      backgroundColor: '#ffffff',
                      borderColor: '#e2e8f0',
                      color: agency.colors.textDark,
                    }
              }
            >
              Ver inquilinos ({tenantsOnly.length})
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Precio desde (€)"
              className="h-10 rounded-lg border border-[#d6d3cb] bg-white px-3 text-xs text-[#14171D] tabular-nums"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Precio hasta (€)"
              className="h-10 rounded-lg border border-[#d6d3cb] bg-white px-3 text-xs text-[#14171D] tabular-nums"
            />
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={zoneQuery}
                onChange={(e) => {
                  setZoneQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Zona o barrio"
                className="h-10 w-full rounded-lg border border-[#d6d3cb] bg-white pr-3 pl-8 text-xs text-[#14171D]"
              />
            </div>
          </div>

          <p className="mt-4 text-xs font-semibold" style={{ color: agency.colors.textMuted }}>
            {filteredList.length} {listOp === 'Venta' ? 'compradores' : 'inquilinos'} buscando
            ahora mismo · página {safePage} de {totalPages}
          </p>

          {pageItems.length === 0 ? (
            <div className="mt-6 rounded-xl border border-[#e5e2da] bg-[#faf9f6] p-8 text-center text-sm text-[#5F6570]">
              No hay demandas con estos filtros. Prueba a limpiar el precio o la zona.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pageItems.map((b) => (
                <article
                  key={b.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#e5e2da] bg-white"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#1a1d24]">
                    <img
                      src={
                        b.imageUrl ||
                        agency.properties[0]?.imageUrl ||
                        '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg'
                      }
                      alt={`Referencia orientativa para ${b.zones}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <span className="absolute top-2.5 left-2.5 rounded bg-black/80 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                      N.º {b.referenceCode || b.id.slice(-3)}
                    </span>
                    <span
                      className="absolute top-2.5 right-2.5 rounded px-2 py-0.5 text-[10px] font-extrabold uppercase"
                      style={{
                        backgroundColor: agency.colors.accent,
                        color: agency.colors.accentText,
                      }}
                    >
                      {b.operation === 'Venta' ? 'Comprador' : 'Inquilino'}
                    </span>
                    <span className="absolute bottom-2 left-2.5 text-[10px] font-semibold text-white/90">
                      Busca algo así · {b.propertyType}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px]" style={{ color: agency.colors.textMuted }}>
                      Desde el {formatDemandDateEs(b.createdAt)}
                    </p>
                    <h3
                      className="mt-1 font-editorial-serif text-base font-semibold"
                      style={{ color: agency.colors.textDark }}
                    >
                      Vivienda en {b.zones.split(',')[0].trim()}
                    </h3>
                    <p
                      className="mt-1 font-display text-lg font-extrabold tabular-nums"
                      style={{ color: agency.colors.textDark }}
                    >
                      Hasta {b.maxBudget.toLocaleString('es-ES')}{' '}
                      {b.operation === 'Alquiler' ? '€/mes' : '€'}
                    </p>
                    {b.verified !== false && (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0b7a4b]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Demanda verificada por la agencia</span>
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDemandCta(b)}
                      className="mt-4 h-9 w-full rounded-lg text-[11px] font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: agency.colors.accent,
                        color: agency.colors.accentText,
                      }}
                    >
                      Tengo una vivienda así
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#d6d3cb] bg-white px-3 text-xs font-bold text-[#14171D] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Anterior</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#d6d3cb] bg-white px-3 text-xs font-bold text-[#14171D] disabled:opacity-40"
              >
                <span>Siguiente</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* How it works dark split */}
      <section
        className="px-5 py-14 text-white sm:px-8 sm:py-16"
        style={{ backgroundColor: agency.colors.primaryDark }}
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <img
              src={agency.sellImageUrl}
              alt={`Presentación de vivienda en ${agency.name}`}
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div>
            <p
              className="text-[11px] font-bold uppercase tracking-[0.14em]"
              style={{ color: agency.colors.accent }}
            >
              Así de fácil
            </p>
            <h2 className="mt-2 font-editorial-serif text-3xl font-semibold sm:text-4xl">
              Tu vivienda, delante de quien la busca
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Presentamos tu vivienda con fotografía profesional y la enseñamos directamente a
              los clientes verificados que ya encajan.
            </p>

            <div className="mt-6 space-y-3">
              {[
                {
                  n: '1',
                  t: 'Elige la demanda',
                  d: 'Busca por precio o zona la solicitud que encaje con tu vivienda.',
                },
                {
                  n: '2',
                  t: 'Escríbenos por WhatsApp o formulario',
                  d: 'Indícanos el número de la demanda para priorizar tu propiedad.',
                },
                {
                  n: '3',
                  t: 'Organizamos la visita',
                  d: 'Hablamos contigo, preparamos tu vivienda y la enseñamos al cliente.',
                },
              ].map((step) => (
                <div
                  key={step.n}
                  className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    {step.n}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{step.t}</h3>
                    <p className="mt-0.5 text-xs text-white/70">{step.d}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onContactWithDemand(
                  'Hola, quiero enseñar mi vivienda a vuestra cartera de compradores e inquilinos.',
                  'Quiero enseñar mi vivienda'
                )
              }
              className="mt-6 h-11 rounded-full px-6 text-xs font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              Quiero enseñar mi vivienda
            </button>
          </div>
        </div>
      </section>

      {/* Brass Valuation CTA Band */}
      <section
        className="px-5 py-12 text-center sm:px-8"
        style={{
          backgroundColor: agency.colors.accent,
          color: agency.colors.accentText,
        }}
      >
        <div className="mx-auto max-w-3xl">
          <h2 className="font-editorial-serif text-3xl font-semibold sm:text-4xl">
            ¿No sabes cuánto vale tu vivienda?
          </h2>
          <p className="mt-2 text-sm opacity-85">
            Te hacemos una valoración gratuita y sin compromiso basada en cierres reales.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onGoToValuation}
              className="h-11 rounded-full px-6 text-xs font-extrabold uppercase tracking-wide text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: agency.colors.primaryDark }}
            >
              Valora tu vivienda gratis
            </button>
            <a
              href={`https://wa.me/${safeWhatsapp}?text=${encodeURIComponent(
                `Hola ${agency.name}, quiero solicitar una valoración gratuita de mi vivienda.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#22c55e] px-6 text-xs font-extrabold uppercase tracking-wide text-[#06210f] transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Escríbenos por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
      <div className="bg-[#f4f3ef] px-5 py-3 text-center text-[11px] text-[#5F6570]">
        Por privacidad no publicamos nombres, teléfonos ni correos de los clientes. Las fotos son
        referencias orientativas de nuestra cartera.
      </div>
    </div>
  );
}
