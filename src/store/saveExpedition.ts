/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/saveExpedition.ts
 * O que faz: a conferência do que o salvamento guarda da expedição: a
 * expedição em andamento, o Diário de Expedições e os recordes de Promessa.
 * Tudo entra como "unknown" e sai conferido; campo ruim vira valor padrão,
 * nunca erro.
 *
 * Por que existe (Fatia 6, 07/12/2026): saveManager.ts concentrava gravação,
 * exportação, migração e a conferência de tudo (1.029 linhas), e toda mudança no
 * Diário passava por ele. Esta parte saiu sem mudar o comportamento.
 *
 * Quem usa: src/store/saveManager.ts (sanitizeGameState e a migração 6 -> 7) e
 * o robô de testes (tools/robo/cli.ts, --diario), que lê o Diário exportado.
 *
 * Mapa:
 *   1. Expedição em andamento
 *   2. Diário de Expedições
 *   3. Promessas
 */

import { BALANCE } from '../data/balance';
import {
  hasEncantado,
  hasEnemy,
  hasExpeditionMap,
  hasExpeditionPreparation,
} from '../domain/catalog';
import { getStartLevel } from '../domain/expedition';
import {
  createPromiseRecords,
  getUnlockedPromise,
  roundRoots,
} from '../domain/expeditionPromises';
import type {
  ExpeditionLogEntry,
  ExpeditionLoot,
  ExpeditionOutcome,
  ExpeditionState,
  GameState,
  OwnedEncantado,
  PromiseRecord,
} from '../domain/types';
import { isRecord } from '../utils/object';
import {
  MAX_SAVED_BOND,
  sanitizeCounters,
  toInteger,
  toNullableInteger,
  toNullableNumber,
  toNumber,
  toNumberRecord,
  toStringList,
} from './sanitizeTools';

// =============================================================================
// =============================================================================
// E X P E D I Ç Ã O   E M   A N D A M E N T O

// Expedição em andamento: mapa e encantados que existem (quem entrou primeiro e quem saiu
// junto), a bolsa conferida linha a linha (visagens, Rastros das pegadas e Rastros de laço)
// e a Promessa, inteira a partir de 0. O teto dela vem depois, em limitSavedPromise.
export function sanitizeExpedition(
  raw: unknown,
  roster: Record<string, OwnedEncantado>,
): ExpeditionState | null {
  if (!isRecord(raw)) {
    return null;
  }

  const { mapId, encantadoId } = raw;
  const isValid =
    typeof mapId === 'string' &&
    hasExpeditionMap(mapId) &&
    typeof encantadoId === 'string' &&
    roster[encantadoId] !== undefined;

  if (!isValid) {
    return null;
  }

  const loot = Array.isArray(raw.loot) ? raw.loot.flatMap(sanitizeLootEntry) : [];
  // Salvamento da versão 5 de antes das pegadas não tem "trails": vira bolsa sem Rastros
  const trails = sanitizeCounters(raw.trails, hasEncantado);
  // Rastros de laço: só de quem está no roster. Salvamento de antes dos laços não tem.
  const bonds = sanitizeCounters(raw.bonds, (id) => roster[id] !== undefined, MAX_SAVED_BOND);
  // Sem preparo salvo (ou com um que não existe mais): nenhum. O custo já tinha sido pago.
  const preparationId =
    typeof raw.preparationId === 'string' && hasExpeditionPreparation(raw.preparationId)
      ? raw.preparationId
      : null;
  // Tempo de expedição andado; salvamento de antes da garantia não tem: conta zero
  const activeSeconds = toNumber(raw.activeSeconds, 0, 0);
  const team = sanitizeTeam(raw.team, encantadoId, roster);
  // Promessa: salvamento de antes das Promessas não tem (vale 0)
  const promise = toInteger(raw.promise, 0, 0);
  return {
    mapId,
    encantadoId,
    team,
    loot,
    trails,
    bonds,
    preparationId,
    activeSeconds,
    promise,
  };
}

/**
 * Limita a Promessa da expedição salva à maior liberada no mapa, pelo recorde ou pelo nível
 * de quem saiu (getUnlockedPromise). Precisa do estado inteiro já conferido, porque o nível
 * de partida sai do dano (melhorias, amuletos, laços, Raízes).
 *
 * Durante a expedição, nada do que faz o nível muda no jogo (a clareira para, e o XP só chega
 * na volta). Então recarregar no meio mantém a Promessa de quem partiu numa liberada, desde que
 * os números das regras sejam os mesmos da partida. Se eles mudarem no meio (ajuste de teste do
 * "?ajustes", ou versão nova do jogo publicada), o nível é refeito com os números novos, e a
 * Promessa pode ser cortada. Isso só muda a linha do Diário: sem cena, a expedição volta
 * "interrompida", sem bônus nem Raízes.
 *
 * @param state Estado conferido. Não é alterado.
 * @returns O mesmo estado, ou um com a Promessa limitada.
 */
export function limitSavedPromise(state: GameState): GameState {
  const { expedition } = state;

  if (expedition === null) {
    return state;
  }

  const startLevel = getStartLevel(state, state.lastSaveTimestamp);
  const unlocked = getUnlockedPromise(state, expedition.mapId, startLevel);
  return expedition.promise <= unlocked
    ? state
    : { ...state, expedition: { ...expedition, promise: unlocked } };
}

// Quem saiu: encantados conquistados, sem repetir, até o tamanho da comitiva, com quem entrou
// em campo primeiro na frente. Salvamento de antes do revezamento não tem: sai só ele.
function sanitizeTeam(
  raw: unknown,
  encantadoId: string,
  roster: Readonly<Record<string, unknown>>,
): string[] {
  const others = Array.isArray(raw)
    ? raw.filter(
        (id): id is string =>
          typeof id === 'string' && id !== encantadoId && roster[id] !== undefined,
      )
    : [];
  return [encantadoId, ...new Set(others)].slice(0, BALANCE.maxPartySize);
}

// Uma linha da bolsa: visagem que existe, nível e contagem inteiros e positivos
function sanitizeLootEntry(raw: unknown): ExpeditionLoot[] {
  if (!isRecord(raw) || typeof raw.enemyId !== 'string' || !hasEnemy(raw.enemyId)) {
    return [];
  }

  const level = Math.floor(toNumber(raw.level, 0, 0));
  const count = Math.floor(toNumber(raw.count, 0, 0));
  return level >= 1 && count >= 1 ? [{ enemyId: raw.enemyId, level, count }] : [];
}


// =============================================================================
// =============================================================================
// D I Á R I O   D E   E X P E D I Ç Õ E S

const LOG_OUTCOMES: readonly ExpeditionOutcome[] = ['concluida', 'caiu', 'voltou', 'interrompida'];

/**
 * Confere o Diário de Expedições lido de fora (salvamento, importação ou arquivo
 * exportado, que o robô de testes também lê). Lê as versões 1, 2 e 3: os campos que
 * uma linha antiga não tem entram como null.
 *
 * @param raw Lista lida de fora. Qualquer outra coisa vira diário vazio.
 * @param maxEntries Quantas linhas guardar (as últimas). Padrão: expeditionLogMaxEntries.
 * @returns Linhas conferidas, sem id repetido.
 */
export function sanitizeExpeditionLog(
  raw: unknown,
  maxEntries: number = BALANCE.expeditionLogMaxEntries,
): ExpeditionLogEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seenIds = new Set<number>();
  const entries = raw.flatMap((item) => {
    const entry = sanitizeLogEntry(item);

    if (entry === null || seenIds.has(entry.id)) {
      return [];
    }
    seenIds.add(entry.id);
    return [entry];
  });
  return Number.isFinite(maxEntries) ? entries.slice(-maxEntries) : entries;
}

// Uma linha do diário. Null se faltar o que identifica a linha (id, mapa ou desfecho).
function sanitizeLogEntry(raw: unknown): ExpeditionLogEntry | null {
  if (!isRecord(raw) || typeof raw.mapId !== 'string') {
    return null;
  }

  const id = toInteger(raw.id, 0, 0);
  const outcome = LOG_OUTCOMES.find((candidate) => candidate === raw.outcome);

  if (id < 1 || outcome === undefined) {
    return null;
  }

  return {
    id,
    endedAt: toNumber(raw.endedAt, 0, 0),
    source: raw.source === 'robo' ? 'robo' : 'jogo',
    label: typeof raw.label === 'string' ? raw.label : null,
    edition: toInteger(raw.edition, 1, 1),
    mapId: raw.mapId,
    team: toStringList(raw.team),
    preparationId: typeof raw.preparationId === 'string' ? raw.preparationId : null,
    seconds: toNumber(raw.seconds, 0, 0),
    outcome,
    kills: toInteger(raw.kills, 0, 0),
    bonusKills: toInteger(raw.bonusKills, 0, 0),
    killsByEnemy: toNumberRecord(raw.killsByEnemy),
    blessings: toNumberRecord(raw.blessings),
    bossReached: raw.bossReached === true,
    bossDefeated: raw.bossDefeated === true,
    // Linha de antes das Promessas (arquivo exportado na v6): Promessa 0, cumprida se o
    // Corpo-Seco caiu, sem Raízes
    promise: toInteger(raw.promise, 0, 0),
    promiseFulfilled:
      typeof raw.promiseFulfilled === 'boolean' ? raw.promiseFulfilled : raw.bossDefeated === true,
    rootsEarned: roundRoots(toNumber(raw.rootsEarned, 0, 0)),
    // Linha de antes destes campos (v6 ou a primeira versão da v7): não se sabe, fica null
    promiseRecord: toNullableInteger(raw.promiseRecord, -1),
    bossGold: toNullableNumber(raw.bossGold, 0),
    fallen: toStringList(raw.fallen),
    gold: toNumber(raw.gold, 0, 0),
    xp: toNumber(raw.xp, 0, 0),
    trails: toNumberRecord(raw.trails),
    bonds: toNumberRecord(raw.bonds),
    items: toNumberRecord(raw.items),
    amuletsFound: toInteger(raw.amuletsFound, 0, 0),
    clearingGold: toNumber(raw.clearingGold, 0, 0),
    clearingXp: toNumber(raw.clearingXp, 0, 0),
    guaranteeGold: toNumber(raw.guaranteeGold, 0, 0),
    guaranteeXp: toNumber(raw.guaranteeXp, 0, 0),
    // Versão 3 do Diário (Fatia 6). Linha de antes, ou valor estragado: não se sabe, fica null
    startLevel: toNullableInteger(raw.startLevel, 1),
    enemyLevel: toNullableInteger(raw.enemyLevel, 1),
    hitsTaken: toNullableInteger(raw.hitsTaken, 0),
    swaps: toNullableInteger(raw.swaps, 0),
    specials: toNullableInteger(raw.specials, 0),
    pauses: toNullableInteger(raw.pauses, 0),
    playSeconds: toNullableNumber(raw.playSeconds, 0),
    tuned: typeof raw.tuned === 'boolean' ? raw.tuned : null,
    gameVersion: typeof raw.gameVersion === 'string' ? raw.gameVersion : null,
    ...readPrizes(raw.prizes),
  };
}

// Prêmios da mata: campo opcional. Linha sem ele, ou com valor estragado, fica sem o campo.
function readPrizes(raw: unknown): Pick<ExpeditionLogEntry, 'prizes'> {
  const prizes = toNullableInteger(raw, 0);
  return prizes === null ? {} : { prizes };
}


// =============================================================================
// =============================================================================
// P R O M E S S A S

/**
 * Recordes de Promessa conferidos: um por mapa que existe.
 *
 * @param raw Recordes lidos de fora. Qualquer outra coisa vira "nenhum recorde".
 * @returns Um recorde por mapa de src/data/world.ts. Mapa desconhecido sai; mapa sem
 *          recorde, ou com recorde estragado, recebe -1. Sem recorde (-1), o instante e
 *          a edição ficam null.
 */
export function sanitizePromiseRecords(raw: unknown): Record<string, PromiseRecord> {
  const records = createPromiseRecords();
  const saved = isRecord(raw) ? raw : {};

  for (const mapId of Object.keys(records)) {
    const record = saved[mapId];

    if (!isRecord(record)) {
      continue;
    }

    const best = toInteger(record.best, -1, -1);
    records[mapId] = {
      best,
      bestAt: best >= 0 ? toNullableNumber(record.bestAt, 0) : null,
      bestEdition: best >= 0 ? toNullableNumber(record.bestEdition, 1) : null,
    };
  }

  return records;
}

/**
 * Recordes da migração v6 -> v7, a partir do Diário de Expedições.
 *
 * Mapa com uma partida da pessoa (source diferente de "robo") com o Corpo-Seco
 * vencido: recorde 0, com o instante e a edição da primeira dessas partidas.
 * Os outros: -1.
 *
 * @param log Linhas do diário, ainda sem conferência.
 * @returns Um recorde por mapa que existe.
 */
export function getPromiseRecordsFromLog(log: readonly unknown[]): Record<string, PromiseRecord> {
  const records = createPromiseRecords();

  for (const entry of log) {
    if (!isRecord(entry) || entry.source === 'robo' || entry.bossDefeated !== true) {
      continue;
    }

    const { mapId } = entry;
    const isFirstFulfilled = typeof mapId === 'string' && records[mapId]?.best === -1;

    if (!isFirstFulfilled) {
      continue; // mapa que não existe, ou que já ganhou o recorde 0 numa linha anterior
    }

    records[mapId] = {
      best: 0,
      bestAt: toNullableNumber(entry.endedAt, 0),
      bestEdition: toNullableNumber(entry.edition, 1),
    };
  }

  return records;
}
