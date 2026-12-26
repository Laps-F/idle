/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionStumps.ts
 * O que faz: os tocos da mata (docs/expedicao-variada.md, parte 3). Em toda virada, menos na
 * Botija, acendem dois: um com cura, outro com uma escolha de bênção. Ficar perto enche, e o
 * primeiro que enche paga e apaga o outro. Números em src/data/forestTurns.ts (stumps).
 *
 * Regras:
 *   - O círculo do toco (reach) é um lugar para andar: a pessoa roda dentro dele e desvia
 *     enquanto enche. Por isso ele precisa de chão livre (minOpenShare), e não encosta na faixa
 *     acesa da Mula (laneGap), na passagem de volta (exitGap) nem no outro círculo (pairGap).
 *     Essas folgas contam da beira do círculo, então seguem o alcance.
 *   - Lugar: ladrilho livre entre minDistance e maxDistance da personagem, alcançável andando em
 *     até maxPath, com os dois separados por minAngleDegrees vistos dela. Num canto do mapa não
 *     há par tão aberto: vale o mais aberto que houver, mesmo com menos chão livre.
 *   - O tempo perto (até reach) é somado: sair não perde o que já encheu.
 *   - O prêmio não depende de dano nenhum. O de cura recupera healFraction da vida máxima de
 *     quem está em campo.
 *   - Sem bênção que ainda dê para pegar, o toco de bênção vira cura.
 *   - No fim da virada, os que sobraram apagam.
 *
 * Pureza: as funções de passo alteram só a cena de trabalho (o "draft" de advanceScene) e as
 * listas do contexto.
 *
 * Mapa:
 *   1. Acender
 *   2. Encher e pagar
 */

import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom } from '../utils/random';
import type { RandomSource } from '../utils/random';
import { grantBlessingChoice, listAvailableBlessings } from './expeditionBlessings';
import type { EnemyContext } from './expeditionEnemies';
import { getLaneRect } from './expeditionMule';
import { healPlayer } from './expeditionSpecials';
import {
  getDistance,
  getExitDistance,
  getPlayerPoint,
  isInRect,
  listTilesInReach,
  SCENE_EPSILON,
  spreadTiles,
} from './sceneGeometry';
import type { Point, Rect } from './sceneGeometry';
import type { ExpeditionMapDef, ExpeditionScene, SceneStump, StumpPrize } from './types';

// =============================================================================
// =============================================================================
// A C E N D E R

/**
 * Acende os dois tocos da virada que acabou de chegar.
 *
 * @param context Contexto do passo. Altera draft.forest.stumps e os eventos.
 */
export function lightStumps(context: EnemyContext): void {
  const { draft, map } = context;
  const { mule } = draft.forest;
  const lane = mule === null ? null : getLaneRect(map, mule);
  const spots = pickStumpSpots(map, getPlayerPoint(draft), lane, context.random);
  const other: StumpPrize = listAvailableBlessings(draft).length > 0 ? 'bencao' : 'cura';

  draft.forest.stumps = spots.map((spot, index) => ({
    ...spot,
    prize: index === 0 ? 'cura' : other,
    heldSeconds: 0,
  }));

  for (const { x, y, prize } of draft.forest.stumps) {
    context.events.push({ type: 'stumpLit', x, y, prize });
  }
}

/**
 * Sorteia os lugares dos dois tocos.
 *
 * @param map Mapa da cena.
 * @param player Onde a personagem está.
 * @param lane A faixa da Mula acesa agora, ou null.
 * @param random Fonte de sorteio.
 * @returns Dois centros de ladrilho. Prefere círculos com chão livre. Sem par separado por
 *          minAngleDegrees (cantos do mapa), o mais aberto que houver. Lista vazia se não houver
 *          nem dois lugares.
 */
export function pickStumpSpots(
  map: ExpeditionMapDef,
  player: Point,
  lane: Rect | null,
  random: RandomSource,
): Point[] {
  const { maxDistance, minOpenShare } = FOREST_TURNS.stumps;
  const options = listStumpSpots(map, player, lane);
  const near = options.filter((spot) => getDistance(spot, player) <= maxDistance);
  const isOpen = (spot: Point) => getOpenShare(map, spot) >= minOpenShare;

  for (const spots of [near.filter(isOpen), near, options]) {
    const pair = drawPair(player, spots, random);

    if (pair.length > 0) {
      return pair;
    }
  }
  return findWidestPair(player, options);
}

// Onde cabe um toco: a pelo menos minDistance da personagem, até maxPath andando, com o círculo
// longe da passagem de volta e da faixa da Mula
function listStumpSpots(map: ExpeditionMapDef, player: Point, lane: Rect | null): Point[] {
  const { minDistance, maxPath, reach, exitGap, laneGap } = FOREST_TURNS.stumps;

  return listTilesInReach(map, player, maxPath).filter((spot) => {
    const isOnLane = lane !== null && isInRect(spot, lane, reach + laneGap);
    const isAway = getExitDistance(map, spot) >= reach + exitGap;
    return getDistance(spot, player) >= minDistance && isAway && !isOnLane;
  });
}

// Parte do círculo do toco em que dá para andar sem sair dele, a partir do centro (0 a 1)
export function getOpenShare(map: ExpeditionMapDef, spot: Point): number {
  const { reach } = FOREST_TURNS.stumps;
  const isInside = (center: Point) =>
    getDistance(center, spot) <= reach && getExitDistance(map, center) >= 1;
  const free = spreadTiles(map, spot, Infinity, isInside).flat().length;
  const side = Math.floor(reach);
  let total = 0;

  for (let row = -side; row <= side; row += 1) {
    for (let column = -side; column <= side; column += 1) {
      total += Math.hypot(column, row) <= reach ? 1 : 0;
    }
  }
  return free / total;
}

// Os círculos dos dois tocos não se encostam
function areApart(first: Point, second: Point): boolean {
  const { reach, pairGap } = FOREST_TURNS.stumps;
  return getDistance(first, second) >= 2 * reach + pairGap;
}

// Sorteia um lugar e um par para ele, a minAngleDegrees ou mais vistos da personagem. Sem par:
// lista vazia.
function drawPair(player: Point, options: readonly Point[], random: RandomSource): Point[] {
  // Cosseno do ângulo entre os dois: quanto menor, mais abertos
  const limit = Math.cos((FOREST_TURNS.stumps.minAngleDegrees * Math.PI) / 180) + SCENE_EPSILON;
  const listPartners = (spot: Point) =>
    options.filter(
      (other) => getAngleCosine(player, spot, other) <= limit && areApart(spot, other),
    );
  const firsts = options.filter((spot) => listPartners(spot).length > 0);

  if (firsts.length === 0) {
    return [];
  }
  const first = pickRandom(firsts, random);
  return [first, pickRandom(listPartners(first), random)];
}

// O par mais aberto visto da personagem, de preferência com os círculos separados. Menos de dois
// lugares: nenhum.
function findWidestPair(player: Point, options: readonly Point[]): Point[] {
  const pairs = options.flatMap((first, index) =>
    options.slice(index + 1).map((second) => [first, second] as const),
  );
  const apart = pairs.filter(([first, second]) => areApart(first, second));
  let widest: Point[] = [];
  let lowest = Infinity;

  for (const [first, second] of apart.length > 0 ? apart : pairs) {
    const cosine = getAngleCosine(player, first, second);

    if (cosine < lowest) {
      widest = [first, second];
      lowest = cosine;
    }
  }
  return widest;
}

// Cosseno do ângulo entre dois pontos vistos de "from": 1 na mesma direção, -1 em lados opostos
function getAngleCosine(from: Point, first: Point, second: Point): number {
  const dot = (first.x - from.x) * (second.x - from.x) + (first.y - from.y) * (second.y - from.y);
  const lengths = getDistance(first, from) * getDistance(second, from);
  return lengths > SCENE_EPSILON ? dot / lengths : 1;
}


// =============================================================================
// =============================================================================
// E N C H E R   E   P A G A R

// A personagem está perto o bastante para encher o toco
export function isNearStump(scene: ExpeditionScene, stump: SceneStump): boolean {
  return getDistance(getPlayerPoint(scene), stump) <= FOREST_TURNS.stumps.reach;
}

// Um passo dos tocos: enche o que está perto da personagem e, cheio, paga
export function updateStumps(context: EnemyContext, seconds: number): void {
  const { draft } = context;
  const stump = draft.forest.stumps.find((candidate) => isNearStump(draft, candidate));

  if (stump === undefined) {
    return;
  }
  stump.heldSeconds += seconds;

  if (stump.heldSeconds >= FOREST_TURNS.stumps.holdSeconds - SCENE_EPSILON) {
    payStump(context, stump);
  }
}

// Paga o prêmio e apaga os dois. O evento diz o que foi pago de verdade.
function payStump(context: EnemyContext, stump: SceneStump): void {
  const { draft } = context;
  draft.forest.stumps = [];
  draft.forest.prizes += 1;
  const prize = stump.prize === 'bencao' ? payBlessingPrize(context) : payHealPrize(context);
  context.events.push({ type: 'stumpPaid', x: stump.x, y: stump.y, prize });
}

/**
 * Paga um prêmio de bênção (toco e Botija): abre uma escolha que não mexe na barra. Sem bênção
 * que ainda dê para pegar, cura como o toco de cura.
 *
 * @param context Contexto do passo.
 * @returns O que foi pago de verdade.
 */
export function payBlessingPrize(context: EnemyContext): StumpPrize {
  return grantBlessingChoice(context.draft, context.random) ? 'bencao' : payHealPrize(context);
}

// Recupera parte da vida de quem está em campo
function payHealPrize(context: EnemyContext): StumpPrize {
  healPlayer(context, FOREST_TURNS.stumps.healFraction);
  return 'cura';
}

// Fim da virada: os que sobraram apagam sem pagar
export function fadeStumps(context: EnemyContext): void {
  const { forest } = context.draft;

  for (const { x, y, prize } of forest.stumps) {
    context.events.push({ type: 'stumpFaded', x, y, prize });
  }
  forest.stumps = [];
}
