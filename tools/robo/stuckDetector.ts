/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/stuckDetector.ts
 * O que faz: percebe quando o robô não está saindo do lugar. Duas vigias:
 *
 *   1. Avanço até o alvo: se a distância (pelo mapa de distâncias) até um alvo
 *      parado (pegada, passagem de volta) não cai pelo menos GOAL_MIN_GAIN
 *      ladrilhos em GOAL_STALL_SECONDS, conta um travamento. Quem decide
 *      (tools/robo/brain.ts) deixa esse alvo de lado por um tempo e reavalia,
 *      em vez de insistir no mesmo ponto. O travamento diz a causa provável:
 *      "parede" (empurrou obstáculo boa parte do tempo) ou "perigo" (recuou
 *      das visagens).
 *   2. Parado de vez: se em FREEZE_SECONDS a personagem não sai de um quadrado
 *      de FREEZE_BOX_TILES querendo andar, a partida é marcada como "preso".
 *      Isso é falha do robô, não do jogo, e o relatório separa as duas.
 *
 * No respiro das viradas da mata as duas vigias descansam (restStuckWatch).
 *
 * Também soma o tempo empurrando parede (querendo andar e andando quase nada).
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Vigia do alvo
 *   3. Vigia do movimento
 */

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

export const GOAL_STALL_SECONDS = 4;
export const GOAL_MIN_GAIN = 0.5;
export const FREEZE_SECONDS = 30;
export const FREEZE_BOX_TILES = 1;
const SAMPLE_INTERVAL_SECONDS = 1;
const WALL_PUSH_RATIO = 0.2; // andou menos que isso do esperado: empurrou parede
const WALL_CAUSE_RATIO = 0.5; // metade do tempo empurrando parede: travou na parede

export type StallCause = 'parede' | 'perigo';

export interface StallEvent {
  time: number;
  x: number;
  y: number;
  goal: string; // "pegada 12", "saída"...
  cause: StallCause;
}

export interface StuckTracker {
  goalKey: string | null;
  bestDistance: number;
  lastImprovementAt: number;
  wallPushSinceImprovement: number; // segundos empurrando parede desde o último avanço
  stallEvents: StallEvent[];
  wallPushSeconds: number; // total da partida
  samples: { time: number; x: number; y: number; wanted: boolean }[];
  lastSampleAt: number;
  wantedSinceSample: boolean;
}

export function createStuckTracker(): StuckTracker {
  return {
    goalKey: null,
    bestDistance: Infinity,
    lastImprovementAt: 0,
    wallPushSinceImprovement: 0,
    stallEvents: [],
    wallPushSeconds: 0,
    samples: [],
    lastSampleAt: -Infinity,
    wantedSinceSample: false,
  };
}


// =============================================================================
// =============================================================================
// V I G I A   D O   A L V O

/**
 * Registra a distância até o alvo de agora.
 *
 * @param tracker Vigia (alterada no lugar).
 * @param goalKey Nome do alvo parado, ou null quando o alvo anda (visagem) ou não há alvo.
 * @param distance Distância andando até o alvo, em ladrilhos.
 * @param time Tempo da expedição, em segundos.
 * @param position Onde a personagem está (para registrar onde travou).
 * @returns true se acabou de travar (sem avanço por GOAL_STALL_SECONDS).
 */
export function trackGoalProgress(
  tracker: StuckTracker,
  goalKey: string | null,
  distance: number,
  time: number,
  position: { x: number; y: number },
): boolean {
  if (goalKey !== tracker.goalKey) {
    tracker.goalKey = goalKey;
    tracker.bestDistance = distance;
    tracker.lastImprovementAt = time;
    tracker.wallPushSinceImprovement = 0;
    return false;
  }
  if (goalKey === null) {
    return false;
  }
  if (distance < tracker.bestDistance - GOAL_MIN_GAIN) {
    tracker.bestDistance = distance;
    tracker.lastImprovementAt = time;
    tracker.wallPushSinceImprovement = 0;
    return false;
  }

  const waited = time - tracker.lastImprovementAt;

  if (waited < GOAL_STALL_SECONDS) {
    return false;
  }

  const isWall = tracker.wallPushSinceImprovement >= waited * WALL_CAUSE_RATIO;
  tracker.stallEvents.push({
    time,
    x: position.x,
    y: position.y,
    goal: goalKey,
    cause: isWall ? 'parede' : 'perigo',
  });
  tracker.goalKey = null; // quem decide escolhe outro alvo
  return true;
}


// =============================================================================
// =============================================================================
// V I G I A   D O   M O V I M E N T O

/**
 * Registra um passo andado.
 *
 * @param tracker Vigia (alterada no lugar).
 * @param wanted Se o robô pediu para andar neste passo.
 * @param expected Distância que andaria sem obstáculo (com a lama), em ladrilhos.
 * @param moved Distância andada de verdade.
 * @param seconds Duração do passo.
 * @param time Tempo da expedição depois do passo.
 * @param position Onde a personagem está depois do passo.
 */
export function trackMovement(
  tracker: StuckTracker,
  wanted: boolean,
  expected: number,
  moved: number,
  seconds: number,
  time: number,
  position: { x: number; y: number },
): void {
  if (wanted && moved < expected * WALL_PUSH_RATIO) {
    tracker.wallPushSeconds += seconds;
    tracker.wallPushSinceImprovement += seconds;
  }

  tracker.wantedSinceSample ||= wanted;

  if (time - tracker.lastSampleAt < SAMPLE_INTERVAL_SECONDS) {
    return;
  }

  tracker.samples.push({ time, x: position.x, y: position.y, wanted: tracker.wantedSinceSample });
  tracker.lastSampleAt = time;
  tracker.wantedSinceSample = false;
  tracker.samples = tracker.samples.filter((sample) => time - sample.time <= FREEZE_SECONDS);
}

// Esquece o que viu até agora. No respiro da virada da mata não há o que perseguir, e ficar no
// lugar não é travamento.
export function restStuckWatch(tracker: StuckTracker, time: number): void {
  tracker.samples = [];
  tracker.lastImprovementAt = time;
  tracker.wallPushSinceImprovement = 0;
}

/**
 * Diz se a personagem está parada de vez: em FREEZE_SECONDS inteiros, querendo
 * andar em quase todos, sem sair de um quadrado de FREEZE_BOX_TILES.
 */
export function isFrozen(tracker: StuckTracker, time: number): boolean {
  const { samples } = tracker;
  const first = samples[0];

  if (first === undefined || time - first.time < FREEZE_SECONDS - SAMPLE_INTERVAL_SECONDS) {
    return false;
  }

  const wantedShare = samples.filter((sample) => sample.wanted).length / samples.length;
  const xs = samples.map((sample) => sample.x);
  const ys = samples.map((sample) => sample.y);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  return wantedShare >= 0.8 && Math.hypot(width, height) < FREEZE_BOX_TILES;
}
