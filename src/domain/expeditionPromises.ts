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
 *   - Cada mapa tem a própria escada. Liberada = a maior entre o recorde + 1 (recorde
 *     -1: só a 0) e a liberada pelo nível: a maior Promessa cujo nível está até
 *     unlockLevelsBelow abaixo do nível de partida de quem sai (24/12/2026). Todas
 *     as de baixo também podem ser escolhidas.
 *   - Cumprida = o Corpo-Seco caiu, em qualquer desfecho depois disso.
 *   - O bônus de saque só vale com a Promessa cumprida.
 *   - Raízes: só para N >= 1, na primeira vez que N passa do recorde do mapa. O
 *     recorde salta para N, e as Promessas puladas não rendem Raízes.
 *     Promessa mais de easyRootsLevelsBelow níveis abaixo do nível de partida
 *     rende só easyRootsShare das Raízes da tabela (24/12/2026).
 *     Ficam em expeditionRoots (até 2 casas decimais) e se somam na próxima
 *     Rebrota (rebrota.ts).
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

// Casas decimais das Raízes da expedição: 2. Sem isso, 0,1 + 0,2 viraria 0,30000000000000004.
const ROOTS_PRECISION = 100;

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

/**
 * Raízes que cumprir uma Promessa num mapa guarda de fato, para quem saiu num nível.
 *
 * Fórmula: as da tabela (getPromiseRootsReward), vezes easyRootsShare quando o nível da
 * Promessa está mais de easyRootsLevelsBelow abaixo do nível de partida, com 2 casas.
 *
 * @param mapId Mapa da expedição.
 * @param promise Promessa cumprida, acima do recorde (quem confere é settlePromise).
 * @param startLevel Nível de partida de quem saiu, o da hora de partir (getTeamBaseLevel).
 * @returns Raízes, com até 2 casas decimais. Zero na Promessa 0.
 */
export function getPromiseRootsGain(mapId: string, promise: number, startLevel: number): number {
  const level = getPromiseLevel(mapId, promise);

  if (level === null) {
    return 0;
  }

  const isEasy = level < startLevel - PROMISES.easyRootsLevelsBelow;
  return roundRoots(getPromiseRootsReward(promise) * (isEasy ? PROMISES.easyRootsShare : 1));
}

// Raízes da expedição com até 2 casas decimais. Inteiro continua o mesmo inteiro.
export function roundRoots(amount: number): number {
  return Number.isInteger(amount)
    ? amount
    : Math.round(amount * ROOTS_PRECISION) / ROOTS_PRECISION;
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

/**
 * Maior Promessa de um mapa cujo nível não passa de um limite.
 *
 * @param mapId Mapa.
 * @param maxLevel Nível limite.
 * @returns A Promessa, ou 0 se nem a 1 couber no limite.
 *
 * Caso de borda: passo zero ou negativo, ou limite que não é número: 0.
 */
function getHighestPromiseUpTo(mapId: string, maxLevel: number): number {
  const anchor = getPromiseLevel(mapId, 1);

  if (anchor === null || !(PROMISES.levelStep > 0) || !Number.isFinite(maxLevel)) {
    return 0;
  }

  // anchor é o nível da Promessa 1
  return Math.max(0, 1 + Math.floor((maxLevel - anchor) / PROMISES.levelStep));
}

/**
 * Maior Promessa que dá para escolher num mapa.
 *
 * Fórmula: o maior entre recorde + 1 e a maior Promessa cujo nível está até
 * unlockLevelsBelow abaixo do nível de partida. Nível 32 sem recorde: Beira 9, Brejo 7.
 *
 * @param state Estado (só o recorde é lido).
 * @param mapId Mapa.
 * @param startLevel Nível de partida de quem sai (getStartLevel, em expedition.ts).
 * @returns A Promessa. Sem recorde e com a comitiva fraca, 0.
 */
export function getUnlockedPromise(state: GameState, mapId: string, startLevel: number): number {
  const byRecord = getPromiseRecord(state, mapId).best + 1;
  return Math.max(byRecord, getHighestPromiseUpTo(mapId, startLevel - PROMISES.unlockLevelsBelow));
}

/**
 * A Promessa em que o seletor da tela abre: a maior liberada, a menos que ela fique mais de
 * openLevelsAbove níveis acima de quem sai (depois da Rebrota). Aí, a maior que couber, ou a 0.
 *
 * @param state Estado (só o recorde é lido).
 * @param mapId Mapa.
 * @param startLevel Nível de partida de quem sai.
 * @returns Uma Promessa sempre liberada.
 */
export function getOpeningPromise(state: GameState, mapId: string, startLevel: number): number {
  return Math.min(
    getUnlockedPromise(state, mapId, startLevel),
    getHighestPromiseUpTo(mapId, startLevel + PROMISES.openLevelsAbove),
  );
}

// Dá para partir nesta Promessa: inteiro de 0 até a liberada do mapa para este nível de partida
export function canChoosePromise(
  state: GameState,
  mapId: string,
  promise: number,
  startLevel: number,
): boolean {
  return (
    Number.isInteger(promise) &&
    promise >= 0 &&
    promise <= getUnlockedPromise(state, mapId, startLevel)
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
  rootsEarned: number; // Raízes somadas a expeditionRoots (até 2 casas decimais)
  isNewRecord: boolean; // a Promessa passou do recorde do mapa
}

/**
 * Fecha a Promessa de uma expedição que terminou: recorde e Raízes guardadas.
 *
 * Regras:
 *   - Sem o Corpo-Seco vencido, nada muda.
 *   - Cumprida acima do recorde: o recorde vira esta Promessa (com o instante e a
 *     edição), mesmo pulando degraus, e, para N >= 1, getPromiseRootsGain Raízes vão para
 *     expeditionRoots.
 *   - Cumprida igual ou abaixo do recorde: nada muda (o bônus de saque é da bolsa).
 *
 * @param state Estado do jogo. Não é alterado.
 * @param mapId Mapa da expedição.
 * @param promise Promessa da expedição.
 * @param bossDefeated Se o Corpo-Seco caiu.
 * @param timestamp Instante da volta, em ms (vira bestAt).
 * @param startLevel Nível de partida da expedição que acabou, e não o de depois do XP da volta.
 * @returns Estado novo (ou o mesmo, sem mudança), se foi cumprida, as Raízes e se é recorde.
 */
export function settlePromise(
  state: GameState,
  mapId: string,
  promise: number,
  bossDefeated: boolean,
  timestamp: number,
  startLevel: number,
): PromiseSettlement {
  const fulfilled = isPromiseFulfilled(bossDefeated);
  const level = toPromise(promise);
  const record = getPromiseRecord(state, mapId);

  if (!fulfilled || level <= record.best) {
    return { state, fulfilled, rootsEarned: 0, isNewRecord: false };
  }

  const rootsEarned = getPromiseRootsGain(mapId, level, startLevel);
  const promiseRecords = {
    ...state.promiseRecords,
    [mapId]: { best: level, bestAt: timestamp, bestEdition: state.edition },
  };

  return {
    state: {
      ...state,
      promiseRecords,
      expeditionRoots: roundRoots(state.expeditionRoots + rootsEarned),
    },
    fulfilled,
    rootsEarned,
    isNewRecord: true,
  };
}
