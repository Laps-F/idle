/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/keyLessons.test.ts
 * O que faz: testa que tecla a caixa dos controles ensina e quando ela some
 * (src/components/forest/keyLessons.ts), linha por linha da tabela de
 * docs/direcao-arte/01d-mata.md, seção 2. O que ela mostra na tela está em
 * tests/forestSigns.test.tsx.
 *
 * Mapa:
 *   1. Ferramentas
 *   2. O que ainda falta aprender
 *   3. Dentro de uma partida
 */

import { describe, expect, it } from 'vitest';

import { advanceHints, listLessons, startHints } from '../src/components/forest/keyLessons';
import type { HintState } from '../src/components/forest/keyLessons';
import type { LessonFrame } from '../src/store/signSelectors';

// =============================================================================
// =============================================================================
// F E R R A M E N T A S

const NO_LESSONS = {
  games: 0,
  move: 0,
  special: 0,
  details: 0,
  swap: 0,
  detailsShown: 0,
  swapShown: 0,
};

// Parada, sozinha, sem ninguém por perto
const FRAME: LessonFrame = {
  elapsedSeconds: 0,
  isWalking: false,
  specials: 0,
  swaps: 0,
  teamSize: 1,
  isLifeLow: false,
  isSwapReady: true,
  isSpecialReady: true,
  nearestEnemyTiles: Infinity,
  isBusy: false,
};

const OPTIONS = { isSwapEager: true, hasOpenedDetails: false };

// Uma partida que anda de 0,1 em 0,1 segundo
function play(lessons = listLessons('start', NO_LESSONS), options = OPTIONS) {
  let state: HintState = startHints(lessons);
  let frame = FRAME;
  const run = (seconds: number, changes: Partial<LessonFrame> = {}, more = {}) => {
    for (let step = 0; step < Math.round(seconds * 10); step += 1) {
      frame = { ...frame, ...changes, elapsedSeconds: frame.elapsedSeconds + 0.1 };
      state = advanceHints(state, frame, { ...options, ...more });
    }
    return state.slots;
  };
  run(0.1);
  return { run, getState: () => state };
}


// =============================================================================
// =============================================================================
// O   Q U E   A I N D A   F A L T A   A P R E N D E R

describe('o que cada partida ainda ensina', () => {
  it('na primeira, tudo. O que já foi usado bastante não volta', () => {
    const list = (changes: object) => listLessons('start', { ...NO_LESSONS, ...changes });
    expect(list({})).toEqual(['move', 'swap', 'special', 'details']);
    expect(list({ move: 1 })).not.toContain('move');
    expect(list({ special: 1 })).toContain('special');
    expect(list({ special: 2 })).not.toContain('special');
    expect(list({ swap: 1 })).toContain('swap');
    expect(list({ swap: 2 })).not.toContain('swap');
    expect(list({ details: 1 })).not.toContain('details');
    expect(list({ detailsShown: 2 })).toContain('details');
    expect(list({ detailsShown: 3 })).not.toContain('details'); // já viu três vezes
  });

  it('depois de cinco partidas não aparece mais, aprendida ou não', () => {
    expect(listLessons('start', { ...NO_LESSONS, games: 4 })).toHaveLength(4);
    expect(listLessons('start', { ...NO_LESSONS, games: 5 })).toEqual([]);
  });

  it('"Sempre" mostra tudo a quem já sabe, e "Nunca" não mostra nada', () => {
    const veteran = { games: 40, move: 9, special: 9, details: 9, swap: 9 };
    const lessons = { ...NO_LESSONS, ...veteran };
    expect(listLessons('always', lessons)).toHaveLength(4);
    expect(listLessons('never', NO_LESSONS)).toEqual([]);
  });
});


// =============================================================================
// =============================================================================
// D E N T R O   D E   U M A   P A R T I D A

describe('a caixa numa partida', () => {
  it('"Andar" espera a pessoa andar 1,5 s, somando, e nunca some sozinha', () => {
    const { run } = play();
    expect(run(60)).toEqual(['move', null, null]);
    expect(run(1, { isWalking: true })[0]).toBe('move');
    expect(run(5, { isWalking: false })[0]).toBe('move');
    expect(run(0.7, { isWalking: true })).not.toContain('move');
  });

  it('os detalhes entram na vaga de "Andar" e saem em 10 s, ou quando a pessoa abre', () => {
    const { run } = play();
    expect(run(1.8, { isWalking: true })).toEqual(['details', null, null]);
    expect(run(9.5)[0]).toBe('details');
    expect(run(1)).toEqual([null, null, null]);

    const other = play();
    other.run(1.8, { isWalking: true });
    expect(other.run(0.1, {}, { hasOpenedDetails: true })[0]).toBeNull();
  });

  it('o especial só entra pronto e com uma visagem a até 4 ladrilhos. Usado, sai', () => {
    const { run } = play();
    expect(run(1, { nearestEnemyTiles: 4.5 })).not.toContain('special');
    expect(run(1, { nearestEnemyTiles: 3, isSpecialReady: false })).not.toContain('special');
    expect(run(0.1, { isSpecialReady: true })).toEqual(['move', 'special', null]);
    expect(run(19, { nearestEnemyTiles: 9 })[1]).toBe('special'); // não pisca quando ela se afasta
    expect(run(0.1, { specials: 1 })).toEqual(['move', null, null]);
    expect(run(5, { nearestEnemyTiles: 1 })).not.toContain('special'); // e não volta
  });

  it('sem ser usado, o especial sai em 20 s', () => {
    const { run } = play();
    expect(run(19.8, { nearestEnemyTiles: 2 })).toContain('special');
    expect(run(0.5)).not.toContain('special');
  });

  it('a troca não existe para quem saiu só. Na 1ª vez, já entra. Depois, na vida baixa', () => {
    expect(play().run(5)).not.toContain('swap');
    expect(play().run(0.1, { teamSize: 2 })).toEqual(['move', 'swap', null]);

    const later = play(undefined, { ...OPTIONS, isSwapEager: false });
    expect(later.run(5, { teamSize: 2 })).not.toContain('swap');
    expect(later.run(1, { isLifeLow: true, isSwapReady: false })).not.toContain('swap');
    expect(later.run(0.1, { isSwapReady: true })).toContain('swap');
    expect(later.run(15.2)).not.toContain('swap');
  });

  it('quem sai deixa a vaga, e as outras linhas não pulam de lugar', () => {
    const { run } = play();
    const full = run(0.2, { teamSize: 3, nearestEnemyTiles: 2 });
    expect(full).toEqual(['move', 'swap', 'special']);
    expect(run(0.1, { swaps: 1 })).toEqual(['move', null, 'special']);
    expect(run(1.8, { isWalking: true })[2]).toBe('special');
  });

  it('com o Duelo ou uma bênção na tela, nada entra e o tempo de ler não corre', () => {
    const { run, getState } = play(['special']);
    expect(run(5, { nearestEnemyTiles: 2, isBusy: true })).toEqual([null, null, null]);
    run(1, { isBusy: false });
    const before = getState().shownFor.special;
    run(30, { isBusy: true });
    expect(getState().shownFor.special).toBe(before);
    expect(run(1, { isBusy: false })).toContain('special');
  });

  it('o que se usa antes de a linha aparecer também conta como usado', () => {
    const { run, getState } = play();
    run(0.1, { specials: 1 });
    expect(getState().used).toEqual(['special']);
    expect(run(5, { nearestEnemyTiles: 1 })).not.toContain('special');
  });
});
