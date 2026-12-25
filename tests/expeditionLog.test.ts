/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/expeditionLog.test.ts
 * O que faz: testa o Diário de Expedições: a linha montada na volta, o limite
 * de linhas, a exportação em CSV e JSON, a conferência do salvamento e a
 * gravação pela store quando a expedição termina. Promessas: a Promessa, se foi
 * cumprida, as Raízes, o recorde do mapa e as Patacas do chefe em cada linha, e
 * a leitura do arquivo antigo (versão 1), sem esses dois últimos campos.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BALANCE } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { finishExpedition, startExpedition } from '../src/domain/expedition';
import {
  appendLogEntry,
  exportLogAsCsv,
  exportLogAsJson,
  getNextLogId,
  logFinishedExpedition,
} from '../src/domain/expeditionLog';
import { createInitialState } from '../src/domain/state';
import type { ExpeditionLogEntry, GameState } from '../src/domain/types';
import { sanitizeExpeditionLog } from '../src/store/saveExpedition';
import { sanitizeGameState } from '../src/store/saveManager';
import { createSeededRandom } from '../src/utils/random';

const START = 1_800_000_000_000;

// Jogo com o Saci, em expedição na Beira da Mata, com 5 visagens na bolsa
function stateOnExpedition(): GameState {
  const random = createSeededRandom(3);
  const chosen = chooseStarter(createInitialState(START, random), 'saci');
  const started = chosen === null ? null : startExpedition(chosen, 'beira-da-mata');

  if (started === null || started.expedition === null) {
    throw new Error('Deveria partir.');
  }

  return {
    ...started,
    expedition: {
      ...started.expedition,
      loot: [
        { enemyId: 'visagem-da-neblina', level: 1, count: 3 },
        { enemyId: 'vulto-da-capoeira', level: 2, count: 2 },
      ],
    },
  };
}

// Termina a expedição e grava no diário
function finishAndLog(before: GameState, endedAt = START + 60_000): GameState {
  const options = { startTimestamp: endedAt, random: createSeededRandom(9) };
  const finished = finishExpedition(before, 'caiu', 60, {
    ...options,
    fallen: ['saci'],
    blessings: { 'mao-benta': 1 },
  });
  return logFinishedExpedition(before, finished, {
    endedAt,
    source: 'jogo',
    label: null,
    bossReached: false,
  });
}

// Os campos da versão 3 do Diário, todos "não se sabe" (linha antiga)
const V3_UNKNOWN = {
  startLevel: null,
  enemyLevel: null,
  hitsTaken: null,
  swaps: null,
  specials: null,
  pauses: null,
  playSeconds: null,
  tuned: null,
  gameVersion: null,
} as const satisfies Partial<ExpeditionLogEntry>;

// Uma linha qualquer, para os testes de limite e exportação
function sampleEntry(id: number, overrides: Partial<ExpeditionLogEntry> = {}): ExpeditionLogEntry {
  return {
    id,
    endedAt: START,
    source: 'robo',
    label: 'cauteloso',
    edition: 1,
    mapId: 'beira-da-mata',
    team: ['saci', 'iara'],
    preparationId: null,
    seconds: 300,
    outcome: 'concluida',
    kills: 40,
    bonusKills: 40,
    killsByEnemy: { 'visagem-da-neblina': 40 },
    blessings: { 'mao-benta': 2 },
    bossReached: true,
    bossDefeated: false,
    promise: 0,
    promiseFulfilled: false,
    rootsEarned: 0,
    promiseRecord: -1,
    bossGold: 0,
    fallen: [],
    gold: 1000,
    xp: 200,
    trails: { caipora: 1 },
    bonds: {},
    items: {},
    amuletsFound: 0,
    clearingGold: 800,
    clearingXp: 150,
    guaranteeGold: 0,
    guaranteeXp: 0,
    startLevel: 12,
    enemyLevel: 12,
    hitsTaken: 5,
    swaps: 2,
    specials: 3,
    pauses: 0,
    playSeconds: 1200,
    tuned: false,
    gameVersion: '0.0.0+teste',
    ...overrides,
  };
}

describe('linha do diário', () => {
  it('grava mapa, quem saiu, desfecho, visagens por tipo, bolsa, clareira e garantia', () => {
    const before = stateOnExpedition();
    const after = finishAndLog(before);
    const [entry] = after.expeditionLog;

    expect(after.expedition).toBeNull();
    expect(after.expeditionLog).toHaveLength(1);
    expect(entry).toMatchObject({
      id: 1,
      endedAt: START + 60_000,
      source: 'jogo',
      label: null,
      mapId: 'beira-da-mata',
      team: ['saci'],
      outcome: 'caiu',
      seconds: 60,
      kills: 5,
      bonusKills: 0,
      killsByEnemy: { 'visagem-da-neblina': 3, 'vulto-da-capoeira': 2 },
      blessings: { 'mao-benta': 1 },
      fallen: ['saci'],
      bossReached: false,
      bossDefeated: false,
    });
    expect(entry?.gold).toBeGreaterThan(0);
    expect(entry?.clearingGold).toBeGreaterThan(0);
    expect(entry?.guaranteeGold).toBeGreaterThanOrEqual(0);
  });

  it('numera as linhas sem repetir e guarda só as últimas', () => {
    const first = finishAndLog(stateOnExpedition());
    const again = startExpedition(first, 'beira-da-mata');
    const second = again === null ? first : finishAndLog(again);

    expect(second.expeditionLog.map((entry) => entry.id)).toEqual([1, 2]);

    let log: ExpeditionLogEntry[] = [];
    for (let id = 1; id <= BALANCE.expeditionLogMaxEntries + 5; id += 1) {
      log = appendLogEntry(log, sampleEntry(id));
    }
    expect(log).toHaveLength(BALANCE.expeditionLogMaxEntries);
    expect(log[0]?.id).toBe(6);
    expect(getNextLogId(log)).toBe(BALANCE.expeditionLogMaxEntries + 6);
  });

  it('grava a Promessa, as Raízes, o recorde do mapa e as Patacas do chefe', () => {
    const before = stateOnExpedition();
    const expedition = before.expedition;
    if (expedition === null) {
      throw new Error('Deveria estar em expedição.');
    }
    // O Corpo-Seco vencido no fim da bolsa
    const withBoss: GameState = {
      ...before,
      expedition: {
        ...expedition,
        loot: [...expedition.loot, { enemyId: 'corpo-seco', level: 3, count: 1 }],
      },
    };
    const options = { startTimestamp: START, random: createSeededRandom(9) };
    const finished = finishExpedition(withBoss, 'voltou', 0, { ...options, bossDefeated: true });
    const logged = logFinishedExpedition(withBoss, finished, {
      endedAt: START,
      source: 'jogo',
      label: null,
      bossReached: true,
    });
    const [entry] = logged.expeditionLog;

    // Promessa 0 cumprida: recorde 0, sem Raízes
    expect(entry).toMatchObject({
      promise: 0,
      promiseFulfilled: true,
      rootsEarned: 0,
      promiseRecord: 0,
    });
    expect(entry?.bossGold).toBeGreaterThan(0);
    expect(entry?.bossGold).toBeLessThan(entry?.gold ?? 0);

    // Sem o chefe na bolsa e sem cumprir: nenhuma Pataca do chefe, recorde -1
    const missed = finishAndLog(stateOnExpedition());
    expect(missed.expeditionLog[0]).toMatchObject({ bossGold: 0, promiseRecord: -1 });
  });

  it('não grava nada sem expedição em andamento', () => {
    const state = createInitialState(START, createSeededRandom(1));
    const finished = { state, report: null };
    const details = { endedAt: START, source: 'jogo' as const, label: null, bossReached: false };
    expect(logFinishedExpedition(state, finished, details)).toBe(state);
  });
});

describe('exportar o diário', () => {
  it('CSV com cabeçalho, listas com "|", contadores com ":" e aspas quando precisa', () => {
    const csv = exportLogAsCsv([sampleEntry(1, { label: 'perfil, com vírgula' })]);
    const [header, row] = csv.split('\n');

    expect(header?.startsWith('id,endedAt,source,label,edition,mapId,team')).toBe(true);
    expect(header).toContain('clearingGold');
    expect(row).toContain('"perfil, com vírgula"');
    expect(row).toContain('saci|iara');
    expect(row).toContain('mao-benta:2');
    expect(exportLogAsCsv([])).toBe(header);
  });

  it('CSV com as colunas das Promessas; linha antiga sai com a célula vazia', () => {
    const csv = exportLogAsCsv([
      sampleEntry(1, { promise: 3, promiseFulfilled: true, rootsEarned: 1, promiseRecord: 3 }),
      sampleEntry(2, { promiseRecord: null, bossGold: null }),
    ]);
    const [header, fulfilled, old] = csv.split('\n').map((line) => line.split(','));
    const cell = (row: string[] | undefined, column: string) =>
      row?.[header?.indexOf(column) ?? -1];

    const columns = ['promise', 'promiseFulfilled', 'rootsEarned', 'promiseRecord', 'bossGold'];
    for (const column of columns) {
      expect(header).toContain(column);
    }
    expect(cell(fulfilled, 'promise')).toBe('3');
    expect(cell(fulfilled, 'promiseFulfilled')).toBe('true');
    expect(cell(fulfilled, 'rootsEarned')).toBe('1');
    expect(cell(fulfilled, 'promiseRecord')).toBe('3');
    expect(cell(old, 'promiseRecord')).toBe('');
    expect(cell(old, 'bossGold')).toBe('');
  });

  it('o arquivo da versão 1, sem recorde e sem Patacas do chefe, continua sendo lido', () => {
    const v1 : Record<string, unknown> = { ...sampleEntry(1) };
    delete v1.promiseRecord;
    delete v1.bossGold;
    for (const field of Object.keys(V3_UNKNOWN)) {
      delete v1[field];
    }
    const v6: Record<string, unknown> = { ...v1, id: 2 };
    delete v6.promise;
    delete v6.promiseFulfilled;
    delete v6.rootsEarned;

    const [first, second] = sanitizeExpeditionLog([v1, v6]);

    expect(first).toMatchObject({ promiseRecord: null, bossGold: null, promise: 0 });
    expect(second).toMatchObject({ promise: 0, promiseFulfilled: false, rootsEarned: 0 });
    // Nenhuma das duas tinha os campos da versão 3: todos null
    for (const entry of [first, second]) {
      expect(entry).toMatchObject(V3_UNKNOWN);
    }
    expect(sanitizeExpeditionLog([sampleEntry(3, { promiseRecord: 2, bossGold: 50 })])).toEqual([
      sampleEntry(3, { promiseRecord: 2, bossGold: 50 }),
    ]);
  });

  it('linha da versão 2 continua sendo lida, com os campos da versão 3 como null', () => {
    const v2 : Record<string, unknown> = { ...sampleEntry(4) };
    for (const field of Object.keys(V3_UNKNOWN)) {
      delete v2[field];
    }

    const [read] = sanitizeExpeditionLog([v2]);

    expect(read).toEqual(sampleEntry(4, V3_UNKNOWN));
  });

  it('campos da versão 3 estragados viram null, sem perder a linha', () => {
    const broken = {
      ...sampleEntry(5),
      startLevel: 'doze',
      enemyLevel: Number.NaN,
      hitsTaken: -3,
      swaps: null,
      specials: '2',
      pauses: undefined,
      playSeconds: 'muito',
      tuned: 'sim',
      gameVersion: 7,
    };

    const [read] = sanitizeExpeditionLog([broken]);

    // Negativo vai ao mínimo (0); o resto, que não é do tipo certo, vira null
    expect(read).toMatchObject({ ...V3_UNKNOWN, hitsTaken: 0 });
    expect(read?.id).toBe(5);
  });

  it('o CSV termina com as colunas da versão 3 e os prêmios; null vira célula vazia', () => {
    const csv = exportLogAsCsv([
      sampleEntry(1, { tuned: true, gameVersion: '0.0.0+abc' }),
      sampleEntry(2, V3_UNKNOWN),
    ]);
    const [header, known, unknown] = csv.split('\n').map((line) => line.split(','));
    const cell = (row: string[] | undefined, column: string) =>
      row?.[header?.indexOf(column) ?? -1];

    expect(header?.slice(-10)).toEqual([...Object.keys(V3_UNKNOWN), 'prizes']);
    expect(cell(known, 'startLevel')).toBe('12');
    expect(cell(known, 'hitsTaken')).toBe('5');
    expect(cell(known, 'tuned')).toBe('true');
    expect(cell(known, 'gameVersion')).toBe('0.0.0+abc');
    for (const column of Object.keys(V3_UNKNOWN)) {
      expect(cell(unknown, column), column).toBe('');
    }
  });

  it('prêmios da mata: campo opcional, sem versão nova; linha sem ele continua igual', () => {
    const known = sampleEntry(1, { prizes: 3 });
    const old = sampleEntry(2);
    expect(sanitizeExpeditionLog([known, old])).toEqual([known, old]);
    expect('prizes' in (sanitizeExpeditionLog([old])[0] ?? {})).toBe(false);

    // Valor estragado sai, sem perder a linha
    for (const prizes of ['3', null, Number.NaN, {}, undefined]) {
      expect(sanitizeExpeditionLog([{ ...old, prizes }])).toEqual([old]);
    }
    expect(sanitizeExpeditionLog([{ ...old, prizes: 2.9 }])[0]?.prizes).toBe(2);

    const [header, first, second] = exportLogAsCsv([known, old])
      .split('\n')
      .map((line) => line.split(','));
    expect(header?.at(-1)).toBe('prizes');
    expect(first?.at(-1)).toBe('3');
    expect(second?.at(-1)).toBe('');
    expect(second).toHaveLength(header?.length ?? 0);
  });

  it('JSON com nome, versão e as linhas, que volta igual', () => {
    const entries = [sampleEntry(1), sampleEntry(2)];
    const parsed: unknown = JSON.parse(exportLogAsJson(entries));

    expect(parsed).toMatchObject({ name: 'encantados-diario-de-expedicoes', version: 3 });
    expect((parsed as { entries: unknown }).entries).toEqual(entries);
  });
});

describe('diário no salvamento', () => {
  it('salvamento de antes do diário começa com ele vazio', () => {
    const raw: Record<string, unknown> = { ...createInitialState(START, createSeededRandom(1)) };
    delete raw.expeditionLog;
    expect(sanitizeGameState(raw, START, createSeededRandom(1)).expeditionLog).toEqual([]);
  });

  it('descarta linha estragada e id repetido, e conserta números', () => {
    const raw = {
      ...createInitialState(START, createSeededRandom(1)),
      expeditionLog: [
        sampleEntry(1),
        sampleEntry(1),
        { ...sampleEntry(2), outcome: 'inventado' },
        { ...sampleEntry(3), gold: -5, team: ['saci', 7] },
        'lixo',
      ],
    };
    const log = sanitizeGameState(raw, START, createSeededRandom(1)).expeditionLog;

    expect(log.map((entry) => entry.id)).toEqual([1, 3]);
    expect(log[1]?.gold).toBe(0);
    expect(log[1]?.team).toEqual(['saci']);
  });
});

describe('diário pela store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(START);
    const entries = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      get length() {
        return entries.size;
      },
      clear: () => entries.clear(),
      getItem: (key: string) => entries.get(key) ?? null,
      key: (index: number) => [...entries.keys()][index] ?? null,
      removeItem: (key: string) => void entries.delete(key),
      setItem: (key: string, value: string) => void entries.set(key, value),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('cada volta vira linha do jogo, sai no CSV e vai junto no salvamento', async () => {
    vi.resetModules();
    const { useGameStore } = await import('../src/store/useGameStore');
    const { buildExpeditionLogExport, selectExpeditionLog } = await import(
      '../src/store/expeditionLogSelectors'
    );
    useGameStore.getState().chooseStarter('saci');
    expect(useGameStore.getState().startExpedition('beira-da-mata')).toBe(true);

    for (let tick = 0; tick < 20; tick += 1) {
      vi.advanceTimersByTime(100);
      useGameStore.getState().tick(Date.now());
    }
    expect(useGameStore.getState().leaveExpedition()).toBe(true);

    const [entry] = useGameStore.getState().expeditionLog;
    expect(entry).toMatchObject({ id: 1, source: 'jogo', outcome: 'voltou', team: ['saci'] });
    expect(entry?.seconds).toBeGreaterThan(0);

    const view = selectExpeditionLog(useGameStore.getState());
    expect(view.total).toBe(1);
    expect(view.entries[0]?.mapName).toBe('Beira da Mata');
    expect(buildExpeditionLogExport(useGameStore.getState(), 'csv').split('\n')).toHaveLength(2);

    // O diário vai junto no código exportado e volta ao importar
    const code = useGameStore.getState().exportSave();
    useGameStore.getState().hardReset();
    expect(useGameStore.getState().expeditionLog).toEqual([]);
    expect(useGameStore.getState().importSave(code)).toEqual({ ok: true });
    expect(useGameStore.getState().expeditionLog).toHaveLength(1);
  });

  it('a linha do jogo guarda níveis, contadores, pausas, tempo de jogo e versão', async () => {
    vi.resetModules();
    const { useGameStore } = await import('../src/store/useGameStore');
    const { GAME_VERSION } = await import('../src/utils/version');
    useGameStore.getState().chooseStarter('saci');
    expect(useGameStore.getState().startExpedition('beira-da-mata')).toBe(true);
    const scene = useGameStore.getState().expeditionScene;

    for (let pause = 0; pause < 2; pause += 1) {
      vi.advanceTimersByTime(100);
      useGameStore.getState().tick(Date.now());
      useGameStore.getState().pauseExpedition();
      useGameStore.getState().pauseExpedition(); // já pausada: não conta de novo
      useGameStore.getState().resumeExpedition();
    }
    useGameStore.getState().triggerSpecial();
    vi.advanceTimersByTime(100);
    useGameStore.getState().tick(Date.now());
    const stats = useGameStore.getState().expeditionScene?.stats;
    expect(useGameStore.getState().leaveExpedition()).toBe(true);

    const [entry] = useGameStore.getState().expeditionLog;
    expect(entry).toMatchObject({
      startLevel: scene?.baseLevel,
      enemyLevel: scene?.baseLevel, // Beira, Promessa 0: o mapa soma +0
      hitsTaken: stats?.hitsTaken,
      swaps: 0,
      specials: 1,
      pauses: 2,
      tuned: false,
      gameVersion: GAME_VERSION,
    });
    expect(entry?.playSeconds).toBe(useGameStore.getState().stats.playTimeSeconds);
    expect(GAME_VERSION).not.toBe('dev'); // nos testes, o Vite também põe a versão
  });

  it('ajuste de teste mexido no meio da partida marca a linha (tuned)', async () => {
    vi.resetModules();
    const { useGameStore } = await import('../src/store/useGameStore');
    const { BALANCE: balance } = await import('../src/data');
    useGameStore.getState().chooseStarter('saci');

    // Partida limpa
    expect(useGameStore.getState().startExpedition('beira-da-mata')).toBe(true);
    useGameStore.getState().leaveExpedition();
    // Partida com um número mudado e desfeito no meio: continua marcada
    expect(useGameStore.getState().startExpedition('beira-da-mata')).toBe(true);
    useGameStore.getState().setTuning('balance.playerSpeed', balance.playerSpeed * 2);
    useGameStore.getState().resetTuning(null);
    useGameStore.getState().leaveExpedition();
    // Partida com atalho de teste no meio (Patacas): também
    expect(useGameStore.getState().startExpedition('beira-da-mata')).toBe(true);
    useGameStore.getState().debugGrantGold(100);
    useGameStore.getState().leaveExpedition();

    expect(useGameStore.getState().expeditionLog.map((entry) => entry.tuned)).toEqual([
      false,
      true,
      true,
    ]);
  });

  it('expedição fechada sem cena (recarga no meio) grava os campos novos como null', async () => {
    vi.resetModules();
    const { useGameStore } = await import('../src/store/useGameStore');
    useGameStore.getState().chooseStarter('saci');
    expect(useGameStore.getState().startExpedition('beira-da-mata')).toBe(true);
    useGameStore.setState({ expeditionScene: null, expeditionTuning: null });
    vi.advanceTimersByTime(100);
    useGameStore.getState().tick(Date.now());

    const [entry] = useGameStore.getState().expeditionLog;
    expect(entry).toMatchObject({
      outcome: 'interrompida',
      startLevel: null,
      enemyLevel: null,
      hitsTaken: null,
      swaps: null,
      specials: null,
      pauses: null,
      tuned: null,
    });
    expect(entry?.gameVersion).not.toBeNull();
  });
});
