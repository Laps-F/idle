/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionPromises.ts
 * O que faz: as regras das Promessas da expedição: o nível de cada Promessa,
 * os agravos acumulados, a hora do Corpo-Seco, o bônus de saque, as Raízes da
 * primeira vitória e o recorde de cada mapa. Os números ficam em
 * src/data/promises.ts.
 *
 * Regras (decididas em 04/12/2026, claude/design-promessas.md):
 *   - Promessa 0 acompanha o poder de quem sai (getPromiseLevel devolve null).
 *     Da Promessa 1 em diante, o nível é fixo: âncora do mapa + passo × N.
 *   - Cada mapa tem a própria escada. Liberada = recorde + 1 (recorde -1: só a 0).
 *   - Cumprida = o Corpo-Seco caiu, em qualquer desfecho depois disso.
 *   - O bônus de saque só vale com a Promessa cumprida.
 *   - Raízes: só para N >= 1, na primeira vez que N passa do recorde do mapa.
 *     Ficam em expeditionRoots e se somam na próxima Rebrota (rebrota.ts).
 *   - Promessa 0 cumprida só registra o recorde 0 (se ainda não houver) e libera a 1.
 *   - Os recordes atravessam a Rebrota.
 *
 * Funções puras: não leem o relógio (o instante entra por parâmetro) e não
 * alteram o que recebem.
 *
 * Mapa:
 *   1. Escala: nível, agravos e chegada do Corpo-Seco
 *   2. Recompensas: bônus de saque e Raízes
 *   3. Recorde e Promessa liberada
 *   4. Fechar a Promessa na volta
 */

import { BALANCE } from '../data/balance';
import { PROMISES } from '../data/promises';
import { EXPEDITION_MAPS } from '../data/world';
import { applyModifierChanges } from './expeditionModifiers';
import type { GameState, PromiseAggravationDef, PromiseRecord, RunModifiers } from './types';

// Recorde de um mapa sem nenhuma Promessa cumprida
const NO_RECORD: Readonly<PromiseRecord> = Object.freeze({
  best: -1,
  bestAt: null,
  bestEdition: null,
});

// Promessa válida: inteiro a partir de 0. Qualquer outra coisa vira 0.
function toPromise(promise: number): number {
  return Number.isFinite(promise) ? Math.max(0, Math.floor(promise)) : 0;
}


// =============================================================================
// =============================================================================
// E S C A L A :   N Í V E L ,   A G R A V O S   E   C H E G A D A   D O   C O R P O - S E C O

/**
 * Nível das visagens no começo do mapa numa Promessa.
 *
 * Fórmula (N >= 1): âncora do mapa + levelStep × N.
 *
 * @param mapId Mapa da expedição.
 * @param promise Promessa escolhida.
 * @returns O nível fixo, ou null na Promessa 0 (o nível acompanha o poder de quem sai).
 * @throws Error se o mapa não tiver âncora em src/data/promises.ts (o teste de dados impede).
 */
export function getPromiseLevel(mapId: string, promise: number): number | null {
  const level = toPromise(promise);

  if (level === 0) {
    return null;
  }

  const anchor = PROMISES.mapAnchors[mapId];

  if (anchor === undefined) {
    throw new Error(`Mapa sem âncora de Promessa: ${mapId}`);
  }

  return anchor + PROMISES.levelStep * level;
}

/**
 * Agravos que valem numa Promessa, já acumulados, na ordem em que entraram.
 *
 * A Promessa firstAggravationPromise traz o primeiro agravo da lista; cada
 * Promessa seguinte traz o próximo. Depois do último, o ciclo recomeça: o mesmo
 * agravo pode aparecer mais de uma vez (um degrau acima).
 *
 * @param promise Promessa escolhida.
 * @returns Lista de agravos, com repetição. Vazia nas Promessas 0 e 1.
 */
export function getPromiseAggravations(promise: number): PromiseAggravationDef[] {
  const count = Math.max(0, toPromise(promise) - PROMISES.firstAggravationPromise + 1);
  const { aggravations } = PROMISES;

  if (aggravations.length === 0) {
    return [];
  }

  return Array.from(
    { length: count },
    (_, index) => aggravations[index % aggravations.length] as PromiseAggravationDef,
  );
}

/**
 * Junta os agravos de uma Promessa aos modificadores da partida (o preparo).
 *
 * @param modifiers Modificadores de partida. Não são alterados.
 * @param promise Promessa escolhida.
 * @returns Modificadores novos. Sem agravo (Promessas 0 e 1), uma cópia igual.
 */
export function applyPromiseAggravations(
  modifiers: Readonly<RunModifiers>,
  promise: number,
): RunModifiers {
  return getPromiseAggravations(promise).reduce<RunModifiers>(
    (current, aggravation) => applyModifierChanges(current, aggravation.modifiers, 1),
    { ...modifiers },
  );
}

/**
 * Segundos até o Corpo-Seco chegar numa Promessa.
 *
 * @param promise Promessa escolhida.
 * @returns BALANCE.expeditionBossSeconds menos o adiantamento da Promessa (acima do fim
 *          da tabela, vale o último). Nunca menos que zero.
 */
export function getBossArrivalSeconds(promise: number): number {
  const table = PROMISES.bossEarlierSeconds;
  const index = Math.min(toPromise(promise), table.length - 1);
  const earlier = table[index] ?? 0;
  return Math.max(0, BALANCE.expeditionBossSeconds - earlier);
}


// =============================================================================
// =============================================================================
// R E C O M P E N S A S :   B Ô N U S   D E   S A Q U E   E   R A Í Z E S

/**
 * Multiplicador de Patacas e XP da bolsa com a Promessa cumprida.
 *
 * @param promise Promessa cumprida.
 * @returns 1 + lootBonusPerPromise × N (1 na Promessa 0).
 */
export function getPromiseLootMultiplier(promise: number): number {
  return 1 + PROMISES.lootBonusPerPromise * toPromise(promise);
}

/**
 * Raízes que uma Promessa rende na primeira vez que passa do recorde do mapa.
 *
 * Fórmula (N >= 1): rootsBase + piso((N − 1) ÷ rootsEvery). Promessa 0: nenhuma.
 *
 * @param promise Promessa cumprida.
 * @returns Raízes (1, 1, 1, 2, 2, 2, 3... com os valores de partida).
 */
export function getPromiseRootsReward(promise: number): number {
  const level = toPromise(promise);

  if (level < 1) {
    return 0;
  }

  return PROMISES.rootsBase + Math.floor((level - 1) / Math.max(1, PROMISES.rootsEvery));
}


// =============================================================================
// =============================================================================
// R E C O R D E   E   P R O M E S S A   L I B E R A D A

// Recordes de um jogo novo: todos os mapas sem Promessa cumprida
export function createPromiseRecords(): Record<string, PromiseRecord> {
  const records: Record<string, PromiseRecord> = {};

  for (const map of EXPEDITION_MAPS) {
    records[map.id] = { ...NO_RECORD };
  }
  return records;
}

// Recorde de um mapa. Mapa sem recorde salvo: nenhuma Promessa cumprida.
export function getPromiseRecord(state: GameState, mapId: string): PromiseRecord {
  return state.promiseRecords[mapId] ?? { ...NO_RECORD };
}

// Maior Promessa que dá para escolher num mapa: o recorde + 1 (só a 0 sem recorde)
export function getUnlockedPromise(state: GameState, mapId: string): number {
  return getPromiseRecord(state, mapId).best + 1;
}

// Dá para partir nesta Promessa: inteiro de 0 até a liberada do mapa
export function canChoosePromise(state: GameState, mapId: string, promise: number): boolean {
  return (
    Number.isInteger(promise) && promise >= 0 && promise <= getUnlockedPromise(state, mapId)
  );
}

// A Promessa foi cumprida: o Corpo-Seco caiu (em qualquer desfecho depois disso)
export function isPromiseFulfilled(bossDefeated: boolean): boolean {
  return bossDefeated;
}


// =============================================================================
// =============================================================================
// F E C H A R   A   P R O M E S S A   N A   V O L T A

// O que fechar a Promessa devolve
export interface PromiseSettlement {
  state: GameState;
  fulfilled: boolean;
  rootsEarned: number; // Raízes somadas a expeditionRoots
  isNewRecord: boolean; // a Promessa passou do recorde do mapa
}

/**
 * Fecha a Promessa de uma expedição que terminou: recorde e Raízes guardadas.
 *
 * Regras:
 *   - Sem o Corpo-Seco vencido, nada muda.
 *   - Cumprida acima do recorde: o recorde vira esta Promessa (com o instante e a
 *     edição) e, para N >= 1, getPromiseRootsReward(N) Raízes vão para expeditionRoots.
 *   - Cumprida igual ou abaixo do recorde: nada muda (o bônus de saque é da bolsa).
 *
 * @param state Estado do jogo. Não é alterado.
 * @param mapId Mapa da expedição.
 * @param promise Promessa da expedição.
 * @param bossDefeated Se o Corpo-Seco caiu.
 * @param timestamp Instante da volta, em ms (vira bestAt).
 * @returns Estado novo (ou o mesmo, sem mudança), se foi cumprida, as Raízes e se é recorde.
 */
export function settlePromise(
  state: GameState,
  mapId: string,
  promise: number,
  bossDefeated: boolean,
  timestamp: number,
): PromiseSettlement {
  const fulfilled = isPromiseFulfilled(bossDefeated);
  const level = toPromise(promise);
  const record = getPromiseRecord(state, mapId);

  if (!fulfilled || level <= record.best) {
    return { state, fulfilled, rootsEarned: 0, isNewRecord: false };
  }

  const rootsEarned = getPromiseRootsReward(level);
  const promiseRecords = {
    ...state.promiseRecords,
    [mapId]: { best: level, bestAt: timestamp, bestEdition: state.edition },
  };

  return {
    state: { ...state, promiseRecords, expeditionRoots: state.expeditionRoots + rootsEarned },
    fulfilled,
    rootsEarned,
    isNewRecord: true,
  };
}
