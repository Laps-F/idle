/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionForest.ts
 * O que faz: as viradas da mata na expedição (docs/expedicao-variada.md, partes 2 e 3): o
 * sorteio da ordem, as fases (galo, respiro, virada e a volta da onda de sempre), quem se
 * recolhe, quantas visagens chegam e quando os tocos acendem e apagam. O que cada virada faz
 * fica em src/domain/expeditionForestTurns.ts, a Mula em expeditionMule.ts, os tocos em
 * expeditionStumps.ts e a Botija em expeditionBotija.ts. Os números estão em
 * src/data/forestTurns.ts.
 *
 * Regras:
 *   - Em cada hora de startSeconds o galo canta e começa o respiro (phase "breath"): nada
 *     nasce, as visagens comuns perdem a pista por lostTrailSeconds e as que a tela não
 *     mostra saem do mapa. A cena guarda a fração de vida de cada uma (retreated).
 *     Visagem que a pessoa está vendo nunca some.
 *   - Quem se recolhe não foi derrotado: não entra na bolsa, na barra de bênção nem nos eventos.
 *   - Depois do respiro a virada chega (phase "turn"), com quem se recolheu, no nível da hora e
 *     com a mesma fração de vida. No mínimo minEnemies, sem passar do teto do mapa (só a fila do
 *     Estouro passa, para não sair com menos de minLine).
 *   - Junto com a virada acendem dois tocos (menos na Botija), que apagam no fim dela.
 *   - Quem não coube na virada volta com a onda de sempre, que recomeça no fim dela.
 *   - A menos de bossMarginSeconds da chegada do Corpo-Seco, ou com ele no mapa, a virada é
 *     pulada. Vencido o chefe, as que faltam acontecem.
 *   - Todo sorteio sai da fonte da cena: a mesma seed dá as mesmas viradas.
 *
 * Pureza: as funções de passo alteram só a cena de trabalho (o "draft" de advanceScene) e as
 * listas do contexto, como o resto do passo da cena.
 *
 * Mapa:
 *   1. Montagem
 *   2. Fases
 *   3. Quem se recolhe e quantas voltam
 */

import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom } from '../utils/random';
import type { RandomSource } from '../utils/random';
import { countRegularEnemies, getEnemyCap } from './expeditionEnemies';
import type { EnemyContext } from './expeditionEnemies';
import { TURN_RULES } from './expeditionForestTurns';
import { fadeStumps, lightStumps, updateStumps } from './expeditionStumps';
import { getPlayerPoint, getViewRect, isInRect, SCENE_EPSILON } from './sceneGeometry';
import type { ExpeditionScene, ForestTurnId, SceneEnemy, SceneForest } from './types';

// Hora que já passou há mais tempo que isto não acontece mais (cena montada no meio da partida)
const LATE_SECONDS = 1;


// =============================================================================
// =============================================================================
// M O N T A G E M

/**
 * Sorteia as viradas da partida: uma por hora de startSeconds, sem repetir.
 *
 * @param random Fonte de sorteio da cena.
 * @returns Os ids, na ordem das horas. Com menos viradas que horas, as últimas ficam sem.
 */
export function drawForestTurns(random: RandomSource): ForestTurnId[] {
  const pool = FOREST_TURNS.turns.map((turn) => turn.id);
  const order: ForestTurnId[] = [];

  while (order.length < FOREST_TURNS.startSeconds.length && pool.length > 0) {
    const picked = pickRandom(pool, random);
    order.push(picked);
    pool.splice(pool.indexOf(picked), 1);
  }

  return order;
}

// As viradas no começo da partida, com a ordem já sorteada. Ordem vazia: nenhuma virada.
export function createSceneForest(order: readonly ForestTurnId[]): SceneForest {
  return {
    order: [...order],
    nextTurn: 0,
    phase: 'none',
    turnId: null,
    secondsLeft: 0,
    retreated: [],
    pulsesLeft: 0,
    pulseTimer: 0,
    mule: null,
    stumps: [],
    botija: null,
    prizes: 0,
    giftsWaiting: 0,
    isGiftOffer: false,
  };
}

// O nome de uma virada (src/data/forestTurns.ts)
export function getForestTurnName(turnId: ForestTurnId): string {
  return FOREST_TURNS.turns.find((turn) => turn.id === turnId)?.name ?? turnId;
}


// =============================================================================
// =============================================================================
// F A S E S

/**
 * Um passo das viradas: confere a hora do galo, conta o respiro e anda com a virada.
 *
 * @param context Contexto do passo. Altera draft.forest, draft.enemies, a vida de quem está em
 *                campo (Mula e toco de cura), a escolha de bênção (prêmios) e os eventos.
 * @param seconds Duração do passo.
 */
export function updateForest(context: EnemyContext, seconds: number): void {
  const { forest } = context.draft;

  if (forest.phase === 'none' || forest.turnId === null) {
    startBreathIfTime(context);
    return;
  }

  if (forest.phase === 'turn') {
    updateStumps(context, seconds); // antes da Mula: o toco de cura não levanta quem ela derrubou
    TURN_RULES[forest.turnId].update(context, seconds);
  }
  forest.secondsLeft = Math.max(0, forest.secondsLeft - seconds);

  if (forest.secondsLeft > SCENE_EPSILON) {
    return;
  }
  if (forest.phase === 'breath') {
    startTurn(context, forest.turnId);
  } else {
    TURN_RULES[forest.turnId].leave(context);
    fadeStumps(context);
    endTurn(forest);
  }
}

// Chegou a hora marcada: o galo canta, ou a virada é pulada por causa do Corpo-Seco
function startBreathIfTime(context: EnemyContext): void {
  const { draft } = context;
  const { forest } = draft;
  const turnId = forest.order[forest.nextTurn];
  const startsAt = FOREST_TURNS.startSeconds[forest.nextTurn];

  if (turnId === undefined || startsAt === undefined || draft.elapsedSeconds < startsAt) {
    return;
  }

  forest.nextTurn += 1;

  if (draft.elapsedSeconds > startsAt + LATE_SECONDS || isTooCloseToBoss(draft, startsAt)) {
    return;
  }

  forest.phase = 'breath';
  forest.turnId = turnId;
  forest.secondsLeft = FOREST_TURNS.breathSeconds;
  context.events.push({ type: 'rooster', x: draft.playerX, y: draft.playerY });
  retreatUnseen(context);
}

// O Corpo-Seco está no mapa, ou chega logo depois desta hora
function isTooCloseToBoss(draft: ExpeditionScene, startsAt: number): boolean {
  return (
    draft.bossState === 'present' ||
    (draft.bossState === 'waiting' &&
      draft.bossArrivalSeconds - startsAt < FOREST_TURNS.bossMarginSeconds)
  );
}

// Fim do respiro: a virada chega com as visagens dela e, se for o caso, os tocos acendem
function startTurn(context: EnemyContext, turnId: ForestTurnId): void {
  const { draft } = context;
  draft.forest.phase = 'turn';
  draft.forest.secondsLeft = FOREST_TURNS.turnSeconds;
  context.events.push({
    type: 'forestTurn',
    x: draft.playerX,
    y: draft.playerY,
    turnId,
    name: getForestTurnName(turnId),
  });
  TURN_RULES[turnId].arrive(context, countArrivals(draft));

  if (TURN_RULES[turnId].hasStumps) {
    lightStumps(context);
  }
}

// Fim da virada: a onda de sempre recomeça. As visagens que vieram com ela ficam.
function endTurn(forest: SceneForest): void {
  forest.phase = 'none';
  forest.turnId = null;
  forest.secondsLeft = 0;
}


// =============================================================================
// =============================================================================
// Q U E M   S E   R E C O L H E   E   Q U A N T A S   V O L T A M

// O galo canta: todas as comuns perdem a pista, e as que a tela não mostra saem do mapa
function retreatUnseen(context: EnemyContext): void {
  const { draft, map } = context;
  const view = getViewRect(map, getPlayerPoint(draft));
  const staying: SceneEnemy[] = [];

  for (const enemy of draft.enemies) {
    if (enemy.isBoss) {
      staying.push(enemy);
    } else if (isInRect(enemy, view, FOREST_TURNS.viewMargin)) {
      enemy.confusedSeconds = Math.max(enemy.confusedSeconds, FOREST_TURNS.lostTrailSeconds);
      staying.push(enemy);
    } else {
      draft.forest.retreated.push(enemy.maxHp > 0 ? enemy.hp / enemy.maxHp : 1);
    }
  }

  draft.enemies = staying;
}

// Quantas visagens chegam: quem se recolheu, no mínimo minEnemies, sem passar do teto do mapa
function countArrivals(draft: ExpeditionScene): number {
  const wanted = Math.max(draft.forest.retreated.length, FOREST_TURNS.minEnemies);
  const room = Math.max(0, getEnemyCap(draft) - countRegularEnemies(draft));
  return Math.min(wanted, room);
}
