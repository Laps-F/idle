/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionStumps.ts
 * O que faz: os tocos da mata (docs/expedicao-variada.md, parte 3). Em toda virada, menos na
 * Botija, acendem dois: um com cura, outro com uma escolha de bênção. Ficar perto enche, e o
 * primeiro que enche paga e apaga o outro. Números em src/data/forestTurns.ts (stumps).
 *
 * Regras:
 *   - Lugar: ladrilho livre entre minDistance e maxDistance da personagem, alcançável andando em
 *     até maxPath, com os dois separados por minAngleDegrees vistos dela. Nunca na faixa acesa
 *     da Mula nem perto da passagem de volta. Num canto do mapa não há par tão aberto: vale o
 *     mais aberto que houver.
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
 * @returns Dois centros de ladrilho. Sem par separado por minAngleDegrees (cantos do mapa), o mais
 *          aberto que houver. Lista vazia se não houver nem dois lugares.
 */
export function pickStumpSpots(
  map: ExpeditionMapDef,
  player: Point,
  lane: Rect | null,
  random: RandomSource,
): Point[] {
  const { minDistance, maxDistance, maxPath, exitGap, laneGap } = FOREST_TURNS.stumps;
  const options = listTilesInReach(map, player, maxPath).filter((spot) => {
    const distance = getDistance(spot, player);
    const isOnLane = lane !== null && isInRect(spot, lane, laneGap);
    const isAway = getExitDistance(map, spot) >= exitGap;
    return distance >= minDistance && distance <= maxDistance && isAway && !isOnLane;
  });
  // Cosseno do ângulo entre os dois: quanto menor, mais abertos
  const limit = Math.cos((FOREST_TURNS.stumps.minAngleDegrees * Math.PI) / 180) + SCENE_EPSILON;
  const listPartners = (spot: Point) =>
    options.filter((other) => getAngleCosine(player, spot, other) <= limit);
  const firsts = options.filter((spot) => listPartners(spot).length > 0);

  if (firsts.length === 0) {
    return findWidestPair(player, options);
  }
  const first = pickRandom(firsts, random);
  return [first, pickRandom(listPartners(first), random)];
}

// O par mais aberto visto da personagem. Menos de dois lugares: nenhum.
function findWidestPair(player: Point, options: readonly Point[]): Point[] {
  let widest: Point[] = [];
  let lowest = Infinity;

  options.forEach((first, index) => {
    for (const second of options.slice(index + 1)) {
      const cosine = getAngleCosine(player, first, second);

      if (cosine < lowest) {
        widest = [first, second];
        lowest = cosine;
      }
    }
  });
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
