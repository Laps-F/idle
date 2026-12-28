/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionEnemies.ts
 * O que faz: as visagens no mapa da expedição: como nascem, passeiam, perseguem
 * e batem, quantas cabem, o jeito de cada uma (src/data/enemyBehaviors.ts), as
 * poças de lama e o chefe do fim (Corpo-Seco). Saiu de expeditionScene.ts em
 * 01/12/2026, junto com os jeitos (análise de 27/11/2026, opção A).
 *
 * Regras:
 *   - Perto da personagem e com a pista, a visagem persegue e bate ao encostar.
 *     Longe, ou sem a pista (Pés virados), passeia. A pista se espalha: o "perto"
 *     cresce com o tempo de partida (getAggroRange). Quem o robô e o motor chamam de
 *     perseguindo é a mesma conta (hasTrail).
 *   - Perseguindo, vai reto com a linha livre e contorna árvore e água sem ela
 *     (src/domain/expeditionPaths.ts). A investida do Vulto e a fila do Estouro
 *     continuam retas e param em árvore: é o abrigo da pessoa.
 *   - Perseguindo, usa o jeito dela quando a recarga acaba:
 *       blink: some (aviso) e reaparece no ponto marcado (reappearAt), sorteado no
 *         começo do aviso perto de onde a personagem estava. O ponto não anda com
 *         ela. Quem fica em cima dele leva a encostada, como em qualquer encostada;
 *       charge: para (aviso "!"), e investe em linha reta para onde a personagem
 *         estava no fim do aviso. Encostar na investida bate, como sempre;
 *       mud: deixa uma poça de lama onde está.
 *   - Lenta (Assobio) faz tudo mais devagar, também o aviso e a investida. Sem a
 *     pista, o aviso e a investida param, e o ponto de reaparecer some junto.
 *   - Ritmo dos jeitos: a recarga de cada jeito é dividida por enemyBehaviorRate
 *     (RunModifiers). O agravo "Jeito apressado" das Promessas aumenta esse ritmo,
 *     também para o Corpo-Seco.
 *   - Viradas da mata (src/domain/expeditionForest.ts) mudam os jeitos enquanto duram:
 *     no Estouro a investida tem rumo próprio (fixedDash) e não mira a personagem; na
 *     Cerração a Neblina só some quando todas somem juntas; no Atoleiro cabem mais
 *     poças, mas a lama nova nunca fecha a saída da personagem (leavesWayOut).
 *   - O chefe persegue sempre (não passeia), mais devagar, e bate mais forte. Não conta no teto
 *     de visagens. Quando ele chega, os golpes e o ritmo dele são do Duelo
 *     (src/domain/expeditionDuel.ts). Aqui ficam só o andar, a encostada e a corrida da investida:
 *     se ela bate em árvore de dentro do mapa, ele fica tonto.
 *
 * Pureza: as funções alteram só a cena de trabalho (o "draft" de advanceScene)
 * e a lista de eventos do contexto.
 *
 * Mapa:
 *   1. Tipos
 *   2. Visagem nova e quantas cabem
 *   3. Passo de uma visagem
 *   4. Jeitos: sumir, investir, lama
 *   5. Poças de lama
 *   6. Passeio
 */

import { BALANCE } from '../data/balance';
import { DUEL } from '../data/duel';
import { ENEMY_BEHAVIORS } from '../data/enemyBehaviors';
import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom } from '../utils/random';
import type { RandomSource } from '../utils/random';
import { getEnemy, getExpeditionMap, getMapSize, getTileAt } from './catalog';
import { getEnemyContactDamage, getWaveLevel } from './expeditionScaling';
import { getSpeedMultiplier, isConfused, updateEnemyStatus } from './expeditionSpecials';
import type { SpecialContext } from './expeditionSpecials';
import { getChasePoint } from './expeditionPaths';
import { getEnemyMaxHp } from './formulas';
import {
  getDistance,
  getPlayerPoint,
  isWalkablePosition,
  listFreeTileCenters,
  SCENE_EPSILON,
} from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type {
  EnemyBehaviorDef,
  ExpeditionMapDef,
  ExpeditionScene,
  ForestTurnId,
  SceneEnemy,
  SceneMudPool,
} from './types';

// =============================================================================
// =============================================================================
// T I P O S

// O que as visagens precisam do passo da cena. O StepContext de expeditionScene.ts serve.
export type EnemyContext = SpecialContext;

// Quantas vezes a visagem tenta achar um ponto livre para passear antes de ficar parada
const WANDER_ATTEMPTS = 6;

const SECONDS_PER_MINUTE = 60;

// Em quantos pedaços o passo da investida é conferido contra árvore e água
const DASH_STEPS = 4;

// Atoleiro: direções conferidas em volta da personagem, e de quanto em quanto
const WAY_OUT_DIRECTIONS = 16;
const WAY_OUT_STEP = 0.5;


// =============================================================================
// =============================================================================
// V I S A G E M   N O V A   E   Q U A N T A S   C A B E M

/**
 * Monta uma visagem nova no ponto pedido, no nível da onda atual.
 *
 * @param draft Cena de trabalho. Só é lida (nível, tempo, vida de referência), e o
 *              número da visagem avança.
 * @param enemyId Visagem (src/data/enemies.ts).
 * @param spot Centro de onde ela nasce.
 * @param random Fonte de sorteio (tempo parada e recarga inicial do jeito).
 * @param isBoss Se é o chefe do fim: vida de chefe, encostada mais forte.
 * @returns A visagem, ainda fora do mapa (quem chama põe em draft.enemies).
 */
export function createSceneEnemy(
  draft: ExpeditionScene,
  enemyId: string,
  spot: Point,
  random: RandomSource,
  isBoss = false,
): SceneEnemy {
  const enemyDef = getEnemy(enemyId);
  const map = getExpeditionMap(draft.mapId);
  const level = getWaveLevel(draft.baseLevel, map, draft.elapsedSeconds, draft.fixedStartLevel);
  const hpMultiplier = isBoss ? DUEL.hpMultiplier : 1;
  const maxHp = Math.max(1, Math.ceil(getEnemyMaxHp(level, enemyDef, isBoss) * hpMultiplier));
  const contact = getEnemyContactDamage(draft.contactBaseHp, level, draft.baseLevel, enemyDef);
  const behavior = ENEMY_BEHAVIORS[enemyId];

  const enemy: SceneEnemy = {
    uid: draft.nextEnemyUid,
    enemyId,
    level,
    x: spot.x,
    y: spot.y,
    hp: maxHp,
    maxHp,
    damage: isBoss ? contact * BALANCE.expeditionBossContactMultiplier : contact,
    hitCooldown: 0,
    targetX: spot.x,
    targetY: spot.y,
    waitSeconds: rollWaitSeconds(random),
    slowSeconds: 0,
    slowMultiplier: 1,
    confusedSeconds: 0,
    burnSeconds: 0,
    burnDps: 0,
    burnTickSeconds: 0,
    isBoss,
    behaviorCooldown:
      behavior === undefined ? 0 : random() * getBehaviorCooldown(draft, behavior),
    behaviorPhase: 'none',
    phaseSeconds: 0,
    dashX: 0,
    dashY: 0,
    dashLeft: 0,
    reappearAt: null,
  };

  draft.nextEnemyUid += 1;
  return enemy;
}

// Quantas visagens contam no teto (o chefe não conta)
export function countRegularEnemies(draft: ExpeditionScene): number {
  return draft.enemies.filter((enemy) => !enemy.isBoss).length;
}

// Quantas visagens cabem no mapa agora: o teto do começo, mais o de cada minuto, vezes maxEnemies
export function getEnemyCap(draft: ExpeditionScene): number {
  const minutes = draft.elapsedSeconds / SECONDS_PER_MINUTE;
  const extraEnemies = Math.floor(minutes * BALANCE.waveMaxEnemiesPerMinute);
  return Math.round((BALANCE.waveMaxEnemiesStart + extraEnemies) * draft.modifiers.maxEnemies);
}

// O Corpo-Seco está lutando no Duelo: os golpes e o ritmo são de lá
function isDueling(draft: ExpeditionScene, enemy: SceneEnemy): boolean {
  return enemy.isBoss && draft.duel?.phase === 'fight';
}

// Tonto ou no meio da varrida, ele não anda e não bate
function isHeldByDuel(draft: ExpeditionScene, enemy: SceneEnemy): boolean {
  const duel = draft.duel ?? null;
  return enemy.isBoss && duel !== null && (duel.stunnedSeconds > 0 || duel.sweep !== null);
}

// A virada pedida está no mapa agora (no respiro antes dela, ainda não)
export function isTurnOn(scene: ExpeditionScene, turnId: ForestTurnId): boolean {
  return scene.forest.phase === 'turn' && scene.forest.turnId === turnId;
}


// =============================================================================
// =============================================================================
// P A S S O   D E   U M A   V I S A G E M

/**
 * A que distância da personagem uma visagem comum começa a perseguir (a pista se espalha).
 *
 * Fórmula: enemyAggroRange + enemyAggroRangePerMinute × minutos de partida, sem degraus.
 * O chefe não depende dela: persegue sempre (hasTrail).
 *
 * @param elapsedSeconds Tempo de partida, sem as pausas (scene.elapsedSeconds).
 * @returns Distância em ladrilhos: 9 no começo, 25 aos 4 minutos.
 */
export function getAggroRange(elapsedSeconds: number): number {
  const minutes = Math.max(0, elapsedSeconds) / SECONDS_PER_MINUTE;
  return BALANCE.enemyAggroRange + BALANCE.enemyAggroRangePerMinute * minutes;
}

/**
 * Diz se a visagem está com a pista: é ela que persegue, em vez de passear. O motor e o robô
 * (tools/robo/sceneReader.ts) usam esta mesma conta.
 *
 * @param scene Cena da expedição.
 * @param enemy Visagem.
 * @returns true com a personagem ao alcance (getAggroRange). O chefe e quem está chegando por uma
 *          beira da tela (isArriving) têm a pista de qualquer distância. Pés virados tira a pista
 *          de todos.
 */
export function hasTrail(scene: ExpeditionScene, enemy: SceneEnemy): boolean {
  const distance = getDistance(enemy, getPlayerPoint(scene));
  const isNear = distance <= getAggroRange(scene.elapsedSeconds);
  return !isConfused(enemy) && (enemy.isBoss || enemy.isArriving === true || isNear);
}

/**
 * Um passo de uma visagem: estados dos golpes, jeito, perseguição ou passeio.
 *
 * @param context Contexto do passo.
 * @param enemy Visagem (alterada no lugar).
 * @param seconds Duração do passo.
 */
export function updateEnemy(context: EnemyContext, enemy: SceneEnemy, seconds: number): void {
  const player = getPlayerPoint(context.draft);
  const distance = getDistance(enemy, player);
  enemy.hitCooldown = Math.max(0, enemy.hitCooldown - seconds);
  updateEnemyStatus(context, enemy, seconds);

  if (enemy.hp <= 0 || isHeldByDuel(context.draft, enemy)) {
    return;
  }

  const movingSeconds = seconds * getSpeedMultiplier(enemy);
  const isChasing = hasTrail(context.draft, enemy);

  if (isConfused(enemy) && enemy.behaviorPhase !== 'none') {
    enemy.behaviorPhase = 'none'; // sem a pista, o aviso e a investida param
    enemy.reappearAt = null;
    enemy.fixedDash = null;
  }
  enemy.behaviorCooldown = Math.max(0, enemy.behaviorCooldown - movingSeconds);

  if (enemy.behaviorPhase !== 'none') {
    updateBehaviorPhase(context, enemy, movingSeconds);
    touchPlayer(context, enemy);
    return;
  }

  if (isChasing) {
    const speed = enemy.isBoss ? BALANCE.expeditionBossSpeedMultiplier : 1;
    chasePlayer(context, enemy, distance, movingSeconds * speed);
    touchPlayer(context, enemy);
    startBehaviorIfReady(context, enemy, getDistance(enemy, player));
  } else {
    wander(context, enemy, movingSeconds);
  }
}

// Anda até encostar na personagem: reto com a linha livre, ou pelo caminho que contorna árvore e
// água (src/domain/expeditionPaths.ts)
function chasePlayer(
  context: EnemyContext,
  enemy: SceneEnemy,
  distance: number,
  seconds: number,
): void {
  const point = getChasePoint(context.map, enemy, getPlayerPoint(context.draft));
  const pointDistance = getDistance(enemy, point);
  const stepLength = Math.min(
    BALANCE.enemyChaseSpeed * seconds,
    Math.max(0, distance - BALANCE.enemyContactRange * 0.8),
    pointDistance,
  );

  if (stepLength > 0 && pointDistance > SCENE_EPSILON) {
    const nextX = enemy.x + ((point.x - enemy.x) / pointDistance) * stepLength;
    const nextY = enemy.y + ((point.y - enemy.y) / pointDistance) * stepLength;
    walkTo(context, enemy, nextX, nextY);
  }
}

// Um passo curto até o ponto. Encostada em árvore ou água, desliza pelo eixo livre.
function walkTo(context: EnemyContext, enemy: SceneEnemy, nextX: number, nextY: number): void {
  const isFree = isWalkablePosition(context.map, nextX, nextY);

  if (isFree || isWalkablePosition(context.map, nextX, enemy.y)) {
    enemy.x = nextX;
  }
  if (isFree || isWalkablePosition(context.map, enemy.x, nextY)) {
    enemy.y = nextY;
  }
}

// Encostada na personagem e fora da recarga, a visagem bate. No Redemoinho, não acerta.
// Sumindo (aviso do "blink"), não bate.
function touchPlayer(context: EnemyContext, enemy: SceneEnemy): void {
  const { draft } = context;
  const distance = getDistance(enemy, getPlayerPoint(draft));
  const isFading = enemy.behaviorPhase === 'windup' && getBehavior(enemy)?.kind === 'blink';

  if (
    distance > BALANCE.enemyContactRange ||
    enemy.hitCooldown > 0 ||
    draft.invulnerableSeconds > 0 ||
    isFading
  ) {
    return;
  }

  enemy.hitCooldown = BALANCE.enemyHitCooldownSeconds;

  if (enemy.behaviorPhase === 'dash' && draft.duel && isDueling(draft, enemy)) {
    draft.duel.blows.charge.hit += 1;
    hurtPlayer(context, getShareDamage(draft, DUEL.charge.damage));
    return;
  }
  hurtPlayer(context, Math.max(1, Math.ceil(enemy.damage * draft.modifiers.damageTaken)));
}

// Dano de um golpe que tira uma parte da vida máxima de quem está em campo
export function getShareDamage(draft: ExpeditionScene, share: number): number {
  return Math.max(1, Math.ceil(draft.playerMaxHp * share * draft.modifiers.damageTaken));
}

// Tira vida de quem está em campo, pisca, conta o golpe e avisa a tela. Quem chama já conferiu se
// ela pode levar (invulnerableSeconds).
export function hurtPlayer(context: EnemyContext, damage: number): void {
  const { draft } = context;
  draft.playerHp = Math.max(0, draft.playerHp - damage);
  draft.hurtSeconds = BALANCE.hurtFlashSeconds;
  draft.stats.hitsTaken += 1;
  context.events.push({ type: 'hurt', x: draft.playerX, y: draft.playerY, damage });
}


// =============================================================================
// =============================================================================
// J E I T O S :   S U M I R ,   I N V E S T I R ,   L A M A

// Jeito da visagem, ou undefined se ela só persegue
function getBehavior(enemy: SceneEnemy): EnemyBehaviorDef | undefined {
  return ENEMY_BEHAVIORS[enemy.enemyId];
}

// Recarga do jeito na partida: a do jeito dividida pelo ritmo dos jeitos (enemyBehaviorRate,
// que o agravo "Jeito apressado" das Promessas aumenta). No Atoleiro, a lama vem mais vezes.
// Ritmo inválido: recarga normal.
function getBehaviorCooldown(draft: ExpeditionScene, behavior: EnemyBehaviorDef): number {
  const isMire = behavior.kind === 'mud' && isTurnOn(draft, 'atoleiro');
  const rate = draft.modifiers.enemyBehaviorRate * (isMire ? FOREST_TURNS.mire.behaviorRate : 1);
  return rate > 0 ? behavior.cooldownSeconds / rate : behavior.cooldownSeconds;
}

// Perseguindo e com a recarga pronta: começa o jeito (ou, na lama, só deixa a poça)
function startBehaviorIfReady(context: EnemyContext, enemy: SceneEnemy, distance: number): void {
  const behavior = getBehavior(enemy);

  if (behavior === undefined || enemy.behaviorCooldown > 0 || isDueling(context.draft, enemy)) {
    return;
  }

  switch (behavior.kind) {
    case 'blink':
      if (context.draft.forest.turnId === 'cerracao') {
        return; // na Cerração, e no respiro antes dela, só somem juntas (expeditionForestTurns.ts)
      }
      if (distance <= behavior.triggerRange && distance > behavior.maxDistance + 1) {
        enemy.reappearAt = pickReappearPoint(context, behavior);
        beginWindup(context, enemy, behavior.windupSeconds);
      }
      return;
    case 'charge':
      if (distance <= behavior.triggerRange && distance > BALANCE.enemyContactRange) {
        beginWindup(context, enemy, behavior.windupSeconds);
      }
      return;
    case 'mud':
      dropMudPool(context, enemy, behavior);
      enemy.behaviorCooldown = getBehaviorCooldown(context.draft, behavior);
      return;
  }
}

// Para e avisa: o desenho mostra o aviso e o evento "warn" chama a atenção
export function beginWindup(context: EnemyContext, enemy: SceneEnemy, seconds: number): void {
  enemy.behaviorPhase = 'windup';
  enemy.phaseSeconds = seconds;
  context.events.push({ type: 'warn', x: enemy.x, y: enemy.y });
}

// Aviso correndo, investida andando, ou o fim de cada um
function updateBehaviorPhase(context: EnemyContext, enemy: SceneEnemy, seconds: number): void {
  const behavior = getBehavior(enemy);

  if (behavior === undefined) {
    enemy.behaviorPhase = 'none';
    return;
  }

  if (enemy.behaviorPhase === 'dash' && behavior.kind === 'charge') {
    dash(context, enemy, behavior, seconds);
    return;
  }

  enemy.phaseSeconds = Math.max(0, enemy.phaseSeconds - seconds);

  if (enemy.phaseSeconds > SCENE_EPSILON) {
    return;
  }

  enemy.behaviorCooldown = getBehaviorCooldown(context.draft, behavior);

  if (behavior.kind === 'blink') {
    reappear(enemy);
    enemy.behaviorPhase = 'none';
  } else if (behavior.kind === 'charge') {
    beginDash(context, enemy, behavior);
  } else {
    enemy.behaviorPhase = 'none';
  }
}

// Sorteia onde a visagem vai reaparecer: um ladrilho livre entre minDistance e maxDistance de
// onde a personagem está agora, a pelo menos "gap" dos pontos de "avoid" (as outras marcas da
// Cerração). Null sem lugar.
export function pickReappearPoint(
  context: EnemyContext,
  behavior: Extract<EnemyBehaviorDef, { kind: 'blink' }>,
  avoid: readonly Point[] = [],
  gap = 0,
): Point | null {
  const player = getPlayerPoint(context.draft);
  const spots = listFreeTileCenters(context.map).filter((spot) => {
    const distance = getDistance(spot, player);
    const isApart = avoid.every((mark) => getDistance(spot, mark) >= gap);
    return isApart && distance >= behavior.minDistance && distance <= behavior.maxDistance;
  });

  return spots.length === 0 ? null : pickRandom(spots, context.random);
}

// Reaparece no ponto marcado no começo do aviso, esteja onde estiver a personagem. Sem ponto,
// fica onde está.
function reappear(enemy: SceneEnemy): void {
  const spot = enemy.reappearAt;
  enemy.reappearAt = null;

  if (spot === null) {
    return;
  }

  enemy.x = spot.x;
  enemy.y = spot.y;
  enemy.targetX = spot.x;
  enemy.targetY = spot.y;
}

// Mira onde a personagem está agora e começa a investida. Com rumo já decidido (Estouro), segue
// o rumo e não mira ninguém.
function beginDash(
  context: EnemyContext,
  enemy: SceneEnemy,
  behavior: Extract<EnemyBehaviorDef, { kind: 'charge' }>,
): void {
  const fixedDash = enemy.fixedDash ?? null;
  enemy.fixedDash = null;

  if (fixedDash !== null) {
    enemy.behaviorPhase = 'dash';
    enemy.dashX = fixedDash.directionX;
    enemy.dashY = fixedDash.directionY;
    enemy.dashLeft = fixedDash.distance;
    return;
  }

  const player = getPlayerPoint(context.draft);
  const distance = getDistance(enemy, player);

  if (distance <= SCENE_EPSILON) {
    enemy.behaviorPhase = 'none';
    return;
  }

  enemy.behaviorPhase = 'dash';
  enemy.dashX = (player.x - enemy.x) / distance;
  enemy.dashY = (player.y - enemy.y) / distance;
  enemy.dashLeft = behavior.maxDistance;
}

// O corpo neste ponto encosta numa árvore de dentro do mapa. A beira e a água não contam: nelas o
// Corpo-Seco só para.
function hitsInnerTree(map: ExpeditionMapDef, x: number, y: number): boolean {
  const { width, height } = getMapSize(map);

  return [-1, 1].some((sideX) =>
    [-1, 1].some((sideY) => {
      const column = Math.floor(x + sideX * BALANCE.bodyRadius);
      const row = Math.floor(y + sideY * BALANCE.bodyRadius);
      const isInside = column > 0 && row > 0 && column < width - 1 && row < height - 1;
      return isInside && getTileAt(map, column, row)?.id === 'arvore';
    }),
  );
}

// Anda reto e rápido. Para ao bater em árvore ou água, ou ao acabar a distância.
function dash(
  context: EnemyContext,
  enemy: SceneEnemy,
  behavior: Extract<EnemyBehaviorDef, { kind: 'charge' }>,
  seconds: number,
): void {
  const total = Math.min(enemy.dashLeft, behavior.speed * seconds);
  const piece = total / DASH_STEPS;

  for (let step = 0; step < DASH_STEPS; step += 1) {
    const nextX = enemy.x + enemy.dashX * piece;
    const nextY = enemy.y + enemy.dashY * piece;

    if (!isWalkablePosition(context.map, nextX, nextY)) {
      const left = enemy.dashLeft;
      enemy.dashLeft = 0;
      if (context.draft.duel && isDueling(context.draft, enemy)) {
        const run = behavior.maxDistance - left;
        const isStunned = run >= DUEL.stun.minRun && hitsInnerTree(context.map, nextX, nextY);
        context.draft.duel.stunnedSeconds = isStunned ? DUEL.stun.seconds : 0;
      }
      break;
    }

    enemy.x = nextX;
    enemy.y = nextY;
    enemy.dashLeft -= piece;
    touchPlayer(context, enemy);
  }

  if (enemy.dashLeft <= SCENE_EPSILON) {
    enemy.behaviorPhase = 'none';
    enemy.dashLeft = 0;
  }
}


// =============================================================================
// =============================================================================
// P O Ç A S   D E   L A M A

// Deixa uma poça onde a visagem está, se o mapa ainda não tiver poças demais. No Atoleiro cabem
// mais, mas nenhuma nova fecha a saída da personagem.
function dropMudPool(
  context: EnemyContext,
  enemy: SceneEnemy,
  behavior: Extract<EnemyBehaviorDef, { kind: 'mud' }>,
): void {
  const { draft } = context;
  const isMire = isTurnOn(draft, 'atoleiro');
  const maxPools = isMire ? FOREST_TURNS.mire.maxPools : behavior.maxPools;

  if (draft.mudPools.length >= maxPools) {
    return;
  }

  const pool: SceneMudPool = {
    uid: draft.nextMudUid,
    x: enemy.x,
    y: enemy.y,
    radius: behavior.radius,
    secondsLeft: behavior.durationSeconds,
    slowMultiplier: behavior.slowMultiplier,
  };

  if (isMire && !leavesWayOut(draft, context.map, pool)) {
    return;
  }

  draft.mudPools.push(pool);
  draft.nextMudUid += 1;
}

/**
 * Diz se a personagem continua com saída sem lama depois desta poça.
 *
 * Confere WAY_OUT_DIRECTIONS direções em volta dela, até clearDistance: a direção está livre se
 * não encosta em árvore, água nem poça. A poça em que ela já está não conta: o que importa é
 * poder sair dela para o seco. Uma poça que não fecha direção nenhuma sempre pode.
 *
 * @param draft Cena, com as poças que já existem.
 * @param map Mapa da cena.
 * @param pool A poça nova.
 * @returns true se sobram pelo menos clearDirections (src/data/forestTurns.ts), ou se a poça
 *          não muda nada para quem está em campo. Poça em cima da personagem: false.
 */
export function leavesWayOut(
  draft: ExpeditionScene,
  map: ExpeditionMapDef,
  pool: SceneMudPool,
): boolean {
  if (getDistance(pool, getPlayerPoint(draft)) <= pool.radius) {
    return false;
  }

  const before = countClearDirections(draft, map, draft.mudPools);
  const after = countClearDirections(draft, map, [...draft.mudPools, pool]);
  return after === before || after >= FOREST_TURNS.mire.clearDirections;
}

// Quantas direções a partir da personagem não têm árvore, água nem lama até clearDistance, sem
// contar a poça em que ela já está
export function countClearDirections(
  draft: ExpeditionScene,
  map: ExpeditionMapDef,
  pools: readonly SceneMudPool[],
): number {
  const player = getPlayerPoint(draft);
  const around = pools.filter((pool) => getDistance(pool, player) > pool.radius);
  const steps = Math.ceil(FOREST_TURNS.mire.clearDistance / WAY_OUT_STEP);
  let clear = 0;

  for (let index = 0; index < WAY_OUT_DIRECTIONS; index += 1) {
    const angle = (index / WAY_OUT_DIRECTIONS) * 2 * Math.PI;
    let isClear = true;

    for (let step = 0; step <= steps && isClear; step += 1) {
      const point = {
        x: player.x + Math.cos(angle) * step * WAY_OUT_STEP,
        y: player.y + Math.sin(angle) * step * WAY_OUT_STEP,
      };
      isClear =
        isWalkablePosition(map, point.x, point.y) &&
        !around.some((pool) => getDistance(pool, point) <= pool.radius);
    }
    clear += isClear ? 1 : 0;
  }

  return clear;
}

// As poças secam com o tempo
export function updateMudPools(draft: ExpeditionScene, seconds: number): void {
  if (draft.mudPools.length === 0) {
    return;
  }

  for (const pool of draft.mudPools) {
    pool.secondsLeft -= seconds;
  }
  draft.mudPools = draft.mudPools.filter((pool) => pool.secondsLeft > SCENE_EPSILON);
}

// Velocidade da personagem no chão onde ela está: a da poça mais lenta, ou 1 fora delas
export function getTerrainSpeedMultiplier(draft: ExpeditionScene): number {
  const player = getPlayerPoint(draft);
  let multiplier = 1;

  for (const pool of draft.mudPools) {
    if (getDistance(pool, player) <= pool.radius) {
      multiplier = Math.min(multiplier, pool.slowMultiplier);
    }
  }

  return multiplier;
}


// =============================================================================
// =============================================================================
// P A S S E I O

// A visagem espera parada ou anda até o ponto escolhido. Ao chegar, escolhe outro.
function wander(context: EnemyContext, enemy: SceneEnemy, seconds: number): void {
  if (enemy.waitSeconds > 0) {
    enemy.waitSeconds = Math.max(0, enemy.waitSeconds - seconds);
    return;
  }

  const target = { x: enemy.targetX, y: enemy.targetY };
  const distanceLeft = getDistance(enemy, target);
  const stepLength = BALANCE.enemyWanderSpeed * seconds;

  if (distanceLeft <= stepLength) {
    enemy.x = target.x;
    enemy.y = target.y;
    chooseNextWander(context, enemy);
    return;
  }

  const nextX = enemy.x + ((target.x - enemy.x) / distanceLeft) * stepLength;
  const nextY = enemy.y + ((target.y - enemy.y) / distanceLeft) * stepLength;

  if (isWalkablePosition(context.map, nextX, nextY)) {
    enemy.x = nextX;
    enemy.y = nextY;
  } else {
    chooseNextWander(context, enemy);
  }
}

// Sorteia o tempo parada e o próximo ponto do passeio. Sem ponto livre, fica onde está.
function chooseNextWander(context: EnemyContext, enemy: SceneEnemy): void {
  const { map, random } = context;
  enemy.waitSeconds = rollWaitSeconds(random);
  enemy.targetX = enemy.x;
  enemy.targetY = enemy.y;

  for (let attempt = 0; attempt < WANDER_ATTEMPTS; attempt += 1) {
    const angle = random() * 2 * Math.PI;
    const distance = random() * BALANCE.enemyWanderRadius;
    const x = enemy.x + Math.cos(angle) * distance;
    const y = enemy.y + Math.sin(angle) * distance;

    if (isWalkablePosition(map, x, y)) {
      enemy.targetX = x;
      enemy.targetY = y;
      return;
    }
  }
}

// Tempo parada entre dois passeios, entre enemyWaitSecondsMin e enemyWaitSecondsMax
function rollWaitSeconds(random: RandomSource): number {
  const range = BALANCE.enemyWaitSecondsMax - BALANCE.enemyWaitSecondsMin;
  return BALANCE.enemyWaitSecondsMin + random() * range;
}
