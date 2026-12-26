/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionForestTurns.ts
 * O que faz: cada virada da mata: o que chega e onde (arrive) e o que acontece enquanto ela
 * dura (update). As fases, a hora e quantas visagens chegam ficam em
 * src/domain/expeditionForest.ts. Os números, em src/data/forestTurns.ts.
 *
 * As viradas:
 *   - Estouro: uma fila de Vultos na borda da tela, do lado com mais caminho livre até a
 *     personagem. Todos avisam juntos e correm paralelos. Param em árvore e água: a árvore é
 *     o abrigo. Depois são Vultos comuns. O lugar da fila que não cabe fica vazio. Com o mapa
 *     perto do teto, a fila passa um pouco dele para não sair com menos de minLine.
 *   - Cerração: só Neblinas. Em vez de cada uma sumir quando quer, até maxMarks somem na mesma
 *     hora, algumas vezes. A névoa da tela é só leitura (src/store/forestSelectors.ts).
 *   - Atoleiro: Assombros, com mais poças de lama. Os limites da lama ficam em
 *     src/domain/expeditionEnemies.ts (leavesWayOut).
 *   - Mula sem cabeça: as visagens do mapa voltam, e a Mula atravessa
 *     (src/domain/expeditionMule.ts).
 *   - Botija: as visagens do mapa voltam, e uma luz foge com um prêmio
 *     (src/domain/expeditionBotija.ts). É a única sem tocos.
 *
 * Quem chega vem com a fração de vida de quem se recolheu (restoreHp), nunca a menos de
 * minPlayerDistance da personagem nem em árvore ou água. Quem não couber fica recolhido e volta
 * com a onda de sempre. Se a tela esvaziar durante a virada, chegam mais visagens dela
 * (src/domain/expeditionWaves.ts).
 *
 * Para criar uma virada: o id em ForestTurnId (src/domain/types.ts), o nome em
 * FOREST_TURNS.turns e uma entrada em TURN_RULES.
 *
 * Pureza: alteram só a cena de trabalho (o "draft" de advanceScene) e as listas do contexto.
 *
 * Mapa:
 *   1. Regra de cada virada
 *   2. Quem chega
 *   3. Estouro: a fila
 *   4. Cerração: sumir junto
 */

import { ENEMY_BEHAVIORS } from '../data/enemyBehaviors';
import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom } from '../utils/random';
import { hideBotija, showBotija, updateBotija } from './expeditionBotija';
import { beginWindup, createSceneEnemy, pickReappearPoint } from './expeditionEnemies';
import type { EnemyContext } from './expeditionEnemies';
import { startMule, updateMule } from './expeditionMule';
import {
  getDistance,
  getPlayerPoint,
  getViewRect,
  isWalkablePosition,
  listFreeTileCenters,
  SCENE_EPSILON,
  toTileCenter,
} from './sceneGeometry';
import type { Point, Rect } from './sceneGeometry';
import type { ExpeditionMapDef, ExpeditionScene, ForestTurnId, SceneEnemy } from './types';

// De quanto em quanto o caminho da fila é conferido contra árvore e água, em ladrilhos
const RUN_STEP = 0.25;


// =============================================================================
// =============================================================================
// R E G R A   D E   C A D A   V I R A D A

interface TurnRule {
  // Põe no mapa até "count" visagens e o que mais a virada traz
  arrive: (context: EnemyContext, count: number) => void;
  // Um passo da virada
  update: (context: EnemyContext, seconds: number) => void;
  // A virada acabou. As visagens que vieram com ela ficam no mapa.
  leave: (context: EnemyContext) => void;
  hasStumps: boolean; // acendem dois tocos com ela (src/domain/expeditionStumps.ts)
  enemyId: string | null; // a visagem dela. Null: as de sempre do mapa
}

const doNothing = (): void => undefined;

export const TURN_RULES: Record<ForestTurnId, TurnRule> = {
  estouro: {
    arrive: arriveStampede,
    update: doNothing,
    leave: doNothing,
    hasStumps: true,
    enemyId: FOREST_TURNS.stampede.enemyId,
  },
  cerracao: {
    arrive: arriveFog,
    update: updateFog,
    leave: leaveFog,
    hasStumps: true,
    enemyId: FOREST_TURNS.fog.enemyId,
  },
  atoleiro: {
    arrive: arriveMire,
    update: doNothing,
    leave: doNothing,
    hasStumps: true,
    enemyId: FOREST_TURNS.mire.enemyId,
  },
  mula: {
    arrive: arriveMule,
    update: updateMule,
    leave: leaveMule,
    hasStumps: true,
    enemyId: null,
  },
  botija: {
    arrive: arriveBotija,
    update: updateBotija,
    leave: hideBotija,
    hasStumps: false,
    enemyId: null,
  },
};


// =============================================================================
// =============================================================================
// Q U E M   C H E G A

/**
 * Dá a uma visagem nova a fração de vida da próxima que se recolheu.
 *
 * @param draft Cena de trabalho. Tira uma de forest.retreated.
 * @param enemy A visagem, com a vida cheia (alterada no lugar).
 *
 * Caso de borda: sem ninguém recolhido, ela fica com a vida cheia.
 */
export function restoreHp(draft: ExpeditionScene, enemy: SceneEnemy): void {
  const fraction = draft.forest.retreated.shift();

  if (fraction !== undefined) {
    enemy.hp = Math.min(enemy.maxHp, Math.max(1, Math.ceil(enemy.maxHp * fraction)));
  }
}

// Que visagem nasce agora: a da virada, se ela tem uma, ou uma sorteada das de sempre do mapa
export function pickArrivalId(context: EnemyContext): string {
  const { phase, turnId } = context.draft.forest;
  const own = phase === 'turn' && turnId !== null ? TURN_RULES[turnId].enemyId : null;
  return own ?? pickRandom(context.map.enemyIds, context.random);
}

// Põe uma visagem da virada no ponto, no nível da hora, com a vida de quem se recolheu
function addArrival(context: EnemyContext, enemyId: string, spot: Point): SceneEnemy {
  const { draft } = context;
  const enemy = createSceneEnemy(draft, enemyId, spot, context.random);
  restoreHp(draft, enemy);
  draft.enemies.push(enemy);
  return enemy;
}

/**
 * Sorteia lugares espalhados em volta da personagem.
 *
 * @param context Contexto do passo. Só o sorteio avança.
 * @param count Quantos lugares.
 * @returns Centros de ladrilhos livres, entre minPlayerDistance e maxPlayerDistance da
 *          personagem e a minGap um do outro. Sem lugar perto, serve mais longe. Pode vir
 *          menos que "count", nunca mais perto que minPlayerDistance.
 */
export function pickSpreadSpots(context: EnemyContext, count: number): Point[] {
  const { draft, map, random } = context;
  const { minPlayerDistance, maxPlayerDistance, minGap } = FOREST_TURNS;
  const player = getPlayerPoint(draft);
  let options = listFreeTileCenters(map).filter(
    (spot) => getDistance(spot, player) >= minPlayerDistance,
  );
  const spots: Point[] = [];

  while (spots.length < count && options.length > 0) {
    const near = options.filter((spot) => getDistance(spot, player) <= maxPlayerDistance);
    const picked = pickRandom(near.length > 0 ? near : options, random);
    spots.push(picked);
    options = options.filter((spot) => getDistance(spot, picked) >= minGap);
  }

  return spots;
}

// Atoleiro: Assombros espalhados. Cada um deixa a primeira poça logo que persegue.
function arriveMire(context: EnemyContext, count: number): void {
  for (const spot of pickSpreadSpots(context, count)) {
    addArrival(context, FOREST_TURNS.mire.enemyId, spot).behaviorCooldown = 0;
  }
}

// As visagens de sempre do mapa, espalhadas
function arriveSpread(context: EnemyContext, count: number): void {
  for (const spot of pickSpreadSpots(context, count)) {
    addArrival(context, pickArrivalId(context), spot);
  }
}

// Mula: as visagens de sempre, e a primeira faixa acende
function arriveMule(context: EnemyContext, count: number): void {
  arriveSpread(context, count);
  startMule(context);
}

// Botija: as visagens de sempre, e a luz aparece
function arriveBotija(context: EnemyContext, count: number): void {
  arriveSpread(context, count);
  showBotija(context);
}

// Com os números mudados no painel, a virada pode acabar com a Mula no meio do caminho
function leaveMule(context: EnemyContext): void {
  context.draft.forest.mule = null;
}


// =============================================================================
// =============================================================================
// E S T O U R O :   A   F I L A

// Uma fila possível: para onde corre, os lugares (do mais perto da personagem para o mais longe)
// e a soma do caminho livre
export interface StampedeLine {
  directionX: number;
  directionY: number;
  spots: Point[];
  room: number;
}

// De que lado da tela a fila pode vir, pela direção em que ela corre
const LINE_DIRECTIONS: readonly Point[] = [
  { x: 1, y: 0 }, // da esquerda
  { x: -1, y: 0 }, // da direita
  { x: 0, y: 1 }, // de cima
  { x: 0, y: -1 }, // de baixo
];

/**
 * Escolhe a fila do Estouro: a do lado da tela com mais caminho livre na frente.
 *
 * Só vale lado de onde a corrida alcança a personagem. Cada lugar da fila é um ladrilho, um do
 * lado do outro, a partir do que está na frente da personagem. Lugar em árvore ou água, perto
 * demais dela ou com o caminho fechado logo na saída fica vazio.
 *
 * @param map Mapa da cena.
 * @param player Onde a personagem está.
 * @returns A fila, com até maxLine lugares. Vazia se nenhum lado servir.
 */
export function planStampede(map: ExpeditionMapDef, player: Point): StampedeLine {
  const view = getViewRect(map, player);
  const lines = LINE_DIRECTIONS.map((direction) => buildLine(map, player, view, direction));
  return lines.reduce((best, line) => (line.room > best.room ? line : best));
}

// A fila de um lado da tela
function buildLine(
  map: ExpeditionMapDef,
  player: Point,
  view: Rect,
  direction: Point,
): StampedeLine {
  const { maxLine, minRun, distance } = FOREST_TURNS.stampede;
  const line = { directionX: direction.x, directionY: direction.y };
  const spots = listLineTiles(view, player, direction)
    .slice(0, maxLine)
    .filter((spot) => isWalkablePosition(map, spot.x, spot.y))
    .filter((spot) => getDistance(spot, player) >= FOREST_TURNS.minPlayerDistance)
    .map((spot) => ({ spot, run: getFreeRun(map, spot, direction, distance) }))
    .filter(({ run }) => run >= minRun);
  const reachesPlayer = spots.some(({ spot }) => {
    const ahead = (player.x - spot.x) * direction.x + (player.y - spot.y) * direction.y;
    return ahead > 0 && ahead <= distance;
  });

  return {
    ...line,
    spots: spots.map(({ spot }) => spot),
    room: reachesPlayer ? spots.reduce((sum, { run }) => sum + run, 0) : 0,
  };
}

// Os ladrilhos da borda da tela, do mais alinhado com a personagem para o mais longe dela
function listLineTiles(view: Rect, player: Point, direction: Point): Point[] {
  const { edgeInset } = FOREST_TURNS.stampede;
  const isHorizontal = direction.x !== 0;
  const isForward = direction.x + direction.y > 0;
  const start = isHorizontal ? view.left : view.top;
  const end = isHorizontal ? view.right : view.bottom;
  const edge = isForward ? Math.floor(start + edgeInset) : Math.ceil(end - edgeInset) - 1;
  const first = Math.ceil(isHorizontal ? view.top : view.left);
  const last = Math.floor(isHorizontal ? view.bottom : view.right) - 1;
  const aligned = isHorizontal ? player.y : player.x;

  return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index)
    .sort((one, other) => Math.abs(one + 0.5 - aligned) - Math.abs(other + 0.5 - aligned))
    .map((lane) => (isHorizontal ? toTileCenter(edge, lane) : toTileCenter(lane, edge)));
}

// Quanto dá para correr em linha reta antes de árvore ou água, até "limit". O robô de testes usa
// a mesma conta para achar o abrigo.
export function getFreeRun(
  map: ExpeditionMapDef,
  start: Point,
  direction: Point,
  limit: number,
): number {
  let run = 0;

  while (
    run + RUN_STEP <= limit + SCENE_EPSILON &&
    isWalkablePosition(
      map,
      start.x + direction.x * (run + RUN_STEP),
      start.y + direction.y * (run + RUN_STEP),
    )
  ) {
    run += RUN_STEP;
  }
  return run;
}

// A fila chega avisando, com o rumo já decidido. Nunca com menos de minLine, se couber no lugar:
// aqui a virada pode passar um pouco do teto do mapa.
function arriveStampede(context: EnemyContext, count: number): void {
  const { windupSeconds, distance, enemyId, minLine } = FOREST_TURNS.stampede;
  const line = planStampede(context.map, getPlayerPoint(context.draft));

  for (const spot of line.spots.slice(0, Math.max(count, minLine))) {
    const enemy = addArrival(context, enemyId, spot);
    enemy.fixedDash = { directionX: line.directionX, directionY: line.directionY, distance };
    beginWindup(context, enemy, windupSeconds);
  }
}


// =============================================================================
// =============================================================================
// C E R R A Ç Ã O :   S U M I R   J U N T O

function arriveFog(context: EnemyContext, count: number): void {
  const { forest } = context.draft;
  forest.pulsesLeft = FOREST_TURNS.fog.pulses;
  forest.pulseTimer = FOREST_TURNS.fog.firstPulseSeconds;

  for (const spot of pickSpreadSpots(context, count)) {
    addArrival(context, FOREST_TURNS.fog.enemyId, spot);
  }
}

// Cada Neblina volta a sumir quando quer. Com a recarga sorteada de novo, não somem todas de uma
// vez no instante em que a virada acaba.
function leaveFog(context: EnemyContext): void {
  const { enemyId } = FOREST_TURNS.fog;
  const cooldown = ENEMY_BEHAVIORS[enemyId]?.cooldownSeconds ?? 0;
  context.draft.forest.pulsesLeft = 0;

  for (const enemy of context.draft.enemies) {
    if (enemy.enemyId === enemyId) {
      enemy.behaviorCooldown = Math.max(enemy.behaviorCooldown, context.random() * cooldown);
    }
  }
}

// Conta até a próxima vez que elas somem juntas
function updateFog(context: EnemyContext, seconds: number): void {
  const { forest } = context.draft;

  if (forest.pulsesLeft <= 0) {
    return;
  }
  forest.pulseTimer -= seconds;

  if (forest.pulseTimer > SCENE_EPSILON) {
    return;
  }
  forest.pulsesLeft -= 1;
  forest.pulseTimer = FOREST_TURNS.fog.pulseEverySeconds;
  vanishTogether(context);
}

// As Neblinas mais perto, com a pista, somem na mesma hora. Cada uma marca um ponto do chão, e
// nunca há mais de maxMarks marcas.
function vanishTogether(context: EnemyContext): void {
  const { draft } = context;
  const { enemyId, maxMarks, markGap, windupSeconds } = FOREST_TURNS.fog;
  const behavior = ENEMY_BEHAVIORS[enemyId];

  if (behavior?.kind !== 'blink') {
    return; // sem o jeito de sumir nos dados, não há o que fazer junto
  }

  const player = getPlayerPoint(draft);
  const marks = draft.enemies.flatMap((enemy) => enemy.reappearAt ?? []);
  const ready = draft.enemies
    .filter((enemy) => enemy.enemyId === enemyId && enemy.behaviorPhase === 'none')
    .filter((enemy) => enemy.confusedSeconds <= 0)
    .sort((one, other) => getDistance(one, player) - getDistance(other, player));

  for (const enemy of ready.slice(0, Math.max(0, maxMarks - marks.length))) {
    const mark = pickReappearPoint(context, behavior, marks, markGap);

    if (mark === null) {
      return;
    }
    marks.push(mark);
    enemy.reappearAt = mark;
    beginWindup(context, enemy, windupSeconds);
  }
}
