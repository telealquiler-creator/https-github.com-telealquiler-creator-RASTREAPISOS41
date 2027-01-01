import { useEffect } from 'react';
import {
  ArrowRight,
  Coins,
  EyeOff,
  MessageCircle,
  Phone,
  Trophy,
  X,
} from 'lucide-react';
import {
  QueMeDiraListingWidget,
  type PlaceBetPayload,
  type ResolveBetExtras,
} from './QueMeDiraListingWidget';
import type {
  ListingBetRecord,
  QueMeDiraPropertyCategory,
  QueMeDiraQuestion,
  QueMeDiraUserState,
  ResolutionOutcome,
} from '../lib/queMeDira';

interface QueMeDiraPreContactModalProps {
  open: boolean;
  action: 'contact' | 'whatsapp';
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  listingNeighborhood: string;
  listingDaysAgo?: number;
  listingPrice?: number;
  listingPreviousPrice?: number;
  propertyCategory: QueMeDiraPropertyCategory;
  propertySubType: string;
  operation: string;
  questions: QueMeDiraQuestion[];
  userState: QueMeDiraUserState;
  availableRas: number;
  existingBet?: ListingBetRecord | null;
  onSetEnabled: (enabled: boolean) => void;
  onPlaceBet: (payload: PlaceBetPayload) => void;
  onResolveBet: (
    listingId: string,
    actualBinaryAnswers: Record<string, ResolutionOutcome>,
    actualAgeRange?: string,
    extras?: ResolveBetExtras
  ) => void;
  onOpenFullGame: () => void;
  onProceed: () => void;
  onNeverShowAgain: () => void;
  onClose: () => void;
}

export function QueMeDiraPreContactModal({
  open,
  action,
  listingId,
  listingRef,
  listingTitle,
  listingCity,
  listingNeighborhood,
  listingDaysAgo,
  listingPrice,
  listingPreviousPrice,
  propertyCategory,
  propertySubType,
  operation,
  questions,
  userState,
  availableRas,
  existingBet,
  onSetEnabled,
  onPlaceBet,
  onResolveBet,
  onOpenFullGame,
  onProceed,
  onNeverShowAgain,
  onClose,
}: QueMeDiraPreContactModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isWhatsApp = action === 'whatsapp';
  const destinationLabel = isWhatsApp ? 'Chatear (WhatsApp)' : 'Contactar';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#06143d]/60 p-3 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qmd-precontact-title"
      data-testid="qmd-precontact-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#fde68a] bg-white shadow-2xl">
        {/* Top banner */}
        <div className="relative shrink-0 border-b border-amber-200 bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fde68a]/60 px-5 pt-4 pb-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/80 bg-white/90 text-[#78350f] transition-colors hover:bg-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d97706] px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-white uppercase">
              <Trophy className="h-3 w-3" aria-hidden="true" />
              <span>Juego ¿QUÉ ME DIRÁ?</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white/90 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#92400e] tabular-nums">
              <Coins className="h-3 w-3 text-[#d97706]" aria-hidden="true" />
              <span>{availableRas.toLocaleString('es-ES')} RAS disponibles</span>
            </span>
          </div>

          <h2
            id="qmd-precontact-title"
            className="mt-2 pr-8 font-display text-lg font-extrabold tracking-tight text-[#06143d] sm:text-xl"
          >
            Antes de {isWhatsApp ? 'abrir WhatsApp' : 'contactar'}: ¿Qué crees que te dirá?
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-[#78350f]">
            <strong className="text-[#06143d]">{listingTitle}</strong> · Al confirmar tu apuesta pasarás directamente a{' '}
            <strong className="text-[#06143d]">{destinationLabel}</strong>.
          </p>
        </div>

        {/* Scrollable questions body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5">
          <QueMeDiraListingWidget
            listingId={listingId}
            listingRef={listingRef}
            listingTitle={listingTitle}
            listingCity={listingCity}
            listingNeighborhood={listingNeighborhood}
            listingDaysAgo={listingDaysAgo}
            listingPrice={listingPrice}
            listingPreviousPrice={listingPreviousPrice}
            propertyCategory={propertyCategory}
            propertySubType={propertySubType}
            operation={operation}
            questions={questions}
            userState={userState}
            availableRas={availableRas}
            existingBet={existingBet}
            onSetEnabled={onSetEnabled}
            onPlaceBet={onPlaceBet}
            onResolveBet={onResolveBet}
            onOpenFullGame={onOpenFullGame}
            defaultExpanded
            hideHeaderToggle
            onBetConfirmed={onProceed}
          />
        </div>

        {/* Footer with prominent opt-out & skip actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 sm:px-6">
          <button
            type="button"
            data-testid="qmd-precontact-never-btn"
            onClick={onNeverShowAgain}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-extrabold text-[#475569] transition-colors hover:border-[#94a3b8] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>No volver a mostrar más</span>
          </button>

          <button
            type="button"
            data-testid="qmd-precontact-skip-btn"
            onClick={onProceed}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-extrabold text-white transition-colors ${
              isWhatsApp
                ? 'bg-[#16a34a] hover:bg-[#15803d]'
                : 'bg-[#06143d] hover:bg-[#0f2342]'
            }`}
          >
            {isWhatsApp ? (
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>Saltar e ir a {destinationLabel}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
