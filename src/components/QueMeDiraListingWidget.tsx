import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Eye,
  EyeOff,
  Flame,
  Info,
  Lock,
  Save,
  Sparkles,
  Star,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  AGE_RANGE_OPTIONS,
  CAPTOR_OBJECTION_OPTIONS,
  COMMERCIAL_OUTCOMES,
  CONTACT_CHANNELS,
  DIFFICULTY_META,
  NOTARIA_TERM_OPTIONS,
  SURPRISE_EVENT_CARDS,
  type BinaryChoice,
  type CommercialOutcome,
  type ContactChannel,
  type ListingBetRecord,
  type QueMeDiraPropertyCategory,
  type QueMeDiraQuestion,
  type QueMeDiraUserState,
  type QuestionBetSelection,
  type RadiografiaClues,
  type ResolutionOutcome,
  buildDefaultDraftForQuestions,
  calculateBetStakeTotal,
  computePlayerRankAndStreak,
  estimateBetRiskAndReward,
  findContradictorySelections,
  getConditionalListingHints,
  getDefaultTemplateForCategory,
  getQueMeDiraCategoryMeta,
  getRecommendedDeadlineHoursForChannel,
  inferQuestionDifficulty,
  isQuestionOpenPhrase,
  sanitizeGameOptions,
} from '../lib/queMeDira';

export interface PlaceBetPayload {
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  listingNeighborhood?: string;
  propertyCategory: QueMeDiraPropertyCategory;
  propertySubType?: string;
  operation?: string;
  selections: Record<string, QuestionBetSelection>;
  saveAsDefault: boolean;
  starQuestionId?: string;
  radiografia?: RadiografiaClues;
  channel?: ContactChannel;
  silenceDeadlineHours?: 24 | 48 | 72;
  isBlindDuel?: boolean;
  duelOpponentName?: string;
}

export interface ResolveBetExtras {
  actualNotariaTerm?: string;
  actualObjection?: string;
  actualObjectionNote?: string;
  commercialOutcome?: CommercialOutcome;
  seenNoReply?: boolean;
  surpriseEvents?: string[];
  duelWon?: boolean;
  postPartidaNote?: string;
}

interface QueMeDiraListingWidgetProps {
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  listingNeighborhood?: string;
  listingDaysAgo?: number;
  listingPrice?: number;
  listingPreviousPrice?: number;
  propertyCategory: QueMeDiraPropertyCategory;
  propertySubType?: string;
  operation?: string;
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
  defaultExpanded?: boolean;
  hideHeaderToggle?: boolean;
  onBetConfirmed?: () => void;
}

export function QueMeDiraListingWidget({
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
  defaultExpanded = false,
  hideHeaderToggle = false,
  onBetConfirmed,
}: QueMeDiraListingWidgetProps) {
  const [expanded, setExpanded] = useState(Boolean(defaultExpanded));
  useEffect(() => {
    if (defaultExpanded) setExpanded(true);
  }, [defaultExpanded]);
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const [starQuestionId, setStarQuestionId] = useState<string | undefined>(undefined);
  const [channel, setChannel] = useState<ContactChannel>('whatsapp');
  const [silenceDeadlineHours, setSilenceDeadlineHours] = useState<24 | 48 | 72>(24);
  const [clue1, setClue1] = useState('');
  const [clue2, setClue2] = useState('');
  const [clue3, setClue3] = useState('');
  const [duelOpponent, setDuelOpponent] = useState('');
  const [isBlindDuel, setIsBlindDuel] = useState(false);
  const [blindMaskHidden, setBlindMaskHidden] = useState(false);
  const [blindSecondsLeft, setBlindSecondsLeft] = useState<number>(60);
  const [blindTimerActive, setBlindTimerActive] = useState(false);

  useEffect(() => {
    if (!blindTimerActive) return;
    if (blindSecondsLeft <= 0) {
      setBlindTimerActive(false);
      return;
    }
    const id = window.setTimeout(() => setBlindSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [blindTimerActive, blindSecondsLeft]);

  const gameOptions = useMemo(
    () => sanitizeGameOptions(userState.gameOptions),
    [userState.gameOptions]
  );

  const categoryMeta = useMemo(
    () => getQueMeDiraCategoryMeta(propertyCategory),
    [propertyCategory]
  );

  const rankStreak = useMemo(
    () => computePlayerRankAndStreak(userState),
    [userState]
  );

  const conditionalHints = useMemo(
    () =>
      gameOptions.enableConditionalBlocks
        ? getConditionalListingHints({
            daysAgo: listingDaysAgo,
            price: listingPrice,
            previousPrice: listingPreviousPrice,
            propertyCategory,
          })
        : [],
    [
      gameOptions.enableConditionalBlocks,
      listingDaysAgo,
      listingPrice,
      listingPreviousPrice,
      propertyCategory,
    ]
  );

  const [draft, setDraft] = useState<Record<string, QuestionBetSelection>>(() =>
    buildDefaultDraftForQuestions(
      questions,
      getDefaultTemplateForCategory(userState, propertyCategory)
    )
  );
  const [resolveBinary, setResolveBinary] = useState<Record<string, ResolutionOutcome>>({});
  const [resolveAge, setResolveAge] = useState<string>('18_indiferente');
  const [resolveNotaria, setResolveNotaria] = useState<string>('1-2m');
  const [resolveObjection, setResolveObjection] = useState<string>('no_agencias');
  const [resolveObjectionNote, setResolveObjectionNote] = useState<string>('');
  const [resolveCommercialOutcome, setResolveCommercialOutcome] = useState<CommercialOutcome>('conversacion_abierta');
  const [resolveSeenNoReply, setResolveSeenNoReply] = useState<boolean>(false);
  const [resolveEvents, setResolveEvents] = useState<string[]>([]);
  const [resolveDuelWon, setResolveDuelWon] = useState<boolean>(false);
  const [resolvePostNote, setResolvePostNote] = useState<string>('');
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);

  useEffect(() => {
    setDraft(
      buildDefaultDraftForQuestions(
        questions,
        getDefaultTemplateForCategory(userState, propertyCategory)
      )
    );
    setStarQuestionId(undefined);
    // Keep draft synced if category/questions change for the same listing card
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyCategory, listingId]);

  const groupedQuestions = useMemo(() => {
    const groups: Array<{ category: string; items: QueMeDiraQuestion[] }> = [];
    const byCat = new Map<string, QueMeDiraQuestion[]>();
    for (const q of questions) {
      const arr = byCat.get(q.category) ?? [];
      arr.push(q);
      byCat.set(q.category, arr);
    }
    for (const [category, items] of byCat.entries()) {
      groups.push({ category, items });
    }
    return groups;
  }, [questions]);

  const conflicts = useMemo(
    () => findContradictorySelections(draft, questions),
    [draft, questions]
  );

  const baseDraftTotalRas = useMemo(
    () => calculateBetStakeTotal(draft, questions),
    [draft, questions]
  );

  const penaltyRas =
    gameOptions.contradictoryRule === 'penalty' ? conflicts.length : 0;
  const draftTotalRas = baseDraftTotalRas + penaltyRas;
  const blockedByContradiction =
    gameOptions.contradictoryRule === 'block' && conflicts.length > 0;
  const riskReward = useMemo(
    () =>
      estimateBetRiskAndReward({
        selections: draft,
        questions,
        gameOptions,
        starQuestionId,
        streakMultiplier: rankStreak.streakBonusReady ? 1.5 : 1,
      }),
    [draft, questions, gameOptions, starQuestionId, rankStreak.streakBonusReady]
  );

  const typeBadgeLabel =
    propertySubType &&
    propertySubType.toLowerCase() !== categoryMeta.shortLabel.toLowerCase()
      ? `${categoryMeta.shortLabel} · ${propertySubType}`
      : categoryMeta.shortLabel;

  // If user has never been asked, show crisp motivational invitation
  if (userState.enabled === null) {
    return (
      <div className="mt-2.5 rounded-xl border border-amber-300 bg-[#fffbeb] px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Trophy className="h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
            <p className="text-[11.5px] font-bold leading-snug text-[#78350f]">
              Juego <strong>¿QUÉ ME DIRÁ?</strong> ({typeBadgeLabel}): ¿Quieres apostar
              con tus <strong>RAS</strong> ({availableRas} disp.) a lo que te dirá el propietario?
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              data-testid={`qmd-activate-yes-${listingId}`}
              onClick={() => onSetEnabled(true)}
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#d97706] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#b45309]"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>SÍ, apostar</span>
            </button>
            <button
              type="button"
              onClick={() => onSetEnabled(false)}
              className="inline-flex h-7 items-center rounded-lg border border-amber-300 bg-white px-2 text-[11px] font-bold text-[#78350f] hover:bg-amber-100"
            >
              Ahora no
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Disabled state: compact opt-in link
  if (userState.enabled === false) {
    return (
      <div className="mt-2 flex items-center justify-between rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1.5 text-[11px]">
        <span className="font-semibold text-[#64748b]">
          Juego ¿QUÉ ME DIRÁ? desactivado
        </span>
        <button
          type="button"
          onClick={() => onSetEnabled(true)}
          className="font-extrabold text-[#b45309] hover:underline"
        >
          Activar juego
        </button>
      </div>
    );
  }

  // Already bet & locked state
  if (existingBet) {
    const isResolved = Boolean(existingBet.resolvedAt);
    const activeEntries = Object.entries(existingBet.selections).filter(
      ([, s]) => s.enabled
    );
    const betOpts = sanitizeGameOptions(existingBet.optionsSnapshot ?? gameOptions);

    return (
      <div className="mt-2.5 rounded-xl border border-amber-300 bg-[#fffbeb] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#78350f]">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              ¿QUÉ ME DIRÁ? · {typeBadgeLabel}: {existingBet.totalStaked} RAS bloqueados
            </span>
            {existingBet.starQuestionId && (
              <span className="inline-flex items-center gap-0.5 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] text-[#78350f]">
                <Star className="h-2.5 w-2.5 fill-amber-600 text-amber-700" aria-hidden="true" />
                All-In
              </span>
            )}
            {existingBet.duelOpponentName && (
              <span className="inline-flex items-center gap-0.5 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] text-indigo-900">
                <Swords className="h-2.5 w-2.5" aria-hidden="true" />
                Duelo vs {existingBet.duelOpponentName}
              </span>
            )}
            {isResolved && (
              <span
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                  (existingBet.netDelta ?? 0) >= 0
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-rose-100 text-rose-900'
                }`}
              >
                {(existingBet.netDelta ?? 0) >= 0 ? (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <XCircle className="h-3 w-3" aria-hidden="true" />
                )}
                <span>
                  {existingBet.hitsCount}/{existingBet.totalBetsCount}
                  {existingBet.nulasCount ? ` (${existingBet.nulasCount} nula)` : ''} ·{' '}
                  {(existingBet.netDelta ?? 0) >= 0 ? '+' : ''}
                  {existingBet.netDelta} RAS
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isResolved && (
              <button
                type="button"
                onClick={() => {
                  const init: Record<string, ResolutionOutcome> = {};
                  for (const [k, v] of Object.entries(existingBet.selections)) {
                    if (v.prediction) init[k] = v.prediction;
                  }
                  setResolveBinary(init);
                  setResolveEvents([]);
                  setResolveDuelWon(false);
                  setResolvePostNote('');
                  setShowQuestionnaire((prev) => !prev);
                }}
                className="h-7 rounded-lg bg-[#0b7a4b] px-2.5 text-[11px] font-bold text-white hover:bg-[#09643d]"
              >
                {showQuestionnaire ? 'Ocultar' : 'Rellenar cuestionario'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenFullGame}
              className="text-[11px] font-bold text-[#0073b7] hover:underline"
            >
              Ver panel
            </button>
          </div>
        </div>

        {showQuestionnaire && !isResolved && (
          <div className="mt-2.5 space-y-2 border-t border-amber-200 pt-2.5">
            <p className="text-[10.5px] font-semibold text-[#78350f]">
              Plazo de silencio: <strong>{betOpts.silenceDeadlineHours} h</strong> · Si cambió de opinión, cuenta la respuesta final · Si no hay dato, marca <strong>Nula (0)</strong>.
            </p>
            {activeEntries.map(([qId, sel]) => {
              const q = questions.find((item) => item.id === qId);
              if (!q) return null;
              if (q.kind === 'age_range') {
                const isNula = resolveBinary[qId] === 'nula';
                return (
                  <div
                    key={qId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="font-semibold text-[#0f2342]">{q.text}</span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={resolveAge}
                        disabled={isNula}
                        onChange={(e) => setResolveAge(e.target.value)}
                        className="h-7 rounded border border-[#cbd5e1] px-2 text-[11px] font-bold disabled:opacity-45"
                      >
                        {AGE_RANGE_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setResolveBinary((p) => ({
                            ...p,
                            [qId]: isNula ? 'si' : 'nula',
                          }))
                        }
                        className={`h-7 rounded px-2 text-[10px] font-extrabold ${
                          isNula
                            ? 'bg-slate-600 text-white'
                            : 'border border-[#dce3ec] text-[#475569]'
                        }`}
                      >
                        Nula
                      </button>
                    </div>
                  </div>
                );
              }
              if (q.kind === 'notaria_term') {
                const isNula = resolveBinary[qId] === 'nula';
                return (
                  <div
                    key={qId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="font-semibold text-[#0f2342]">{q.text}</span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={resolveNotaria}
                        disabled={isNula}
                        onChange={(e) => setResolveNotaria(e.target.value)}
                        className="h-7 rounded border border-[#cbd5e1] px-2 text-[11px] font-bold disabled:opacity-45"
                      >
                        {NOTARIA_TERM_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setResolveBinary((p) => ({
                            ...p,
                            [qId]: isNula ? 'si' : 'nula',
                          }))
                        }
                        className={`h-7 rounded px-2 text-[10px] font-extrabold ${
                          isNula
                            ? 'bg-slate-600 text-white'
                            : 'border border-[#dce3ec] text-[#475569]'
                        }`}
                      >
                        Nula
                      </button>
                    </div>
                  </div>
                );
              }
              if (q.kind === 'captador_objection') {
                const isNula = resolveBinary[qId] === 'nula';
                return (
                  <div
                    key={qId}
                    className="flex flex-col gap-1.5 rounded-lg bg-white px-2.5 py-2 text-[11px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#0f2342]">{q.text}</span>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={resolveObjection}
                          disabled={isNula}
                          onChange={(e) => setResolveObjection(e.target.value)}
                          className="h-7 max-w-[230px] rounded border border-[#cbd5e1] px-2 text-[11px] font-bold disabled:opacity-45"
                        >
                          {CAPTOR_OBJECTION_OPTIONS.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setResolveBinary((p) => ({
                              ...p,
                              [qId]: isNula ? 'si' : 'nula',
                            }))
                          }
                          className={`h-7 rounded px-2 text-[10px] font-extrabold ${
                            isNula
                              ? 'bg-slate-600 text-white'
                              : 'border border-[#dce3ec] text-[#475569]'
                          }`}
                        >
                          Nula
                        </button>
                      </div>
                    </div>
                    {!isNula && resolveObjection === 'otra' && (
                      <input
                        type="text"
                        value={resolveObjectionNote}
                        onChange={(e) => setResolveObjectionNote(e.target.value)}
                        placeholder="Anota la objeción real en el cuaderno..."
                        className="h-7 w-full rounded border border-[#cbd5e1] bg-[#f8fafc] px-2 text-[11px] text-[#0f2342]"
                      />
                    )}
                  </div>
                );
              }
              const val = resolveBinary[qId] ?? 'si';
              return (
                <div
                  key={qId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
                >
                  <span className="min-w-0 flex-1 font-semibold text-[#0f2342]">
                    {sel.isStar && <span className="mr-1 text-amber-600">★</span>}
                    {q.text}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setResolveBinary((p) => ({ ...p, [qId]: 'si' }))}
                      className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                        val === 'si' ? 'bg-[#0b7a4b] text-white' : 'border border-[#dce3ec]'
                      }`}
                    >
                      SÍ
                    </button>
                    <button
                      type="button"
                      onClick={() => setResolveBinary((p) => ({ ...p, [qId]: 'no' }))}
                      className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                        val === 'no' ? 'bg-[#dc2626] text-white' : 'border border-[#dce3ec]'
                      }`}
                    >
                      NO
                    </button>
                    <button
                      type="button"
                      onClick={() => setResolveBinary((p) => ({ ...p, [qId]: 'nula' }))}
                      className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                        val === 'nula'
                          ? 'bg-slate-600 text-white'
                          : 'border border-[#dce3ec] text-[#475569]'
                      }`}
                    >
                      Nula
                    </button>
                  </div>
                </div>
              );
            })}

            {betOpts.enableSurpriseEvents && (
              <div className="rounded-lg border border-amber-200 bg-white p-2.5">
                <p className="mb-1.5 text-[10.5px] font-extrabold text-[#78350f] uppercase">
                  Eventos sorpresa ocurridos (opcional)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SURPRISE_EVENT_CARDS.map((card) => {
                    const checked = resolveEvents.includes(card.id);
                    return (
                      <label
                        key={card.id}
                        title={card.description}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[10.5px] font-bold ${
                          checked
                            ? 'border-amber-500 bg-amber-100 text-[#78350f]'
                            : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setResolveEvents((prev) =>
                              prev.includes(card.id)
                                ? prev.filter((id) => id !== card.id)
                                : [...prev, card.id]
                            )
                          }
                          className="h-3 w-3 rounded text-[#d97706]"
                        />
                        <span>{card.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {betOpts.enableDuelMode && existingBet.duelOpponentName && (
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-[11px] font-bold text-indigo-900">
                <input
                  type="checkbox"
                  checked={resolveDuelWon}
                  onChange={(e) => setResolveDuelWon(e.target.checked)}
                  className="h-3.5 w-3.5 rounded text-indigo-600"
                />
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Gané el duelo contra {existingBet.duelOpponentName} (+2 RAS de bonus)
                </span>
              </label>
            )}

            <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-2">
              <p className="mb-1.5 text-[10.5px] font-extrabold text-sky-900">
                Resultado comercial del contacto (embudo / ROI)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {COMMERCIAL_OUTCOMES.map((o) => {
                  const active = resolveCommercialOutcome === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setResolveCommercialOutcome(o.id)}
                      className={`rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                        active
                          ? 'border-[#0f2342] bg-[#0f2342] text-white'
                          : 'border-[#cbd5e1] bg-white text-[#334155] hover:bg-slate-50'
                      }`}
                    >
                      {o.shortLabel}
                    </button>
                  );
                })}
                <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-[10.5px] font-bold text-[#475569]">
                  <input
                    type="checkbox"
                    checked={resolveSeenNoReply}
                    onChange={(e) => setResolveSeenNoReply(e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-sky-700"
                  />
                  <span>Visto sin respuesta</span>
                </label>
              </div>
            </div>

            {betOpts.enablePostPartidaNote && (
              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[#475569]">
                  Post-Partida · ¿Qué me despistó? (opcional)
                </label>
                <input
                  type="text"
                  value={resolvePostNote}
                  onChange={(e) => setResolvePostNote(e.target.value)}
                  placeholder="Ej: Parecía particular pero era agencia encubierta..."
                  className="h-8 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] text-[#0f2342]"
                />
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  onResolveBet(listingId, resolveBinary, resolveAge, {
                    actualNotariaTerm: resolveNotaria,
                    actualObjection: resolveObjection,
                    actualObjectionNote:
                      resolveObjection === 'otra' ? resolveObjectionNote.trim() || undefined : undefined,
                    commercialOutcome: resolveCommercialOutcome,
                    seenNoReply: resolveSeenNoReply,
                    surpriseEvents: resolveEvents,
                    duelWon: existingBet.duelOpponentName ? resolveDuelWon : undefined,
                    postPartidaNote: resolvePostNote.trim() || undefined,
                  });
                  setShowQuestionnaire(false);
                }}
                className="h-8 rounded-lg bg-[#0b7a4b] px-3 text-[11px] font-bold text-white hover:bg-[#09643d]"
              >
                Comprobar si gané
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active & ready to bet
  return (
    <div
      className={
        hideHeaderToggle
          ? 'rounded-xl border border-amber-200 bg-white'
          : 'mt-2.5 rounded-xl border border-amber-300 bg-[#fffbeb]'
      }
    >
      {!hideHeaderToggle && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="flex flex-wrap items-center gap-1.5 text-left text-[11.5px] font-extrabold text-[#92400e]"
          >
            <Coins className="h-3.5 w-3.5 text-[#d97706]" aria-hidden="true" />
            <span>¿QUÉ ME DIRÁ? · {typeBadgeLabel}</span>
            <span className="rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums">
              {questions.length} preg. · {availableRas} RAS disp.
            </span>
            {gameOptions.enableStreakAndRanks && rankStreak.streakBonusReady && (
              <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                <Flame className="h-3 w-3" aria-hidden="true" />
                Racha x1.5
              </span>
            )}
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex items-center gap-2 text-[10.5px]">
            <button
              type="button"
              onClick={onOpenFullGame}
              className="font-bold text-[#0073b7] hover:underline"
            >
              Opciones / Plantilla
            </button>
            <button
              type="button"
              onClick={() => onSetEnabled(false)}
              className="font-semibold text-[#78350f] hover:underline"
            >
              Desactivar
            </button>
          </div>
        </div>
      )}

      {(expanded || hideHeaderToggle) && (
        <div
          className={`space-y-2.5 bg-white px-3 py-2.5 ${
            hideHeaderToggle ? 'rounded-xl' : 'border-t border-amber-200'
          }`}
        >
          {/* Conditional signals */}
          {conditionalHints.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {conditionalHints.map((h) => (
                <div
                  key={h.label}
                  className={`rounded-lg border px-2 py-1 text-[10.5px] ${
                    h.tone === 'emerald'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : h.tone === 'amber'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : 'border-sky-200 bg-sky-50 text-sky-900'
                  }`}
                >
                  <strong>{h.label}:</strong> {h.hint}
                </div>
              ))}
            </div>
          )}

          {/* Radiografía previa & Canal & Duelo */}
          {(gameOptions.enableRadiografiaMode || gameOptions.enableDuelMode) && (
            <div className="space-y-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-2.5 text-[11px]">
              {gameOptions.enableRadiografiaMode && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-[#0f2342] uppercase text-[10.5px]">
                      Radiografía previa (3 pistas antes de contactar)
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        value={channel}
                        onChange={(e) => {
                          const nextCh = e.target.value as ContactChannel;
                          setChannel(nextCh);
                          setSilenceDeadlineHours(getRecommendedDeadlineHoursForChannel(nextCh));
                        }}
                        aria-label="Canal de contacto"
                        className="h-7 rounded border border-[#cbd5e1] bg-white px-2 text-[10.5px] font-bold text-[#0f2342]"
                      >
                        {CONTACT_CHANNELS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label} ({c.defaultHours}h)
                          </option>
                        ))}
                      </select>
                      <select
                        value={silenceDeadlineHours}
                        onChange={(e) => setSilenceDeadlineHours(Number(e.target.value) as 24 | 48 | 72)}
                        aria-label="Plazo límite de silencio"
                        className="h-7 rounded border border-[#cbd5e1] bg-white px-1.5 text-[10.5px] font-bold text-[#475569]"
                      >
                        <option value={24}>24h</option>
                        <option value={48}>48h</option>
                        <option value={72}>72h</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-3">
                    <input
                      type="text"
                      value={clue1}
                      onChange={(e) => setClue1(e.target.value)}
                      placeholder="1. Redacción (ej: texto corto)"
                      className="h-7 rounded border border-[#cbd5e1] bg-white px-2 text-[10.5px]"
                    />
                    <input
                      type="text"
                      value={clue2}
                      onChange={(e) => setClue2(e.target.value)}
                      placeholder="2. Fotos (ej: marca agua / móvil)"
                      className="h-7 rounded border border-[#cbd5e1] bg-white px-2 text-[10.5px]"
                    />
                    <input
                      type="text"
                      value={clue3}
                      onChange={(e) => setClue3(e.target.value)}
                      placeholder="3. Precio / anunciante"
                      className="h-7 rounded border border-[#cbd5e1] bg-white px-2 text-[10.5px]"
                    />
                  </div>
                </>
              )}
              {gameOptions.enableDuelMode && (
                <div className="flex flex-wrap items-center gap-2">
                  <Swords className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                  <span className="text-[10.5px] font-bold text-indigo-900">
                    Modo duelo:
                  </span>
                  <input
                    type="text"
                    value={duelOpponent}
                    onChange={(e) => setDuelOpponent(e.target.value)}
                    placeholder="Nombre del rival / compañero"
                    className="h-7 min-w-[150px] flex-1 rounded border border-indigo-200 bg-white px-2 text-[10.5px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsBlindDuel(true);
                      setBlindSecondsLeft(60);
                      setBlindTimerActive((prev) => !prev);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded border border-indigo-300 bg-indigo-50 px-2 text-[10.5px] font-bold text-indigo-900 hover:bg-indigo-100"
                  >
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {blindTimerActive ? `${blindSecondsLeft}s` : 'Duelo ciego 60s'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlindMaskHidden((p) => !p)}
                    className="inline-flex h-7 items-center gap-1 rounded border border-slate-300 bg-white px-2 text-[10.5px] font-bold text-slate-700 hover:bg-slate-50"
                  >
                    {blindMaskHidden ? (
                      <>
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        <span>Revelar</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                        <span>Ocultar</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Live Risk / Reward preview before locking */}
          {riskReward.activeCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-[10.5px] font-bold text-[#0f2342]">
              <span>
                {riskReward.activeCount} apuestas activas · Arriesgas{' '}
                <strong className="tabular-nums">{draftTotalRas} RAS</strong>
              </span>
              <span className="flex items-center gap-2 tabular-nums">
                <span className="text-emerald-800">
                  Máx. ganancia: +{riskReward.maxPossibleWin} RAS
                </span>
                <span className="text-rose-700">
                  Riesgo máx.: -{riskReward.maxPossibleLoss + penaltyRas} RAS
                </span>
              </span>
            </div>
          )}

          {/* Questions list */}
          <div
            className={`max-h-80 space-y-2.5 overflow-y-auto pr-1 transition ${
              blindMaskHidden ? 'select-none blur-sm' : ''
            }`}
          >
            {groupedQuestions.map((group) => (
              <div key={group.category} className="space-y-1">
                <p className="sticky top-0 z-[1] rounded bg-[#f1f5f9] px-2 py-1 text-[10.5px] font-extrabold tracking-wide text-[#0f2342] uppercase">
                  {group.category}
                </p>
                {group.items.map((q) => {
                  const sel = draft[q.id] ?? {
                    enabled: false,
                    stake: q.defaultStake || 1,
                    prediction: 'si' as BinaryChoice,
                    ageRanges: [],
                    notariaTerms: ['1-2m'],
                  };
                  const diff = inferQuestionDifficulty(q);
                  const diffMeta = DIFFICULTY_META[diff];
                  const isOpen = isQuestionOpenPhrase(q);
                  const isStar = starQuestionId === q.id && sel.enabled;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-lg border p-2 text-[11px] ${
                        isStar
                          ? 'border-amber-400 bg-amber-50/70'
                          : 'border-[#eef2f6] bg-[#f8fafc]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-1.5">
                          <input
                            type="checkbox"
                            checked={sel.enabled}
                            onChange={(e) => {
                              const nextEnabled = e.target.checked;
                              if (!nextEnabled && starQuestionId === q.id) {
                                setStarQuestionId(undefined);
                              }
                              setDraft((prev) => ({
                                ...prev,
                                [q.id]: { ...sel, enabled: nextEnabled },
                              }));
                            }}
                            className="mt-0.5 h-3.5 w-3.5 rounded text-[#ff4d36]"
                          />
                          <span className="leading-snug font-semibold text-[#0f2342]">
                            {q.text}
                            {gameOptions.useDifficultyOdds && (
                              <span
                                className={`ml-1.5 inline-block rounded border px-1 py-0.2 text-[9.5px] font-extrabold ${diffMeta.colorClass}`}
                              >
                                {diffMeta.label} {diffMeta.badge}
                              </span>
                            )}
                            {gameOptions.enablePhraseSimilarityHint && isOpen && (
                              <span
                                title="Cuenta cualquier frase con sentido equivalente (ej: «¿De qué empresa llamas?» o «¿Eres inmobiliaria?»)."
                                className="ml-1 inline-flex items-center gap-0.5 text-[9.5px] font-bold text-[#0073b7]"
                              >
                                <Info className="h-3 w-3" aria-hidden="true" />
                                sentido equivalente
                              </span>
                            )}
                          </span>
                        </label>
                        {gameOptions.allowAllInStar && (
                          <button
                            type="button"
                            title="All-In / Farol: acierto x2, fallo -2x (máx. 1 por anuncio)"
                            onClick={() => {
                              if (isStar) {
                                setStarQuestionId(undefined);
                              } else {
                                setStarQuestionId(q.id);
                                if (!sel.enabled) {
                                  setDraft((prev) => ({
                                    ...prev,
                                    [q.id]: { ...sel, enabled: true },
                                  }));
                                }
                              }
                            }}
                            className={`inline-flex h-6 items-center gap-0.5 rounded px-1.5 text-[10px] font-extrabold ${
                              isStar
                                ? 'bg-amber-500 text-white'
                                : 'border border-amber-300 bg-white text-amber-800 hover:bg-amber-50'
                            }`}
                          >
                            <Star
                              className={`h-3 w-3 ${isStar ? 'fill-white' : ''}`}
                              aria-hidden="true"
                            />
                            <span>x2</span>
                          </button>
                        )}
                        {q.kind === 'binary_prediction' && (
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [q.id]: { ...sel, enabled: true, prediction: 'si' },
                                }))
                              }
                              className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                                sel.enabled && sel.prediction !== 'no'
                                  ? 'bg-[#0b7a4b] text-white'
                                  : 'border border-[#dce3ec] bg-white text-[#4f6278]'
                              }`}
                            >
                              SÍ
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [q.id]: { ...sel, enabled: true, prediction: 'no' },
                                }))
                              }
                              className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                                sel.enabled && sel.prediction === 'no'
                                  ? 'bg-[#dc2626] text-white'
                                  : 'border border-[#dce3ec] bg-white text-[#4f6278]'
                              }`}
                            >
                              NO
                            </button>
                          </div>
                        )}
                        <label className="flex items-center gap-1 text-[10px] font-bold text-[#92400e]">
                          <span>RAS</span>
                          <input
                            type="number"
                            min={1}
                            max={200}
                            value={sel.stake}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                [q.id]: {
                                  ...sel,
                                  stake: Math.max(1, Math.floor(Number(e.target.value) || 1)),
                                },
                              }))
                            }
                            className="h-6 w-12 rounded border border-amber-300 bg-[#fffbeb] px-1 text-center text-[11px] font-extrabold text-[#92400e] tabular-nums"
                          />
                        </label>
                      </div>
                      {q.kind === 'age_range' && sel.enabled && (
                        <div className="mt-1.5 grid grid-cols-1 gap-1 pl-5 sm:grid-cols-2">
                          {AGE_RANGE_OPTIONS.map((ageOpt) => {
                            const checked = (sel.ageRanges ?? []).includes(ageOpt.id);
                            return (
                              <label
                                key={ageOpt.id}
                                className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#334155]"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    const nextSet = new Set(sel.ageRanges ?? []);
                                    if (nextSet.has(ageOpt.id)) nextSet.delete(ageOpt.id);
                                    else nextSet.add(ageOpt.id);
                                    setDraft((prev) => ({
                                      ...prev,
                                      [q.id]: { ...sel, ageRanges: Array.from(nextSet) },
                                    }));
                                  }}
                                  className="h-3 w-3 rounded text-[#0b7a4b]"
                                />
                                <span>{ageOpt.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                      {q.kind === 'notaria_term' && sel.enabled && (
                        <div className="mt-1.5 flex flex-wrap gap-2 pl-5">
                          {NOTARIA_TERM_OPTIONS.map((termOpt) => {
                            const checked = (sel.notariaTerms ?? []).includes(termOpt.id);
                            return (
                              <label
                                key={termOpt.id}
                                className="flex items-center gap-1 text-[10.5px] font-semibold text-[#334155]"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    const nextSet = new Set(sel.notariaTerms ?? []);
                                    if (nextSet.has(termOpt.id)) nextSet.delete(termOpt.id);
                                    else nextSet.add(termOpt.id);
                                    setDraft((prev) => ({
                                      ...prev,
                                      [q.id]: { ...sel, notariaTerms: Array.from(nextSet) },
                                    }));
                                  }}
                                  className="h-3 w-3 rounded text-[#0b7a4b]"
                                />
                                <span>{termOpt.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                      {q.kind === 'captador_objection' && sel.enabled && (
                        <div className="mt-1.5 flex flex-wrap gap-2 pl-5">
                          {CAPTOR_OBJECTION_OPTIONS.map((objOpt) => {
                            const checked = (sel.objections ?? []).includes(objOpt.id);
                            return (
                              <label
                                key={objOpt.id}
                                className="flex items-center gap-1 text-[10.5px] font-semibold text-[#334155]"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    const nextSet = new Set(sel.objections ?? []);
                                    if (nextSet.has(objOpt.id)) nextSet.delete(objOpt.id);
                                    else nextSet.add(objOpt.id);
                                    setDraft((prev) => ({
                                      ...prev,
                                      [q.id]: { ...sel, objections: Array.from(nextSet) },
                                    }));
                                  }}
                                  className="h-3 w-3 rounded text-[#0b7a4b]"
                                />
                                <span>{objOpt.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {conflicts.length > 0 && gameOptions.contradictoryRule !== 'allow' && (
            <div
              className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] font-bold ${
                blockedByContradiction
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {blockedByContradiction
                  ? `Apuesta contradictoria (${conflicts.map((c) => c.label).join(', ')}). Desactiva una de las dos opciones opuestas.`
                  : `Cobertura doble detectada (${conflicts.map((c) => c.label).join(', ')}): +${penaltyRas} RAS de coste extra.`}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2f6] pt-2">
            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
              <input
                type="checkbox"
                checked={saveAsDefault}
                onChange={(e) => setSaveAsDefault(e.target.checked)}
                className="h-3.5 w-3.5 rounded text-[#0b7a4b]"
              />
              <Save className="h-3 w-3" aria-hidden="true" />
              <span>Guardar para futuros «{categoryMeta.shortLabel}»</span>
            </label>
            <button
              type="button"
              disabled={
                baseDraftTotalRas <= 0 ||
                draftTotalRas > availableRas ||
                blockedByContradiction
              }
              onClick={() => {
                const clues = [clue1, clue2, clue3].map((s) => s.trim()).filter(Boolean);
                onPlaceBet({
                  listingId,
                  listingRef,
                  listingTitle,
                  listingCity,
                  listingNeighborhood,
                  propertyCategory,
                  propertySubType,
                  operation,
                  selections: draft,
                  saveAsDefault,
                  starQuestionId,
                  channel: gameOptions.enableRadiografiaMode ? channel : undefined,
                  silenceDeadlineHours,
                  isBlindDuel: isBlindDuel || undefined,
                  radiografia:
                    gameOptions.enableRadiografiaMode && clues.length > 0
                      ? { clues }
                      : undefined,
                  duelOpponentName:
                    gameOptions.enableDuelMode && duelOpponent.trim()
                      ? duelOpponent.trim()
                      : undefined,
                });
                setExpanded(false);
                onBetConfirmed?.();
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#d97706] px-3 text-[11px] font-extrabold text-white hover:bg-[#b45309] disabled:opacity-45"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Confirmar apuesta ({draftTotalRas} RAS)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
