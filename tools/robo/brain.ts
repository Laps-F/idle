/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/brain.ts
 * O que faz: as decisões do robô a cada passo da expedição. Recebe a cena,
 * lê o que importa (tools/robo/sceneReader.ts) e devolve o que apertaria:
 * direção, golpe especial e troca de quem está em campo.
 *
 * Ordem das decisões:
 *   0. Perigo marcado no chão (faixa da Mula, linha do Estouro, marca da Cerração) com a
 *      personagem dentro: larga tudo e vai para o lugar seguro mais perto. Vê o
 *      perigo na decisão seguinte, com o mesmo tempo de reação do resto.
 *   1. Modo: sair (perfil cauteloso, só um de pé e quase caindo), ir ao prêmio da
 *      virada da mata (toco ou Botija, se dá tempo e o lugar não está cheio), buscar
 *      pegada (se o caminho e a vida permitem), caçar visagens ou só se
 *      proteger (vida baixa sem ninguém para trocar). O perfil que caça o
 *      Corpo-Seco na Promessa da partida (BotProfile.bossChase) vai atrás dele
 *      quando ele está no mapa; com overFootprints, larga as pegadas por isso.
 *   2. Alvo e vigia de travamento: alvo parado que não se aproxima em 4 s
 *      fica de lado por FOOTPRINT_BLACKLIST_SECONDS (tools/robo/stuckDetector.ts).
 *   3. Direção: a de maior nota entre 16 (tools/robo/steering.ts), que já
 *      desvia de investida e recua do cerco.
 *   4. Golpe especial: decidido pelos efeitos do golpe de quem está em campo
 *      (src/data/specials.ts), não pelo nome, para valer para encantado novo.
 *   5. Troca: vida baixa, golpe defensivo pronto em quem espera, golpe que tira
 *      vida pronto com o Corpo-Seco perto, ou laço.
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Montagem
 *   3. Decidir o passo
 *   4. Modo e alvo
 *   5. Prêmios da mata
 *   6. Golpe especial
 *   7. Troca
 *   8. Bênçãos
 */

import { FOREST_TURNS } from '../../src/data/forestTurns';
import type {
  ExpeditionInput,
  ExpeditionMapDef,
  ExpeditionScene,
  SpecialEffect,
} from '../../src/domain/types';
import {
  createNavGrid,
  getDistanceField,
  getPathDistance,
  isOpenTile,
  listOpenTiles,
  toTile,
} from './navigation';
import type { NavGrid } from './navigation';
import type { BotProfile } from './profiles';
import { readScene } from './sceneReader';
import type { MemberReading, SceneReading, Threat } from './sceneReader';
import { chooseDirection, isInHazard, predictPlayer } from './steering';
import type { SteeringChoice, SteeringGoal } from './steering';
import { createStuckTracker, trackGoalProgress } from './stuckDetector';
import type { StuckTracker } from './stuckDetector';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

export type BrainMode = 'premio' | 'pegada' | 'caca' | 'protecao' | 'saida';

export type SwapReason = 'vida' | 'golpe' | 'chefe' | 'laco';

// O que o robô lembra entre um passo e outro, e o que conta para o diagnóstico
export interface BrainMemory {
  grid: NavGrid;
  stuck: StuckTracker;
  previousDirection: { x: number; y: number };
  targetFootprintUid: number | null;
  footprintBlacklist: Map<number, number>; // pegada -> tempo até quando fica de lado
  bondLevels: Record<string, number>; // laço de cada um (para o perfil que aperta laços)
  modeSeconds: Record<BrainMode, number>; // decisões em cada modo, em segundos
  specialsUsed: number;
  swaps: Record<SwapReason, number>;
  isLeaving: boolean;
  promise: number; // Promessa da partida (decide se o perfil caça o Corpo-Seco)
}

const FOOTPRINT_BLACKLIST_SECONDS = 10;
const FOOTPRINT_CROWD_RADIUS = 2.5;
const PRIZE_CROWD_RADIUS = 2.5;
const STUMP_EDGE = 1; // a menos disto da beira do círculo, o toco puxa o robô de volta para dentro
const STUMP_STARTED_SECONDS = 1; // toco com este tempo já somado: o robô não troca mais de toco
const CROWD_RADIUS = 2.5;
const BOND_SWAP_DISTANCE = 2;
const PROTECT_HP = 0.25; // abaixo disso, sem quem troque, só se protege
const IDLE_WEIGHT = 0.3; // vontade de ir para o meio do mapa sem nada para fazer
const SHELTER_WEIGHT = 3; // vontade de sair de um perigo marcado no chão


// =============================================================================
// =============================================================================
// M O N T A G E M

/**
 * Memória nova do robô para uma expedição.
 *
 * @param map Mapa da expedição.
 * @param bondLevels Laço de cada encantado que saiu (GameState.roster[id].bond).
 * @param promise Promessa da partida. Padrão: 0.
 */
export function createBrain(
  map: ExpeditionMapDef,
  bondLevels: Record<string, number> = {},
  promise = 0,
): BrainMemory {
  return {
    grid: createNavGrid(map),
    stuck: createStuckTracker(),
    previousDirection: { x: 0, y: 0 },
    targetFootprintUid: null,
    footprintBlacklist: new Map(),
    bondLevels,
    modeSeconds: { premio: 0, pegada: 0, caca: 0, protecao: 0, saida: 0 },
    specialsUsed: 0,
    swaps: { vida: 0, golpe: 0, chefe: 0, laco: 0 },
    isLeaving: false,
    promise,
  };
}


// =============================================================================
// =============================================================================
// D E C I D I R   O   P A S S O

/**
 * O que o robô aperta agora.
 *
 * @param scene Cena atual.
 * @param memory Memória do robô (alterada no lugar: alvo, vigia, contadores).
 * @param profile Perfil de jogo.
 * @param stepSeconds Duração do passo que vem (para somar o tempo em cada modo).
 * @returns Direção, pedido de golpe especial e de troca.
 */
export function decide(
  scene: ExpeditionScene,
  memory: BrainMemory,
  profile: BotProfile,
  stepSeconds: number,
): ExpeditionInput {
  const reading = readScene(scene);
  const goal = pickGoal(reading, memory, profile);
  memory.modeSeconds[goal.mode] += stepSeconds;

  const choice = chooseDirection(
    reading,
    memory.grid,
    goal.steering,
    profile.steering,
    memory.previousDirection,
  );
  const special = decideSpecial(reading, getSpecialProfile(reading, memory, profile), choice);
  const swapTo = decideSwap(reading, memory, profile, choice);
  const moveX = special.aim?.x ?? choice.moveX;
  const moveY = special.aim?.y ?? choice.moveY;

  memory.previousDirection = { x: moveX, y: moveY };
  if (special.use) {
    memory.specialsUsed += 1;
  }
  return { moveX, moveY, useSpecial: special.use, swapTo };
}


// =============================================================================
// =============================================================================
// M O D O   E   A L V O

interface Goal {
  mode: BrainMode;
  steering: SteeringGoal;
}

// Escolhe o modo e o alvo, e confere se o alvo parado está chegando perto
function pickGoal(reading: SceneReading, memory: BrainMemory, profile: BotProfile): Goal {
  const { grid } = memory;
  const shelter = getShelterGoal(reading, memory);

  if (shelter !== null) {
    watchStaticGoal(reading, memory, null, null);
    return { mode: 'protecao', steering: shelter };
  }

  const active = reading.team[reading.activeIndex];
  const hp = reading.player.hpFraction;
  const standing = reading.team.filter((member) => !member.isDown);

  if (
    profile.leaveHp !== null &&
    standing.length === 1 &&
    hp < profile.leaveHp &&
    reading.elapsedSeconds > 20
  ) {
    memory.isLeaving = true;
  }

  if (memory.isLeaving) {
    const field = getDistanceField(grid, { column: reading.exit.x, row: reading.exit.y });
    watchStaticGoal(reading, memory, 'saída', field);
    return { mode: 'saida', steering: { field, weight: 1.5, allowExit: true } };
  }

  const prize = getPrizeGoal(reading, memory, profile);

  if (prize !== null) {
    watchStaticGoal(reading, memory, null, null);
    memory.targetFootprintUid = null;
    return { mode: 'premio', steering: prize };
  }

  // Com o Corpo-Seco no mapa, o perfil que larga as pegadas por ele não busca pegada
  const isBossFirst =
    profile.bossChase?.overFootprints === true && isChasingBoss(reading, memory, profile);
  const footprint =
    hp >= profile.footprintMinHp && !isBossFirst ? pickFootprint(reading, memory, profile) : null;

  if (footprint !== null) {
    const field = getDistanceField(grid, toTile(footprint.x, footprint.y));
    const stalled = watchStaticGoal(reading, memory, `pegada ${footprint.uid}`, field);

    if (!stalled) {
      return {
        mode: 'pegada',
        steering: { field, weight: profile.footprintWeight, allowExit: false },
      };
    }
    // Travou: a pegada fica de lado e o robô reavalia já neste passo
    const until = reading.elapsedSeconds + FOOTPRINT_BLACKLIST_SECONDS;
    memory.footprintBlacklist.set(footprint.uid, until);
    memory.targetFootprintUid = null;
  } else {
    memory.targetFootprintUid = null;
  }

  watchStaticGoal(reading, memory, null, null);
  const canSwap = standing.some((member) => !member.isActive && member.hpFraction > 0.4);

  if (hp < PROTECT_HP && !canSwap && active !== undefined) {
    return { mode: 'protecao', steering: { field: null, weight: 0, allowExit: false } };
  }

  return { mode: 'caca', steering: getHuntGoal(reading, memory, profile) };
}

// Dentro de um perigo marcado no chão: o lugar seguro mais perto, andando. Null: fora dele, ou
// sem lugar seguro no mapa.
function getShelterGoal(reading: SceneReading, memory: BrainMemory): SteeringGoal | null {
  if (!isInHazard(reading, reading.player)) {
    return null;
  }

  const { grid } = memory;
  const here = toTile(reading.player.x, reading.player.y);
  const reach = getDistanceField(grid, here);
  let best: { column: number; row: number } | null = null;
  let bestDistance = Infinity;

  for (const tile of listOpenTiles(grid)) {
    const distance = reach[tile.row * grid.width + tile.column] ?? Infinity;
    const center = { x: tile.column + 0.5, y: tile.row + 0.5 };

    if (distance < bestDistance && !isInHazard(reading, center)) {
      best = tile;
      bestDistance = distance;
    }
  }

  return best === null
    ? null
    : { field: getDistanceField(grid, best), weight: SHELTER_WEIGHT, allowExit: false };
}

// O perfil caça o Corpo-Seco nesta Promessa e ele está no mapa
function isChasingBoss(reading: SceneReading, memory: BrainMemory, profile: BotProfile): boolean {
  return (
    profile.bossChase !== null &&
    memory.promise >= profile.bossChase.fromPromise &&
    reading.threats.some((threat) => threat.isBoss && isActiveThreat(threat))
  );
}

// Com o chefe no mapa, o perfil que gasta os golpes nele joga os golpes como o agressivo
function getSpecialProfile(
  reading: SceneReading,
  memory: BrainMemory,
  profile: BotProfile,
): BotProfile {
  const spendOnBoss = profile.bossChase?.spendSpecials === true;
  return spendOnBoss && !profile.spendSpecialsFreely && isChasingBoss(reading, memory, profile)
    ? { ...profile, spendSpecialsFreely: true }
    : profile;
}

// Pegada a buscar: a de agora, se ainda vale; senão a mais perto pelo caminho
function pickFootprint(
  reading: SceneReading,
  memory: BrainMemory,
  profile: BotProfile,
): SceneReading['footprints'][number] | null {
  const now = reading.elapsedSeconds;
  const candidates = reading.footprints.filter((footprint) => {
    const until = memory.footprintBlacklist.get(footprint.uid) ?? -Infinity;
    const crowd = countCrowd(reading, footprint, FOOTPRINT_CROWD_RADIUS);
    return until <= now && crowd <= profile.footprintMaxCrowd;
  });
  const current = candidates.find((footprint) => footprint.uid === memory.targetFootprintUid);

  if (current !== undefined) {
    return current;
  }

  let best: SceneReading['footprints'][number] | null = null;
  let bestDistance = Infinity;

  for (const footprint of candidates) {
    const field = getDistanceField(memory.grid, toTile(footprint.x, footprint.y));
    const distance = getPathDistance(memory.grid, field, reading.player.x, reading.player.y);

    if (distance < bestDistance) {
      bestDistance = distance;
      best = footprint;
    }
  }

  memory.targetFootprintUid = best?.uid ?? null;
  return best;
}

// Confere o avanço até um alvo parado. true: travou agora.
function watchStaticGoal(
  reading: SceneReading,
  memory: BrainMemory,
  key: string | null,
  field: Float64Array | null,
): boolean {
  const distance =
    field === null ? 0 : getPathDistance(memory.grid, field, reading.player.x, reading.player.y);
  return trackGoalProgress(memory.stuck, key, distance, reading.elapsedSeconds, reading.player);
}

// Caçar: ir até a visagem mais perto (o chefe, se estiver no mapa e o perfil caçar o chefe
// nesta Promessa), parando de puxar quando já está na distância de caça
function getHuntGoal(
  reading: SceneReading,
  memory: BrainMemory,
  profile: BotProfile,
): SteeringGoal {
  const { grid } = memory;
  const chasers = reading.threats.filter(isActiveThreat);
  const boss = isChasingBoss(reading, memory, profile)
    ? chasers.find((threat) => threat.isBoss)
    : undefined;
  const target = boss ?? chasers[0] ?? reading.threats[0];

  if (target === undefined) {
    // Nada no mapa: vai para o meio, onde há mais espaço para fugir quando vierem
    const center = { column: Math.floor(grid.width / 2), row: Math.floor(grid.height / 2) };
    const field = getDistanceField(grid, nearestOpen(grid, center));
    return { field, weight: IDLE_WEIGHT, allowExit: false };
  }

  const distance =
    boss !== undefined ? (profile.bossChase?.huntDistance ?? profile.huntDistance) : profile.huntDistance;
  const pull = Math.max(0, Math.min(1, (target.distance - distance) / 1.5));
  return {
    field: getDistanceField(grid, toTile(target.x, target.y)),
    weight: profile.huntWeight * pull,
    allowExit: false,
  };
}

// Ladrilho aberto mais perto de um ladrilho qualquer (procura em anéis)
function nearestOpen(
  grid: NavGrid,
  tile: { column: number; row: number },
): { column: number; row: number } {
  for (let radius = 0; radius < Math.max(grid.width, grid.height); radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const column = tile.column + dx;
        const row = tile.row + dy;
        if (isOpenTile(grid, column, row)) {
          return { column, row };
        }
      }
    }
  }
  return tile;
}

// Visagem que pode bater em breve: perseguindo, avisando ou investindo
function isActiveThreat(threat: Threat): boolean {
  return threat.phase !== 'wandering' && threat.phase !== 'fading';
}

// Quantas visagens ativas estão perto de um ponto
function countCrowd(
  reading: SceneReading,
  point: { x: number; y: number },
  radius: number,
): number {
  return reading.threats.filter(
    (threat) =>
      isActiveThreat(threat) && Math.hypot(threat.x - point.x, threat.y - point.y) <= radius,
  ).length;
}


// =============================================================================
// =============================================================================
// P R Ê M I O S   D A   M A T A

/**
 * O caminho até o prêmio da virada: a Botija ou um dos tocos.
 *
 * Com a vida baixa vai ao toco de cura; senão, ao de bênção. Começado um, fica nele, andando
 * dentro do círculo para desviar: todo lugar dele enche igual. Larga o
 * prêmio se o lugar está cheio demais para o perfil, se a vida está no fim (menos para o de cura)
 * ou se não dá mais tempo.
 *
 * @param reading Leitura da partida.
 * @param memory Memória do robô (a grade).
 * @param profile Perfil de jogo.
 * @returns O alvo da direção, ou null se não há prêmio ou não vale a pena agora.
 */
function getPrizeGoal(
  reading: SceneReading,
  memory: BrainMemory,
  profile: BotProfile,
): SteeringGoal | null {
  const { grid } = memory;
  const hp = reading.player.hpFraction;
  const wanted = hp < profile.stumpHealHp ? 'cura' : 'bencao';
  const started = reading.stumps.find((item) => item.heldSeconds >= STUMP_STARTED_SECONDS);
  const stump =
    started ?? reading.stumps.find((item) => item.prize === wanted) ?? reading.stumps[0];
  const target = reading.botija ?? stump;

  if (target === undefined || (hp < profile.prizeMinHp && stump?.prize !== 'cura')) {
    return null;
  }

  const field = getDistanceField(grid, toTile(target.x, target.y));
  const distance = getPathDistance(grid, field, reading.player.x, reading.player.y);
  const holdLeft =
    stump === undefined ? 0 : FOREST_TURNS.stumps.holdSeconds - stump.heldSeconds;
  const walk = Math.max(0, distance - FOREST_TURNS.stumps.reach) / reading.playerSpeed;
  const isLate = walk + holdLeft > reading.turnSecondsLeft;

  return isLate || countCrowd(reading, target, PRIZE_CROWD_RADIUS) > profile.prizeMaxCrowd
    ? null
    : { field, weight: profile.prizeWeight * getPrizePull(reading, stump), allowExit: false };
}

// Quanto o prêmio puxa: tudo de fora do círculo, e nada no meio dele, para o robô desviar à
// vontade. A Botija foge, então puxa sempre.
function getPrizePull(
  reading: SceneReading,
  stump: SceneReading['stumps'][number] | undefined,
): number {
  if (reading.botija !== null || stump === undefined) {
    return 1;
  }
  const gap = Math.hypot(stump.x - reading.player.x, stump.y - reading.player.y);
  const inside = FOREST_TURNS.stumps.reach - STUMP_EDGE;
  return Math.max(0, Math.min(1, (gap - inside) / STUMP_EDGE));
}


// =============================================================================
// =============================================================================
// G O L P E   E S P E C I A L

interface SpecialDecision {
  use: boolean;
  aim: { x: number; y: number } | null; // direção para mirar (projétil sai para onde se anda)
}

// Decide pelo efeito do golpe de quem está em campo
function decideSpecial(
  reading: SceneReading,
  profile: BotProfile,
  choice: SteeringChoice,
): SpecialDecision {
  const active = reading.team[reading.activeIndex];
  const special = active?.special;

  if (!reading.specialReady || special === null || special === undefined) {
    return { use: false, aim: null };
  }

  const situation = readSituation(reading, choice);
  let aim: { x: number; y: number } | null = null;
  let use = false;

  for (const effect of special.effects) {
    if (effect.kind === 'projectile') {
      aim = pickProjectileAim(reading, profile, situation);
      use ||= aim !== null;
    } else {
      use ||= shouldUseEffect(effect, reading, profile, situation);
    }
  }

  return { use, aim: use ? aim : null };
}

interface Situation {
  imminent: boolean; // uma encostada ou investida está para pegar
  crowdNear: number; // visagens ativas a até CROWD_RADIUS
}

function readSituation(reading: SceneReading, choice: SteeringChoice): Situation {
  const active = reading.threats.filter(isActiveThreat);
  const imminent =
    choice.danger > 0.15 ||
    active.some(
      (threat) =>
        (threat.distance < 1.1 && threat.hitCooldown < 0.3) ||
        (threat.phase === 'dashing' && threat.distance < 2.5) ||
        (threat.phase === 'chargeWindup' && threat.distance < 3 && threat.phaseSeconds < 0.3),
    );
  const crowdNear = active.filter((threat) => threat.distance <= CROWD_RADIUS).length;
  return { imminent, crowdNear };
}

// Um efeito que não é projétil: vale soltar agora?
function shouldUseEffect(
  effect: Exclude<SpecialEffect, { kind: 'projectile' }>,
  reading: SceneReading,
  profile: BotProfile,
  situation: Situation,
): boolean {
  const countWithin = (radius: number) =>
    reading.threats.filter((threat) => isActiveThreat(threat) && threat.distance <= radius).length;
  const bossWithin = (radius: number) =>
    reading.threats.some((threat) => threat.isBoss && threat.distance <= radius);

  switch (effect.kind) {
    case 'invulnerable':
      return situation.imminent;
    case 'push':
      return (
        situation.imminent ||
        countWithin(effect.radius * 0.8) >= profile.crowdForSpecial ||
        (profile.spendSpecialsFreely && countWithin(effect.radius) >= 1)
      );
    case 'confuse':
      return (
        countWithin(Math.min(effect.radius, 4)) >= profile.crowdForSpecial + 1 ||
        (situation.imminent && reading.player.hpFraction < 0.6) ||
        bossWithin(3)
      );
    case 'slow':
      return (
        countWithin(effect.radius) >= profile.crowdForSpecial + 1 ||
        bossWithin(effect.radius) ||
        situation.imminent
      );
    case 'heal':
      return reading.player.hpFraction < profile.healBelow;
    case 'footprint':
      return (
        profile.footprintWeight >= 0.8 &&
        reading.canSpawnFootprint &&
        reading.footprints.length < 2 &&
        !situation.imminent
      );
  }
}

// Direção para o projétil especial: o chefe perto, ou a visagem mais perto quando vale
function pickProjectileAim(
  reading: SceneReading,
  profile: BotProfile,
  situation: Situation,
): { x: number; y: number } | null {
  if (situation.imminent && !profile.spendSpecialsFreely) {
    return null; // primeiro sai do golpe
  }

  const active = reading.threats.filter(isActiveThreat);
  const boss = active.find((threat) => threat.isBoss && threat.distance <= 6);
  const nearest = active[0];
  const isWorthIt = profile.spendSpecialsFreely || situation.crowdNear >= 2;
  const isClose = nearest !== undefined && nearest.distance <= 5;
  const target = boss ?? (isClose && isWorthIt ? nearest : undefined);

  if (target === undefined || target.distance <= 1e-6) {
    return null;
  }
  const aim = {
    x: (target.x - reading.player.x) / target.distance,
    y: (target.y - reading.player.y) / target.distance,
  };
  // Mirar é andar para lá até a próxima decisão: nunca por cima da passagem de volta
  return predictPlayer(reading, aim).passesExit ? null : aim;
}


// =============================================================================
// =============================================================================
// T R O C A

// Posição em team de quem entra, ou null para não trocar
function decideSwap(
  reading: SceneReading,
  memory: BrainMemory,
  profile: BotProfile,
  choice: SteeringChoice,
): number | null {
  const active = reading.team[reading.activeIndex];
  const bench = reading.team.filter((member) => !member.isDown && !member.isActive);

  if (!reading.swapReady || active === undefined || bench.length === 0) {
    return null;
  }

  // 1. Vida baixa: entra quem tem mais vida, se tiver bem mais
  const healthiest = maxBy(bench, (member) => member.hpFraction);
  if (
    active.hpFraction < profile.swapHp &&
    healthiest !== null &&
    healthiest.hpFraction >= Math.max(0.35, active.hpFraction + 0.2)
  ) {
    memory.swaps.vida += 1;
    return healthiest.index;
  }

  // 2. Aperto com o golpe em recarga: entra quem tem golpe de defesa pronto
  const situation = readSituation(reading, choice);
  const isTight = situation.imminent || situation.crowdNear >= profile.crowdForSpecial + 1;
  if (isTight && active.specialCooldown > 1.5) {
    const helper = bench.find(
      (member) => member.specialCooldown <= 0 && member.hpFraction >= 0.5 && hasDefense(member),
    );
    if (helper !== undefined) {
      memory.swaps.golpe += 1;
      return helper.index;
    }
  }

  // 3. Corpo-Seco por perto e golpe em recarga: entra quem tem golpe que tira vida pronto
  const bossNear = reading.threats.some((threat) => threat.isBoss && threat.distance <= 6);
  if (bossNear && active.specialCooldown > 1.5) {
    const striker = bench.find(
      (member) => member.specialCooldown <= 0 && member.hpFraction >= 0.5 && hasStrike(member),
    );
    if (striker !== undefined) {
      memory.swaps.chefe += 1;
      return striker.index;
    }
  }

  // 4. Laço: perto de uma pegada de laço, entra quem tem menos laço
  if (profile.bondSwap) {
    return pickBondSwap(reading, memory, active, bench);
  }
  return null;
}

// Para o perfil de laços: quem deve estar em campo ao pegar a pegada de laço
function pickBondSwap(
  reading: SceneReading,
  memory: BrainMemory,
  active: MemberReading,
  bench: readonly MemberReading[],
): number | null {
  const targetUid = memory.targetFootprintUid;
  const target = reading.footprints.find((footprint) => footprint.uid === targetUid);

  if (target === undefined || target.encantadoId !== null) {
    return null;
  }

  const distance = Math.hypot(target.x - reading.player.x, target.y - reading.player.y);
  const bondOf = (member: MemberReading) => memory.bondLevels[member.encantadoId] ?? 0;
  const weakest = maxBy(
    bench.filter((member) => member.hpFraction >= 0.4),
    (member) => -bondOf(member),
  );

  if (distance > BOND_SWAP_DISTANCE || weakest === null || bondOf(weakest) >= bondOf(active)) {
    return null;
  }
  memory.swaps.laco += 1;
  return weakest.index;
}

// Golpe que protege: some, empurra, tira a pista ou deixa lenta
function hasDefense(member: MemberReading): boolean {
  return (
    member.special?.effects.some((effect) =>
      ['invulnerable', 'push', 'confuse', 'slow'].includes(effect.kind),
    ) ?? false
  );
}

// Golpe que tira vida: projétil ou empurrão
function hasStrike(member: MemberReading): boolean {
  const effects = member.special?.effects ?? [];
  return effects.some((effect) => effect.kind === 'projectile' || effect.kind === 'push');
}

function maxBy<T>(items: readonly T[], score: (item: T) => number): T | null {
  let best: T | null = null;
  let bestScore = -Infinity;

  for (const item of items) {
    const value = score(item);
    if (value > bestScore) {
      bestScore = value;
      best = item;
    }
  }
  return best;
}


// =============================================================================
// =============================================================================
// B Ê N Ç Ã O S

/**
 * Posição da bênção preferida pelo perfil na escolha aberta.
 *
 * @param offer Ids sorteados (scene.blessingOffer).
 * @param profile Perfil de jogo.
 * @param promise Promessa da partida. Nas Promessas em que o perfil caça o chefe, vale a lista
 *                de bênçãos do bossChase, se houver.
 * @returns Posição em "offer". Bênção fora da lista do perfil fica no fim.
 */
export function pickBlessing(offer: readonly string[], profile: BotProfile, promise = 0): number {
  const chase = profile.bossChase;
  const preference =
    chase !== null && chase.blessingPreference !== null && promise >= chase.fromPromise
      ? chase.blessingPreference
      : profile.blessingPreference;
  const rank = (id: string) => {
    const index = preference.indexOf(id);
    return index < 0 ? preference.length : index;
  };
  let best = 0;

  offer.forEach((id, index) => {
    if (rank(id) < rank(offer[best] ?? '')) {
      best = index;
    }
  });
  return best;
}
