import { useEffect, useMemo, useRef, useState } from 'react';
import { BellOff, Languages, RotateCcw, X } from 'lucide-react';
import {
  LANGUAGE_CHANGE_EVENT,
  LANGUAGE_EASTER_EGG_CARDS,
  applyLanguageFromEasterEgg,
  computeLanguagePopupIntervalMs,
  loadLanguagePopupsMuted,
  pickNextEasterEggCard,
  saveLanguagePopupsMuted,
  type LanguageEasterEggCard,
  type LanguagePopupSettings,
} from '../lib/languageEasterEggs';
import {
  getSavedPreferredLanguage,
  normalizeLanguageCode,
} from '../lib/googleTranslate';
import { FlagBadge } from './LanguageSwitcher';

interface LanguageEasterEggPopupProps {
  settings: LanguagePopupSettings;
  visible: boolean;
  /** When true, the Freemium promo banner is already mixing in language popups, so only admin test triggers pop here. */
  suppressAuto?: boolean;
  hasToast?: boolean;
  testTrigger?: number;
  testCardId?: string | null;
  onMutedChange?: (muted: boolean) => void;
  onNotify?: (message: string) => void;
}

const ACCENT_STYLES: Record<
  LanguageEasterEggCard['accent'],
  { bar: string; badge: string; button: string; ring: string }
> = {
  orange: {
    bar: 'bg-[#ff4d36]',
    badge: 'text-[#c83220]',
    button: 'bg-[#ff4d36] hover:bg-[#e63e28] text-white',
    ring: 'bg-[#fff4f2] ring-[#fecaca]',
  },
  green: {
    bar: 'bg-[#16a34a]',
    badge: 'text-[#15803d]',
    button: 'bg-[#16a34a] hover:bg-[#15803d] text-white',
    ring: 'bg-[#ecfdf5] ring-[#bbf7d0]',
  },
  blue: {
    bar: 'bg-[#0284c7]',
    badge: 'text-[#0369a1]',
    button: 'bg-[#0284c7] hover:bg-[#0369a1] text-white',
    ring: 'bg-[#f0f9ff] ring-[#bae6fd]',
  },
  navy: {
    bar: 'bg-[#06143d]',
    badge: 'text-[#0f2342]',
    button: 'bg-[#06143d] hover:bg-[#15285a] text-white',
    ring: 'bg-[#f1f5f9] ring-[#cbd5e1]',
  },
};

export function LanguageEasterEggPopup({
  settings,
  visible,
  suppressAuto = false,
  hasToast = false,
  testTrigger = 0,
  testCardId = null,
  onMutedChange,
  onNotify,
}: LanguageEasterEggPopupProps) {
  const [muted, setMuted] = useState<boolean>(() => loadLanguagePopupsMuted());
  const [open, setOpen] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [remainingPct, setRemainingPct] = useState(100);
  const [activeLang, setActiveLang] = useState<string>(() =>
    normalizeLanguageCode(getSavedPreferredLanguage())
  );

  const hoveredRef = useRef(false);
  hoveredRef.current = hovered;
  const nextTimerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const lastTestTriggerRef = useRef(testTrigger);

  const clearTimers = () => {
    if (nextTimerRef.current) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  useEffect(() => {
    const syncMute = () => setMuted(loadLanguagePopupsMuted());
    const syncLang = (ev: Event) => {
      const custom = ev as CustomEvent<{ code?: string }>;
      if (custom.detail?.code) {
        setActiveLang(normalizeLanguageCode(custom.detail.code));
      } else {
        setActiveLang(normalizeLanguageCode(getSavedPreferredLanguage()));
      }
    };
    window.addEventListener(LANGUAGE_CHANGE_EVENT, syncLang);
    window.addEventListener('storage', syncMute);
    return () => {
      window.removeEventListener(LANGUAGE_CHANGE_EVENT, syncLang);
      window.removeEventListener('storage', syncMute);
    };
  }, []);

  const activeCard = useMemo(
    () =>
      activeCardId
        ? LANGUAGE_EASTER_EGG_CARDS.find((c) => c.id === activeCardId) ?? null
        : null,
    [activeCardId]
  );

  const startDisplayCountdown = (displayMs: number, scheduleNext?: () => void) => {
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    let elapsed = 0;
    const tickMs = 200;
    setRemainingPct(100);
    progressTimerRef.current = window.setInterval(() => {
      if (hoveredRef.current) return;
      elapsed += tickMs;
      const pct = Math.max(0, 100 - (elapsed / displayMs) * 100);
      setRemainingPct(pct);
      if (elapsed >= displayMs) {
        if (progressTimerRef.current) {
          window.clearInterval(progressTimerRef.current);
          progressTimerRef.current = null;
        }
        setOpen(false);
        setIsTestMode(false);
        if (scheduleNext) {
          scheduleNext();
        }
      }
    }, tickMs);
  };

  // Manual preview triggered from Admin Panel (works even if muted/suppressed/disabled)
  useEffect(() => {
    if (testTrigger <= 0 || testTrigger === lastTestTriggerRef.current) return;
    lastTestTriggerRef.current = testTrigger;
    clearTimers();
    const card = pickNextEasterEggCard(testCardId);
    setActiveCardId(card.id);
    setIsTestMode(true);
    setOpen(true);
    const displayMs = Math.max(4, settings.displaySeconds) * 1000;
    startDisplayCountdown(displayMs);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testTrigger]);

  // Automatic recurring timer
  useEffect(() => {
    if (isTestMode) return;
    if (!visible || muted || suppressAuto || !settings.enabled) {
      clearTimers();
      setOpen(false);
      return;
    }

    const initialMs = Math.max(1, settings.initialDelaySeconds) * 1000;
    const displayMs = Math.max(4, settings.displaySeconds) * 1000;
    const intervalMs = computeLanguagePopupIntervalMs(settings);

    const scheduleNext = () => {
      if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = window.setTimeout(showNext, intervalMs);
    };

    const showNext = () => {
      const card = pickNextEasterEggCard();
      setActiveCardId(card.id);
      setIsTestMode(false);
      setOpen(true);
      startDisplayCountdown(displayMs, scheduleNext);
    };

    nextTimerRef.current = window.setTimeout(showNext, initialMs);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    visible,
    muted,
    suppressAuto,
    settings.enabled,
    settings.intervalValue,
    settings.intervalUnit,
    settings.initialDelaySeconds,
    settings.displaySeconds,
    isTestMode,
  ]);

  if ((!isTestMode && (!visible || muted || suppressAuto || !settings.enabled)) || !activeCard) {
    return null;
  }

  const style = ACCENT_STYLES[activeCard.accent];
  const isCurrentCardLang = activeLang === normalizeLanguageCode(activeCard.langCode);
  const isAnyTranslated = activeLang !== 'es';

  const handleApplyLanguage = () => {
    const res = applyLanguageFromEasterEgg(activeCard.langCode);
    setActiveLang(res.code);
    onNotify?.(`Web traducida a ${res.label}. Pulsa «Deshacer» para volver al español.`);
  };

  const handleUndo = () => {
    const res = applyLanguageFromEasterEgg('es');
    setActiveLang(res.code);
    onNotify?.('Traducción deshecha: web restaurada al español.');
  };

  const handleMuteForever = () => {
    clearTimers();
    saveLanguagePopupsMuted(true);
    setMuted(true);
    setOpen(false);
    setIsTestMode(false);
    onMutedChange?.(true);
    onNotify?.('Avisos curiosos de idiomas desactivados en este navegador.');
  };

  return (
    <aside
      data-testid="language-easter-egg-popup"
      aria-live="polite"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`fixed right-3 left-3 z-40 transition-all duration-300 ease-out sm:right-auto sm:bottom-5 sm:left-5 sm:w-[388px] ${
        hasToast ? 'bottom-20' : 'bottom-3'
      } ${
        open
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <div className="overflow-hidden rounded-xl border border-[#cfd8e3] bg-white shadow-[0_14px_38px_rgba(6,20,61,0.18)]">
        {/* Progress bar */}
        <div className="h-1 w-full bg-[#eef2f6]">
          <div
            className={`h-full transition-[width] duration-200 ease-linear ${style.bar}`}
            style={{ width: `${remainingPct}%` }}
          />
        </div>

        <div className="p-3.5 sm:p-4">
          <div className="flex items-start gap-3">
            {/* Existing custom SVG flag icon — zero extra image generation cost */}
            <div
              className={`mt-0.5 flex h-12 w-14 shrink-0 items-center justify-center rounded-xl ring-1 ${style.ring}`}
            >
              <FlagBadge
                flagCode={activeCard.flagCode}
                label={activeCard.ctaLabel}
                size="lg"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p
                  className={`text-[10.5px] font-extrabold tracking-wide uppercase ${style.badge}`}
                >
                  {isTestMode ? `PRUEBA · ${activeCard.badge}` : activeCard.badge}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    clearTimers();
                    setOpen(false);
                    setIsTestMode(false);
                  }}
                  aria-label="Cerrar aviso"
                  className="-mt-1 -mr-1 rounded-lg p-1 text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#06143d]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3 className="mt-0.5 font-display text-[15px] leading-snug font-extrabold text-[#06143d]">
                {activeCard.headline}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-[#4f6278]">
                {activeCard.body}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="easter-egg-translate-btn"
                  onClick={handleApplyLanguage}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${style.button}`}
                >
                  <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isCurrentCardLang ? 'Activo ahora' : activeCard.ctaLabel}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="easter-egg-undo-btn"
                  onClick={handleUndo}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                    isAnyTranslated
                      ? 'border-[#0f2342] bg-[#f8fafc] text-[#0f2342] hover:bg-[#e2e8f0]'
                      : 'border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f1f5f9]'
                  }`}
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Deshacer</span>
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-[#f1f5f9] pt-2">
                <button
                  type="button"
                  data-testid="easter-egg-mute-btn"
                  onClick={handleMuteForever}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748b] transition-colors hover:text-[#0f2342] hover:underline"
                >
                  <BellOff className="h-3 w-3" aria-hidden="true" />
                  <span>No quiero ver más estos mensajes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
