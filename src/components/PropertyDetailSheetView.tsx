import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Heart,
  Home,
  Landmark,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  StickyNote,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { AppView, PropertyListing } from '../types';
import {
  type CounterOfferItem,
  type ListingReviewItem,
  computeListingInsights,
  findOtherCityListings,
  findSimilarListings,
  loadListingReviews,
  saveCounterOffer,
  saveListingReviews,
} from '../lib/listingInsights';
import { buildListingDetailUrl } from '../lib/rentInsurance';
import { getOriginalAdPhotoLabel, normalizeSafeListingUrl } from '../lib/listingFilters';
import { buildTelegramDirectUrl, buildTelegramShareUrl } from '../lib/whatsappTemplates';
import { MortgageCalculatorPanel } from './MortgageCalculatorPanel';
import { RentInsuranceViabilityPanel } from './RentInsuranceViabilityPanel';
import { SectionHelpButton } from './SectionHelpButton';
import { WhatsAppIcon } from './WhatsAppIcon';
import { TelegramIcon } from './TelegramIcon';

export interface PropertyDetailSheetViewProps {
  listing: PropertyListing;
  allListings: readonly PropertyListing[];
  isFavorite: boolean;
  isContactUnlocked: boolean;
  canOpenOriginalAd?: boolean;
  userDisplayName: string;
  userEmail: string;
  userKey: string;
  existingNoteText?: string | null;
  onBackToList: () => void;
  onSelectListing: (next: PropertyListing) => void;
  onToggleFavorite: (listingId: string) => void;
  onOpenMap: (listing: PropertyListing) => void;
  onScheduleVisit: (listing: PropertyListing) => void;
  onSaveNote: (listingId: string, text: string) => void;
  onOpenUnlockOrStore: (listing: PropertyListing) => void;
  onRecordChat?: (listing: PropertyListing, message: string, channel: 'whatsapp' | 'telegram') => void;
  onReportError: (listing: PropertyListing) => void;
  onNavigateView: (view: AppView) => void;
  onOpenHelp: () => void;
}

const CONTACT_REASONS = [
  'Solicitar más información',
  'Concertar visita presencial',
  'Preguntar disponibilidad',
  'Hacer una contraoferta',
];

function buildWhatsAppHref(phoneFull: string, text: string): string {
  const digits = (phoneFull || '').replace(/\D/g, '');
  const withPrefix = digits.startsWith('34') ? digits : digits.length === 9 ? `34${digits}` : digits;
  return `https://wa.me/${withPrefix}?text=${encodeURIComponent(text)}`;
}

export function PropertyDetailSheetView({
  listing,
  allListings,
  isFavorite,
  isContactUnlocked,
  canOpenOriginalAd,
  userDisplayName,
  userEmail,
  userKey,
  existingNoteText = null,
  onBackToList,
  onSelectListing,
  onToggleFavorite,
  onOpenMap,
  onScheduleVisit,
  onSaveNote,
  onOpenUnlockOrStore,
  onRecordChat,
  onReportError,
  onNavigateView,
  onOpenHelp,
}: PropertyDetailSheetViewProps) {
  const op = listing.operation || 'Alquiler';
  const isSale = op === 'Venta';
  const mortgageRef = useRef<HTMLDivElement | null>(null);
  const insuranceRef = useRef<HTMLDivElement | null>(null);
  const contactRef = useRef<HTMLElement | null>(null);
  const [urlCopied, setUrlCopied] = useState(false);

  const ownSheetUrl = useMemo(() => buildListingDetailUrl(listing), [listing.id, listing.reference]);
  const safeOriginalUrl = normalizeSafeListingUrl(listing.listingUrl);
  const allowOriginalAd = canOpenOriginalAd ?? isContactUnlocked;

  const currentIdx = useMemo(
    () => allListings.findIndex((item) => item.id === listing.id),
    [allListings, listing.id]
  );
  const prevListing = currentIdx > 0 ? allListings[currentIdx - 1] : null;
  const nextListing =
    currentIdx >= 0 && currentIdx < allListings.length - 1
      ? allListings[currentIdx + 1]
      : null;

  const insights = useMemo(
    () => computeListingInsights(listing, allListings),
    [listing, allListings]
  );
  const similarListings = useMemo(
    () => findSimilarListings(listing, allListings, 6),
    [listing, allListings]
  );
  const otherCityListings = useMemo(
    () => findOtherCityListings(listing, allListings, 6),
    [listing, allListings]
  );


  // Chat box state
  const [contactReason, setContactReason] = useState(CONTACT_REASONS[0]);
  const [chatMessage, setChatMessage] = useState(
    `Hola ${listing.advertiserName || ''}, soy ${userDisplayName || 'un interesado'}. He visto tu ${listing.type.toLowerCase()} en ${listing.neighborhood || listing.city} (Ref. RP-${listing.reference}) en RastreaPisos y me gustaría recibir más información.`
      .replace('Hola ,', 'Hola,')
  );
  const [copiedMsg, setCopiedMsg] = useState('');

  // Quick visit card
  const [visitNote, setVisitNote] = useState('');

  // Note inline editor
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [noteText, setNoteText] = useState(existingNoteText || '');

  // Counteroffer modal/box
  const [showCounterOffer, setShowCounterOffer] = useState(false);
  const [offeredPrice, setOfferedPrice] = useState(
    Math.round(listing.price * 0.93)
  );
  const [offerNote, setOfferNote] = useState('');
  const [offerSaved, setOfferSaved] = useState('');

  // Reviews stored locally per listing
  const [reviews, setReviews] = useState<ListingReviewItem[]>(() =>
    loadListingReviews(listing.id)
  );
  const [reviewCategoryFilter, setReviewCategoryFilter] = useState<'todas' | ListingReviewItem['category']>('todas');
  const [reviewSort, setReviewSort] = useState<'recientes' | 'mejores'>('recientes');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revRating, setRevRating] = useState(5);
  const [revCategory, setRevCategory] = useState<ListingReviewItem['category']>('zona');
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    setNoteText(existingNoteText || '');
    setOfferedPrice(Math.round(listing.price * 0.93));
    setOfferSaved('');
    setReviews(loadListingReviews(listing.id));
    setChatMessage(
      `Hola ${listing.advertiserName || ''}, soy ${userDisplayName || 'un interesado'}. He visto tu ${listing.type.toLowerCase()} en ${listing.neighborhood || listing.city} (Ref. RP-${listing.reference}) en RastreaPisos y me gustaría recibir más información.`
        .replace('Hola ,', 'Hola,')
    );
  }, [listing.id, listing.advertiserName, listing.type, listing.neighborhood, listing.city, listing.reference, listing.price, existingNoteText, userDisplayName]);

  const titleHeadline = `${listing.type} en ${op} en ${[listing.street, listing.neighborhood, listing.city].filter(Boolean).join(', ')}`;

  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    [listing.street, listing.streetNumber, listing.neighborhood, listing.city, listing.province]
      .filter(Boolean)
      .join(', ')
  )}`;

  const featureTags = [
    listing.hasElevator ? 'Ascensor' : 'Sin ascensor',
    listing.isFurnished ? 'Amueblado' : null,
    listing.hasTerrace ? 'Terraza' : null,
    listing.hasAirConditioning ? 'Aire acondicionado' : null,
    `${listing.rooms} ${listing.rooms === 1 ? 'habitación' : 'habitaciones'}`,
    `${listing.bathrooms} ${listing.bathrooms === 1 ? 'baño' : 'baños'}`,
    listing.areaSqm > 0 ? `${listing.areaSqm} m²` : null,
  ].filter(Boolean) as string[];

  const filteredReviews = useMemo(() => {
    const base =
      reviewCategoryFilter === 'todas'
        ? reviews
        : reviews.filter((r) => r.category === reviewCategoryFilter);
    return base.slice().sort((a, b) =>
      reviewSort === 'mejores'
        ? b.rating - a.rating
        : b.createdAt.localeCompare(a.createdAt)
    );
  }, [reviews, reviewCategoryFilter, reviewSort]);

  const handleSaveReview = (e: FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    const item: ListingReviewItem = {
      id: `rev-${Date.now()}`,
      author: userDisplayName || userEmail || 'Usuario RastreaPisos',
      rating: revRating,
      category: revCategory,
      comment: revComment.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...reviews];
    setReviews(next);
    saveListingReviews(listing.id, next);
    setRevComment('');
    setShowReviewForm(false);
  };

  const handleSendCounterOffer = (e: FormEvent) => {
    e.preventDefault();
    const offer: CounterOfferItem = {
      id: `off-${Date.now()}`,
      listingId: listing.id,
      reference: listing.reference,
      originalPrice: listing.price,
      offeredPrice,
      note: offerNote.trim(),
      createdAt: new Date().toISOString(),
    };
    saveCounterOffer(userKey, offer);
    const msg = `Hola ${listing.advertiserName || ''}, en relación al anuncio RP-${listing.reference} (${listing.price.toLocaleString('es-ES')} €), me gustaría proponer una contraoferta orientativa de ${offeredPrice.toLocaleString('es-ES')} €.${offerNote.trim() ? ` ${offerNote.trim()}` : ''}`.replace('Hola ,', 'Hola,');
    setChatMessage(msg);
    setOfferSaved('Contraoferta guardada y preparada en el cuadro de Chat.');
    setShowCounterOffer(false);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(ownSheetUrl);
      setCopiedMsg('Enlace de nuestra ficha copiado');
      setUrlCopied(true);
      setTimeout(() => {
        setCopiedMsg('');
        setUrlCopied(false);
      }, 2500);
    } catch {
      setCopiedMsg('Copia el enlace desde la barra del navegador');
      setTimeout(() => setCopiedMsg(''), 2500);
    }
  };

  const scrollToMortgage = () => {
    mortgageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToInsurance = () => {
    insuranceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleApplyInsuranceToChat = (summaryLine: string) => {
    setChatMessage((prev) =>
      prev.includes('seguro de impago') ? prev : `${prev}\n\n${summaryLine}`
    );
    contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleWhatsApp = () => {
    if (!isContactUnlocked) {
      onOpenUnlockOrStore(listing);
      return;
    }
    onRecordChat?.(listing, chatMessage, 'whatsapp');
    const href = buildWhatsAppHref(listing.phoneFull, chatMessage);
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  const handleTelegram = () => {
    if (!isContactUnlocked) {
      onOpenUnlockOrStore(listing);
      return;
    }
    onRecordChat?.(listing, chatMessage, 'telegram');
    const href =
      buildTelegramDirectUrl(listing.phoneFull) ||
      buildTelegramShareUrl(chatMessage);
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  return (
    <div
      className="mx-auto max-w-6xl space-y-6 pb-12"
      data-testid="ficha-anuncio-view"
    >
      {/* Top navigation strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dce3ec] bg-white px-4 py-2.5 shadow-xs">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex h-8 items-center gap-1.5 text-xs font-extrabold text-[#0f2342] hover:text-[#0b7a4b]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver al listado</span>
        </button>

        <div className="flex items-center gap-2 text-xs">
          {currentIdx >= 0 && (
            <span className="rounded-full bg-[#ecfdf5] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#065f46] tabular-nums">
              {currentIdx + 1} de {allListings.length}
            </span>
          )}
          <span className="font-bold text-[#475569]">
            {listing.type} · {op}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SectionHelpButton
            tourId="ficha-anuncio"
            onClick={onOpenHelp}
            label="Ver recorrido de Ficha de anuncio"
          />
          <button
            type="button"
            disabled={!prevListing}
            onClick={() => prevListing && onSelectListing(prevListing)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cfd6df] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Anterior</span>
          </button>
          <button
            type="button"
            disabled={!nextListing}
            onClick={() => nextListing && onSelectListing(nextListing)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cfd6df] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Siguiente</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Photo Gallery Hero */}
      <section
        data-tour="ficha-gallery"
        className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-xs"
      >
        <div className="grid grid-cols-1 gap-1.5 bg-[#06143d]/5 p-1.5 md:grid-cols-12">
          <div className="relative overflow-hidden rounded-xl bg-slate-100 md:col-span-8">
            <div className="flex h-[260px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#f8fafc] via-[#eff6ff] to-[#ecfdf5] px-6 text-center text-[#0f2342] sm:h-[380px]">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-xs ring-1 ring-[#dce3ec]">
                <Home className="h-8 w-8 text-[#0b7a4b]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base font-extrabold text-[#06143d]">
                  {listing.type} en {listing.neighborhood || listing.city}
                </p>
                <p className="mt-1 text-xs font-medium text-[#475569]">
                  {listing.noPhoto
                    ? 'Anuncio publicado sin fotografías.'
                    : 'Consulta los detalles y la ubicación real de este anuncio.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#09623d]"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{urlCopied ? 'URL de nuestra ficha copiada' : 'Copiar URL de esta ficha'}</span>
                </button>
                {safeOriginalUrl &&
                  (allowOriginalAd ? (
                    <a
                      href={safeOriginalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="sheet-original-ad-link"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#06143d]/20 bg-white px-4 text-xs font-extrabold text-[#06143d] transition-colors hover:border-[#06143d]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {getOriginalAdPhotoLabel(listing, 'cta')}
                        {listing.portal ? ` (${listing.portal})` : ''}
                      </span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      data-testid="sheet-original-ad-link"
                      title="Disponible en Premium o desbloqueando este anuncio"
                      onClick={() => onOpenUnlockOrStore(listing)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-4 text-xs font-extrabold text-[#92400e] transition-colors hover:bg-[#fef3c7]"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{getOriginalAdPhotoLabel(listing, 'standard')}</span>
                    </button>
                  ))}
              </div>
            </div>
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <span className="rounded-lg bg-[#06143d]/85 px-2.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-xs">
                Ref. RP-{listing.reference}
              </span>
              <span className="rounded-lg bg-[#0b7a4b] px-2.5 py-1 text-[11px] font-extrabold text-white">
                {op} directo · Particular
              </span>
            </div>
          </div>

          <div className="hidden flex-col gap-1.5 md:col-span-4 md:flex">
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-[#06143d] p-5 text-center text-white">
              <Sparkles className="h-6 w-6 text-amber-300" aria-hidden="true" />
              <p className="mt-2 font-display text-sm font-extrabold">
                Ficha completa verificada
              </p>
              <p className="mt-1 text-[11px] text-white/75">
                Analiza precio frente a la zona, contacta directo y simula tu hipoteca o trámites.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMap(listing)}
              className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-xl bg-[#eff6ff] p-4 text-center text-[#06143d] transition-colors hover:bg-[#dbeafe]"
            >
              <MapPin className="h-6 w-6 text-[#0073b7]" aria-hidden="true" />
              <span className="text-xs font-extrabold">
                {listing.neighborhood || listing.city}
              </span>
              <span className="text-[11px] font-semibold text-[#0073b7]">
                Ver ubicación en el mapa
              </span>
            </button>
          </div>
        </div>

        {/* Media toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2f6] px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenMap(listing)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-2.5 font-bold text-[#0f2342] hover:bg-slate-50"
            >
              <MapPin className="h-3.5 w-3.5 text-[#0073b7]" aria-hidden="true" />
              <span>Mapa</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-2.5 font-bold text-[#0f2342] hover:bg-slate-50"
            >
              <Share2 className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
              <span>{copiedMsg || 'Copiar enlace propio'}</span>
            </button>
            {safeOriginalUrl &&
              (allowOriginalAd ? (
                <a
                  href={safeOriginalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="sheet-original-ad-toolbar-link"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0073b7]/30 bg-[#eff6ff] px-2.5 font-bold text-[#0073b7] hover:bg-[#dbeafe]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{getOriginalAdPhotoLabel(listing, 'standard')}</span>
                </a>
              ) : (
                <button
                  type="button"
                  data-testid="sheet-original-ad-toolbar-link"
                  title="Disponible en Premium o desbloqueando este anuncio"
                  onClick={() => onOpenUnlockOrStore(listing)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2.5 font-bold text-[#92400e] hover:bg-[#fef3c7]"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{getOriginalAdPhotoLabel(listing, 'standard')}</span>
                </button>
              ))}
            <button
              type="button"
              onClick={() => onToggleFavorite(listing.id)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-bold ${
                isFavorite
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-[#cfd6df] bg-white text-[#0f2342] hover:bg-slate-50'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isFavorite ? 'Guardado' : 'Guardar'}</span>
            </button>
          </div>

          {insights.daysPublished !== null && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {insights.daysPublished === 0
                  ? 'Publicado hoy'
                  : `Anuncio publicado hace ${insights.daysPublished} ${insights.daysPublished === 1 ? 'día' : 'días'}`}
              </span>
            </span>
          )}
        </div>
      </section>

      {/* Main 2-column content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left detailed column */}
        <div className="space-y-5 lg:col-span-8">
          {/* Header, Price & Servicios disponibles */}
          <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
            <h1 className="font-display text-xl font-extrabold leading-snug text-[#06143d] sm:text-2xl">
              {titleHeadline}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-[#ecfdf5] px-2.5 py-1 font-extrabold text-[#065f46]">
                {op} directo · Sin comisión de agencia
              </span>
              <button
                type="button"
                onClick={() => onOpenMap(listing)}
                className="inline-flex items-center gap-1 font-bold text-[#0073b7] hover:underline"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver en mapa</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4">
              <div>
                <p className="font-mono text-3xl font-extrabold text-[#06143d] tabular-nums">
                  {listing.price.toLocaleString('es-ES')} €
                  {!isSale && (
                    <span className="ml-1 text-sm font-bold text-[#475569]">/mes</span>
                  )}
                </p>
                {insights.pricePerSqm !== null && (
                  <p className="mt-0.5 text-xs font-semibold text-[#065f46] tabular-nums">
                    {insights.pricePerSqm.toLocaleString('es-ES')} €/m²
                  </p>
                )}
              </div>
              {isSale && insights.defaultMortgageMonthly !== null ? (
                <button
                  type="button"
                  onClick={scrollToMortgage}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-extrabold text-[#0b7a4b] shadow-2xs hover:bg-emerald-100"
                >
                  Hipoteca desde {insights.defaultMortgageMonthly.toLocaleString('es-ES', { useGrouping: true })} €/mes →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={scrollToInsurance}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#06143d] px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#0b7a4b]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>¿Soy viable para seguro de impagos? →</span>
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-[#334155]">
              {featureTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Servicios disponibles */}
            <div className="mt-6" data-tour="ficha-services">
              <h2 className="font-display text-sm font-extrabold text-[#06143d]">
                Servicios disponibles
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {[
                  {
                    label: 'Seguro de impagos',
                    Icon: ShieldCheck,
                    action: scrollToInsurance,
                  },
                  {
                    label: 'Calcula tu hipoteca',
                    Icon: Landmark,
                    action: scrollToMortgage,
                  },
                  {
                    label: 'Valora un inmueble',
                    Icon: TrendingUp,
                    action: () => onNavigateView('valora-tu-casa'),
                  },
                  {
                    label: 'Mis trámites',
                    Icon: FileText,
                    action: () => onNavigateView('tramites'),
                  },
                  {
                    label: 'Certificado solvencia',
                    Icon: CheckCircle2,
                    action: () => onNavigateView('certificado'),
                  },
                  {
                    label: 'Calendario de citas',
                    Icon: Calendar,
                    action: () => onNavigateView('visitas'),
                  },
                ].map(({ label, Icon, action }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={action}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#e2e8f0] bg-[#fcfdfe] p-3 text-center text-xs font-bold text-[#06143d] transition-colors hover:border-[#0b7a4b] hover:bg-[#ecfdf5]/60"
                  >
                    <Icon className="h-5 w-5 text-[#0b7a4b]" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Añadir nota + Descripción + Características */}
          <section className="space-y-4 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowNoteEditor((prev) => !prev)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#d1fae5] px-3.5 text-xs font-extrabold text-[#065f46] hover:bg-[#a7f3d0]"
              >
                <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{existingNoteText ? 'Editar mi nota' : 'Añadir nota'}</span>
              </button>
            </div>

            {showNoteEditor && (
              <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3.5">
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Escribe tus apuntes personales sobre este anuncio..."
                  className="w-full rounded-lg border border-[#cbd5e1] bg-white p-2.5 text-xs text-[#06143d]"
                />
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNoteEditor(false)}
                    className="h-8 rounded-lg border border-[#cfd6df] bg-white px-3 text-xs font-bold text-[#475569]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSaveNote(listing.id, noteText.trim());
                      setShowNoteEditor(false);
                    }}
                    className="h-8 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white"
                  >
                    Guardar nota
                  </button>
                </div>
              </div>
            )}

            <div>
              <h2 className="font-display text-base font-extrabold text-[#06143d]">
                Descripción del inmueble
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                {listing.description || 'El anunciante no ha incluido una descripción detallada.'}
              </p>
            </div>

            <div className="border-t border-[#eef2f6] pt-4">
              <h3 className="font-display text-sm font-extrabold text-[#06143d]">
                Características del inmueble
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-[#334155] sm:grid-cols-3">
                <div>
                  <span className="text-[#64748b]">Superficie:</span>{' '}
                  <strong className="text-[#06143d]">{listing.areaSqm || '—'} m²</strong>
                </div>
                <div>
                  <span className="text-[#64748b]">Habitaciones:</span>{' '}
                  <strong className="text-[#06143d]">{listing.rooms}</strong>
                </div>
                <div>
                  <span className="text-[#64748b]">Baños:</span>{' '}
                  <strong className="text-[#06143d]">{listing.bathrooms}</strong>
                </div>
                <div>
                  <span className="text-[#64748b]">Ascensor:</span>{' '}
                  <strong className="text-[#06143d]">
                    {listing.hasElevator ? 'Sí' : 'No'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748b]">Amueblado:</span>{' '}
                  <strong className="text-[#06143d]">
                    {listing.isFurnished ? 'Sí' : 'No'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748b]">Certificado energético:</span>{' '}
                  <strong className="text-[#06143d]">En trámite / consultar</strong>
                </div>
              </div>
            </div>
          </section>

          {/* Precio + Rentabilidad estimada + Contraoferta */}
          <section className="space-y-4 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
            <h2 className="font-display text-base font-extrabold text-[#06143d]">
              Precio y análisis
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#475569]">Precio del inmueble</span>
                <strong className="font-mono text-[#06143d] tabular-nums">
                  {listing.price.toLocaleString('es-ES')} €
                </strong>
              </div>
              {insights.pricePerSqm !== null && (
                <div className="flex justify-between">
                  <span className="text-[#475569]">Precio por m²</span>
                  <strong className="font-mono text-[#06143d] tabular-nums">
                    {insights.pricePerSqm.toLocaleString('es-ES')} €/m²
                  </strong>
                </div>
              )}
              {isSale && insights.estimatedMonthlyRent !== null && (
                <div className="mt-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 space-y-1.5">
                  <p className="font-extrabold text-[#06143d]">Alquiler estimado (catálogo real)</p>
                  <div className="flex justify-between">
                    <span className="text-[#475569]">Estimado mensual</span>
                    <strong className="font-mono text-[#06143d] tabular-nums">
                      {insights.estimatedMonthlyRent.toLocaleString('es-ES')} €/mes
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#475569]">Rentabilidad bruta anual</span>
                    <strong className="font-mono text-[#0b7a4b] tabular-nums">
                      {insights.estimatedGrossYieldPct}%
                    </strong>
                  </div>
                  <p className="text-[10.5px] text-[#64748b]">
                    Basado en {insights.rentSampleCount} anuncios reales de alquiler en la misma zona.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => onNavigateView('mis-alertas')}
                className="inline-flex items-center gap-1.5 text-[#0073b7] hover:underline"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Avísame si baja</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCounterOffer((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-[#0b7a4b] hover:underline"
              >
                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hacer una contraoferta</span>
              </button>
            </div>

            {offerSaved && (
              <p className="inline-flex items-center gap-1.5 rounded-lg bg-[#ecfdf5] px-3 py-2 text-xs font-bold text-[#065f46]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{offerSaved}</span>
              </p>
            )}

            {showCounterOffer && (
              <form
                onSubmit={handleSendCounterOffer}
                className="space-y-3 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 text-xs"
              >
                <p className="font-extrabold text-[#065f46]">
                  Proponer contraoferta orientativa
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-bold text-[#0f2342]">Tu oferta (€)</span>
                    <input
                      type="number"
                      min={1}
                      value={offeredPrice}
                      onChange={(e) => setOfferedPrice(Math.max(1, Number(e.target.value) || 0))}
                      className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 font-mono font-bold text-[#06143d]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-bold text-[#0f2342]">Mensaje breve (opcional)</span>
                    <input
                      type="text"
                      value={offerNote}
                      onChange={(e) => setOfferNote(e.target.value)}
                      placeholder="Ej. Puedo firmar rápido..."
                      className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[#06143d]"
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCounterOffer(false)}
                    className="h-8 rounded-lg border border-[#cfd6df] bg-white px-3 font-bold text-[#475569]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="h-8 rounded-lg bg-[#0b7a4b] px-3 font-extrabold text-white"
                  >
                    Preparar en Chat
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Ubicación */}
          <section className="space-y-3 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
            <h2 className="font-display text-base font-extrabold text-[#06143d]">Ubicación</h2>
            <div className="text-xs leading-relaxed text-[#334155]">
              <p className="font-bold text-[#06143d]">
                {[listing.street, listing.streetNumber].filter(Boolean).join(' ') || listing.neighborhood}
              </p>
              <p>{[listing.neighborhood, listing.city, listing.province].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => onOpenMap(listing)}
                className="inline-flex items-center gap-1.5 text-[#0073b7] hover:underline"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver calle y zona en Mapa</span>
              </button>
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0b7a4b] hover:underline"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Búsqueda por trayecto</span>
              </a>
            </div>
          </section>

          {/* Reportar error */}
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs">
            <div>
              <h2 className="text-sm font-extrabold text-[#06143d]">
                ¿Has encontrado algún error en este anuncio?
              </h2>
              <p className="mt-0.5 text-xs text-[#64748b]">
                Infórmanos para que podamos revisar y ayudar a otros usuarios.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onReportError(listing)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 text-xs font-extrabold text-amber-900 hover:bg-amber-100"
            >
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Reportar error</span>
            </button>
          </section>
        </div>

        {/* Right Sticky Action Column */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Consultar cruces de compradores/inquilinos */}
          <button
            type="button"
            onClick={() => onNavigateView('compradores')}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#ff4d36] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Consultar cruces (compradores e inquilinos)</span>
          </button>

          {/* Contactar por Chat */}
          <section
            ref={contactRef}
            data-tour="ficha-contact"
            className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs"
          >
            <h2 className="text-center font-display text-sm font-extrabold text-[#06143d]">
              Contactar por Chat
            </h2>
            <div className="mt-3 space-y-3 text-xs">
              <label className="block">
                <span className="font-bold text-[#334155]">Motivo de la consulta</span>
                <select
                  value={contactReason}
                  onChange={(e) => setContactReason(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-medium text-[#06143d]"
                >
                  {CONTACT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-bold text-[#334155]">Mensaje</span>
                <textarea
                  rows={4}
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white p-2.5 text-xs text-[#06143d]"
                />
              </label>

              <button
                type="button"
                onClick={handleWhatsApp}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09623d]"
              >
                <WhatsAppIcon className="h-4 w-4 text-white" />
                <span>{isContactUnlocked ? 'Enviar por WhatsApp' : 'Desbloquear y chatear'}</span>
              </button>

              <button
                type="button"
                onClick={handleTelegram}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#229ED9] px-4 text-xs font-extrabold text-white hover:bg-[#1b86b8]"
              >
                <TelegramIcon className="h-4 w-4 text-white" />
                <span>TELEGRAM · ¿Sin WhatsApp?</span>
              </button>

              <div className="flex items-center justify-between border-t border-[#eef2f6] pt-3">
                <div>
                  <p className="text-[10.5px] text-[#64748b]">Referencia del anuncio</p>
                  <p className="font-mono text-xs font-extrabold text-[#0b7a4b]">
                    RP-{listing.reference}
                  </p>
                </div>
                {isContactUnlocked ? (
                  <a
                    href={`tel:${listing.phoneFull.replace(/\s+/g, '')}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-extrabold text-[#06143d] hover:bg-slate-50"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
                    <span>{listing.phoneFull}</span>
                  </a>
                ) : (
                  <span className="font-mono text-xs font-bold text-[#64748b]">
                    {listing.phoneMasked}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Solicita una visita */}
          <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs">
            <h2 className="text-center font-display text-sm font-extrabold text-[#06143d]">
              Solicita una visita
            </h2>
            <p className="mt-1 text-center text-[11px] text-[#64748b]">
              Agenda tu visita presencial y guárdala en tu Calendario de citas.
            </p>
            <div className="mt-3 space-y-2.5 text-xs">
              <textarea
                rows={2}
                value={visitNote}
                onChange={(e) => setVisitNote(e.target.value)}
                placeholder="Notas opcionales para la visita..."
                className="w-full rounded-lg border border-[#cbd5e1] bg-white p-2 text-xs text-[#06143d]"
              />
              <button
                type="button"
                onClick={() => onScheduleVisit(listing)}
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#06143d] px-4 text-xs font-extrabold text-white hover:bg-[#102766]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Agendar en Calendario de citas</span>
              </button>
            </div>
          </section>

          <button
            type="button"
            onClick={() => onReportError(listing)}
            className="flex w-full items-center justify-between rounded-xl border border-[#dce3ec] bg-white px-4 py-2.5 text-left text-xs transition-colors hover:border-[#0f2342]"
          >
            <span>
              <span className="block text-[10.5px] font-medium text-[#64748b]">
                ¿Eres el anunciante?
              </span>
              <span className="font-extrabold text-[#06143d]">
                Retira o corrige este anuncio
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
          </button>

          {/* RastreaPisos Insights */}
          <section
            data-tour="ficha-insights"
            className="overflow-hidden rounded-2xl border border-[#bae6fd] bg-white shadow-xs"
          >
            <div className="bg-gradient-to-br from-[#06143d] to-[#0b7a4b] p-4 text-white">
              <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">
                Datos reales del catálogo
              </span>
              <h2 className="mt-2 font-display text-base font-extrabold">
                RastreaPisos Insights
              </h2>
              <p className="text-[11px] text-white/80">
                Datos para decidir con calma.
              </p>
            </div>

            <div className="space-y-3 p-4 text-xs">
              {insights.zoneDiffPct !== null && insights.zoneMedianPricePerSqm !== null ? (
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold uppercase text-[#64748b]">
                      Precio frente a la zona
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        insights.zoneDiffPct <= 0
                          ? 'bg-[#ecfdf5] text-[#065f46]'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {insights.zoneDiffPct <= 0 ? (
                        <TrendingDown className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      )}
                      {insights.zoneDiffPct <= 0 ? 'Por debajo' : 'Por encima'}
                    </span>
                  </div>
                  <p
                    className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${
                      insights.zoneDiffPct <= 0 ? 'text-[#0b7a4b]' : 'text-amber-700'
                    }`}
                  >
                    {insights.zoneDiffPct > 0 ? '+' : ''}
                    {insights.zoneDiffPct}%
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#e2e8f0] pt-2">
                    <div>
                      <p className="text-[10px] text-[#64748b]">Este inmueble</p>
                      <p className="font-mono font-extrabold text-[#06143d] tabular-nums">
                        {insights.pricePerSqm?.toLocaleString('es-ES')} €/m²
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#64748b]">
                        Mediana ({insights.zoneScopeLabel})
                      </p>
                      <p className="font-mono font-extrabold text-[#06143d] tabular-nums">
                        {insights.zoneMedianPricePerSqm.toLocaleString('es-ES')} €/m²
                      </p>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[10px] text-[#64748b]">
                    Muestra de {insights.zoneSampleCount} anuncios reales en {insights.zoneScopeLabel.toLowerCase()}.
                  </p>
                </div>
              ) : (
                <p className="rounded-xl bg-[#f8fafc] p-3 text-[11px] text-[#64748b]">
                  No hay suficientes anuncios comparables con superficie en esta zona todavía.
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#e2e8f0] bg-white p-3">
                  <p className="text-[10px] font-bold uppercase text-[#64748b]">Publicado</p>
                  <p className="mt-0.5 font-mono text-lg font-extrabold text-[#06143d] tabular-nums">
                    {insights.daysPublished !== null ? `${insights.daysPublished} d` : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-[#e2e8f0] bg-white p-3">
                  <p className="text-[10px] font-bold uppercase text-[#64748b]">Anuncios tel.</p>
                  <p className="mt-0.5 font-mono text-lg font-extrabold text-[#06143d] tabular-nums">
                    {insights.samePhoneCount}
                  </p>
                </div>
              </div>

              {isSale && insights.defaultMortgageMonthly !== null && (
                <div className="rounded-xl bg-[#ecfdf5] p-3.5">
                  <p className="text-[10px] font-bold uppercase text-[#065f46]">
                    Cuota orientativa
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                    {insights.defaultMortgageMonthly.toLocaleString('es-ES')} €
                    <span className="ml-0.5 text-xs font-bold text-[#475569]">/mes</span>
                  </p>
                  <p className="text-[10px] text-[#065f46]">
                    80% financiado · 30 años · 3% fijo
                  </p>
                  <button
                    type="button"
                    onClick={scrollToMortgage}
                    className="mt-2.5 inline-flex h-8 w-full items-center justify-center rounded-lg bg-[#0b7a4b] text-[11px] font-extrabold text-white hover:bg-[#09623d]"
                  >
                    Calcula tu hipoteca →
                  </button>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>

      {/* Viabilidad seguro de impagos (prioritario en alquiler, útil también en venta para inversores) */}
      {!isSale && (
        <div ref={insuranceRef}>
          <RentInsuranceViabilityPanel
            monthlyRent={listing.price}
            isSaleListing={false}
            onApplyToMessage={handleApplyInsuranceToChat}
            onOpenCertificate={() => onNavigateView('certificado')}
            onOpenProcedures={() => onNavigateView('tramites')}
          />
        </div>
      )}

      {/* Simulador de hipotecas */}
      <div
        ref={mortgageRef}
        className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6"
      >
        <MortgageCalculatorPanel
          initialPrice={isSale ? listing.price : 250000}
          compact
          onOpenProcedures={() => onNavigateView('tramites')}
        />
      </div>

      {isSale && (
        <div ref={insuranceRef}>
          <RentInsuranceViabilityPanel
            monthlyRent={insights.estimatedMonthlyRent || 950}
            isSaleListing
            onApplyToMessage={handleApplyInsuranceToChat}
            onOpenCertificate={() => onNavigateView('certificado')}
            onOpenProcedures={() => onNavigateView('tramites')}
          />
        </div>
      )}

      {/* Reseñas / Opiniones sobre esta vivienda */}
      <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#06143d]">
              Comparte tu opinión sobre esta vivienda ({reviews.length})
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              Tu valoración puede ser útil para otros interesados.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewForm((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-extrabold text-white hover:bg-[#09623d]"
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Escribe una reseña</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <select
            value={reviewCategoryFilter}
            onChange={(e) => setReviewCategoryFilter(e.target.value as 'todas' | ListingReviewItem['category'])}
            aria-label="Filtrar reseñas por categoría"
            className="h-8 rounded-lg border border-[#cfd6df] bg-white px-2.5 font-semibold text-[#0f2342]"
          >
            <option value="todas">Todas las categorías</option>
            <option value="zona">Zona y barrio</option>
            <option value="vivienda">Vivienda</option>
            <option value="anunciante">Anunciante</option>
            <option value="precio">Precio</option>
          </select>
          <select
            value={reviewSort}
            onChange={(e) => setReviewSort(e.target.value as 'recientes' | 'mejores')}
            aria-label="Ordenar reseñas"
            className="h-8 rounded-lg border border-[#cfd6df] bg-white px-2.5 font-semibold text-[#0f2342]"
          >
            <option value="recientes">Más recientes</option>
            <option value="mejores">Mejor valoradas</option>
          </select>
        </div>

        {showReviewForm && (
          <form
            onSubmit={handleSaveReview}
            className="mt-4 space-y-3 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 text-xs"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRevRating(n)}
                    aria-label={`${n} estrellas`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= revRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#cbd5e1]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <select
                value={revCategory}
                onChange={(e) => setRevCategory(e.target.value as ListingReviewItem['category'])}
                className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-2.5 font-semibold text-[#06143d]"
              >
                <option value="zona">Zona y barrio</option>
                <option value="vivienda">Vivienda</option>
                <option value="anunciante">Anunciante</option>
                <option value="precio">Precio</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Comparte tu experiencia o detalles útiles..."
              className="w-full rounded-lg border border-[#cbd5e1] bg-white p-2.5 text-xs text-[#06143d]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="h-8 rounded-lg border border-[#cfd6df] bg-white px-3 font-bold text-[#475569]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-8 rounded-lg bg-[#0b7a4b] px-3 font-extrabold text-white"
              >
                Publicar reseña
              </button>
            </div>
          </form>
        )}

        {filteredReviews.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#64748b]">No hay reseñas aún</p>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-xl border border-[#eef2f6] bg-[#fcfdfe] p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#06143d]">{rev.author}</span>
                    <span className="rounded bg-[#eef2f6] px-1.5 py-0.5 text-[10px] font-bold capitalize text-[#475569]">
                      {rev.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          n <= rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-[#e2e8f0]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 text-[#334155]">{rev.comment}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Breadcrumb SEO strip */}
      <nav
        aria-label="Ruta de la ficha"
        className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#5c6f84]"
      >
        <button
          type="button"
          onClick={() => onNavigateView('inicio')}
          className="text-[#0073b7] hover:underline"
        >
          RastreaPisos
        </button>
        <span>›</span>
        <button
          type="button"
          onClick={onBackToList}
          className="text-[#0073b7] hover:underline"
        >
          {op}
        </button>
        <span>›</span>
        <span>{listing.type}</span>
        <span>›</span>
        <span>{listing.city}</span>
        {listing.neighborhood && (
          <>
            <span>›</span>
            <span>{listing.neighborhood}</span>
          </>
        )}
        <span>›</span>
        <span className="font-mono font-bold text-[#06143d]">RP-{listing.reference}</span>
      </nav>

      {/* Otros anuncios en la ciudad */}
      {otherCityListings.length > 0 && (
        <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
          <h2 className="font-display text-base font-extrabold text-[#06143d]">
            Otros anuncios de particulares en {listing.city}
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {otherCityListings.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectListing(item)}
                className="rounded-xl border border-[#e2e8f0] bg-[#fcfdfe] p-3 text-left transition-colors hover:border-[#0b7a4b] hover:bg-[#ecfdf5]/40"
              >
                <p className="text-xs font-extrabold text-[#0073b7]">
                  {item.type} en {item.neighborhood || item.city}
                </p>
                <p className="mt-0.5 font-mono text-xs font-bold text-[#06143d] tabular-nums">
                  {item.price.toLocaleString('es-ES')} €
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Propiedades similares */}
      {similarListings.length > 0 && (
        <section className="space-y-4" data-tour="ficha-similar">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-[#06143d]">
              Propiedades similares
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView('mis-alertas')}
              className="rounded-lg border border-[#cfd6df] bg-white px-3 py-1.5 text-xs font-bold text-[#0f2342] hover:bg-slate-50"
            >
              Avisarme de anuncios similares
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similarListings.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="flex h-36 w-full flex-col items-center justify-center gap-1.5 overflow-hidden bg-gradient-to-br from-[#f8fafc] via-[#eff6ff] to-[#ecfdf5] text-[#0f2342] transition-opacity hover:opacity-90"
                >
                  <Home className="h-7 w-7 text-[#0b7a4b]" aria-hidden="true" />
                  <span className="text-[11px] font-bold text-[#475569]">
                    {item.neighborhood || item.city}
                  </span>
                </button>
                <div className="flex flex-1 flex-col p-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onSelectListing(item)}
                    className="text-left font-extrabold text-[#06143d] hover:text-[#0b7a4b]"
                  >
                    {item.type} en {item.neighborhood || item.city}
                  </button>
                  <p className="mt-0.5 text-[11px] text-[#64748b]">{item.city}</p>
                  <p className="mt-1.5 font-mono text-base font-extrabold text-[#0b7a4b] tabular-nums">
                    {item.price.toLocaleString('es-ES')} €
                    {(item.operation || 'Alquiler') === 'Alquiler' ? '/mes' : ''}
                  </p>
                  <p className="mt-1 text-[11px] text-[#475569]">
                    {item.rooms} hab · {item.bathrooms} baño · {item.areaSqm} m²
                  </p>
                  <div className="mt-auto flex flex-col gap-1.5 pt-3">
                    <button
                      type="button"
                      onClick={() => onSelectListing(item)}
                      className="h-8 w-full rounded-lg bg-[#06143d] text-[11px] font-extrabold text-white hover:bg-[#0b7a4b]"
                    >
                      Ver nuestra ficha del anuncio
                    </button>
                    <button
                      type="button"
                      onClick={() => onScheduleVisit(item)}
                      className="h-8 w-full rounded-lg border border-[#cfd6df] bg-white text-[11px] font-bold text-[#0f2342] hover:border-[#0b7a4b] hover:text-[#0b7a4b]"
                    >
                      Solicitar visita
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
