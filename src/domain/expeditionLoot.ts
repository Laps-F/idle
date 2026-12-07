/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionLoot.ts
 * O que faz: transforma a bolsa da expedição em recompensas, pela tabela de
 * saque do mapa (src/data/expeditionLoot.ts). É o saque próprio da expedição,
 * separado das quedas da clareira.
 *
 * O que cada visagem da bolsa rende:
 *   - Patacas: fórmula da clareira no nível da visagem × goldMultiplier do mapa
 *     × fator do time (com a Bolsa de couro, sinergias, dons, amuletos e Raízes,
 *     como na clareira).
 *   - XP para toda a comitiva: fórmula da clareira no nível da visagem ×
 *     xpMultiplier do mapa × fator do time.
 *   - Nível do saque (Fatia 4, 07/12/2026): nas Patacas e no XP, só uma parte
 *     da subida das ondas conta. A bolsa conta a partir da visagem de nível
 *     mais baixo dela: nível do saque = mais baixo + (nível − mais baixo) ×
 *     expeditionWaveLootLevelShare. O amuleto usa o nível de verdade.
 *   - Regra de volume (Fatia 4): a visagem número i da bolsa (contando de 0,
 *     sem as de bônus) vale 1 ÷ (1 + i ÷ expeditionLootVolumeKills). Como a
 *     bolsa guarda as visagens agrupadas, cada uma recebe a média
 *     (getVolumeLootFactor), inclusive as de bônus. O total sempre cresce
 *     com mais visagens. Patacas e XP; não mexe nas quedas nem na garantia.
 *   - Fator do time: 1 + expeditionTeamLootBonus × (quem saiu − 1). Na clareira
 *     os três batem juntos e rendem cerca de três vezes; no mapa, um por vez.
 *     Sem o fator, sair com a comitiva inteira valeria menos que sair sozinho.
 *   - Bônus da Promessa cumprida e do preparo (lootMultiplier da bolsa, o produto
 *     dos dois, montado em finishExpedition): multiplica as Patacas e o XP de cada
 *     visagem. Não mexe nas quedas nem na garantia.
 *   - Oferendas: a tabela "drops" do mapa, para qualquer visagem.
 *   - Amuleto: a chance "amuletChance" do mapa, com a força do nível da visagem.
 *   - Rastros: não vêm das visagens. Vêm das pegadas pegas no chão
 *     (src/domain/expeditionFootprints.ts), guardadas na bolsa e entregues aqui,
 *     sem passar do que o pacto pede.
 *   - A compra automática de melhorias roda depois de cada visagem.
 *
 * As peças de recompensa (Patacas, XP e nível, Oferenda, Rastro, amuleto) são
 * as de src/domain/rewards.ts, as mesmas da clareira.
 *
 * Função pura: não altera o estado recebido.
 *
 * Mapa:
 *   1. Entrega da bolsa
 */

import { BALANCE } from '../data/balance';
import { getEnemy, getExpeditionLoot, getZone, hasZone } from './catalog';
import { getGoldReward, getXpReward } from './formulas';
import {
  createRewardContext,
  getCurrentModifiers,
  grantGold,
  grantKill,
  grantTrail,
  grantXpToParty,
  isTrailStillNeeded,
  rollAmulet,
  rollItemDrops,
  runAutoBuy,
  toResult,
} from './rewards';
import type { RewardContext, SimulationOptions } from './rewards';
import { createEmptySummary } from './state';
import type { ExpeditionLootDef, GameState, MapKill, SimulationResult } from './types';

// =============================================================================
// =============================================================================
// E N T R E G A   D A   B O L S A

// O que a bolsa entrega: as visagens (com as de bônus), os Rastros das pegadas e o piso
export interface ExpeditionBag {
  mapId: string;
  kills: readonly MapKill[];
  trails: Readonly<Record<string, number>>;
  floor?: { gold: number; xp: number }; // garantia da clareira. Ausente: nenhum piso.
  teamSize?: number; // quantos saíram (fator do time). Ausente: 1.
  // Visagens que caíram de verdade, sem as de bônus (regra de volume). Ausente: kills.length.
  volumeKills?: number;
  // Bônus da Promessa cumprida vezes o do preparo (Favo no toco), nas Patacas e no XP de cada
  // visagem. Ausente: 1.
  lootMultiplier?: number;
}

// Resultado da entrega, com o que a garantia pagou e as Patacas que vieram do chefe
export interface ExpeditionBagResult extends SimulationResult {
  guarantee: { gold: number; xp: number };
  bossGold: number; // Patacas do chefe na bolsa (com o bônus da Promessa, sem a garantia)
}

/**
 * Entrega a bolsa de uma expedição: as visagens pela tabela de saque do mapa e
 * os Rastros das pegadas.
 *
 * Função pura: não altera "state". Não mexe no combate de estágios, no estágio
 * atual nem na contagem até o chefe.
 *
 * @param state Estado de partida. Não é alterado.
 * @param bag Mapa (precisa ter saque em src/data/expeditionLoot.ts), visagens na
 *            ordem em que caíram (com as de bônus, se houver) e Rastros por encantado.
 * @param options Instante da entrega e sorteio.
 * @returns Estado novo, resumo do que rendeu e os eventos (se pedidos).
 * @throws Error se o mapa não tiver saque (o teste de dados impede).
 *
 * Garantia: com "floor", se as Patacas ou o XP da bolsa ficarem abaixo do piso,
 * a diferença é paga no fim (src/domain/expeditionGuarantee.ts).
 *
 * Casos de borda: bolsa vazia e sem piso devolve o mesmo "state" recebido, com o
 * resumo zerado. Rastro de quem já fechou o pacto ou já juntou o bastante não é
 * entregue. Todas as visagens usam o mesmo instante.
 */
export function rewardExpeditionBag(
  state: GameState,
  bag: ExpeditionBag,
  options: SimulationOptions,
): ExpeditionBagResult {
  const hasTrails = Object.values(bag.trails).some((amount) => amount > 0);
  const floor = bag.floor ?? { gold: 0, xp: 0 };
  const hasFloor = floor.gold > 0 || floor.xp > 0;

  if (bag.kills.length === 0 && !hasTrails && !hasFloor) {
    return {
      state,
      summary: createEmptySummary(),
      events: [],
      guarantee: { gold: 0, xp: 0 },
      bossGold: 0,
    };
  }

  const loot = getExpeditionLoot(bag.mapId);
  const context = createRewardContext(state, options);
  const lootFactor =
    getTeamLootFactor(bag.teamSize ?? 1) *
    getBagLootMultiplier(bag) *
    getVolumeLootFactor(bag.volumeKills ?? bag.kills.length);
  const lowestLevel = getLowestBagLevel(bag.kills);

  let bossGold = 0;

  for (const kill of bag.kills) {
    const lootLevel = getExpeditionLootLevel(kill.stage, lowestLevel);
    bossGold += grantExpeditionKill(context, loot, kill, lootLevel, lootFactor);
  }
  grantBagTrails(context, bag.trails);
  const guarantee = payGuarantee(context, floor);

  return { ...toResult(context), guarantee, bossGold };
}

// Fator do time: 1 com um só, e expeditionTeamLootBonus a mais por encantado a mais
export function getTeamLootFactor(teamSize: number): number {
  return 1 + BALANCE.expeditionTeamLootBonus * Math.max(0, Math.floor(teamSize) - 1);
}

/**
 * Regra de volume: quanto cada visagem da bolsa rende, em média, com "kills" visagens nela.
 *
 * A visagem número i (contando de 0) vale 1 ÷ (1 + i ÷ N), com N = expeditionLootVolumeKills.
 * O fator é a média dessas parcelas. "kills × fator" (o total) sempre cresce com mais visagens,
 * mas cada uma a mais acrescenta menos que a anterior.
 *
 * @param kills Visagens que caíram (sem as de bônus de quem chega ao fim).
 * @returns Fator de 0 a 1. Sem visagem ou com N <= 0 (regra desligada): 1.
 */
export function getVolumeLootFactor(kills: number): number {
  const count = Math.max(0, Math.floor(kills));
  const halfAt = BALANCE.expeditionLootVolumeKills;

  if (count === 0 || !(halfAt > 0)) {
    return 1;
  }

  let total = 0;
  for (let index = 0; index < count; index += 1) {
    total += 1 / (1 + index / halfAt);
  }
  return total / count;
}

/**
 * Nível que vale no saque (Patacas e XP) de uma visagem da bolsa.
 *
 * Só a parte expeditionWaveLootLevelShare da subida das ondas conta: com 0,5, uma visagem 4
 * níveis acima da mais baixa da bolsa rende como se estivesse 2 acima.
 *
 * @param level Nível da visagem.
 * @param lowestLevel Nível da visagem mais baixa da bolsa (o começo das ondas).
 * @returns Nível do saque. Nunca abaixo de "lowestLevel" nem acima de "level".
 */
export function getExpeditionLootLevel(level: number, lowestLevel: number): number {
  const share = Math.min(1, Math.max(0, BALANCE.expeditionWaveLootLevelShare));
  const base = Math.min(level, lowestLevel);
  return base + (level - base) * share;
}

// Nível da visagem mais baixa da bolsa (0 com a bolsa vazia; aí não há visagem para contar)
function getLowestBagLevel(kills: readonly MapKill[]): number {
  return kills.reduce((lowest, kill) => Math.min(lowest, kill.stage), kills[0]?.stage ?? 0);
}

// Bônus da bolsa (Promessa e preparo): número positivo, ou 1 (ausente ou inválido)
function getBagLootMultiplier(bag: ExpeditionBag): number {
  const multiplier = bag.lootMultiplier ?? 1;
  return Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
}

// O que faltou para o piso: Patacas e XP pagos de uma vez, depois da bolsa
function payGuarantee(
  context: RewardContext,
  floor: { gold: number; xp: number },
): { gold: number; xp: number } {
  const gold = Math.max(0, floor.gold - context.summary.gold);
  const xp = Math.max(0, floor.xp - context.summary.xp);

  if (gold > 0) {
    grantGold(context, gold);
  }
  if (xp > 0) {
    context.summary.xp += xp;
    grantXpToParty(context, xp);
  }

  return { gold, xp };
}

// Os Rastros das pegadas, um por um, sem passar do que o pacto pede
function grantBagTrails(context: RewardContext, trails: Readonly<Record<string, number>>): void {
  for (const [encantadoId, amount] of Object.entries(trails)) {
    for (let count = 0; count < amount; count += 1) {
      if (isTrailStillNeeded(context.draft, encantadoId)) {
        grantTrail(context, encantadoId);
      }
    }
  }
}

// Tudo que uma visagem da bolsa rende, na ordem descrita no cabeçalho.
// Devolve as Patacas dela se for o chefe (zero nas outras), para o Diário.
function grantExpeditionKill(
  context: RewardContext,
  loot: ExpeditionLootDef,
  kill: MapKill,
  lootLevel: number, // nível que vale nas Patacas e no XP (getExpeditionLootLevel)
  lootFactor: number, // fator do time × bônus da bolsa × fator de volume
): number {
  const modifiers = getCurrentModifiers(context);
  const enemy = getEnemy(kill.enemyId);
  const isBoss = hasZone(kill.zoneId) && getZone(kill.zoneId).bossId === kill.enemyId;
  const goldBase = getGoldReward(lootLevel, enemy, isBoss, modifiers.gold);
  const gold = goldBase * loot.goldMultiplier * lootFactor;
  const xp = getXpReward(lootLevel, enemy, isBoss) * loot.xpMultiplier * lootFactor;

  grantKill(context, enemy.id, isBoss, gold, xp);
  rollItemDrops(context, loot.drops, modifiers);

  // O chefe do fim deixa também as quedas dele e sempre um amuleto
  if (isBoss) {
    rollItemDrops(context, enemy.drops, modifiers);
  }
  rollAmulet(context, kill.stage, isBoss, modifiers, isBoss ? 1 : loot.amuletChance);
  runAutoBuy(context);
  return isBoss ? gold : 0;
}
