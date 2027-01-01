import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Coins,
  Download,
  Flame,
  History,
  Info,
  Laugh,
  Lock,
  Plus,
  Printer,
  Save,
  ShieldAlert,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AGE_RANGE_OPTIONS,
  CAPTOR_OBJECTION_OPTIONS,
  COMMERCIAL_OUTCOMES,
  DIFFICULTY_META,
  NOTARIA_TERM_OPTIONS,
  QUE_ME_DIRA_CATEGORIES,
  QUE_ME_DIRA_RANKS,
  SURPRISE_EVENT_CARDS,
  type BinaryChoice,
  type CommercialOutcome,
  type ListingBetRecord,
  type QueMeDiraDifficulty,
  type QueMeDiraGameOptions,
  type QueMeDiraPropertyCategory,
  type QueMeDiraQuestion,
  type QueMeDiraQuestionKind,
  type QueMeDiraUserState,
  type QuestionBetSelection,
  type RasPoolSummary,
  type ResolutionOutcome,
  buildDefaultDraftForQuestions,
  calculateBetStakeTotal,
  computeGameAnalytics,
  computePlayerRankAndStreak,
  computeWeeklyChallenge,
  createMasterQuestion,
  getDefaultTemplateForCategory,
  getQueMeDiraCategoryMeta,
  getQuestionsForPropertyCategory,
  inferQuestionDifficulty,
  isQuestionOpenPhrase,
  sanitizeGameOptions,
} from '../lib/queMeDira';
import { downloadQueMeDiraXlsx, printQueMeDiraSheet } from '../lib/queMeDiraExport';
import { pickJokeByMood } from '../lib/queMeDiraDuel';
import { QueMeDiraDuelTab } from './QueMeDiraDuelTab';
import { QueMeDiraOptionsPanel } from './QueMeDiraOptionsPanel';
import { QueMeDiraHistoryTab } from './QueMeDiraHistoryTab';
import { SectionHelpButton } from './SectionHelpButton';
import type { ResolveBetExtras } from './QueMeDiraListingWidget';

interface QueMeDiraViewProps {
  questions: QueMeDiraQuestion[];
  userState: QueMeDiraUserState;
  rasSummary: RasPoolSummary;
  isAdmin: boolean;
  adminEmail: string;
  userDisplayName?: string;
  defaultCategory?: QueMeDiraPropertyCategory;
  onSetEnabled: (enabled: boolean) => void;
  onSaveDefaultTemplate: (
    template: Record<string, QuestionBetSelection>,
    propertyCategory: QueMeDiraPropertyCategory
  ) => void;
  onSaveNamedTemplate: (
    name: string,
    template: Record<string, QuestionBetSelection>,
    propertyCategory: QueMeDiraPropertyCategory
  ) => void;
  onDeleteNamedTemplate: (id: string) => void;
  onResolveBet: (
    listingId: string,
    actualBinaryAnswers: Record<string, ResolutionOutcome>,
    actualAgeRange?: string,
    extras?: ResolveBetExtras
  ) => void;
  onUpdateGameOptions: (options: QueMeDiraGameOptions) => void;
  onAddMasterQuestion: (question: QueMeDiraQuestion) => void;
  onDeleteCustomMasterQuestion: (id: string) => void;
  onBackToSearch: () => void;
  onOpenHelp?: () => void;
}

export function QueMeDiraView({
  questions,
  userState,
  rasSummary,
  isAdmin,
  adminEmail,
  userDisplayName = '',
  defaultCategory,
  onSetEnabled,
  onSaveDefaultTemplate,
  onSaveNamedTemplate,
  onDeleteNamedTemplate,
  onResolveBet,
  onUpdateGameOptions,
  onAddMasterQuestion,
  onDeleteCustomMasterQuestion,
  onBackToSearch,
  onOpenHelp,
}: QueMeDiraViewProps) {
  const [activeTab, setActiveTab] = useState<
    'plantilla' | 'apuestas' | 'historico' | 'duelo' | 'opciones' | 'estadisticas' | 'admin'
  >('plantilla');
  const [statsJokeIdx, setStatsJokeIdx] = useState(0);
  const [selectedPropertyCategory, setSelectedPropertyCategory] =
    useState<QueMeDiraPropertyCategory>(defaultCategory ?? 'vivienda');
  const [selectedSubType, setSelectedSubType] = useState<string>('');
  const [isExportingXlsx, setIsExportingXlsx] = useState(false);

  useEffect(() => {
    if (defaultCategory) {
      setSelectedPropertyCategory(defaultCategory);
      setSelectedSubType('');
    }
  }, [defaultCategory]);

  const gameOptions = useMemo(
    () => sanitizeGameOptions(userState.gameOptions),
    [userState.gameOptions]
  );

  const rankStreak = useMemo(
    () => computePlayerRankAndStreak(userState, rasSummary.netFromResolved),
    [userState, rasSummary.netFromResolved]
  );

  const analytics = useMemo(() => computeGameAnalytics(userState), [userState]);
  const weeklyChallenge = useMemo(() => computeWeeklyChallenge(userState), [userState]);

  const activeCategoryMeta = useMemo(
    () => getQueMeDiraCategoryMeta(selectedPropertyCategory),
    [selectedPropertyCategory]
  );

  const activeQuestions = useMemo(
    () =>
      getQuestionsForPropertyCategory(
        questions,
        selectedPropertyCategory,
        selectedSubType || undefined
      ),
    [questions, selectedPropertyCategory, selectedSubType]
  );

  const [draft, setDraft] = useState<Record<string, QuestionBetSelection>>(() => {
    const initialCat = defaultCategory ?? 'vivienda';
    return buildDefaultDraftForQuestions(
      getQuestionsForPropertyCategory(questions, initialCat),
      getDefaultTemplateForCategory(userState, initialCat)
    );
  });
  const [templateName, setTemplateName] = useState('');
  const [resolvingBetId, setResolvingBetId] = useState<string | null>(null);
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

  // Admin master question form
  const [newCategory, setNewCategory] = useState('2. Condiciones económicas y contrato');
  const [newTargetType, setNewTargetType] = useState<QueMeDiraPropertyCategory | 'all'>('vivienda');
  const [newText, setNewText] = useState('');
  const [newKind, setNewKind] = useState<QueMeDiraQuestionKind>('binary_prediction');
  const [newDifficulty, setNewDifficulty] = useState<QueMeDiraDifficulty>('media');
  const [newDefaultStake, setNewDefaultStake] = useState(1);

  useEffect(() => {
    setDraft(
      buildDefaultDraftForQuestions(
        activeQuestions,
        getDefaultTemplateForCategory(userState, selectedPropertyCategory)
      )
    );
    // Rebuild draft when switching property category or subtype
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPropertyCategory, selectedSubType]);

  const groupedQuestions = useMemo(() => {
    const groups: Array<{ category: string; items: QueMeDiraQuestion[] }> = [];
    const byCat = new Map<string, QueMeDiraQuestion[]>();
    for (const q of activeQuestions) {
      const arr = byCat.get(q.category) ?? [];
      arr.push(q);
      byCat.set(q.category, arr);
    }
    for (const [category, items] of byCat.entries()) {
      groups.push({ category, items });
    }
    return groups;
  }, [activeQuestions]);

  const draftTotalRas = useMemo(
    () => calculateBetStakeTotal(draft, activeQuestions),
    [draft, activeQuestions]
  );

  const betList = useMemo(
    () =>
      Object.values(userState.betsByListingId).sort((a, b) =>
        b.placedAt.localeCompare(a.placedAt)
      ),
    [userState.betsByListingId]
  );

  const questionCountsByCategory = useMemo(() => {
    const map = new Map<QueMeDiraPropertyCategory, number>();
    for (const meta of QUE_ME_DIRA_CATEGORIES) {
      map.set(meta.id, getQuestionsForPropertyCategory(questions, meta.id).length);
    }
    return map;
  }, [questions]);

  const updateQuestionDraft = (
    questionId: string,
    patch: Partial<QuestionBetSelection>
  ) => {
    setDraft((prev) => {
      const curr = prev[questionId] ?? { enabled: false, stake: 1, prediction: 'si', ageRanges: [] };
      return { ...prev, [questionId]: { ...curr, ...patch } };
    });
  };

  const toggleAgeOption = (questionId: string, ageId: string) => {
    setDraft((prev) => {
      const curr = prev[questionId] ?? { enabled: false, stake: 1, ageRanges: [] };
      const list = new Set(curr.ageRanges ?? []);
      if (list.has(ageId)) list.delete(ageId);
      else list.add(ageId);
      return {
        ...prev,
        [questionId]: {
          ...curr,
          enabled: list.size > 0 ? curr.enabled : false,
          ageRanges: Array.from(list),
        },
      };
    });
  };

  const handleOpenResolve = (bet: ListingBetRecord) => {
    setResolvingBetId(bet.listingId);
    const initial: Record<string, ResolutionOutcome> = {};
    for (const [qId, sel] of Object.entries(bet.selections)) {
      if (sel.prediction) initial[qId] = sel.prediction;
    }
    setResolveBinary(initial);
    setResolveAge('18_indiferente');
    setResolveNotaria('1-2m');
    setResolveObjection('no_agencias');
    setResolveObjectionNote('');
    setResolveCommercialOutcome('conversacion_abierta');
    setResolveSeenNoReply(false);
    setResolveEvents([]);
    setResolveDuelWon(false);
    setResolvePostNote('');
  };

  const handleSubmitResolve = (bet: ListingBetRecord) => {
    onResolveBet(bet.listingId, resolveBinary, resolveAge, {
      actualNotariaTerm: resolveNotaria,
      actualObjection: resolveObjection,
      actualObjectionNote:
        resolveObjection === 'otra' ? resolveObjectionNote.trim() || undefined : undefined,
      commercialOutcome: resolveCommercialOutcome,
      seenNoReply: resolveSeenNoReply,
      surpriseEvents: resolveEvents,
      duelWon: bet.duelOpponentName ? resolveDuelWon : undefined,
      postPartidaNote: resolvePostNote.trim() || undefined,
    });
    setResolvingBetId(null);
  };

  const handleAddMaster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const targetCategories: QueMeDiraPropertyCategory[] =
      newTargetType === 'all'
        ? QUE_ME_DIRA_CATEGORIES.map((c) => c.id)
        : [newTargetType];
    const q = createMasterQuestion({
      category: newCategory,
      text: newText,
      kind: newKind,
      defaultStake: newDefaultStake,
      propertyCategories: targetCategories,
      createdBy: adminEmail || 'Admin',
    });
    q.difficulty = newDifficulty;
    onAddMasterQuestion(q);
    setNewText('');
    setNewDefaultStake(1);
    if (targetCategories.includes(selectedPropertyCategory)) {
      setDraft((prev) => ({
        ...prev,
        [q.id]: {
          enabled: false,
          stake: q.defaultStake,
          prediction: q.kind === 'binary_prediction' ? 'si' : undefined,
          ageRanges: q.kind === 'age_range' ? ['18_indiferente'] : [],
          notariaTerms: q.kind === 'notaria_term' ? ['1-2m'] : [],
          objections: q.kind === 'captador_objection' ? ['no_agencias'] : [],
        },
      }));
    }
  };

  const handleDownloadXlsx = async () => {
    setIsExportingXlsx(true);
    try {
      await downloadQueMeDiraXlsx(userState, questions);
    } finally {
      setIsExportingXlsx(false);
    }
  };

  const relevantTemplates = useMemo(
    () =>
      userState.savedTemplates.filter(
        (tpl) =>
          !tpl.propertyCategory || tpl.propertyCategory === selectedPropertyCategory
      ),
    [userState.savedTemplates, selectedPropertyCategory]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-[260px] flex-1">
          <button
            type="button"
            onClick={onBackToSearch}
            className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0073b7] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a buscar anuncios</span>
          </button>
          <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-[#06143d]">
            <Trophy className="h-6 w-6 text-[#d97706]" aria-hidden="true" />
            <span>Juego ¿QUÉ ME DIRÁ?</span>
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#5c6f84]">
            Predice qué te responderá cada propietario según el tipo de inmueble apostando con{' '}
            <strong className="text-[#06143d]">RAS</strong> (la moneda oficial de RASTREAPISOS).
            Cada categoría (Vivienda, Habitación, Venta, Garaje, Local, Oficina, Nave, Trastero, Terreno, Edificio y Captación) tiene sus propias preguntas.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pt-5">
          {onOpenHelp && (
            <SectionHelpButton
              tourId="que-me-dira"
              onClick={onOpenHelp}
              label="Recorrido del juego"
            />
          )}
          <button
            type="button"
            data-testid="qmd-global-toggle-btn"
            onClick={() => onSetEnabled(!(userState.enabled === true))}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-extrabold shadow-xs transition-colors ${
              userState.enabled === true
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                : 'bg-[#ff4d36] text-white hover:bg-[#e63e28]'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>
              {userState.enabled === true
                ? 'Activado en todos los anuncios · Desactivar'
                : 'Activar juego en todos los anuncios'}
            </span>
          </button>
        </div>
      </div>

      {/* RAS Counter Cards (aligned height & numbers) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="flex flex-col justify-between rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#92400e] uppercase line-clamp-1">
            RAS Disponibles
          </p>
          <p
            data-testid="qmd-available-ras"
            className="mt-1.5 flex items-center gap-1.5 font-display text-2xl font-extrabold text-[#b45309] tabular-nums"
          >
            <Coins className="h-5 w-5" aria-hidden="true" />
            <span>{rasSummary.availableRas.toLocaleString('es-ES')}</span>
          </p>
          <p className="mt-0.5 text-[10.5px] font-semibold text-[#92400e]/80">
            {gameOptions.enableStreakAndRanks ? (
              <span className="inline-flex items-center gap-1">
                <Trophy className="h-3 w-3" aria-hidden="true" />
                {rankStreak.rank.label}
                {rankStreak.streakBonusReady && (
                  <strong className="ml-1 inline-flex items-center gap-0.5 text-emerald-800">
                    <Flame className="h-3 w-3" aria-hidden="true" />
                    x1.5
                  </strong>
                )}
              </span>
            ) : (
              'Listos para apostar'
            )}
          </p>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase line-clamp-1">
            Asignados
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-[#06143d] tabular-nums">
            {rasSummary.assignedTotal.toLocaleString('es-ES')}
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium text-[#64748b] truncate">
            {rasSummary.planLabel}
          </p>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase line-clamp-1">
            En juego
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-[#0073b7] tabular-nums">
            {rasSummary.totalStakedPending.toLocaleString('es-ES')}
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium text-[#64748b]">
            Bloqueados en anuncios
          </p>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase line-clamp-1">
            Balance resuelto
          </p>
          <p
            className={`mt-1.5 font-display text-2xl font-extrabold tabular-nums ${
              rasSummary.netFromResolved >= 0 ? 'text-[#0b7a4b]' : 'text-[#dc2626]'
            }`}
          >
            {rasSummary.netFromResolved >= 0 ? '+' : ''}
            {rasSummary.netFromResolved.toLocaleString('es-ES')} RAS
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium text-[#64748b]">
            {analytics.totalBetsResolved} resueltas · {analytics.globalHitRate}% acierto
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap gap-2 border-b border-[#dce3ec] pb-2"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'plantilla'}
          onClick={() => setActiveTab('plantilla')}
          className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
            activeTab === 'plantilla'
              ? 'bg-[#0f2342] text-white'
              : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
          }`}
        >
          Preguntas por tipo ({draftTotalRas} RAS)
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'apuestas'}
          onClick={() => setActiveTab('apuestas')}
          className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
            activeTab === 'apuestas'
              ? 'bg-[#0f2342] text-white'
              : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
          }`}
        >
          Mis apuestas ({betList.length})
        </button>
        <button
          role="tab"
          type="button"
          data-testid="qmd-tab-historico"
          aria-selected={activeTab === 'historico'}
          onClick={() => setActiveTab('historico')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
            activeTab === 'historico'
              ? 'bg-[#0f2342] text-white'
              : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
          }`}
        >
          <History className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Histórico</span>
        </button>
        <button
          role="tab"
          type="button"
          data-testid="qmd-tab-opciones"
          aria-selected={activeTab === 'opciones'}
          onClick={() => setActiveTab('opciones')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
            activeTab === 'opciones'
              ? 'bg-[#0f2342] text-white'
              : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Opciones y Reglamento</span>
        </button>
        <button
          role="tab"
          type="button"
          data-testid="qmd-tab-duelo"
          aria-selected={activeTab === 'duelo'}
          onClick={() => setActiveTab('duelo')}
          className={`rp-tactile-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold ${
            activeTab === 'duelo'
              ? 'bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] text-white shadow-xs'
              : 'border border-[#ffd8c7] bg-[#fff5f0] text-[#ff5a1f] hover:bg-[#ff5a1f] hover:text-white'
          }`}
        >
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          <span>2 Jugadores</span>
        </button>
        <button
          role="tab"
          type="button"
          data-testid="qmd-tab-estadisticas"
          aria-selected={activeTab === 'estadisticas'}
          onClick={() => setActiveTab('estadisticas')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
            activeTab === 'estadisticas'
              ? 'bg-[#0f2342] text-white'
              : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Estadísticas y Descargas</span>
        </button>
        {isAdmin && (
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'admin'}
            onClick={() => setActiveTab('admin')}
            className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
              activeTab === 'admin'
                ? 'bg-[#7c2d12] text-white'
                : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
          >
            Admin · Listado madre ({questions.length})
          </button>
        )}
      </div>

      {/* TAB 1: Plantilla general futura por tipo de anuncio */}
      {activeTab === 'plantilla' && (
        <div className="space-y-4">
          {/* Property Category Selector */}
          <div className="rounded-xl border border-[#dce3ec] bg-white p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                Elige el tipo de anuncio
              </p>
              <span className="text-[11px] font-semibold text-[#64748b]">
                {activeCategoryMeta.operationLabel} · {activeQuestions.length} preguntas
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-5">
              {QUE_ME_DIRA_CATEGORIES.map((meta) => {
                const isSelected = meta.id === selectedPropertyCategory;
                const count = questionCountsByCategory.get(meta.id) ?? 0;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    data-testid={`qmd-cat-${meta.id}`}
                    onClick={() => {
                      setSelectedPropertyCategory(meta.id);
                      setSelectedSubType('');
                    }}
                    className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-[#d97706] bg-[#fffbeb] text-[#78350f]'
                        : 'border-[#e2e8f0] bg-[#f8fafc] text-[#334155] hover:border-[#cbd5e1] hover:bg-white'
                    }`}
                  >
                    <span className="text-xs font-extrabold leading-tight">
                      {meta.shortLabel}
                    </span>
                    <span className="mt-0.5 text-[10px] font-semibold text-[#64748b]">
                      {count} preg. · {meta.operationLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs text-[#5c6f84]">
              {activeCategoryMeta.description}
            </p>
            {activeCategoryMeta.subTypes.length > 1 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#eef2f6] pt-2.5">
                <span className="text-[10.5px] font-bold text-[#64748b] uppercase">
                  Subtipo:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSubType('')}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold ${
                    selectedSubType === ''
                      ? 'bg-[#0f2342] text-white'
                      : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
                  }`}
                >
                  Todos ({activeCategoryMeta.shortLabel})
                </button>
                {activeCategoryMeta.subTypes.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedSubType(st)}
                    className={`rounded-md px-2 py-1 text-[11px] font-bold ${
                      selectedSubType === st
                        ? 'bg-[#0f2342] text-white'
                        : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce3ec] bg-white p-4">
            <div>
              <p className="text-sm font-extrabold text-[#06143d]">
                Plantilla por defecto para «{activeCategoryMeta.label}»
                {selectedSubType ? ` · ${selectedSubType}` : ''}
              </p>
              <p className="text-xs text-[#5c6f84]">
                Activa las preguntas en las que quieras apostar y escribe cuántos RAS apuestas en cada celda.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#fffbeb] px-3 py-1.5 text-xs font-extrabold text-[#b45309] tabular-nums">
                Total por anuncio: {draftTotalRas} RAS
              </span>
              <button
                type="button"
                onClick={() => onSaveDefaultTemplate(draft, selectedPropertyCategory)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-bold text-white hover:bg-[#09643d]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guardar para «{activeCategoryMeta.shortLabel}»</span>
              </button>
            </div>
          </div>

          {/* Save / load named templates */}
          <div className="rounded-xl border border-[#dce3ec] bg-white p-4">
            <p className="mb-2 text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              Mis apuestas guardadas ({activeCategoryMeta.shortLabel})
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!templateName.trim()) return;
                onSaveNamedTemplate(templateName.trim(), draft, selectedPropertyCategory);
                setTemplateName('');
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={`Nombre de esta apuesta (ej: ${activeCategoryMeta.shortLabel} ideal)`}
                className="h-9 min-w-[220px] flex-1 rounded-lg border border-[#d6dee8] bg-[#f8fafc] px-3 text-xs font-medium text-[#06143d] focus:border-[#0073b7] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!templateName.trim()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f2342] px-3.5 text-xs font-bold text-white hover:bg-[#193561] disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guardar en listado</span>
              </button>
            </form>
            {relevantTemplates.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {relevantTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 py-1 text-xs font-bold text-[#0f2342]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setDraft(buildDefaultDraftForQuestions(activeQuestions, tpl.selections))
                      }
                      className="hover:text-[#0073b7]"
                    >
                      Cargar: {tpl.name} (
                      {calculateBetStakeTotal(tpl.selections, activeQuestions)} RAS)
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar plantilla ${tpl.name}`}
                      onClick={() => onDeleteNamedTemplate(tpl.id)}
                      className="rounded p-0.5 text-[#64748b] hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Question groups */}
          <div className="space-y-3">
            {groupedQuestions.map((group) => (
              <section
                key={group.category}
                className="overflow-hidden rounded-xl border border-[#dce3ec] bg-white"
              >
                <div className="flex items-center justify-between border-b border-[#eef2f6] bg-[#f8fafc] px-4 py-2.5">
                  <h2 className="text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                    {group.category}
                  </h2>
                  <span className="text-[10.5px] font-bold text-[#64748b]">
                    {group.items.length} {group.items.length === 1 ? 'pregunta' : 'preguntas'}
                  </span>
                </div>
                <div className="divide-y divide-[#eef2f6]">
                  {group.items.map((q) => {
                    const sel = draft[q.id] ?? {
                      enabled: false,
                      stake: q.defaultStake || 1,
                      prediction: 'si' as BinaryChoice,
                      ageRanges: [],
                    };
                    return (
                      <div key={q.id} className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={sel.enabled}
                              onChange={(e) =>
                                updateQuestionDraft(q.id, { enabled: e.target.checked })
                              }
                              className="mt-0.5 h-4 w-4 rounded border-[#cbd5e1] text-[#ff4d36] focus:ring-[#ff4d36]"
                            />
                            <span className="text-xs leading-snug font-semibold text-[#0f2342]">
                              {q.text}
                              {gameOptions.useDifficultyOdds && (() => {
                                const diffMeta = DIFFICULTY_META[inferQuestionDifficulty(q)];
                                return (
                                  <span
                                    className={`ml-1.5 inline-block rounded border px-1.5 py-0.5 text-[9.5px] font-extrabold ${diffMeta.colorClass}`}
                                  >
                                    {diffMeta.label} {diffMeta.badge}
                                  </span>
                                );
                              })()}
                              {gameOptions.enablePhraseSimilarityHint && isQuestionOpenPhrase(q) && (
                                <span
                                  title="Vale cualquier frase con sentido equivalente."
                                  className="ml-1.5 inline-flex items-center gap-0.5 text-[9.5px] font-bold text-[#0073b7]"
                                >
                                  <Info className="h-3 w-3" aria-hidden="true" />
                                  similitud
                                </span>
                              )}
                              {q.subTypes && q.subTypes.length > 0 && (
                                <span className="ml-1.5 rounded bg-sky-100 px-1.5 py-0.5 text-[9.5px] font-bold text-sky-900">
                                  {q.subTypes.join(' / ')}
                                </span>
                              )}
                              {q.isCustom && (
                                <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-900">
                                  Admin
                                </span>
                              )}
                            </span>
                          </label>

                          {q.kind === 'binary_prediction' && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestionDraft(q.id, { enabled: true, prediction: 'si' })
                                }
                                className={`h-7 rounded-md px-2.5 text-[11px] font-extrabold transition-colors ${
                                  sel.enabled && sel.prediction !== 'no'
                                    ? 'bg-[#0b7a4b] text-white'
                                    : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:bg-slate-50'
                                }`}
                              >
                                SÍ
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestionDraft(q.id, { enabled: true, prediction: 'no' })
                                }
                                className={`h-7 rounded-md px-2.5 text-[11px] font-extrabold transition-colors ${
                                  sel.enabled && sel.prediction === 'no'
                                    ? 'bg-[#dc2626] text-white'
                                    : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:bg-slate-50'
                                }`}
                              >
                                NO
                              </button>
                            </div>
                          )}

                          <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#92400e]">
                            <span>RAS:</span>
                            <input
                              type="number"
                              min={1}
                              max={500}
                              value={sel.stake}
                              onChange={(e) => {
                                const val = Math.max(1, Math.floor(Number(e.target.value) || 1));
                                updateQuestionDraft(q.id, { stake: val });
                              }}
                              aria-label={`RAS a apostar en: ${q.text}`}
                              className="h-8 w-16 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2 text-center text-xs font-extrabold text-[#92400e] tabular-nums focus:border-[#d97706] focus:outline-none"
                            />
                          </label>
                        </div>

                        {q.kind === 'age_range' && (
                          <div className="mt-2.5 grid grid-cols-1 gap-1.5 pl-6 sm:grid-cols-2 lg:grid-cols-3">
                            {AGE_RANGE_OPTIONS.map((ageOpt) => {
                              const checked = (sel.ageRanges ?? []).includes(ageOpt.id);
                              return (
                                <label
                                  key={ageOpt.id}
                                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                                    checked
                                      ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                                      : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569] hover:bg-white'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleAgeOption(q.id, ageOpt.id)}
                                    className="h-3.5 w-3.5 rounded text-[#0b7a4b]"
                                  />
                                  <span>{ageOpt.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                        {q.kind === 'notaria_term' && (
                          <div className="mt-2.5 flex flex-wrap gap-2 pl-6">
                            {NOTARIA_TERM_OPTIONS.map((opt) => {
                              const checked = (sel.notariaTerms ?? []).includes(opt.id);
                              return (
                                <label
                                  key={opt.id}
                                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                                    checked
                                      ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                                      : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => {
                                      const nextSet = new Set(sel.notariaTerms ?? []);
                                      if (nextSet.has(opt.id)) nextSet.delete(opt.id);
                                      else nextSet.add(opt.id);
                                      updateQuestionDraft(q.id, {
                                        notariaTerms: Array.from(nextSet),
                                        enabled: nextSet.size > 0,
                                      });
                                    }}
                                    className="h-3.5 w-3.5 rounded text-[#0b7a4b]"
                                  />
                                  <span>{opt.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                        {q.kind === 'captador_objection' && (
                          <div className="mt-2.5 flex flex-wrap gap-2 pl-6">
                            {CAPTOR_OBJECTION_OPTIONS.map((opt) => {
                              const checked = (sel.objections ?? []).includes(opt.id);
                              return (
                                <label
                                  key={opt.id}
                                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                                    checked
                                      ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                                      : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => {
                                      const nextSet = new Set(sel.objections ?? []);
                                      if (nextSet.has(opt.id)) nextSet.delete(opt.id);
                                      else nextSet.add(opt.id);
                                      updateQuestionDraft(q.id, {
                                        objections: Array.from(nextSet),
                                        enabled: nextSet.size > 0,
                                      });
                                    }}
                                    className="h-3.5 w-3.5 rounded text-[#0b7a4b]"
                                  />
                                  <span>{opt.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Apuestas hechas y cuestionarios */}
      {activeTab === 'apuestas' && (
        <div className="space-y-3">
          {betList.length === 0 ? (
            <div className="rounded-xl border border-[#dce3ec] bg-white px-6 py-10 text-center">
              <p className="font-display text-base font-extrabold text-[#06143d]">
                Todavía no has hecho ninguna apuesta en anuncios
              </p>
              <p className="mt-1 text-sm text-[#5c6f84]">
                Activa el juego y entra en cualquier anuncio (vivienda, habitación, garaje, local, etc.) para apostar tus RAS a lo que responderá el propietario.
              </p>
            </div>
          ) : (
            betList.map((bet) => {
              const isResolving = resolvingBetId === bet.listingId;
              const isResolved = Boolean(bet.resolvedAt);
              const betMeta = bet.propertyCategory
                ? getQueMeDiraCategoryMeta(bet.propertyCategory)
                : null;
              const selectionEntries = Object.entries(bet.selections).filter(
                ([, sel]) => sel.enabled
              );

              return (
                <article
                  key={bet.listingId}
                  className="rounded-xl border border-[#dce3ec] bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-[#64748b]">
                        {bet.listingRef}
                        {betMeta ? ` · ${bet.propertySubType || betMeta.shortLabel}` : ''}
                        {' · '}
                        {bet.listingCity} ·{' '}
                        {new Date(bet.placedAt).toLocaleString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <h3 className="font-display text-base font-extrabold text-[#06143d]">
                        {bet.listingTitle}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="inline-flex items-center gap-1 rounded bg-[#eef2f6] px-2 py-0.5 text-[#0f2342]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>Bloqueada · {bet.totalStaked} RAS apostados</span>
                        </span>
                        {isResolved && (
                          <span
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                              (bet.netDelta ?? 0) >= 0
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-rose-50 text-rose-800'
                            }`}
                          >
                            {(bet.netDelta ?? 0) >= 0 ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {bet.hitsCount}/{bet.totalBetsCount} aciertos ·{' '}
                              {(bet.netDelta ?? 0) >= 0 ? '+' : ''}
                              {bet.netDelta} RAS
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    {!isResolved && !isResolving && (
                      <button
                        type="button"
                        onClick={() => handleOpenResolve(bet)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-bold text-white hover:bg-[#09643d]"
                      >
                        <span>Rellenar cuestionario</span>
                      </button>
                    )}
                  </div>

                  {isResolving && (
                    <div className="mt-3 space-y-2 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3">
                      <p className="text-xs font-extrabold text-[#065f46]">
                        Marca lo que realmente te respondió el propietario (plazo silencio:{' '}
                        {gameOptions.silenceDeadlineHours} h · si no hay dato usa «Nula»):
                      </p>
                      {selectionEntries.map(([qId, sel]) => {
                        const q = questions.find((item) => item.id === qId);
                        if (!q) return null;
                        if (q.kind === 'age_range') {
                          const isNula = resolveBinary[qId] === 'nula';
                          return (
                            <div
                              key={qId}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs"
                            >
                              <span className="font-semibold text-[#0f2342]">
                                {q.text} ({sel.stake} RAS)
                              </span>
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={resolveAge}
                                  disabled={isNula}
                                  onChange={(e) => setResolveAge(e.target.value)}
                                  className="h-8 rounded-lg border border-[#cbd5e1] px-2 text-xs font-bold text-[#06143d] disabled:opacity-45"
                                >
                                  {AGE_RANGE_OPTIONS.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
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
                                  className={`h-8 rounded px-2.5 text-[11px] font-extrabold ${
                                    isNula
                                      ? 'bg-slate-600 text-white'
                                      : 'border border-[#dce3ec] text-[#4f6278]'
                                  }`}
                                >
                                  Nula (0)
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
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs"
                            >
                              <span className="font-semibold text-[#0f2342]">
                                {q.text} ({sel.stake} RAS)
                              </span>
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={resolveNotaria}
                                  disabled={isNula}
                                  onChange={(e) => setResolveNotaria(e.target.value)}
                                  className="h-8 rounded-lg border border-[#cbd5e1] px-2 text-xs font-bold text-[#06143d] disabled:opacity-45"
                                >
                                  {NOTARIA_TERM_OPTIONS.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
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
                                  className={`h-8 rounded px-2.5 text-[11px] font-extrabold ${
                                    isNula
                                      ? 'bg-slate-600 text-white'
                                      : 'border border-[#dce3ec] text-[#4f6278]'
                                  }`}
                                >
                                  Nula (0)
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
                              className="flex flex-col gap-2 rounded-lg bg-white p-2.5 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-[#0f2342]">
                                  {q.text} ({sel.stake} RAS)
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <select
                                    value={resolveObjection}
                                    disabled={isNula}
                                    onChange={(e) => setResolveObjection(e.target.value)}
                                    className="h-8 rounded-lg border border-[#cbd5e1] px-2 text-xs font-bold text-[#06143d] disabled:opacity-45"
                                  >
                                    {CAPTOR_OBJECTION_OPTIONS.map((opt) => (
                                      <option key={opt.id} value={opt.id}>
                                        {opt.label}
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
                                    className={`h-8 rounded px-2.5 text-[11px] font-extrabold ${
                                      isNula
                                        ? 'bg-slate-600 text-white'
                                        : 'border border-[#dce3ec] text-[#4f6278]'
                                    }`}
                                  >
                                    Nula (0)
                                  </button>
                                </div>
                              </div>
                              {!isNula && resolveObjection === 'otra' && (
                                <input
                                  type="text"
                                  value={resolveObjectionNote}
                                  onChange={(e) => setResolveObjectionNote(e.target.value)}
                                  placeholder="Anota la objeción real en el cuaderno..."
                                  className="h-8 w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-xs text-[#0f2342]"
                                />
                              )}
                            </div>
                          );
                        }
                        const val = resolveBinary[qId] ?? 'si';
                        return (
                          <div
                            key={qId}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs"
                          >
                            <span className="min-w-0 flex-1 font-semibold text-[#0f2342]">
                              {sel.isStar && <span className="mr-1 text-amber-600">★</span>}
                              {q.text} ({sel.stake} RAS · dijiste{' '}
                              <strong className="uppercase">{sel.prediction}</strong>)
                            </span>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setResolveBinary((prev) => ({ ...prev, [qId]: 'si' }))
                                }
                                className={`h-7 rounded px-2.5 text-[11px] font-extrabold ${
                                  val === 'si'
                                    ? 'bg-[#0b7a4b] text-white'
                                    : 'border border-[#dce3ec] text-[#4f6278]'
                                }`}
                              >
                                Dijo SÍ
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setResolveBinary((prev) => ({ ...prev, [qId]: 'no' }))
                                }
                                className={`h-7 rounded px-2.5 text-[11px] font-extrabold ${
                                  val === 'no'
                                    ? 'bg-[#dc2626] text-white'
                                    : 'border border-[#dce3ec] text-[#4f6278]'
                                }`}
                              >
                                Dijo NO
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setResolveBinary((prev) => ({ ...prev, [qId]: 'nula' }))
                                }
                                className={`h-7 rounded px-2.5 text-[11px] font-extrabold ${
                                  val === 'nula'
                                    ? 'bg-slate-600 text-white'
                                    : 'border border-[#dce3ec] text-[#4f6278]'
                                }`}
                              >
                                Nula
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {gameOptions.enableSurpriseEvents && (
                        <div className="rounded-lg border border-amber-200 bg-white p-2.5">
                          <p className="mb-1.5 text-[10.5px] font-extrabold text-[#78350f] uppercase">
                            Cartas de Evento Sorpresa ocurridas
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

                      {bet.duelOpponentName && (
                        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-900">
                          <input
                            type="checkbox"
                            checked={resolveDuelWon}
                            onChange={(e) => setResolveDuelWon(e.target.checked)}
                            className="h-3.5 w-3.5 rounded text-indigo-600"
                          />
                          <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Gané el duelo contra {bet.duelOpponentName} (+2 RAS)</span>
                        </label>
                      )}

                      <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-2.5">
                        <p className="mb-1.5 text-[10.5px] font-extrabold text-sky-900 uppercase">
                          Resultado comercial del contacto (embudo / ROI)
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {COMMERCIAL_OUTCOMES.map((o) => {
                            const active = resolveCommercialOutcome === o.id;
                            return (
                              <button
                                key={o.id}
                                type="button"
                                onClick={() => setResolveCommercialOutcome(o.id)}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                                  active
                                    ? 'border-[#0f2342] bg-[#0f2342] text-white'
                                    : 'border-[#cbd5e1] bg-white text-[#334155] hover:bg-slate-50'
                                }`}
                              >
                                {o.label}
                              </button>
                            );
                          })}
                          <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-[#475569]">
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

                      {gameOptions.enablePostPartidaNote && (
                        <input
                          type="text"
                          value={resolvePostNote}
                          onChange={(e) => setResolvePostNote(e.target.value)}
                          placeholder="Post-Partida: ¿Qué me despistó en este anuncio?"
                          className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs text-[#0f2342]"
                        />
                      )}

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setResolvingBetId(null)}
                          className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#4f6278]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSubmitResolve(bet)}
                          className="h-8 rounded-lg bg-[#0b7a4b] px-4 text-xs font-bold text-white hover:bg-[#09643d]"
                        >
                          Calcular resultado
                        </button>
                      </div>
                    </div>
                  )}

                  {isResolved && bet.results && (
                    <div className="mt-3 space-y-1.5 border-t border-[#eef2f6] pt-3">
                      {Object.values(bet.results).map((res) => {
                        const q = questions.find((item) => item.id === res.questionId);
                        return (
                          <div
                            key={res.questionId}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="min-w-0 truncate text-[#334155]">
                              {res.isStar && <span className="mr-1 text-amber-600">★</span>}
                              {q?.text ?? res.questionId}
                            </span>
                            <span
                              className={`shrink-0 font-extrabold tabular-nums ${
                                res.outcome === 'nula'
                                  ? 'text-slate-600'
                                  : res.won
                                  ? 'text-[#0b7a4b]'
                                  : 'text-[#dc2626]'
                              }`}
                            >
                              {res.outcome === 'nula'
                                ? 'Nula (0 RAS)'
                                : res.won
                                ? `Acertada +${res.net} RAS`
                                : `Fallada ${res.net} RAS`}
                            </span>
                          </div>
                        );
                      })}
                      {bet.postPartidaNote && (
                        <p className="mt-2 rounded-lg bg-[#f8fafc] px-2.5 py-1.5 text-[11px] text-[#475569]">
                          <strong>¿Qué me despistó?</strong> {bet.postPartidaNote}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB: Histórico (100 anuncios) */}
      {activeTab === 'historico' && (
        <QueMeDiraHistoryTab
          userState={userState}
          isExportingXlsx={isExportingXlsx}
          onDownloadXlsx={handleDownloadXlsx}
        />
      )}

      {/* TAB: Opciones y Reglamento rápido (1 página) */}
      {activeTab === 'opciones' && (
        <div className="space-y-4">
          <QueMeDiraOptionsPanel
            options={gameOptions}
            onChange={onUpdateGameOptions}
            gameEnabled={userState.enabled}
            onToggleGameEnabled={onSetEnabled}
          />

          <section className="rounded-xl border border-[#dce3ec] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2f6] pb-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0f2342] sm:text-lg">
                  Reglamento rápido (1 página)
                </h2>
                <p className="text-xs text-[#5c6f84]">
                  Guía práctica para jugadores, comerciales y nuevos colaboradores.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadXlsx}
                  disabled={isExportingXlsx}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-[11px] font-bold text-white hover:bg-[#09643d] disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isExportingXlsx ? 'Generando...' : 'Excel (.xlsx)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => printQueMeDiraSheet(userState, questions)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0f2342] bg-white px-3 text-[11px] font-bold text-[#0f2342] hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PDF / Imprimir ficha</span>
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5">
                <h3 className="text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                  1. Cuotas según probabilidad
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
                  <li>
                    <strong className="text-[#0f2342]">Básica (+1 / -1 RAS):</strong> SÍ/NO
                    responde, particular vs. agencia, fotos en anuncio.
                  </li>
                  <li>
                    <strong className="text-[#92400e]">Media (+2 / -1 RAS):</strong> 1 vs. 2 meses
                    fianza, duración, hipoteca, reformas, mascotas, seguro impago, compartir piso.
                  </li>
                  <li>
                    <strong className="text-rose-800">Alta (+3 / -1 RAS):</strong> Rango de edad
                    concreto, plazo exacto de notaría, arras &gt; 10%, frases exactas.
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5">
                <h3 className="text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                  2. Rangos y racha
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                  {QUE_ME_DIRA_RANKS.map((r) => (
                    <div
                      key={r.id}
                      className="rounded border border-[#dce3ec] bg-white px-2.5 py-1.5"
                    >
                      <p className="text-[10px] font-bold text-[#64748b]">
                        {r.maxRas === null ? `+${r.minRas} RAS` : `${r.minRas}–${r.maxRas} RAS`}
                      </p>
                      <p className="font-extrabold text-[#0f2342]">{r.label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-[#475569]">
                  <strong>Racha:</strong> 3 anuncios positivos seguidos activan{' '}
                  <strong>x1.5</strong> en el siguiente anuncio.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-amber-200 bg-[#fffbeb] p-3.5">
              <h3 className="text-xs font-extrabold tracking-wide text-[#78350f] uppercase">
                3. Cartas de «Evento Sorpresa» (giro del propietario)
              </h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {SURPRISE_EVENT_CARDS.map((card) => (
                  <div
                    key={card.id}
                    className="rounded border border-amber-200 bg-white px-2.5 py-2 text-[11px]"
                  >
                    <p className="font-extrabold text-[#0f2342]">{card.label}</p>
                    <p className="mt-0.5 text-[#5c6f84]">{card.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB: Duelo 2 Jugadores */}
      {activeTab === 'duelo' && (
        <QueMeDiraDuelTab
          defaultPlayer1Name={
            (userDisplayName || '').trim().split(/\s+/)[0]?.replace(/.*@.*/, '') || ''
          }
        />
      )}

      {/* TAB: Estadísticas y Descargas (Excel + PDF) */}
      {activeTab === 'estadisticas' && (
        <div className="space-y-4">
          {/* Playful Stats Joke & Banter Banner */}
          <section
            data-testid="qmd-stats-joke-card"
            className="overflow-hidden rounded-2xl border border-[#ffd8c7] bg-white shadow-xs"
          >
            <div aria-hidden="true" className="rp-auth-energy-bar h-1 w-full" />
            <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#fff8f4] via-white to-[#fffbeb] px-4 py-3.5">
              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#ff5a1f]/12 text-[#ff5a1f]">
                  <Laugh className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-extrabold tracking-wide text-[#ff5a1f] uppercase">
                    Humor inmobiliario en vivo
                  </p>
                  <p
                    key={`stats-joke-${statsJokeIdx}`}
                    className="rp-word-flip mt-0.5 text-xs font-semibold leading-relaxed text-[#06143d] sm:text-[13px]"
                  >
                    {pickJokeByMood(
                      rankStreak.score >= 25
                        ? 'win'
                        : rankStreak.score < 0
                        ? 'loss'
                        : 'stats',
                      statsJokeIdx
                    ).text}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  data-testid="qmd-next-joke-btn"
                  onClick={() => setStatsJokeIdx((prev) => prev + 1)}
                  className="rp-tactile-btn h-8 rounded-lg border border-[#ffd8c7] bg-white px-3 text-xs font-extrabold text-[#ff5a1f] hover:bg-[#ff5a1f] hover:text-white"
                >
                  Otro chiste
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('duelo')}
                  className="rp-tactile-btn h-8 rounded-lg bg-[#06143d] px-3 text-xs font-extrabold text-white hover:bg-[#ff5a1f]"
                >
                  Retar 2 Jugadores
                </button>
              </div>
            </div>
          </section>

          {/* Download cards */}
          <section className="rounded-xl border border-[#dce3ec] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0f2342] sm:text-lg">
                  Fichas descargables v2 (Tabla A Alquiler · Tabla B Venta · Tabla C Captación · Histórico 100)
                </h2>
                <p className="mt-0.5 text-xs text-[#5c6f84]">
                  Incluyen alertas automáticas de contradicción, apuesta rápida (1/X/SÍ), máx. RAS y riesgo,
                  resultado comercial del embudo, duelo ciego 60 s y registro de 100 anuncios.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="qmd-download-xlsx"
                  onClick={handleDownloadXlsx}
                  disabled={isExportingXlsx}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09643d] disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isExportingXlsx
                      ? 'Generando Excel...'
                      : 'Descargar Excel (.xlsx) con fórmulas'}
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="qmd-print-pdf"
                  onClick={() => printQueMeDiraSheet(userState, questions)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#0f2342] bg-white px-4 text-xs font-extrabold text-[#0f2342] hover:bg-slate-50"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Imprimir / Guardar PDF</span>
                </button>
              </div>
            </div>
          </section>

          {/* Rank & Streak summary */}
          <section className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-wide text-[#92400e] uppercase">
                  Tu rango actual
                </p>
                <p className="mt-0.5 flex items-center gap-2 font-display text-xl font-extrabold text-[#78350f]">
                  <Trophy className="h-5 w-5 text-[#d97706]" aria-hidden="true" />
                  <span>{rankStreak.rank.label}</span>
                  <span className="text-sm font-bold text-[#92400e]">
                    ({rankStreak.score} RAS netos)
                  </span>
                </p>
                {rankStreak.nextRank && (
                  <p className="mt-0.5 text-xs text-[#92400e]">
                    Te faltan{' '}
                    <strong>{Math.max(0, rankStreak.nextRank.minRas - rankStreak.score)} RAS</strong>{' '}
                    para subir a <strong>{rankStreak.nextRank.label}</strong>.
                  </p>
                )}
              </div>
              <div className="rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-right">
                <p className="text-[10.5px] font-bold text-[#64748b] uppercase">
                  Racha actual
                </p>
                <p className="flex items-center justify-end gap-1 font-display text-lg font-extrabold text-[#0f2342] tabular-nums">
                  <Flame
                    className={`h-4 w-4 ${
                      rankStreak.streakBonusReady ? 'text-emerald-600' : 'text-amber-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{rankStreak.consecutivePositiveWins} seguidas</span>
                </p>
                <p className="text-[10.5px] font-semibold text-emerald-800">
                  {rankStreak.streakBonusReady
                    ? '¡Bonus x1.5 listo en tu próxima apuesta!'
                    : 'Consigue 3 positivas seguidas para x1.5'}
                </p>
              </div>
            </div>
          </section>

          {/* Reto semanal */}
          <section className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10.5px] font-bold tracking-wide text-indigo-800 uppercase">
                  Dinámica de equipo · Reto semanal (últimos 7 días)
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-indigo-950">
                  {weeklyChallenge.badgeTitle}
                </p>
                <p className="mt-0.5 text-xs text-indigo-900/90">
                  Premio / objetivo: <strong>{weeklyChallenge.goalLabel}</strong> ·{' '}
                  {weeklyChallenge.weekCaptadorReads} lecturas de captación ·{' '}
                  {weeklyChallenge.weekVisitsOrCaptaciones} visitas/captaciones logradas.
                </p>
              </div>
              <div className="flex items-center gap-3 text-right">
                <div className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5">
                  <p className="text-[10px] font-bold text-[#64748b] uppercase">RAS semana</p>
                  <p className="font-display text-lg font-extrabold text-indigo-950 tabular-nums">
                    {weeklyChallenge.weekNetRas >= 0 ? '+' : ''}
                    {weeklyChallenge.weekNetRas}
                  </p>
                </div>
                <div className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5">
                  <p className="text-[10px] font-bold text-[#64748b] uppercase">Acierto</p>
                  <p className="font-display text-lg font-extrabold text-indigo-950 tabular-nums">
                    {weeklyChallenge.weekHitRate}%
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Breakdown tables */}
          {analytics.totalBetsResolved === 0 ? (
            <div className="rounded-xl border border-[#dce3ec] bg-white px-6 py-10 text-center">
              <p className="font-display text-base font-extrabold text-[#06143d]">
                Aún no hay apuestas resueltas para calcular estadísticas
              </p>
              <p className="mt-1 text-sm text-[#5c6f84]">
                Resuelve tus primeros anuncios para ver en qué zonas, canales y tipos de inmueble
                aciertas más, o usa la pestaña «Histórico» para registrar hasta 100 partidas.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'Por tipo de anuncio', rows: analytics.byCategory },
                { title: 'Por zona / barrio', rows: analytics.byZone },
                { title: 'Por canal de contacto', rows: analytics.byChannel },
                { title: 'Cruce resultado comercial', rows: analytics.byCommercialOutcome },
              ].map((block) => (
                <section
                  key={block.title}
                  className="overflow-hidden rounded-xl border border-[#dce3ec] bg-white"
                >
                  <h3 className="border-b border-[#eef2f6] bg-[#f8fafc] px-3.5 py-2.5 text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                    {block.title}
                  </h3>
                  <div className="divide-y divide-[#eef2f6]">
                    {block.rows.map((row) => (
                      <div
                        key={row.key}
                        className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#0f2342]">{row.label}</p>
                          <p className="text-[10.5px] text-[#64748b]">
                            {row.betsCount} ap. · {row.hitRate}% acierto
                          </p>
                        </div>
                        <span
                          className={`shrink-0 font-extrabold tabular-nums ${
                            row.netRas >= 0 ? 'text-[#0b7a4b]' : 'text-[#dc2626]'
                          }`}
                        >
                          {row.netRas >= 0 ? '+' : ''}
                          {row.netRas} RAS
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {analytics.postPartidaNotes.length > 0 && (
            <section className="rounded-xl border border-[#dce3ec] bg-white p-4">
              <h3 className="mb-2 text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                Diario Post-Partida · «¿Qué me despistó?»
              </h3>
              <ul className="divide-y divide-[#eef2f6]">
                {analytics.postPartidaNotes.map((entry) => (
                  <li
                    key={entry.listingId}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
                  >
                    <span className="text-[#334155]">
                      <strong className="text-[#0f2342]">
                        {entry.listingRef} · {entry.listingTitle}:
                      </strong>{' '}
                      {entry.note}
                    </span>
                    <span
                      className={`font-extrabold tabular-nums ${
                        entry.netDelta >= 0 ? 'text-[#0b7a4b]' : 'text-[#dc2626]'
                      }`}
                    >
                      {entry.netDelta >= 0 ? '+' : ''}
                      {entry.netDelta} RAS
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: Admin Listado Madre */}
      {isAdmin && activeTab === 'admin' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddMaster}
            className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#7c2d12]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Añadir nueva predicción al listado «madre»</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <select
                value={newTargetType}
                onChange={(e) =>
                  setNewTargetType(e.target.value as QueMeDiraPropertyCategory | 'all')
                }
                className="h-9 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
              >
                <option value="all">Todos los tipos de inmueble</option>
                {QUE_ME_DIRA_CATEGORIES.map((meta) => (
                  <option key={meta.id} value={meta.id}>
                    {meta.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Sección (ej: 2. Condiciones económicas)"
                className="h-9 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
              />
              <select
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as QueMeDiraQuestionKind)}
                className="h-9 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
              >
                <option value="binary_prediction">Predicción SÍ / NO</option>
                <option value="age_range">Selector de rango de edad</option>
                <option value="notaria_term">Selector plazo notaría</option>
                <option value="captador_objection">Objeción estrella (Captador)</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#7c2d12]">
              <span>Dificultad:</span>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as QueMeDiraDifficulty)}
                className="h-8 rounded-lg border border-amber-300 bg-white px-2 text-xs font-semibold text-[#06143d]"
              >
                <option value="basica">Básica (+1 / -1 RAS)</option>
                <option value="media">Media (+2 / -1 RAS)</option>
                <option value="alta">Alta (+3 / -1 RAS)</option>
              </select>
            </div>
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Ej: ¿Incluye plaza de garaje en el precio?"
              required
              className="h-10 w-full rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-bold text-[#7c2d12]">
                <span>RAS por defecto:</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={newDefaultStake}
                  onChange={(e) =>
                    setNewDefaultStake(Math.max(1, Math.floor(Number(e.target.value) || 1)))
                  }
                  className="h-8 w-16 rounded-lg border border-amber-300 bg-white px-2 text-center text-xs font-extrabold"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#7c2d12] px-4 text-xs font-bold text-white hover:bg-[#5c200d]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Añadir al listado madre</span>
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-[#dce3ec] bg-white p-4">
            <h2 className="mb-2 text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
              Preguntas personalizadas añadidas por Admin
            </h2>
            {questions.filter((q) => q.isCustom).length === 0 ? (
              <p className="text-xs text-[#64748b]">
                Aún no se han añadido preguntas extra sobre las {questions.length} preguntas base.
              </p>
            ) : (
              <ul className="divide-y divide-[#eef2f6]">
                {questions
                  .filter((q) => q.isCustom)
                  .map((q) => (
                    <li key={q.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                      <span className="min-w-0 flex-1 text-[#0f2342]">
                        <strong className="text-[#7c2d12]">
                          [
                          {(q.propertyCategories ?? ['habitacion'])
                            .map((c) => getQueMeDiraCategoryMeta(c).shortLabel)
                            .join(', ')}{' '}
                          · {q.category}]
                        </strong>{' '}
                        {q.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomMasterQuestion(q.id)}
                        aria-label={`Eliminar pregunta ${q.text}`}
                        className="rounded p-1 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
