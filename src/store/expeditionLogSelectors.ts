/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/expeditionLogSelectors.ts
 * O que faz: prepara o Diário de Expedições para a tela (as últimas linhas,
 * com nomes no lugar dos ids) e monta o texto da exportação em CSV ou JSON.
 * As regras do diário ficam em src/domain/expeditionLog.ts.
 *
 * Uso: const log = useGameStore(selectExpeditionLog);
 *      const text = buildExpeditionLogExport(useGameStore.getState(), 'csv');
 *
 * Mapa:
 *   1. Tipos das visões
 *   2. Seletor e exportação
 *   3. Construção das visões
 */

import {
  getExpeditionMap,
  getExpeditionPreparation,
  hasExpeditionMap,
  hasExpeditionPreparation,
} from '../domain/catalog';
import { exportLogAsCsv, exportLogAsJson } from '../domain/expeditionLog';
import type { ExpeditionLogEntry, ExpeditionLogSource, ExpeditionOutcome } from '../domain/types';
import { getEncantadoName } from './expeditionSelectors';
import { createStableSelector } from './selectorTools';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// T I P O S   D A S   V I S Õ E S

// Quantas linhas a tela mostra (o salvamento guarda mais, e a exportação leva todas)
export const EXPEDITION_LOG_VISIBLE_ENTRIES = 10;

export type ExpeditionLogFormat = 'csv' | 'json';

// Uma linha do diário, pronta para a tela
export interface ExpeditionLogEntryView {
  id: number;
  endedAt: number;
  source: ExpeditionLogSource;
  mapName: string;
  teamNames: string[];
  preparationName: string | null;
  seconds: number;
  outcome: ExpeditionOutcome;
  kills: number;
  bonusKills: number;
  blessingCount: number; // bênçãos escolhidas, somando as repetidas
  bossReached: boolean;
  bossDefeated: boolean;
  promise: number; // Promessa da expedição
  promiseFulfilled: boolean;
  rootsEarned: number; // Raízes guardadas para a próxima Rebrota
  promiseRecord: number | null; // recorde do mapa na volta (-1: nenhum; null: linha antiga)
  fallenNames: string[];
  gold: number; // já com a garantia
  clearingGold: number; // o que a clareira teria rendido
  guaranteeGold: number; // maior que zero: a garantia pagou
  trailCount: number; // Rastros de pacto
  bondCount: number; // Rastros de laço
}

export interface ExpeditionLogView {
  total: number; // linhas guardadas no salvamento
  entries: ExpeditionLogEntryView[]; // as últimas, da mais nova para a mais antiga
}


// =============================================================================
// =============================================================================
// S E L E T O R   E   E X P O R T A Ç Ã O

export const selectExpeditionLog = createStableSelector(buildExpeditionLog);

/**
 * O diário inteiro em texto, para baixar ou copiar.
 *
 * @param snapshot Retrato da store (useGameStore.getState()).
 * @param format "csv" para planilha, "json" para a calibragem ler de volta.
 * @returns O texto do arquivo.
 */
export function buildExpeditionLogExport(
  snapshot: GameSnapshot,
  format: ExpeditionLogFormat,
): string {
  return format === 'csv'
    ? exportLogAsCsv(snapshot.expeditionLog)
    : exportLogAsJson(snapshot.expeditionLog);
}


// =============================================================================
// =============================================================================
// C O N S T R U Ç Ã O   D A S   V I S Õ E S

function buildExpeditionLog(snapshot: GameSnapshot): ExpeditionLogView {
  const log = snapshot.expeditionLog;
  return {
    total: log.length,
    entries: log.slice(-EXPEDITION_LOG_VISIBLE_ENTRIES).reverse().map(buildEntryView),
  };
}

function buildEntryView(entry: ExpeditionLogEntry): ExpeditionLogEntryView {
  return {
    id: entry.id,
    endedAt: entry.endedAt,
    source: entry.source,
    mapName: hasExpeditionMap(entry.mapId) ? getExpeditionMap(entry.mapId).name : entry.mapId,
    teamNames: entry.team.map(getEncantadoName),
    preparationName: getPreparationName(entry.preparationId),
    seconds: entry.seconds,
    outcome: entry.outcome,
    kills: entry.kills,
    bonusKills: entry.bonusKills,
    blessingCount: sumValues(entry.blessings),
    bossReached: entry.bossReached,
    bossDefeated: entry.bossDefeated,
    promise: entry.promise,
    promiseFulfilled: entry.promiseFulfilled,
    rootsEarned: entry.rootsEarned,
    promiseRecord: entry.promiseRecord,
    fallenNames: entry.fallen.map(getEncantadoName),
    gold: entry.gold,
    clearingGold: entry.clearingGold,
    guaranteeGold: entry.guaranteeGold,
    trailCount: sumValues(entry.trails),
    bondCount: sumValues(entry.bonds),
  };
}

// Nome do preparo, ou null sem preparo (o id fica se o preparo não existir mais)
function getPreparationName(preparationId: string | null): string | null {
  if (preparationId === null) {
    return null;
  }
  return hasExpeditionPreparation(preparationId)
    ? getExpeditionPreparation(preparationId).name
    : preparationId;
}

function sumValues(counters: Readonly<Record<string, number>>): number {
  return Object.values(counters).reduce((sum, amount) => sum + amount, 0);
}
