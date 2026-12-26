/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/bossDamage.test.ts
 * O que faz: confere o dano contra chefes na expedição: o dom do Boitatá, amuletos, Juazeiro,
 * sinergia e laço valem em todo golpe que acerta o Corpo-Seco (comum, extra, especial e
 * queimadura), e em mais nada. A clareira já os contava (tests/domain.test.ts).
 */

import { describe, expect, it } from 'vitest';

import { ENCANTADOS, FOREST_TURNS } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { getEncantado } from '../src/domain/catalog';
import { getDayPhase } from '../src/domain/clock';
import { getExpeditionFighters, getStartLevel } from '../src/domain/expedition';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import { createSceneForest } from '../src/domain/expeditionForest';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import { getAttackDamage } from '../src/domain/formulas';
import { getModifiers } from '../src/domain/modifiers';
import { createInitialState, createOwnedEncantado } from '../src/domain/state';
import type { ExpeditionFighter, ExpeditionScene, GameState } from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const STEP = 0.05;
const BOSS = 'corpo-seco';
const BONUS = 1.5;
const HP = 1e6;

// Duas visagens paradas em fila, ao alcance de tudo. A primeira é o alvo; a segunda leva o extra.
function createScene(isBoss: boolean, changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  const scene = createExpeditionScene(
    {
      mapId: 'beira-da-mata',
      fighters: [{ encantadoId: 'saci', maxHp: 1e9, damage: 1 }],
      trailTargets: [],
      bondFootprints: false,
      trailChance: 1,
      modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    },
    createSeededRandom(1),
  );
  const still = { confusedSeconds: 99, waitSeconds: 99, behaviorCooldown: 99, damage: 0 };
  const enemies = [1.5, 2.4].map((gap, index) => ({
    ...createSceneEnemy(scene, BOSS, { x: 15.5 + gap, y: 11.5 }, createSeededRandom(2), isBoss),
    ...still,
    uid: index + 1,
    hp: HP,
    maxHp: HP,
  }));
  return {
    ...scene,
    playerX: 15.5,
    playerY: 11.5,
    facingX: 1,
    facingY: 0,
    blessingsTaken: 1000,
    spawnTimer: 1e9,
    footprintTimer: 1e9,
    bossState: 'defeated', // ninguém nasce para encher a tela
    forest: createSceneForest([]),
    enemies,
    ...changes,
  };
}

// Quanto cada uma das duas perdeu de vida
function getLosses(
  scene: ExpeditionScene,
  fighter: ExpeditionFighter,
  useSpecial: boolean,
  seconds = 5,
): number[] {
  let current = scene;
  for (let elapsed = 0; elapsed < seconds; elapsed += STEP) {
    const input = { moveX: 0, moveY: 0, useSpecial: useSpecial && elapsed === 0 };
    current = advanceScene(current, [fighter], input, STEP, createSeededRandom(3)).scene;
  }
  return current.enemies.map((enemy) => HP - enemy.hp);
}

const createFighter = (encantadoId: string, attackInterval: number): ExpeditionFighter => ({
  encantadoId,
  damage: 100,
  bossDamage: BONUS,
  attackInterval,
  critChance: 0,
  maxHp: 1e9,
});

// Jogo com o Curupira e quem mais for pedido, todos no nível 5
function createGame(others: readonly string[]): GameState {
  const started = chooseStarter(createInitialState(0, createSeededRandom(1)), 'curupira');
  if (started === null) {
    throw new Error('O Curupira deveria ser um encantado inicial.');
  }
  const party = ['curupira', ...others];
  const roster = Object.fromEntries(
    party.map((id) => [id, { ...createOwnedEncantado(id), level: 5 }]),
  );
  return { ...started, party, roster };
}


// =============================================================================
// =============================================================================
// N A   C E N A

describe('todo golpe que acerta o Corpo-Seco leva o dano contra chefes', () => {
  const ids = [...ENCANTADOS.map((encantado) => encantado.id), 'sem-jeito'];

  it.each(ids)('o golpe comum e o extra de: %s', (id) => {
    const fighter = createFighter(id, 1e9);
    const strike = (isBoss: boolean) =>
      getLosses(createScene(isBoss, { attackProgress: 1 }), fighter, false);
    const common = strike(false);
    expect(common[0]).toBeGreaterThanOrEqual(100);
    strike(true).forEach((loss, index) => {
      expect(loss).toBeCloseTo((common[index] ?? 0) * BONUS, 3);
    });
  });

  it('o extra existe de verdade nesta conta: atravessar, espirrar, pular e queimar', () => {
    for (const id of ['saci', 'iara', 'caipora']) {
      const scene = createScene(true, { attackProgress: 1 });
      expect(getLosses(scene, createFighter(id, 1e9), false)[1]).toBeGreaterThan(0);
    }
    const burned = getLosses(
      createScene(true, { attackProgress: 1 }),
      createFighter('boitata', 1e9),
      false,
    );
    expect(burned[0]).toBeGreaterThan(100 * BONUS);
  });

  it.each(['saci', 'boitata', 'sem-jeito'])('o golpe especial de: %s', (id) => {
    const fighter = createFighter(id, 1e9);
    const cast = (isBoss: boolean) =>
      getLosses(createScene(isBoss, { attackProgress: 0 }), fighter, true);
    const common = cast(false);
    expect(common[0]).toBeGreaterThan(0);
    cast(true).forEach((loss, index) => {
      expect(loss).toBeCloseTo((common[index] ?? 0) * BONUS, 3);
    });
  });

  it('visagem comum não muda, e sem o bônus o chefe também não', () => {
    const plain = { ...createFighter('boitata', 1e9), bossDamage: 1 };
    const scene = (isBoss: boolean) => createScene(isBoss, { attackProgress: 1 });
    const expected = getLosses(scene(false), plain, false);
    expect(getLosses(scene(false), createFighter('boitata', 1e9), false)).toEqual(expected);
    expect(getLosses(scene(true), plain, false)).toEqual(expected);
  });

  it('a Mula tira a mesma parte da vida dele, com ou sem o bônus', () => {
    const burn = (bossDamage: number) => {
      const scene = createScene(true, { attackProgress: 0, invulnerableSeconds: 99 });
      const forest = {
        ...scene.forest,
        phase: 'turn' as const,
        turnId: 'mula' as const,
        secondsLeft: 20,
        mule: {
          phase: 'pass' as const,
          secondsLeft: 0,
          passesLeft: 0,
          isHorizontal: true,
          direction: 1 as const,
          laneCenter: 11.5,
          position: 1,
          hitUids: [],
          hasHitPlayer: true,
        },
      };
      const fighter = { ...createFighter('sem-jeito', 1e9), bossDamage };
      return getLosses({ ...scene, forest }, fighter, false, 3);
    };
    const share = HP * FOREST_TURNS.mule.bossHpFraction;
    expect(burn(BONUS)[0]).toBeCloseTo(share, 3);
    expect(burn(BONUS)).toEqual(burn(1));
  });
});


// =============================================================================
// =============================================================================
// D E   O N D E   V E M

describe('o bônus sai da mesma conta da clareira', () => {
  it('golpe na visagem vezes o bônus é o golpe da clareira no chefe', () => {
    for (const others of [[], ['boitata'], ['caipora', 'boitata']]) {
      const state = createGame(others);
      const modifiers = getModifiers(state, getDayPhase(0));

      for (const fighter of getExpeditionFighters(state, 0)) {
        const owned = state.roster[fighter.encantadoId];
        const definition = getEncantado(fighter.encantadoId);
        const onBoss = getAttackDamage(definition, owned?.level ?? 1, modifiers, true, owned?.bond);
        expect(fighter.damage * (fighter.bossDamage ?? 1)).toBeCloseTo(onBoss, 6);
      }
    }
  });

  it('o dom do Boitatá dá 20%, e o nível de partida não conta com ele', () => {
    const [withGift] = getExpeditionFighters(createGame(['boitata']), 0);
    const [without] = getExpeditionFighters(createGame(['caipora']), 0);
    expect(without?.bossDamage).toBe(1);
    expect(withGift?.bossDamage).toBeCloseTo(1.2, 9);

    // 'Espinho velho' do Juazeiro: +20% por nível, só contra chefes
    const state = createGame(['boitata']);
    const withNode = { ...state, juazeiro: { ...state.juazeiro, 'espinho-velho': 3 } };
    expect(getExpeditionFighters(withNode, 0)[0]?.bossDamage).toBeCloseTo(1.2 * 1.6, 9);
    expect(getStartLevel(withNode, 0)).toBe(getStartLevel(state, 0));
  });
});
