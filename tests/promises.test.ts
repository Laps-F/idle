/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/promises.test.ts
 * O que faz: testa as Promessas da expedição (desenho de 04/12/2026,
 * claude/design-promessas.md): os dados de src/data/promises.ts, as regras de
 * src/domain/expeditionPromises.ts, a ligação com a cena, com a bolsa e com a
 * Rebrota, e o salvamento v7 (migração v6 -> v7 e conferência).
 *
 * Mapa:
 *   1. Montagem
 *   2. Dados
 *   3. Escala, agravos e Corpo-Seco
 *   4. Recompensas, recorde e Promessa liberada
 *   5. Cena
 *   6. Volta com a Promessa
 *   7. Rebrota
 *   8. Salvamento v7
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, ENEMY_BEHAVIORS, EXPEDITION_MAPS, PROMISES } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { finishExpedition, getSceneSetup, startExpedition } from '../src/domain/expedition';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import { logFinishedExpedition } from '../src/domain/expeditionLog';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import {
  applyPromiseAggravations,
  canChoosePromise,
  createPromiseRecords,
  getBossArrivalSeconds,
  getPromiseAggravations,
  getPromiseLevel,
  getPromiseLootMultiplier,
  getPromiseRecord,
  getPromiseRootsReward,
  getUnlockedPromise,
  settlePromise,
} from '../src/domain/expeditionPromises';
import { getMapStartLevel, getTeamBaseLevel } from '../src/domain/expeditionScaling';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import {
  canRebrota,
  getRebrotaGain,
  getRebrotaTotalGain,
  performRebrota,
} from '../src/domain/rebrota';
import { createInitialState } from '../src/domain/state';
import type {
  ExpeditionFighter,
  GameState,
  PromiseRecord,
  RunModifiers,
  SceneSetup,
} from '../src/domain/types';
import { migrateSave, sanitizeGameState } from '../src/store/saveManager';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const BREJO = 'brejo-escuro';
const START = 1_800_000_000_000;
const STOPPED = { moveX: 0, moveY: 0, useSpecial: false };

// Congela o objeto inteiro. Alterar um objeto congelado lança erro nos testes.
function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

// Jogo com o Saci na comitiva e as mudanças pedidas
function createGame(changes: Partial<GameState> = {}): GameState {
  const started = chooseStarter(createInitialState(0, createSeededRandom(1)), 'saci');

  if (started === null) {
    throw new Error('O Saci deveria ser um encantado inicial.');
  }

  return deepFreeze({ ...started, ...changes });
}

// Recordes com o recorde pedido num mapa
function withRecord(mapId: string, best: number): Record<string, PromiseRecord> {
  return { ...createPromiseRecords(), [mapId]: { best, bestAt: 1, bestEdition: 1 } };
}

// Jogo em expedição na Promessa pedida, com uma bolsa pronta (6 visagens)
function createGameOnPromise(promise: number, best: number): GameState {
  const game = createGame({ promiseRecords: withRecord(BEIRA, best), edition: 2 });
  return deepFreeze({
    ...game,
    expedition: {
      mapId: BEIRA,
      encantadoId: 'saci',
      team: ['saci'],
      loot: [
        { enemyId: 'visagem-da-neblina', level: 14, count: 4 },
        { enemyId: 'vulto-da-capoeira', level: 15, count: 2 },
      ],
      trails: {},
      bonds: {},
      preparationId: null,
      activeSeconds: 0,
      promise,
    },
  });
}

// Quem sai, fraco (nível de partida 1)
const WEAK_FIGHTER: ExpeditionFighter = {
  encantadoId: 'saci',
  damage: 1,
  attackInterval: 1,
  critChance: 0,
  maxHp: 100,
};

// O que a cena precisa, na Beira e sem pegadas, com o nível fixo e a hora do chefe pedidos
function setupFor(changes: Partial<SceneSetup> = {}): SceneSetup {
  return {
    mapId: BEIRA,
    fighters: [WEAK_FIGHTER],
    trailTargets: [],
    bondFootprints: false,
    trailChance: 1,
    modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    ...changes,
  };
}


// =============================================================================
// =============================================================================
// D A D O S

describe('dados das Promessas', () => {
  it('todo mapa de expedição tem âncora, e toda âncora é de um mapa', () => {
    const mapIds = EXPEDITION_MAPS.map((map) => map.id).sort();
    expect(Object.keys(PROMISES.mapAnchors).sort()).toEqual(mapIds);
    expect(PROMISES.mapAnchors[BEIRA]).toBe(12);
    expect(PROMISES.mapAnchors[BREJO]).toBe(15);
    expect(PROMISES.levelStep).toBe(2);
  });

  it('cada agravo endurece um campo que existe em RunModifiers', () => {
    const fields = Object.keys(NEUTRAL_RUN_MODIFIERS);

    expect(PROMISES.aggravations.map((aggravation) => aggravation.id)).toEqual([
      'cerco',
      'jeito-apressado',
      'corpo-aberto',
      'ondas-ligeiras',
    ]);
    for (const aggravation of PROMISES.aggravations) {
      const entries = Object.entries(aggravation.modifiers);
      expect(entries.length).toBeGreaterThan(0);
      for (const [field, value] of entries) {
        expect(fields).toContain(field);
        expect(value).toBeGreaterThan(1);
      }
    }
  });

  it('o Corpo-Seco nunca chega mais tarde numa Promessa mais alta', () => {
    const table = PROMISES.bossEarlierSeconds;
    expect(table.length).toBeGreaterThan(0);
    table.forEach((seconds, index) => {
      expect(seconds).toBeGreaterThanOrEqual(index === 0 ? 0 : (table[index - 1] ?? 0));
    });
    expect(Math.max(...table)).toBeLessThan(BALANCE.expeditionBossSeconds);
    expect(PROMISES.rootsEvery).toBeGreaterThanOrEqual(1);
  });
});


// =============================================================================
// =============================================================================
// E S C A L A ,   A G R A V O S   E   C O R P O - S E C O

describe('escala das Promessas', () => {
  it('a Promessa 0 acompanha o poder; da 1 em diante, o nível é fixo', () => {
    expect(getPromiseLevel(BEIRA, 0)).toBeNull();
    expect(getPromiseLevel(BEIRA, 1)).toBe(14);
    expect(getPromiseLevel(BEIRA, 3)).toBe(18);
    expect(getPromiseLevel(BREJO, 1)).toBe(17);
    expect(getPromiseLevel(BREJO, 5)).toBe(25);
    expect(() => getPromiseLevel('nada', 1)).toThrow();
  });

  it('os agravos se acumulam na ordem e o ciclo recomeça depois do último', () => {
    const ids = (promise: number): string[] =>
      getPromiseAggravations(promise).map((aggravation) => aggravation.id);

    expect(ids(0)).toEqual([]);
    expect(ids(1)).toEqual([]);
    expect(ids(2)).toEqual(['cerco']);
    expect(ids(3)).toEqual(['cerco', 'jeito-apressado']);
    expect(ids(5)).toEqual(['cerco', 'jeito-apressado', 'corpo-aberto', 'ondas-ligeiras']);
    expect(ids(6)).toEqual([
      'cerco',
      'jeito-apressado',
      'corpo-aberto',
      'ondas-ligeiras',
      'cerco',
    ]);
  });

  it('os agravos entram nos modificadores da partida, por cima do preparo', () => {
    const preparation: RunModifiers = deepFreeze({ ...NEUTRAL_RUN_MODIFIERS, damageTaken: 0.5 });
    const five = applyPromiseAggravations(preparation, 5);
    const six = applyPromiseAggravations(NEUTRAL_RUN_MODIFIERS, 6);

    expect(applyPromiseAggravations(preparation, 1)).toEqual(preparation);
    expect(five.maxEnemies).toBeCloseTo(1.2, 9);
    expect(five.enemyBehaviorRate).toBeCloseTo(1.25, 9);
    expect(five.damageTaken).toBeCloseTo(0.5 * 1.2, 9);
    expect(five.spawnRate).toBeCloseTo(1.25, 9);
    expect(five.attackDamage).toBe(1);
    expect(six.maxEnemies).toBeCloseTo(1.2 * 1.2, 9);
  });

  it('o Corpo-Seco chega de 4:00 até 2:40, conforme a Promessa', () => {
    const arrivals = [0, 1, 2, 3, 4, 5, 6, 12].map(getBossArrivalSeconds);
    const normal = BALANCE.expeditionBossSeconds;

    expect(normal).toBe(240);
    expect(arrivals).toEqual([240, 240, 230, 220, 190, 160, 160, 160]);
  });
});


// =============================================================================
// =============================================================================
// R E C O M P E N S A S ,   R E C O R D E   E   P R O M E S S A   L I B E R A D A

describe('recompensas e recorde', () => {
  it('o bônus de saque sobe 15% por Promessa', () => {
    expect(getPromiseLootMultiplier(0)).toBe(1);
    expect(getPromiseLootMultiplier(1)).toBeCloseTo(1.15, 9);
    expect(getPromiseLootMultiplier(5)).toBeCloseTo(1.75, 9);
  });

  it('as Raízes seguem 1 + piso((N − 1) ÷ 4), e a Promessa 0 não rende', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 8, 9, 13].map(getPromiseRootsReward)).toEqual([
      0, 1, 1, 1, 1, 2, 2, 2, 3, 4,
    ]);
  });

  it('jogo novo: todo mapa sem recorde e só a Promessa 0 liberada', () => {
    const game = createGame();

    for (const map of EXPEDITION_MAPS) {
      expect(game.promiseRecords[map.id]).toEqual({ best: -1, bestAt: null, bestEdition: null });
      expect(getUnlockedPromise(game, map.id)).toBe(0);
    }
    expect(game.expeditionRoots).toBe(0);
    expect(canChoosePromise(game, BEIRA, 0)).toBe(true);
    expect(canChoosePromise(game, BEIRA, 1)).toBe(false);
    expect(canChoosePromise(game, BEIRA, -1)).toBe(false);
    expect(canChoosePromise(game, BEIRA, 0.5)).toBe(false);
  });

  it('cada mapa tem a própria escada: liberada = recorde + 1', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 2) });

    expect(getUnlockedPromise(game, BEIRA)).toBe(3);
    expect(canChoosePromise(game, BEIRA, 3)).toBe(true);
    expect(canChoosePromise(game, BEIRA, 4)).toBe(false);
    expect(getUnlockedPromise(game, BREJO)).toBe(0);
    // Mapa sem recorde salvo: nenhum
    expect(getPromiseRecord(createGame({ promiseRecords: {} }), BEIRA).best).toBe(-1);
  });

  it('sem o Corpo-Seco vencido, nada muda', () => {
    const game = createGame();
    const result = settlePromise(game, BEIRA, 0, false, 500);

    expect(result.state).toBe(game);
    expect(result).toMatchObject({ fulfilled: false, rootsEarned: 0, isNewRecord: false });
  });

  it('a Promessa 0 cumprida só registra o recorde 0 e libera a 1, sem Raízes', () => {
    const game = createGame({ edition: 3 });
    const first = settlePromise(game, BEIRA, 0, true, 500);
    const again = settlePromise(first.state, BEIRA, 0, true, 900);

    expect(first.state.promiseRecords[BEIRA]).toEqual({ best: 0, bestAt: 500, bestEdition: 3 });
    expect(first.rootsEarned).toBe(0);
    expect(first.state.expeditionRoots).toBe(0);
    expect(getUnlockedPromise(first.state, BEIRA)).toBe(1);
    expect(again.state).toBe(first.state);
    expect(again.isNewRecord).toBe(false);
  });

  it('a primeira vitória acima do recorde rende Raízes uma vez só', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 0), edition: 2 });
    const first = settlePromise(game, BEIRA, 1, true, 700);
    const again = settlePromise(first.state, BEIRA, 1, true, 800);
    const lower = settlePromise(first.state, BEIRA, 0, true, 800);

    expect(first).toMatchObject({ fulfilled: true, rootsEarned: 1, isNewRecord: true });
    expect(first.state.expeditionRoots).toBe(1);
    expect(first.state.promiseRecords[BEIRA]).toEqual({ best: 1, bestAt: 700, bestEdition: 2 });
    expect(first.state.promiseRecords[BREJO]).toEqual(game.promiseRecords[BREJO]);
    expect(again).toMatchObject({ fulfilled: true, rootsEarned: 0, isNewRecord: false });
    expect(again.state).toBe(first.state);
    expect(lower.state).toBe(first.state);
  });

  it('as Raízes se somam às que já estavam guardadas', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 4), expeditionRoots: 2 });
    const result = settlePromise(game, BEIRA, 5, true, 1);

    expect(result.rootsEarned).toBe(2);
    expect(result.state.expeditionRoots).toBe(4);
  });
});


// =============================================================================
// =============================================================================
// C E N A

describe('Promessas na cena', () => {
  it('só parte numa Promessa liberada no mapa, e ela fica na expedição', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 0) });

    expect(startExpedition(game, BEIRA, null, 2)).toBeNull();
    expect(startExpedition(game, BREJO, null, 1)).toBeNull();
    expect(startExpedition(game, BEIRA, null, 1)?.expedition?.promise).toBe(1);
    expect(startExpedition(game, BEIRA)?.expedition?.promise).toBe(0);
  });

  it('a Promessa 0 monta a cena como antes; a 3 traz nível fixo, agravos e chefe mais cedo', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 2) });
    const zero = getSceneSetup(startExpedition(game, BEIRA, null, 0) ?? game, 0);
    const three = getSceneSetup(startExpedition(game, BEIRA, null, 3) ?? game, 0);

    expect(zero).toMatchObject({ startLevel: null, bossArrivalSeconds: 240 });
    // Só o traço da Beira (pegadas 1,5 vez mais rápido), nenhum agravo
    expect(zero?.modifiers).toEqual({ ...NEUTRAL_RUN_MODIFIERS, footprintRate: 1.5 });
    expect(three).toMatchObject({ startLevel: 18, bossArrivalSeconds: 220 });
    expect(three?.modifiers.maxEnemies).toBeCloseTo(1.2, 9);
    expect(three?.modifiers.enemyBehaviorRate).toBeCloseTo(1.25, 9);
    expect(three?.modifiers.damageTaken).toBe(1);
  });

  it('com nível fixo, as visagens nascem nele e batem mais em quem está abaixo', () => {
    const map = EXPEDITION_MAPS[0];
    const zero = createExpeditionScene(setupFor(), createSeededRandom(3));
    const fixed = createExpeditionScene(
      setupFor({ startLevel: 18, bossArrivalSeconds: 220 }),
      createSeededRandom(3),
    );

    if (map === undefined) {
      throw new Error('Deveria haver um mapa.');
    }

    expect(zero.fixedStartLevel).toBeNull();
    expect(zero.bossArrivalSeconds).toBe(BALANCE.expeditionBossSeconds);
    expect(fixed.fixedStartLevel).toBe(18);
    expect(fixed.bossArrivalSeconds).toBe(220);
    // O nível de partida (para a encostada) continua sendo o de quem saiu
    expect(fixed.baseLevel).toBe(getTeamBaseLevel([WEAK_FIGHTER]));
    for (const enemy of zero.enemies) {
      expect(enemy.level).toBe(getMapStartLevel(zero.baseLevel, map));
    }
    for (const enemy of fixed.enemies) {
      expect(enemy.level).toBe(18);
    }
    const zeroDamage = Math.max(...zero.enemies.map((enemy) => enemy.damage));
    const fixedDamage = Math.min(...fixed.enemies.map((enemy) => enemy.damage));
    expect(fixedDamage).toBeGreaterThan(zeroDamage);
  });

  it('o Corpo-Seco chega na hora da Promessa', () => {
    const scene = createExpeditionScene(
      setupFor({ startLevel: 14, bossArrivalSeconds: 200 }),
      createSeededRandom(4),
    );
    const before = advanceScene(
      { ...scene, elapsedSeconds: 199.9, spawnTimer: 999 },
      [],
      STOPPED,
      0.05,
      createSeededRandom(4),
    );
    const after = advanceScene(before.scene, [], STOPPED, 0.1, createSeededRandom(4));

    expect(before.scene.bossState).toBe('waiting');
    expect(after.scene.bossState).toBe('present');
    expect(after.scene.enemies.some((enemy) => enemy.isBoss && enemy.level === 14 + 6)).toBe(true);
  });

  it('o Jeito apressado encurta a recarga dos jeitos', () => {
    const scene = createExpeditionScene(setupFor(), createSeededRandom(5));
    const hurried = {
      ...scene,
      modifiers: { ...scene.modifiers, enemyBehaviorRate: 1.25 },
    };
    const half = (): number => 0.5;
    const spot = { x: scene.playerX, y: scene.playerY };
    const normal = createSceneEnemy(structuredClone(scene), 'vulto-da-capoeira', spot, half);
    const fast = createSceneEnemy(structuredClone(hurried), 'vulto-da-capoeira', spot, half);
    const cooldown = ENEMY_BEHAVIORS['vulto-da-capoeira']?.cooldownSeconds ?? 0;

    expect(normal.behaviorCooldown).toBeCloseTo(0.5 * cooldown, 9);
    expect(fast.behaviorCooldown).toBeCloseTo((0.5 * cooldown) / 1.25, 9);
  });
});


// =============================================================================
// =============================================================================
// V O L T A   C O M   A   P R O M E S S A

describe('volta com a Promessa', () => {
  // Volta sem tempo (sem garantia da clareira), com o mesmo sorteio
  function finish(game: GameState, bossDefeated: boolean): ReturnType<typeof finishExpedition> {
    const options = { startTimestamp: START, random: createSeededRandom(9) };
    return finishExpedition(game, 'voltou', 0, { ...options, bossDefeated });
  }

  it('cumprida: a bolsa inteira ganha o bônus, o recorde sobe e as Raízes ficam guardadas', () => {
    const game = createGameOnPromise(1, 0);
    const fulfilled = finish(game, true);
    const missed = finish(game, false);
    const gold = fulfilled.report?.summary.gold ?? 0;
    const xp = fulfilled.report?.summary.xp ?? 0;

    expect(fulfilled.report).toMatchObject({ promise: 1, promiseFulfilled: true, rootsEarned: 1 });
    expect(gold / (missed.report?.summary.gold ?? 1)).toBeCloseTo(1.15, 6);
    expect(xp / (missed.report?.summary.xp ?? 1)).toBeCloseTo(1.15, 6);
    expect(fulfilled.state.expeditionRoots).toBe(1);
    expect(fulfilled.state.promiseRecords[BEIRA]).toEqual({
      best: 1,
      bestAt: START,
      bestEdition: 2,
    });
    expect(fulfilled.state.expedition).toBeNull();
  });

  it('sem o Corpo-Seco, a bolsa vem inteira, sem bônus, sem recorde e sem Raízes', () => {
    const game = createGameOnPromise(1, 0);
    const missed = finish(game, false);

    expect(missed.report).toMatchObject({
      promise: 1,
      promiseFulfilled: false,
      rootsEarned: 0,
      kills: 6,
    });
    expect(missed.state.gold).toBeGreaterThan(game.gold);
    expect(missed.state.expeditionRoots).toBe(0);
    expect(missed.state.promiseRecords).toEqual(game.promiseRecords);
  });

  it('repetir uma Promessa já cumprida dá o bônus, mas não Raízes', () => {
    const game = createGameOnPromise(1, 3);
    const result = finish(game, true);

    expect(result.report).toMatchObject({ promiseFulfilled: true, rootsEarned: 0 });
    expect(result.state.promiseRecords).toEqual(game.promiseRecords);
  });

  it('a linha do diário guarda a Promessa, se foi cumprida e as Raízes', () => {
    const game = createGameOnPromise(1, 0);
    const finished = finish(game, true);
    const logged = logFinishedExpedition(game, finished, {
      endedAt: START,
      source: 'jogo',
      label: null,
      bossReached: true,
    });

    expect(logged.expeditionLog.at(-1)).toMatchObject({
      promise: 1,
      promiseFulfilled: true,
      rootsEarned: 1,
      bossDefeated: true,
    });
  });
});


// =============================================================================
// =============================================================================
// R E B R O T A

describe('Raízes da expedição na Rebrota', () => {
  it('a Rebrota finca as Raízes do estágio e as da expedição, e zera as da expedição', () => {
    const records = withRecord(BEIRA, 4);
    const game = createGame({ maxStage: 50, stage: 50, expeditionRoots: 3, promiseRecords: records });
    const after = performRebrota(game, createSeededRandom(2));

    expect(getRebrotaTotalGain(game)).toBe(getRebrotaGain(game) + 3);
    expect(after?.roots).toBe(game.roots + getRebrotaGain(game) + 3);
    expect(after?.expeditionRoots).toBe(0);
    expect(after?.promiseRecords).toEqual(records);
  });

  it('as Raízes da expedição não liberam a Rebrota sozinhas', () => {
    const game = createGame({ maxStage: 10, stage: 10, expeditionRoots: 20 });

    expect(canRebrota(game)).toBe(false);
    expect(performRebrota(game, createSeededRandom(2))).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// S A L V A M E N T O   V 7

describe('salvamento v7', () => {
  // Uma linha de diário como a v6 gravava (sem os campos de Promessa)
  function versionSixEntry(id: number, mapId: string, changes: Record<string, unknown> = {}) {
    return {
      id,
      endedAt: START + id,
      source: 'jogo',
      label: null,
      edition: 1,
      mapId,
      team: ['saci'],
      preparationId: null,
      seconds: 300,
      outcome: 'concluida',
      kills: 40,
      bonusKills: 40,
      killsByEnemy: {},
      blessings: {},
      bossReached: true,
      bossDefeated: false,
      fallen: [],
      gold: 100,
      xp: 10,
      trails: {},
      bonds: {},
      items: {},
      amuletsFound: 0,
      clearingGold: 50,
      clearingXp: 5,
      guaranteeGold: 0,
      guaranteeXp: 0,
      ...changes,
    };
  }

  // Estado como a v6 gravava: sem recordes, sem Raízes da expedição e expedição sem Promessa
  function versionSixState(): Record<string, unknown> {
    const game: Record<string, unknown> = structuredClone({ ...createGame(), roots: 5 });
    delete game.promiseRecords;
    delete game.expeditionRoots;

    return {
      ...game,
      version: 6,
      gold: 4321,
      expedition: {
        mapId: BREJO,
        encantadoId: 'saci',
        team: ['saci'],
        loot: [{ enemyId: 'visagem-da-neblina', level: 3, count: 2 }],
        trails: {},
        bonds: {},
        preparationId: null,
        activeSeconds: 42,
      },
      expeditionLog: [
        versionSixEntry(1, BREJO), // chefe não caiu
        versionSixEntry(2, BREJO, { source: 'robo', bossDefeated: true }), // do robô: não conta
        versionSixEntry(3, BEIRA, { bossDefeated: true, edition: 2 }),
        versionSixEntry(4, BEIRA, { bossDefeated: true, edition: 3 }),
      ],
    };
  }

  it('migra da v6 sem perder nada: recorde 0 só onde a pessoa venceu o Corpo-Seco', () => {
    const migrated = migrateSave(versionSixState(), 6);
    const state = sanitizeGameState(migrated, START + 10, createSeededRandom(1));

    expect(state.version).toBe(7);
    expect(state.gold).toBe(4321);
    expect(state.roots).toBe(5); // nenhuma Raiz retroativa
    expect(state.expeditionRoots).toBe(0);
    expect(state.promiseRecords[BEIRA]).toEqual({ best: 0, bestAt: START + 3, bestEdition: 2 });
    expect(state.promiseRecords[BREJO]).toEqual({ best: -1, bestAt: null, bestEdition: null });
    expect(state.expedition).toMatchObject({ mapId: BREJO, activeSeconds: 42, promise: 0 });
    expect(state.expedition?.loot).toEqual([
      { enemyId: 'visagem-da-neblina', level: 3, count: 2 },
    ]);
    expect(state.expeditionLog).toHaveLength(4);
    expect(state.expeditionLog.map((entry) => entry.promise)).toEqual([0, 0, 0, 0]);
    expect(state.expeditionLog.map((entry) => entry.promiseFulfilled)).toEqual([
      false,
      true,
      true,
      true,
    ]);
    expect(state.expeditionLog.every((entry) => entry.rootsEarned === 0)).toBe(true);
  });

  it('migra da v5 passando pela v6, com o diário vazio e nenhum recorde', () => {
    const { expeditionLog: _log, ...versionFive } = versionSixState();
    const state = sanitizeGameState(migrateSave(versionFive, 5), START, createSeededRandom(1));

    expect(state.expeditionLog).toEqual([]);
    for (const map of EXPEDITION_MAPS) {
      expect(state.promiseRecords[map.id]?.best).toBe(-1);
    }
  });

  it('a conferência conserta recordes, Raízes e a Promessa da expedição', () => {
    const raw = {
      ...createGame(),
      expeditionRoots: -4,
      promiseRecords: {
        [BEIRA]: { best: 2.7, bestAt: 'ontem', bestEdition: 0 },
        [BREJO]: { best: -9, bestAt: 123, bestEdition: 4 },
        'mapa-que-sumiu': { best: 7, bestAt: 1, bestEdition: 1 },
      },
      expedition: {
        mapId: BEIRA,
        encantadoId: 'saci',
        team: ['saci'],
        loot: [],
        trails: {},
        bonds: {},
        preparationId: null,
        activeSeconds: 0,
        promise: 9,
      },
    };
    const state = sanitizeGameState(raw, START, createSeededRandom(1));

    expect(Object.keys(state.promiseRecords).sort()).toEqual([BEIRA, BREJO]);
    expect(state.promiseRecords[BEIRA]).toEqual({ best: 2, bestAt: null, bestEdition: 1 });
    expect(state.promiseRecords[BREJO]).toEqual({ best: -1, bestAt: null, bestEdition: null });
    expect(state.expeditionRoots).toBe(0);
    expect(state.expedition?.promise).toBe(3); // acima da liberada: a liberada
    expect(sanitizeGameState({ ...raw, expeditionRoots: 2.9 }, START, Math.random).expeditionRoots)
      .toBe(2);
  });

  it('salvamento sem recordes recebe -1 em todos os mapas', () => {
    const { promiseRecords: _records, ...raw } = createGame();
    const state = sanitizeGameState(raw, START, createSeededRandom(1));

    expect(state.promiseRecords).toEqual(createPromiseRecords());
  });
});
