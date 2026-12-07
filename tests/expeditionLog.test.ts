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
import { sanitizeExpeditionLog, sanitizeGameState } from '../src/store/saveManager';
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
    const v1 = sampleEntry(1) as Partial<ExpeditionLogEntry>;
    delete v1.promiseRecord;
    delete v1.bossGold;
    const v6 = { ...v1, id: 2 } as Partial<ExpeditionLogEntry>;
    delete v6.promise;
    delete v6.promiseFulfilled;
    delete v6.rootsEarned;

    const [first, second] = sanitizeExpeditionLog([v1, v6]);

    expect(first).toMatchObject({ promiseRecord: null, bossGold: null, promise: 0 });
    expect(second).toMatchObject({ promise: 0, promiseFulfilled: false, rootsEarned: 0 });
    expect(sanitizeExpeditionLog([sampleEntry(3, { promiseRecord: 2, bossGold: 50 })])).toEqual([
      sampleEntry(3, { promiseRecord: 2, bossGold: 50 }),
    ]);
  });

  it('JSON com nome, versão e as linhas, que volta igual', () => {
    const entries = [sampleEntry(1), sampleEntry(2)];
    const parsed: unknown = JSON.parse(exportLogAsJson(entries));

    expect(parsed).toMatchObject({ name: 'encantados-diario-de-expedicoes', version: 2 });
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
});
