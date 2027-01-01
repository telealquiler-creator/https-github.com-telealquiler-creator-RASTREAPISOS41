import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import {
  DEMAND_OPERATION_META,
  formatDemandEuro,
  resolveDemandCoords,
  type BuyerDemandRecord,
} from '../lib/buyerDemands';

interface BuyerDemandsMapProps {
  demands: ReadonlyArray<BuyerDemandRecord>;
  variant?: 'mini' | 'section' | 'full';
  selectedDemandId?: string | null;
  focusedCoords?: { lat: number; lng: number; label?: string } | null;
  matchCountById?: Map<string, number>;
  onSelectDemand?: (demand: BuyerDemandRecord | null) => void;
  onOfferProperty?: (demand: BuyerDemandRecord) => void;
  onFilterZone?: (zone: string) => void;
  onExpandToFullMap?: () => void;
}

export function BuyerDemandsMap({
  demands,
  variant = 'full',
  selectedDemandId = null,
  focusedCoords = null,
  matchCountById,
  onSelectDemand,
  onOfferProperty,
  onFilterZone,
  onExpandToFullMap,
}: BuyerDemandsMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  const selectedDemand = useMemo(
    () => (selectedDemandId ? demands.find((d) => d.id === selectedDemandId) ?? null : null),
    [demands, selectedDemandId]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [39.4699, -0.3763],
      zoom: variant === 'mini' ? 11 : 12,
      minZoom: 6,
      maxZoom: 18,
      zoomControl: false,
      scrollWheelZoom: variant !== 'mini',
      attributionControl: variant !== 'mini',
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = group;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, [variant]);

  // Render demand pins cleanly grouped with slight deterministic jitter if overlapping
  useEffect(() => {
    const group = layerRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();
    if (demands.length === 0) return;

    const seenCoords = new Map<string, number>();
    const bounds: L.LatLngExpression[] = [];

    for (const demand of demands) {
      const base = resolveDemandCoords(demand);
      const bucketKey = `${base.lat.toFixed(4)}:${base.lng.toFixed(4)}`;
      const seenCount = seenCoords.get(bucketKey) ?? 0;
      seenCoords.set(bucketKey, seenCount + 1);

      const angle = seenCount * 1.9;
      const jitter = seenCount === 0 ? 0 : 0.0022 * Math.ceil(seenCount / 3);
      const lat = base.lat + Math.sin(angle) * jitter;
      const lng = base.lng + Math.cos(angle) * jitter;

      const meta = DEMAND_OPERATION_META[demand.operation];
      const isSelected = demand.id === selectedDemandId;
      const size = variant === 'mini' ? 14 : isSelected ? 34 : 26;

      const icon = L.divIcon({
        className: 'rp-demand-pin-wrapper',
        html:
          variant === 'mini'
            ? `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${meta.colorHex};border:2px solid #ffffff;box-shadow:0 2px 6px rgba(6,20,61,0.35);"></div>`
            : `<div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${meta.colorHex};color:#ffffff;font-family:'IBM Plex Mono',monospace;font-size:${isSelected ? '11px' : '10px'};font-weight:800;border:${isSelected ? '3px' : '2px'} solid #ffffff;box-shadow:0 4px 12px rgba(6,20,61,0.32);cursor:pointer;">${demand.operation === 'Venta' ? 'C' : demand.operation === 'Alquiler' ? 'A' : 'H'}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([lat, lng], { icon });
      marker.on('click', () => {
        if (variant === 'mini' && onExpandToFullMap) {
          onExpandToFullMap();
        }
        onSelectDemand?.(demand);
      });
      if (variant !== 'mini') {
        const shortTitle = `${meta.shortLabel} · ${demand.neighborhood || demand.city} · hasta ${formatDemandEuro(demand.maxBudget)}`;
        marker.bindTooltip(shortTitle, {
          direction: 'top',
          offset: [0, -14],
        });
      }
      marker.addTo(group);
      bounds.push([lat, lng]);
    }

    if (!focusedCoords && bounds.length > 0) {
      if (bounds.length === 1) {
        map.setView(bounds[0], 13, { animate: false });
      } else {
        map.fitBounds(L.latLngBounds(bounds), {
          padding: variant === 'mini' ? [16, 16] : [36, 36],
          maxZoom: 13,
          animate: false,
        });
      }
    }
  }, [demands, selectedDemandId, variant, focusedCoords, onSelectDemand, onExpandToFullMap]);

  // Smooth pan when a zone or card is explicitly focused
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedCoords) return;
    map.flyTo([focusedCoords.lat, focusedCoords.lng], 14, { duration: 0.45 });
  }, [focusedCoords]);

  const heightClass =
    variant === 'mini'
      ? 'h-[190px]'
      : variant === 'section'
      ? 'h-[360px] sm:h-[400px]'
      : 'h-[520px] sm:h-[600px]';

  const handleReset = () => {
    const map = mapRef.current;
    if (!map || demands.length === 0) return;
    const coords = demands.map((d) => {
      const c = resolveDemandCoords(d);
      return [c.lat, c.lng] as L.LatLngExpression;
    });
    map.fitBounds(L.latLngBounds(coords), {
      padding: [36, 36],
      maxZoom: 13,
      animate: true,
    });
  };

  return (
    <div
      className={`relative isolate overflow-hidden rounded-2xl border border-[#dce3ec] bg-[#e9eff5] ${heightClass}`}
      data-testid={`demands-map-${variant}`}
    >
      <div
        ref={containerRef}
        aria-label="Mapa interactivo de demandas de compradores e inquilinos"
        className="h-full w-full z-0"
      />

      {/* Top legend */}
      {variant !== 'mini' && (
        <div className="pointer-events-none absolute top-3 left-3 z-[400] flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#06143d] shadow-sm backdrop-blur-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff4d36]" />
            C · Compra
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#06143d] shadow-sm backdrop-blur-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0b7a4b]" />
            A · Alquiler
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#06143d] shadow-sm backdrop-blur-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0073b7]" />
            H · Habitación
          </span>
        </div>
      )}

      {/* Zoom controls */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col overflow-hidden rounded-xl border border-[#cfd6df] bg-white shadow-sm">
        <button
          type="button"
          aria-label="Acercar mapa de demandas"
          onClick={() => mapRef.current?.zoomIn()}
          className="flex h-8 w-8 items-center justify-center border-b border-[#e6ecf2] text-[#0f2342] transition-colors hover:bg-slate-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Alejar mapa de demandas"
          onClick={() => mapRef.current?.zoomOut()}
          className="flex h-8 w-8 items-center justify-center text-[#0f2342] transition-colors hover:bg-slate-50"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        {variant !== 'mini' && (
          <button
            type="button"
            aria-label="Ver todas las demandas"
            title="Ver todas las demandas"
            onClick={handleReset}
            className="flex h-8 w-8 items-center justify-center border-t border-[#e6ecf2] text-[#0f2342] transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Expand CTA for mini sidebar map */}
      {variant === 'mini' && onExpandToFullMap && (
        <button
          type="button"
          onClick={onExpandToFullMap}
          className="absolute bottom-2.5 left-2.5 right-2.5 z-[400] rounded-lg border border-[#d6dee8] bg-white/95 py-1.5 text-center text-[11px] font-extrabold text-[#06143d] shadow-sm transition-colors hover:border-[#0f2342] hover:bg-[#06143d] hover:text-white"
        >
          Ampliar mapa ({demands.length} demandas)
        </button>
      )}

      {/* Selected demand floating card inside map */}
      {variant !== 'mini' && selectedDemand && (() => {
        const meta = DEMAND_OPERATION_META[selectedDemand.operation];
        const matchCount = matchCountById?.get(selectedDemand.id) ?? 0;
        return (
          <div
            data-testid="demand-map-popup"
            className="absolute bottom-3 left-3 right-3 z-[450] max-w-md rounded-2xl border border-[#dce3ec] bg-white p-4 shadow-xl sm:right-auto"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className={`text-[11px] font-extrabold uppercase tracking-wide ${meta.textClass}`}>
                  {meta.roleBadge} · {selectedDemand.refCode || selectedDemand.id}
                </p>
                <h4 className="mt-0.5 truncate font-display text-base font-extrabold text-[#06143d]">
                  {meta.verbLabel} {selectedDemand.propertyType.toLowerCase()} en{' '}
                  {selectedDemand.neighborhood || selectedDemand.city}
                </h4>
              </div>
              <button
                type="button"
                aria-label="Cerrar ficha del mapa"
                onClick={() => onSelectDemand?.(null)}
                className="shrink-0 rounded-lg p-1 text-[#5c6f84] hover:bg-[#f4f6f9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-lg font-extrabold text-[#06143d] tabular-nums">
                Hasta {formatDemandEuro(selectedDemand.maxBudget)}
                <span className="ml-0.5 font-sans text-xs font-semibold text-[#5c6f84]">
                  {meta.priceSuffix}
                </span>
              </p>
              <span className="text-xs font-bold text-[#0b7a4b] tabular-nums">
                Encaja con {matchCount} {matchCount === 1 ? 'inmueble' : 'inmuebles'}
              </span>
            </div>
            <p className="mt-1.5 line-clamp-2 text-xs text-[#4f6278]">
              {selectedDemand.solvencyNote}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {onOfferProperty && (
                <button
                  type="button"
                  onClick={() => onOfferProperty(selectedDemand)}
                  className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-[#ff4d36] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
                >
                  Ofrecer mi vivienda
                </button>
              )}
              {onFilterZone && (
                <button
                  type="button"
                  onClick={() => onFilterZone(selectedDemand.neighborhood || selectedDemand.city)}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#0f2342]"
                >
                  Ver zona
                </button>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
