/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/sceneReader.ts
 * O que faz: a leitura limpa da partida para o robô de testes. Transforma a
 * cena da expedição (ExpeditionScene, de src/domain/types.ts) num retrato com
 * o que importa para decidir: posição e vida de quem está em campo, quem
 * espera a vez, recargas, golpes especiais, visagens com distância e o que
 * cada uma está fazendo (perseguindo, avisando, investindo, sumindo) e onde a
 * que some vai reaparecer, pegadas,
 * poças de lama, chefe do fim e a passagem de volta. Também lê os perigos marcados no
 * chão pelas viradas da mata (a faixa da Mula, as linhas da fila do Estouro e as marcas
 * da Cerração) e os prêmios delas (tocos e Botija).
 *
 * Não depende da tela: lê o mesmo estado tipado que o motor usa. Não altera
 * nada.
 *
 * Mapa:
 *   1. Tipos
 *   2. Leitura
 *   3. Visagens
 *   4. Perigos marcados no chão
 */

import { BALANCE } from '../../src/data/balance';
import { DUEL } from '../../src/data/duel';
import { ENEMY_BEHAVIORS } from '../../src/data/enemyBehaviors';
import { FOREST_TURNS } from '../../src/data/forestTurns';
import { getExpeditionMap, getSpecial, hasSpecial } from '../../src/domain/catalog';
import { hasTrail, isTurnOn } from '../../src/domain/expeditionEnemies';
import { canSpawnFootprint } from '../../src/domain/expeditionFootprints';
import { getFreeRun } from '../../src/domain/expeditionForestTurns';
import { getLaneRect } from '../../src/domain/expeditionMule';
import { getChasePoint } from '../../src/domain/expeditionPaths';
import { getPlayerPoint } from '../../src/domain/sceneGeometry';
import type { Rect } from '../../src/domain/sceneGeometry';
import type {
  DuelMark,
  ExpeditionMapDef,
  ExpeditionScene,
  ForestPhase,
  SceneBotija,
  SceneDuel,
  SceneEnemy,
  SceneFixedDash,
  SceneMudPool,
  SceneStump,
  SpecialDef,
} from '../../src/domain/types';

// =============================================================================
// =============================================================================
// T I P O S

/*
 * O que a visagem está fazendo:
 *   chasing: persegue a personagem.
 *   wandering: passeia longe (ou sem a pista).
 *   chargeWindup: parada, avisando que vai investir na direção da personagem.
 *   dashing: investindo em linha reta (direção e distância conhecidas).
 *   fading: sumindo; vai reaparecer em reappearAt.
 *   harmless: o Corpo-Seco tonto, ou parado no meio da varrida: não anda e não encosta.
 */
export type ThreatPhase =
  | 'chasing'
  | 'wandering'
  | 'chargeWindup'
  | 'dashing'
  | 'fading'
  | 'harmless';

export interface Threat {
  uid: number;
  enemyId: string;
  isBoss: boolean;
  x: number;
  y: number;
  distance: number; // até a personagem, em ladrilhos
  hpFraction: number;
  hitFraction: number; // quanto de vida de quem está em campo uma encostada tira (0 a 1)
  hitCooldown: number; // segundos até poder bater de novo
  chaseSpeed: number; // ladrilhos por segundo enquanto persegue (já com lentidão e chefe)
  // Perseguindo sem linha livre: o ponto para onde ela anda, contornando árvore e água (a mesma
  // conta do motor). Null: vem reto, ou não está perseguindo.
  detour: { x: number; y: number } | null;
  phase: ThreatPhase;
  phaseSeconds: number; // tempo que falta no aviso
  dashX: number; // direção da investida (só em dashing)
  dashY: number;
  dashLeft: number; // ladrilhos que ainda faltam na investida
  dashSpeed: number; // velocidade da investida (do jeito da visagem)
  // Rumo já decidido da investida que ela avisa (fila do Estouro). Null: vai mirar a personagem.
  fixedDash: SceneFixedDash | null;
  // Onde ela vai reaparecer (só em fading). Null: fora do sumiço, ou sem lugar livre perto. A
  // direção (steering.ts) só usa na Cerração, em que as marcas viram perigo no chão (hazards).
  reappearAt: { x: number; y: number } | null;
}

// Um pedaço do chão marcado: pega quem estiver nele quando o perigo passar
export interface Hazard {
  rect: Rect; // em ladrilhos
  // Perigo redondo (varrida e raízes do Corpo-Seco): vale o círculo, e o retângulo é o que o cerca
  circle?: { x: number; y: number; radius: number };
  // Linha travada da investida do Corpo-Seco: vale a distância até o trecho
  line?: { from: { x: number; y: number }; to: { x: number; y: number }; radius: number };
  seconds: number; // até o perigo chegar na personagem (zero: está passando)
}

export interface MemberReading {
  index: number; // posição em scene.team (tecla 1, 2, 3)
  encantadoId: string;
  hp: number;
  maxHp: number;
  hpFraction: number;
  isDown: boolean;
  isActive: boolean;
  specialCooldown: number; // segundos até o golpe especial ficar pronto
  special: SpecialDef | null;
}

export interface SceneReading {
  map: ExpeditionMapDef;
  elapsedSeconds: number;
  secondsLeft: number;
  player: { x: number; y: number; hpFraction: number; invulnerableSeconds: number };
  activeIndex: number;
  team: MemberReading[];
  swapReady: boolean;
  specialReady: boolean; // o de quem está em campo
  threats: Threat[]; // da mais perto para a mais longe
  footprints: { uid: number; x: number; y: number; encantadoId: string | null }[];
  canSpawnFootprint: boolean; // ainda pode surgir pegada nesta partida
  mudPools: SceneMudPool[];
  forestPhase: ForestPhase; // respiro e virada da mata
  // A faixa da Mula, as linhas do Estouro, as marcas da Cerração e os golpes do Corpo-Seco no
  // chão que ainda vão pegar
  hazards: Hazard[];
  stumps: SceneStump[]; // tocos acesos
  botija: SceneBotija | null; // a luz que foge
  turnSecondsLeft: number; // até o fim da fase da mata, quando os prêmios apagam
  bossState: ExpeditionScene['bossState'];
  bossArrivesIn: number; // segundos até o chefe chegar, na hora da Promessa (0 se já chegou)
  exit: { x: number; y: number }; // ladrilho da passagem de volta
  playerSpeed: number; // ladrilhos por segundo, sem a lama
  attackRange: number; // alcance do golpe comum
  pickupRange: number; // distância para pegar pegada
}


// =============================================================================
// =============================================================================
// L E I T U R A

/**
 * Lê a cena da expedição.
 *
 * @param scene Cena atual (não é alterada).
 * @returns O retrato da partida, com as visagens da mais perto para a mais longe.
 */
export function readScene(scene: ExpeditionScene): SceneReading {
  const map = getExpeditionMap(scene.mapId);
  const team = scene.team.map((member, index): MemberReading => {
    const isActive = index === scene.activeIndex;
    const hp = isActive ? scene.playerHp : member.hp;
    const maxHp = isActive ? scene.playerMaxHp : member.maxHp;
    return {
      index,
      encantadoId: member.encantadoId,
      hp,
      maxHp,
      hpFraction: maxHp > 0 ? hp / maxHp : 0,
      isDown: member.isDown,
      isActive,
      specialCooldown: isActive ? scene.specialCooldown : member.specialCooldown,
      special: hasSpecial(member.encantadoId) ? getSpecial(member.encantadoId) : null,
    };
  });

  return {
    map,
    elapsedSeconds: scene.elapsedSeconds,
    secondsLeft: Math.max(0, BALANCE.expeditionDurationSeconds - scene.elapsedSeconds),
    player: {
      x: scene.playerX,
      y: scene.playerY,
      hpFraction: scene.playerMaxHp > 0 ? scene.playerHp / scene.playerMaxHp : 0,
      invulnerableSeconds: scene.invulnerableSeconds,
    },
    activeIndex: scene.activeIndex,
    team,
    swapReady: scene.swapCooldown <= 0,
    specialReady: scene.specialCooldown <= 0,
    threats: scene.enemies
      .map((enemy) => readThreat(scene, enemy))
      .sort((first, second) => first.distance - second.distance),
    footprints: scene.footprints.map(({ uid, x, y, encantadoId }) => ({ uid, x, y, encantadoId })),
    canSpawnFootprint: canSpawnFootprint(scene),
    mudPools: scene.mudPools,
    forestPhase: scene.forest.phase,
    hazards: [
      ...readMuleLane(scene, map),
      ...readStampedeLanes(scene, map),
      ...readFogMarks(scene),
      ...readDuelMarks(scene),
    ],
    stumps: scene.forest.stumps,
    botija: scene.forest.botija,
    turnSecondsLeft: scene.forest.secondsLeft,
    bossState: scene.bossState,
    bossArrivesIn: Math.max(0, scene.bossArrivalSeconds - scene.elapsedSeconds),
    exit: { ...map.exit },
    playerSpeed: BALANCE.playerSpeed * scene.modifiers.playerSpeed,
    attackRange: BALANCE.attackRange * scene.modifiers.attackRange,
    pickupRange: BALANCE.footprintPickupRange * scene.modifiers.pickupRange,
  };
}


// =============================================================================
// =============================================================================
// V I S A G E N S

function readThreat(scene: ExpeditionScene, enemy: SceneEnemy): Threat {
  const distance = Math.hypot(enemy.x - scene.playerX, enemy.y - scene.playerY);
  const behavior = ENEMY_BEHAVIORS[enemy.enemyId];
  const slow = enemy.slowSeconds > 0 ? enemy.slowMultiplier : 1;
  const bossSpeed = enemy.isBoss ? BALANCE.expeditionBossSpeedMultiplier : 1;
  const hitDamage = Math.max(1, Math.ceil(enemy.damage * scene.modifiers.damageTaken));
  const phase = getPhase(scene, enemy, behavior?.kind);

  return {
    uid: enemy.uid,
    enemyId: enemy.enemyId,
    isBoss: enemy.isBoss,
    x: enemy.x,
    y: enemy.y,
    distance,
    hpFraction: enemy.maxHp > 0 ? enemy.hp / enemy.maxHp : 0,
    hitFraction: scene.playerMaxHp > 0 ? hitDamage / scene.playerMaxHp : 1,
    hitCooldown: enemy.hitCooldown,
    chaseSpeed: BALANCE.enemyChaseSpeed * slow * bossSpeed,
    detour: phase === 'chasing' ? readDetour(scene, enemy) : null,
    phase,
    phaseSeconds: enemy.phaseSeconds / Math.max(0.05, slow),
    dashX: enemy.dashX,
    dashY: enemy.dashY,
    dashLeft: enemy.behaviorPhase === 'dash' ? enemy.dashLeft : 0,
    dashSpeed: behavior?.kind === 'charge' ? behavior.speed * slow : 0,
    fixedDash: readFixedDash(scene, enemy),
    reappearAt: enemy.reappearAt === null ? null : { ...enemy.reappearAt },
  };
}

// O rumo já decidido. O da investida do Corpo-Seco só vale depois que a linha trava.
function readFixedDash(scene: ExpeditionScene, enemy: SceneEnemy): SceneFixedDash | null {
  const isAiming = enemy.isBoss && scene.duel?.isChargeLocked === false;
  return isAiming ? null : (enemy.fixedDash ?? null);
}

// Por onde ela contorna para chegar à personagem, ou null se vem reto
function readDetour(scene: ExpeditionScene, enemy: SceneEnemy): { x: number; y: number } | null {
  const player = getPlayerPoint(scene);
  const point = getChasePoint(getExpeditionMap(scene.mapId), enemy, player);
  return point === player ? null : point;
}

// O que a visagem está fazendo agora (as regras do motor estão em expeditionEnemies.ts)
function getPhase(
  scene: ExpeditionScene,
  enemy: SceneEnemy,
  kind: 'blink' | 'charge' | 'mud' | undefined,
): ThreatPhase {
  const duel = scene.duel ?? null;

  if (enemy.isBoss && duel !== null && (duel.stunnedSeconds > 0 || duel.sweep !== null)) {
    return 'harmless';
  }
  if (enemy.behaviorPhase === 'dash') {
    return 'dashing';
  }
  if (enemy.behaviorPhase === 'windup') {
    return kind === 'blink' ? 'fading' : 'chargeWindup';
  }
  return hasTrail(scene, enemy) ? 'chasing' : 'wandering';
}


// =============================================================================
// =============================================================================
// P E R I G O S   M A R C A D O S   N O   C H Ã O

// A faixa da Mula, enquanto ela ainda não passou pela personagem
function readMuleLane(scene: ExpeditionScene, map: ExpeditionMapDef): Hazard[] {
  const { mule } = scene.forest;

  if (mule === null || mule.phase === 'rest' || mule.hasHitPlayer) {
    return [];
  }

  const { speed, bodyLength } = FOREST_TURNS.mule;
  const along = mule.isHorizontal ? scene.playerX : scene.playerY;
  const gap = (along - mule.position) * mule.direction; // negativo: já passou
  const warn = mule.phase === 'warn' ? mule.secondsLeft : 0;

  if (gap < -bodyLength / 2) {
    return [];
  }
  return [{ rect: getLaneRect(map, mule), seconds: warn + Math.max(0, gap) / speed }];
}

// As linhas da fila do Estouro: de cada Vulto até onde ele para. Atrás de uma árvore não há linha.
function readStampedeLanes(scene: ExpeditionScene, map: ExpeditionMapDef): Hazard[] {
  if (!isTurnOn(scene, 'estouro')) {
    return [];
  }

  return scene.enemies.flatMap((enemy): Hazard[] => {
    const behavior = ENEMY_BEHAVIORS[enemy.enemyId];
    const dash = readDash(enemy);

    if (dash === null || behavior?.kind !== 'charge') {
      return [];
    }

    const direction = { x: dash.directionX, y: dash.directionY };
    const run = getFreeRun(map, enemy, direction, dash.distance);
    const ahead =
      (scene.playerX - enemy.x) * direction.x + (scene.playerY - enemy.y) * direction.y;
    const wait = enemy.behaviorPhase === 'windup' ? enemy.phaseSeconds : 0;

    if (ahead < 0 || run <= 0) {
      return []; // já passou
    }
    return [
      { rect: getDashRect(enemy, direction, run), seconds: wait + ahead / behavior.speed },
    ];
  });
}

// As marcas da Cerração: um quadrado em volta de cada ponto onde uma Neblina vai reaparecer
function readFogMarks(scene: ExpeditionScene): Hazard[] {
  if (!isTurnOn(scene, 'cerracao')) {
    return [];
  }

  return scene.enemies.flatMap((enemy): Hazard[] =>
    enemy.reappearAt === null
      ? []
      : [{ rect: getDashRect(enemy.reappearAt, { x: 0, y: 0 }, 0), seconds: enemy.phaseSeconds }],
  );
}

// Os golpes do Corpo-Seco no chão: a roda da varrida e as marcas das raízes
function readDuelMarks(scene: ExpeditionScene): Hazard[] {
  const duel = scene.duel ?? null;

  if (duel === null) {
    return [];
  }

  const toHazard = (radius: number) => ({ x, y, secondsLeft }: DuelMark): Hazard => ({
    rect: { left: x - radius, right: x + radius, top: y - radius, bottom: y + radius },
    circle: { x, y, radius },
    seconds: secondsLeft,
  });
  return [
    ...readLockedCharge(scene, duel),
    ...(duel.sweep === null ? [] : [duel.sweep]).map(toHazard(DUEL.sweep.radius)),
    ...duel.roots.map(toHazard(DUEL.roots.radius)),
  ];
}

// A linha da investida, travada ou já correndo: é hora de mudar de rumo
function readLockedCharge(scene: ExpeditionScene, duel: SceneDuel): Hazard[] {
  const boss = scene.enemies.find((enemy) => enemy.isBoss);
  const isRunning = boss?.behaviorPhase === 'dash';
  const dash = boss?.behaviorPhase === 'windup' && duel.isChargeLocked ? boss.fixedDash : null;

  if (boss === undefined || (!isRunning && !dash)) {
    return [];
  }

  const direction = dash
    ? { x: dash.directionX, y: dash.directionY }
    : { x: boss.dashX, y: boss.dashY };
  const run = dash ? dash.distance : boss.dashLeft;
  const to = { x: boss.x + direction.x * run, y: boss.y + direction.y * run };
  return [
    {
      rect: getDashRect(boss, direction, run),
      line: { from: { x: boss.x, y: boss.y }, to, radius: BALANCE.enemyContactRange },
      seconds: isRunning ? 0 : boss.phaseSeconds,
    },
  ];
}

// O rumo de quem avisa com rumo decidido ou já corre por ele (sempre na horizontal ou na
// vertical). Null: não está na fila. Investida comum, que mira a personagem, fica com a direção
// (tools/robo/steering.ts).
function readDash(enemy: SceneEnemy): SceneFixedDash | null {
  const isStraight = enemy.dashX === 0 || enemy.dashY === 0;

  if (enemy.behaviorPhase === 'dash' && isStraight) {
    return { directionX: enemy.dashX, directionY: enemy.dashY, distance: enemy.dashLeft };
  }
  return enemy.behaviorPhase === 'windup' ? (enemy.fixedDash ?? null) : null;
}

// O retângulo em volta de uma corrida reta, ou de um ponto (corrida de tamanho zero): quem está
// nele leva a encostada
function getDashRect(
  from: { x: number; y: number },
  direction: { x: number; y: number },
  run: number,
): Rect {
  const reach = BALANCE.enemyContactRange;
  const to = { x: from.x + direction.x * run, y: from.y + direction.y * run };
  return {
    left: Math.min(from.x, to.x) - reach,
    right: Math.max(from.x, to.x) + reach,
    top: Math.min(from.y, to.y) - reach,
    bottom: Math.max(from.y, to.y) + reach,
  };
}
