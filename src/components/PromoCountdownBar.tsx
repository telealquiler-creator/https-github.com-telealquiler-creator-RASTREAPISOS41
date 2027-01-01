import { useEffect, useMemo, useState } from 'react';
import { Clock, Tag } from 'lucide-react';
import { formatCountdown, type PromoOfferState } from '../lib/promoOffer';

interface PromoCountdownBarProps {
  offer: PromoOfferState;
  onUpgradeClick: () => void;
}

interface PromoSlide {
  id: string;
  text: string;
  mobileSubtext: string;
  colorClass: string;
  flashColorClass: string;
  sizeClass: string;
}

function formatMobileCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}H ${pad(minutes)}M ${pad(seconds)}S`;
}

function buildPromoSlides(offer: PromoOfferState): PromoSlide[] {
  const isFlash = offer.stage === 'flash_10';
  return [
    {
      id: 'pass-1d',
      text: '¡Ahora por 3 € accede a todos los contactos 1 día!',
      mobileSubtext: 'Pago único · Acceso inmediato',
      colorClass: 'text-[#fde047]',
      flashColorClass: 'text-[#fef08a]',
      sizeClass: 'text-[12.5px] sm:text-[13px] lg:text-[15.5px]',
    },
    {
      id: 'timed-offer',
      text: isFlash
        ? `¡Oferta de hoy: ${offer.regularPrice} € → ${offer.price} € (ahorras ${offer.savings} €)!`
        : `Oferta especial 50 %: ${offer.regularPrice} € → ${offer.price} € (ahorras ${offer.savings} €) · 24 h`,
      mobileSubtext: `Antes ${offer.regularPrice} € · Ahorras ${offer.savings} €`,
      colorClass: 'text-[#4ade80]',
      flashColorClass: 'text-white',
      sizeClass: 'text-[11.5px] sm:text-[12px] lg:text-[13.5px]',
    },
    {
      id: 'pass-7d',
      text: '¡Ahora por 5 € accede a todos los contactos 7 días!',
      mobileSubtext: 'Pago único · Sin renovaciones',
      colorClass: 'text-[#7dd3fc]',
      flashColorClass: 'text-[#cffafe]',
      sizeClass: 'text-[12.5px] sm:text-[13px] lg:text-[15.5px]',
    },
    {
      id: 'pass-15d',
      text: '¡Ahora por 7 € accede a todos los contactos 15 días!',
      mobileSubtext: 'Ideal para comparar y visitar',
      colorClass: 'text-[#f9a8d4]',
      flashColorClass: 'text-[#ffedd5]',
      sizeClass: 'text-[12.5px] sm:text-[13px] lg:text-[15.5px]',
    },
    {
      id: 'pass-30d',
      text: '¡Ahora por 9 € accede a todos los contactos 30 días!',
      mobileSubtext: 'Un mes completo directo con dueños',
      colorClass: 'text-[#5eead4]',
      flashColorClass: 'text-[#fef9c3]',
      sizeClass: 'text-[12.5px] sm:text-[13px] lg:text-[15.5px]',
    },
    {
      id: 'pass-60d',
      text: '¡Mejor valor! Por 10 € accede a todos los contactos 60 días',
      mobileSubtext: '2 meses · Pago único sin comisiones',
      colorClass: 'text-[#fdba74]',
      flashColorClass: 'text-[#fef08a]',
      sizeClass: 'text-[11.5px] sm:text-[12px] lg:text-[14px]',
    },
    {
      id: 'no-agency',
      text: '¡Sin comisiones ni agencias! Habla directo por WhatsApp',
      mobileSubtext: 'Teléfonos y fotos reales al instante',
      colorClass: 'text-[#d8b4fe]',
      flashColorClass: 'text-white',
      sizeClass: 'text-[12px] sm:text-[12.5px] lg:text-[14.5px]',
    },
  ];
}

export function PromoCountdownBar({
  offer,
  onUpgradeClick,
}: PromoCountdownBarProps) {
  const isFlash = offer.stage === 'flash_10';
  const slides = useMemo(() => buildPromoSlides(offer), [offer]);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (offer.stage === 'regular_50') return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [offer.stage, slides.length]);

  if (offer.stage === 'regular_50') return null;

  const activeSlide = slides[slideIdx % slides.length];
  const countdownText = formatCountdown(offer.remainingMs, !isFlash);
  const mobileCountdownText = formatMobileCountdown(offer.remainingMs);
  const phraseColor = isFlash
    ? activeSlide.flashColorClass
    : activeSlide.colorClass;

  return (
    <div
      role="region"
      aria-label="Oferta por tiempo limitado"
      data-testid="promo-countdown-bar"
      className={`border-b ${
        isFlash
          ? 'border-[#a62617] bg-[#c83220] text-white'
          : 'border-[#162a52] bg-[#06143d] text-white'
      }`}
    >
      {/* Mobile stacked centered layout with fixed height slot */}
      <div className="flex flex-col items-center gap-1.5 px-3 py-2.5 text-center sm:hidden">
        <div className="flex min-h-[2.4rem] w-full items-center justify-center">
          <p
            key={activeSlide.id}
            data-testid="promo-bar-phrase-mobile"
            className={`leading-tight font-extrabold tracking-tight transition-colors duration-300 ${phraseColor} ${activeSlide.sizeClass}`}
          >
            {activeSlide.text}
          </p>
        </div>

        <p className="text-[11px] font-semibold tracking-wide text-white/90 uppercase tabular-nums">
          {activeSlide.mobileSubtext}
        </p>

        <div className="flex items-center justify-center gap-2.5 pt-0.5">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isFlash ? 'bg-white/20 text-white' : 'bg-[#0b2a34] text-[#22c55e]'
            }`}
          >
            {isFlash ? (
              <Clock className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Tag className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <button
            type="button"
            data-testid="promo-bar-cta-mobile"
            onClick={onUpgradeClick}
            className={`h-10 w-[138px] shrink-0 whitespace-nowrap rounded-xl px-5 text-[14px] font-extrabold tracking-wide uppercase transition-colors ${
              isFlash
                ? 'bg-white text-[#c83220] hover:bg-[#fff4f2]'
                : 'bg-[#16a34a] text-white hover:bg-[#15803d]'
            }`}
          >
            Contratar
          </button>
        </div>

        <p
          className={`pt-0.5 text-[11.5px] font-extrabold tracking-wider uppercase tabular-nums ${
            isFlash ? 'text-[#fde047]' : 'text-white'
          }`}
        >
          FINALIZA LA OFERTA EN: {mobileCountdownText}
        </p>
      </div>

      {/* Desktop horizontal layout — centered rotating phrase, anchored timer & CONTRATAR */}
      <div className="mx-auto hidden h-[52px] w-full max-w-6xl items-center gap-3 px-5 sm:flex lg:max-w-none lg:px-[clamp(1rem,2vw,2rem)]">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            isFlash ? 'bg-white/20 text-white' : 'bg-[#16a34a]/20 text-[#4ade80]'
          }`}
        >
          {isFlash ? (
            <Clock className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Tag className="h-4 w-4" aria-hidden="true" />
          )}
        </span>

        <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden px-2 text-center">
          <p
            key={activeSlide.id}
            data-testid="promo-bar-phrase"
            className={`line-clamp-2 w-full text-center leading-tight font-extrabold tracking-tight transition-colors duration-300 ${phraseColor} ${activeSlide.sizeClass}`}
          >
            {activeSlide.text}
          </p>
        </div>

        <div className="flex w-[280px] shrink-0 items-center justify-end gap-2.5">
          <div
            data-testid="promo-bar-countdown"
            className={`flex h-8 w-[158px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 font-mono text-sm font-extrabold tracking-wider tabular-nums ${
              isFlash
                ? 'bg-[#06143d]/85 text-[#fde047]'
                : 'bg-white/10 text-[#4ade80]'
            }`}
          >
            <span className="font-sans text-[10px] font-bold tracking-wide text-white/80 uppercase">
              {isFlash ? 'Termina en' : 'Quedan'}
            </span>
            <span>{countdownText}</span>
          </div>

          <button
            type="button"
            data-testid="promo-bar-cta"
            onClick={onUpgradeClick}
            className={`h-8 w-[112px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-extrabold tracking-wide uppercase transition-colors ${
              isFlash
                ? 'bg-white text-[#c83220] hover:bg-[#fff4f2]'
                : 'bg-[#16a34a] text-white hover:bg-[#15803d]'
            }`}
          >
            Contratar
          </button>
        </div>
      </div>
    </div>
  );
}
