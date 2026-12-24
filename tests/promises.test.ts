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
 *   5. Promessa liberada pelo nível e Raízes de Promessa fácil (24/12/2026)
 *   6. Cena
 *   7. Volta com a Promessa
 *   8. Rebrota
 *   9. Salvamento v7
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, ENEMY_BEHAVIORS, EXPEDITION_MAPS, PROMISES } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import {
  finishExpedition,
  getSceneSetup,
  getStartLevel,
  startExpedition,
} from '../src/domain/expedition';
import { closeExpedition } from '../src/domain/expeditionClose';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import {
  exportLogAsCsv,
  exportLogAsJson,
  logFinishedExpedition,
} from '../src/domain/expeditionLog';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import {
  applyPromiseAggravations,
  canChoosePromise,
  createPromiseRecords,
  getBossArrivalSeconds,
  getOpeningPromise,
  getPromiseAggravations,
  getPromiseLevel,
  getPromiseLootMultiplier,
  getPromiseRecord,
  getPromiseRootsGain,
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
import { selectExpeditionList } from '../src/store/expeditionSelectors';
import { sanitizeExpeditionLog } from '../src/store/saveExpedition';
import { migrateSave, sanitizeGameState } from '../src/store/saveManager';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const BREJO = 'brejo-escuro';
const START = 1_800_000_000_000;
const WEAK_LEVEL = 1; // nível de partida de comitiva fraca: não libera nada pelo nível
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

// Jogo com o Saci forte o bastante para o nível de partida pedido
function createGameAtLevel(startLevel: number, changes: Partial<GameState> = {}): GameState {
  let level = 1;
  let game = createGame(changes);

  while (getStartLevel(game, 0) < startLevel) {
    level = Math.ceil(level * 1.05); // menos que um nível de partida por vez
    game = createGame({ ...changes, roster: { saci: { id: 'saci', level, xp: 0, bond: 0 } } });
  }

  expect(getStartLevel(game, 0)).toBe(startLevel);
  return game;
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
      expect(getUnlockedPromise(game, map.id, WEAK_LEVEL)).toBe(0);
    }
    expect(game.expeditionRoots).toBe(0);
    expect(canChoosePromise(game, BEIRA, 0, WEAK_LEVEL)).toBe(true);
    expect(canChoosePromise(game, BEIRA, 1, WEAK_LEVEL)).toBe(false);
    expect(canChoosePromise(game, BEIRA, -1, WEAK_LEVEL)).toBe(false);
    expect(canChoosePromise(game, BEIRA, 0.5, WEAK_LEVEL)).toBe(false);
  });

  it('cada mapa tem a própria escada: liberada = recorde + 1', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 2) });

    expect(getUnlockedPromise(game, BEIRA, WEAK_LEVEL)).toBe(3);
    expect(canChoosePromise(game, BEIRA, 3, WEAK_LEVEL)).toBe(true);
    expect(canChoosePromise(game, BEIRA, 4, WEAK_LEVEL)).toBe(false);
    expect(getUnlockedPromise(game, BREJO, WEAK_LEVEL)).toBe(0);
    // Mapa sem recorde salvo: nenhum
    expect(getPromiseRecord(createGame({ promiseRecords: {} }), BEIRA).best).toBe(-1);
  });

  it('sem o Corpo-Seco vencido, nada muda', () => {
    const game = createGame();
    const result = settlePromise(game, BEIRA, 0, false, 500, WEAK_LEVEL);

    expect(result.state).toBe(game);
    expect(result).toMatchObject({ fulfilled: false, rootsEarned: 0, isNewRecord: false });
  });

  it('a Promessa 0 cumprida só registra o recorde 0 e libera a 1, sem Raízes', () => {
    const game = createGame({ edition: 3 });
    const first = settlePromise(game, BEIRA, 0, true, 500, WEAK_LEVEL);
    const again = settlePromise(first.state, BEIRA, 0, true, 900, WEAK_LEVEL);

    expect(first.state.promiseRecords[BEIRA]).toEqual({ best: 0, bestAt: 500, bestEdition: 3 });
    expect(first.rootsEarned).toBe(0);
    expect(first.state.expeditionRoots).toBe(0);
    expect(getUnlockedPromise(first.state, BEIRA, WEAK_LEVEL)).toBe(1);
    expect(again.state).toBe(first.state);
    expect(again.isNewRecord).toBe(false);
  });

  it('a primeira vitória acima do recorde rende Raízes uma vez só', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 0), edition: 2 });
    const first = settlePromise(game, BEIRA, 1, true, 700, WEAK_LEVEL);
    const again = settlePromise(first.state, BEIRA, 1, true, 800, WEAK_LEVEL);
    const lower = settlePromise(first.state, BEIRA, 0, true, 800, WEAK_LEVEL);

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
    const result = settlePromise(game, BEIRA, 5, true, 1, WEAK_LEVEL);

    expect(result.rootsEarned).toBe(2);
    expect(result.state.expeditionRoots).toBe(4);
  });
});


// =============================================================================
// =============================================================================
// P R O M E S S A   L I B E R A D A   P E L O   N Í V E L

describe('Promessa liberada pelo nível de quem sai', () => {
  it('com nível 32 e sem recorde, a Beira libera até a 9 e o Brejo até a 7', () => {
    const game = createGame();

    expect(getUnlockedPromise(game, BEIRA, 32)).toBe(9);
    expect(getUnlockedPromise(game, BREJO, 32)).toBe(7);
    // Todos os degraus de baixo continuam podendo ser escolhidos
    for (let promise = 0; promise <= 9; promise += 1) {
      expect(canChoosePromise(game, BEIRA, promise, 32), `Promessa ${promise}`).toBe(true);
    }
    expect(canChoosePromise(game, BEIRA, 10, 32)).toBe(false);
  });

  it('a Promessa libera quando o nível dela fica exatamente 2 abaixo', () => {
    const game = createGame();

    // Beira 1 tem nível 14
    expect(getUnlockedPromise(game, BEIRA, 15)).toBe(0);
    expect(getUnlockedPromise(game, BEIRA, 16)).toBe(1);
    expect(getUnlockedPromise(game, BEIRA, 17)).toBe(1);
    expect(getUnlockedPromise(game, BEIRA, 18)).toBe(2);
  });

  it('vale a maior entre a do recorde e a do nível', () => {
    const game = createGame({ promiseRecords: withRecord(BEIRA, 11) });

    expect(getUnlockedPromise(game, BEIRA, 32)).toBe(12);
    expect(getUnlockedPromise(game, BREJO, 32)).toBe(7);
    expect(getUnlockedPromise(game, BEIRA, Number.NaN)).toBe(12);
  });

  it('parte numa Promessa liberada só pelo nível, com a comitiva escolhida', () => {
    const strong = createGameAtLevel(32);

    expect(startExpedition(strong, BEIRA, null, 9)?.expedition?.promise).toBe(9);
    expect(startExpedition(strong, BEIRA, null, 10)).toBeNull();
    expect(startExpedition(strong, BREJO, null, 7)?.expedition?.promise).toBe(7);
    expect(startExpedition(strong, BREJO, null, 8)).toBeNull();

    // Trocar a comitiva por alguém fraco tira a liberação
    const caipora = { id: 'caipora', level: 1, xp: 0, bond: 0 };
    const roster = { ...strong.roster, caipora };
    const weakParty = createGame({ roster, party: ['caipora'] });
    expect(startExpedition(weakParty, BEIRA, null, 9)).toBeNull();
  });

  it('o seletor abre na maior liberada, sem passar de 2 níveis acima de quem sai', () => {
    const fresh = createGame();
    const afterRebrota = createGame({ promiseRecords: withRecord(BEIRA, 9) });

    expect(getOpeningPromise(fresh, BEIRA, 32)).toBe(9);
    // Recorde 9 e liberada 10 (nível 32): cabe no nível 30, não no 29
    expect(getOpeningPromise(afterRebrota, BEIRA, 30)).toBe(10);
    expect(getOpeningPromise(afterRebrota, BEIRA, 29)).toBe(9);
    // Voltou fraca: a maior até 2 acima, ou a 0
    expect(getOpeningPromise(afterRebrota, BEIRA, 14)).toBe(2);
    expect(getOpeningPromise(afterRebrota, BEIRA, 1)).toBe(0);
    expect(getUnlockedPromise(afterRebrota, BEIRA, 1)).toBe(10); // continua liberada
  });

  it('a aba Expedições usa a mesma regra: liberadas, abertura e Raízes de cada uma', () => {
    const view = selectExpeditionList(createGameAtLevel(32) as unknown as GameSnapshot);
    const beira = view.options.find((option) => option.id === BEIRA);
    const brejo = view.options.find((option) => option.id === BREJO);

    expect(beira?.promises.map((item) => item.promise)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(beira?.openingPromise).toBe(9);
    expect(brejo?.promises).toHaveLength(8);
    expect(beira?.promises.map((item) => item.rootsReward)).toEqual([
      0, 0.1, 0.1, 0.1, 0.1, 0.2, 0.2, 0.2, 2, 3,
    ]);
  });
});

describe('Raízes de Promessa fácil', () => {
  it('mais de 4 níveis abaixo rende 10%; exatamente 4 abaixo rende tudo', () => {
    // Beira 1: nível 14
    expect(getPromiseRootsGain(BEIRA, 1, 18)).toBe(1);
    expect(getPromiseRootsGain(BEIRA, 1, 19)).toBe(0.1);
    expect(getPromiseRootsGain(BEIRA, 9, 34)).toBe(3); // nível 30
    expect(getPromiseRootsGain(BEIRA, 9, 35)).toBe(0.3);
    expect(getPromiseRootsGain(BEIRA, 9, 1)).toBe(3); // acima de quem sai: tudo
    expect(getPromiseRootsGain(BEIRA, 0, 99)).toBe(0); // a 0 nunca rende
  });

  it('cumprir salta o recorde e rende só as Raízes daquela Promessa', () => {
    const game = createGame();
    const jumped = settlePromise(game, BEIRA, 9, true, 700, 32);
    const below = settlePromise(jumped.state, BEIRA, 5, true, 800, 32);

    expect(jumped).toMatchObject({ rootsEarned: 3, isNewRecord: true });
    expect(jumped.state.promiseRecords[BEIRA]?.best).toBe(9);
    expect(jumped.state.promiseRecords[BREJO]?.best).toBe(-1);
    expect(below).toMatchObject({ fulfilled: true, rootsEarned: 0 });
    expect(below.state).toBe(jumped.state);
  });

  it('dez partes de 0,1 somam 1 exato, sem erro de conta', () => {
    let state = createGame();
    const sums: number[] = [];

    // A mesma vitória fácil dez vezes, apagando o recorde entre uma e outra
    for (let round = 0; round < 10; round += 1) {
      const before = { ...state, promiseRecords: createPromiseRecords() };
      state = settlePromise(before, BEIRA, 1, true, 1, 40).state;
      sums.push(state.expeditionRoots);
    }
    expect(sums).toEqual([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]);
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

  it('as Raízes usam o nível de partida, e não o de depois do XP da bolsa', () => {
    // Promessa 1 da Beira tem nível 14: com nível de partida 18 rende tudo, com 19, 10%
    const strong = createGameAtLevel(18, { promiseRecords: withRecord(BEIRA, 0) });
    const started = startExpedition(strong, BEIRA, null, 1);
    const setup = started === null ? null : getSceneSetup(started, 0);

    if (started?.expedition == null || setup === null) {
      throw new Error('Deveria partir.');
    }

    const loot = [{ enemyId: 'visagem-da-neblina', level: 200, count: 60 }];
    const game = { ...started, expedition: { ...started.expedition, loot } };
    const scene = { ...createExpeditionScene(setup, createSeededRandom(1)) };
    scene.bossState = 'defeated';
    const details = {
      endedAt: START,
      random: createSeededRandom(4),
      source: 'jogo' as const,
      label: null,
      pauses: 0,
      tuned: false,
      gameVersion: null,
    };
    const closed = closeExpedition(game, scene, 'voltou', details);

    expect(scene.baseLevel).toBe(18);
    expect(getStartLevel(closed.state, START)).toBeGreaterThan(18); // o XP subiu o nível
    expect(closed.report?.rootsEarned).toBe(1);

    // Vale o nível da cena, o da hora de partir, mesmo que o estado diga outro
    const easy = closeExpedition(game, { ...scene, baseLevel: 19 }, 'voltou', details);
    expect(easy.report?.rootsEarned).toBe(0.1);
    expect(easy.state.expeditionRoots).toBe(0.1);
    expect(easy.state.expeditionLog.at(-1)?.rootsEarned).toBe(0.1);
    // O Diário exportado leva a parte, sem virar 0
    const columns = exportLogAsCsv(easy.state.expeditionLog).split('\n');
    const position = columns[0]?.split(',').indexOf('rootsEarned') ?? -1;
    expect(columns.at(-1)?.split(',')[position]).toBe('0.1');
    expect(exportLogAsJson(easy.state.expeditionLog)).toContain('"rootsEarned": 0.1');
    expect(sanitizeExpeditionLog(easy.state.expeditionLog).at(-1)?.rootsEarned).toBe(0.1);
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

  it('com parte de Raiz guardada, a soma da Rebrota é inteira, arredondada para baixo', () => {
    const base = { maxStage: 50, stage: 50 };
    const almost = createGame({ ...base, expeditionRoots: 2.9 });
    const after = performRebrota(almost, createSeededRandom(2));

    expect(getRebrotaTotalGain(almost)).toBe(getRebrotaGain(almost) + 2);
    expect(after?.roots).toBe(almost.roots + getRebrotaGain(almost) + 2);
    expect(after?.expeditionRoots).toBe(0);
    expect(getRebrotaTotalGain(createGame({ ...base, expeditionRoots: 0.1 }))).toBe(
      getRebrotaGain(almost),
    );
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
  });

  it('as Raízes da expedição entram com decimais, e o inteiro antigo continua igual', () => {
    const read = (expeditionRoots: unknown) =>
      sanitizeGameState({ ...createGame(), expeditionRoots }, START, Math.random).expeditionRoots;

    // Mudou em 24/12/2026: antes, 2,9 virava 2
    expect([2.9, 0.1, 1.25, 3, 0].map(read)).toEqual([2.9, 0.1, 1.25, 3, 0]);
    expect(read(0.1 + 0.2)).toBe(0.3); // conta de fora com sobra
    expect([-4, Number.NaN, Infinity, 'muitas', null].map(read)).toEqual([0, 0, 0, 0, 0]);
    expect(createGame().version).toBe(7); // o formato não mudou
  });

  it('recarregar no meio mantém a Promessa liberada pelo nível, e corta a que não está', () => {
    const started = startExpedition(createGameAtLevel(32), BEIRA, null, 9);
    const read = (promise: number) =>
      sanitizeGameState(
        { ...started, expedition: { ...started?.expedition, promise } },
        START,
        createSeededRandom(1),
      ).expedition?.promise;

    expect(read(9)).toBe(9); // antes virava 0: o recorde do mapa é -1
    expect(read(4)).toBe(4);
    expect(read(50)).toBe(9); // acima da liberada: a liberada
    expect(read(-3)).toBe(0);
  });

  it('salvamento sem recordes recebe -1 em todos os mapas', () => {
    const { promiseRecords: _records, ...raw } = createGame();
    const state = sanitizeGameState(raw, START, createSeededRandom(1));

    expect(state.promiseRecords).toEqual(createPromiseRecords());
  });
});
