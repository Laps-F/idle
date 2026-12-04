/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionLog.ts
 * O que faz: o Diário de Expedições. Transforma cada expedição que termina
 * numa linha do diário (ExpeditionLogEntry), guarda as últimas no estado e
 * exporta o diário em CSV ou JSON para a calibragem.
 *
 * Decidido em 02/12/2026: a Rebrota hoje só vem da clareira, e a clareira para
 * durante a expedição. Por isso cada linha guarda quanto a clareira teria
 * rendido no mesmo tempo (clearingGold e clearingXp): é o custo de
 * oportunidade de sair, que precisa ser medido antes de ligar a Rebrota à
 * expedição.
 *
 * Quem usa: src/store/expeditionSession.ts (grava a linha na volta), os
 * seletores do diário (src/store/expeditionLogSelectors.ts) e o robô de testes
 * (tools/robo), que grava as partidas dele no mesmo formato com source "robo".
 *
 * Pureza: funções puras. Não leem o relógio: o instante da volta entra por
 * parâmetro.
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Gravar uma expedição
 *   3. Exportar
 */

import { BALANCE } from '../data/balance';
import type {
  ExpeditionLogEntry,
  ExpeditionLogSource,
  ExpeditionReport,
  ExpeditionState,
  GameState,
} from './types';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

// O que a linha precisa saber além do relatório da volta
export interface LogDetails {
  endedAt: number; // instante da volta, em ms
  source: ExpeditionLogSource;
  label: string | null; // rótulo livre (perfil do robô); null nas partidas da pessoa
  bossReached: boolean; // o chefe do fim chegou ao mapa
}

// Identificação do arquivo exportado em JSON
export const EXPEDITION_LOG_EXPORT_NAME = 'encantados-diario-de-expedicoes';
// Versão 2 (04/12/2026): entraram promiseRecord e bossGold. A versão 1 continua sendo lida
// (src/store/saveManager.ts, sanitizeExpeditionLog): os campos que faltam viram null.
export const EXPEDITION_LOG_EXPORT_VERSION = 2;

// Colunas do CSV, na ordem. Contadores viram "id:quantidade" separados por "|".
const CSV_COLUMNS: readonly (keyof ExpeditionLogEntry)[] = [
  'id',
  'endedAt',
  'source',
  'label',
  'edition',
  'mapId',
  'team',
  'preparationId',
  'seconds',
  'outcome',
  'kills',
  'bonusKills',
  'killsByEnemy',
  'blessings',
  'bossReached',
  'bossDefeated',
  'promise',
  'promiseFulfilled',
  'rootsEarned',
  'promiseRecord',
  'fallen',
  'gold',
  'bossGold',
  'xp',
  'trails',
  'bonds',
  'items',
  'amuletsFound',
  'clearingGold',
  'clearingXp',
  'guaranteeGold',
  'guaranteeXp',
];


// =============================================================================
// =============================================================================
// G R A V A R   U M A   E X P E D I Ç Ã O

/**
 * Monta a linha do diário de uma expedição que acabou de terminar.
 *
 * @param expedition A expedição como estava antes da entrega (a bolsa diz as visagens por tipo).
 * @param report Relatório da volta (src/domain/expedition.ts, finishExpedition).
 * @param details Instante da volta, quem jogou, rótulo e se o chefe chegou.
 * @param id Número da linha (getNextLogId).
 * @param edition Edição do folheto na volta.
 * @returns A linha pronta. Não altera nada do que recebe.
 */
export function createLogEntry(
  expedition: ExpeditionState,
  report: ExpeditionReport,
  details: LogDetails,
  id: number,
  edition: number,
): ExpeditionLogEntry {
  const { summary } = report;

  return {
    id,
    endedAt: details.endedAt,
    source: details.source,
    label: details.label,
    edition,
    mapId: report.mapId,
    team: [...report.team],
    preparationId: report.preparationId,
    seconds: Math.round(report.seconds * 100) / 100, // centésimos bastam
    outcome: report.outcome,
    kills: report.kills,
    bonusKills: report.bonusKills,
    killsByEnemy: countKillsByEnemy(expedition),
    blessings: { ...report.blessings },
    bossReached: details.bossReached || report.bossDefeated,
    bossDefeated: report.bossDefeated,
    promise: report.promise,
    promiseFulfilled: report.promiseFulfilled,
    rootsEarned: report.rootsEarned,
    promiseRecord: report.promiseRecord,
    bossGold: report.bossGold,
    fallen: [...report.fallen],
    gold: summary.gold,
    xp: summary.xp,
    trails: { ...summary.trails },
    bonds: { ...report.bonds },
    items: { ...summary.items },
    amuletsFound: summary.amuletsFound,
    clearingGold: report.clearingGold,
    clearingXp: report.clearingXp,
    guaranteeGold: report.guaranteeGold,
    guaranteeXp: report.guaranteeXp,
  };
}

/**
 * Grava no diário a expedição que acabou de terminar.
 *
 * @param before Estado de antes da entrega, ainda com a expedição (a bolsa por tipo).
 * @param finished Estado e relatório devolvidos por finishExpedition.
 * @param details Instante da volta, quem jogou, rótulo e se o chefe chegou.
 * @returns O estado de "finished" com a linha nova no fim do diário. Sem expedição em
 *          "before" ou sem relatório, devolve finished.state como veio.
 */
export function logFinishedExpedition(
  before: GameState,
  finished: { state: GameState; report: ExpeditionReport | null },
  details: LogDetails,
): GameState {
  const { state, report } = finished;

  if (before.expedition === null || report === null) {
    return state;
  }

  const id = getNextLogId(state.expeditionLog);
  const entry = createLogEntry(before.expedition, report, details, id, state.edition);
  return { ...state, expeditionLog: appendLogEntry(state.expeditionLog, entry) };
}

// Próximo número de linha: um a mais que o maior já usado (1 no diário vazio)
export function getNextLogId(log: readonly ExpeditionLogEntry[]): number {
  return log.reduce((highest, entry) => Math.max(highest, entry.id), 0) + 1;
}

// Põe a linha no fim e, passando de expeditionLogMaxEntries, tira as mais antigas
export function appendLogEntry(
  log: readonly ExpeditionLogEntry[],
  entry: ExpeditionLogEntry,
): ExpeditionLogEntry[] {
  return [...log, entry].slice(-BALANCE.expeditionLogMaxEntries);
}

// Visagens da bolsa por tipo, somando os níveis
function countKillsByEnemy(expedition: ExpeditionState): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const entry of expedition.loot) {
    counts[entry.enemyId] = (counts[entry.enemyId] ?? 0) + entry.count;
  }
  return counts;
}


// =============================================================================
// =============================================================================
// E X P O R T A R

/**
 * O diário em CSV, uma linha por expedição, para abrir numa planilha.
 *
 * Formato: separador vírgula e cabeçalho com os nomes dos campos de
 * ExpeditionLogEntry. Listas viram "a|b|c" e contadores viram "a:2|b:1".
 * Textos com vírgula, aspas ou quebra de linha vão entre aspas.
 *
 * @param entries Linhas do diário (do jogo, do robô ou das duas juntas).
 * @returns O texto do CSV, com o cabeçalho mesmo sem linhas.
 */
export function exportLogAsCsv(entries: readonly ExpeditionLogEntry[]): string {
  const header = CSV_COLUMNS.join(',');
  const rows = entries.map((entry) =>
    CSV_COLUMNS.map((column) => toCsvCell(entry[column])).join(','),
  );
  return [header, ...rows].join('\n');
}

/**
 * O diário em JSON, com nome e versão do formato, para a calibragem ler de volta.
 *
 * @param entries Linhas do diário.
 * @returns Texto JSON com { name, version, entries }, indentado.
 */
export function exportLogAsJson(entries: readonly ExpeditionLogEntry[]): string {
  return JSON.stringify(
    { name: EXPEDITION_LOG_EXPORT_NAME, version: EXPEDITION_LOG_EXPORT_VERSION, entries },
    null,
    2,
  );
}

// Uma célula do CSV
function toCsvCell(value: ExpeditionLogEntry[keyof ExpeditionLogEntry]): string {
  if (value === null) {
    return '';
  }
  if (Array.isArray(value)) {
    return escapeCsv(value.join('|'));
  }
  if (typeof value === 'object') {
    const pairs = Object.entries(value).map(([id, amount]) => `${id}:${amount}`);
    return escapeCsv(pairs.join('|'));
  }
  return escapeCsv(String(value));
}

// Põe entre aspas o texto que quebraria a coluna
function escapeCsv(text: string): string {
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
