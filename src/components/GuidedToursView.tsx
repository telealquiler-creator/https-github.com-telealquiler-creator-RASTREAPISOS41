import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bookmark,
  BookOpen,
  Briefcase,
  Building2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  Eye,
  FileText,
  HelpCircle,
  Home,
  Landmark,
  LayoutGrid,
  LayoutList,
  MessageSquare,
  Pause,
  Play,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Ticket,
  Trophy,
  UserCircle,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  GuidedTourStep,
  TOUR_ROLE_LABELS,
  TOUR_SPEED_OPTIONS,
  TourId,
  TourPlanContext,
  TourPlaybackSpeed,
  TourPrices,
  TourRoleContext,
  TourStripeMode,
  computeStepDurationMs,
  getFullTourSteps,
  getGuidedTourStepsForId,
  getTourCatalogForRole,
  resolveTourRole,
} from '../lib/guidedTour';
import {
  buildTourNarrationText,
  estimateNarrationDurationMs,
  estimateTourTotalDurationMs,
  formatTourDurationLabel,
  isSpeechSynthesisSupported,
  loadTourVoiceDefault,
  parseTourStepJump,
  pickPreferredFemaleSpanishVoice,
  saveTourVoiceDefault,
  speedToSpeechRate,
} from '../lib/tourVoice';
import {
  countTourStepsById,
  filterTourSteps,
} from '../lib/guidedToursSearch';
import {
  type ExtendedTourDefinition,
  getVisibleAgencyMicrositeTours,
  getVisiblePlatformExtendedTours,
} from '../lib/extendedTours';

export interface GuidedToursViewProps {
  plan?: TourPlanContext;
  role?: TourRoleContext;
  isAuthenticated?: boolean;
  freeWelcomeAvailable?: boolean;
  canAccessVerifier?: boolean;
  canAccessCrm?: boolean;
  isAgency?: boolean;
  isAdmin?: boolean;
  unlockCredits?: number;
  creditsEnabled?: boolean;
  prices?: Partial<TourPrices>;
  listLayout?: 'list' | 'list2' | 'map';
  onBackToSearch: () => void;
  onLaunchTour: (section: TourId, fullMode?: boolean, stepIndex?: number) => void;
  onOpenExtendedTour?: (tour: ExtendedTourDefinition) => void;
  onOpenMicrositeTour?: (agencySlug: string, pageSlug?: string) => void;
  onOpenAppFaq: () => void;
}

const TOUR_ICON_META: Record<
  TourId,
  { Icon: typeof Compass; iconBgClass: string }
> = {
  filtros: { Icon: SlidersHorizontal, iconBgClass: 'bg-[#0f2342] text-white' },
  'filtros-preferidos': { Icon: Bookmark, iconBgClass: 'bg-[#2563eb] text-white' },
  listados: { Icon: LayoutList, iconBgClass: 'bg-[#0284c7] text-white' },
  anuncio: { Icon: Home, iconBgClass: 'bg-[#ff4d36] text-white' },
  'que-me-dira': { Icon: Trophy, iconBgClass: 'bg-[#d97706] text-white' },
  agenda: { Icon: CalendarPlus, iconBgClass: 'bg-[#0f766e] text-white' },
  tienda: { Icon: ShoppingBag, iconBgClass: 'bg-[#b45309] text-white' },
  carrito: { Icon: ShoppingCart, iconBgClass: 'bg-[#4f46e5] text-white' },
  pago: { Icon: CreditCard, iconBgClass: 'bg-[#334155] text-white' },
  'guias-recursos': { Icon: BookOpen, iconBgClass: 'bg-[#059669] text-white' },
  cuenta: { Icon: UserCircle, iconBgClass: 'bg-[#0073b7] text-white' },
  'mi-cuenta': { Icon: LayoutGrid, iconBgClass: 'bg-[#06143d] text-white' },
  verificador: { Icon: ShieldCheck, iconBgClass: 'bg-[#0b7a4b] text-white' },
  crm: { Icon: Users, iconBgClass: 'bg-[#7c3aed] text-white' },
  'ficha-anuncio': { Icon: FileText, iconBgClass: 'bg-[#0073b7] text-white' },
  hipoteca: { Icon: Landmark, iconBgClass: 'bg-[#0f766e] text-white' },
  'mis-anuncios': { Icon: Building2, iconBgClass: 'bg-[#ff4d36] text-white' },
  chats: { Icon: MessageSquare, iconBgClass: 'bg-[#16a34a] text-white' },
  tramites: { Icon: Briefcase, iconBgClass: 'bg-[#0f2342] text-white' },
  estadisticas: { Icon: BarChart3, iconBgClass: 'bg-[#2563eb] text-white' },
  tickets: { Icon: Ticket, iconBgClass: 'bg-[#b45309] text-white' },
  documentos: { Icon: FileText, iconBgClass: 'bg-[#ff5a1f] text-white' },
  expedientes: { Icon: Briefcase, iconBgClass: 'bg-[#0b7a4b] text-white' },
};

type SelectedScope = 'all' | TourId;

export function GuidedToursView({
  plan = 'guest',
  role,
  isAuthenticated = false,
  freeWelcomeAvailable = false,
  canAccessVerifier = false,
  canAccessCrm = false,
  isAgency = false,
  isAdmin = false,
  unlockCredits = 0,
  creditsEnabled = false,
  prices,
  listLayout = 'list',
  onBackToSearch,
  onLaunchTour,
  onOpenExtendedTour,
  onOpenMicrositeTour,
  onOpenAppFaq,
}: GuidedToursViewProps) {
  const effectiveRole: TourRoleContext = useMemo(
    () =>
      role ??
      resolveTourRole({
        isAuthenticated,
        plan,
      }),
    [role, isAuthenticated, plan]
  );

  const [stripeMode, setStripeMode] = useState<TourStripeMode>('unconfigured');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/payments/status', { cache: 'no-store' })
      .then((res) =>
        res.ok
          ? res.json()
          : { stripeConfigured: false, stripeMode: 'unconfigured' }
      )
      .then((data: { stripeConfigured?: boolean; stripeMode?: TourStripeMode }) => {
        if (!cancelled) {
          setStripeMode(
            data.stripeMode || (data.stripeConfigured ? 'live' : 'unconfigured')
          );
        }
      })
      .catch(() => {
        // ignore network errors in offline preview
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const tourOptions = useMemo(
    () => ({
      plan,
      role: effectiveRole,
      canAccessVerifier,
      canAccessCrm,
      unlockCredits,
      creditsEnabled,
      isAuthenticated,
      freeWelcomeAvailable,
      stripeMode,
      prices,
      listLayout,
    }),
    [
      plan,
      effectiveRole,
      canAccessVerifier,
      canAccessCrm,
      unlockCredits,
      creditsEnabled,
      isAuthenticated,
      freeWelcomeAvailable,
      stripeMode,
      prices,
      listLayout,
    ]
  );

  const roleCatalog = useMemo(
    () => getTourCatalogForRole(effectiveRole),
    [effectiveRole]
  );
  const fullSteps = useMemo(() => getFullTourSteps(tourOptions), [tourOptions]);
  const stepCountsById = useMemo(
    () => countTourStepsById(fullSteps),
    [fullSteps]
  );

  const [selectedScope, setSelectedScope] = useState<SelectedScope>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [hoveredStepIdx, setHoveredStepIdx] = useState<number | null>(null);
  const [jumpInput, setJumpInput] = useState('');
  const [autoPlay, setAutoPlay] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<TourPlaybackSpeed>('normal');
  const [voiceEnabledDefault, setVoiceEnabledDefault] = useState<boolean>(() =>
    loadTourVoiceDefault()
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [autoPlayProgress, setAutoPlayProgress] = useState(0);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const availableVoicesRef = useRef<SpeechSynthesisVoice[]>([]);
  availableVoicesRef.current = availableVoices;
  const speechRunIdRef = useRef(0);
  const speechAdvanceTimerRef = useRef<number | null>(null);
  const speechProgressTickRef = useRef<number | null>(null);

  const scopeSteps = useMemo<GuidedTourStep[]>(() => {
    if (selectedScope === 'all') return fullSteps;
    return getGuidedTourStepsForId(selectedScope, tourOptions);
  }, [selectedScope, fullSteps, tourOptions]);

  const hasSearch = searchQuery.trim().length > 0;
  const visibleSteps = useMemo<GuidedTourStep[]>(() => {
    if (hasSearch) {
      // Searching searches across all steps for the user's role so nothing is missed
      return filterTourSteps(fullSteps, searchQuery);
    }
    return scopeSteps;
  }, [hasSearch, fullSteps, scopeSteps, searchQuery]);

  const safeIndex =
    visibleSteps.length > 0
      ? Math.min(Math.max(0, stepIndex), visibleSteps.length - 1)
      : 0;
  const current: GuidedTourStep | undefined = visibleSteps[safeIndex];
  const isFullModeView = hasSearch || selectedScope === 'all';

  const matchingCountsByTour = useMemo(
    () => countTourStepsById(visibleSteps),
    [visibleSteps]
  );

  const fullTourDurationLabel = useMemo(
    () =>
      formatTourDurationLabel(
        estimateTourTotalDurationMs(fullSteps, playbackSpeed, voiceEnabledDefault)
      ),
    [fullSteps, playbackSpeed, voiceEnabledDefault]
  );

  const activeTourDurationLabel = useMemo(
    () =>
      formatTourDurationLabel(
        estimateTourTotalDurationMs(visibleSteps, playbackSpeed, voiceEnabledDefault)
      ),
    [visibleSteps, playbackSpeed, voiceEnabledDefault]
  );

  const durationByTourId = useMemo(() => {
    const map = {} as Partial<Record<TourId, string>>;
    for (const item of roleCatalog) {
      const stepsForItem = (hasSearch ? visibleSteps : fullSteps).filter(
        (s) => s.tourId === item.id
      );
      map[item.id] = formatTourDurationLabel(
        estimateTourTotalDurationMs(stepsForItem, playbackSpeed, voiceEnabledDefault)
      );
    }
    return map;
  }, [roleCatalog, hasSearch, visibleSteps, fullSteps, playbackSpeed, voiceEnabledDefault]);

  // Load browser speech synthesis voices
  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const synth = window.speechSynthesis;
    const syncVoices = () => {
      try {
        const list = synth.getVoices();
        if (list.length > 0) setAvailableVoices(list);
      } catch {
        // ignore
      }
    };
    syncVoices();
    synth.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  const preferredFemaleVoice = useMemo(
    () => pickPreferredFemaleSpanishVoice(availableVoices, 'es-ES'),
    [availableVoices]
  );

  const stopSpeech = useCallback(() => {
    speechRunIdRef.current += 1;
    if (speechAdvanceTimerRef.current !== null) {
      window.clearTimeout(speechAdvanceTimerRef.current);
      speechAdvanceTimerRef.current = null;
    }
    if (speechProgressTickRef.current !== null) {
      window.clearInterval(speechProgressTickRef.current);
      speechProgressTickRef.current = null;
    }
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsSpeaking(false);
    setAutoPlayProgress(0);
  }, []);

  // Stop speech when unmounting
  useEffect(() => stopSpeech, [stopSpeech]);

  const toggleVoiceDefault = useCallback(() => {
    setVoiceEnabledDefault((prev) => {
      const next = !prev;
      saveTourVoiceDefault(next);
      if (!next) {
        stopSpeech();
      }
      return next;
    });
  }, [stopSpeech]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      stopSpeech();
      if (visibleSteps.length === 0) return;
      if (nextIdx >= visibleSteps.length) {
        setAutoPlay(false);
        setStepIndex(0);
        return;
      }
      setStepIndex(Math.max(0, nextIdx));
    },
    [stopSpeech, visibleSteps.length]
  );

  // Auto-play progression with optional female Spanish narration
  useEffect(() => {
    if (!autoPlay || !current) return;
    const runId = speechRunIdRef.current + 1;
    speechRunIdRef.current = runId;

    const advance = () => {
      if (speechRunIdRef.current !== runId) return;
      if (safeIndex + 1 >= visibleSteps.length) {
        setAutoPlay(false);
        setIsSpeaking(false);
        setAutoPlayProgress(0);
        return;
      }
      setStepIndex((prev) => Math.min(visibleSteps.length - 1, prev + 1));
    };

    const narration = buildTourNarrationText(current);
    const durationMs =
      voiceEnabledDefault && isSpeechSynthesisSupported()
        ? estimateNarrationDurationMs(narration, playbackSpeed)
        : computeStepDurationMs(current.autoPlayMs ?? 3800, playbackSpeed);

    const startedAt = Date.now();
    setAutoPlayProgress(0);
    speechProgressTickRef.current = window.setInterval(() => {
      if (speechRunIdRef.current !== runId) return;
      const pct = Math.min(99, Math.round(((Date.now() - startedAt) / durationMs) * 100));
      setAutoPlayProgress(pct);
    }, 100);

    if (voiceEnabledDefault && isSpeechSynthesisSupported() && narration) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(narration);
        utterance.lang = 'es-ES';
        utterance.rate = speedToSpeechRate(playbackSpeed);
        const voices =
          availableVoicesRef.current.length > 0
            ? availableVoicesRef.current
            : window.speechSynthesis.getVoices();
        const bestVoice = pickPreferredFemaleSpanishVoice(voices, 'es-ES');
        if (bestVoice) {
          utterance.voice = bestVoice;
          utterance.lang = bestVoice.lang || 'es-ES';
        }
        utterance.onstart = () => {
          if (speechRunIdRef.current === runId) setIsSpeaking(true);
        };
        utterance.onend = () => {
          if (speechRunIdRef.current !== runId) return;
          setIsSpeaking(false);
          setAutoPlayProgress(100);
          speechAdvanceTimerRef.current = window.setTimeout(advance, 450);
        };
        utterance.onerror = () => {
          if (speechRunIdRef.current !== runId) return;
          setIsSpeaking(false);
          speechAdvanceTimerRef.current = window.setTimeout(advance, 1200);
        };
        window.speechSynthesis.speak(utterance);
        // Safety fallback if browser fails to emit onend
        speechAdvanceTimerRef.current = window.setTimeout(advance, durationMs + 4000);
      } catch {
        setIsSpeaking(false);
        speechAdvanceTimerRef.current = window.setTimeout(advance, durationMs);
      }
    } else {
      setIsSpeaking(false);
      speechAdvanceTimerRef.current = window.setTimeout(advance, durationMs);
    }

    return () => {
      if (speechRunIdRef.current === runId) {
        if (speechAdvanceTimerRef.current !== null) {
          window.clearTimeout(speechAdvanceTimerRef.current);
          speechAdvanceTimerRef.current = null;
        }
        if (speechProgressTickRef.current !== null) {
          window.clearInterval(speechProgressTickRef.current);
          speechProgressTickRef.current = null;
        }
        if (isSpeechSynthesisSupported()) {
          try {
            window.speechSynthesis.cancel();
          } catch {
            // ignore
          }
        }
        setIsSpeaking(false);
      }
    };
  }, [autoPlay, current, playbackSpeed, safeIndex, visibleSteps.length, voiceEnabledDefault]);

  const selectScope = useCallback(
    (nextScope: SelectedScope, scrollToPanel = false) => {
      setAutoPlay(false);
      stopSpeech();
      setSelectedScope(nextScope);
      setSearchQuery('');
      setStepIndex(0);
      setHoveredStepIdx(null);
      if (scrollToPanel) {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [stopSpeech]
  );

  const launchOverlay = useCallback(
    (tourId: TourId, fullMode = false, targetStepIndex = 0) => {
      setAutoPlay(false);
      stopSpeech();
      onLaunchTour(tourId, fullMode, targetStepIndex);
    },
    [onLaunchTour, stopSpeech]
  );

  const launchCurrentStepOnScreen = useCallback(() => {
    if (!current) {
      launchOverlay('filtros', true, 0);
      return;
    }
    if (isFullModeView) {
      const fullIdx = fullSteps.findIndex((s) => s.id === current.id);
      launchOverlay(
        'filtros',
        true,
        fullIdx >= 0 ? fullIdx : 0
      );
      return;
    }
    const sectionSteps = getGuidedTourStepsForId(current.tourId, tourOptions);
    const localIdx = sectionSteps.findIndex((s) => s.id === current.id);
    launchOverlay(current.tourId, false, localIdx >= 0 ? localIdx : 0);
  }, [current, fullSteps, isFullModeView, launchOverlay, tourOptions]);

  const filteredCatalog = useMemo(() => {
    if (!hasSearch) return roleCatalog;
    return roleCatalog.filter((item) => (matchingCountsByTour[item.id] ?? 0) > 0);
  }, [hasSearch, matchingCountsByTour, roleCatalog]);

  const isLastStep = safeIndex + 1 >= visibleSteps.length;

  return (
    <section
      aria-label="Recorridos y guías de ayuda en la interfaz"
      className="mx-auto max-w-[1160px] px-4 py-5 sm:px-6 sm:py-6"
    >
      {/* Top action bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSearch}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cfd6df] bg-white px-4 text-sm font-bold text-[#0f2342] transition-colors hover:bg-[#f4f7fb]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver a buscar</span>
        </button>

        <button
          type="button"
          onClick={onOpenAppFaq}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#0073b7]/30 bg-[#f0f9ff] px-4 text-sm font-bold text-[#0073b7] transition-colors hover:bg-[#e0f2fe]"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>FAQS de aplicacion</span>
        </button>
      </div>

      {/* Hero banner */}
      <div className="rounded-2xl border border-[#dce3ec] bg-gradient-to-br from-[#06143d] via-[#0c2156] to-[#133273] p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-[#ffd2cc]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Ayuda interactiva de la interfaz · {TOUR_ROLE_LABELS[effectiveRole]}</span>
            </div>
            <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Recorridos y guías de ayuda
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#d7e2f4] sm:text-base">
              Busca cualquier botón o explicación aquí mismo, reprodúcela con voz o pulsa{' '}
              <strong>Ver sobre la pantalla real</strong> para recorrer la app paso a paso.
            </p>
          </div>
          <button
            type="button"
            data-testid="tours-hero-start-full"
            onClick={() => launchOverlay('filtros', true, 0)}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-[#ff4d36] px-5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#e63e28]"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Ver recorrido completo ({fullTourDurationLabel})</span>
          </button>
        </div>
      </div>

      {/* Interactive tours panel (harmonious with GuidedTourModal) */}
      <div
        ref={panelRef}
        data-testid="guided-tours-panel"
        className="mt-5 overflow-hidden rounded-2xl border border-[#0f2342]/15 bg-white shadow-md scroll-mt-24"
      >
        {/* Navy header bar matching GuidedTourModal */}
        <div className="bg-[#06143d] px-4 py-3 text-white sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Compass className="h-4 w-4 shrink-0 text-[#ff7b66]" aria-hidden="true" />
              <span className="truncate text-xs font-extrabold tracking-wide text-[#ffb1a4] uppercase tabular-nums">
                {hasSearch
                  ? `Búsqueda · ${visibleSteps.length} ${visibleSteps.length === 1 ? 'resultado' : 'resultados'}`
                  : current
                  ? isFullModeView
                    ? `Completo · ${current.badge}`
                    : current.badge
                  : 'Recorridos'}
              </span>
              <span className="shrink-0 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white/90 leading-none">
                {TOUR_ROLE_LABELS[effectiveRole]}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                data-testid="tours-voice-toggle"
                onClick={toggleVoiceDefault}
                aria-pressed={voiceEnabledDefault}
                title={
                  voiceEnabledDefault
                    ? `Voz activa${preferredFemaleVoice ? ` (${preferredFemaleVoice.name})` : ''} · Pulsa para silenciar`
                    : 'Silencio · Pulsa para activar voz de mujer'
                }
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  voiceEnabledDefault
                    ? 'bg-white/20 text-white hover:bg-white/30'
                    : 'bg-white/10 text-white/75 hover:bg-white/20 hover:text-white'
                }`}
              >
                {voiceEnabledDefault ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{voiceEnabledDefault ? 'Voz' : 'Silencio'}</span>
              </button>

              <button
                type="button"
                data-testid="tours-play-btn"
                disabled={visibleSteps.length === 0}
                onClick={() => {
                  setAutoPlay((prev) => {
                    const next = !prev;
                    if (!next) stopSpeech();
                    return next;
                  });
                }}
                aria-pressed={autoPlay}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-extrabold transition-colors disabled:opacity-50 ${
                  autoPlay
                    ? 'bg-[#f59e0b] text-[#06143d] hover:bg-[#fbbf24]'
                    : 'bg-[#0b7a4b] text-white hover:bg-[#09623d]'
                }`}
              >
                {autoPlay ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pausa</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>PLAY</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Role-ordered quick switcher pills */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => selectScope('all')}
              className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold leading-none transition-colors ${
                !hasSearch && selectedScope === 'all'
                  ? 'bg-[#ff4d36] text-white'
                  : 'bg-white/10 text-white/85 hover:bg-white/20 hover:text-white'
              }`}
            >
              Completo ({fullSteps.length})
            </button>
            {roleCatalog.map((item) => {
              const active = !hasSearch && selectedScope === item.id;
              const count = stepCountsById[item.id] ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectScope(item.id)}
                  className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold leading-none transition-colors ${
                    active
                      ? item.id === 'verificador' || item.id === 'crm'
                        ? 'bg-[#0b7a4b] text-white'
                        : 'bg-[#ff4d36] text-white'
                      : 'bg-white/10 text-white/85 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {item.shortLabel} ({count})
                </button>
              );
            })}
          </div>

          {/* Status + playback speed selector */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
            <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-white/80">
              <span>
                {autoPlay
                  ? isSpeaking && voiceEnabledDefault
                    ? 'Explicando con voz...'
                    : 'Reproduciendo paso a paso...'
                  : voiceEnabledDefault
                  ? 'Voz: ON · Pulsa PLAY para escuchar la guía'
                  : 'Voz: OFF · Activa «Voz» si quieres locución'}
              </span>
              <span
                data-testid="tours-active-duration"
                className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[10.5px] font-extrabold text-[#fef08a] tabular-nums"
              >
                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Duración aprox.: {activeTourDurationLabel}</span>
              </span>
            </span>
            <div
              role="group"
              aria-label="Velocidad de reproducción"
              className="flex shrink-0 items-center gap-1"
            >
              {TOUR_SPEED_OPTIONS.map((opt) => {
                const selected = playbackSpeed === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.title}
                    aria-pressed={selected}
                    onClick={() => setPlaybackSpeed(opt.id)}
                    className={`rounded px-2 py-1 text-[10.5px] font-extrabold leading-none tabular-nums transition-colors ${
                      selected
                        ? 'bg-[#fbbf24] text-[#06143d]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {autoPlay && (
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#fbbf24] transition-all duration-75"
                style={{ width: `${autoPlayProgress}%` }}
              />
            </div>
          )}
        </div>

        {/* Search bar */}
        <div className="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="tours-search-input"
                value={searchQuery}
                onChange={(e) => {
                  setAutoPlay(false);
                  stopSpeech();
                  setSearchQuery(e.target.value);
                  setStepIndex(0);
                }}
                placeholder="Buscar en los recorridos (ej: filtros, mapa, WhatsApp, facturas, visitas...)"
                aria-label="Buscar en los recorridos y explicaciones"
                className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white pr-9 pl-9 text-sm text-[#06143d] placeholder:text-[#94a3b8] outline-none focus:border-[#0073b7] focus:ring-2 focus:ring-[#0073b7]/15"
              />
              {hasSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStepIndex(0);
                  }}
                  aria-label="Limpiar búsqueda"
                  className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#64748b] hover:bg-[#e2e8f0] hover:text-[#06143d]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <span className="shrink-0 text-xs font-bold text-[#4f6278] tabular-nums">
              {visibleSteps.length}{' '}
              {visibleSteps.length === 1 ? 'paso encontrado' : 'pasos encontrados'}
            </span>
          </div>
        </div>

        {/* Main split body: step list + detailed explanation card */}
        {visibleSteps.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="font-display text-base font-extrabold text-[#06143d]">
              No hemos encontrado pasos para «{searchQuery.trim()}»
            </p>
            <p className="mt-1 text-sm text-[#4f6278]">
              Prueba con otra palabra como «precio», «mapa», «agenda», «pago» o «favoritos».
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStepIndex(0);
              }}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f2342] px-4 text-xs font-extrabold text-white hover:bg-[#19386b]"
            >
              Mostrar todos los pasos
            </button>
          </div>
        ) : (
          <div className="flex flex-col">
            {hasSearch && (
              <div
                aria-label="Resultados de búsqueda"
                className="border-b border-[#e2e8f0] bg-[#f8fafc]/70 px-4 py-3 sm:px-5"
              >
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleSteps.map((s, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => goToIndex(idx)}
                        aria-current={active ? 'step' : undefined}
                        className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'bg-[#06143d] text-white shadow-xs'
                            : 'bg-white text-[#0f2342] ring-1 ring-[#e2e8f0] hover:bg-[#e2e8f0]/70'
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-5 min-w-[22px] shrink-0 items-center justify-center rounded px-1 text-[10px] font-extrabold tabular-nums ${
                            active
                              ? 'bg-[#ff4d36] text-white'
                              : 'bg-[#f8fafc] text-[#475569] ring-1 ring-[#cbd5e1]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-bold leading-snug">
                            {s.title}
                          </span>
                          <span
                            className={`mt-0.5 block truncate text-[10.5px] font-semibold ${
                              active ? 'text-[#ffd2cc]' : 'text-[#64748b]'
                            }`}
                          >
                            {s.badge || s.tourId}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Detailed explanation (exact visual harmony with GuidedTourModal) */}
            {current && (
              <div className="flex flex-col p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#ffd2cc] bg-[#fff3f1] px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-[#d13320] uppercase">
                      {current.badge}
                    </span>
                    <h2
                      data-testid="tours-active-step-title"
                      className="mt-2 font-display text-xl font-extrabold leading-snug text-[#06143d] sm:text-2xl"
                    >
                      {current.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    data-testid="tours-launch-step-btn"
                    onClick={launchCurrentStepOnScreen}
                    className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#e63e28]"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Ver sobre la pantalla real</span>
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                  {current.summary}
                </p>

                <div className="mt-3.5 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-3.5 py-2.5 text-sm font-semibold leading-snug text-[#1e3a8a]">
                  {current.howTo}
                </div>

                {current.bullets.length > 0 && (
                  <ul className="mt-3.5 space-y-2">
                    {current.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2 text-sm font-medium leading-snug text-[#475569]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {current.advanceHint && (
                  <p className="mt-3 text-xs font-semibold text-[#0073b7]">
                    {current.advanceHint}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Compact step mini-buttons bar matching GuidedTourModal */}
        {visibleSteps.length > 1 && (
          <div className="border-t border-[#e2e8f0] bg-[#f8fafc]/80 px-4 py-2.5 sm:px-5">
            <p
              className={`mb-1.5 min-h-[18px] truncate rounded px-1.5 py-0.5 text-[11px] font-bold leading-tight transition-colors ${
                hoveredStepIdx !== null && visibleSteps[hoveredStepIdx]
                  ? 'bg-[#eff6ff] text-[#1e3a8a]'
                  : 'text-[#64748b]'
              }`}
            >
              {hoveredStepIdx !== null && visibleSteps[hoveredStepIdx]
                ? `Paso ${hoveredStepIdx + 1}: ${visibleSteps[hoveredStepIdx].title}`
                : 'Pasa el cursor por un número para ver a dónde te lleva:'}
            </p>
            <div
              role="group"
              aria-label="Ir directamente a cualquier paso del recorrido"
              onMouseLeave={() => setHoveredStepIdx(null)}
              className="flex flex-wrap items-center gap-1"
            >
              {visibleSteps.map((s, idx) => {
                const isActive = idx === safeIndex;
                const isPast = idx < safeIndex;
                const legend = `Paso ${idx + 1}: ${s.title}`;
                return (
                  <button
                    key={s.id}
                    type="button"
                    title={legend}
                    aria-label={`Ir al ${legend}`}
                    aria-current={isActive ? 'step' : undefined}
                    onMouseEnter={() => setHoveredStepIdx(idx)}
                    onFocus={() => setHoveredStepIdx(idx)}
                    onBlur={() => setHoveredStepIdx((prev) => (prev === idx ? null : prev))}
                    onClick={() => goToIndex(idx)}
                    className={`inline-flex h-6 min-w-[24px] shrink-0 items-center justify-center rounded px-1 text-[10.5px] font-extrabold leading-none tabular-nums transition-colors ${
                      isActive
                        ? 'bg-[#ff4d36] text-white shadow-xs ring-1 ring-[#ff4d36]/40'
                        : isPast
                        ? 'bg-[#dbeafe] text-[#005a91] hover:bg-[#bfdbfe]'
                        : 'bg-white text-[#475569] ring-1 ring-[#cbd5e1]/60 hover:bg-[#e2e8f0] hover:text-[#06143d]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer navigation matching GuidedTourModal */}
        {visibleSteps.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#e2e8f0] bg-white px-4 py-2.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#64748b] tabular-nums">
                {safeIndex + 1} / {visibleSteps.length}
              </span>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const targetIdx = parseTourStepJump(jumpInput, visibleSteps.length);
                  if (targetIdx !== null) {
                    goToIndex(targetIdx);
                    setJumpInput('');
                  }
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={jumpInput}
                  onChange={(e) => setJumpInput(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
                  placeholder="#"
                  title={`Escribe un número del 1 al ${visibleSteps.length} y pulsa Enter`}
                  aria-label={`Ir al paso número (1 a ${visibleSteps.length})`}
                  className="h-7 w-11 rounded-md border border-[#cbd5e1] bg-white px-1.5 text-center text-xs font-bold text-[#06143d] tabular-nums outline-none focus:border-[#0073b7]"
                />
                <button
                  type="submit"
                  className="h-7 rounded-md bg-[#0f2342] px-2.5 text-[11px] font-extrabold text-white transition-colors hover:bg-[#005a91]"
                >
                  Ir
                </button>
              </form>
            </div>

            <div className="flex items-center gap-2">
              {safeIndex > 0 && (
                <button
                  type="button"
                  onClick={() => goToIndex(safeIndex - 1)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3.5 text-xs font-bold text-[#0f2342] hover:bg-[#f8fafc]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Anterior</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => goToIndex(safeIndex + 1)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
              >
                <span>{isLastStep ? 'Volver al inicio' : 'Siguiente'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Overview cards for quick browsing by section */}
      <div className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-[#06143d] tabular-nums">
            Todos los recorridos disponibles ({hasSearch ? filteredCatalog.length : filteredCatalog.length + 1})
          </h2>
          {hasSearch && (
            <span className="text-xs font-semibold text-[#4f6278]">
              Mostrando secciones con coincidencias
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!hasSearch && (
            <div className="flex flex-col rounded-xl border border-[#0b7a4b]/30 bg-[#ecfdf5]/60 p-5 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#06143d] px-2 font-mono text-xs font-extrabold text-white tabular-nums">
                    1
                  </span>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b7a4b] text-white">
                    <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#a7f3d0] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#065f46] tabular-nums">
                  <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{fullSteps.length} pasos · {fullTourDurationLabel} · Recomendado</span>
                </span>
              </div>
              <h3 className="mt-3 font-display text-base font-extrabold text-[#06143d]">
                1. Recorrido completo por RastreaPisos
              </h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#4f6278]">
                Un paseo guiado paso a paso por toda la interfaz adaptada a tu perfil ({TOUR_ROLE_LABELS[effectiveRole]}).
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => selectScope('all', true)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#0b7a4b]/35 bg-white px-3 text-xs font-bold text-[#065f46] transition-colors hover:bg-[#d1fae5]"
                >
                  <span>Ver aquí</span>
                </button>
                <button
                  type="button"
                  onClick={() => launchOverlay('filtros', true, 0)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#09623d]"
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Iniciar</span>
                </button>
              </div>
            </div>
          )}

          {filteredCatalog.map((item, idx) => {
            const { Icon, iconBgClass } = TOUR_ICON_META[item.id];
            const displayNumber = hasSearch ? idx + 1 : idx + 2;
            const count = hasSearch
              ? matchingCountsByTour[item.id] ?? 0
              : stepCountsById[item.id] ?? 0;
            const isSelected = !hasSearch && selectedScope === item.id;
            return (
              <div
                key={item.id}
                className={`flex flex-col rounded-xl border p-5 shadow-xs transition-shadow hover:shadow-md ${
                  isSelected
                    ? 'border-[#ff4d36] bg-[#fff8f6]'
                    : 'border-[#dce3ec] bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#0f2342] px-2 font-mono text-xs font-extrabold text-white tabular-nums">
                      {displayNumber}
                    </span>
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#dce3ec] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#4f6278] tabular-nums">
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>
                      {count} {count === 1 ? 'paso' : 'pasos'} · {durationByTourId[item.id] ?? '~0 s'}
                    </span>
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-extrabold text-[#06143d]">
                  {displayNumber}. {item.label}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#4f6278]">
                  {item.description}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => selectScope(item.id, true)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:bg-[#f4f7fb]"
                  >
                    <span>Ver aquí</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => launchOverlay(item.id, false, 0)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0f2342] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#19386b]"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Iniciar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Extra platform tours (public web sections + map draw; internal panel tour ONLY for Inmobiliaria/Admin) */}
      {(() => {
        const visibleExtraPlatform = getVisiblePlatformExtendedTours({
          isAuthenticated,
          isAdmin: isAdmin || effectiveRole === 'admin',
          isAgency,
          isFreemium: effectiveRole === 'guest' || effectiveRole === 'freemium',
        });
        const publicMicrositeTours = getVisibleAgencyMicrositeTours();
        return (
          <div className="space-y-6 pt-2">
            <div className="space-y-3" data-testid="extended-platform-tours-section">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                    Dibujar zona y secciones de la web
                  </h2>
                  <p className="text-xs text-[#4f6278]">
                    Guías paso a paso para dibujar polígonos en el mapa y usar cada sección pública de RastreaPisos.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {visibleExtraPlatform.map((t) => (
                  <div
                    key={t.id}
                    data-testid={`extended-tour-card-${t.id}`}
                    className="flex flex-col rounded-xl border border-[#dce3ec] bg-white p-4 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0f2342] text-white">
                        <Compass className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="inline-flex items-center rounded-md border border-[#dce3ec] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-bold text-[#4f6278]">
                        {t.steps.length} {t.steps.length === 1 ? 'paso' : 'pasos'}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-sm font-extrabold text-[#06143d]">
                      {t.label}
                    </h3>
                    <p className="mt-1 flex-1 text-xs leading-relaxed text-[#4f6278]">
                      {t.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenExtendedTour?.(t)}
                      className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0f2342] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#ff4d36]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Abrir recorrido</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3" data-testid="agency-microsite-tours-section">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                    Recorridos públicos del microsite de agencia (INVERSIMEDIA)
                  </h2>
                  <p className="text-xs text-[#4f6278]">
                    Guía paso a paso para cada una de las {publicMicrositeTours.length} secciones públicas de la web de la agencia (sin opciones internas).
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {publicMicrositeTours.map((t) => (
                  <div
                    key={t.id}
                    data-testid={`microsite-tour-card-${t.micrositePageSlug}`}
                    className="flex flex-col rounded-xl border border-[#e5dfd2] bg-[#fffdf8] p-4 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#111111] text-[#d4ad51]">
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-bold text-[#64748b]">
                        {t.steps.length} {t.steps.length === 1 ? 'paso' : 'pasos'}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-extrabold text-[#06143d]">
                      {t.label}
                    </h3>
                    <p className="mt-1 flex-1 text-xs leading-relaxed text-[#4f6278]">
                      {t.description}
                    </p>
                    <div className="mt-3 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenExtendedTour?.(t)}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2 text-[11px] font-bold text-[#0f2342] hover:bg-[#f4f7fb]"
                      >
                        <span>Ver pasos</span>
                      </button>
                      {onOpenMicrositeTour && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenMicrositeTour('inversimedia', t.micrositePageSlug)
                          }
                          className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-[#111111] px-2 text-[11px] font-extrabold text-[#f5d07a] hover:opacity-90"
                        >
                          <span>Ir a la web</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
