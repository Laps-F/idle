/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/blessings.test.ts
 * O que faz: confere as bênçãos da expedição (src/data/blessings.ts e
 * src/domain/expeditionBlessings.ts): a barra, o sorteio, a escolha que para a
 * cena, o efeito de cada tipo de bênção e o relatório da volta.
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, BLESSINGS, ENCANTADOS } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { getSpecial, hasSpecial } from '../src/domain/catalog';
import { finishExpedition, startExpedition } from '../src/domain/expedition';
import {
  chooseBlessing,
  getBlessedModifiers,
  getBlessingKillsNeeded,
  getSpecialCooldownFactor,
  getSpecialPower,
  listAvailableBlessings,
  rollBlessingOffer,
} from '../src/domain/expeditionBlessings';
import { createSceneForest } from '../src/domain/expeditionForest';
import {
  ADDITIVE_RUN_MODIFIERS,
  applyModifierChanges,
  getRunModifiers,
  NEUTRAL_RUN_MODIFIERS,
} from '../src/domain/expeditionModifiers';
import { advanceScene } from '../src/domain/expeditionScene';
import { createInitialState } from '../src/domain/state';
import type {
  ExpeditionFighter,
  ExpeditionScene,
  RunModifiers,
  SceneEnemy,
  SceneTeamMember,
} from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const FIRST_MAP = 'beira-da-mata';
const STOPPED = { moveX: 0, moveY: 0, useSpecial: false };
const SPECIAL = { ...STOPPED, useSpecial: true };
const NOW = Date.UTC(2026, 11, 1, 15, 0, 0);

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
    forest: createSceneForest([]),
    elapsedSeconds: 0,
    playerX: 10.5,
    playerY: 11.5,
    playerHp: 100,
    playerMaxHp: 100,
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

// Visagem parada num ponto, sem bater
function createEnemy(uid: number, x: number, y: number, hp = 1000): SceneEnemy {
  return {
    uid,
    enemyId: 'visagem-da-neblina',
    level: 1,
    x,
    y,
    hp,
    maxHp: hp,
    damage: 0,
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
    behaviorCooldown: 999,
    behaviorPhase: 'none',
    phaseSeconds: 0,
    dashX: 0,
    dashY: 0,
    dashLeft: 0,
    reappearAt: null,
  };
}

// Membro do time de pé, com a vida cheia
function member(encantadoId: string, isDown = false): SceneTeamMember {
  return {
    encantadoId,
    hp: 100,
    maxHp: 100,
    specialCooldown: 0,
    specialCooldownTotal: 6,
    isDown,
  };
}

// Quem está em campo. Por padrão não ataca sozinho (intervalo enorme).
function fighterFor(encantadoId: string, changes: Partial<ExpeditionFighter> = {}) {
  return { encantadoId, damage: 10, attackInterval: 1e9, critChance: 0, maxHp: 100, ...changes };
}

// Uma escolha aberta com estas bênçãos e a barra cheia para a primeira
function withOffer(offer: string[], changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  return createScene({ blessingOffer: offer, blessingKills: getBlessingKillsNeeded(0), ...changes });
}


// =============================================================================
// =============================================================================
// D A D O S

describe('dados das bênçãos', () => {
  it('ids únicos, números válidos e só campos de RunModifiers', () => {
    const ids = BLESSINGS.map((blessing) => blessing.id);
    const modifierKeys = Object.keys(NEUTRAL_RUN_MODIFIERS);

    expect(new Set(ids).size).toBe(ids.length);
    for (const blessing of BLESSINGS) {
      expect(blessing.weight).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(blessing.maxStacks) && blessing.maxStacks >= 1).toBe(true);
      expect(blessing.specialPower).toBeGreaterThan(0);
      expect(blessing.specialCooldown).toBeGreaterThan(0);
      for (const key of Object.keys(blessing.modifiers)) {
        expect(modifierKeys).toContain(key);
      }
    }
  });

  it('as de encantado são de um encantado com golpe especial e só mexem no golpe dele', () => {
    const personal = BLESSINGS.filter((blessing) => blessing.encantadoId !== null);

    for (const blessing of personal) {
      const owner = blessing.encantadoId ?? '';
      expect(ENCANTADOS.some((encantado) => encantado.id === owner)).toBe(true);
      expect(hasSpecial(owner)).toBe(true);
      expect(blessing.modifiers).toEqual({});
    }
  });

  it('todo encantado tem uma bênção de encantado', () => {
    for (const encantado of ENCANTADOS) {
      expect(BLESSINGS.some((blessing) => blessing.encantadoId === encantado.id)).toBe(true);
    }
  });
});


// =============================================================================
// =============================================================================
// M O D I F I C A D O R E S

describe('modificadores com somas', () => {
  it('multiplicadores multiplicam e somas somam, a cada vez', () => {
    const changes: Partial<RunModifiers> = { attackDamage: 1.2, extraProjectiles: 1 };
    const twice = applyModifierChanges(NEUTRAL_RUN_MODIFIERS, changes, 2);

    expect(twice.attackDamage).toBeCloseTo(1.44, 9);
    expect(twice.extraProjectiles).toBe(2);
    expect(twice.playerSpeed).toBe(1);
    expect(ADDITIVE_RUN_MODIFIERS.has('healOnKill')).toBe(true);
  });

  it('o preparo continua igual com os campos novos', () => {
    expect(getRunModifiers('brasa-no-bornal')).toEqual({
      ...NEUTRAL_RUN_MODIFIERS,
      specialDamage: 2,
      specialCooldown: 2 / 3,
    });
  });

  it('bênçãos da comitiva entram por cima do preparo; as de encantado não mexem aqui', () => {
    const base = getRunModifiers('brasa-no-bornal');
    const blessed = getBlessedModifiers(base, {
      'paciencia-de-santo': 2,
      'gorro-encantado': 1,
      'nao-existe': 3,
    });

    expect(blessed.specialCooldown).toBeCloseTo((2 / 3) * 0.85 ** 2, 9);
    expect(blessed.specialDamage).toBe(2);
    expect(blessed.attackDamage).toBe(1);
  });
});


// =============================================================================
// =============================================================================
// B A R R A   E   E S C O L H A

describe('barra de bênção', () => {
  it('cada bênção pede uma visagem a mais que a anterior', () => {
    expect([0, 1, 2, 3].map(getBlessingKillsNeeded)).toEqual([2, 3, 4, 5]);
  });

  it('a barra enche com visagens derrotadas e, cheia, abre a escolha e para a cena', () => {
    const enemies = [createEnemy(1, 12, 11.5, 1), createEnemy(2, 12.5, 11.5, 1)];
    const fighter = fighterFor('saci', { attackInterval: 0.01, damage: 100 });
    let scene = createScene({ enemies });
    const random = createSeededRandom(3);

    for (let step = 0; step < 20 && scene.blessingOffer === null; step += 1) {
      scene = advanceScene(scene, [fighter], STOPPED, 0.05, random).scene;
    }

    expect(scene.blessingKills).toBe(2);
    expect(scene.blessingOffer).toHaveLength(BALANCE.blessingOptions);

    // Com a escolha aberta, nada anda: nem o relógio dos 5 minutos
    const frozen = advanceScene(scene, [fighter], STOPPED, 1, random);
    expect(frozen.scene).toBe(scene);
    expect(frozen.outcome).toBeNull();
  });

  it('antes de encher, a visagem derrotada só conta na barra', () => {
    const scene = createScene({ enemies: [createEnemy(1, 12, 11.5, 1)] });
    const kill = advanceScene(
      scene,
      [fighterFor('saci', { attackInterval: 0.01, damage: 100 })],
      STOPPED,
      0.3,
      createSeededRandom(1),
    );

    expect(kill.kills).toHaveLength(1);
    expect(kill.scene.blessingKills).toBe(1);
    expect(kill.scene.blessingOffer).toBeNull();
  });
});

describe('sorteio das bênçãos', () => {
  it('3 diferentes, no máximo uma de encantado', () => {
    const team = [member('saci'), member('iara'), member('curupira')];

    for (let seed = 1; seed <= 40; seed += 1) {
      const offer = rollBlessingOffer(createScene({ team }), createSeededRandom(seed));
      const personal = offer.filter((id) => BLESSINGS.find((b) => b.id === id)?.encantadoId);

      expect(offer).toHaveLength(3);
      expect(new Set(offer).size).toBe(3);
      expect(personal.length).toBeLessThanOrEqual(1);
    }
  });

  it('a de encantado só aparece para quem saiu e está de pé', () => {
    const team = [member('saci'), member('iara', true)];
    const ids = listAvailableBlessings(createScene({ team })).map((blessing) => blessing.id);

    expect(ids).toContain('gorro-encantado');
    expect(ids).not.toContain('voz-do-rio');
    expect(ids).not.toContain('olhos-de-brasa');
  });

  it('bênção no máximo não aparece, e o Chamado do rastro pede pegada a pegar', () => {
    const maxed = createScene({ blessings: { 'dois-caminhos': 2 } });
    const withTrail = createScene({ trailTargets: [{ encantadoId: 'caipora', remaining: 1 }] });
    const idsOf = (scene: ExpeditionScene) =>
      listAvailableBlessings(scene).map((blessing) => blessing.id);

    expect(idsOf(maxed)).not.toContain('dois-caminhos');
    expect(idsOf(maxed)).not.toContain('chamado-do-rastro');
    expect(idsOf(withTrail)).toContain('chamado-do-rastro');
  });
});

describe('escolher a bênção', () => {
  it('entra na partida, desconta a barra e refaz os modificadores, sem alterar a cena', () => {
    const scene = withOffer(['mao-benta', 'corpo-fechado', 'pe-ligeiro'], { blessingKills: 3 });
    const chosen = chooseBlessing(scene, 1, createSeededRandom(1));

    expect(chosen.blessings).toEqual({ 'corpo-fechado': 1 });
    expect(chosen.blessingKills).toBe(1);
    expect(chosen.blessingsTaken).toBe(1);
    expect(chosen.blessingOffer).toBeNull();
    expect(chosen.modifiers.damageTaken).toBeCloseTo(0.85, 9);
    expect(scene.blessingOffer).toHaveLength(3);
    expect(scene.blessings).toEqual({});
  });

  it('posição que não existe, ou nenhuma escolha aberta: a mesma cena', () => {
    const scene = withOffer(['mao-benta']);

    const closed = createScene();

    expect(chooseBlessing(scene, 2, createSeededRandom(1))).toBe(scene);
    expect(chooseBlessing(closed, 0, createSeededRandom(1))).toBe(closed);
  });

  it('com a barra ainda cheia, outra escolha abre na hora', () => {
    const scene = withOffer(['mao-benta'], { blessingKills: 5 });
    const chosen = chooseBlessing(scene, 0, createSeededRandom(1));

    expect(chosen.blessingKills).toBe(3);
    expect(chosen.blessingOffer).toHaveLength(3);
  });
});


// =============================================================================
// =============================================================================
// E F E I T O S

describe('efeito das bênçãos da comitiva', () => {
  const ready = { attackProgress: 1 };

  it('Mão benta: o golpe comum bate mais forte', () => {
    const modifiers = getBlessedModifiers(NEUTRAL_RUN_MODIFIERS, { 'mao-benta': 2 });
    const scene = createScene({ ...ready, modifiers, enemies: [createEnemy(1, 12, 11.5)] });
    const result = advanceScene(scene, [fighterFor('saci')], STOPPED, 0.01, createSeededRandom(1));

    expect(result.scene.projectiles[0]?.damage).toBeCloseTo(10 * 1.44, 9);
  });

  it('Dois caminhos: um projétil a mais, em outra visagem', () => {
    const modifiers = getBlessedModifiers(NEUTRAL_RUN_MODIFIERS, { 'dois-caminhos': 1 });
    const enemies = [createEnemy(1, 12, 11.5), createEnemy(2, 9, 11.5), createEnemy(3, 13.5, 11.5)];
    const scene = createScene({ ...ready, modifiers, enemies });
    const result = advanceScene(scene, [fighterFor('saci')], STOPPED, 0.01, createSeededRandom(1));
    const directions = result.scene.projectiles.map((projectile) => Math.sign(projectile.directionX));

    expect(result.scene.projectiles).toHaveLength(2);
    expect(directions.sort()).toEqual([-1, 1]);
  });

  it('Olho comprido: mira mais longe', () => {
    const far = [createEnemy(1, 10.5 + BALANCE.attackRange + 0.5, 11.5)];
    const modifiers = getBlessedModifiers(NEUTRAL_RUN_MODIFIERS, { 'olho-comprido': 1 });
    const plain = advanceScene(
      createScene({ ...ready, enemies: far }),
      [fighterFor('saci')],
      STOPPED,
      0.01,
      createSeededRandom(1),
    );
    const blessed = advanceScene(
      createScene({ ...ready, modifiers, enemies: far }),
      [fighterFor('saci')],
      STOPPED,
      0.01,
      createSeededRandom(1),
    );

    expect(plain.scene.projectiles).toHaveLength(0);
    expect(blessed.scene.projectiles).toHaveLength(1);
  });

  it('Água benta: cada visagem derrotada cura quem está em campo', () => {
    const modifiers = getBlessedModifiers(NEUTRAL_RUN_MODIFIERS, { 'agua-benta': 2 });
    const scene = createScene({
      modifiers,
      playerHp: 50,
      enemies: [createEnemy(1, 12, 11.5, 1)],
    });
    const fighter = fighterFor('saci', { attackInterval: 0.01, damage: 100 });
    const result = advanceScene(scene, [fighter], STOPPED, 0.3, createSeededRandom(1));

    expect(result.kills).toHaveLength(1);
    expect(result.scene.playerHp).toBeCloseTo(54, 9);
  });

  it('Chamado do rastro: pega a pegada de mais longe', () => {
    const footprint = { uid: 1, encantadoId: 'caipora', x: 12, y: 11.5 };
    const modifiers = getBlessedModifiers(NEUTRAL_RUN_MODIFIERS, { 'chamado-do-rastro': 1 });
    const plain = advanceScene(
      createScene({ footprints: [footprint] }),
      [],
      STOPPED,
      0.01,
      createSeededRandom(1),
    );
    const blessed = advanceScene(
      createScene({ footprints: [footprint], modifiers }),
      [],
      STOPPED,
      0.01,
      createSeededRandom(1),
    );

    expect(plain.trails).toEqual([]);
    expect(blessed.trails).toEqual(['caipora']);
  });
});

describe('efeito das bênçãos de encantado', () => {
  it('Voz do rio: o Canto da Iara cura mais e recarrega mais rápido', () => {
    const blessings = { 'voz-do-rio': 1 };
    const scene = createScene({ blessings, playerHp: 10 });
    const result = advanceScene(scene, [fighterFor('iara')], SPECIAL, 0.05, createSeededRandom(1));
    const cooldown = getSpecial('iara').cooldownSeconds;

    expect(getSpecialPower(scene, 'iara')).toBeCloseTo(1.4, 9);
    expect(getSpecialPower(scene, 'saci')).toBe(1);
    expect(result.scene.playerHp).toBeCloseTo(10 + 100 * 0.25 * 1.4, 6);
    expect(result.scene.specialCooldownTotal).toBeCloseTo(cooldown * 0.85, 6);
    expect(getSpecialCooldownFactor(scene, 'iara')).toBeCloseTo(0.85, 9);
  });

  it('a bênção é do dono: com outro em campo, o golpe dele não muda', () => {
    const scene = createScene({ blessings: { 'voz-do-rio': 2 }, playerHp: 10 });
    const result = advanceScene(scene, [fighterFor('saci')], SPECIAL, 0.05, createSeededRandom(1));
    const push = getSpecial('saci').effects.find((effect) => effect.kind === 'push');
    const ring = result.events.find((event) => event.type === 'special');

    expect(ring?.type === 'special' && ring.radius).toBe(push?.kind === 'push' && push.radius);
  });
});


// =============================================================================
// =============================================================================
// V O L T A

describe('relatório da volta', () => {
  it('leva as bênçãos que a comitiva escolheu', () => {
    const random = createSeededRandom(1);
    const base = chooseStarter(createInitialState(NOW, random), 'saci');
    const state = base === null ? null : startExpedition(base, FIRST_MAP);

    if (state === null) {
      throw new Error('Deveria partir.');
    }

    const options = { startTimestamp: NOW, random };
    const blessings = { 'mao-benta': 2 };
    const { report } = finishExpedition(state, 'voltou', 30, { ...options, blessings });

    expect(report?.blessings).toEqual({ 'mao-benta': 2 });
    expect(finishExpedition(state, 'voltou', 30, options).report?.blessings).toEqual({});
  });
});
