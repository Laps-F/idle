/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/enemyNames.ts
 * O que faz: decide quais nomes de visagem o mapa escreve quando várias se
 * amontoam. De nomes que se cobririam aparece um só, sem piscar: quem já está
 * escrito continua, e só muda quem tem motivo para mudar há algum tempo.
 *
 * Regras:
 *   - O nome do Corpo-Seco aparece sempre.
 *   - Entre dois nomes escritos que se cobrem, fica o mais antigo. O outro só
 *     some depois de coberto por HIDE_SECONDS seguidos.
 *   - Nome escondido só volta com folga (SHOW_GAP) por SHOW_SECONDS seguidos. Se
 *     vários podem voltar, volta o da visagem mais perto da personagem.
 *   - Visagem que acaba de chegar ao mapa já nasce com o nome, se couber.
 *
 * A memória entre quadros fica só no desenho (ExpeditionCanvas.tsx cria uma ao
 * montar o mapa). Nunca vai para o estado do jogo nem para o salvamento. O tempo
 * vem do quadro (o que falta da partida), e não do relógio: pausada, nada muda.
 * Partida nova (o tempo que falta aumenta) começa sem memória.
 *
 * Mapa:
 *   1. Tipos e limites
 *   2. Memória
 *   3. Quem fica escrito
 */

// =============================================================================
// =============================================================================
// T I P O S   E   L I M I T E S

// Um nome no mapa: centro e base do texto, em pixels do mapa (sem a câmera)
export interface NameTag {
  uid: number; // visagem
  x: number;
  y: number;
  width: number;
  isBoss: boolean;
  distance: number; // da visagem até a personagem
}

interface NameState {
  isShown: boolean;
  turn: number; // ordem em que foi escrito: menor, mais antigo
  seconds: number; // há quanto tempo dura o motivo para mudar (coberto, ou livre)
}

// O que o desenho lembra de um quadro para o outro
export interface NameMemory {
  states: Map<number, NameState>;
  secondsLeft: number; // o que faltava da partida no último quadro
  nextTurn: number;
}

// Folga pedida entre dois nomes, em pixels, além da largura deles
interface NameGap {
  side: number;
  height: number; // distância entre as bases dos textos (a letra tem perto de 12)
}

const HIDE_GAP: NameGap = { side: 0, height: 10 };
const SHOW_GAP: NameGap = { side: 16, height: 24 };
const HIDE_SECONDS = 0.3;
const SHOW_SECONDS = 1.5;


// =============================================================================
// =============================================================================
// M E M Ó R I A

// Memória vazia, para o começo de uma partida
export function createNameMemory(): NameMemory {
  return { states: new Map(), secondsLeft: 0, nextTurn: 0 };
}

// Segundos de partida desde o último quadro. Partida nova: esquece tudo.
function advanceMemory(memory: NameMemory, tags: readonly NameTag[], secondsLeft: number): number {
  const elapsed = memory.secondsLeft - secondsLeft;
  memory.secondsLeft = secondsLeft;

  if (elapsed < 0) {
    memory.states.clear();
    return 0;
  }

  const present = new Set(tags.map((tag) => tag.uid));
  for (const uid of memory.states.keys()) {
    if (!present.has(uid)) {
      memory.states.delete(uid);
    }
  }
  return elapsed;
}


// =============================================================================
// =============================================================================
// Q U E M   F I C A   E S C R I T O

/**
 * Escolhe os nomes que aparecem neste quadro.
 *
 * @param memory Memória do desenho. É alterada.
 * @param tags Os nomes de todas as visagens do mapa.
 * @param secondsLeft O que falta da partida neste quadro, em segundos.
 * @returns Os uids das visagens com o nome escrito.
 */
export function pickShownNames(
  memory: NameMemory,
  tags: readonly NameTag[],
  secondsLeft: number,
): Set<number> {
  const elapsed = advanceMemory(memory, tags, secondsLeft);
  const written: NameTag[] = [];

  for (const tag of sortByTurn(memory, tags)) {
    const state = updateName(memory, tag, written, elapsed);

    if (state.isShown) {
      written.push(tag);
    }
  }
  return new Set(written.map((tag) => tag.uid));
}

// O chefe, depois os escritos (do mais antigo para o mais novo), depois os escondidos (da
// visagem mais perto para a mais longe)
function sortByTurn(memory: NameMemory, tags: readonly NameTag[]): NameTag[] {
  const getTurn = (tag: NameTag): number => {
    const state = memory.states.get(tag.uid);
    return tag.isBoss ? -1 : state?.isShown === true ? state.turn : Infinity;
  };
  return [...tags].sort((first, second) => {
    const turns = [getTurn(first), getTurn(second)] as const;
    return turns[0] === turns[1] ? first.distance - second.distance : turns[0] - turns[1];
  });
}

// Conta o tempo do motivo para mudar e troca o nome de estado quando ele dura o bastante
function updateName(
  memory: NameMemory,
  tag: NameTag,
  written: readonly NameTag[],
  elapsed: number,
): NameState {
  const known = memory.states.get(tag.uid);
  const isShown = known?.isShown ?? false;
  const isCovered = written.some((other) => isCovering(other, tag, isShown ? HIDE_GAP : SHOW_GAP));
  const hasReason = !tag.isBoss && (isShown ? isCovered : !isCovered);
  const seconds = hasReason ? (known?.seconds ?? SHOW_SECONDS) + elapsed : 0;
  const isChanging = tag.isBoss ? !isShown : hasReason && seconds >= getPatience(isShown);
  const state = isChanging
    ? { isShown: !isShown, turn: memory.nextTurn, seconds: 0 }
    : { isShown, turn: known?.turn ?? 0, seconds };

  memory.nextTurn += isChanging ? 1 : 0;
  memory.states.set(tag.uid, state);
  return state;
}

function getPatience(isShown: boolean): number {
  return isShown ? HIDE_SECONDS : SHOW_SECONDS;
}

function isCovering(first: NameTag, second: NameTag, gap: NameGap): boolean {
  return (
    Math.abs(first.x - second.x) < (first.width + second.width) / 2 + gap.side &&
    Math.abs(first.y - second.y) < gap.height
  );
}
