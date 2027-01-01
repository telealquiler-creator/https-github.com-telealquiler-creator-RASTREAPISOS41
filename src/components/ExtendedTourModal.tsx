import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ExtendedTourDefinition } from '../lib/extendedTours';
import {
  buildTourNarrationText,
  estimateNarrationDurationMs,
  isSpeechSynthesisSupported,
  pickPreferredFemaleSpanishVoice,
} from '../lib/tourVoice';

interface ExtendedTourModalProps {
  tour: ExtendedTourDefinition | null;
  /** Optional list of tours the user can switch between inside the same context (e.g. 18 microsite sections). */
  availableTours?: readonly ExtendedTourDefinition[];
  onSelectTour?: (tour: ExtendedTourDefinition) => void;
  /** Optional label/handler to jump directly into the section described by the tour. */
  actionLabel?: string;
  onAction?: (tour: ExtendedTourDefinition) => void;
  onClose: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selector?: string): HTMLElement | null {
  if (!selector || typeof document === 'undefined') return null;
  try {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(selector));
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        style.opacity !== '0'
      ) {
        return el;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function ExtendedTourModal({
  tour,
  availableTours,
  onSelectTour,
  actionLabel,
  onAction,
  onClose,
}: ExtendedTourModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [preferLeftCard, setPreferLeftCard] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const lastScrolledStepRef = useRef<string | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  const stopSpeech = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore speech cancel errors
      }
    }
  }, []);

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  // Reset step when tour changes
  useEffect(() => {
    setStepIdx(0);
    lastScrolledStepRef.current = null;
    stopSpeech();
    clearAutoTimer();
  }, [tour?.id, stopSpeech, clearAutoTimer]);

  // Clean up speech / timer when closed
  useEffect(() => {
    if (!tour) {
      stopSpeech();
      clearAutoTimer();
      setAutoPlay(false);
      setSpotlightRect(null);
      return;
    }
    return () => {
      stopSpeech();
      clearAutoTimer();
    };
  }, [tour, stopSpeech, clearAutoTimer]);

  // Load speech voices
  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const synth = window.speechSynthesis;
    const load = () => {
      try {
        const list = synth.getVoices();
        if (list.length > 0) setAvailableVoices(list);
      } catch {
        // ignore
      }
    };
    load();
    synth.addEventListener?.('voiceschanged', load);
    return () => synth.removeEventListener?.('voiceschanged', load);
  }, []);

  const totalSteps = tour ? tour.steps.length : 0;
  const safeIdx = tour ? Math.min(Math.max(stepIdx, 0), Math.max(0, totalSteps - 1)) : 0;
  const step = tour ? tour.steps[safeIdx] : null;
  const isFirst = safeIdx === 0;
  const isLast = tour ? safeIdx === totalSteps - 1 : true;

  // Keyboard shortcuts
  useEffect(() => {
    if (!tour) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && stepIdx < tour.steps.length - 1) {
        setStepIdx((i) => Math.min(tour.steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' && stepIdx > 0) {
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [tour, stepIdx, onClose]);

  // Track & spotlight target element + auto-scroll
  useEffect(() => {
    if (!tour || !step) {
      setSpotlightRect(null);
      return;
    }
    const selector = step.targetSelector;
    if (!selector) {
      setSpotlightRect(null);
      setPreferLeftCard(false);
      return;
    }

    let rafId: number | null = null;
    const stepKey = `${tour.id}:${step.id}`;

    const measure = (allowScroll: boolean) => {
      const el = findVisibleTarget(selector);
      if (!el) {
        setSpotlightRect(null);
        return;
      }
      if (allowScroll && lastScrolledStepRef.current !== stepKey) {
        lastScrolledStepRef.current = stepKey;
        const r = el.getBoundingClientRect();
        const inView = r.top >= 72 && r.bottom <= window.innerHeight - 160;
        if (!inView) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: step.scrollAlign || 'center',
            inline: 'nearest',
          });
        }
      }
      const rect = el.getBoundingClientRect();
      const pad = 5;
      const top = Math.max(2, rect.top - pad);
      const left = Math.max(2, rect.left - pad);
      const right = Math.min(window.innerWidth - 2, rect.right + pad);
      const bottom = Math.min(window.innerHeight - 2, rect.bottom + pad);
      const width = Math.max(0, right - left);
      const height = Math.max(0, bottom - top);
      if (width < 4 || height < 4) {
        setSpotlightRect(null);
        return;
      }
      setSpotlightRect({ top, left, width, height });
      // Move the card to the left side ONLY when the target is a narrow element anchored in the bottom-right corner
      const overlapsBottomRight =
        rect.width < window.innerWidth * 0.48 &&
        rect.right > window.innerWidth - 440 &&
        rect.bottom > window.innerHeight - 360;
      setPreferLeftCard(overlapsBottomRight);
    };

    const scheduleMeasure = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => measure(false));
    };

    measure(true);
    const t1 = window.setTimeout(() => measure(false), 260);
    const t2 = window.setTimeout(() => measure(false), 620);
    window.addEventListener('scroll', scheduleMeasure, { passive: true, capture: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('scroll', scheduleMeasure, { capture: true });
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [tour, step]);

  // Voice narration & auto-play advancement
  useEffect(() => {
    clearAutoTimer();
    stopSpeech();
    if (!tour || !step) return;

    const spokenText = buildTourNarrationText({
      title: step.title,
      summary: step.summary,
      howTo: step.howTo,
      bullets: step.bullets,
    });

    const advanceIfPossible = () => {
      if (!autoPlay) return;
      if (safeIdx < totalSteps - 1) {
        setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
      } else {
        setAutoPlay(false);
      }
    };

    if (voiceOn && isSpeechSynthesisSupported()) {
      try {
        const utterance = new SpeechSynthesisUtterance(spokenText);
        utterance.lang = 'es-ES';
        const picked = pickPreferredFemaleSpanishVoice(availableVoices);
        if (picked) utterance.voice = picked;
        utterance.rate = 1.02;
        utterance.onend = () => {
          if (autoPlay) {
            autoTimerRef.current = window.setTimeout(advanceIfPossible, 900);
          }
        };
        utterance.onerror = () => {
          if (autoPlay) {
            autoTimerRef.current = window.setTimeout(advanceIfPossible, 4500);
          }
        };
        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        // Fallback to timer below
      }
    }

    if (autoPlay) {
      const waitMs = Math.max(4200, Math.min(11000, estimateNarrationDurationMs(spokenText, 'normal')));
      autoTimerRef.current = window.setTimeout(advanceIfPossible, waitMs);
    }
  }, [tour, step, safeIdx, totalSteps, voiceOn, autoPlay, availableVoices, stopSpeech, clearAutoTimer]);

  if (!tour || !step) return null;

  return (
    <>
      {/* Spotlight ring around the real UI element described in the current step */}
      {spotlightRect && (
        <div
          aria-hidden="true"
          data-testid="extended-tour-spotlight"
          className="pointer-events-none fixed z-[1190] rounded-xl border-[3px] border-[#ff9400] transition-all duration-200"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
            boxShadow:
              '0 0 0 4px rgba(255, 148, 0, 0.28), 0 0 28px rgba(255, 148, 0, 0.45), 0 0 0 9999px rgba(6, 20, 61, 0.16)',
          }}
        >
          <span
            className="absolute -top-6 left-0 inline-flex items-center gap-1 rounded-md bg-[#ff9400] px-2 py-0.5 text-[10px] font-extrabold tracking-wide whitespace-nowrap text-[#06143d] uppercase shadow"
          >
            <Compass className="h-3 w-3 shrink-0" />
            <span>
              Paso {safeIdx + 1}/{totalSteps}
            </span>
          </span>
        </div>
      )}

      <div
        role="dialog"
        aria-modal="false"
        aria-label={`Recorrido: ${tour.label}`}
        data-testid="extended-tour-modal"
        className={`fixed inset-x-3 bottom-3 z-[1200] mx-auto w-auto max-w-[440px] rounded-2xl border border-[#0f2342]/15 bg-white text-[#0f2342] shadow-[0_20px_50px_rgba(6,20,61,0.28)] sm:bottom-5 sm:w-full ${
          preferLeftCard
            ? 'sm:right-auto sm:left-5'
            : 'sm:right-5 sm:left-auto'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 rounded-t-2xl bg-[#06143d] px-4 py-3 text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#ff9400] uppercase">
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{step.badge}</span>
            </div>
            <h3 className="mt-0.5 truncate font-display text-sm font-extrabold sm:text-base">
              {tour.label}
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {isSpeechSynthesisSupported() && (
              <button
                type="button"
                onClick={() => {
                  const next = !voiceOn;
                  setVoiceOn(next);
                  if (!next) stopSpeech();
                }}
                aria-label={voiceOn ? 'Silenciar voz del recorrido' : 'Leer paso en voz alta'}
                title={voiceOn ? 'Silenciar voz' : 'Escuchar explicación'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  voiceOn
                    ? 'bg-[#ff9400] text-[#06143d]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {voiceOn ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (autoPlay) {
                  setAutoPlay(false);
                } else {
                  if (isLast) setStepIdx(0);
                  setAutoPlay(true);
                }
              }}
              aria-label={autoPlay ? 'Pausar recorrido automático' : 'Reproducir recorrido automático'}
              title={autoPlay ? 'Pausar' : 'Reproducir automático'}
              className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-extrabold transition-colors ${
                autoPlay
                  ? 'bg-[#ff4d36] text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              {autoPlay ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{autoPlay ? 'Pausa' : 'Auto'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar recorrido"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Optional section switcher (e.g. 18 public sections inside agency microsite) */}
        {availableTours && availableTours.length > 1 && onSelectTour && (
          <div className="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2">
            <label className="flex items-center gap-2 text-[11px] font-bold text-[#4f6278]">
              <span className="shrink-0">Sección:</span>
              <select
                value={tour.id}
                onChange={(e) => {
                  const next = availableTours.find((t) => t.id === e.target.value);
                  if (next) onSelectTour(next);
                }}
                aria-label="Cambiar sección del recorrido"
                className="h-7 min-w-0 flex-1 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-semibold text-[#06143d] outline-none focus:border-[#0f2342]"
              >
                {availableTours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({t.steps.length} pasos)
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* Progress bar */}
        <div className="h-1 w-full bg-[#e2e8f0]">
          <div
            className="h-full bg-[#ff4d36] transition-all duration-200"
            style={{ width: `${((safeIdx + 1) / totalSteps) * 100}%` }}
          />
        </div>

        {/* Clickable step strip when multi-step */}
        {totalSteps > 1 && (
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#eef2f6] bg-[#fcfdff] px-4 py-1.5">
            {tour.steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                title={s.title}
                aria-label={`Ir al paso ${idx + 1}: ${s.title}`}
                className={`inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-md px-1.5 text-[10px] font-extrabold tabular-nums transition-colors ${
                  idx === safeIdx
                    ? 'bg-[#06143d] text-white'
                    : idx < safeIdx
                    ? 'bg-[#dcfce7] text-[#166534] hover:bg-[#bbf7d0]'
                    : 'bg-[#eef2f6] text-[#475569] hover:bg-[#e2e8f0]'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        )}

        {/* Step body */}
        <div className="max-h-[44vh] space-y-2.5 overflow-y-auto px-4 py-3.5 text-sm">
          <h4 className="font-display text-base font-extrabold text-[#06143d]">
            {step.title}
          </h4>
          <p className="text-xs leading-relaxed text-[#334155] sm:text-[13px]">
            {step.summary}
          </p>
          <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] px-3 py-2 text-xs leading-relaxed text-[#0c4a6e]">
            <span className="font-extrabold">Dónde está y cómo usarlo: </span>
            {step.howTo}
          </div>
          {step.bullets.length > 0 && (
            <ul className="space-y-1 text-xs leading-snug text-[#475569]">
              {step.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b7a4b]"
                    aria-hidden="true"
                  />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#64748b] tabular-nums">
              {safeIdx + 1} / {totalSteps}
            </span>
            {actionLabel && onAction && (
              <button
                type="button"
                onClick={() => onAction(tour)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#0f2342] hover:bg-[#eef2f6]"
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span>{actionLabel}</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-[#eef2f6] disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Anterior</span>
            </button>
            {isLast ? (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-extrabold text-white hover:bg-[#09623d]"
              >
                <span>Terminar</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(totalSteps - 1, i + 1))}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#ff4d36] px-3.5 text-xs font-extrabold text-white hover:bg-[#e63e28]"
              >
                <span>Siguiente</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
