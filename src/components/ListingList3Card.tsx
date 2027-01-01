import { useState } from 'react';
import {
  Bath,
  BedDouble,
  Building2,
  Calculator,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  ImageOff,
  Images,
  Landmark,
  Lock,
  MapPin,
  Maximize2,
  MessageCircle,
  Navigation,
  Phone,
  Sparkles,
} from 'lucide-react';
import type { PropertyListing } from '../types';
import {
  getListingFeatureLabels,
  getListingPhotoCount,
  isSaleListing,
  getOriginalAdPhotoLabel,
  normalizeSafeListingUrl,
} from '../lib/listingFilters';
import { resolveListingCoords } from '../lib/listingMap';
import { resolveListingPlaceHistory } from '../lib/placeHistory';
import { PlaceHistoryModal } from './PlaceHistoryView';

interface ListingList3CardProps {
  listing: PropertyListing;
  isFavorite: boolean;
  canViewContact: boolean;
  isPortalHidden?: boolean;
  onToggleFavorite: (listingId: string) => void;
  onOpenListingMap?: (listing: PropertyListing) => void;
  onOpenRoutePlanner?: (listing: PropertyListing) => void;
  onOpenPhotos: (listing: PropertyListing) => void;
  onOpenContact: (listing: PropertyListing) => void;
  onOpenWhatsApp: (listing: PropertyListing) => void;
  onOpenFullSheet?: (listing: PropertyListing) => void;
  onOpenMortgage?: () => void;
  nearbyDistanceKm?: number | null;
}

function formatEuro(n: number): string {
  return `${Math.round(n).toLocaleString('es-ES', { useGrouping: true })} €`;
}

function estimateMonthlyMortgage(price: number): number {
  const loan = price * 0.8;
  const r = 0.03 / 12;
  const n = 360;
  return Math.round((loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
}

export function ListingList3Card({
  listing,
  isFavorite,
  canViewContact,
  isPortalHidden = false,
  onToggleFavorite,
  onOpenListingMap,
  onOpenRoutePlanner,
  onOpenPhotos,
  onOpenContact,
  onOpenWhatsApp,
  onOpenFullSheet,
  onOpenMortgage,
  nearbyDistanceKm = null,
}: ListingList3CardProps) {
  const [expanded, setExpanded] = useState(false);
  const [placeHistoryTab, setPlaceHistoryTab] = useState<'history' | 'map' | null>(null);
  const sale = isSaleListing(listing);
  const pricePerSqm =
    listing.areaSqm > 0 ? Math.round(listing.price / listing.areaSqm) : null;
  const monthlyMortgage = sale && listing.price > 0 ? estimateMonthlyMortgage(listing.price) : null;
  const features = getListingFeatureLabels(listing);

  const locationLabel = listing.street
    ? `${listing.street}, ${listing.neighborhood || listing.city}`
    : `${listing.neighborhood ? `${listing.neighborhood}, ` : ''}${listing.city}`;

  const headline = listing.street
    ? `${listing.type} en ${listing.street}`
    : `${listing.type} en ${listing.neighborhood || listing.city}`;

  const publishedLabel =
    listing.daysAgo === 0
      ? 'Publicado hoy'
      : listing.daysAgo === 1
      ? 'Publicado hace 1 día'
      : listing.daysAgo <= 30
      ? `Publicado hace ${listing.daysAgo} días`
      : `Publicado ${listing.publishedDate}`;

  return (
    <article
      data-testid="listing-list3-card"
      className="grid overflow-hidden rounded-2xl border border-[#dce3ec] bg-white transition-colors hover:border-[#0f2342]/30 sm:grid-cols-[260px_minmax(0,1fr)]"
    >
      {/* Left photo showcase */}
      <div className="relative flex min-h-[190px] flex-col justify-between overflow-hidden bg-[#0f2342] text-white sm:min-h-[218px]">
        <button
          type="button"
          onClick={() => onOpenPhotos(listing)}
          aria-label={`Ver fotos de ${headline}`}
          className="group relative flex h-full w-full flex-1 flex-col items-center justify-center bg-gradient-to-br from-[#06143d] via-[#0f2342] to-[#1a3668] p-5 text-center transition-colors hover:from-[#0b1f52]"
        >
          {listing.noPhoto ? (
            <>
              <ImageOff className="h-8 w-8 text-white/55" aria-hidden="true" />
              <span className="mt-2 text-xs font-bold text-white/80">
                Sin foto en origen
              </span>
            </>
          ) : (
            <>
              <Images
                className="h-9 w-9 text-[#ff8f7f] transition-transform group-hover:scale-105"
                aria-hidden="true"
              />
              <span className="mt-2 text-xs font-extrabold tracking-wide text-white uppercase">
                {(() => {
                  const count = getListingPhotoCount(listing);
                  if (typeof count === 'number' && count > 0) {
                    return (
                      <>
                        Ver{' '}
                        <span className="font-black text-[#ff922b] tabular-nums">
                          {count}
                        </span>{' '}
                        {count === 1 ? 'foto real' : 'fotos reales'}
                      </>
                    );
                  }
                  return 'Ver fotos reales';
                })()}
              </span>
              <span className="mt-1 text-[11px] text-[#cbd5e1]">
                {listing.portal ? `Origen: ${listing.portal}` : 'Anuncio de particular'}
              </span>
            </>
          )}
        </button>

        {/* Top subtle operation tag */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span
            className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold tracking-wide uppercase ${
              sale
                ? 'bg-[#ff4d36] text-white'
                : 'bg-[#0b7a4b] text-white'
            }`}
          >
            {sale ? 'Venta' : 'Alquiler'}
          </span>
          <span className="rounded-md bg-[#06143d]/80 px-2 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-xs">
            Particular
          </span>
        </div>

        {/* Bottom reference + price tone hint */}
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between text-[10.5px] font-mono text-white/85">
          <span className="rounded bg-black/50 px-1.5 py-0.5">
            {listing.rastreaReference || listing.id}
          </span>
          {listing.daysAgo <= 1 && (
            <span className="inline-flex items-center gap-1 rounded bg-[#0b7a4b] px-1.5 py-0.5 font-sans text-[10px] font-extrabold text-white">
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
              NUEVO
            </span>
          )}
        </div>
      </div>

      {/* Right structured content */}
      <div className="flex min-w-0 flex-col justify-between p-4 sm:p-5">
        <div>
          {/* Top title & timestamp */}
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onOpenFullSheet?.(listing)}
                className="block max-w-full truncate text-left font-display text-lg font-extrabold text-[#06143d] transition-colors hover:text-[#ff4d36]"
                title={headline}
              >
                {headline}
              </button>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {onOpenListingMap && (
                  <button
                    type="button"
                    onClick={() => onOpenListingMap(listing)}
                    className="inline-flex items-center gap-1 font-bold text-[#0073b7] hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Ver en mapa</span>
                  </button>
                )}
                {onOpenRoutePlanner && (
                  <button
                    type="button"
                    data-testid="listing-route-btn"
                    onClick={() => onOpenRoutePlanner(listing)}
                    className="inline-flex items-center gap-1 font-bold text-[#4f6278] hover:text-[#06143d]"
                  >
                    <Navigation className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>¿Cómo llegar?</span>
                  </button>
                )}
                <span className="truncate text-[#64748b]">{locationLabel}</span>
                {typeof nearbyDistanceKm === 'number' && Number.isFinite(nearbyDistanceKm) && (
                  <span className="font-bold text-[#0b7a4b] tabular-nums">
                    · a {nearbyDistanceKm.toFixed(1).replace('.', ',')} km
                  </span>
                )}
              </div>
            </div>
            <span className="shrink-0 text-[11px] font-semibold text-[#0b7a4b]">
              {publishedLabel}
            </span>
          </div>

          {/* Price + €/m² + mortgage estimator */}
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3 border-y border-[#eef2f6] py-2.5">
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                  {formatEuro(listing.price)}
                  {sale ? '' : (
                    <span className="ml-0.5 font-sans text-xs font-semibold text-[#5c6f84]">
                      /mes
                    </span>
                  )}
                </span>
                {typeof listing.previousPrice === 'number' &&
                  listing.previousPrice > listing.price && (
                    <span className="font-mono text-xs text-[#64748b] line-through tabular-nums">
                      {formatEuro(listing.previousPrice)}
                    </span>
                  )}
              </div>
              {pricePerSqm !== null && (
                <p className="mt-0.5 text-[11.5px] font-semibold text-[#5c6f84] tabular-nums">
                  {sale
                    ? `${pricePerSqm.toLocaleString('es-ES', { useGrouping: true })} €/m²`
                    : `${(listing.price / listing.areaSqm).toFixed(1).replace('.', ',')} €/m²`}
                </p>
              )}
            </div>

            {monthlyMortgage && (
              <button
                type="button"
                onClick={onOpenMortgage}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2342] tabular-nums transition-colors hover:text-[#ff4d36]"
              >
                <Calculator className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
                <span>Hipoteca desde {formatEuro(monthlyMortgage)}/mes</span>
              </button>
            )}
          </div>

          {/* Compact specs row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#4f6278] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
              {listing.type}
            </span>
            {listing.rooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                {listing.rooms} hab.
              </span>
            )}
            {listing.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                {listing.bathrooms} {listing.bathrooms === 1 ? 'baño' : 'baños'}
              </span>
            )}
            {listing.areaSqm > 0 && (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                {listing.areaSqm} m²
              </span>
            )}
            {listing.hasElevator && <span>Ascensor</span>}
            {features.slice(0, 2).map((feat) => (
              <span key={feat} className="text-[#0f2342]">
                {feat}
              </span>
            ))}
          </div>

          {/* Expandable features & description */}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#0073b7] hover:underline"
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{expanded ? 'Ocultar características' : 'Ver más características'}</span>
          </button>

          {expanded && (
            <div className="mt-2 rounded-xl border border-[#eef2f6] bg-[#f8fafc] p-3 text-xs leading-relaxed text-[#4f6278]">
              <p className="font-semibold text-[#06143d]">
                Anunciante: {listing.advertiserName || 'Particular'}
              </p>
              {features.length > 0 && (
                <p className="mt-1">Extras: {features.join(' · ')}</p>
              )}
              <p className="mt-1.5 line-clamp-4">{listing.description}</p>
            </div>
          )}
        </div>

        {/* Bottom action bar matching reference layout */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenWhatsApp(listing)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#09623d]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenContact(listing)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
            >
              {canViewContact ? (
                <Phone className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-[#92400e]" aria-hidden="true" />
              )}
              <span>{canViewContact ? 'Ver número' : 'Contactar'}</span>
            </button>
            <button
              type="button"
              data-testid="listing-history-btn"
              onClick={() => setPlaceHistoryTab('history')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3 text-xs font-bold text-[#1e40af] transition-colors hover:border-[#93c5fd] hover:bg-[#dbeafe]"
            >
              <Landmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>¿Cómo es la zona?</span>
            </button>
            <button
              type="button"
              data-testid="listing-nearby-btn"
              onClick={() => setPlaceHistoryTab('map')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3 text-xs font-bold text-[#1e40af] transition-colors hover:border-[#93c5fd] hover:bg-[#dbeafe]"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Ver qué hay cerca</span>
            </button>
            {onOpenFullSheet && (
              <button
                type="button"
                data-testid="open-our-sheet-btn"
                onClick={() => onOpenFullSheet(listing)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-bold text-[#334155] transition-colors hover:border-[#94a3b8] hover:bg-[#eef2f6] hover:text-[#0f2342]"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver nuestra ficha del anuncio</span>
              </button>
            )}
            {(() => {
              const safeUrl = normalizeSafeListingUrl(listing.listingUrl);
              if (!safeUrl) return null;
              if (isPortalHidden || !canViewContact) {
                return (
                  <button
                    type="button"
                    data-testid="open-original-ad-btn"
                    title="Disponible en Premium o desbloqueando este anuncio"
                    onClick={() => onOpenPhotos(listing)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 text-xs font-bold text-[#92400e] transition-colors hover:bg-[#fef3c7]"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{getOriginalAdPhotoLabel(listing, 'cta')}</span>
                  </button>
                );
              }
              return (
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="open-original-ad-btn"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0073b7]/35 bg-[#eff6ff] px-3 text-xs font-bold text-[#0073b7] transition-colors hover:bg-[#dbeafe]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{getOriginalAdPhotoLabel(listing, 'cta')}</span>
                </a>
              );
            })()}
          </div>

          <div className="flex items-center gap-3 text-xs font-bold text-[#5c6f84] tabular-nums">
            <span className="inline-flex items-center gap-1" title="Interesados">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {listing.interestedCount ?? 0}
            </span>
            <button
              type="button"
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(listing.id)}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                isFavorite
                  ? 'border-[#ffcdc6] bg-[#fff3f1] text-[#ff4d36]'
                  : 'border-[#d6dee8] bg-white text-[#64748b] hover:border-[#ff4d36] hover:text-[#ff4d36]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <PlaceHistoryModal
        history={
          placeHistoryTab
            ? resolveListingPlaceHistory({
                province: listing.province,
                city: listing.city,
                neighborhood: listing.neighborhood,
              })
            : null
        }
        zoneContext={
          placeHistoryTab
            ? (() => {
                const coords = resolveListingCoords(listing);
                return {
                  street: listing.street,
                  neighborhood: listing.neighborhood,
                  city: listing.city,
                  province: listing.province,
                  lat: coords.lat,
                  lng: coords.lng,
                  isSale: sale,
                };
              })()
            : undefined
        }
        initialTab={placeHistoryTab || 'history'}
        onClose={() => setPlaceHistoryTab(null)}
      />
    </article>
  );
}
