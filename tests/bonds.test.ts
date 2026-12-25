/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/bonds.test.ts
 * O que faz: confere os laços (src/data/bonds.ts e src/domain/bonds.ts): nível,
 * marcos, quadras, bônus pessoal e de origem, as pegadas de laço no mapa (que
 * vão para quem está em campo), a entrega na volta e o laço enorme de um
 * salvamento estragado, que não pode travar o jogo.
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, BOND, BOND_MILESTONES, BOND_VERSES, ENCANTADOS } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import {
  getBondLevel,
  getBondMilestone,
  getBondProgress,
  getBondTitle,
  getBondTotalForLevel,
  getNextBondMilestone,
  getUnlockedBondVerses,
  grantBondTrails,
  sumBondOriginBonuses,
} from '../src/domain/bonds';
import { getEncantado } from '../src/domain/catalog';
import {
  addBondsToLoot,
  finishExpedition,
  getSceneSetup,
  startExpedition,
} from '../src/domain/expedition';
import { createSceneForest } from '../src/domain/expeditionForest';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { advanceScene } from '../src/domain/expeditionScene';
import { getAttackDamage } from '../src/domain/formulas';
import { getModifiers } from '../src/domain/modifiers';
import { createInitialState, createOwnedEncantado } from '../src/domain/state';
import type { ExpeditionScene, GameState, SceneTeamMember } from '../src/domain/types';
import { MAX_SAVED_BOND } from '../src/store/sanitizeTools';
import { sanitizeGameState } from '../src/store/saveManager';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const FIRST_MAP = 'beira-da-mata';
const STOPPED = { moveX: 0, moveY: 0, useSpecial: false };

// Jogo com o Saci como inicial
function createGame(): GameState {
  const started = chooseStarter(createInitialState(0, createSeededRandom(1)), 'saci');

  if (started === null) {
    throw new Error('O Saci deveria ser um encantado inicial.');
  }

  return started;
}

// Jogo com mais encantados conquistados, cada um com o laço pedido
function withRoster(game: GameState, bonds: Record<string, number>): GameState {
  const roster = { ...game.roster };

  for (const [id, bond] of Object.entries(bonds)) {
    roster[id] = { ...(roster[id] ?? createOwnedEncantado(id)), bond };
  }

  return { ...game, roster };
}

// Membro do time de pé
function member(encantadoId: string): SceneTeamMember {
  return {
    encantadoId,
    hp: 100,
    maxHp: 100,
    specialCooldown: 0,
    specialCooldownTotal: 6,
    isDown: false,
  };
}

// Cena montada à mão, com pegadas de laço e sem ondas. A linha 11 da Beira da Mata é livre.
function createScene(changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  return {
    mapId: FIRST_MAP,
    baseLevel: 1,
    fixedStartLevel: null,
    bossArrivalSeconds: BALANCE.expeditionBossSeconds,
    footprints: [],
    trailTargets: [],
    bondFootprints: true,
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
    team: [member('saci'), member('iara')],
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

// Quem está em campo, sem atacar sozinho
function fighterFor(encantadoId: string) {
  return { encantadoId, damage: 10, attackInterval: 1e9, critChance: 0, maxHp: 100 };
}


// =============================================================================
// =============================================================================
// D A D O S   E   N Í V E L

describe('dados dos laços', () => {
  it('todo encantado tem uma quadra de quatro versos por marco', () => {
    for (const encantado of ENCANTADOS) {
      const verses = BOND_VERSES[encantado.id] ?? [];

      expect(verses).toHaveLength(BOND_MILESTONES.length);
      for (const verse of verses) {
        expect(verse.split('\n')).toHaveLength(4);
      }
    }
  });

  it('marcos em ordem crescente, com bônus de origem que não diminui', () => {
    const levels = BOND_MILESTONES.map((milestone) => milestone.level);
    const bonuses = BOND_MILESTONES.map((milestone) => milestone.originBonus);

    expect([...levels].sort((a, b) => a - b)).toEqual(levels);
    expect([...bonuses].sort((a, b) => a - b)).toEqual(bonuses);
  });
});

describe('nível do laço', () => {
  it('o próximo nível custa 5 vezes o nível: 5, 15, 30, 50, 75...', () => {
    expect([1, 2, 3, 4, 5, 10, 20].map(getBondTotalForLevel)).toEqual([
      5, 15, 30, 50, 75, 275, 1050,
    ]);
    expect(BOND.costPerLevel).toBe(5);
  });

  it('o nível sai do total de Rastros de laço, sem teto', () => {
    expect(getBondLevel(0)).toBe(0);
    expect(getBondLevel(4)).toBe(0);
    expect(getBondLevel(5)).toBe(1);
    expect(getBondLevel(14)).toBe(1);
    expect(getBondLevel(15)).toBe(2);
    expect(getBondLevel(1050)).toBe(20);
    expect(getBondLevel(getBondTotalForLevel(80))).toBe(80);
    expect(getBondLevel(-3)).toBe(0);
    expect(getBondLevel(Number.NaN)).toBe(0);
  });

  it('progresso rumo ao próximo nível', () => {
    expect(getBondProgress(20)).toEqual({ level: 2, into: 5, needed: 15 });
    expect(getBondProgress(0)).toEqual({ level: 0, into: 0, needed: 5 });
  });

  it('marcos, títulos no feminino e quadras liberadas', () => {
    expect(getBondMilestone(0)).toBeNull();
    expect(getBondMilestone(7)?.title).toBe('Compadre');
    expect(getNextBondMilestone(7)?.level).toBe(10);
    expect(getNextBondMilestone(25)).toBeNull();

    const compadre = BOND_MILESTONES[1];

    if (compadre === undefined) {
      throw new Error('Deveria haver o marco Compadre.');
    }

    expect(getBondTitle('saci', compadre)).toBe('Compadre');
    expect(getBondTitle('iara', compadre)).toBe('Comadre');
    expect(getUnlockedBondVerses('saci', 0)).toEqual([]);
    expect(getUnlockedBondVerses('saci', 5)).toHaveLength(2);
    expect(getUnlockedBondVerses('saci', 30)).toHaveLength(4);
  });
});


// =============================================================================
// =============================================================================
// B Ô N U S

describe('bônus dos laços', () => {
  it('bônus pessoal: +5% de dano do próprio encantado por nível', () => {
    const saci = getEncantado('saci');
    const modifiers = getModifiers(createGame(), 'dia');
    const plain = getAttackDamage(saci, 1, modifiers, false);
    const bonded = getAttackDamage(saci, 1, modifiers, false, getBondTotalForLevel(4));

    expect(bonded / plain).toBeCloseTo(1.2, 9);
  });

  it('bônus de origem do último marco, mesmo fora da comitiva, somando por origem', () => {
    const game = withRoster(createGame(), {
      curupira: getBondTotalForLevel(5),
      caipora: getBondTotalForLevel(10),
      iara: getBondTotalForLevel(4),
    });
    const bonuses = sumBondOriginBonuses(game);

    expect(game.party).toEqual(['saci']);
    expect(bonuses.dropChance).toBeCloseTo(0.03 + 0.06, 9); // Curupira e Caipora, mata
    expect(bonuses.gold).toBe(0); // a Iara ainda não chegou ao Compadre
    expect(getModifiers(game, 'dia').dropChance).toBeCloseTo(1.09, 9);
  });
});


// =============================================================================
// =============================================================================
// P E G A D A S   D E   L A Ç O

describe('pegadas de laço no mapa', () => {
  it('sem pegada de pacto a surgir, surge pegada de laço', () => {
    const scene = createScene({ footprintTimer: 0.01 });
    const result = advanceScene(scene, [fighterFor('saci')], STOPPED, 0.05, createSeededRandom(2));

    expect(result.scene.footprints).toHaveLength(1);
    expect(result.scene.footprints[0]?.encantadoId).toBeNull();
  });

  it('as de pacto vêm primeiro', () => {
    const scene = createScene({
      footprintTimer: 0.01,
      trailTargets: [{ encantadoId: 'caipora', remaining: 1 }],
    });
    const result = advanceScene(scene, [fighterFor('saci')], STOPPED, 0.05, createSeededRandom(2));

    expect(result.scene.footprints[0]?.encantadoId).toBe('caipora');
  });

  it('sem pegadas de laço na partida, nada surge depois do pacto', () => {
    const scene = createScene({ footprintTimer: 0.01, bondFootprints: false });
    const result = advanceScene(scene, [fighterFor('saci')], STOPPED, 0.05, createSeededRandom(2));

    expect(result.scene.footprints).toEqual([]);
  });

  it('pegar a pegada de laço dá o Rastro de laço a quem está em campo', () => {
    const footprint = { uid: 1, encantadoId: null, x: 10.6, y: 11.5 };
    const fighters = [fighterFor('saci'), fighterFor('iara')];
    const withSaci = advanceScene(
      createScene({ footprints: [footprint] }),
      fighters,
      STOPPED,
      0.01,
      createSeededRandom(1),
    );
    const withIara = advanceScene(
      createScene({ footprints: [footprint], activeIndex: 1 }),
      fighters,
      STOPPED,
      0.01,
      createSeededRandom(1),
    );

    expect(withSaci.bonds).toEqual(['saci']);
    expect(withSaci.trails).toEqual([]);
    expect(withSaci.events.some((event) => event.type === 'bond')).toBe(true);
    expect(withIara.bonds).toEqual(['iara']);
  });

  it('a montagem liga as pegadas de laço quando alguém sai', () => {
    const game = startExpedition(createGame(), FIRST_MAP);

    if (game === null) {
      throw new Error('Deveria partir.');
    }

    expect(getSceneSetup(game, 0)?.bondFootprints).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// E N T R E G A

describe('entrega dos Rastros de laço', () => {
  it('a bolsa guarda por encantado e a volta soma no laço', () => {
    const started = startExpedition(withRoster(createGame(), { iara: 3 }), FIRST_MAP);

    if (started === null) {
      throw new Error('Deveria partir.');
    }

    const withBag = addBondsToLoot(started, ['saci', 'iara', 'saci']);
    const options = { startTimestamp: 0, random: createSeededRandom(1) };
    const { state, report } = finishExpedition(withBag, 'voltou', 30, options);

    expect(withBag.expedition?.bonds).toEqual({ saci: 2, iara: 1 });
    expect(state.roster.saci?.bond).toBe(2);
    expect(state.roster.iara?.bond).toBe(4);
    expect(report?.bonds).toEqual({ saci: 2, iara: 1 });
  });

  it('quem não está no roster fica de fora, e nada muda sem Rastros', () => {
    const game = createGame();
    const result = grantBondTrails(game, { boitata: 3, saci: 0 });

    expect(result.state).toBe(game);
    expect(result.granted).toEqual({});
  });
});


// =============================================================================
// =============================================================================
// S A L V A M E N T O   E S T R A G A D O

describe('laço enorme no salvamento', () => {
  // Lê um jogo salvo com este laço no elenco e estes Rastros de laço na bolsa, se houver
  function readSave(bond: unknown, bagBond?: unknown): GameState {
    const game = createGame();
    const started = bagBond === undefined ? game : startExpedition(game, FIRST_MAP);
    const raw = {
      ...started,
      roster: { saci: { id: 'saci', level: 1, xp: 0, bond } },
      expedition:
        bagBond === undefined ? null : { ...started?.expedition, bonds: { saci: bagBond } },
    };
    return sanitizeGameState(raw, 0, createSeededRandom(1));
  }

  it('o que dá para ter jogando entra igual, e o resto para no teto', () => {
    // Sem expedição, a leitura não calcula o nível: aqui o valor é conferido antes da conta
    for (const bond of [0, 1, 74, 5_000, 1e9, 1e15]) {
      expect(readSave(bond).roster.saci?.bond).toBe(bond);
    }
    for (const bond of [1e16, 1e40, 1e300, Number.MAX_VALUE]) {
      expect(readSave(bond).roster.saci?.bond).toBe(MAX_SAVED_BOND);
    }
  });

  it('não trava ao abrir, ao fazer as contas do laço nem ao voltar com a bolsa', () => {
    // Confere o valor antes de chegar às contas: sem o teto, elas não terminariam
    expect(readSave(1e300).roster.saci?.bond).toBe(MAX_SAVED_BOND);

    const state = readSave(1e300, 1e300);
    expect(state.expedition?.bonds.saci).toBe(MAX_SAVED_BOND);

    const options = { startTimestamp: 0, random: createSeededRandom(1) };
    const after = finishExpedition(state, 'interrompida', 0, options).state;
    const bond = after.roster.saci?.bond ?? 0;

    expect(bond).toBe(2 * MAX_SAVED_BOND);
    expect(getBondLevel(bond)).toBeGreaterThan(1_000_000);
    expect(getBondProgress(bond).needed).toBeGreaterThan(0);
  });
});
