/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionMule.ts
 * O que faz: a Mula sem cabeça, a virada em que o perigo é do mapa. Uma faixa acende no chão,
 * a Mula atravessa por ela e queima quem estiver lá, a pessoa e as visagens. Ela não é uma
 * visagem: não persegue, não leva golpe e não conta no teto. Números em src/data/forestTurns.ts.
 *
 * Regras:
 *   - A faixa é reta, horizontal ou vertical, atravessa o mapa inteiro e passa por onde a
 *     personagem estava quando acendeu. Durante o aviso ela não muda de lugar.
 *   - Só vale direção com um lugar seguro a até maxEscape ladrilhos andando (hasEscape). Se as
 *     duas servem, sorteia. Se nenhuma serve, esta passada não acontece.
 *   - A Mula ignora árvore e água: é fogo.
 *   - Cada passada pega cada visagem uma vez só, e a personagem uma vez só. Quem está
 *     invulnerável quando ela passa não leva nada.
 *   - A visagem que cai assim conta como derrotada em tudo (bolsa, bênção, pegada).
 *   - São "passes" passadas por virada, e cada uma vem do lado oposto ao da anterior.
 *
 * Pureza: as funções de passo alteram só a cena de trabalho (o "draft" de advanceScene) e as
 * listas do contexto.
 *
 * Mapa:
 *   1. A faixa
 *   2. As passadas
 *   3. Quem ela queima
 */

import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom } from '../utils/random';
import { getMapSize } from './catalog';
import { hurtPlayer } from './expeditionEnemies';
import type { EnemyContext } from './expeditionEnemies';
import {
  getPlayerPoint,
  isInRect,
  isWalkablePosition,
  SCENE_EPSILON,
  toTileCenter,
} from './sceneGeometry';
import type { Point, Rect } from './sceneGeometry';
import type { ExpeditionMapDef, SceneMule } from './types';

// Vizinhos retos de um ladrilho, para achar a saída da faixa
const SIDES: readonly Point[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];


// =============================================================================
// =============================================================================
// A   F A I X A

// O retângulo da faixa, em ladrilhos: laneWidth de largura, de ponta a ponta do mapa
export function getLaneRect(
  map: ExpeditionMapDef,
  lane: Pick<SceneMule, 'isHorizontal' | 'laneCenter'>,
): Rect {
  const { width, height } = getMapSize(map);
  const near = lane.laneCenter - FOREST_TURNS.mule.laneWidth / 2;
  const far = lane.laneCenter + FOREST_TURNS.mule.laneWidth / 2;
  return lane.isHorizontal
    ? { left: 0, right: width, top: near, bottom: far }
    : { left: near, right: far, top: 0, bottom: height };
}

// A faixa que passa por um ponto, sem sair do mapa
function getLaneThrough(map: ExpeditionMapDef, point: Point, isHorizontal: boolean) {
  const { width, height } = getMapSize(map);
  const half = FOREST_TURNS.mule.laneWidth / 2;
  const [wanted, size] = isHorizontal ? [point.y, height] : [point.x, width];
  return { isHorizontal, laneCenter: Math.max(half, Math.min(wanted, size - half)) };
}

/**
 * Diz se dá para sair da faixa andando pouco.
 *
 * Procura, de ladrilho em ladrilho a partir da personagem, um lugar livre fora da faixa a até
 * maxEscape passos. A passagem de volta não conta: sair por ela acaba a expedição.
 *
 * @param map Mapa da cena.
 * @param from Onde a personagem está.
 * @param lane A faixa.
 * @returns true se há lugar seguro perto.
 */
export function hasEscape(map: ExpeditionMapDef, from: Point, lane: Rect): boolean {
  let frontier: Point[] = [{ x: Math.floor(from.x), y: Math.floor(from.y) }];
  const seen = new Set(frontier.map((tile) => `${tile.x},${tile.y}`));

  for (let step = 0; step < FOREST_TURNS.mule.maxEscape && frontier.length > 0; step += 1) {
    const next: Point[] = [];

    for (const tile of frontier) {
      for (const side of SIDES) {
        const neighbor = { x: tile.x + side.x, y: tile.y + side.y };
        const center = toTileCenter(neighbor.x, neighbor.y);
        const key = `${neighbor.x},${neighbor.y}`;
        const isExit = neighbor.x === map.exit.x && neighbor.y === map.exit.y;

        if (seen.has(key) || isExit || !isWalkablePosition(map, center.x, center.y)) {
          continue;
        }
        if (!isInRect(center, lane)) {
          return true;
        }
        seen.add(key);
        next.push(neighbor);
      }
    }
    frontier = next;
  }

  return false;
}


// =============================================================================
// =============================================================================
// A S   P A S S A D A S

// Começa a virada: a primeira faixa acende onde a personagem está
export function startMule(context: EnemyContext): void {
  const direction = context.random() < 0.5 ? 1 : -1;
  lightLane(context, direction, FOREST_TURNS.mule.passes - 1);
}

// Acende uma faixa por onde a personagem está. Sem direção com saída, espera e tenta a próxima.
function lightLane(context: EnemyContext, direction: 1 | -1, passesLeft: number): void {
  const { draft, map } = context;
  const { warnSeconds, restSeconds } = FOREST_TURNS.mule;
  const player = getPlayerPoint(draft);
  const lanes = [true, false]
    .map((isHorizontal) => getLaneThrough(map, player, isHorizontal))
    .filter((lane) => hasEscape(map, player, getLaneRect(map, lane)));
  const lane = lanes.length > 0 ? pickRandom(lanes, context.random) : null;
  const shown = lane ?? getLaneThrough(map, player, true);

  draft.forest.mule = {
    ...shown,
    phase: lane === null ? 'rest' : 'warn',
    secondsLeft: lane === null ? restSeconds : warnSeconds,
    passesLeft,
    direction,
    position: getEdge(map, shown.isHorizontal, direction === 1 ? -1 : 1),
    hitUids: [],
    hasHitPlayer: false,
  };

  if (lane !== null) {
    context.events.push({ type: 'muleWarn', ...player });
  }
}

// Onde o meio da Mula fica logo fora do mapa: antes do começo (-1) ou depois do fim (1)
function getEdge(map: ExpeditionMapDef, isHorizontal: boolean, side: 1 | -1): number {
  const { width, height } = getMapSize(map);
  const half = FOREST_TURNS.mule.bodyLength / 2;
  return side === -1 ? -half : (isHorizontal ? width : height) + half;
}

// Um passo da Mula: aviso, travessia, espera e a próxima faixa
export function updateMule(context: EnemyContext, seconds: number): void {
  const { mule } = context.draft.forest;

  if (mule === null) {
    return;
  }
  if (mule.phase === 'pass') {
    cross(context, mule, seconds);
    return;
  }

  mule.secondsLeft = Math.max(0, mule.secondsLeft - seconds);

  if (mule.secondsLeft > SCENE_EPSILON) {
    return;
  }
  if (mule.phase === 'warn') {
    mule.phase = 'pass';
    context.events.push({ type: 'mulePass', ...toMapPoint(mule, mule.position) });
  } else if (mule.passesLeft > 0) {
    lightLane(context, mule.direction === 1 ? -1 : 1, mule.passesLeft - 1);
  } else {
    context.draft.forest.mule = null;
  }
}

// Corre um trecho da faixa, queima quem estava nele e, do outro lado, descansa
function cross(context: EnemyContext, mule: SceneMule, seconds: number): void {
  const half = FOREST_TURNS.mule.bodyLength / 2;
  const before = mule.position;
  mule.position += mule.direction * FOREST_TURNS.mule.speed * seconds;
  const from = Math.min(before, mule.position) - half;
  const to = Math.max(before, mule.position) + half;
  const lane = getLaneRect(context.map, mule);
  burn(context, mule, mule.isHorizontal
    ? { ...lane, left: from, right: to }
    : { ...lane, top: from, bottom: to });

  const end = getEdge(context.map, mule.isHorizontal, mule.direction);
  const hasCrossed = mule.direction === 1 ? mule.position >= end : mule.position <= end;

  if (hasCrossed) {
    mule.position = end;
    mule.phase = 'rest';
    mule.secondsLeft = FOREST_TURNS.mule.restSeconds;
  }
}

// O ponto do mapa numa posição ao longo da faixa
function toMapPoint(mule: SceneMule, position: number): Point {
  return mule.isHorizontal
    ? { x: position, y: mule.laneCenter }
    : { x: mule.laneCenter, y: position };
}


// =============================================================================
// =============================================================================
// Q U E M   E L A   Q U E I M A

// Tira vida de quem está no trecho e ainda não foi pego nesta passada
function burn(context: EnemyContext, mule: SceneMule, stretch: Rect): void {
  const { draft } = context;
  const { enemyHpFraction, bossHpFraction, playerHpFraction } = FOREST_TURNS.mule;

  for (const enemy of [...draft.enemies]) {
    if (mule.hitUids.includes(enemy.uid) || !isInRect(enemy, stretch)) {
      continue;
    }
    mule.hitUids.push(enemy.uid);
    context.damageEnemy(enemy, enemy.maxHp * (enemy.isBoss ? bossHpFraction : enemyHpFraction));
  }

  if (mule.hasHitPlayer || !isInRect(getPlayerPoint(draft), stretch)) {
    return;
  }
  mule.hasHitPlayer = true;

  if (draft.invulnerableSeconds <= 0) {
    hurtPlayer(context, Math.max(1, Math.ceil(draft.playerMaxHp * playerHpFraction)));
  }
}
