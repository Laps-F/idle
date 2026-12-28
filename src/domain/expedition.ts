/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expedition.ts
 * O que faz: as regras da expedição que ficam salvas: quem sai, partir,
 * guardar as visagens derrotadas na bolsa e voltar para a clareira com o
 * saque. O que acontece no mapa em tempo real fica em expeditionScene.ts.
 *
 * Regras da volta:
 *   - A bolsa nunca se perde: voltar pela passagem, cair ou fechar o jogo
 *     entregam tudo o que foi juntado.
 *   - Quem aguenta até o fim do tempo ganha expeditionCompletionBonus de
 *     visagens extras na bolsa (hoje, o dobro de visagens).
 *   - A bolsa também guarda os Rastros das pegadas pegas no mapa (addTrailsToLoot).
 *   - A entrega usa o saque próprio do mapa (rewardExpeditionBag, em
 *     expeditionLoot.ts): Patacas, XP para a comitiva, Oferendas e amuletos pela
 *     tabela de src/data/expeditionLoot.ts, e os Rastros da bolsa.
 *   - getTrailTargets e getSceneSetup dizem de quem as pegadas podem ser e o que
 *     a cena recebe para começar.
 *   - Promessas (04/12/2026, src/domain/expeditionPromises.ts): a expedição parte
 *     numa Promessa já liberada no mapa, pelo recorde ou pelo nível de partida de
 *     quem sai (getStartLevel). Ela decide o nível das visagens, os
 *     agravos e a hora do Corpo-Seco. Na volta, com o Corpo-Seco vencido, a bolsa
 *     inteira ganha o bônus da Promessa e o recorde do mapa (com as Raízes da
 *     primeira vitória) é atualizado. Sem o Corpo-Seco, a bolsa vem inteira, sem
 *     o bônus.
 *
 * Funções puras: recebem o estado e devolvem um estado novo. Ação recusada
 * devolve null.
 *
 * Mapa:
 *   1. Quem sai em expedição
 *   2. Partir
 *   3. Bolsa
 *   4. Volta para a clareira
 *
 * Quem fecha a expedição de fato (a store e o robô) chama closeExpedition, em
 * expeditionClose.ts, que tira da cena o que finishExpedition precisa e grava a
 * linha do Diário.
 */

import { BALANCE } from '../data/balance';
import { DUEL } from '../data/duel';
import { grantBondTrails } from './bonds';
import { getEncantado, getExpeditionMap, getZone, hasExpeditionMap } from './catalog';
import { getDayPhase, matchesClock } from './clock';
import { getAttackDamage, getAttackInterval, getExpeditionMaxHp } from './formulas';
import { getModifiers } from './modifiers';
import { getClearingReference } from './expeditionGuarantee';
import { rewardExpeditionBag } from './expeditionLoot';
import { getTeamBaseLevel } from './expeditionScaling';
import {
  getPreparationBagMultiplier,
  getRunModifiers,
  payPreparation,
} from './expeditionModifiers';
import {
  applyPromiseAggravations,
  canChoosePromise,
  getBossArrivalSeconds,
  getPromiseLevel,
  getPromiseLootMultiplier,
  getPromiseRecord,
  isPromiseFulfilled,
  settlePromise,
} from './expeditionPromises';
import { isTrailStillNeeded } from './rewards';
import type { SimulationOptions } from './rewards';
import type {
  ExpeditionFighter,
  ExpeditionLoot,
  ExpeditionOutcome,
  ExpeditionReport,
  GameState,
  MapKill,
  SceneSetup,
  TrailTarget,
} from './types';

// =============================================================================
// =============================================================================
// Q U E M   S A I   E M   E X P E D I Ç Ã O

/**
 * Os números de quem sai e reveza na expedição.
 *
 * Durante a expedição são os encantados que partiram (expedition.team). Fora
 * dela, é a comitiva (quem partiria agora), na ordem dela. Dano, velocidade e
 * crítico saem das mesmas fórmulas da clareira, com melhorias, sinergias,
 * amuletos e Raízes. A vida cresce com o nível do encantado (getExpeditionMaxHp).
 *
 * @param state Estado do jogo.
 * @param timestamp Instante atual em ms. Decide se valem as sinergias de dia ou de noite.
 * @returns Um por encantado, na ordem do revezamento. Vazio sem ninguém para sair.
 *
 * Caso de borda: quem não está mais no roster (salvamento estranho) fica de fora.
 */
export function getExpeditionFighters(state: GameState, timestamp: number): ExpeditionFighter[] {
  const ids = state.expedition?.team ?? state.party;
  const modifiers = getModifiers(state, getDayPhase(timestamp));

  return ids.flatMap((encantadoId) => {
    const owned = state.roster[encantadoId];

    if (owned === undefined) {
      return [];
    }

    const encantado = getEncantado(encantadoId);
    return [
      {
        encantadoId,
        // O nível de partida sai deste dano. O de chefe vai à parte, e só vale no Corpo-Seco
        damage: getAttackDamage(encantado, owned.level, modifiers, false, owned.bond),
        bossDamage: modifiers.bossDamage,
        attackInterval: getAttackInterval(encantado, modifiers),
        critChance: modifiers.critChance,
        maxHp: getExpeditionMaxHp(owned.level),
      },
    ];
  });
}

/**
 * Os números de quem entra em campo primeiro (o primeiro de getExpeditionFighters).
 *
 * @param state Estado do jogo.
 * @param timestamp Instante atual em ms.
 * @returns Os números, ou null sem ninguém para sair.
 */
export function getExpeditionFighter(
  state: GameState,
  timestamp: number,
): ExpeditionFighter | null {
  return getExpeditionFighters(state, timestamp)[0] ?? null;
}

/**
 * Nível de partida de quem sai (ou sairia agora, com a comitiva escolhida). É o mesmo que a
 * cena guarda em baseLevel ao começar.
 *
 * @param state Estado do jogo.
 * @param timestamp Instante em ms. Decide as sinergias de dia ou de noite.
 * @returns O nível, no mínimo 1.
 */
export function getStartLevel(state: GameState, timestamp: number): number {
  return getTeamBaseLevel(getExpeditionFighters(state, timestamp));
}


// =============================================================================
// =============================================================================
// P A R T I R

// Dá para partir: tem comitiva, não há expedição em andamento, o mapa existe e a Promessa
// está liberada nele para esta comitiva (padrão: Promessa 0, sempre liberada)
export function canStartExpedition(
  state: GameState,
  mapId: string,
  promise = 0,
  timestamp = state.lastSaveTimestamp,
): boolean {
  return (
    state.party.length > 0 &&
    state.expedition === null &&
    hasExpeditionMap(mapId) &&
    canChoosePromise(state, mapId, promise, getStartLevel(state, timestamp))
  );
}

/**
 * Parte em expedição com a comitiva inteira (revezamento) e, se pedido, um preparo.
 *
 * O primeiro da comitiva entra em campo; os outros esperam a vez. A clareira para
 * enquanto isso. O preparo é pago na hora, com Oferendas (src/domain/expeditionModifiers.ts).
 *
 * @param state Estado do jogo. Não é alterado.
 * @param mapId Mapa da expedição.
 * @param preparationId Preparo de src/data/expeditionPreparations.ts, ou null para nenhum.
 * @param promise Promessa da expedição (src/domain/expeditionPromises.ts). Padrão: 0.
 * @param timestamp Instante da partida, em ms, para o nível de partida, que libera Promessas
 *                  (getStartLevel). Padrão: o do último tick.
 * @returns Estado com a expedição em andamento, a bolsa vazia e as Oferendas do preparo
 *          descontadas, ou null se não der para partir (sem comitiva, já em expedição, mapa
 *          que não existe, Promessa ainda não liberada no mapa, preparo que não existe ou
 *          Oferendas de menos).
 */
export function startExpedition(
  state: GameState,
  mapId: string,
  preparationId: string | null = null,
  promise = 0,
  timestamp = state.lastSaveTimestamp,
): GameState | null {
  const encantadoId = state.party[0];

  if (!canStartExpedition(state, mapId, promise, timestamp) || encantadoId === undefined) {
    return null;
  }

  const paid = preparationId === null ? state : payPreparation(state, preparationId);

  if (paid === null) {
    return null;
  }

  const expedition = {
    mapId,
    encantadoId,
    team: [...state.party],
    loot: [],
    trails: {},
    bonds: {},
    preparationId,
    activeSeconds: 0,
    promise,
  };
  return { ...paid, expedition };
}


/**
 * O que a cena precisa para começar a expedição em andamento.
 *
 * @param state Estado com a expedição já em andamento (depois de startExpedition).
 * @param timestamp Instante da partida em ms. Decide sinergias de dia ou de noite e de
 *                  quem as pegadas podem ser (o Boitatá só à noite).
 * @returns Mapa, quem sai, de quem são as pegadas de pacto, se há pegadas de laço (há
 *          sempre que alguém sai), a chance de Rastro de quem sai, o que o preparo e os
 *          agravos da Promessa mudam na partida, o nível fixo da Promessa (null na 0) e a
 *          hora do Corpo-Seco. Null sem expedição em andamento.
 */
export function getSceneSetup(state: GameState, timestamp: number): SceneSetup | null {
  const { expedition } = state;

  if (expedition === null) {
    return null;
  }

  const fighters = getExpeditionFighters(state, timestamp);
  return {
    mapId: expedition.mapId,
    fighters,
    trailTargets: getTrailTargets(state, expedition.mapId, timestamp),
    bondFootprints: fighters.length > 0,
    trailChance: getModifiers(state, getDayPhase(timestamp)).trailChance,
    modifiers: applyPromiseAggravations(
      getRunModifiers(expedition.preparationId, expedition.mapId),
      expedition.promise,
    ),
    startLevel: getPromiseLevel(expedition.mapId, expedition.promise),
    bossArrivalSeconds: getBossArrivalSeconds(expedition.promise),
    promise: expedition.promise,
  };
}


// =============================================================================
// =============================================================================
// B O L S A

/**
 * Guarda na bolsa as visagens derrotadas no mapa.
 *
 * Visagens do mesmo tipo e do mesmo nível ficam numa linha só, com a contagem.
 *
 * @param state Estado do jogo. Não é alterado.
 * @param kills Visagens derrotadas no passo.
 * @returns Estado com a bolsa nova. Sem expedição ou sem derrotas, devolve o mesmo "state".
 */
export function addKillsToLoot(state: GameState, kills: readonly MapKill[]): GameState {
  const { expedition } = state;

  if (expedition === null || kills.length === 0) {
    return state;
  }

  const loot = kills.reduce<ExpeditionLoot[]>(addKill, expedition.loot);
  return { ...state, expedition: { ...expedition, loot } };
}

/**
 * Guarda na bolsa os Rastros das pegadas pegas no mapa.
 *
 * @param state Estado do jogo. Não é alterado.
 * @param encantadoIds Encantado de cada pegada pega no passo (um Rastro cada).
 * @returns Estado com a bolsa nova. Sem expedição ou sem pegadas, devolve o mesmo "state".
 */
export function addTrailsToLoot(state: GameState, encantadoIds: readonly string[]): GameState {
  const { expedition } = state;

  if (expedition === null || encantadoIds.length === 0) {
    return state;
  }

  const trails = { ...expedition.trails };

  for (const encantadoId of encantadoIds) {
    trails[encantadoId] = (trails[encantadoId] ?? 0) + 1;
  }

  return { ...state, expedition: { ...expedition, trails } };
}

/**
 * Guarda na bolsa os Rastros de laço das pegadas de laço pegas no mapa.
 *
 * @param state Estado do jogo. Não é alterado.
 * @param encantadoIds Quem estava em campo em cada pegada de laço pega no passo.
 * @returns Estado com a bolsa nova. Sem expedição ou sem pegadas, devolve o mesmo "state".
 */
export function addBondsToLoot(state: GameState, encantadoIds: readonly string[]): GameState {
  const { expedition } = state;

  if (expedition === null || encantadoIds.length === 0) {
    return state;
  }

  const bonds = { ...expedition.bonds };

  for (const encantadoId of encantadoIds) {
    bonds[encantadoId] = (bonds[encantadoId] ?? 0) + 1;
  }

  return { ...state, expedition: { ...expedition, bonds } };
}

// Quantos Rastros há na bolsa
export function countTrails(trails: Readonly<Record<string, number>>): number {
  return Object.values(trails).reduce((sum, amount) => sum + amount, 0);
}

/**
 * De quem as pegadas podem ser num mapa, e quantas ainda valem a pena.
 *
 * Entram os encantados da zona do mapa (encounters de src/data/zones.ts) que
 * ainda precisam de Rastro para o pacto e cuja hora (dia, noite, lua) bate com
 * "timestamp". Para cada um, o que falta para o pacto menos o que já está na
 * bolsa da expedição em andamento.
 *
 * @param state Estado do jogo.
 * @param mapId Mapa da expedição.
 * @param timestamp Instante em ms. Decide dia, noite e lua.
 * @returns Lista na ordem da zona. Vazia se ninguém precisa de Rastro agora.
 */
export function getTrailTargets(
  state: GameState,
  mapId: string,
  timestamp: number,
): TrailTarget[] {
  const zone = getZone(getExpeditionMap(mapId).zoneId);
  const inBag = state.expedition?.trails ?? {};

  return zone.encounters
    .filter((encounter) => matchesClock(encounter, timestamp))
    .filter((encounter) => isTrailStillNeeded(state, encounter.encantadoId))
    .map(({ encantadoId }) => ({
      encantadoId,
      remaining: getTrailsMissing(state, encantadoId) - (inBag[encantadoId] ?? 0),
    }))
    .filter((target) => target.remaining > 0);
}

// Rastros que ainda faltam para o pacto de um encantado (zero se já tem ou não precisa)
function getTrailsMissing(state: GameState, encantadoId: string): number {
  const pact = getEncantado(encantadoId).pact;
  return pact === null ? 0 : Math.max(0, pact.trailsNeeded - (state.trails[encantadoId] ?? 0));
}

// Quantas visagens há na bolsa
export function countLoot(loot: readonly ExpeditionLoot[]): number {
  return loot.reduce((sum, entry) => sum + entry.count, 0);
}

// Soma uma derrota na linha do mesmo tipo e nível, ou abre uma linha nova
function addKill(loot: ExpeditionLoot[], kill: MapKill): ExpeditionLoot[] {
  const index = loot.findIndex(
    (entry) => entry.enemyId === kill.enemyId && entry.level === kill.stage,
  );

  if (index === -1) {
    return [...loot, { enemyId: kill.enemyId, level: kill.stage, count: 1 }];
  }

  return loot.map((entry, position) =>
    position === index ? { ...entry, count: entry.count + 1 } : entry,
  );
}


// =============================================================================
// =============================================================================
// V O L T A   P A R A   A   C L A R E I R A

// O que a volta recebe além do estado, do desfecho e do tempo: o instante e o sorteio da
// entrega (SimulationOptions) e o que veio da cena para o relatório e a Promessa.
export interface FinishOptions extends SimulationOptions {
  fallen?: readonly string[]; // quem caiu no caminho. Padrão: ninguém.
  blessings?: Readonly<Record<string, number>>; // bênçãos (id -> vezes). Padrão: nenhuma.
  bossDefeated?: boolean; // o Corpo-Seco foi vencido (cumpre a Promessa). Padrão: não.
  // O Corpo-Seco caiu no Duelo: a bolsa rende DUEL.winBonus a mais, em qualquer Promessa.
  // Padrão: não.
  duelWon?: boolean;
  // Nível de partida de quem saiu (scene.baseLevel), para as Raízes. Padrão: o de quem saiu
  // agora, antes de receber o XP da bolsa.
  startLevel?: number;
}

/**
 * Termina a expedição e entrega a bolsa na clareira.
 *
 * Fórmula do bônus: com "concluida", entram piso(visagens × expeditionCompletionBonus)
 * visagens extras, repetindo a bolsa na ordem em que foi juntada.
 *
 * Garantia da clareira: a bolsa rende pelo menos as Patacas e o XP que a clareira
 * teria rendido em "seconds" (src/domain/expeditionGuarantee.ts), em qualquer
 * desfecho.
 *
 * Laços: os Rastros de laço da bolsa somam no laço de quem os pegou
 * (src/domain/bonds.ts). Não ganham bônus de conclusão.
 *
 * Promessa: com o Corpo-Seco vencido, as Patacas e o XP de toda a bolsa (também
 * as visagens de bônus) são multiplicados por getPromiseLootMultiplier, e o
 * recorde do mapa é atualizado (settlePromise: Raízes da primeira vitória acima
 * do recorde vão para expeditionRoots). Sem o Corpo-Seco, a bolsa vem sem o bônus.
 *
 * Duelo: com duelWon, a bolsa rende DUEL.winBonus a mais em Patacas e XP, também na Promessa 0 e
 * em qualquer desfecho. Fica no lugar das visagens que fugiram.
 *
 * Preparo: o bagMultiplier do preparo (Favo no toco) multiplica as Patacas e o XP de
 * toda a bolsa, em qualquer desfecho, por cima do bônus da Promessa. A garantia
 * continua sendo o piso, e o bônus de conclusão continua repetindo as visagens.
 *
 * Função pura: não altera "state".
 *
 * @param state Estado com a expedição em andamento. Não é alterado.
 * @param outcome Como a expedição terminou. Só "concluida" dá bônus.
 * @param seconds Quanto tempo a expedição andou, sem as pausas (relatório e garantia).
 * @param options Instante da entrega e sorteio das quedas (Oferendas, Rastros, amuletos), e o
 *                que veio da cena: quem caiu e as bênçãos (para o relatório) e se o chefe do
 *                fim foi vencido (cumpre a Promessa) e o nível de partida (Raízes da
 *                Promessa). Ver FinishOptions.
 * @returns Estado sem expedição, com o saque entregue, e o relatório da volta.
 *
 * Casos de borda: sem expedição em andamento, devolve o mesmo estado e relatório null.
 * Bolsa vazia termina a expedição com relatório zerado.
 */
export function finishExpedition(
  state: GameState,
  outcome: ExpeditionOutcome,
  seconds: number,
  options: FinishOptions,
): { state: GameState; report: ExpeditionReport | null } {
  const { expedition } = state;
  const {
    fallen = [],
    blessings = {},
    bossDefeated = false,
    duelWon = false,
    startLevel = getStartLevel(state, options.startTimestamp), // antes do XP da bolsa
    ...simulation
  } = options;

  if (expedition === null) {
    return { state, report: null };
  }

  const zoneId = getExpeditionMap(expedition.mapId).zoneId;
  const kills = expandLoot(expedition.loot, zoneId);
  const bonusCount =
    outcome === 'concluida' ? Math.floor(kills.length * BALANCE.expeditionCompletionBonus) : 0;
  const bonusKills = Array.from({ length: bonusCount }, (_, index) => kills[index % kills.length])
    .filter((kill): kill is MapKill => kill !== undefined);
  const allKills = [...kills, ...bonusKills];
  const reference = getClearingReference(state, seconds, options.startTimestamp);
  const fulfilled = isPromiseFulfilled(bossDefeated);
  const bag = {
    mapId: expedition.mapId,
    kills: allKills,
    trails: expedition.trails,
    floor: reference,
    teamSize: expedition.team.length,
    volumeKills: kills.length,
    lootMultiplier:
      getPreparationBagMultiplier(expedition.preparationId) *
      (fulfilled ? getPromiseLootMultiplier(expedition.promise) : 1) *
      (duelWon ? 1 + DUEL.winBonus : 1),
  };
  const result = rewardExpeditionBag(state, bag, simulation);
  const bonds = grantBondTrails(result.state, expedition.bonds);
  const settled = settlePromise(
    bonds.state,
    expedition.mapId,
    expedition.promise,
    bossDefeated,
    options.startTimestamp,
    startLevel,
  );

  return {
    state: { ...settled.state, expedition: null },
    report: {
      outcome,
      mapId: expedition.mapId,
      seconds,
      kills: kills.length,
      bonusKills: bonusKills.length,
      preparationId: expedition.preparationId,
      team: [...expedition.team],
      fallen: [...fallen],
      blessings: { ...blessings },
      bonds: bonds.granted,
      bossDefeated,
      promise: expedition.promise,
      promiseFulfilled: settled.fulfilled,
      rootsEarned: settled.rootsEarned,
      promiseRecord: getPromiseRecord(settled.state, expedition.mapId).best,
      bossGold: result.bossGold,
      summary: result.summary,
      clearingGold: reference.gold,
      clearingXp: reference.xp,
      guaranteeGold: result.guarantee.gold,
      guaranteeXp: result.guarantee.xp,
    },
  };
}

// Transforma as linhas da bolsa numa lista de derrotas, uma por visagem
function expandLoot(loot: readonly ExpeditionLoot[], zoneId: string): MapKill[] {
  return loot.flatMap((entry) =>
    Array.from({ length: entry.count }, () => ({
      enemyId: entry.enemyId,
      stage: entry.level,
      zoneId,
    })),
  );
}
