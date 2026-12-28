/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/steering.ts
 * O que faz: escolhe para onde o robô anda agora. Testa 16 direções e ficar
 * parado. Para cada uma, prevê onde a personagem estaria nos próximos 0,5 s
 * (com a mesma colisão do motor) e onde cada visagem estaria (perseguindo,
 * investindo, avisando que vai investir), e dá uma nota:
 *
 *   nota = avanço até o alvo (pelo mapa de distâncias)
 *        - perigo (encostadas e investidas previstas, pesadas pelo dano)
 *        - lama, parede e canto apertado
 *        - perigo marcado no chão pela virada da mata (faixa da Mula, linha do Estouro)
 *        + um pouco de inércia (para não tremer)
 *
 * A direção de nota maior ganha. É isso que faz o robô desviar da investida
 * (sair da linha) e recuar quando cercado, sem deixar de andar até o alvo.
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Escolher a direção
 *   3. Prever a personagem
 *   4. Prever as visagens e o perigo
 */

import { BALANCE } from '../../src/data/balance';
import { ENEMY_BEHAVIORS } from '../../src/data/enemyBehaviors';
import { getDistanceToSegment, isInRect, isWalkablePosition } from '../../src/domain/sceneGeometry';
import type { SceneMudPool } from '../../src/domain/types';
import { getPathDistance, isOpenTile, toTile } from './navigation';
import type { NavGrid } from './navigation';
import type { SceneReading, Threat } from './sceneReader';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

// Alvo da navegação: o mapa de distâncias até ele e quanto vale avançar
export interface SteeringGoal {
  field: Float64Array | null; // null: sem alvo, só se proteger
  weight: number; // peso do avanço (1: normal; 0: parado no lugar)
  allowExit: boolean; // true só quando o robô quer sair pela passagem
}

// Pesos que mudam de um perfil para outro (tools/robo/profiles.ts)
export interface SteeringWeights {
  danger: number; // peso do perigo
  hurtCaution: number; // quanto o perigo pesa mais com a vida baixa (0: nada)
  openness: number; // peso de evitar canto apertado com visagem perto
}

export interface SteeringChoice {
  moveX: number;
  moveY: number;
  danger: number; // perigo previsto na direção escolhida
  expectedProgress: number; // avanço previsto até o alvo, em ladrilhos (negativo: recuo)
}

const DIRECTION_COUNT = 16;
const SAMPLE_TIMES = [0.15, 0.3, 0.5]; // instantes previstos, em segundos
const SUBSTEP_SECONDS = 0.05; // passo da previsão (o mesmo do motor)
const SAFE_GAP = 0.15; // folga além do alcance da encostada
const FALLOFF = 0.6; // quanto o perigo cai a cada ladrilho de distância
const WALL_PENALTY = 0.3;
const MUD_WEIGHT = 0.6;
const INERTIA = 0.06;
const OPENNESS_RADIUS = 2; // quadrado de 5 × 5 ladrilhos
const HAZARD_PENALTY = 1.5; // acabar o passo num perigo marcado no chão (Mula, Estouro)
export const HAZARD_MARGIN = 0.3; // folga em volta do perigo marcado, em ladrilhos

// Direções testadas: 16 em volta e parado
const DIRECTIONS: readonly { x: number; y: number }[] = [
  { x: 0, y: 0 },
  ...Array.from({ length: DIRECTION_COUNT }, (_, index) => {
    const angle = (index / DIRECTION_COUNT) * Math.PI * 2;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  }),
];


// =============================================================================
// =============================================================================
// E S C O L H E R   A   D I R E Ç Ã O

/**
 * Escolhe a direção de maior nota.
 *
 * @param reading Leitura da partida (tools/robo/sceneReader.ts).
 * @param grid Grade do mapa.
 * @param goal Alvo da navegação.
 * @param weights Pesos do perfil.
 * @param previous Direção do passo anterior (para a inércia).
 * @returns A direção (tamanho 1, ou zero para parar), o perigo e o avanço previstos.
 */
export function chooseDirection(
  reading: SceneReading,
  grid: NavGrid,
  goal: SteeringGoal,
  weights: SteeringWeights,
  previous: { x: number; y: number },
): SteeringChoice {
  const start = reading.player;
  const startDistance =
    goal.field === null ? Infinity : getPathDistance(grid, goal.field, start.x, start.y);
  const hurt = 1 + (1 - reading.player.hpFraction) * weights.hurtCaution;
  let best: SteeringChoice = { moveX: 0, moveY: 0, danger: Infinity, expectedProgress: 0 };
  let bestScore = -Infinity;

  for (const direction of DIRECTIONS) {
    const { points: path, passesExit } = predictPlayer(reading, direction);

    if (!goal.allowExit && passesExit) {
      continue;
    }

    const last = path[path.length - 1] ?? start;
    const danger = SAMPLE_TIMES.reduce(
      (sum, time, index) => sum + getDangerAt(reading, path, index, time),
      0,
    );
    const progress = getProgress(grid, goal, startDistance, last);
    const expected = reading.playerSpeed * (SAMPLE_TIMES[SAMPLE_TIMES.length - 1] ?? 0.5);
    const moved = Math.hypot(last.x - start.x, last.y - start.y);
    const isPushingWall = (direction.x !== 0 || direction.y !== 0) && moved < expected * 0.4;
    const crowd = reading.threats.filter((threat) => threat.distance < 3).length;
    const score =
      goal.weight * (progress / Math.max(expected, 1e-6)) -
      weights.danger * hurt * danger -
      (isPushingWall ? WALL_PENALTY : 0) -
      MUD_WEIGHT * getMudSlowdown(reading.mudPools, last) -
      (isInHazard(reading, last) ? HAZARD_PENALTY : 0) -
      weights.openness * Math.min(crowd, 4) * (1 - getOpenness(grid, last)) +
      INERTIA * (direction.x * previous.x + direction.y * previous.y);

    if (score > bestScore) {
      bestScore = score;
      best = { moveX: direction.x, moveY: direction.y, danger, expectedProgress: progress };
    }
  }

  return best;
}

// Quanto a distância até o alvo caiu (ladrilhos). Sem alvo ou sem caminho: zero.
function getProgress(
  grid: NavGrid,
  goal: SteeringGoal,
  startDistance: number,
  end: { x: number; y: number },
): number {
  if (goal.field === null || !Number.isFinite(startDistance)) {
    return 0;
  }
  const endDistance = getPathDistance(grid, goal.field, end.x, end.y);
  return Number.isFinite(endDistance) ? startDistance - endDistance : -1;
}

// O ponto está num perigo marcado no chão (faixa da Mula, linha do Estouro, marca da Cerração,
// linha travada, varrida e raízes do Corpo-Seco), com folga
export function isInHazard(reading: SceneReading, point: { x: number; y: number }): boolean {
  return reading.hazards.some(({ rect, circle, line }) => {
    if (line !== undefined) {
      return getDistanceToSegment(point, line.from, line.to) <= line.radius + HAZARD_MARGIN;
    }
    return circle === undefined
      ? isInRect(point, rect, HAZARD_MARGIN)
      : Math.hypot(point.x - circle.x, point.y - circle.y) <= circle.radius + HAZARD_MARGIN;
  });
}

// O ponto está no ladrilho da passagem de volta (pisar nela termina a expedição)
function isOnExit(reading: SceneReading, point: { x: number; y: number }): boolean {
  const tile = toTile(point.x, point.y);
  return tile.column === reading.exit.x && tile.row === reading.exit.y;
}

// Fração de ladrilhos abertos num quadrado em volta (1: campo aberto; perto de 0: canto)
function getOpenness(grid: NavGrid, point: { x: number; y: number }): number {
  const { column, row } = toTile(point.x, point.y);
  let open = 0;
  let total = 0;

  for (let dy = -OPENNESS_RADIUS; dy <= OPENNESS_RADIUS; dy += 1) {
    for (let dx = -OPENNESS_RADIUS; dx <= OPENNESS_RADIUS; dx += 1) {
      total += 1;
      open += isOpenTile(grid, column + dx, row + dy) ? 1 : 0;
    }
  }
  return open / total;
}


// =============================================================================
// =============================================================================
// P R E V E R   A   P E R S O N A G E M

/**
 * Onde a personagem estaria em cada instante de SAMPLE_TIMES andando nesta direção.
 * Usa a mesma regra do motor: passos de 0,05 s, cada eixo conferido sozinho (desliza
 * na parede), e a lama deixa mais devagar.
 *
 * @returns Os pontos previstos e se algum passo no meio do caminho pisa na passagem de
 *          volta. O motor confere a passagem a cada passo de 0,05 s, então conferir só
 *          os instantes de SAMPLE_TIMES deixaria passar quem corta a quina dela.
 */
export function predictPlayer(
  reading: SceneReading,
  direction: { x: number; y: number },
): { points: { x: number; y: number }[]; passesExit: boolean } {
  const points: { x: number; y: number }[] = [];
  let x = reading.player.x;
  let y = reading.player.y;
  let time = 0;
  let passesExit = false;

  for (const sampleTime of SAMPLE_TIMES) {
    while (time < sampleTime - 1e-9) {
      const step = Math.min(SUBSTEP_SECONDS, sampleTime - time);
      const speed = reading.playerSpeed * (1 - getMudSlowdown(reading.mudPools, { x, y }));
      const nextX = x + direction.x * speed * step;
      const nextY = y + direction.y * speed * step;

      if (direction.x !== 0 && isWalkablePosition(reading.map, nextX, y)) {
        x = nextX;
      }
      if (direction.y !== 0 && isWalkablePosition(reading.map, x, nextY)) {
        y = nextY;
      }
      passesExit ||= isOnExit(reading, { x, y });
      time += step;
    }
    points.push({ x, y });
  }

  return { points, passesExit };
}

// Quanto a lama tira da velocidade neste ponto (0: nada; 0,45: poça de 55%)
function getMudSlowdown(pools: readonly SceneMudPool[], point: { x: number; y: number }): number {
  let slowdown = 0;

  for (const pool of pools) {
    if (Math.hypot(pool.x - point.x, pool.y - point.y) <= pool.radius) {
      slowdown = Math.max(slowdown, 1 - pool.slowMultiplier);
    }
  }
  return slowdown;
}


// =============================================================================
// =============================================================================
// P R E V E R   A S   V I S A G E N S   E   O   P E R I G O

/**
 * Perigo num instante previsto: soma, para cada visagem que pode bater, o dano da
 * encostada vezes o quanto ela estaria perto. Investida que passaria pela personagem
 * conta como encostada certa.
 *
 * @param path Posições previstas da personagem (uma por instante de SAMPLE_TIMES).
 * @param index Posição do instante em SAMPLE_TIMES.
 * @param time Instante, em segundos a partir de agora.
 */
export function getDangerAt(
  reading: SceneReading,
  path: readonly { x: number; y: number }[],
  index: number,
  time: number,
): number {
  const player = path[index];

  if (player === undefined || reading.player.invulnerableSeconds > time) {
    return 0;
  }

  let danger = 0;

  for (const threat of reading.threats) {
    if (threat.distance > 8 || ['fading', 'wandering', 'harmless'].includes(threat.phase)) {
      continue;
    }

    const weight = Math.max(threat.hitFraction, 0.02) * (threat.hitCooldown > time ? 0.25 : 1);
    const position = predictThreat(reading, threat, path, time);
    const gap = Math.hypot(position.x - player.x, position.y - player.y);
    danger += weight * getProximity(gap);

    const dash = getDashSegment(reading, threat, path, time);
    if (dash !== null && getDistanceToSegment(player, dash.from, dash.to) <= reachOf()) {
      danger += weight * 2;
    }
  }

  return danger;
}

// 1 encostando; cai rápido com a distância
function getProximity(gap: number): number {
  const reach = reachOf();
  return gap <= reach ? 1 : Math.exp(-(gap - reach) / FALLOFF);
}

// Distância entre centros em que a encostada pega, com folga
function reachOf(): number {
  return BALANCE.enemyContactRange + SAFE_GAP;
}

// Onde a visagem estaria no instante "time". Quem contorna vai até o ponto do caminho (detour) e
// para nele: a previsão é curta.
function predictThreat(
  reading: SceneReading,
  threat: Threat,
  path: readonly { x: number; y: number }[],
  time: number,
): { x: number; y: number } {
  const dash = getDashSegment(reading, threat, path, time);

  if (dash !== null) {
    return dash.to;
  }
  if (threat.phase === 'chargeWindup') {
    return { x: threat.x, y: threat.y }; // parada avisando
  }

  // Persegue o ponto onde a personagem estaria, parando ao encostar. Do outro lado de uma árvore
  // ou da água, vem contornando.
  const player = path[Math.min(path.length - 1, SAMPLE_TIMES.indexOf(time))] ?? reading.player;
  const target = threat.detour ?? player;
  const gap = Math.hypot(target.x - threat.x, target.y - threat.y);
  const room = Math.max(0, threat.detour === null ? gap - BALANCE.enemyContactRange * 0.8 : gap);
  const travel = Math.min(threat.chaseSpeed * time, room);
  if (gap <= 1e-9) {
    return { x: threat.x, y: threat.y };
  }
  return {
    x: threat.x + ((target.x - threat.x) / gap) * travel,
    y: threat.y + ((target.y - threat.y) / gap) * travel,
  };
}

/**
 * Trecho da investida percorrido até o instante "time", ou null se a visagem não
 * estiver investindo nesse instante. Na investida em curso a direção é conhecida.
 * Durante o aviso, a investida sai no fim dele na direção de onde a personagem
 * estaria (por isso continuar andando tira a personagem da linha).
 */
function getDashSegment(
  reading: SceneReading,
  threat: Threat,
  path: readonly { x: number; y: number }[],
  time: number,
): { from: { x: number; y: number }; to: { x: number; y: number } } | null {
  if (threat.phase === 'dashing') {
    const travel = Math.min(threat.dashLeft, threat.dashSpeed * time);
    return {
      from: { x: threat.x, y: threat.y },
      to: { x: threat.x + threat.dashX * travel, y: threat.y + threat.dashY * travel },
    };
  }

  const behavior = ENEMY_BEHAVIORS[threat.enemyId];

  const isAfterWindup = time > threat.phaseSeconds;
  if (threat.phase !== 'chargeWindup' || behavior?.kind !== 'charge' || !isAfterWindup) {
    return null;
  }

  // Fila do Estouro: o rumo já está decidido, ande a personagem para onde andar
  if (threat.fixedDash !== null) {
    const { directionX, directionY, distance } = threat.fixedDash;
    const run = Math.min(distance, threat.dashSpeed * (time - threat.phaseSeconds));
    return {
      from: { x: threat.x, y: threat.y },
      to: { x: threat.x + directionX * run, y: threat.y + directionY * run },
    };
  }

  // Onde a personagem estaria no fim do aviso: o instante previsto mais perto dele
  const aimIndex = SAMPLE_TIMES.findIndex((sample) => sample >= threat.phaseSeconds);
  const aim = aimIndex < 0 ? reading.player : (path[aimIndex] ?? reading.player);
  const gap = Math.hypot(aim.x - threat.x, aim.y - threat.y);

  if (gap <= 1e-9) {
    return null;
  }

  const travel = Math.min(behavior.maxDistance, threat.dashSpeed * (time - threat.phaseSeconds));
  const directionX = (aim.x - threat.x) / gap;
  const directionY = (aim.y - threat.y) / gap;
  return {
    from: { x: threat.x, y: threat.y },
    to: { x: threat.x + directionX * travel, y: threat.y + directionY * travel },
  };
}
