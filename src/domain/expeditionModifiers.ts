/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionModifiers.ts
 * O que faz: os preparos da expedição e o objeto único que diz o que muda numa
 * partida (RunModifiers). O preparo e os agravos da Promessa
 * (src/domain/expeditionPromises.ts) mudam a partida antes de partir; as bênçãos
 * (src/domain/expeditionBlessings.ts), durante. Tudo passa por
 * applyModifierChanges, sem mexer na cena.
 *
 * Multiplicadores e somas: quase todos os campos de RunModifiers são
 * multiplicadores (1 é normal) e se juntam multiplicando. Os de
 * ADDITIVE_RUN_MODIFIERS (projéteis a mais, cura por visagem) são somas (0 é
 * normal) e se juntam somando.
 *
 * O mapa também muda a partida (Fatia 3, 07/12/2026): os modificadores do mapa
 * (ExpeditionMapDef.modifiers) entram em getRunModifiers junto com os do preparo.
 *
 * Regras dos preparos (decididas em 26/11/2026, Caminho 1):
 *   - Uma expedição usa no máximo um preparo, escolhido antes de partir.
 *   - O custo em Oferendas é pago ao partir e não volta.
 *   - Sem Oferendas bastantes, o preparo não pode ser escolhido.
 *   - Um preparo pode multiplicar a bolsa na volta (bagMultiplier, só o Favo no
 *     toco hoje), por cima do bônus da Promessa (getPreparationBagMultiplier).
 *
 * Funções puras, sem estado.
 *
 * Mapa:
 *   1. Modificadores da partida (preparo e bênçãos)
 *   2. Preparos: custo e pagamento
 */

import {
  getExpeditionMap,
  getExpeditionPreparation,
  hasExpeditionMap,
  hasExpeditionPreparation,
} from './catalog';
import type { GameState, RunModifiers } from './types';

// =============================================================================
// =============================================================================
// M O D I F I C A D O R E S   D A   P A R T I D A

// Partida sem nada que mude: multiplicadores em 1, somas em 0
export const NEUTRAL_RUN_MODIFIERS: Readonly<RunModifiers> = Object.freeze({
  playerSpeed: 1,
  specialDamage: 1,
  specialCooldown: 1,
  spawnRate: 1,
  maxEnemies: 1,
  footprintRate: 1,
  damageTaken: 1,
  attackDamage: 1,
  attackSpeed: 1,
  attackRange: 1,
  pickupRange: 1,
  enemyBehaviorRate: 1,
  extraProjectiles: 0,
  healOnKill: 0,
});

// Campos que se juntam somando. Todos os outros se juntam multiplicando.
export const ADDITIVE_RUN_MODIFIERS: ReadonlySet<keyof RunModifiers> = new Set([
  'extraProjectiles',
  'healOnKill',
]);

/**
 * Modificadores de uma partida que começa no mapa e com o preparo escolhidos.
 *
 * O mapa entra primeiro e o preparo por cima (como são multiplicadores, a ordem
 * não muda o resultado). Os agravos da Promessa e as bênçãos entram depois, em
 * applyPromiseAggravations e getBlessedModifiers.
 *
 * @param preparationId Preparo pago ao partir (src/data/expeditionPreparations.ts), ou null.
 * @param mapId Mapa da partida (src/data/world.ts). Ausente ou que não existe: nada do mapa.
 * @returns Modificadores novos. Sem mapa e sem preparo (ou com ids que não existem), tudo
 *          normal.
 */
export function getRunModifiers(preparationId: string | null, mapId?: string): RunModifiers {
  let modifiers: RunModifiers = { ...NEUTRAL_RUN_MODIFIERS };

  if (mapId !== undefined && hasExpeditionMap(mapId)) {
    modifiers = applyModifierChanges(modifiers, getExpeditionMap(mapId).modifiers ?? {}, 1);
  }
  if (preparationId === null || !hasExpeditionPreparation(preparationId)) {
    return modifiers;
  }

  return applyModifierChanges(modifiers, getExpeditionPreparation(preparationId).modifiers, 1);
}

/**
 * Quanto o preparo multiplica as Patacas e o XP de cada visagem da bolsa na volta.
 *
 * @param preparationId Preparo da expedição, ou null.
 * @returns O bagMultiplier do preparo. Sem preparo, com um que não existe ou sem o campo: 1.
 */
export function getPreparationBagMultiplier(preparationId: string | null): number {
  if (preparationId === null || !hasExpeditionPreparation(preparationId)) {
    return 1;
  }
  return getExpeditionPreparation(preparationId).bagMultiplier ?? 1;
}

/**
 * Junta mudanças aos modificadores, uma ou mais vezes.
 *
 * Multiplicadores: valor × mudança^vezes. Somas: valor + mudança × vezes.
 * Campo que não aparece em "changes" fica como está.
 *
 * Função pura: não altera "base" nem "changes".
 *
 * @param base Modificadores de partida.
 * @param changes O que muda a cada vez (o de um preparo ou de uma bênção).
 * @param times Quantas vezes aplicar (as vezes que uma bênção foi escolhida). Zero: nada muda.
 * @returns Modificadores novos.
 */
export function applyModifierChanges(
  base: Readonly<RunModifiers>,
  changes: Readonly<Partial<RunModifiers>>,
  times: number,
): RunModifiers {
  const modifiers: RunModifiers = { ...base };

  for (const key of Object.keys(modifiers) as (keyof RunModifiers)[]) {
    const change = changes[key];

    if (change === undefined) {
      continue;
    }

    modifiers[key] = ADDITIVE_RUN_MODIFIERS.has(key)
      ? modifiers[key] + change * times
      : modifiers[key] * change ** times;
  }

  return modifiers;
}


// =============================================================================
// =============================================================================
// P R E P A R O S :   C U S T O   E   P A G A M E N T O

// Dá para pagar o preparo com as Oferendas guardadas. Preparo que não existe: não.
export function canAffordPreparation(state: GameState, preparationId: string): boolean {
  if (!hasExpeditionPreparation(preparationId)) {
    return false;
  }

  const { cost } = getExpeditionPreparation(preparationId);
  return Object.entries(cost).every(([itemId, amount]) => (state.inventory[itemId] ?? 0) >= amount);
}

/**
 * Paga o preparo: tira as Oferendas do inventário.
 *
 * @param state Estado do jogo. Não é alterado.
 * @param preparationId Preparo escolhido.
 * @returns Estado com as Oferendas descontadas, ou null se não der para pagar
 *          (preparo que não existe ou Oferendas de menos).
 */
export function payPreparation(state: GameState, preparationId: string): GameState | null {
  if (!canAffordPreparation(state, preparationId)) {
    return null;
  }

  const inventory = { ...state.inventory };

  for (const [itemId, amount] of Object.entries(getExpeditionPreparation(preparationId).cost)) {
    inventory[itemId] = (inventory[itemId] ?? 0) - amount;
  }

  return { ...state, inventory };
}
