/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/figureMotion.ts
 * O que faz: dá vida às figuras do mapa. Compara cada quadro com o anterior e diz,
 * de cada figura, para que lado ela olha, se está andando, em que ponto do passo
 * está e se acabou de levar um golpe. Quem pinta é figurePainter.ts.
 *
 * Regras:
 *   - A figura vira quando anda mais de TURN_TILES para o outro lado. Um tremor de um
 *     lado para o outro não vira ninguém.
 *   - Quem aparece no mapa já nasce olhando para o lado pedido (as visagens, para a
 *     personagem).
 *   - O passo conta distância, e não tempo: quem anda devagar balança devagar.
 *   - Um salto grande de um quadro para o outro (a Neblina reaparecendo) não é passo.
 *   - Vida que baixou desde o quadro anterior: a figura clareia por HIT_SECONDS.
 *
 * A memória fica só no desenho (ExpeditionCanvas.tsx cria uma ao montar o mapa).
 * Nunca vai para o estado do jogo nem para o salvamento. O tempo é o da partida, e
 * não o do relógio: pausada, ninguém se mexe. Partida nova começa sem memória.
 *
 * Mapa:
 *   1. Tipos e limites
 *   2. Memória
 *   3. Leitura de um quadro
 */

// =============================================================================
// =============================================================================
// T I P O S   E   L I M I T E S

const TURN_TILES = 0.12; // quanto andar para o outro lado até a figura virar
const STEP_TILES = 0.55; // distância de um passo
const TELEPORT_TILES = 1; // num quadro só, mais que isto não é andar
const REST_SECONDS = 0.12; // parada há mais que isto, a figura para de balançar
const HIT_SECONDS = 0.12;

// O que se sabe de uma figura neste quadro
export interface FigurePoint {
  key: number; // número da visagem (uid), ou PLAYER_KEY
  x: number; // em ladrilhos
  y: number;
  hpFraction: number; // de 0 a 1
  startFacing: 1 | -1; // para onde olha ao aparecer: 1 é a direita
}

// Como pintar uma figura neste quadro
export interface FigurePose {
  facing: 1 | -1;
  isMoving: boolean;
  steps: number; // passos dados até aqui, com a fração do passo atual
  isHit: boolean; // levou golpe agora há pouco
}

interface FigureState extends FigurePose {
  x: number;
  y: number;
  hpFraction: number;
  drift: number; // quanto andou para o lado contrário ao que olha
  restSeconds: number;
  hitSeconds: number;
}

export interface MotionMemory {
  states: Map<number, FigureState>;
  secondsLeft: number; // o que faltava da partida no último quadro
}

// Chave de quem está em campo (as visagens usam o uid, sempre maior que zero)
export const PLAYER_KEY = 0;


// =============================================================================
// =============================================================================
// M E M Ó R I A

// Memória vazia, para o começo de uma partida
export function createMotionMemory(): MotionMemory {
  return { states: new Map(), secondsLeft: 0 };
}

// Segundos de partida desde o último quadro. Partida nova: esquece tudo.
function advanceMemory(memory: MotionMemory, secondsLeft: number): number {
  const elapsed = memory.secondsLeft - secondsLeft;
  memory.secondsLeft = secondsLeft;

  if (elapsed < 0) {
    memory.states.clear();
    return 0;
  }
  return elapsed;
}

// Figura que acabou de aparecer
function createState(point: FigurePoint): FigureState {
  return {
    x: point.x,
    y: point.y,
    hpFraction: point.hpFraction,
    facing: point.startFacing,
    isMoving: false,
    steps: 0,
    isHit: false,
    drift: 0,
    restSeconds: REST_SECONDS,
    hitSeconds: 0,
  };
}


// =============================================================================
// =============================================================================
// L E I T U R A   D E   U M   Q U A D R O

/**
 * Para que lado cada figura olha e como ela está se mexendo neste quadro.
 *
 * @param memory Memória do desenho. É alterada: quem saiu do mapa é esquecido.
 * @param points Todas as figuras do mapa neste quadro.
 * @param secondsLeft O que falta da partida neste quadro, em segundos.
 * @returns A pose de cada figura, pela chave dela.
 */
export function readFigurePoses(
  memory: MotionMemory,
  points: readonly FigurePoint[],
  secondsLeft: number,
): ReadonlyMap<number, FigurePose> {
  const elapsed = advanceMemory(memory, secondsLeft);
  const states = new Map<number, FigureState>();

  for (const point of points) {
    const known = memory.states.get(point.key);
    states.set(point.key, known === undefined ? createState(point) : move(known, point, elapsed));
  }
  memory.states = states;
  return states;
}

// O estado de uma figura depois de andar até o ponto novo
function move(state: FigureState, point: FigurePoint, elapsed: number): FigureState {
  const stepX = point.x - state.x;
  const length = Math.hypot(stepX, point.y - state.y);
  const isStep = length > 0 && length <= TELEPORT_TILES;
  const restSeconds = isStep ? 0 : state.restSeconds + elapsed;
  const hitSeconds =
    point.hpFraction < state.hpFraction ? HIT_SECONDS : Math.max(0, state.hitSeconds - elapsed);

  return {
    ...turn(state, isStep ? stepX : 0),
    x: point.x,
    y: point.y,
    hpFraction: point.hpFraction,
    isMoving: restSeconds < REST_SECONDS,
    steps: state.steps + (isStep ? length / STEP_TILES : 0),
    restSeconds,
    hitSeconds,
    isHit: hitSeconds > 0,
  };
}

// Vira a figura quando ela já andou o bastante para o outro lado
function turn(state: FigureState, stepX: number): FigureState {
  const drift = Math.max(0, state.drift - stepX * state.facing);

  if (drift < TURN_TILES) {
    return { ...state, drift };
  }
  return { ...state, drift: 0, facing: state.facing === 1 ? -1 : 1 };
}
