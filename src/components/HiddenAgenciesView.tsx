import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Plus,
  RotateCcw,
  ShieldBan,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  ListingVerificationRecord,
  PropertyListing,
  ScheduledVisit,
  UserListingCategory,
} from '../types';
import {
  HiddenAgencyState,
  formatBlacklistPhone,
  isListingHiddenAgency,
  normalizeBlacklistPhone,
} from '../lib/hiddenAgencyState';
import { assignListingSketches } from '../lib/listingSketches';
import { calculateCategoryPriceStats } from '../lib/listingFilters';
import { type CommunityReportSummary } from '../lib/communityReports';
import { ListingCard } from './ListingCard';
import { SectionHelpButton } from './SectionHelpButton';

interface HiddenAgenciesViewProps {
  allListings: PropertyListing[];
  blacklistState: HiddenAgencyState;
  favorites: string[];
  contacted: string[];
  noAnswerIds: string[];
  discarded: string[];
  unavailable: string[];
  rejectedIds: string[];
  rented: string[];
  notes: Record<string, string>;
  sentWhatsAppMessages?: Record<string, string>;
  sentWhatsAppAt?: Record<string, string>;
  currentUserName?: string;
  requiresUpgrade?: boolean;
  showBuyButton?: boolean;
  showAddedAtInfo?: boolean;
  verifications?: Record<string, ListingVerificationRecord>;
  visitsByListingId?: Record<string, ScheduledVisit>;
  communitySummaryByListingId?: Map<string, CommunityReportSummary>;
  onToggleHiddenAgency: (listing: PropertyListing) => void;
  onAddBlacklistPhone: (phone: string, reason: string, advertiserName: string) => {
    ok: boolean;
    error?: string;
  };
  onRemoveBlacklistPhone: (phone: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleCategory: (id: string, category: UserListingCategory) => void;
  onToggleNoAnswer: (id: string) => void;
  onToggleRejected: (id: string) => void;
  onOpenContact: (listing: PropertyListing) => void;
  onOpenWhatsApp: (listing: PropertyListing) => void;
  onOpenTelegram?: (listing: PropertyListing) => void;
  onOpenPhotos?: (listing: PropertyListing) => void;
  onOpenDescription?: (listing: PropertyListing) => void;
  onReportRented?: (listing: PropertyListing) => void;
  onOpenCommunityReports?: (listing: PropertyListing) => void;
  onOpenHelp?: () => void;
  onBackToSearch: () => void;
}

export function HiddenAgenciesView({
  allListings,
  blacklistState,
  favorites,
  contacted,
  noAnswerIds,
  discarded,
  unavailable,
  rejectedIds,
  rented,
  notes,
  sentWhatsAppMessages,
  sentWhatsAppAt,
  currentUserName = '',
  requiresUpgrade = false,
  showBuyButton = false,
  showAddedAtInfo = false,
  verifications,
  visitsByListingId,
  communitySummaryByListingId,
  onToggleHiddenAgency,
  onAddBlacklistPhone,
  onRemoveBlacklistPhone,
  onToggleFavorite,
  onToggleCategory,
  onToggleNoAnswer,
  onToggleRejected,
  onOpenContact,
  onOpenWhatsApp,
  onOpenTelegram,
  onOpenPhotos,
  onOpenDescription,
  onReportRented,
  onOpenCommunityReports,
  onOpenHelp,
  onBackToSearch,
}: HiddenAgenciesViewProps) {
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const flaggedListings = useMemo(
    () => allListings.filter((item) => isListingHiddenAgency(item, blacklistState)),
    [allListings, blacklistState]
  );

  const countsByPhone = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of allListings) {
      const p1 = normalizeBlacklistPhone(item.phoneFull);
      const p2 = normalizeBlacklistPhone(item.secondaryPhone);
      if (p1) map.set(p1, (map.get(p1) || 0) + 1);
      if (p2 && p2 !== p1) map.set(p2, (map.get(p2) || 0) + 1);
    }
    return map;
  }, [allListings]);

  const listPriceStats = useMemo(
    () => calculateCategoryPriceStats(flaggedListings),
    [flaggedListings]
  );
  const sketchMap = useMemo(
    () => assignListingSketches(flaggedListings),
    [flaggedListings]
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddBlacklistPhone(phoneInput, reasonInput, nameInput);
    if (!res.ok) {
      setFormError(res.error || 'No se pudo añadir el teléfono.');
      return;
    }
    setPhoneInput('');
    setNameInput('');
    setReasonInput('');
    setFormError(null);
  };

  return (
    <div className="space-y-5" data-testid="hidden-agencies-view">
      {/* Header */}
      <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm sm:p-6">
        <button
          type="button"
          onClick={onBackToSearch}
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c6f84] hover:text-[#0f2342]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Volver al listado de particulares
        </button>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="inline-flex items-center gap-2 font-display text-2xl font-extrabold text-[#0f2342]">
                <ShieldBan className="h-6 w-6 text-rose-600" aria-hidden="true" />
                <span>Son inmobiliaria/s encubiertas</span>
              </h1>
              {onOpenHelp && (
                <SectionHelpButton
                  tourId="cuenta"
                  onClick={onOpenHelp}
                  label="Ver recorrido de lista negra"
                  compact
                />
              )}
            </div>
            <p className="mt-1.5 max-w-2xl text-sm text-[#4f6278]">
              Cuando marcas un anuncio con el check{' '}
              <strong className="text-[#0f2342]">Es inmobiliaria encubierta</strong>,
              su ficha y su teléfono pasan automáticamente a esta{' '}
              <strong className="text-rose-700">lista negra</strong>. Así cualquier
              otro anuncio del mismo número se etiqueta también como{' '}
              <strong className="text-rose-700">Inmobiliaria encubierta</strong> en
              lugar de <strong className="text-emerald-700">Particular</strong>.
            </p>
          </div>

          <div className="flex gap-2.5">
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wide text-rose-800">
                Teléfonos
              </p>
              <p className="font-mono text-xl font-extrabold text-rose-700 tabular-nums">
                {blacklistState.phones.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#dce3ec] bg-[#f8fafc] px-3.5 py-2 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#4f6278]">
                Anuncios
              </p>
              <p className="font-mono text-xl font-extrabold text-[#0f2342] tabular-nums">
                {flaggedListings.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Blacklist management panel */}
      <section
        aria-labelledby="blacklist-panel-title"
        data-tour="hidden-agency-blacklist-panel"
        className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="blacklist-panel-title"
              className="flex items-center gap-2 text-base font-extrabold text-[#06143d]"
            >
              <Building2 className="h-4.5 w-4.5 text-rose-600" aria-hidden="true" />
              <span>Lista negra de teléfonos</span>
            </h2>
            <p className="text-xs text-[#4f6278]">
              Añade teléfonos manualmente o márcalos desde cualquier anuncio.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            El resto se etiqueta como Particular
          </span>
        </div>

        <form
          onSubmit={handleAddSubmit}
          className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 sm:grid-cols-[180px_180px_1fr_auto]"
        >
          <input
            type="text"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="Teléfono (ej. 612 345 678)"
            aria-label="Teléfono para añadir a lista negra"
            className="h-10 rounded-lg border border-[#cfd6df] bg-white px-3 text-sm text-[#0f2342] placeholder:text-slate-400 focus:border-rose-500 focus:outline-none"
          />
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Nombre / agencia (opc.)"
            aria-label="Nombre o agencia opcional"
            className="h-10 rounded-lg border border-[#cfd6df] bg-white px-3 text-sm text-[#0f2342] placeholder:text-slate-400 focus:border-rose-500 focus:outline-none"
          />
          <input
            type="text"
            value={reasonInput}
            onChange={(e) => setReasonInput(e.target.value)}
            placeholder="Motivo (ej. pide honorarios por WhatsApp)"
            aria-label="Motivo para añadir a lista negra"
            className="h-10 rounded-lg border border-[#cfd6df] bg-white px-3 text-sm text-[#0f2342] placeholder:text-slate-400 focus:border-rose-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-4 text-xs font-extrabold text-white transition-colors hover:bg-rose-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Añadir a lista negra</span>
          </button>
        </form>

        {formError && (
          <p className="mt-2 text-xs font-semibold text-rose-700">{formError}</p>
        )}

        {blacklistState.phones.length === 0 ? (
          <p className="mt-3 text-xs text-[#64748b]">
            Todavía no hay teléfonos en la lista negra.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[#e2e8f0] rounded-xl border border-[#e2e8f0]">
            {blacklistState.phones.map((entry) => {
              const norm = normalizeBlacklistPhone(entry.phone);
              const matches = countsByPhone.get(norm) || 0;
              return (
                <div
                  key={entry.phone}
                  className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-rose-700 tabular-nums">
                        {formatBlacklistPhone(entry.phone)}
                      </span>
                      {entry.advertiserName && (
                        <span className="font-bold text-[#0f2342]">
                          {entry.advertiserName}
                        </span>
                      )}
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-800 tabular-nums">
                        {matches} {matches === 1 ? 'anuncio' : 'anuncios'} en catálogo
                      </span>
                    </div>
                    <p className="mt-0.5 text-[#4f6278]">{entry.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveBlacklistPhone(entry.phone)}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#dce3ec] bg-white px-2.5 text-[11px] font-bold text-[#4f6278] transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quitar y volver a Particular</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Flagged listings */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
          Anuncios detectados como inmobiliaria encubierta ({flaggedListings.length})
        </h2>

        {flaggedListings.length === 0 ? (
          <div className="rounded-xl border border-[#dce3ec] bg-white p-10 text-center">
            <p className="mx-auto max-w-md text-sm text-[#5c6f84]">
              No hay anuncios marcados como inmobiliaria encubierta todavía. Pulsa el
              check <strong>Es inmobiliaria encubierta</strong> en cualquier ficha o
              añade su teléfono arriba.
            </p>
            <button
              type="button"
              onClick={onBackToSearch}
              className="mt-5 h-10 rounded-lg bg-[#0f2342] px-5 text-sm font-bold text-white hover:bg-[#163461]"
            >
              Volver al listado
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {flaggedListings.map((listing, index) => (
              <div key={listing.id} className="space-y-1.5">
                <ListingCard
                  listing={listing}
                  isFavorite={favorites.includes(listing.id)}
                  isContacted={contacted.includes(listing.id)}
                  isNoAnswer={noAnswerIds.includes(listing.id)}
                  isDiscarded={discarded.includes(listing.id)}
                  isUnavailable={unavailable.includes(listing.id)}
                  isRejected={rejectedIds.includes(listing.id)}
                  isRented={rented.includes(listing.id)}
                  isHiddenAgency={true}
                  onToggleHiddenAgency={onToggleHiddenAgency}
                  note={notes[listing.id]}
                  onToggleFavorite={onToggleFavorite}
                  onToggleCategory={onToggleCategory}
                  onToggleNoAnswer={onToggleNoAnswer}
                  onToggleRejected={onToggleRejected}
                  onOpenContact={onOpenContact}
                  onOpenWhatsApp={onOpenWhatsApp}
                  onOpenTelegram={onOpenTelegram}
                  onOpenPhotos={onOpenPhotos}
                  onOpenDescription={onOpenDescription}
                  onReportRented={onReportRented}
                  averagePrice={
                    listing.type === 'Habitación'
                      ? listPriceStats.roomAveragePrice
                      : listPriceStats.rentalAveragePrice
                  }
                  sketchImageUrl={sketchMap.get(listing.id)?.src}
                  sketchFlipped={sketchMap.get(listing.id)?.flipped}
                  photoButtonVariant={index % 2 === 1 ? 'orange' : 'navy'}
                  sentWhatsAppMessage={sentWhatsAppMessages?.[listing.id]}
                  sentWhatsAppAt={sentWhatsAppAt?.[listing.id]}
                  currentUserName={currentUserName}
                  requiresUpgrade={requiresUpgrade}
                  showBuyButton={showBuyButton}
                  showAddedAt={showAddedAtInfo}
                  verification={verifications?.[listing.id] || null}
                  scheduledVisit={visitsByListingId?.[listing.id] || null}
                  communitySummary={communitySummaryByListingId?.get(listing.id)}
                  onOpenCommunityReports={onOpenCommunityReports}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onToggleHiddenAgency(listing)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Restaurar como Particular</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
