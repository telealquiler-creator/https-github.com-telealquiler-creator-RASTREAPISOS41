import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DUEL_DEFAULT_QUESTIONS,
  QMD_JOKES,
  computeDuelLeaderboard,
  evaluateDuelRound,
  pickJokeByMood,
} from './queMeDiraDuel';

test('evaluateDuelRound calculates hits, net RAS and winner accurately', () => {
  const result = evaluateDuelRound({
    id: 'round-1',
    listingNote: 'Piso en Ruzafa 950 €',
    player1Name: 'José',
    player2Name: 'Marta',
    picks1: {
      responde_24h: { prediction: 'si', stake: 20 },
      visita_semana: { prediction: 'si', stake: 25 },
    },
    picks2: {
      responde_24h: { prediction: 'no', stake: 20 },
      visita_semana: { prediction: 'si', stake: 25 },
    },
    actualAnswers: {
      responde_24h: 'si',
      visita_semana: 'si',
    },
  });

  assert.equal(result.p1Hits, 2);
  assert.equal(result.p2Hits, 1);
  assert.equal(result.p1NetRas, 45);
  assert.equal(result.p2NetRas, 5);
  assert.equal(result.winner, 'p1');
  assert.ok(result.verdict.length > 10);
});

test('evaluateDuelRound detects ties cleanly', () => {
  const result = evaluateDuelRound({
    id: 'round-tie',
    listingNote: 'Estudio Benimaclet',
    player1Name: 'José',
    player2Name: 'Lucía',
    picks1: { responde_24h: { prediction: 'si', stake: 20 } },
    picks2: { responde_24h: { prediction: 'si', stake: 20 } },
    actualAnswers: { responde_24h: 'si' },
  });

  assert.equal(result.winner, 'tie');
  assert.equal(result.p1NetRas, 20);
  assert.equal(result.p2NetRas, 20);
});

test('computeDuelLeaderboard summarizes multiple rounds and leader', () => {
  const r1 = evaluateDuelRound({
    id: 'a',
    listingNote: '1',
    player1Name: 'Ana',
    player2Name: 'Luis',
    picks1: { fianza_1_mes: { prediction: 'si', stake: 30 } },
    picks2: { fianza_1_mes: { prediction: 'no', stake: 30 } },
    actualAnswers: { fianza_1_mes: 'no' },
  });
  const r2 = evaluateDuelRound({
    id: 'b',
    listingNote: '2',
    player1Name: 'Ana',
    player2Name: 'Luis',
    picks1: { fianza_1_mes: { prediction: 'no', stake: 40 } },
    picks2: { fianza_1_mes: { prediction: 'no', stake: 10 } },
    actualAnswers: { fianza_1_mes: 'no' },
  });

  const board = computeDuelLeaderboard([r1, r2]);
  assert.equal(board.totalRounds, 2);
  assert.equal(board.p1Wins, 1);
  assert.equal(board.p2Wins, 1);
  assert.equal(board.ties, 0);
  assert.equal(board.p2TotalRas, 40);
  assert.equal(board.p1TotalRas, 10);
  assert.equal(board.leader, 'p2');
});

test('jokes catalog covers all moods and rotates safely', () => {
  assert.ok(DUEL_DEFAULT_QUESTIONS.length >= 5);
  assert.ok(QMD_JOKES.length >= 15);
  const j0 = pickJokeByMood('stats', 0);
  const j1 = pickJokeByMood('stats', 1);
  assert.notEqual(j0.id, j1.id);
  const wrap = pickJokeByMood('win', 99);
  assert.equal(wrap.mood, 'win');
});
