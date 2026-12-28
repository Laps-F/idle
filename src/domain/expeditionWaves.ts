/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionWaves.ts
 * O que faz: as ondas da expedição: quando nasce uma visagem comum, onde e de que tipo. Saiu de
 * expeditionScene.ts em 26/12/2026, junto com o mínimo na tela.
 *
 * Regras:
 *   - Onda de sempre: uma visagem nova a cada intervalo, que encurta com o tempo, em qualquer
 *     lugar livre longe da personagem, enquanto couber no teto do mapa. Para no respiro e na
 *     virada da mata.
 *   - Mínimo na tela: com menos visagens à vista que o mínimo (cresce com os minutos), a próxima
 *     nasce logo, por uma beira da tela: do lado para onde a pessoa anda ou de um lado sorteado.
 *     Vale também durante a virada, com as visagens dela. No respiro do galo, não.
 *   - Quem vem pela beira já nasce com a pista (isArriving), até aparecer na tela e chegar à
 *     distância em que toda visagem persegue (getAggroRange). Dali em diante é uma visagem como as
 *     outras.
 *   - Quem está vindo não conta como à vista, mas nunca vem mais gente ao mesmo tempo que o
 *     mínimo: um time forte limpa a tela sem esperar, e um time fraco não vê uma fila crescer.
 *   - No Duelo (do galo dele até o silêncio do fim) não nasce ninguém. Depois, a onda e o mínimo
 *     na tela voltam (src/domain/expeditionDuel.ts).
 *   - O teto do mapa vale sempre.
 *
 * De onde vem: os jogos de horda repõem a tela quando a pessoa limpa rápido demais.
 *
 * Pureza: as funções alteram só a cena de trabalho (o "draft" de advanceScene).
 *
 * Mapa:
 *   1. Passo da onda
 *   2. Mínimo na tela
 *   3. Visagem nova e onde nasce
 */

import { BALANCE } from '../data/balance';
import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom, rollChance } from '../utils/random';
import {
  countRegularEnemies,
  createSceneEnemy,
  getAggroRange,
  getEnemyCap,
} from './expeditionEnemies';
import type { EnemyContext } from './expeditionEnemies';
import { pickArrivalId, restoreHp } from './expeditionForestTurns';
import {
  getDistance,
  getPlayerPoint,
  getViewRect,
  isInRect,
  listFreeTileCenters,
} from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type { ExpeditionScene } from './types';

const SECONDS_PER_MINUTE = 60;

// Do lado para onde a pessoa anda: até 45 graus da direção dela (o cosseno)
const AHEAD_COSINE = Math.SQRT1_2;


// =============================================================================
// =============================================================================
// P A S S O   D A   O N D A

/**
 * Conta o tempo até a próxima visagem e a põe no mapa, se couber no teto.
 *
 * @param context Contexto do passo. Altera draft.enemies e draft.spawnTimer.
 * @param seconds Duração do passo.
 */
export function updateWaves(context: EnemyContext, seconds: number): void {
  const { draft } = context;
  welcomeArrivals(context);

  if (draft.forest.phase === 'breath' || isDuelOn(draft)) {
    return;
  }

  const isThin = isScreenThin(context);

  if (draft.forest.phase === 'turn' && !isThin) {
    return; // na virada a onda de sempre para
  }

  // O tempo curto começa quando falta gente na tela. Quem já estava para nascer vem logo, mesmo
  // que a tela encha antes: dá menos de uma visagem a mais por partida
  const timeLeft = isThin
    ? Math.min(draft.spawnTimer, BALANCE.waveThinSpawnSeconds)
    : draft.spawnTimer;
  draft.spawnTimer = Math.max(0, timeLeft - seconds);

  if (draft.spawnTimer > 0 || countRegularEnemies(draft) >= getEnemyCap(draft)) {
    return;
  }

  const minutes = draft.elapsedSeconds / SECONDS_PER_MINUTE;
  const interval = Math.max(
    BALANCE.waveSpawnSecondsMin,
    BALANCE.waveSpawnSecondsStart - minutes * BALANCE.waveSpawnSpeedupPerMinute,
  );
  draft.spawnTimer = interval / draft.modifiers.spawnRate;

  if (!isThin || !spawnAtEdge(context)) {
    spawnEnemy(context);
  }
}


// =============================================================================
// =============================================================================
// M Í N I M O   N A   T E L A

// Quantas visagens comuns a tela mostra, no mínimo, neste momento da partida
export function getMinOnScreen(elapsedSeconds: number): number {
  const minutes = Math.max(0, elapsedSeconds) / SECONDS_PER_MINUTE;
  return Math.floor(
    BALANCE.waveMinOnScreenStart + BALANCE.waveMinOnScreenPerMinute * minutes,
  );
}

// O Duelo está no mapa: do galo até o silêncio do fim
function isDuelOn(draft: ExpeditionScene): boolean {
  const duel = draft.duel ?? null;
  return duel !== null && duel.phase !== 'over';
}

// Falta gente na tela, e o Corpo-Seco ainda não chegou ou o Duelo já acabou
function isScreenThin(context: EnemyContext): boolean {
  const { draft, map } = context;

  if (draft.bossState !== 'waiting' && draft.duel?.phase !== 'over') {
    return false;
  }

  const view = getViewRect(map, getPlayerPoint(draft));
  const regular = draft.enemies.filter((enemy) => !enemy.isBoss);
  const seen = regular.filter((enemy) => isInRect(enemy, view));
  const coming = regular.filter((enemy) => enemy.isArriving === true && !isInRect(enemy, view));
  const minimum = getMinOnScreen(draft.elapsedSeconds);
  return seen.length < minimum && coming.length < minimum;
}

// Quem vinha pela beira, apareceu e já está perto vira uma visagem como as outras. Se virasse
// assim que aparece, no começo da partida perderia a pista na beira e voltaria para trás.
function welcomeArrivals(context: EnemyContext): void {
  const { draft, map } = context;
  const player = getPlayerPoint(draft);
  const view = getViewRect(map, player);
  const range = getAggroRange(draft.elapsedSeconds);

  for (const enemy of draft.enemies) {
    const isHere = isInRect(enemy, view) && getDistance(enemy, player) <= range;

    if (enemy.isArriving === true && isHere) {
      enemy.isArriving = false;
    }
  }
}


// =============================================================================
// =============================================================================
// V I S A G E M   N O V A   E   O N D E   N A S C E

// Põe uma visagem sorteada num lugar livre, longe da personagem. Sem lugar livre, não põe.
export function spawnEnemy(context: EnemyContext): void {
  const spot = pickSpawnSpot(context);

  if (spot !== null) {
    addEnemy(context, spot, false);
  }
}

// Põe uma visagem sorteada logo fora da tela, vindo. False se nenhuma beira tem lugar.
function spawnAtEdge(context: EnemyContext): boolean {
  const spot = pickEdgeSpot(context);

  if (spot === null) {
    return false;
  }
  addEnemy(context, spot, true);
  return true;
}

// Quem se recolheu com o galo e não coube na virada volta primeiro, com a mesma parte da vida
function addEnemy(context: EnemyContext, spot: Point, isArriving: boolean): void {
  const { draft } = context;
  const enemy = createSceneEnemy(draft, pickArrivalId(context), spot, context.random);
  restoreHp(draft, enemy);
  draft.enemies.push(isArriving ? { ...enemy, isArriving } : enemy);
}

// Centro de um ladrilho livre, de preferência a enemyMinSpawnDistance da personagem
export function pickSpawnSpot(context: EnemyContext): Point | null {
  const { draft, map, random } = context;
  const player = getPlayerPoint(draft);
  const freeSpots = listFreeTileCenters(map);
  const farSpots = freeSpots.filter(
    (spot) => getDistance(spot, player) >= BALANCE.enemyMinSpawnDistance,
  );
  const options = farSpots.length > 0 ? farSpots : freeSpots;
  return options.length > 0 ? pickRandom(options, random) : null;
}

/**
 * Sorteia um lugar logo fora da tela, sem ninguém ver a visagem nascer.
 *
 * @param context Contexto do passo. Só o sorteio avança.
 * @returns Centro de um ladrilho livre a até waveEdgeDepth da beira da tela e a pelo menos
 *          enemyMinSpawnDistance da personagem. Com a chance waveAheadChance, do lado para onde ela
 *          anda; senão, de qualquer lado. Null sem lugar (mapa que cabe inteiro na tela).
 */
export function pickEdgeSpot(context: EnemyContext): Point | null {
  const { draft, map, random } = context;
  const { viewMargin } = FOREST_TURNS;
  const player = getPlayerPoint(draft);
  const view = getViewRect(map, player);
  const spots = listFreeTileCenters(map).filter(
    (spot) =>
      !isInRect(spot, view, viewMargin) &&
      isInRect(spot, view, viewMargin + BALANCE.waveEdgeDepth) &&
      getDistance(spot, player) >= BALANCE.enemyMinSpawnDistance,
  );

  if (spots.length === 0) {
    return null;
  }

  const ahead = spots.filter((spot) => isAhead(draft, spot));
  const wantsAhead = rollChance(BALANCE.waveAheadChance, random);
  return pickRandom(wantsAhead && ahead.length > 0 ? ahead : spots, random);
}

// O ponto está do lado para onde a personagem anda (ou andou por último)
function isAhead(draft: ExpeditionScene, spot: Point): boolean {
  const player = getPlayerPoint(draft);
  const along =
    (spot.x - player.x) * draft.facingX + (spot.y - player.y) * draft.facingY;
  return along >= getDistance(spot, player) * AHEAD_COSINE;
}
