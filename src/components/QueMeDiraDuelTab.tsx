import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Laugh,
  RotateCcw,
  Swords,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  DUEL_DEFAULT_QUESTIONS,
  type DuelBinary,
  type DuelPick,
  type DuelRoundResult,
  computeDuelLeaderboard,
  evaluateDuelRound,
  loadDuelHistory,
  pickJokeByMood,
  saveDuelHistory,
} from '../lib/queMeDiraDuel';

interface QueMeDiraDuelTabProps {
  defaultPlayer1Name?: string;
}

function createInitialPicks(): Record<string, DuelPick> {
  const out: Record<string, DuelPick> = {};
  for (const q of DUEL_DEFAULT_QUESTIONS) {
    out[q.id] = { prediction: 'si', stake: q.defaultStake };
  }
  return out;
}

export function QueMeDiraDuelTab({ defaultPlayer1Name = '' }: QueMeDiraDuelTabProps) {
  const [player1Name, setPlayer1Name] = useState(
    defaultPlayer1Name.trim() || 'Jugador 1'
  );
  const [player2Name, setPlayer2Name] = useState('Compañer@');
  const [listingNote, setListingNote] = useState('');
  const [blindMode, setBlindMode] = useState(false);
  const [activeTurn, setActiveTurn] = useState<'p1' | 'p2'>('p1');

  const [picks1, setPicks1] = useState<Record<string, DuelPick>>(createInitialPicks);
  const [picks2, setPicks2] = useState<Record<string, DuelPick>>(() => {
    const out = createInitialPicks();
    out.fianza_1_mes = { prediction: 'no', stake: 30 };
    return out;
  });
  const [actualAnswers, setActualAnswers] = useState<Record<string, DuelBinary>>({});
  const [history, setHistory] = useState<DuelRoundResult[]>(() => loadDuelHistory());
  const [lastResult, setLastResult] = useState<DuelRoundResult | null>(null);
  const [jokeIdx, setJokeIdx] = useState(0);

  useEffect(() => {
    saveDuelHistory(history);
  }, [history]);

  const leaderboard = useMemo(() => computeDuelLeaderboard(history), [history]);
  const answeredCount = Object.keys(actualAnswers).length;
  const currentJoke = pickJokeByMood('stats', jokeIdx);

  const handleUpdatePick = (
    who: 'p1' | 'p2',
    qId: string,
    patch: Partial<DuelPick>
  ) => {
    const setter = who === 'p1' ? setPicks1 : setPicks2;
    setter((prev) => ({
      ...prev,
      [qId]: { ...(prev[qId] ?? { prediction: 'si', stake: 20 }), ...patch },
    }));
  };

  const handleResolveDuel = () => {
    const resolvedActuals: Record<string, DuelBinary> = {};
    for (const q of DUEL_DEFAULT_QUESTIONS) {
      if (actualAnswers[q.id]) {
        resolvedActuals[q.id] = actualAnswers[q.id];
      }
    }
    if (Object.keys(resolvedActuals).length === 0) return;

    const result = evaluateDuelRound({
      id: `duel-${Date.now()}`,
      listingNote,
      player1Name,
      player2Name,
      picks1,
      picks2,
      actualAnswers: resolvedActuals,
    });
    setLastResult(result);
    setHistory((prev) => [result, ...prev]);
    setActualAnswers({});
    setListingNote('');
    setJokeIdx((prev) => prev + 1);
  };

  const handleClearHistory = () => {
    setHistory([]);
    setLastResult(null);
  };

  return (
    <div data-testid="qmd-duel-panel" className="space-y-4">
      {/* Intro & Live Scoreboard */}
      <section className="overflow-hidden rounded-2xl border border-[#fde68a] bg-white shadow-xs">
        <div aria-hidden="true" className="rp-auth-energy-bar h-1.5 w-full" />
        <div className="bg-gradient-to-br from-[#fffbeb] via-white to-[#fff5f0] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-[#d97706] uppercase">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Modo 2 Jugadores · Duelo local</span>
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-[#06143d] sm:text-2xl">
                Compite con tu <span className="rp-orange-word">compañer@</span> para ver quién acierta más
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5c6f84] sm:text-sm">
                Elegid vuestras predicciones antes de escribir al propietario. Cuando responda,
                marcad qué dijo realmente y el marcador coronará al ganador con RAS y veredicto con humor.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setBlindMode((prev) => !prev)}
              className={`rp-tactile-btn inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold ${
                blindMode
                  ? 'border-[#06143d] bg-[#06143d] text-white'
                  : 'border-[#d6dee8] bg-white text-[#06143d] hover:border-[#ff5a1f] hover:text-[#ff5a1f]'
              }`}
            >
              {blindMode ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Modo ciego activo</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ocultar rival (modo ciego)</span>
                </>
              )}
            </button>
          </div>

          {/* Scoreboard strip */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-xl border p-3 ${
                leaderboard.leader === 'p1' && leaderboard.totalRounds > 0
                  ? 'border-[#ff5a1f] bg-[#fff4ee]'
                  : 'border-[#e2e8f0] bg-white'
              }`}
            >
              <p className="flex items-center justify-between text-xs font-extrabold text-[#06143d]">
                <span className="truncate">{player1Name || 'Jugador 1'}</span>
                {leaderboard.leader === 'p1' && leaderboard.totalRounds > 0 && (
                  <Trophy className="h-4 w-4 text-[#ff5a1f]" aria-hidden="true" />
                )}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-[#ff5a1f] tabular-nums">
                {leaderboard.p1Wins} <span className="text-xs font-bold text-[#64748b]">victorias</span>
              </p>
              <p className="text-[11px] font-semibold text-[#475569] tabular-nums">
                Balance: {leaderboard.p1TotalRas >= 0 ? '+' : ''}
                {leaderboard.p1TotalRas} RAS
              </p>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 text-center">
              <Swords className="h-5 w-5 text-[#d97706]" aria-hidden="true" />
              <p className="mt-1 text-xs font-extrabold text-[#06143d] tabular-nums">
                {leaderboard.totalRounds} ronda{leaderboard.totalRounds === 1 ? '' : 's'}
              </p>
              <p className="text-[11px] font-medium text-[#64748b] tabular-nums">
                {leaderboard.ties} empate{leaderboard.ties === 1 ? '' : 's'}
              </p>
            </div>

            <div
              className={`rounded-xl border p-3 ${
                leaderboard.leader === 'p2' && leaderboard.totalRounds > 0
                  ? 'border-[#1c7ed6] bg-[#eff6ff]'
                  : 'border-[#e2e8f0] bg-white'
              }`}
            >
              <p className="flex items-center justify-between text-xs font-extrabold text-[#06143d]">
                <span className="truncate">{player2Name || 'Jugador 2'}</span>
                {leaderboard.leader === 'p2' && leaderboard.totalRounds > 0 && (
                  <Trophy className="h-4 w-4 text-[#1c7ed6]" aria-hidden="true" />
                )}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-[#1c7ed6] tabular-nums">
                {leaderboard.p2Wins} <span className="text-xs font-bold text-[#64748b]">victorias</span>
              </p>
              <p className="text-[11px] font-semibold text-[#475569] tabular-nums">
                Balance: {leaderboard.p2TotalRas >= 0 ? '+' : ''}
                {leaderboard.p2TotalRas} RAS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Round Winner PUM Card */}
      {lastResult && (
        <section
          data-testid="qmd-duel-last-result"
          className="rp-auth-pop rounded-2xl border border-[#ff7a00] bg-gradient-to-r from-[#fff5f0] via-white to-[#fffbeb] p-4 shadow-md sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold tracking-wide text-[#ff5a1f] uppercase">
                Resultado · {lastResult.listingNote}
              </p>
              <h3 className="mt-0.5 font-display text-xl font-extrabold text-[#06143d] sm:text-2xl">
                {lastResult.winner === 'tie' ? (
                  <>
                    ¡<span className="rp-pum-word">Empate</span> épico!
                  </>
                ) : (
                  <>
                    ¡Gana{' '}
                    <span className="rp-pum-word">
                      {lastResult.winner === 'p1'
                        ? lastResult.player1Name
                        : lastResult.player2Name}
                    </span>
                    !
                  </>
                )}
              </h3>
              <p className="mt-1 text-xs font-semibold text-[#475569] tabular-nums">
                {lastResult.player1Name}: {lastResult.p1Hits} aciertos (
                {lastResult.p1NetRas >= 0 ? '+' : ''}
                {lastResult.p1NetRas} RAS) · {lastResult.player2Name}: {lastResult.p2Hits} aciertos (
                {lastResult.p2NetRas >= 0 ? '+' : ''}
                {lastResult.p2NetRas} RAS)
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-[#78350f]">
                <Laugh className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
                <span>{lastResult.verdict}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLastResult(null)}
              className="rp-tactile-btn h-9 rounded-xl border border-[#d6dee8] bg-white px-3.5 text-xs font-bold text-[#06143d]"
            >
              ¡Revancha!
            </button>
          </div>
        </section>
      )}

      {/* Setup + Prediction Grid */}
      <section className="rounded-2xl border border-[#dce3ec] bg-white p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-extrabold text-[#ff5a1f]">
              Nombre Jugador 1
            </span>
            <input
              type="text"
              data-testid="duel-p1-name"
              value={player1Name}
              onChange={(e) => setPlayer1Name(e.target.value)}
              placeholder="Ej: José"
              className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-extrabold text-[#1c7ed6]">
              Nombre Jugador 2
            </span>
            <input
              type="text"
              data-testid="duel-p2-name"
              value={player2Name}
              onChange={(e) => setPlayer2Name(e.target.value)}
              placeholder="Ej: Marta"
              className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-extrabold text-[#475569]">
              Anuncio o pista (opcional)
            </span>
            <input
              type="text"
              value={listingNote}
              onChange={(e) => setListingNote(e.target.value)}
              placeholder="Ej: Piso Ruzafa 950 €"
              className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-medium text-[#06143d] focus:outline-none"
            />
          </label>
        </div>

        {/* Turn switcher when blindMode is enabled */}
        {blindMode && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-2">
            <span className="px-2 text-xs font-bold text-[#475569]">
              Turno secreto:
            </span>
            <button
              type="button"
              onClick={() => setActiveTurn('p1')}
              className={`h-8 rounded-lg px-3 text-xs font-extrabold transition-colors ${
                activeTurn === 'p1'
                  ? 'bg-[#ff5a1f] text-white'
                  : 'bg-white text-[#475569] border border-[#d6dee8]'
              }`}
            >
              {player1Name || 'Jugador 1'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTurn('p2')}
              className={`h-8 rounded-lg px-3 text-xs font-extrabold transition-colors ${
                activeTurn === 'p2'
                  ? 'bg-[#1c7ed6] text-white'
                  : 'bg-white text-[#475569] border border-[#d6dee8]'
              }`}
            >
              {player2Name || 'Jugador 2'}
            </button>
          </div>
        )}

        <div className="mt-4 divide-y divide-[#eef2f6]">
          {DUEL_DEFAULT_QUESTIONS.map((q) => {
            const p1 = picks1[q.id] ?? { prediction: 'si', stake: q.defaultStake };
            const p2 = picks2[q.id] ?? { prediction: 'no', stake: q.defaultStake };
            const real = actualAnswers[q.id];
            const showP1 = !blindMode || activeTurn === 'p1';
            const showP2 = !blindMode || activeTurn === 'p2';

            return (
              <div
                key={q.id}
                className="grid grid-cols-1 items-center gap-3 py-3 lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <p className="text-xs font-extrabold text-[#06143d] sm:text-[13px]">
                    {q.label}
                  </p>
                </div>

                {/* Jugador 1 pick */}
                <div className="flex items-center gap-1.5 lg:col-span-3">
                  <span className="w-16 shrink-0 truncate text-[10.5px] font-extrabold text-[#ff5a1f]">
                    {player1Name || 'J1'}
                  </span>
                  {showP1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleUpdatePick('p1', q.id, { prediction: 'si' })}
                        className={`h-7 rounded-md px-2 text-[11px] font-extrabold transition-colors ${
                          p1.prediction === 'si'
                            ? 'bg-[#ff5a1f] text-white'
                            : 'border border-[#d6dee8] bg-white text-[#475569]'
                        }`}
                      >
                        SÍ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdatePick('p1', q.id, { prediction: 'no' })}
                        className={`h-7 rounded-md px-2 text-[11px] font-extrabold transition-colors ${
                          p1.prediction === 'no'
                            ? 'bg-[#06143d] text-white'
                            : 'border border-[#d6dee8] bg-white text-[#475569]'
                        }`}
                      >
                        NO
                      </button>
                      <input
                        type="number"
                        min={5}
                        max={500}
                        step={5}
                        aria-label={`RAS de ${player1Name} en ${q.label}`}
                        value={p1.stake}
                        onChange={(e) =>
                          handleUpdatePick('p1', q.id, {
                            stake: Math.max(5, Number(e.target.value) || 5),
                          })
                        }
                        className="h-7 w-14 rounded-md border border-[#d6dee8] px-1.5 text-center font-mono text-[11px] font-bold text-[#06143d] tabular-nums"
                      />
                    </>
                  ) : (
                    <span className="rounded-md bg-[#f1f5f9] px-2.5 py-1 text-[11px] font-bold text-[#64748b]">
                      Oculto
                    </span>
                  )}
                </div>

                {/* Jugador 2 pick */}
                <div className="flex items-center gap-1.5 lg:col-span-3">
                  <span className="w-16 shrink-0 truncate text-[10.5px] font-extrabold text-[#1c7ed6]">
                    {player2Name || 'J2'}
                  </span>
                  {showP2 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleUpdatePick('p2', q.id, { prediction: 'si' })}
                        className={`h-7 rounded-md px-2 text-[11px] font-extrabold transition-colors ${
                          p2.prediction === 'si'
                            ? 'bg-[#1c7ed6] text-white'
                            : 'border border-[#d6dee8] bg-white text-[#475569]'
                        }`}
                      >
                        SÍ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdatePick('p2', q.id, { prediction: 'no' })}
                        className={`h-7 rounded-md px-2 text-[11px] font-extrabold transition-colors ${
                          p2.prediction === 'no'
                            ? 'bg-[#06143d] text-white'
                            : 'border border-[#d6dee8] bg-white text-[#475569]'
                        }`}
                      >
                        NO
                      </button>
                      <input
                        type="number"
                        min={5}
                        max={500}
                        step={5}
                        aria-label={`RAS de ${player2Name} en ${q.label}`}
                        value={p2.stake}
                        onChange={(e) =>
                          handleUpdatePick('p2', q.id, {
                            stake: Math.max(5, Number(e.target.value) || 5),
                          })
                        }
                        className="h-7 w-14 rounded-md border border-[#d6dee8] px-1.5 text-center font-mono text-[11px] font-bold text-[#06143d] tabular-nums"
                      />
                    </>
                  ) : (
                    <span className="rounded-md bg-[#f1f5f9] px-2.5 py-1 text-[11px] font-bold text-[#64748b]">
                      Oculto
                    </span>
                  )}
                </div>

                {/* Owner real answer */}
                <div className="flex items-center gap-1 lg:col-span-2 lg:justify-end">
                  <span className="text-[10.5px] font-bold text-[#64748b] lg:hidden">
                    Real:
                  </span>
                  <button
                    type="button"
                    data-testid={`duel-actual-${q.id}-si`}
                    onClick={() =>
                      setActualAnswers((prev) => ({ ...prev, [q.id]: 'si' }))
                    }
                    className={`h-7 rounded-md px-2 text-[11px] font-extrabold transition-colors ${
                      real === 'si'
                        ? 'bg-[#0b7a4b] text-white'
                        : 'border border-[#d6dee8] bg-[#f8fafc] text-[#475569] hover:border-[#0b7a4b]'
                    }`}
                  >
                    Real SÍ
                  </button>
                  <button
                    type="button"
                    data-testid={`duel-actual-${q.id}-no`}
                    onClick={() =>
                      setActualAnswers((prev) => ({ ...prev, [q.id]: 'no' }))
                    }
                    className={`h-7 rounded-md px-2 text-[11px] font-extrabold transition-colors ${
                      real === 'no'
                        ? 'bg-[#dc2626] text-white'
                        : 'border border-[#d6dee8] bg-[#f8fafc] text-[#475569] hover:border-[#dc2626]'
                    }`}
                  >
                    NO
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2f6] pt-4">
          <div className="flex items-center gap-2 text-xs text-[#64748b]">
            <CheckCircle2 className="h-4 w-4 text-[#0b7a4b]" aria-hidden="true" />
            <span className="tabular-nums">
              {answeredCount}/{DUEL_DEFAULT_QUESTIONS.length} respuestas reales marcadas
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActualAnswers({})}
              className="rp-tactile-btn inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#475569]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpiar respuestas</span>
            </button>
            <button
              type="button"
              data-testid="duel-resolve-btn"
              disabled={answeredCount === 0}
              onClick={handleResolveDuel}
              className="rp-cta-shine rp-tactile-btn inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] px-4 text-xs font-extrabold text-white shadow-[0_6px_16px_-6px_rgba(255,90,31,0.65)] disabled:opacity-50"
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resolver duelo y ver ganador</span>
            </button>
          </div>
        </div>
      </section>

      {/* Playful Joke Strip */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <Laugh className="mt-0.5 h-5 w-5 shrink-0 text-[#d97706]" aria-hidden="true" />
          <p
            key={currentJoke.id}
            className="rp-word-flip text-xs font-semibold leading-relaxed text-[#78350f] sm:text-[13px]"
          >
            {currentJoke.text}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setJokeIdx((prev) => prev + 1)}
          className="rp-tactile-btn h-8 shrink-0 rounded-lg border border-amber-300 bg-white px-3 text-xs font-extrabold text-[#92400e] hover:border-[#ff5a1f] hover:text-[#ff5a1f]"
        >
          Otro chiste
        </button>
      </section>

      {/* History */}
      {history.length > 0 && (
        <section className="rounded-2xl border border-[#dce3ec] bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              Historial de duelos ({history.length})
            </h3>
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] hover:text-[#dc2626]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Borrar historial</span>
            </button>
          </div>
          <div className="space-y-2">
            {history.slice(0, 8).map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eef2f6] bg-[#f8fafc] px-3 py-2 text-xs"
              >
                <span className="font-bold text-[#06143d]">{r.listingNote}</span>
                <span className="text-[#475569] tabular-nums">
                  {r.player1Name} {r.p1NetRas >= 0 ? '+' : ''}
                  {r.p1NetRas} RAS · {r.player2Name} {r.p2NetRas >= 0 ? '+' : ''}
                  {r.p2NetRas} RAS
                </span>
                <span className="font-extrabold text-[#ff5a1f]">
                  {r.winner === 'tie'
                    ? 'Empate'
                    : `Ganó ${r.winner === 'p1' ? r.player1Name : r.player2Name}`}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
