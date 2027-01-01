import { useEffect, useMemo, useState } from 'react';
import {
  Bike,
  Bus,
  Car,
  ExternalLink,
  Footprints,
  LocateFixed,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import type { PropertyListing } from '../types';
import { resolveListingCoords, type GeoPoint } from '../lib/listingMap';
import {
  VALENCIA_ROUTE_ORIGINS,
  estimateAllModes,
  type TransportMode,
} from '../lib/routePlanner';

export interface RoutePlannerTarget {
  label: string;
  subtitle?: string;
  coords: GeoPoint;
}

interface RoutePlannerModalProps {
  open: boolean;
  onClose: () => void;
  target: RoutePlannerTarget | null;
  listings?: PropertyListing[];
}

const MODE_ICONS: Record<TransportMode, typeof Car> = {
  driving: Car,
  transit: Bus,
  bicycling: Bike,
  walking: Footprints,
};

export function RoutePlannerModal({
  open,
  onClose,
  target,
  listings = [],
}: RoutePlannerModalProps) {
  const [selectedOriginId, setSelectedOriginId] = useState<string>(
    VALENCIA_ROUTE_ORIGINS[0].id
  );
  const [customOrigin, setCustomOrigin] = useState<GeoPoint | null>(null);
  const [customOriginLabel, setCustomOriginLabel] = useState<string>('');
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [selectedDestKey, setSelectedDestKey] = useState<string>('');
  const [activeMode, setActiveMode] = useState<TransportMode>('driving');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && target) {
      setSelectedDestKey('');
      setGeoStatus('');
    }
  }, [open, target]);

  const fallbackDestinations = useMemo(() => {
    const sample = listings.slice(0, 12).map((l) => {
      const c = resolveListingCoords(l);
      return {
        id: l.id,
        label: `${l.neighborhood || l.city} · ${l.type} (${l.price.toLocaleString('es-ES')} €)`,
        subtitle: l.street || `${l.city}, ${l.province}`,
        coords: { lat: c.lat, lng: c.lng },
      };
    });
    return sample;
  }, [listings]);

  const activeOrigin = useMemo(() => {
    if (customOrigin) {
      return { label: customOriginLabel || 'Mi ubicación actual', coords: customOrigin };
    }
    const found =
      VALENCIA_ROUTE_ORIGINS.find((o) => o.id === selectedOriginId) ??
      VALENCIA_ROUTE_ORIGINS[0];
    return { label: found.label, coords: { lat: found.lat, lng: found.lng } };
  }, [customOrigin, customOriginLabel, selectedOriginId]);

  const activeDest: RoutePlannerTarget = useMemo(() => {
    if (selectedDestKey) {
      const match = fallbackDestinations.find((d) => d.id === selectedDestKey);
      if (match) return match;
    }
    if (target) return target;
    return {
      label: 'Plaza del Ayuntamiento (València)',
      subtitle: 'Centro de València',
      coords: { lat: 39.4699, lng: -0.3763 },
    };
  }, [selectedDestKey, fallbackDestinations, target]);

  const estimates = useMemo(
    () => estimateAllModes(activeOrigin.coords, activeDest.coords),
    [activeOrigin.coords, activeDest.coords]
  );

  const selectedEstimate =
    estimates.find((e) => e.mode === activeMode) ?? estimates[0];

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Tu navegador no admite geolocalización.');
      return;
    }
    setGeoStatus('Obteniendo ubicación...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomOrigin({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setCustomOriginLabel('Mi ubicación GPS actual');
        setGeoStatus('Ubicación actual fijada como origen.');
      },
      () => {
        setGeoStatus('No se pudo obtener tu GPS. Elige un punto de partida de la lista.');
      },
      { timeout: 6000 }
    );
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="route-planner-title"
      data-testid="route-planner-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dce3ec] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#e2e8f0] bg-[#06143d] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff4d36] text-white">
              <Navigation className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="route-planner-title" className="font-display text-lg font-extrabold">
                ¿Cómo llegar?
              </h2>
              <p className="text-xs text-white/80">
                Calcula tiempos estimados en coche, transporte público, bicicleta o a pie.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar planificador de ruta"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="route-origin-select"
                className="block text-xs font-bold text-[#0f2342]"
              >
                Punto de origen
              </label>
              <select
                id="route-origin-select"
                value={customOrigin ? '__gps__' : selectedOriginId}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__gps__') return;
                  setCustomOrigin(null);
                  setSelectedOriginId(val);
                  setGeoStatus('');
                }}
                className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold text-[#0f2342]"
              >
                {customOrigin && <option value="__gps__">{customOriginLabel}</option>}
                {VALENCIA_ROUTE_ORIGINS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0073b7] hover:underline"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Usar mi ubicación GPS</span>
              </button>
              {geoStatus && (
                <p className="text-[11px] text-[#4f6278]">{geoStatus}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="route-dest-select"
                className="block text-xs font-bold text-[#0f2342]"
              >
                Destino
              </label>
              <div className="flex items-start gap-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d36]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-[#06143d]">
                    {activeDest.label}
                  </p>
                  {activeDest.subtitle && (
                    <p className="truncate text-[11px] text-[#5c6f84]">
                      {activeDest.subtitle}
                    </p>
                  )}
                </div>
              </div>
              {fallbackDestinations.length > 0 && !target && (
                <select
                  id="route-dest-select"
                  value={selectedDestKey}
                  onChange={(e) => setSelectedDestKey(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-semibold text-[#0f2342]"
                >
                  <option value="">O elige un anuncio del catálogo…</option>
                  {fallbackDestinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {estimates.map((est) => {
              const Icon = MODE_ICONS[est.mode];
              const isSelected = est.mode === activeMode;
              return (
                <button
                  key={est.mode}
                  type="button"
                  onClick={() => setActiveMode(est.mode)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#0f2342] bg-[#0f2342] text-white'
                      : 'border-[#dce3ec] bg-white text-[#0f2342] hover:border-[#ff4d36]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isSelected ? 'text-[#ff7866]' : 'text-[#0073b7]'}`}
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-[11px] font-semibold opacity-85">
                    {est.label}
                  </span>
                  <span className="mt-0.5 font-display text-lg font-extrabold tabular-nums">
                    {est.durationLabel}
                  </span>
                  <span className="text-[10.5px] opacity-75 tabular-nums">
                    {est.estimatedDistanceKm.toLocaleString('es-ES')} km
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#0f2342]">
                  Ruta estimada en {selectedEstimate.label.toLowerCase()}
                </p>
                <p className="mt-0.5 text-xs text-[#4f6278] tabular-nums">
                  Distancia aprox. {selectedEstimate.estimatedDistanceKm.toLocaleString('es-ES')} km · Tiempo {selectedEstimate.durationLabel} · Emisiones est.{' '}
                  {selectedEstimate.co2Kg === 0
                    ? '0 kg CO₂'
                    : `${selectedEstimate.co2Kg.toLocaleString('es-ES')} kg CO₂`}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={selectedEstimate.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
              >
                <span>Abrir en Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={selectedEstimate.osmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#0f2342] bg-white px-4 text-xs font-extrabold text-[#0f2342] transition-colors hover:bg-[#0f2342] hover:text-white"
              >
                <span>Abrir en OpenStreetMap</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-2.5 text-[11px] text-[#64748b]">
              Tiempos calculados de forma orientativa según distancia geográfica y velocidad urbana media. El tráfico real y horarios de transporte se muestran al abrir el mapa externo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
