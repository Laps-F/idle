/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionCrowd.ts
 * O que faz: as visagens se empurram. Duas nunca ficam no mesmo ponto do mapa: depois que todas
 * andaram, quem está perto demais de outra se afasta um pouco. Decidido pelo CEO em 27/12/2026.
 *
 * Regras:
 *   - Entre os centros de duas visagens cabem enemyPushGap ladrilhos. Mais perto que isso, elas
 *     se afastam, até enemyPushSpeed ladrilhos por segundo. enemyPushGap zero desliga a regra.
 *   - Quem está mais perto da personagem tem a vez: recua pouco (FRONT_SHARE), e quem vem atrás
 *     recua o resto. Meio a meio, a pressa de quem vem atrás esmagava a primeira fila.
 *   - Ninguém é empurrado para dentro de árvore ou água: encostada, desliza pelo eixo livre.
 *   - Ninguém é empurrado para cima da personagem, e a personagem não é empurrada por ninguém.
 *   - O Corpo-Seco abre caminho, com um espaço maior (enemyPushBossGap): empurra, e nada o tira
 *     do lugar, nem no meio da investida dele.
 *   - Quem avisa a investida fica plantada, para a linha no chão não sair do lugar: as outras
 *     recuam por ela. A fila do Estouro também.
 *   - Quem corre na investida atravessa o bando: não empurra e não é empurrada.
 *   - Quem some (Neblina) não está mais ali: não empurra e não é empurrada. Volta exatamente na
 *     marca, e só então abre espaço.
 *   - A Mula não é visagem do mapa: passa por cima, como passa por árvore.
 *   - Quem passeia e acha o lugar para onde ia ocupado fica por ali e escolhe outro.
 *
 * Sem sorteio: duas exatamente no mesmo ponto se separam numa direção tirada do número delas
 * (uid). A ordem dos pares sai da distância e do número, então a mesma seed dá a mesma partida.
 *
 * Por que não treme: o recuo nunca passa do que falta, e a mais apertada anda no máximo o que
 * enemyPushSpeed deixa por passo.
 *
 * Pureza: altera só a cena de trabalho (o "draft" de advanceScene).
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Afastar o bando
 *   3. Um par
 *   4. Um passo para o lado
 */

import { BALANCE } from '../data/balance';
import { hasTrail } from './expeditionEnemies';
import { getDistance, getPlayerPoint, isWalkablePosition, SCENE_EPSILON } from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type { ExpeditionMapDef, ExpeditionScene, SceneEnemy } from './types';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

// Uma visagem na conta do empurrão deste passo
interface Pushed {
  enemy: SceneEnemy;
  isPlanted: boolean; // empurra, mas não sai do lugar
  distance: number; // até a personagem, no começo do empurrão
  budget: number; // ladrilhos que ainda pode recuar neste passo
}

// Quantas vezes os pares são conferidos por passo. Num bando apertado, afastar um par aperta o
// vizinho: uma vez só deixaria o meio do bando esmagado.
const PUSH_ROUNDS = 3;

// Quanto do que falta a da frente recua. Com zero, a primeira fila não se ajeita e deixa buracos.
const FRONT_SHARE = 0.3;

// Ângulo de ouro, em radianos: números de visagem seguidos dão direções bem espalhadas
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Até onde a perseguição chega da personagem (chasePlayer, em expeditionEnemies.ts)
const CHASE_STOP_SHARE = 0.8;


// =============================================================================
// =============================================================================
// A F A S T A R   O   B A N D O

/**
 * Afasta as visagens que estão perto demais umas das outras.
 *
 * @param draft Cena de trabalho. Só o lugar das visagens muda (e o destino de quem passeia).
 * @param map Mapa da cena, para ninguém entrar em árvore ou água.
 * @param seconds Duração do passo.
 */
export function separateEnemies(
  draft: ExpeditionScene,
  map: ExpeditionMapDef,
  seconds: number,
): void {
  if (!(BALANCE.enemyPushGap > 0)) {
    return;
  }

  const player = getPlayerPoint(draft);
  const budget = BALANCE.enemyPushSpeed * seconds;
  const crowd: Pushed[] = draft.enemies
    .filter(takesSpace)
    .map((enemy) => ({
      enemy,
      isPlanted: isPlanted(enemy),
      distance: getDistance(enemy, player),
      budget,
    }))
    .sort(compareTurn);

  for (let round = 0; round < PUSH_ROUNDS; round += 1) {
    for (let first = 0; first < crowd.length; first += 1) {
      for (let second = first + 1; second < crowd.length; second += 1) {
        separatePair(map, player, crowd[first], crowd[second]);
      }
    }
  }

  for (const { enemy, budget: left } of crowd) {
    if (left < budget && !hasTrail(draft, enemy)) {
      settleWanderer(enemy);
    }
  }
}

// De quem é a vez: primeiro quem não sai do lugar, depois quem está mais perto da personagem. O
// empurrão corre de dentro para fora, e uma volta quase basta. Em empate, a mais antiga.
function compareTurn(first: Pushed, second: Pushed): number {
  return (
    Number(second.isPlanted) - Number(first.isPlanted) ||
    first.distance - second.distance ||
    first.enemy.uid - second.enemy.uid
  );
}

// Está no mapa de corpo presente. Quem some e quem corre na investida, não. O chefe, sempre.
function takesSpace(enemy: SceneEnemy): boolean {
  const isFading = enemy.behaviorPhase === 'windup' && enemy.reappearAt !== null;
  return enemy.isBoss || (enemy.behaviorPhase !== 'dash' && !isFading);
}

// Não sai do lugar: o chefe, e quem está parada avisando
function isPlanted(enemy: SceneEnemy): boolean {
  return enemy.isBoss || enemy.behaviorPhase === 'windup';
}

// O lugar para onde ela passeava está ocupado: fica por aqui. Senão, as duas empurrariam para
// sempre.
function settleWanderer(enemy: SceneEnemy): void {
  if (getDistance(enemy, { x: enemy.targetX, y: enemy.targetY }) < BALANCE.enemyPushGap) {
    enemy.targetX = enemy.x;
    enemy.targetY = enemy.y;
  }
}


// =============================================================================
// =============================================================================
// U M   P A R

// "first" é a que tem a vez. Ela recua pouco, e a outra, o resto. Plantada, não recua nada.
function separatePair(
  map: ExpeditionMapDef,
  player: Point,
  first: Pushed | undefined,
  second: Pushed | undefined,
): void {
  if (first === undefined || second === undefined || (first.isPlanted && second.isPlanted)) {
    return;
  }

  const isBossPair = first.enemy.isBoss || second.enemy.isBoss;
  const gap = isBossPair ? BALANCE.enemyPushBossGap : BALANCE.enemyPushGap;
  const deltaX = second.enemy.x - first.enemy.x;
  const deltaY = second.enemy.y - first.enemy.y;

  if (Math.abs(deltaX) >= gap || Math.abs(deltaY) >= gap) {
    return; // longe: a maioria dos pares para aqui, sem raiz quadrada
  }

  const distance = Math.hypot(deltaX, deltaY);
  const missing = gap - distance;

  if (missing <= SCENE_EPSILON) {
    return;
  }

  const away =
    distance > SCENE_EPSILON
      ? { x: deltaX / distance, y: deltaY / distance }
      : getTieBreak(first.enemy, second.enemy);
  const share = first.isPlanted ? 0 : FRONT_SHARE;
  stepAside(map, player, first, { x: -away.x, y: -away.y }, missing * share);
  stepAside(map, player, second, away, missing * (1 - share));
}

// Duas no mesmo ponto: a direção sai do número delas, e não de um sorteio
function getTieBreak(first: SceneEnemy, second: SceneEnemy): Point {
  const angle = (first.uid * 2 + second.uid) * GOLDEN_ANGLE;
  return { x: Math.cos(angle), y: Math.sin(angle) };
}


// =============================================================================
// =============================================================================
// U M   P A S S O   P A R A   O   L A D O

// Recua até "length" na direção, se der. Encostada em árvore ou água, desliza pelo eixo livre.
function stepAside(
  map: ExpeditionMapDef,
  player: Point,
  pushed: Pushed,
  direction: Point,
  length: number,
): void {
  const { enemy } = pushed;
  const step = Math.min(length, pushed.budget);

  if (pushed.isPlanted || step <= SCENE_EPSILON) {
    return;
  }

  const wanted = keepOffPlayer(player, enemy, {
    x: enemy.x + direction.x * step,
    y: enemy.y + direction.y * step,
  });
  const before = { x: enemy.x, y: enemy.y };
  const isFree = isWalkablePosition(map, wanted.x, wanted.y);

  if (isFree || isWalkablePosition(map, wanted.x, enemy.y)) {
    enemy.x = wanted.x;
  }
  if (isFree || isWalkablePosition(map, enemy.x, wanted.y)) {
    enemy.y = wanted.y;
  }
  pushed.budget = Math.max(0, pushed.budget - getDistance(before, enemy));
}

// O empurrão nunca põe ninguém mais perto da personagem do que a própria perseguição chega: o
// ponto volta para a beira desse círculo.
function keepOffPlayer(player: Point, from: Point, wanted: Point): Point {
  const closest = Math.min(
    BALANCE.enemyContactRange * CHASE_STOP_SHARE,
    getDistance(from, player),
  );
  const distance = getDistance(wanted, player);

  if (distance >= closest || distance <= SCENE_EPSILON) {
    return distance >= closest ? wanted : from;
  }
  return {
    x: player.x + ((wanted.x - player.x) / distance) * closest,
    y: player.y + ((wanted.y - player.y) / distance) * closest,
  };
}
