export type DuelMood = 'stats' | 'win' | 'loss' | 'tie' | 'ghosting';

export interface QueMeDiraJoke {
  id: string;
  mood: DuelMood;
  text: string;
}

export const QMD_JOKES: ReadonlyArray<QueMeDiraJoke> = [
  {
    id: 's1',
    mood: 'stats',
    text: '«Piso acogedor con encanto»: traducción oficial al castellano → la cama entra plegada y el horno está en el balcón.',
  },
  {
    id: 's2',
    mood: 'stats',
    text: 'Tus estadísticas suben más rápido que el alquiler en agosto cuando ponen «recién pintado».',
  },
  {
    id: 's3',
    mood: 'stats',
    text: 'El propietario dijo «tiene mucha luz natural». Confirmado: al techo le faltaba una teja.',
  },
  {
    id: 's4',
    mood: 'stats',
    text: '«A 5 minutos del centro»: si eres atleta olímpico y llevas patinete eléctrico con turbo.',
  },
  {
    id: 's5',
    mood: 'stats',
    text: 'Si aciertas 3 de 3 seguidas en el duelo, oficialmente te pueden contratar como vidente inmobiliario.',
  },
  {
    id: 's6',
    mood: 'stats',
    text: 'El anuncio ponía «electrodomésticos nuevos». Eran nuevos... en las Olimpiadas de Barcelona 92.',
  },
  {
    id: 's7',
    mood: 'stats',
    text: 'Tu intuición está más afinada que el filtro de «solo particulares» en hora punta.',
  },
  {
    id: 's8',
    mood: 'stats',
    text: '«Cocina americana»: es decir, puedes freír croquetas desde la almohada sin levantarte.',
  },
  {
    id: 'w1',
    mood: 'win',
    text: '¡Vaya lectura de mente! Ni el portero del bloque sabe tanto como tú.',
  },
  {
    id: 'w2',
    mood: 'win',
    text: '¡Victoria limpia! El rival se ha quedado mirando el gotelé en silencio.',
  },
  {
    id: 'w3',
    mood: 'win',
    text: '¡Pleno de RAS! Hoy te mereces piso con terraza, ascensor y vecinos sordos.',
  },
  {
    id: 'l1',
    mood: 'loss',
    text: 'Tranquilo, buscar piso en España curte el carácter. Revancha y a recuperar esos RAS.',
  },
  {
    id: 'l2',
    mood: 'loss',
    text: 'Ni tan mal: al menos no has pagado dos meses de fianza por un trastero con ventana.',
  },
  {
    id: 't1',
    mood: 'tie',
    text: '¡Empate técnico! Dos cerebros inmobiliarios compartiendo una misma sospecha sobre el casero.',
  },
  {
    id: 't2',
    mood: 'tie',
    text: 'Empate clavado. Toca desempate apostando si el «disponible ya» significa hoy o en 2028.',
  },
  {
    id: 'g1',
    mood: 'ghosting',
    text: 'Doble check azul y silencio absoluto… eso en estadísticas puntúa como «arte dramático».',
  },
  {
    id: 'g2',
    mood: 'ghosting',
    text: 'Si el casero tarda más de 48h en responder, manda otro saludo: igual está contando los muebles.',
  },
  {
    id: 'g3',
    mood: 'ghosting',
    text: '«Ahora te confirmo» es el equivalente inmobiliario a «ya si eso nos llamamos».',
  },
];

export function pickJokeByMood(mood: DuelMood, index = 0): QueMeDiraJoke {
  const pool = QMD_JOKES.filter((j) => j.mood === mood);
  const safePool = pool.length > 0 ? pool : QMD_JOKES;
  const safeIndex = Math.abs(Math.floor(index)) % safePool.length;
  return safePool[safeIndex];
}

export interface DuelQuestion {
  id: string;
  label: string;
  defaultStake: number;
}

export const DUEL_DEFAULT_QUESTIONS: ReadonlyArray<DuelQuestion> = [
  { id: 'responde_24h', label: '¿Responderá en menos de 24 horas?', defaultStake: 20 },
  { id: 'visita_semana', label: '¿Se podrá visitar esta misma semana?', defaultStake: 25 },
  { id: 'fianza_1_mes', label: '¿Pedirá solo 1 mes de fianza?', defaultStake: 30 },
  { id: 'admite_mascotas', label: '¿Admite mascotas o perfil flexible?', defaultStake: 20 },
  { id: 'sin_comision', label: '¿Confirma trato directo sin comisión?', defaultStake: 25 },
];

export type DuelBinary = 'si' | 'no';

export interface DuelPick {
  prediction: DuelBinary;
  stake: number;
}

export interface DuelRoundResult {
  id: string;
  createdAt: string;
  listingNote: string;
  player1Name: string;
  player2Name: string;
  picks1: Record<string, DuelPick>;
  picks2: Record<string, DuelPick>;
  actualAnswers: Record<string, DuelBinary>;
  p1Hits: number;
  p2Hits: number;
  p1NetRas: number;
  p2NetRas: number;
  winner: 'p1' | 'p2' | 'tie';
  verdict: string;
}

export interface DuelRoundInput {
  id: string;
  listingNote: string;
  player1Name: string;
  player2Name: string;
  picks1: Record<string, DuelPick>;
  picks2: Record<string, DuelPick>;
  actualAnswers: Record<string, DuelBinary>;
  createdAt?: string;
}

export function evaluateDuelRound(input: DuelRoundInput): DuelRoundResult {
  let p1Hits = 0;
  let p2Hits = 0;
  let p1NetRas = 0;
  let p2NetRas = 0;

  for (const [qId, actual] of Object.entries(input.actualAnswers)) {
    const pick1 = input.picks1[qId];
    if (pick1 && pick1.stake > 0) {
      if (pick1.prediction === actual) {
        p1Hits += 1;
        p1NetRas += pick1.stake;
      } else {
        p1NetRas -= pick1.stake;
      }
    }
    const pick2 = input.picks2[qId];
    if (pick2 && pick2.stake > 0) {
      if (pick2.prediction === actual) {
        p2Hits += 1;
        p2NetRas += pick2.stake;
      } else {
        p2NetRas -= pick2.stake;
      }
    }
  }

  let winner: 'p1' | 'p2' | 'tie' = 'tie';
  if (p1NetRas > p2NetRas) winner = 'p1';
  else if (p2NetRas > p1NetRas) winner = 'p2';
  else if (p1Hits > p2Hits) winner = 'p1';
  else if (p2Hits > p1Hits) winner = 'p2';

  const mood: DuelMood = winner === 'tie' ? 'tie' : 'win';
  const verdictJoke = pickJokeByMood(
    mood,
    input.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  );

  return {
    id: input.id,
    createdAt: input.createdAt ?? new Date().toISOString(),
    listingNote: input.listingNote.trim() || 'Anuncio sin nota',
    player1Name: input.player1Name.trim() || 'Jugador 1',
    player2Name: input.player2Name.trim() || 'Jugador 2',
    picks1: input.picks1,
    picks2: input.picks2,
    actualAnswers: input.actualAnswers,
    p1Hits,
    p2Hits,
    p1NetRas,
    p2NetRas,
    winner,
    verdict: verdictJoke.text,
  };
}

export interface DuelLeaderboard {
  totalRounds: number;
  p1Wins: number;
  p2Wins: number;
  ties: number;
  p1TotalRas: number;
  p2TotalRas: number;
  leader: 'p1' | 'p2' | 'tie';
}

export function computeDuelLeaderboard(history: DuelRoundResult[]): DuelLeaderboard {
  let p1Wins = 0;
  let p2Wins = 0;
  let ties = 0;
  let p1TotalRas = 0;
  let p2TotalRas = 0;

  for (const r of history) {
    if (r.winner === 'p1') p1Wins += 1;
    else if (r.winner === 'p2') p2Wins += 1;
    else ties += 1;
    p1TotalRas += r.p1NetRas;
    p2TotalRas += r.p2NetRas;
  }

  let leader: 'p1' | 'p2' | 'tie' = 'tie';
  if (p1Wins > p2Wins) leader = 'p1';
  else if (p2Wins > p1Wins) leader = 'p2';
  else if (p1TotalRas > p2TotalRas) leader = 'p1';
  else if (p2TotalRas > p1TotalRas) leader = 'p2';

  return {
    totalRounds: history.length,
    p1Wins,
    p2Wins,
    ties,
    p1TotalRas,
    p2TotalRas,
    leader,
  };
}

export const DUEL_STORAGE_KEY = 'rp_qmd_duel_history_v1';

export function loadDuelHistory(): DuelRoundResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DUEL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDuelHistory(history: DuelRoundResult[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DUEL_STORAGE_KEY, JSON.stringify(history.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}
