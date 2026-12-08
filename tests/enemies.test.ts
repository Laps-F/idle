/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/enemies.test.ts
 * O que faz: confere o jeito de cada visagem na expedição
 * (src/data/enemyBehaviors.ts e src/domain/expeditionEnemies.ts): sumir e
 * reaparecer, investir, deixar lama, e o chefe do fim (chegada, recompensa e
 * relatório).
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, ENEMIES, ENEMY_BEHAVIORS } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { finishExpedition, startExpedition } from '../src/domain/expedition';
import {
  createSceneEnemy,
  getTerrainSpeedMultiplier,
} from '../src/domain/expeditionEnemies';
import { rewardExpeditionBag } from '../src/domain/expeditionLoot';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { advanceScene } from '../src/domain/expeditionScene';
import { createInitialState } from '../src/domain/state';
import type { ExpeditionScene, GameState, SceneEnemy } from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const FIRST_MAP = 'beira-da-mata';
const STOPPED = { moveX: 0, moveY: 0, useSpecial: false };
const RIGHT = { moveX: 1, moveY: 0, useSpecial: false };

// Cena montada à mão, sem ondas e sem pegadas. A linha 11 da Beira da Mata é livre entre 1 e 30.
function createScene(changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  return {
    mapId: FIRST_MAP,
    baseLevel: 1,
    fixedStartLevel: null,
    bossArrivalSeconds: BALANCE.expeditionBossSeconds,
    footprints: [],
    trailTargets: [],
    bondFootprints: false,
    footprintTimer: 999,
    footprintIntervalSeconds: 20,
    nextFootprintUid: 1,
    baseModifiers: { ...NEUTRAL_RUN_MODIFIERS },
    modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    blessings: {},
    blessingKills: 0,
    blessingsTaken: 0,
    blessingOffer: null,
    mudPools: [],
    nextMudUid: 1,
    bossState: 'present',
    elapsedSeconds: 0,
    playerX: 10.5,
    playerY: 11.5,
    playerHp: 1000,
    playerMaxHp: 1000,
    hurtSeconds: 0,
    invulnerableSeconds: 0,
    attackProgress: 0,
    specialCooldown: 0,
    specialCooldownTotal: 6,
    team: [],
    activeIndex: 0,
    swapCooldown: 0,
    contactBaseHp: 100,
    stats: { hitsTaken: 0, swaps: 0, specials: 0 },
    facingX: 1,
    facingY: 0,
    enemies: [],
    projectiles: [],
    spawnTimer: 999,
    nextEnemyUid: 10,
    nextProjectileUid: 1,
    ...changes,
  };
}

// Visagem num ponto, com o jeito pronto para usar
function createEnemy(enemyId: string, x: number, y: number): SceneEnemy {
  return {
    uid: 1,
    enemyId,
    level: 1,
    x,
    y,
    hp: 1000,
    maxHp: 1000,
    damage: 5,
    hitCooldown: 0,
    targetX: x,
    targetY: y,
    waitSeconds: 100,
    slowSeconds: 0,
    slowMultiplier: 1,
    confusedSeconds: 0,
    burnSeconds: 0,
    burnDps: 0,
    burnTickSeconds: 0,
    isBoss: false,
    behaviorCooldown: 0,
    behaviorPhase: 'none',
    phaseSeconds: 0,
    dashX: 0,
    dashY: 0,
    dashLeft: 0,
  };
}

// Anda a cena em passos curtos, devolvendo a última cena e todos os eventos
function run(scene: ExpeditionScene, seconds: number, input = STOPPED) {
  let current = scene;
  const events = [];
  const random = createSeededRandom(5);

  for (let elapsed = 0; elapsed < seconds; elapsed += 0.05) {
    const step = advanceScene(current, [], input, 0.05, random);
    current = step.scene;
    events.push(...step.events);
  }

  return { scene: current, events };
}

// Jogo com o Saci como inicial
function createGame(): GameState {
  const started = chooseStarter(createInitialState(0, createSeededRandom(1)), 'saci');

  if (started === null) {
    throw new Error('O Saci deveria ser um encantado inicial.');
  }

  return started;
}


// =============================================================================
// =============================================================================
// D A D O S

describe('dados dos jeitos', () => {
  it('só visagens que existem, com números positivos', () => {
    for (const [enemyId, behavior] of Object.entries(ENEMY_BEHAVIORS)) {
      expect(ENEMIES.some((enemy) => enemy.id === enemyId)).toBe(true);
      for (const [key, value] of Object.entries(behavior)) {
        if (key !== 'kind') {
          expect(value).toBeGreaterThan(0);
        }
      }
    }
  });
});


// =============================================================================
// =============================================================================
// J E I T O S

describe('Visagem da Neblina: some e reaparece perto', () => {
  it('depois do aviso, reaparece entre minDistance e maxDistance da personagem', () => {
    const behavior = ENEMY_BEHAVIORS['visagem-da-neblina'];
    const enemy = createEnemy('visagem-da-neblina', 17.5, 11.5);
    // 0,7 s: o aviso de 0,6 s e um passo ou dois de perseguição depois (até 0,2 ladrilho)
    const result = run(createScene({ enemies: [enemy] }), 0.7);
    const moved = result.scene.enemies[0];
    const distance = Math.hypot((moved?.x ?? 0) - 10.5, (moved?.y ?? 0) - 11.5);

    if (behavior?.kind !== 'blink') {
      throw new Error('A Neblina deveria sumir e reaparecer.');
    }

    expect(result.events.some((event) => event.type === 'warn')).toBe(true);
    expect(distance).toBeGreaterThanOrEqual(behavior.minDistance - 0.25);
    expect(distance).toBeLessThanOrEqual(behavior.maxDistance + 1e-9);
  });
});

describe('Vulto da Capoeira: avisa e investe', () => {
  it('para durante o aviso e depois anda rápido em linha reta', () => {
    const enemy = createEnemy('vulto-da-capoeira', 14.5, 11.5);
    const afterWarning = run(createScene({ enemies: [enemy] }), 0.4);
    const warned = afterWarning.scene.enemies[0];

    expect(warned?.behaviorPhase).toBe('windup');
    expect(warned?.x).toBeCloseTo(14.5 - 0.05 * BALANCE.enemyChaseSpeed, 6); // só um passo

    const afterDash = run(afterWarning.scene, 1.2);
    const dashed = afterDash.scene.enemies[0];

    expect(dashed?.x ?? 99).toBeLessThan(11.5);
    expect(dashed?.y).toBeCloseTo(11.5, 6);
    expect(afterDash.events.some((event) => event.type === 'hurt')).toBe(true);
  });

  it('sem a pista (Pés virados), o aviso para', () => {
    const enemy = { ...createEnemy('vulto-da-capoeira', 14.5, 11.5), confusedSeconds: 5 };
    const result = run(createScene({ enemies: [enemy] }), 0.3);

    expect(result.scene.enemies[0]?.behaviorPhase).toBe('none');
    expect(result.events.some((event) => event.type === 'warn')).toBe(false);
  });
});

describe('Assombro do Brejo: poças de lama', () => {
  it('deixa uma poça, que deixa a personagem lenta e seca com o tempo', () => {
    const enemy = createEnemy('assombro-do-brejo', 12.5, 11.5);
    const withPool = run(createScene({ enemies: [enemy] }), 0.1);
    const pool = withPool.scene.mudPools[0];

    expect(pool).toBeDefined();
    expect(getTerrainSpeedMultiplier({ ...withPool.scene, playerX: pool?.x ?? 0 })).toBeCloseTo(
      0.55,
      9,
    );
    expect(getTerrainSpeedMultiplier(withPool.scene)).toBe(1);

    const dried = run({ ...withPool.scene, enemies: [] }, 6.5);
    expect(dried.scene.mudPools).toEqual([]);
  });

  it('dentro da poça, a personagem anda mais devagar', () => {
    const pool = { uid: 1, x: 10.5, y: 11.5, radius: 3, secondsLeft: 10, slowMultiplier: 0.5 };
    const free = run(createScene(), 0.5, RIGHT).scene.playerX - 10.5;
    const muddy = run(createScene({ mudPools: [pool] }), 0.5, RIGHT).scene.playerX - 10.5;

    expect(muddy).toBeCloseTo(free / 2, 6);
  });
});


// =============================================================================
// =============================================================================
// C H E F E

describe('chefe do fim', () => {
  it('chega na hora, longe da personagem, maior e sem contar no teto', () => {
    const scene = createScene({
      bossState: 'waiting',
      elapsedSeconds: BALANCE.expeditionBossSeconds - 0.02,
    });
    const result = run(scene, 0.1);
    const boss = result.scene.enemies.find((enemy) => enemy.isBoss);
    const normal = createSceneEnemy(scene, 'visagem-da-neblina', { x: 5, y: 5 }, Math.random);

    expect(result.scene.bossState).toBe('present');
    expect(boss?.enemyId).toBe('corpo-seco');
    expect(boss?.maxHp ?? 0).toBeGreaterThan(normal.maxHp * 4);
    expect(boss?.damage ?? 0).toBeGreaterThan(normal.damage);
    expect(result.events.some((event) => event.type === 'boss')).toBe(true);
  });

  it('vencido, a cena marca e avisa', () => {
    const boss = { ...createEnemy('corpo-seco', 11.5, 11.5), isBoss: true, hp: 1, maxHp: 1 };
    const fighter = { encantadoId: 'saci', damage: 50, attackInterval: 0.01, critChance: 0, maxHp: 100 };
    const scene = createScene({ enemies: [{ ...boss, behaviorCooldown: 99 }] });
    const step = advanceScene(scene, [fighter], STOPPED, 0.3, createSeededRandom(1));

    expect(step.scene.bossState).toBe('defeated');
    expect(step.events.some((event) => event.type === 'bossDefeated')).toBe(true);
    expect(step.kills).toEqual([{ enemyId: 'corpo-seco', stage: 1, zoneId: 'mata-atlantica' }]);
  });

  it('na bolsa, rende como chefe e sempre deixa um amuleto', () => {
    const game = createGame();
    const options = { startTimestamp: 0, random: createSeededRandom(3) };
    const kill = (enemyId: string) => ({ enemyId, stage: 5, zoneId: 'mata-atlantica' });
    const bag = (enemyId: string) => ({ mapId: FIRST_MAP, kills: [kill(enemyId)], trails: {} });
    const boss = rewardExpeditionBag(game, bag('corpo-seco'), options);
    const normal = rewardExpeditionBag(game, bag('visagem-da-neblina'), options);

    expect(boss.summary.gold).toBeGreaterThan(normal.summary.gold * 3);
    expect(boss.summary.amuletsFound).toBe(1);
  });

  it('o relatório diz se o chefe foi vencido', () => {
    const started = startExpedition(createGame(), FIRST_MAP);

    if (started === null) {
      throw new Error('Deveria partir.');
    }

    const options = { startTimestamp: 0, random: createSeededRandom(1) };
    const won = finishExpedition(started, 'concluida', 300, {
      ...options,
      bossDefeated: true,
    });
    const lost = finishExpedition(started, 'concluida', 300, options);

    expect(won.report?.bossDefeated).toBe(true);
    expect(lost.report?.bossDefeated).toBe(false);
  });
});
