import { useMemo } from 'react';
import { Calculator, TrendingUp } from 'lucide-react';
import type { PropertyListing } from '../types';
import { isSaleListing } from '../lib/listingFilters';

interface MarketDistrictSummaryProps {
  listings: ReadonlyArray<PropertyListing>;
  onSelectDistrict?: (district: string) => void;
  onOpenMortgage?: () => void;
  onOpenValuation?: () => void;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

export function MarketDistrictSummary({
  listings,
  onSelectDistrict,
  onOpenMortgage,
  onOpenValuation,
}: MarketDistrictSummaryProps) {
  const stats = useMemo(() => {
    const saleItems = listings.filter((l) => isSaleListing(l) && l.price > 0);
    const activePool = saleItems.length >= 5 ? saleItems : listings.filter((l) => l.price > 0);
    const isSalePool = saleItems.length >= 5;

    const isReasonableRate = (rate: number) =>
      isSalePool ? rate >= 400 && rate <= 15000 : rate >= 4 && rate <= 50;

    const prices = activePool.map((l) => l.price);
    const sqmPrices = activePool
      .filter((l) => l.areaSqm >= 15)
      .map((l) => l.price / l.areaSqm)
      .filter(isReasonableRate);

    const byDistrict = new Map<
      string,
      { label: string; sqmValues: number[]; count: number }
    >();

    for (const l of activePool) {
      if (l.areaSqm < 15) continue;
      const rate = l.price / l.areaSqm;
      if (!isReasonableRate(rate)) continue;
      const label = (l.neighborhood || l.city || '').trim();
      if (!label) continue;
      const key = label.toLowerCase();
      const prev = byDistrict.get(key);
      if (prev) {
        prev.sqmValues.push(rate);
        prev.count += 1;
      } else {
        byDistrict.set(key, {
          label,
          sqmValues: [rate],
          count: 1,
        });
      }
    }

    const districtRows = [...byDistrict.values()]
      .filter((d) => d.count >= 2)
      .map((d) => {
        const med = median(d.sqmValues) ?? 0;
        return {
          label: d.label,
          medianSqm: med,
          est80: Math.round(med * 80),
          count: d.count,
        };
      })
      .sort((a, b) => a.medianSqm - b.medianSqm)
      .slice(0, 12);

    return {
      isSalePool,
      totalCount: activePool.length,
      medianPrice: median(prices),
      medianSqm: median(sqmPrices),
      districtRows,
    };
  }, [listings]);

  if (stats.totalCount === 0) return null;

  return (
    <section
      data-testid="list3-market-summary"
      className="mt-6 space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#06143d]">
            Datos reales del mercado en esta selección
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#5c6f84]">
            Calculado directamente sobre los anuncios visibles de{' '}
            {stats.isSalePool ? 'venta' : 'alquiler y venta'}. Son precios anunciados
            orientativos, no precios finales de cierre.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onOpenMortgage && (
            <button
              type="button"
              onClick={onOpenMortgage}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] hover:border-[#0f2342]"
            >
              <Calculator className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
              <span>Calcular cuota hipoteca</span>
            </button>
          )}
          {onOpenValuation && (
            <button
              type="button"
              onClick={onOpenValuation}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#06143d] px-3 text-xs font-bold text-white hover:bg-[#ff4d36]"
            >
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Valorar una vivienda</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Market KPIs */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
          <p className="text-[11px] font-bold text-[#5c6f84]">Anuncios analizados</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
            {stats.totalCount.toLocaleString('es-ES', { useGrouping: true })}
          </p>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
          <p className="text-[11px] font-bold text-[#5c6f84]">Precio mediano</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
            {stats.medianPrice
              ? `${Math.round(stats.medianPrice).toLocaleString('es-ES', { useGrouping: true })} €`
              : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
          <p className="text-[11px] font-bold text-[#5c6f84]">Mediana por m²</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#0b7a4b] tabular-nums">
            {stats.medianSqm
              ? `${Math.round(stats.medianSqm).toLocaleString('es-ES', { useGrouping: true })} €/m²`
              : '—'}
          </p>
        </div>
      </div>

      {/* District breakdown table */}
      {stats.districtRows.length > 0 && (
        <div>
          <h3 className="font-display text-sm font-extrabold text-[#06143d]">
            Precio mediano por barrio o zona
          </h3>
          <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#e2e8f0]">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[11px] font-extrabold text-[#4f6278]">
                  <th className="px-3.5 py-2.5">Barrio / zona</th>
                  <th className="px-3.5 py-2.5 text-right">Mediana €/m²</th>
                  <th className="px-3.5 py-2.5 text-right">Est. 80 m²</th>
                  <th className="px-3.5 py-2.5 text-right">Muestra</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f6]">
                {stats.districtRows.map((row) => (
                  <tr
                    key={row.label}
                    className="transition-colors hover:bg-[#f8fafc]"
                  >
                    <td className="px-3.5 py-2 font-bold text-[#0073b7]">
                      {onSelectDistrict ? (
                        <button
                          type="button"
                          onClick={() => onSelectDistrict(row.label)}
                          className="hover:underline"
                        >
                          {row.label}
                        </button>
                      ) : (
                        row.label
                      )}
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono font-bold text-[#06143d] tabular-nums">
                      {row.medianSqm.toLocaleString('es-ES', {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}{' '}
                      €/m²
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono text-[#4f6278] tabular-nums">
                      {row.est80.toLocaleString('es-ES', { useGrouping: true })} €
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono text-[#64748b] tabular-nums">
                      {row.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick dynamic FAQ */}
      <div className="border-t border-[#eef2f6] pt-4 text-xs leading-relaxed text-[#4f6278]">
        <h3 className="font-display text-sm font-extrabold text-[#06143d]">
          Preguntas frecuentes de esta búsqueda
        </h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="font-bold text-[#06143d]">
              ¿Cuánto cuesta de media una vivienda aquí?
            </p>
            <p className="mt-0.5">
              La mediana actual es de{' '}
              <strong className="tabular-nums">
                {stats.medianPrice
                  ? `${Math.round(stats.medianPrice).toLocaleString('es-ES', { useGrouping: true })} €`
                  : '—'}
              </strong>{' '}
              ({stats.medianSqm ? `${Math.round(stats.medianSqm).toLocaleString('es-ES', { useGrouping: true })} €/m²` : '—'}).
            </p>
          </div>
          {stats.districtRows.length >= 2 && (
            <div>
              <p className="font-bold text-[#06143d]">
                ¿Qué zonas presentan precios más ajustados?
              </p>
              <p className="mt-0.5">
                En la muestra actual destacan{' '}
                <strong>{stats.districtRows[0].label}</strong> y{' '}
                <strong>{stats.districtRows[1].label}</strong> por menor precio mediano por
                m².
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
