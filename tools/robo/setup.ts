/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/setup.ts
 * O que faz: monta os jogos de partida do robô de testes. Um jogo "cresce"
 * na clareira por alguns minutos comprando toda melhoria que der (como a
 * calibragem antiga), e depois recebe a comitiva pedida, no mesmo nível, e as
 * Oferendas do preparo escolhido. Para jogar uma Promessa acima da 0, o
 * recorde dos mapas é forçado para a Promessa de baixo (withPromiseRecord): a
 * Promessa pedida fica liberada e, se cumprida, rende as Raízes da primeira vez.
 *
 * Só entra comitiva que existe no jogo: a pessoa escolhe um inicial só (Saci,
 * Iara ou Curupira) e os outros vêm por pacto. Comitiva com dois iniciais é
 * recusada, e também encantado repetido ou gente demais (checkParty). Até
 * 24/12/2026 o "trio" era Saci, Iara e Curupira, que ninguém consegue montar.
 *
 * Tudo com sorteio fixo (seed) e relógio fixo: o mesmo pedido dá sempre o
 * mesmo jogo.
 *
 * Mapa:
 *   1. Constantes
 *   2. Jogo crescido na clareira
 *   3. Comitiva e preparo
 *   4. Promessa
 */

import { BALANCE } from '../../src/data/balance';
import { UPGRADES } from '../../src/data/upgrades';
import { buyUpgrade, chooseStarter } from '../../src/domain/actions';
import { getEncantado, getExpeditionPreparation, hasEncantado } from '../../src/domain/catalog';
import { getPromiseRecord } from '../../src/domain/expeditionPromises';
import { advanceSimulation } from '../../src/domain/simulation';
import { createInitialState } from '../../src/domain/state';
import type { GameState } from '../../src/domain/types';
import { createSeededRandom } from '../../src/utils/random';

// =============================================================================
// =============================================================================
// C O N S T A N T E S

// De dia, para o Boitatá não entrar nas pegadas (o mesmo instante da calibragem antiga)
export const SETUP_START = Date.UTC(2026, 10, 26, 15, 0, 0);
const SETUP_SEED = 11;
const MS_PER_SECOND = 1000;

// Comitivas com nome curto, para a linha de comando. Cada uma tem um inicial só, como no jogo.
export const NAMED_PARTIES: Record<string, string[]> = {
  solo: ['saci'],
  dupla: ['saci', 'caipora'],
  trio: ['saci', 'caipora', 'boitata'],
};

const grownCache = new Map<number, { state: GameState; now: number }>();


// =============================================================================
// =============================================================================
// J O G O   C R E S C I D O   N A   C L A R E I R A

/**
 * Jogo com o Saci depois de "minutes" de clareira, comprando toda melhoria que der.
 * O resultado fica guardado: pedir os mesmos minutos de novo é imediato.
 *
 * @param minutes Minutos de clareira (0: jogo recém-começado).
 * @returns Estado e o instante em que a clareira parou.
 */
export function growGame(minutes: number): { state: GameState; now: number } {
  const cached = grownCache.get(minutes);

  if (cached !== undefined) {
    return cached;
  }

  const random = createSeededRandom(SETUP_SEED);
  let now = SETUP_START;
  let state = chooseStarter(createInitialState(now, random), 'saci');

  if (state === null) {
    throw new Error('O Saci deveria ser um encantado inicial.');
  }

  for (let second = 0; second < minutes * 60; second += 1) {
    state = advanceSimulation(state, 1, { random, startTimestamp: now }).state;
    now += MS_PER_SECOND;
    state = buyEverything(state);
  }

  const grown = { state, now };
  grownCache.set(minutes, grown);
  return grown;
}

// Compra melhorias até não dar mais
function buyEverything(state: GameState): GameState {
  let current = state;
  let hasBought = true;

  while (hasBought) {
    hasBought = false;
    for (const upgrade of UPGRADES) {
      const next = buyUpgrade(current, upgrade.id);
      if (next !== null) {
        current = next;
        hasBought = true;
      }
    }
  }
  return current;
}


// =============================================================================
// =============================================================================
// C O M I T I V A   E   P R E P A R O

/**
 * Confere se a comitiva pode existir no jogo.
 *
 * @param party Ids na ordem do revezamento.
 * @throws Error com comitiva vazia, maior que BALANCE.maxPartySize, com encantado que não
 *         existe, repetido, ou com mais de um inicial (a pessoa escolhe um só ao começar:
 *         chooseStarter, em src/domain/actions.ts).
 */
export function checkParty(party: readonly string[]): void {
  if (party.length === 0) {
    throw new Error('A comitiva precisa de pelo menos um encantado.');
  }

  const unknown = party.find((id) => !hasEncantado(id));
  if (unknown !== undefined) {
    throw new Error(`Encantado "${unknown}" não existe em src/data/encantados.ts.`);
  }

  const repeated = party.find((id, index) => party.indexOf(id) !== index);
  if (repeated !== undefined) {
    throw new Error(
      `A comitiva "${party.join('+')}" repete ${getEncantado(repeated).name}: cada encantado ` +
        'entra uma vez só.',
    );
  }

  if (party.length > BALANCE.maxPartySize) {
    throw new Error(
      `A comitiva "${party.join('+')}" tem ${party.length} encantados. No jogo cabem até ` +
        `${BALANCE.maxPartySize}.`,
    );
  }

  const starters = party.map((id) => getEncantado(id)).filter((item) => item.isStarter);
  if (starters.length > 1) {
    const names = starters.map((item) => item.name).join(' e ');
    throw new Error(
      `A comitiva "${party.join('+')}" não existe no jogo: ${names} são iniciais, e a pessoa ` +
        'escolhe um só. Use um inicial e complete com caipora e boitata.',
    );
  }
}

/**
 * Põe a comitiva pedida, todos no nível do primeiro encantado do jogo.
 *
 * @param state Jogo crescido.
 * @param party Ids na ordem do revezamento (o primeiro entra em campo).
 * @returns Jogo com quem faltava no elenco e a comitiva trocada.
 * @throws Error com comitiva que não existe no jogo (checkParty).
 */
export function withParty(state: GameState, party: readonly string[]): GameState {
  checkParty(party);

  const level = Math.max(...Object.values(state.roster).map((owned) => owned.level), 1);
  const roster = { ...state.roster };

  for (const id of party) {
    roster[id] = roster[id] ?? { id: getEncantado(id).id, level, xp: 0, bond: 0 };
  }

  return { ...state, roster, party: [...party] };
}

/**
 * Dá as Oferendas que o preparo pede, para o robô poder pagar ao partir.
 *
 * @param state Jogo.
 * @param preparationId Preparo de src/data/expeditionPreparations.ts, ou null.
 * @returns Jogo com as Oferendas somadas ao inventário (o mesmo jogo sem preparo).
 */
export function withPreparationCost(state: GameState, preparationId: string | null): GameState {
  if (preparationId === null) {
    return state;
  }

  const inventory = { ...state.inventory };
  for (const [itemId, amount] of Object.entries(getExpeditionPreparation(preparationId).cost)) {
    inventory[itemId] = (inventory[itemId] ?? 0) + amount;
  }
  return { ...state, inventory };
}

// Laço de cada encantado do elenco (para o perfil que aperta laços)
export function readBondLevels(state: GameState): Record<string, number> {
  return Object.fromEntries(Object.entries(state.roster).map(([id, owned]) => [id, owned.bond]));
}


// =============================================================================
// =============================================================================
// P R O M E S S A

/**
 * Força o recorde dos mapas para que a Promessa pedida fique liberada.
 *
 * Regra: liberada = a maior entre o recorde + 1 e a que o nível de partida libera
 * (getUnlockedPromise, em src/domain/expeditionPromises.ts). Para a Promessa N valer com
 * qualquer comitiva, também a fraca, o recorde de cada mapa vira N − 1, como se a pessoa já
 * tivesse cumprido a escada até ali. Recorde que já é maior fica como está. Assim a
 * partida mede também as Raízes da primeira vez (só quando N passa do recorde).
 *
 * @param state Jogo.
 * @param mapIds Mapas que recebem o recorde.
 * @param promise Promessa que o robô vai jogar.
 * @param timestamp Instante gravado no recorde forçado, em ms.
 * @returns Jogo com os recordes forçados (o mesmo jogo na Promessa 0).
 * @throws Error com Promessa negativa ou que não é inteira.
 */
export function withPromiseRecord(
  state: GameState,
  mapIds: readonly string[],
  promise: number,
  timestamp: number,
): GameState {
  if (!Number.isInteger(promise) || promise < 0) {
    throw new Error(`A Promessa precisa ser um número inteiro a partir de 0 (veio ${promise}).`);
  }
  if (promise === 0) {
    return state;
  }

  const promiseRecords = { ...state.promiseRecords };

  for (const mapId of mapIds) {
    if (getPromiseRecord(state, mapId).best < promise - 1) {
      promiseRecords[mapId] = {
        best: promise - 1,
        bestAt: timestamp,
        bestEdition: state.edition,
      };
    }
  }
  return { ...state, promiseRecords };
}
