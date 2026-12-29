/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/keyLessons.ts
 * O que faz: que tecla a caixa dos controles ensina agora. Cada linha entra na hora em que serve e
 * sai quando a pessoa usa, ou quando já teve tempo de ler. Aprendida, não volta nas outras
 * partidas. A tabela é a de docs/direcao-arte/01d-mata.md, seção 2. O que a pessoa já fez fica no
 * navegador (settings/preferences.ts), e nunca no salvamento.
 *
 * As linhas têm três vagas fixas: quem sai deixa a vaga, e as outras não pulam de lugar enquanto
 * alguém lê. O tempo é o da partida: parado na pausa.
 *
 * Mapa:
 *   1. Números
 *   2. O que ainda falta aprender
 *   3. Um passo
 */

import type { LessonFrame } from '../../store/signSelectors';
import type { KeyHints, KeyLessons } from '../settings/preferences';

// =============================================================================
// =============================================================================
// N Ú M E R O S

export type LessonId = 'move' | 'special' | 'details' | 'swap';

const MAX_GAMES = 5; // depois disso, aprendido ou não, a caixa não aparece
const SLOTS = 3;
const NEAR_TILES = 4; // o especial só se ensina com alguém em quem bater

// Em quantas partidas a pessoa precisa ter usado
const LEARNED_AFTER: Record<LessonId, number> = { move: 1, special: 2, details: 1, swap: 2 };
const DETAILS_MAX_SHOWN = 3; // ou ter visto a linha em tantas

const WALK_SECONDS = 1.5; // andar tanto, somando, já é saber andar
const SHOWN_SECONDS: Record<LessonId, number> = {
  move: Infinity, // só sai quando a pessoa anda
  special: 20,
  details: 10,
  swap: 15,
};


// =============================================================================
// =============================================================================
// O   Q U E   A I N D A   F A L T A   A P R E N D E R

// As linhas que podem aparecer nesta partida. "lessons" é o de antes de ela começar.
export function listLessons(mode: KeyHints, lessons: KeyLessons): LessonId[] {
  const all: LessonId[] = ['move', 'swap', 'special', 'details'];

  if (mode === 'never' || (mode === 'start' && lessons.games >= MAX_GAMES)) {
    return [];
  }
  if (mode === 'always') {
    return all;
  }
  return all.filter(
    (id) =>
      lessons[id] < LEARNED_AFTER[id] &&
      (id !== 'details' || lessons.detailsShown < DETAILS_MAX_SHOWN),
  );
}


// =============================================================================
// =============================================================================
// U M   P A S S O

export interface HintState {
  slots: readonly (LessonId | null)[];
  pending: readonly LessonId[]; // as que ainda podem entrar nesta partida
  shownFor: Readonly<Partial<Record<LessonId, number>>>; // segundos à vista
  walkedSeconds: number;
  used: readonly LessonId[]; // o que a pessoa já usou nesta partida, com a linha à vista ou não
  last: LessonFrame | null; // o passo de antes, para saber o que mudou
}

export function startHints(pending: readonly LessonId[]): HintState {
  return {
    slots: Array.from({ length: SLOTS }, () => null),
    pending,
    shownFor: {},
    walkedSeconds: 0,
    used: [],
    last: null,
  };
}

/**
 * A caixa depois de um passo da partida.
 *
 * @param state A caixa agora. Não é alterada.
 * @param frame A partida agora.
 * @param options isSwapEager: a troca aparece já ao entrar, e não só com a vida baixa.
 *   hasOpenedDetails: a pessoa abriu os detalhes nesta partida.
 */
export function advanceHints(
  state: HintState,
  frame: LessonFrame,
  options: { isSwapEager: boolean; hasOpenedDetails: boolean },
): HintState {
  const seconds = Math.max(0, frame.elapsedSeconds - (state.last?.elapsedSeconds ?? 0));
  const walkedSeconds = state.walkedSeconds + (frame.isWalking ? seconds : 0);
  const used = listUsed(state, frame, walkedSeconds, options.hasOpenedDetails);

  const shownFor = { ...state.shownFor };
  const slots = state.slots.map((id) => {
    if (id === null) {
      return null;
    }
    // Com o Duelo ou uma bênção na tela a caixa some, e ninguém está lendo
    shownFor[id] = (shownFor[id] ?? 0) + (frame.isBusy ? 0 : seconds);
    return used.includes(id) || shownFor[id] >= SHOWN_SECONDS[id] ? null : id;
  });

  let pending = state.pending.filter((id) => !used.includes(id));
  for (const id of pending) {
    const free = slots.indexOf(null);
    // A vaga de quem acabou de sair só abre no passo seguinte: dá tempo de a linha sumir
    const isFree = free >= 0 && state.slots[free] === null;
    if (isFree && !frame.isBusy && isTime(id, frame, used, options.isSwapEager)) {
      slots[free] = id;
      shownFor[id] = 0;
      pending = pending.filter((other) => other !== id);
    }
  }
  return { slots, pending, shownFor, walkedSeconds, used, last: frame };
}

function listUsed(
  { used, last }: HintState,
  frame: LessonFrame,
  walkedSeconds: number,
  hasOpenedDetails: boolean,
): readonly LessonId[] {
  const now: Record<LessonId, boolean> = {
    move: walkedSeconds >= WALK_SECONDS,
    special: frame.specials > (last?.specials ?? frame.specials),
    details: hasOpenedDetails,
    swap: frame.swaps > (last?.swaps ?? frame.swaps),
  };
  const fresh = (Object.keys(now) as LessonId[]).filter((id) => now[id] && !used.includes(id));
  return fresh.length === 0 ? used : [...used, ...fresh];
}

// Se é a hora de ensinar isto
function isTime(
  id: LessonId,
  frame: LessonFrame,
  used: readonly LessonId[],
  isSwapEager: boolean,
): boolean {
  switch (id) {
    case 'move':
      return true;
    case 'special':
      return frame.isSpecialReady && frame.nearestEnemyTiles <= NEAR_TILES;
    case 'details':
      return used.includes('move'); // entra na vaga de "Andar"
    case 'swap':
      return frame.teamSize > 1 && (isSwapEager || (frame.isLifeLow && frame.isSwapReady));
  }
}
