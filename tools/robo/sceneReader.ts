/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/sceneReader.ts
 * O que faz: a leitura limpa da partida para o robô de testes. Transforma a
 * cena da expedição (ExpeditionScene, de src/domain/types.ts) num retrato com
 * o que importa para decidir: posição e vida de quem está em campo, quem
 * espera a vez, recargas, golpes especiais, visagens com distância e o que
 * cada uma está fazendo (perseguindo, avisando, investindo, sumindo) e onde a
 * que some vai reaparecer, pegadas,
 * poças de lama, chefe do fim e a passagem de volta.
 *
 * Não depende da tela: lê o mesmo estado tipado que o motor usa. Não altera
 * nada.
 *
 * Mapa:
 *   1. Tipos
 *   2. Leitura
 *   3. Visagens
 */

import { BALANCE } from '../../src/data/balance';
import { ENEMY_BEHAVIORS } from '../../src/data/enemyBehaviors';
import { getExpeditionMap, getSpecial, hasSpecial } from '../../src/domain/catalog';
import { getAggroRange } from '../../src/domain/expeditionEnemies';
import { canSpawnFootprint } from '../../src/domain/expeditionFootprints';
import type {
  ExpeditionMapDef,
  ExpeditionScene,
  SceneEnemy,
  SceneMudPool,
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
 */
export type ThreatPhase = 'chasing' | 'wandering' | 'chargeWindup' | 'dashing' | 'fading';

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
  phase: ThreatPhase;
  phaseSeconds: number; // tempo que falta no aviso
  dashX: number; // direção da investida (só em dashing)
  dashY: number;
  dashLeft: number; // ladrilhos que ainda faltam na investida
  dashSpeed: number; // velocidade da investida (do jeito da visagem)
  // Onde ela vai reaparecer (só em fading). Null: fora do sumiço, ou sem lugar livre perto. A
  // direção (steering.ts) ainda não usa.
  reappearAt: { x: number; y: number } | null;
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
  const isConfused = enemy.confusedSeconds > 0;
  const hitDamage = Math.max(1, Math.ceil(enemy.damage * scene.modifiers.damageTaken));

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
    phase: getPhase(scene, enemy, distance, isConfused, behavior?.kind),
    phaseSeconds: enemy.phaseSeconds / Math.max(0.05, slow),
    dashX: enemy.dashX,
    dashY: enemy.dashY,
    dashLeft: enemy.behaviorPhase === 'dash' ? enemy.dashLeft : 0,
    dashSpeed: behavior?.kind === 'charge' ? behavior.speed * slow : 0,
    reappearAt: enemy.reappearAt === null ? null : { ...enemy.reappearAt },
  };
}

// O que a visagem está fazendo agora (as regras do motor estão em expeditionEnemies.ts)
function getPhase(
  scene: ExpeditionScene,
  enemy: SceneEnemy,
  distance: number,
  isConfused: boolean,
  kind: 'blink' | 'charge' | 'mud' | undefined,
): ThreatPhase {
  if (enemy.behaviorPhase === 'dash') {
    return 'dashing';
  }
  if (enemy.behaviorPhase === 'windup') {
    return kind === 'blink' ? 'fading' : 'chargeWindup';
  }
  if (isConfused) {
    return 'wandering';
  }
  const aggroRange = getAggroRange(scene.elapsedSeconds);
  return enemy.isBoss || distance <= aggroRange ? 'chasing' : 'wandering';
}
