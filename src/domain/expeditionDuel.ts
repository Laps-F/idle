/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionDuel.ts
 * O que faz: o Duelo com o Corpo-Seco. O galo canta, a mata se esvazia, e por até um minuto
 * sobram a personagem e ele. Os números ficam em src/data/duel.ts.
 *
 * O CEO decidiu em 27/12/2026 que o Duelo existe, e em 28/12 aceitou a regra abaixo (D1 a D6,
 * em docs/direcao-arte/decisoes.md). Quanto perigo ele tem (D7) espera a partida do CEO.
 *
 * Regras:
 *   - Galo (rooster): roosterSeconds antes da hora dele (scene.bossArrivalSeconds), as visagens
 *     perdem a pista e vão embora. Nenhuma nasce. Quem sai da tela some do mapa e fica guardada
 *     em duel.fled. O lado de onde ele vem é sorteado aqui.
 *   - Chegada: quem ainda está à vista some também, com a lama e os projéteis. Ele nasce entre
 *     minDistance e maxDistance da personagem, inteiro à vista (arrivalInset).
 *   - Luta (fight): um golpe por vez, com descanso entre eles. Perto, a varrida; no meio, a
 *     investida; longe, ou depois de duas investidas seguidas, as raízes. Sem sorteio.
 *       varrida: ele para, e a roda em volta dele pega quem não saiu. Da Promessa 1 em diante, três
 *         raízes acendem junto, num arco no caminho de quem foge reto. Antes de acender, a conta
 *         confere que existe saída em linha reta (hasEscape). Sem ela, sai a raiz do meio, e depois
 *         todas;
 *       investida: a linha mira onde a personagem vai estar quando ele chegar, se seguir no mesmo
 *         rumo, e trava charge.lockSeconds antes da corrida. Quem muda de rumo na trava escapa. A
 *         corrida é a de src/domain/expeditionEnemies.ts. Em árvore de dentro do mapa, ele fica
 *         tonto. Na beira e na água, só para;
 *       raízes: marcas no chão, uma onde a personagem está e as outras para onde ela anda.
 *   - O descanso só corre com ele livre: nem tonto, nem sem a pista (Pés virados), nem no meio de
 *     um golpe. Sem a pista, a varrida e a investida avisadas param, como em toda visagem. A marca
 *     das raízes que já está no chão continua.
 *   - Ele cai: a bolsa rende DUEL.winBonus a mais (finishExpedition, em expedition.ts), no lugar
 *     das visagens que fugiram. O tempo acaba: ele volta para a terra, e elas voltam depois com a
 *     vida que tinham.
 *   - Fim: calmSeconds de silêncio, e a onda e o mínimo na tela voltam (expeditionWaves.ts).
 *
 * Pureza: as funções alteram só a cena de trabalho (o "draft" de advanceScene) e as listas do
 * contexto.
 *
 * Mapa:
 *   1. Constantes
 *   2. Fases
 *   3. A mata foge
 *   4. Ele chega e vai embora
 *   5. Os golpes dele
 *   6. Investida: mirar à frente e travar
 *   7. Varrida e as raízes por fora
 *   8. Raízes
 */

import { BALANCE } from '../data/balance';
import { DUEL } from '../data/duel';
import { ENEMY_BEHAVIORS } from '../data/enemyBehaviors';
import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom } from '../utils/random';
import { getZone } from './catalog';
import { beginWindup, createSceneEnemy, getShareDamage, hurtPlayer } from './expeditionEnemies';
import type { EnemyContext } from './expeditionEnemies';
import { isConfused } from './expeditionSpecials';
import {
  getDistance,
  getPlayerPoint,
  getViewRect,
  isInRect,
  isWalkablePosition,
  listFreeTileCenters,
  SCENE_EPSILON,
} from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type {
  DuelMark,
  ExpeditionMapDef,
  ExpeditionScene,
  FledEnemy,
  SceneDuel,
  SceneEnemy,
} from './types';

// =============================================================================
// =============================================================================
// C O N S T A N T E S

// Uma visagem indo embora perde a pista e não passeia por este tempo, renovado a cada passo
const FLEE_SECONDS = 1;

// De quanto em quanto o caminho de quem anda é conferido contra árvore e água, em ladrilhos
const WALK_STEP = 0.25;

// A mira da investida se acerta em poucas voltas: quanto ele demora depende de onde ela vai estar
const AIM_ROUNDS = 6;

// Direções conferidas para a saída da varrida, e de quanto em quanto tempo
const ESCAPE_DIRECTIONS = 16;
const ESCAPE_STEP_SECONDS = 0.05;


// =============================================================================
// =============================================================================
// F A S E S

/**
 * Um passo do Duelo: o galo, a chegada, os golpes dele e a volta da mata.
 *
 * @param context Contexto do passo. Altera draft.duel, draft.enemies, draft.bossState, a vida de
 *                quem está em campo e os eventos.
 * @param seconds Duração do passo.
 * @param pickAnySpot Um lugar qualquer onde ele possa nascer, se não houver nenhum à vista.
 */
export function updateDuel(
  context: EnemyContext,
  seconds: number,
  pickAnySpot: () => Point | null,
): void {
  const { draft } = context;
  const secondsToBoss = draft.bossArrivalSeconds - draft.elapsedSeconds;

  if (draft.bossState === 'waiting' && !draft.duel && secondsToBoss <= DUEL.roosterSeconds) {
    startRooster(context, secondsToBoss);
  }

  const duel = draft.duel ?? null;

  switch (duel?.phase) {
    case 'rooster':
      sendAway(context, duel, seconds);
      duel.secondsLeft = Math.max(0, secondsToBoss);
      if (secondsToBoss <= SCENE_EPSILON) {
        startFight(context, duel, pickAnySpot);
      }
      return;
    case 'fight':
      updateFight(context, duel, seconds);
      return;
    case 'calm':
      duel.secondsLeft = Math.max(0, duel.secondsLeft - seconds);
      if (duel.secondsLeft <= SCENE_EPSILON) {
        duel.phase = 'over';
        draft.spawnTimer = 0;
      }
      return;
    default:
      return;
  }
}

// Alguém caiu e outra entrou: o descanso dele recomeça do zero
export function reviveRest(draft: ExpeditionScene): void {
  if (draft.duel?.phase === 'fight') {
    draft.duel.restSeconds = getRest(draft, getBoss(draft));
  }
}

// O Corpo-Seco caiu: a luta acaba na hora. O prêmio sai na volta (duelWon, em expedition.ts).
export function winDuel(draft: ExpeditionScene): void {
  if (draft.duel?.phase === 'fight') {
    calmDown(draft.duel);
  }
}

// O silêncio antes de a mata voltar. Nada dele fica no chão.
function calmDown(duel: SceneDuel): void {
  duel.phase = 'calm';
  duel.secondsLeft = DUEL.calmSeconds;
  duel.sweep = null;
  duel.roots = [];
  duel.rootsToCome = 0;
  duel.stunnedSeconds = 0;
}


// =============================================================================
// =============================================================================
// A   M A T A   F O G E

// O galo canta: o lado de onde ele vem já fica decidido
function startRooster(context: EnemyContext, secondsToBoss: number): void {
  const { draft } = context;
  const sides = ([1, -1] as const).filter((side) => listArrivalSpots(context, side).length > 0);

  draft.duel = {
    phase: 'rooster',
    secondsLeft: Math.max(0, secondsToBoss),
    side: sides.length > 0 ? pickRandom(sides, context.random) : 1,
    fled: [],
    restSeconds: DUEL.firstBlowSeconds,
    chargesInRow: 0,
    isChargeLocked: false,
    sweep: null,
    roots: [],
    rootsToCome: 0,
    nextRootSeconds: 0,
    rootHits: 0,
    stunnedSeconds: 0,
    playerX: draft.playerX,
    playerY: draft.playerY,
    blows: {
      charge: { made: 0, hit: 0 },
      sweep: { made: 0, hit: 0 },
      arc: { made: 0, hit: 0 },
      roots: { made: 0, hit: 0 },
    },
  };
  context.events.push({ type: 'rooster', x: draft.playerX, y: draft.playerY });
}

// As visagens correm para longe da personagem. Quem sai da tela some do mapa.
function sendAway(context: EnemyContext, duel: SceneDuel, seconds: number): void {
  const { draft, map } = context;
  const player = getPlayerPoint(draft);
  const view = getViewRect(map, player);
  const isHere = (enemy: SceneEnemy) => isInRect(enemy, view, FOREST_TURNS.viewMargin);

  duel.fled.push(...draft.enemies.filter((enemy) => !isHere(enemy)).map(toFled));
  draft.enemies = draft.enemies.filter(isHere);

  for (const enemy of draft.enemies) {
    enemy.confusedSeconds = Math.max(enemy.confusedSeconds, FLEE_SECONDS);
    enemy.waitSeconds = Math.max(enemy.waitSeconds, FLEE_SECONDS);
    runFrom(map, player, enemy, BALANCE.enemyChaseSpeed * seconds);
  }
}

function toFled(enemy: SceneEnemy): FledEnemy {
  const hpFraction = enemy.maxHp > 0 ? enemy.hp / enemy.maxHp : 1;
  return { enemyId: enemy.enemyId, level: enemy.level, hpFraction };
}

// Um passo para longe da personagem, deslizando em árvore e água
function runFrom(map: ExpeditionMapDef, player: Point, enemy: SceneEnemy, length: number): void {
  const distance = getDistance(enemy, player);

  if (distance <= SCENE_EPSILON) {
    return;
  }

  const nextX = enemy.x + ((enemy.x - player.x) / distance) * length;
  const nextY = enemy.y + ((enemy.y - player.y) / distance) * length;

  if (isWalkablePosition(map, nextX, enemy.y)) {
    enemy.x = nextX;
  }
  if (isWalkablePosition(map, enemy.x, nextY)) {
    enemy.y = nextY;
  }
}


// =============================================================================
// =============================================================================
// E L E   C H E G A   E   V A I   E M B O R A

// Os ladrilhos livres de um lado da personagem, à distância certa e na parte da tela que as faixas
// de cima e de baixo deixam ver. Vale também com a câmera encostada na beira do mapa.
function listArrivalSpots(context: EnemyContext, side: 1 | -1): Point[] {
  const { draft, map } = context;
  const player = getPlayerPoint(draft);
  const view = getViewRect(map, player);
  const { top, bottom, side: edge } = DUEL.arrivalInset;
  const seen = {
    left: view.left + edge,
    right: view.right - edge,
    top: view.top + top,
    bottom: view.bottom - bottom,
  };

  return listFreeTileCenters(map).filter((spot) => {
    const distance = getDistance(spot, player);
    return (
      (spot.x - player.x) * side > 0 &&
      distance >= DUEL.minDistance &&
      distance <= DUEL.maxDistance &&
      isInRect(spot, seen)
    );
  });
}

// A mata está vazia, e ele chega: do lado sorteado no galo, ou do outro, se não couber
function startFight(
  context: EnemyContext,
  duel: SceneDuel,
  pickAnySpot: () => Point | null,
): void {
  const { draft, map } = context;
  const wanted = listArrivalSpots(context, duel.side);
  const spots = wanted.length > 0 ? wanted : listArrivalSpots(context, duel.side === 1 ? -1 : 1);
  const spot = spots.length > 0 ? pickRandom(spots, context.random) : pickAnySpot();

  duel.fled.push(...draft.enemies.map(toFled));
  draft.enemies = [];
  draft.mudPools = [];
  draft.projectiles = [];

  if (spot === null) {
    sendBossAway(draft, duel); // sem lugar no mapa: ele não vem nesta partida
    return;
  }

  const bossId = getZone(map.zoneId).bossId;
  draft.enemies.push(createSceneEnemy(draft, bossId, spot, context.random, true));
  draft.bossState = 'present';
  duel.phase = 'fight';
  duel.secondsLeft = DUEL.fightSeconds;
  duel.side = spot.x >= draft.playerX ? 1 : -1;
  context.events.push({ type: 'boss', x: spot.x, y: spot.y, enemyId: bossId });
}

// Ele volta para a terra. Quem fugiu volta com a onda, com a vida que tinha.
function sendBossAway(draft: ExpeditionScene, duel: SceneDuel): void {
  draft.enemies = draft.enemies.filter((enemy) => !enemy.isBoss);
  draft.bossState = 'gone';
  draft.forest.retreated.push(...duel.fled.map((enemy) => enemy.hpFraction));
  calmDown(duel);
}


// =============================================================================
// =============================================================================
// O S   G O L P E S   D E L E

function getBoss(draft: ExpeditionScene): SceneEnemy | null {
  return draft.enemies.find((enemy) => enemy.isBoss) ?? null;
}

// Descanso entre dois golpes: menor com ele ferido e com o agravo "Jeito apressado"
function getRest(draft: ExpeditionScene, boss: SceneEnemy | null): number {
  const isHurt = boss !== null && boss.hp < boss.maxHp * DUEL.hurtHpFraction;
  const rate = draft.modifiers.enemyBehaviorRate;
  return (isHurt ? DUEL.hurtRestSeconds : DUEL.restSeconds) / (rate > 0 ? rate : 1);
}

function updateFight(context: EnemyContext, duel: SceneDuel, seconds: number): void {
  const { draft } = context;
  const boss = getBoss(draft);
  duel.secondsLeft = Math.max(0, duel.secondsLeft - seconds);

  if (boss === null || duel.secondsLeft <= SCENE_EPSILON) {
    sendBossAway(draft, duel);
    return;
  }

  const stride = {
    x: (draft.playerX - duel.playerX) / seconds,
    y: (draft.playerY - duel.playerY) / seconds,
  };
  duel.playerX = draft.playerX;
  duel.playerY = draft.playerY;
  updateRoots(context, duel, stride, seconds);

  if (isConfused(boss)) {
    duel.sweep = null;
    return;
  }
  if (duel.stunnedSeconds > 0) {
    duel.stunnedSeconds = Math.max(0, duel.stunnedSeconds - seconds);
    return;
  }
  if (duel.sweep !== null) {
    updateSweep(context, duel, duel.sweep, seconds);
    return;
  }
  if (boss.behaviorPhase === 'windup') {
    aimCharge(context, duel, boss, stride);
    return;
  }
  if (boss.behaviorPhase !== 'none' || duel.rootsToCome > 0 || duel.roots.length > 0) {
    return;
  }

  duel.restSeconds = Math.max(0, duel.restSeconds - seconds);

  if (duel.restSeconds <= SCENE_EPSILON) {
    startBlow(context, duel, boss, stride);
  }
}

// Escolhe o golpe pela distância. Sem golpe que sirva, ele só segue andando.
function startBlow(
  context: EnemyContext,
  duel: SceneDuel,
  boss: SceneEnemy,
  stride: Point,
): void {
  const { draft } = context;
  const promise = draft.promise ?? 0;
  const distance = getDistance(boss, getPlayerPoint(draft));
  const hasSweep = promise >= DUEL.sweep.fromPromise;
  const hasRoots = promise >= DUEL.roots.fromPromise;
  const isTired = duel.chargesInRow >= DUEL.maxChargesInRow;

  if (distance <= DUEL.nearRange && hasSweep) {
    duel.sweep = { x: boss.x, y: boss.y, secondsLeft: DUEL.sweep.warnSeconds };
    duel.chargesInRow = 0;
    duel.blows.sweep.made += 1;
    lightArc(context, duel, boss, stride);
  } else if (hasRoots && (distance > DUEL.farRange || isTired)) {
    duel.rootsToCome = DUEL.roots.marks;
    duel.nextRootSeconds = 0;
    duel.rootHits = 0;
    duel.chargesInRow = 0;
  } else if (distance <= DUEL.farRange) {
    const behavior = ENEMY_BEHAVIORS[boss.enemyId];
    beginWindup(context, boss, behavior?.kind === 'charge' ? behavior.windupSeconds : 0);
    duel.isChargeLocked = false;
    duel.chargesInRow += 1;
    duel.blows.charge.made += 1;
    aimCharge(context, duel, boss, stride);
  } else {
    return;
  }
  duel.restSeconds = getRest(draft, boss);
}


// =============================================================================
// =============================================================================
// I N V E S T I D A :   M I R A R   À   F R E N T E   E   T R A V A R

/**
 * Aponta a linha para onde a personagem vai estar quando ele chegar nela. Faltando
 * charge.lockSeconds, a linha trava, e o rumo não muda mais.
 *
 * @param context Contexto do passo.
 * @param duel O Duelo. Marca isChargeLocked.
 * @param boss O Corpo-Seco, avisando. O rumo vai em fixedDash, que a corrida e a tela já usam.
 * @param stride Velocidade da personagem agora, em ladrilhos por segundo.
 */
function aimCharge(
  context: EnemyContext,
  duel: SceneDuel,
  boss: SceneEnemy,
  stride: Point,
): void {
  const behavior = ENEMY_BEHAVIORS[boss.enemyId];

  if (duel.isChargeLocked || behavior?.kind !== 'charge') {
    return;
  }

  let aim = getPlayerPoint(context.draft);
  for (let round = 0; round < AIM_ROUNDS; round += 1) {
    const seconds = boss.phaseSeconds + getDistance(boss, aim) / behavior.speed;
    aim = walkAhead(context, stride, seconds, DUEL.charge.maxLead);
  }

  const distance = getDistance(boss, aim);
  if (distance > SCENE_EPSILON) {
    boss.fixedDash = {
      directionX: (aim.x - boss.x) / distance,
      directionY: (aim.y - boss.y) / distance,
      distance: behavior.maxDistance,
    };
  }
  duel.isChargeLocked = boss.phaseSeconds <= DUEL.charge.lockSeconds + SCENE_EPSILON;
}

// Onde a personagem vai estar daqui a "seconds" se seguir assim. Com árvore ou água no caminho, o
// último ponto livre antes dela.
function walkAhead(
  context: EnemyContext,
  stride: Point,
  seconds: number,
  maxLength = Infinity,
): Point {
  const player = getPlayerPoint(context.draft);
  const speed = Math.hypot(stride.x, stride.y);
  const length = Math.min(speed * seconds, maxLength);
  const steps = Math.ceil(length / WALK_STEP);
  let spot = player;

  for (let step = 1; step <= steps; step += 1) {
    const along = ((step / steps) * length) / speed;
    const next = { x: player.x + stride.x * along, y: player.y + stride.y * along };

    if (!isWalkablePosition(context.map, next.x, next.y)) {
      break;
    }
    spot = next;
  }
  return spot;
}


// =============================================================================
// =============================================================================
// V A R R I D A   E   A S   R A Í Z E S   P O R   F O R A

// Acende o arco com a varrida, se sobra saída. Sem saída, tira a raiz do meio. Ainda sem, nenhuma.
function lightArc(
  context: EnemyContext,
  duel: SceneDuel,
  boss: SceneEnemy,
  stride: Point,
): void {
  if ((context.draft.promise ?? 0) < DUEL.arc.fromPromise) {
    return;
  }

  const arc = planArc(context, boss, stride);
  const middle = (DUEL.arc.marks - 1) / 2;
  const options = [arc, arc.filter((mark) => mark.index !== middle)];
  const chosen = options.find((marks) => hasEscape(context, boss, stride, marks)) ?? [];

  duel.rootHits = 0;
  duel.blows.arc.made += chosen.length;
  duel.roots.push(
    ...chosen.map(({ x, y }) => ({ x, y, secondsLeft: DUEL.arc.warnSeconds, isArc: true })),
  );
}

// As raízes do arco: a do meio onde a personagem estaria se fugisse reto, e as outras dos lados, à
// mesma distância dele. Raiz que cairia em árvore ou água não acende.
function planArc(
  context: EnemyContext,
  boss: SceneEnemy,
  stride: Point,
): (Point & { index: number })[] {
  const { arc } = DUEL;
  const player = getPlayerPoint(context.draft);
  const flight = getFlight(boss, player, stride);
  const goal = { x: player.x + flight.x, y: player.y + flight.y };
  const angle = Math.atan2(goal.y - boss.y, goal.x - boss.x);
  const distance = Math.max(arc.minDistance, Math.min(arc.maxDistance, getDistance(boss, goal)));

  return Array.from({ length: arc.marks }, (_, index) => {
    const turn = ((index - (arc.marks - 1) / 2) * arc.spreadDegrees * Math.PI) / 180;
    return {
      index,
      x: boss.x + Math.cos(angle + turn) * distance,
      y: boss.y + Math.sin(angle + turn) * distance,
    };
  }).filter((mark) => isWalkablePosition(context.map, mark.x, mark.y));
}

// Quanto ela anda até as raízes baterem, se fugir reto. Quem já se afasta segue no rumo dela. Quem
// está parada, ou vai para cima dele, foge para longe, depois de um instante.
function getFlight(boss: Point, player: Point, stride: Point): Point {
  const { warnSeconds, startSeconds } = DUEL.arc;
  const away = { x: player.x - boss.x, y: player.y - boss.y };
  const distance = Math.hypot(away.x, away.y);

  if (stride.x * away.x + stride.y * away.y > SCENE_EPSILON) {
    return { x: stride.x * warnSeconds, y: stride.y * warnSeconds };
  }
  if (distance <= SCENE_EPSILON) {
    return { x: BALANCE.playerSpeed * (warnSeconds - startSeconds), y: 0 };
  }
  const length = (BALANCE.playerSpeed * (warnSeconds - startSeconds)) / distance;
  return { x: away.x * length, y: away.y * length };
}

/**
 * Diz se dá para sair da varrida e das raízes andando reto.
 *
 * A personagem segue como está por arc.escapeSeconds (o tempo de reagir) e depois anda numa de
 * ESCAPE_DIRECTIONS direções, a playerSpeed. Árvore e água param quem bate nelas.
 *
 * @param context Contexto do passo.
 * @param boss O Corpo-Seco, no meio da roda.
 * @param stride Velocidade da personagem agora.
 * @param marks As raízes que acenderiam.
 * @returns true se alguma direção não leva nem a roda nem raiz nenhuma.
 */
function hasEscape(
  context: EnemyContext,
  boss: Point,
  stride: Point,
  marks: readonly Point[],
): boolean {
  const { escapeSeconds, warnSeconds } = DUEL.arc;
  const start = walkAhead(context, stride, escapeSeconds);

  return Array.from({ length: ESCAPE_DIRECTIONS }).some((_, index) => {
    const angle = (index / ESCAPE_DIRECTIONS) * 2 * Math.PI;
    const step = BALANCE.playerSpeed * ESCAPE_STEP_SECONDS;
    let spot = start;
    let isOutOfSweep = false;

    for (
      let time = escapeSeconds;
      time < warnSeconds - SCENE_EPSILON;
      time += ESCAPE_STEP_SECONDS
    ) {
      const next = { x: spot.x + Math.cos(angle) * step, y: spot.y + Math.sin(angle) * step };
      spot = isWalkablePosition(context.map, next.x, next.y) ? next : spot;
      if (time + ESCAPE_STEP_SECONDS <= DUEL.sweep.warnSeconds + SCENE_EPSILON) {
        isOutOfSweep = getDistance(spot, boss) > DUEL.sweep.radius;
      }
    }
    return isOutOfSweep && marks.every((mark) => getDistance(spot, mark) > DUEL.roots.radius);
  });
}

// A roda acesa em volta dele. No fim do aviso, pega quem ainda está dentro.
function updateSweep(
  context: EnemyContext,
  duel: SceneDuel,
  sweep: DuelMark,
  seconds: number,
): void {
  sweep.secondsLeft = Math.max(0, sweep.secondsLeft - seconds);

  if (sweep.secondsLeft > SCENE_EPSILON) {
    return;
  }
  if (strike(context, sweep, DUEL.sweep.radius, DUEL.sweep.damage)) {
    duel.blows.sweep.hit += 1;
  }
  duel.sweep = null;
}


// =============================================================================
// =============================================================================
// R A Í Z E S

// As marcas acendem uma a uma e, cada uma na sua hora, pegam quem está em cima
function updateRoots(
  context: EnemyContext,
  duel: SceneDuel,
  stride: Point,
  seconds: number,
): void {
  const { roots } = DUEL;

  for (const mark of duel.roots) {
    mark.secondsLeft = Math.max(0, mark.secondsLeft - seconds);
    const isReady = mark.secondsLeft <= SCENE_EPSILON && duel.rootHits < roots.maxHits;

    if (isReady && strike(context, mark, roots.radius, roots.damage)) {
      duel.rootHits += 1;
      duel.blows[mark.isArc ? 'arc' : 'roots'].hit += 1;
    }
  }
  duel.roots = duel.roots.filter((mark) => mark.secondsLeft > SCENE_EPSILON);

  if (duel.rootsToCome <= 0) {
    return;
  }
  duel.nextRootSeconds -= seconds;

  if (duel.nextRootSeconds <= SCENE_EPSILON) {
    const isFirst = duel.rootsToCome === roots.marks;
    duel.roots.push({
      ...walkAhead(context, isFirst ? { x: 0, y: 0 } : stride, roots.warnSeconds),
      secondsLeft: roots.warnSeconds,
    });
    duel.rootsToCome -= 1;
    duel.nextRootSeconds = roots.everySeconds;
    duel.blows.roots.made += 1;
  }
}

// Pega a personagem se ela está dentro do círculo. No Redemoinho, não acerta.
function strike(context: EnemyContext, center: Point, radius: number, share: number): boolean {
  const { draft } = context;
  const isInside = getDistance(center, getPlayerPoint(draft)) <= radius;

  if (!isInside || draft.invulnerableSeconds > 0 || draft.playerHp <= 0) {
    return false;
  }
  hurtPlayer(context, getShareDamage(draft, share));
  return true;
}
