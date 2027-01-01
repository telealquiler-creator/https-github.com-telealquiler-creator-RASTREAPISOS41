import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bus,
  Building2,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import type { PropertyListing } from '../types';
import {
  computeNeighborhoodProfiles,
  type NeighborhoodProfile,
} from '../lib/valuation';
import { matchesFilterSearchOption } from '../lib/listingFilters';

interface NeighborhoodExplorerViewProps {
  listings: PropertyListing[];
  onBackHome: () => void;
  onExploreOnMap: (city: string, neighborhood: string) => void;
}

export function NeighborhoodExplorerView({
  listings,
  onBackHome,
  onExploreOnMap,
}: NeighborhoodExplorerViewProps) {
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const profiles = useMemo(
    () => computeNeighborhoodProfiles(listings, 6),
    [listings]
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return profiles.slice(0, 24);
    return profiles
      .filter(
        (p) =>
          matchesFilterSearchOption(p.neighborhood, query) ||
          matchesFilterSearchOption(p.city, query) ||
          matchesFilterSearchOption(p.transportHint, query)
      )
      .slice(0, 24);
  }, [profiles, query]);

  const comparedProfiles = useMemo(
    () =>
      selectedIds
        .map((id) => profiles.find((p) => p.id === id))
        .filter((x): x is NeighborhoodProfile => Boolean(x)),
    [selectedIds, profiles]
  );

  const toggleCompare = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12" data-testid="barrios-view">
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-[#06143d] px-5 py-6 text-white sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Volver a inicio</span>
        </button>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0073b7] text-white">
              <MapPin className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Encuentra el mejor barrio
              </h1>
              <p className="mt-1 text-sm text-white/80">
                Compara precios reales por m², oferta disponible, transporte y servicios antes de elegir dónde vivir.
              </p>
            </div>
          </div>

          <div className="relative w-full max-w-xs">
            <Search
              className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#64748b]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar barrio o ciudad..."
              aria-label="Buscar barrio"
              className="h-10 w-full rounded-xl border border-white/20 bg-white pl-9 pr-3 text-xs font-semibold text-[#06143d]"
            />
          </div>
        </div>
      </div>

      {/* Side-by-side comparison tray */}
      {comparedProfiles.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-extrabold text-[#06143d]">
              Comparativa rápida ({comparedProfiles.length} de 3 barrios)
            </h2>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-bold text-[#0073b7] hover:underline"
            >
              Limpiar comparativa
            </button>
          </div>
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#bfdbfe] text-[#4f6278]">
                <th className="py-2 pr-3 font-bold">Métrica</th>
                {comparedProfiles.map((p) => (
                  <th key={p.id} className="py-2 px-3 font-extrabold text-[#06143d]">
                    {p.neighborhood} ({p.city})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dbeafe] text-[#0f2342]">
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#4f6278]">Anuncios activos</td>
                {comparedProfiles.map((p) => (
                  <td key={p.id} className="py-2 px-3 font-mono font-bold tabular-nums">
                    {p.totalCount}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#4f6278]">Precio medio venta</td>
                {comparedProfiles.map((p) => (
                  <td key={p.id} className="py-2 px-3 font-mono font-bold tabular-nums">
                    {p.avgSalePrice ? `${p.avgSalePrice.toLocaleString('es-ES')} €` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#4f6278]">€/m² venta</td>
                {comparedProfiles.map((p) => (
                  <td key={p.id} className="py-2 px-3 font-mono font-bold tabular-nums">
                    {p.avgSalePerSqm ? `${p.avgSalePerSqm.toLocaleString('es-ES')} €/m²` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#4f6278]">Precio medio alquiler</td>
                {comparedProfiles.map((p) => (
                  <td key={p.id} className="py-2 px-3 font-mono font-bold tabular-nums">
                    {p.avgRentPrice ? `${p.avgRentPrice.toLocaleString('es-ES')} €/mes` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#4f6278]">Transporte</td>
                {comparedProfiles.map((p) => (
                  <td key={p.id} className="py-2 px-3 text-[11px]">
                    {p.transportHint}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Grid of neighborhood cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => {
          const isCompared = selectedIds.includes(p.id);
          return (
            <article
              key={p.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition-colors ${
                isCompared ? 'border-[#0073b7]' : 'border-[#dce3ec]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                      {p.neighborhood}
                    </h3>
                    <p className="text-xs font-medium text-[#5c6f84]">
                      {p.city} · {p.totalCount} anuncios activos
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.id)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      isCompared
                        ? 'border-[#0073b7] bg-[#0073b7] text-white'
                        : 'border-[#cbd5e1] text-[#0f2342] hover:border-[#0073b7]'
                    }`}
                  >
                    {isCompared ? 'Comparando' : 'Comparar'}
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#f8fafc] p-3">
                  <div>
                    <p className="text-[11px] text-[#5c6f84]">Venta media</p>
                    <p className="font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                      {p.avgSalePrice ? `${p.avgSalePrice.toLocaleString('es-ES')} €` : '—'}
                    </p>
                    {p.avgSalePerSqm && (
                      <p className="text-[10.5px] font-semibold text-[#0b7a4b] tabular-nums">
                        {p.avgSalePerSqm.toLocaleString('es-ES')} €/m²
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-[11px] text-[#5c6f84]">Alquiler medio</p>
                    <p className="font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                      {p.avgRentPrice ? `${p.avgRentPrice.toLocaleString('es-ES')} €` : '—'}
                    </p>
                    {p.avgRentPerSqm && (
                      <p className="text-[10.5px] font-semibold text-[#0073b7] tabular-nums">
                        {p.avgRentPerSqm.toLocaleString('es-ES')} €/m²
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-[#475569]">
                  <p className="flex items-start gap-2">
                    <Bus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0073b7]" aria-hidden="true" />
                    <span>{p.transportHint}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
                    <span>{p.servicesHint}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff4d36]" aria-hidden="true" />
                    <span>{p.lifestyleHint}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onExploreOnMap(p.city, p.neighborhood)}
                className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0f2342] text-xs font-extrabold text-white transition-colors hover:bg-[#ff4d36]"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver anuncios en el mapa</span>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
