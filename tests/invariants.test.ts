/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/invariants.test.ts
 * O que faz: reúne num lugar só as regras de economia e de Promessas que nunca
 * podem quebrar (seção 3.2 de claude/roteiro-ate-versao-para-terceiros.md).
 * Qualquer fatia futura que mexa na volta da expedição, no saque, nas Promessas
 * ou na Rebrota tem que passar por aqui.
 *
 * A volta é testada nas 16 combinações de 4 desfechos × Promessa 0 e 2 ×
 * Corpo-Seco vencido ou não, sempre com a mesma bolsa e o mesmo sorteio.
 *
 * Regras vigiadas:
 *   1. A bolsa nunca se perde: qualquer desfecho entrega todas as visagens.
 *   2. A entrega é pelo menos o que a clareira renderia no mesmo tempo (garantia).
 *   3. Bônus de conclusão só em "concluida".
 *   4. Bônus da Promessa só com o Corpo-Seco vencido. Sem ele, a Promessa não
 *      muda a bolsa.
 *   5. Rastros entregues nunca passam do que o pacto pede.
 *   6. A Promessa 0 nunca rende Raízes; acima dela, só na primeira vez acima do
 *      recorde do mapa.
 *   7. O recorde nunca desce e atravessa a Rebrota. A Rebrota zera
 *      expeditionRoots, e essas Raízes não liberam a Rebrota sozinhas.
 *   8. A clareira não rende com a expedição em andamento, nem pausada, e a
 *      expedição não rende com o jogo fechado.
 *   9. Store e robô fecham a expedição pelo mesmo caminho
 *      (src/domain/expeditionClose.ts).
 *  10. Regra de volume: mais visagens nunca rendem menos, cada uma a mais rende
 *      menos que a anterior, e o bônus de conclusão fica fora do volume (a
 *      concluída rende o dobro da mesma bolsa sem o bônus).
 *  11. Encostada pelo tamanho do time: sozinho nada muda; com mais gente, a
 *      encostada cresce pelo bônus do mapa, fixo na partida inteira.
 *
 * Mapa:
 *   1. Montagem
 *   2. Volta da expedição (regras 1 a 5)
 *   3. Raízes, recorde e Rebrota (regras 6 e 7)
 *   4. Clareira e expedição na store (regra 8)
 *   5. Caminho único da volta (regra 9)
 *   6. Volume da bolsa e encostada do time (regras 10 e 11)
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BALANCE, MS_PER_SECOND } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { getExpeditionMap } from '../src/domain/catalog';
import {
  addBondsToLoot,
  addKillsToLoot,
  addTrailsToLoot,
  finishExpedition,
  getSceneSetup,
} from '../src/domain/expedition';
import { applySceneStep, closeExpedition, readSceneMeasures } from '../src/domain/expeditionClose';
import { logFinishedExpedition } from '../src/domain/expeditionLog';
import { createPromiseRecords, getPromiseRootsReward } from '../src/domain/expeditionPromises';
import { getVolumeLootFactor, rewardExpeditionBag } from '../src/domain/expeditionLoot';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { getMapContactTeamBonus, getTeamContactFactor } from '../src/domain/expeditionScaling';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import { canRebrota, getRebrotaGain, performRebrota } from '../src/domain/rebrota';
import { createInitialState } from '../src/domain/state';
import type {
  ExpeditionOutcome,
  ExpeditionReport,
  GameState,
  PromiseRecord,
} from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const START = 1_800_000_000_000;
const SECONDS = 60; // tempo de expedição: a garantia da clareira tem o que comparar
const OUTCOMES: ExpeditionOutcome[] = ['concluida', 'caiu', 'voltou', 'interrompida'];
const PROMISES = [0, 2];
const BOSS = [false, true];
const BAG_KILLS = 9; // visagens na bolsa (sem o bônus de conclusão)
const CAIPORA_TRAILS_NEEDED = 3; // Rastros do pacto da Caipora (src/data/encantados.ts)

// Congela o objeto inteiro. Alterar um objeto congelado lança erro nos testes.
function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

// Recordes com o recorde pedido na Beira da Mata
function withBeiraRecord(best: number): Record<string, PromiseRecord> {
  return { ...createPromiseRecords(), [BEIRA]: { best, bestAt: 1, bestEdition: 1 } };
}

// Jogo com o Saci e as mudanças pedidas
function createGame(changes: Partial<GameState> = {}): GameState {
  const started = chooseStarter(createInitialState(0, createSeededRandom(1)), 'saci');

  if (started === null) {
    throw new Error('O Saci deveria ser um encantado inicial.');
  }
  return deepFreeze({ ...started, ...changes });
}

/*
 * Jogo em expedição na Beira, na Promessa pedida, com recorde 1 no mapa (a
 * Promessa 2 está liberada e nunca foi cumprida) e uma bolsa pronta: 9 visagens
 * de nível alto e 5 Rastros da Caipora, que já tem 1 de 3.
 */
function createGameOnExpedition(promise: number, best = 1): GameState {
  const game = createGame({
    promiseRecords: withBeiraRecord(best),
    trails: { caipora: 1 },
    edition: 2,
  });
  return deepFreeze({
    ...game,
    expedition: {
      mapId: BEIRA,
      encantadoId: 'saci',
      team: ['saci'],
      loot: [
        { enemyId: 'visagem-da-neblina', level: 14, count: 6 },
        { enemyId: 'vulto-da-capoeira', level: 15, count: 3 },
      ],
      trails: { caipora: 5 },
      bonds: {},
      preparationId: null,
      activeSeconds: SECONDS,
      promise,
    },
  });
}

interface Finished {
  state: GameState;
  report: ExpeditionReport;
}

// Volta da expedição, sempre com o mesmo sorteio
function finish(
  game: GameState,
  outcome: ExpeditionOutcome,
  bossDefeated: boolean,
  seconds = SECONDS,
): Finished {
  const result = finishExpedition(game, outcome, seconds, {
    startTimestamp: START,
    random: createSeededRandom(9),
    bossDefeated,
  });

  if (result.report === null) {
    throw new Error('A volta deveria ter relatório.');
  }
  return { state: result.state, report: result.report };
}

// As 16 combinações da volta
function everyReturn(): {
  outcome: ExpeditionOutcome;
  promise: number;
  bossDefeated: boolean;
  game: GameState;
  result: Finished;
}[] {
  return OUTCOMES.flatMap((outcome) =>
    PROMISES.flatMap((promise) =>
      BOSS.map((bossDefeated) => {
        const game = createGameOnExpedition(promise);
        const result = finish(game, outcome, bossDefeated);
        return { outcome, promise, bossDefeated, game, result };
      }),
    ),
  );
}


// =============================================================================
// =============================================================================
// V O L T A   D A   E X P E D I Ç Ã O

describe('invariantes da volta da expedição', () => {
  it('1. a bolsa nunca se perde: todo desfecho entrega todas as visagens', () => {
    for (const { outcome, result } of everyReturn()) {
      expect(result.state.expedition, outcome).toBeNull();
      expect(result.report.kills, outcome).toBe(BAG_KILLS);
      expect(result.report.summary.gold, outcome).toBeGreaterThan(0);
      expect(result.report.summary.xp, outcome).toBeGreaterThan(0);
    }
  });

  it('1. sem bônus de conclusão, caiu, voltou e interrompida entregam a mesma bolsa', () => {
    for (const promise of PROMISES) {
      for (const bossDefeated of BOSS) {
        const game = createGameOnExpedition(promise);
        const reference = finish(game, 'voltou', bossDefeated).report.summary;

        for (const outcome of ['caiu', 'interrompida'] as const) {
          const summary = finish(game, outcome, bossDefeated).report.summary;
          expect(summary.gold).toBe(reference.gold);
          expect(summary.xp).toBe(reference.xp);
        }
        const completed = finish(game, 'concluida', bossDefeated).report.summary;
        expect(completed.gold).toBeGreaterThan(reference.gold);
      }
    }
  });

  it('2. em qualquer desfecho, a entrega é pelo menos o que a clareira renderia', () => {
    for (const { outcome, result } of everyReturn()) {
      const { report } = result;
      expect(report.clearingGold, outcome).toBeGreaterThan(0);
      expect(report.summary.gold, outcome).toBeGreaterThanOrEqual(report.clearingGold);
      expect(report.summary.xp, outcome).toBeGreaterThanOrEqual(report.clearingXp);
    }
  });

  it('2. bolsa vazia: a garantia paga tudo o que a clareira renderia', () => {
    const full = createGameOnExpedition(0);
    const game = deepFreeze({
      ...full,
      expedition: full.expedition && { ...full.expedition, loot: [], trails: {} },
    });

    for (const outcome of OUTCOMES) {
      const { report } = finish(game, outcome, false);
      expect(report.kills).toBe(0);
      expect(report.summary.gold).toBeGreaterThanOrEqual(report.clearingGold);
      expect(report.guaranteeGold).toBeGreaterThan(0);
    }
  });

  it('3. bônus de conclusão só em "concluida"', () => {
    for (const { outcome, result } of everyReturn()) {
      const hasBonus = result.report.bonusKills > 0;
      expect(hasBonus, outcome).toBe(outcome === 'concluida');
    }
  });

  it('4. Promessa cumprida só com o Corpo-Seco vencido', () => {
    for (const { outcome, promise, bossDefeated, result } of everyReturn()) {
      expect(result.report.promiseFulfilled, `${outcome} P${promise}`).toBe(bossDefeated);
    }
  });

  it('4. sem o Corpo-Seco a Promessa não muda a bolsa; com ele, só acima da 0 há bônus', () => {
    for (const outcome of OUTCOMES) {
      const plainP0 = finish(createGameOnExpedition(0), outcome, false).report;
      const plainP2 = finish(createGameOnExpedition(2), outcome, false).report;
      const wonP0 = finish(createGameOnExpedition(0), outcome, true).report;
      const wonP2 = finish(createGameOnExpedition(2), outcome, true).report;

      // A bolsa é rica: a garantia não entra na comparação
      expect(plainP0.guaranteeGold, outcome).toBe(0);

      expect(plainP2.summary.gold, outcome).toBe(plainP0.summary.gold);
      expect(plainP2.summary.xp, outcome).toBe(plainP0.summary.xp);
      expect(wonP0.summary.gold, outcome).toBe(plainP0.summary.gold);
      expect(wonP2.summary.gold, outcome).toBeGreaterThan(plainP2.summary.gold);
      expect(wonP2.summary.xp, outcome).toBeGreaterThan(plainP2.summary.xp);
    }
  });

  it('5. Rastros entregues nunca passam do que o pacto pede', () => {
    for (const { outcome, result } of everyReturn()) {
      expect(result.state.trails.caipora, outcome).toBe(CAIPORA_TRAILS_NEEDED);
    }
  });
});


// =============================================================================
// =============================================================================
// R A Í Z E S ,   R E C O R D E   E   R E B R O T A

describe('invariantes das Raízes, do recorde e da Rebrota', () => {
  it('6. a Promessa 0 nunca rende Raízes, em nenhum desfecho', () => {
    for (const { outcome, promise, result } of everyReturn()) {
      if (promise === 0) {
        expect(result.report.rootsEarned, outcome).toBe(0);
        expect(result.state.expeditionRoots, outcome).toBe(0);
      }
    }
  });

  it('6. acima da 0, Raízes só na primeira vez acima do recorde, e só com o Corpo-Seco', () => {
    for (const { outcome, promise, bossDefeated, result } of everyReturn()) {
      if (promise === 2) {
        const expected = bossDefeated ? getPromiseRootsReward(2) : 0;
        expect(result.report.rootsEarned, outcome).toBe(expected);
        expect(result.state.expeditionRoots, outcome).toBe(expected);
      }
    }

    // Repetir a Promessa 2 já cumprida: bônus de saque, nenhuma Raiz
    const repeated = finish(createGameOnExpedition(2, 2), 'concluida', true);
    expect(repeated.report.promiseFulfilled).toBe(true);
    expect(repeated.report.rootsEarned).toBe(0);
  });

  it('7. o recorde do mapa nunca desce', () => {
    for (const { outcome, promise, bossDefeated, result } of everyReturn()) {
      const expected = bossDefeated ? Math.max(1, promise) : 1;
      expect(result.state.promiseRecords[BEIRA]?.best, `${outcome} P${promise}`).toBe(expected);
    }
  });

  it('7. a Rebrota zera expeditionRoots, finca essas Raízes e mantém os recordes', () => {
    const records = withBeiraRecord(4);
    const game = createGame({
      maxStage: 50,
      stage: 50,
      expeditionRoots: 3,
      promiseRecords: records,
    });
    const after = performRebrota(game, createSeededRandom(2));

    expect(after?.expeditionRoots).toBe(0);
    expect(after?.roots).toBe(game.roots + getRebrotaGain(game) + 3);
    expect(after?.promiseRecords).toEqual(records);
  });

  it('7. as Raízes da expedição não liberam a Rebrota sozinhas', () => {
    const game = createGame({ maxStage: 10, stage: 10, expeditionRoots: 50 });

    expect(canRebrota(game)).toBe(false);
    expect(performRebrota(game, createSeededRandom(2))).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// C L A R E I R A   E   E X P E D I Ç Ã O   N A   S T O R E

type StoreModule = typeof import('../src/store/useGameStore');
type Store = StoreModule['useGameStore'];

// localStorage simples em memória
function createMemoryStorage(): Storage {
  const entries = new Map<string, string>();

  return {
    get length() {
      return entries.size;
    },
    clear: () => entries.clear(),
    getItem: (key) => entries.get(key) ?? null,
    key: (index) => [...entries.keys()][index] ?? null,
    removeItem: (key) => void entries.delete(key),
    setItem: (key, value) => void entries.set(key, value),
  };
}

// Store do zero, com o Saci já em expedição na Beira
async function openExpedition(): Promise<Store> {
  vi.resetModules();
  const module: StoreModule = await import('../src/store/useGameStore');
  const store = module.useGameStore;
  store.getState().chooseStarter('saci');
  expect(store.getState().startExpedition(BEIRA)).toBe(true);
  // Invulnerável: parada, a personagem poderia cair antes da hora
  const scene = store.getState().expeditionScene;
  store.setState({ expeditionScene: scene && { ...scene, invulnerableSeconds: 1e9 } });
  return store;
}

// Ticks de 0,1 s, como o laço faz
function runTicks(store: Store, count: number): void {
  for (let tick = 0; tick < count; tick += 1) {
    vi.advanceTimersByTime(BALANCE.tickIntervalMs);
    store.getState().tick(Date.now());
  }
}

// O que a clareira rende: Patacas, estágio e combate de estágios
function clearingSnapshot(store: Store) {
  const { gold, stage, killsInStage, combat, stats } = store.getState();
  return { gold, stage, killsInStage, combat, totalKills: stats.totalKills };
}

describe('invariantes da clareira e da expedição na store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(START);
    vi.stubGlobal('localStorage', createMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('8. com a expedição andando, a clareira não rende nada', async () => {
    const store = await openExpedition();
    const before = clearingSnapshot(store);

    runTicks(store, 200); // 20 segundos de expedição
    expect(store.getState().expedition).not.toBeNull();
    expect(clearingSnapshot(store)).toEqual(before);
  });

  it('8. com a expedição pausada, nem a clareira nem a cena andam', async () => {
    const store = await openExpedition();
    runTicks(store, 10);
    store.getState().pauseExpedition();
    const before = clearingSnapshot(store);
    const elapsed = store.getState().expeditionScene?.elapsedSeconds;

    runTicks(store, 300);
    expect(clearingSnapshot(store)).toEqual(before);
    expect(store.getState().expeditionScene?.elapsedSeconds).toBe(elapsed);
  });

  it('8. numa ausência com a cena na memória, nada rende: a expedição pausa', async () => {
    const store = await openExpedition();
    runTicks(store, 20);
    const before = clearingSnapshot(store);
    const elapsed = store.getState().expeditionScene?.elapsedSeconds;

    vi.advanceTimersByTime(3600 * MS_PER_SECOND);
    store.getState().tick(Date.now());

    expect(store.getState().isExpeditionPaused).toBe(true);
    expect(store.getState().offlineReport).toBeNull();
    expect(store.getState().expeditionScene?.elapsedSeconds).toBe(elapsed);
    expect(clearingSnapshot(store)).toEqual(before);
  });

  it('8. jogo fechado no meio: a volta conta só o tempo andado, não a ausência', async () => {
    const store = await openExpedition();
    runTicks(store, 50); // 5 segundos de expedição
    const walked = store.getState().expedition?.activeSeconds ?? 0;
    // Recarga da página: a cena some, a expedição salva fica
    store.setState({ expeditionScene: null });

    vi.advanceTimersByTime(3600 * MS_PER_SECOND);
    store.getState().tick(Date.now());

    const report = store.getState().expeditionReport;
    expect(walked).toBeGreaterThan(4);
    expect(report?.outcome).toBe('interrompida');
    expect(report?.seconds).toBeCloseTo(walked, 6);
    expect(store.getState().expedition).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// C A M I N H O   Ú N I C O   D A   V O L T A

describe('caminho único da volta (expeditionClose.ts)', () => {
  // Cena de verdade da expedição salva, para fechar por closeExpedition
  function sceneFor(game: GameState) {
    const setup = getSceneSetup(game, START);
    if (setup === null) {
      throw new Error('A expedição deveria ter cena.');
    }
    return createExpeditionScene(setup, createSeededRandom(3));
  }

  it('9. o passo da cena entra na bolsa como as três funções de bolsa juntas', () => {
    const game = createGameOnExpedition(0);
    const step = {
      kills: [{ enemyId: 'vulto-da-capoeira', stage: 15, zoneId: 'mata-atlantica' }],
      trails: ['caipora'],
      bonds: ['saci'],
    };
    const byHand = addBondsToLoot(
      addTrailsToLoot(addKillsToLoot(game, step.kills), step.trails),
      step.bonds,
    );

    expect(applySceneStep(game, step)).toEqual(byHand);
  });

  it('9. fechar pela cena dá a mesma volta e a mesma linha que finishExpedition + Diário', () => {
    const game = createGameOnExpedition(2);
    const base = sceneFor(game);
    const scene = {
      ...base,
      elapsedSeconds: 120,
      bossState: 'defeated' as const,
      blessings: { 'mao-benta': 2 },
      team: base.team.map((member) => ({ ...member, isDown: true })),
    };
    const closed = closeExpedition(game, scene, 'caiu', {
      endedAt: START,
      random: createSeededRandom(9),
      source: 'robo',
      label: 'teste',
      pauses: 2,
      tuned: false,
      gameVersion: 'teste',
    });
    const finished = finishExpedition(game, 'caiu', 120, {
      startTimestamp: START,
      random: createSeededRandom(9),
      fallen: ['saci'],
      blessings: { 'mao-benta': 2 },
      bossDefeated: true,
    });
    const logged = logFinishedExpedition(game, finished, {
      endedAt: START,
      source: 'robo',
      label: 'teste',
      bossReached: true,
      ...readSceneMeasures(scene),
      pauses: 2,
      tuned: false,
      gameVersion: 'teste',
    });

    expect(closed.report).toEqual(finished.report);
    expect(closed.state).toEqual(logged);
    expect(closed.state.expeditionLog.at(-1)).toMatchObject({
      source: 'robo',
      label: 'teste',
      bossReached: true,
      bossDefeated: true,
      promiseFulfilled: true,
      fallen: ['saci'],
    });
  });

  it('9. sem cena (recarga no meio), vale o tempo salvo e o chefe não conta', () => {
    const game = createGameOnExpedition(2);
    const closed = closeExpedition(game, null, 'interrompida', {
      endedAt: START,
      random: createSeededRandom(9),
      source: 'jogo',
      label: null,
      pauses: 1,
      tuned: null,
      gameVersion: 'teste',
    });

    expect(closed.report?.seconds).toBe(SECONDS);
    expect(closed.report?.bossDefeated).toBe(false);
    expect(closed.report?.fallen).toEqual([]);
    expect(closed.state.expeditionLog.at(-1)).toMatchObject({
      outcome: 'interrompida',
      source: 'jogo',
      bossReached: false,
    });
  });

  it('9. sem expedição em andamento, fechar não muda nada', () => {
    const game = createGame();
    const closed = closeExpedition(game, null, 'voltou', {
      endedAt: START,
      random: createSeededRandom(9),
      source: 'jogo',
      label: null,
      pauses: 1,
      tuned: null,
      gameVersion: 'teste',
    });

    expect(closed.state).toBe(game);
    expect(closed.report).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// V O L U M E   D A   B O L S A   E   E N C O S T A D A   D O   T I M E

describe('invariantes do volume da bolsa e da encostada do time', () => {
  // Bolsa de n visagens iguais, sem sorteio de Oferenda nem amuleto
  function goldOf(count: number): number {
    const kill = { enemyId: 'visagem-da-neblina', stage: 12, zoneId: 'mata-atlantica' };
    const bag = { mapId: BEIRA, kills: Array.from({ length: count }, () => kill), trails: {} };
    const options = { startTimestamp: START, random: () => 0.999999 };
    return rewardExpeditionBag(createGame(), bag, options).summary.gold;
  }

  it('10. mais visagens nunca rendem menos, e cada uma a mais rende menos', () => {
    let previousTotal = 0;
    let previousGain = Number.POSITIVE_INFINITY;

    for (let count = 1; count <= 120; count += 1) {
      const total = goldOf(count);
      const gain = total - previousTotal;
      expect(total, `${count} visagens`).toBeGreaterThan(previousTotal);
      expect(gain, `${count} visagens`).toBeLessThanOrEqual(previousGain + 1e-9);
      previousTotal = total;
      previousGain = gain;
    }
    expect(getVolumeLootFactor(0)).toBe(1);
    expect(getVolumeLootFactor(1)).toBe(1);
    expect(getVolumeLootFactor(60)).toBeLessThan(getVolumeLootFactor(20));
  });

  it('10. o bônus de conclusão fica fora do volume: a concluída rende o dobro', () => {
    for (const promise of PROMISES) {
      const game = createGameOnExpedition(promise);
      const returned = finish(game, 'voltou', false).report;
      const completed = finish(game, 'concluida', false).report;

      expect(returned.guaranteeGold).toBe(0);
      expect(completed.summary.gold / returned.summary.gold).toBeCloseTo(2, 6);
      expect(completed.summary.xp / returned.summary.xp).toBeCloseTo(2, 6);
    }
  });

  it('11. sozinho a encostada não muda; com mais gente, cresce pelo bônus do mapa', () => {
    const fighter = (maxHp: number) => ({
      encantadoId: 'saci',
      maxHp,
      damage: 10,
      attackInterval: 1e9,
      critChance: 0,
    });
    const sceneFor = (mapId: string, fighters: ReturnType<typeof fighter>[]) =>
      createExpeditionScene(
        {
          mapId,
          fighters,
          trailTargets: [],
          bondFootprints: false,
          trailChance: 1,
          modifiers: { ...NEUTRAL_RUN_MODIFIERS },
        },
        createSeededRandom(1),
      );

    for (const mapId of [BEIRA, 'brejo-escuro']) {
      const bonus = getMapContactTeamBonus(getExpeditionMap(mapId));
      const solo = sceneFor(mapId, [fighter(100)]);
      const trio = sceneFor(mapId, [fighter(100), fighter(100), fighter(100)]);

      expect(getTeamContactFactor(1, bonus), mapId).toBe(1);
      expect(solo.contactBaseHp, mapId).toBe(100);
      expect(trio.contactBaseHp, mapId).toBeCloseTo(100 * (1 + 2 * bonus), 9);
      expect(trio.enemies[0]?.damage ?? 0, mapId).toBeGreaterThanOrEqual(
        solo.enemies[0]?.damage ?? 0,
      );
    }
    // A Beira, porta de entrada, pesa mais para o trio que o valor geral
    expect(getMapContactTeamBonus(getExpeditionMap(BEIRA))).toBeGreaterThan(
      BALANCE.enemyContactTeamBonus,
    );
  });
});
