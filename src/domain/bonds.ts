/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/bonds.ts
 * O que faz: as regras dos laços. Rastros juntados depois do pacto (pelas
 * pegadas de laço da expedição) apertam o laço com o encantado. O nível do laço
 * sai do total de Rastros de laço (OwnedEncantado.bond) e dá um bônus pessoal
 * de dano e, nos marcos, um título, uma quadra e um bônus de origem para toda a
 * clareira. Implementado em 01/12/2026 (claude/design-lacos.md, no projeto).
 *
 * Regras:
 *   - Total para o nível n = costPerLevel × n × (n + 1) ÷ 2. Sem teto.
 *   - Bônus pessoal: dano do próprio encantado × (1 + damagePerLevel × nível),
 *     na clareira e na expedição (entra por getAttackDamage).
 *   - Bônus de origem: o do último marco alcançado, no atributo da sinergia da
 *     origem do encantado. Vale para quem foi conquistado, esteja ou não na
 *     comitiva. Encantados da mesma origem somam.
 *   - O laço fica na Rebrota (src/domain/rebrota.ts guarda o "bond").
 *
 * Pureza: todas as funções são puras.
 *
 * Mapa:
 *   1. Nível
 *   2. Marcos
 *   3. Bônus
 *   4. Entrega
 */

import { BOND, BOND_FEMININE, BOND_MILESTONES, BOND_VERSES } from '../data/bonds';
import { SYNERGIES } from '../data/synergies';
import { getEncantado, hasEncantado } from './catalog';
import type { BondMilestoneDef, GameState, StatBonuses } from './types';

// =============================================================================
// =============================================================================
// N Í V E L

// Rastros de laço no total para chegar ao nível pedido (zero no nível 0)
export function getBondTotalForLevel(level: number): number {
  const safeLevel = Math.max(0, Math.floor(level));
  return (BOND.costPerLevel * safeLevel * (safeLevel + 1)) / 2;
}

/**
 * Nível do laço a partir do total de Rastros de laço.
 *
 * @param bond Rastros de laço juntados. Negativo ou que não é número vale zero.
 * @returns Maior nível cujo total cabe em "bond". Zero antes do primeiro.
 */
export function getBondLevel(bond: number): number {
  if (!(bond > 0) || !(BOND.costPerLevel > 0)) {
    return 0;
  }

  // Conta pela fórmula fechada e corrige o arredondamento olhando os vizinhos
  let level = Math.floor((Math.sqrt(1 + (8 * bond) / BOND.costPerLevel) - 1) / 2);

  while (getBondTotalForLevel(level + 1) <= bond) {
    level += 1;
  }
  while (level > 0 && getBondTotalForLevel(level) > bond) {
    level -= 1;
  }

  return level;
}

/**
 * Onde o laço está: nível, quanto já entrou no próximo nível e quanto ele pede.
 *
 * @param bond Rastros de laço juntados.
 * @returns level, into (Rastros já juntados rumo ao próximo nível) e needed (quanto o
 *          próximo nível pede no total, a partir do atual).
 */
export function getBondProgress(bond: number): { level: number; into: number; needed: number } {
  const level = getBondLevel(bond);
  const start = getBondTotalForLevel(level);
  return {
    level,
    into: Math.max(0, Math.floor(bond) - start),
    needed: getBondTotalForLevel(level + 1) - start,
  };
}


// =============================================================================
// =============================================================================
// M A R C O S

// Último marco alcançado no nível pedido, ou null antes do primeiro
export function getBondMilestone(level: number): BondMilestoneDef | null {
  let reached: BondMilestoneDef | null = null;

  for (const milestone of BOND_MILESTONES) {
    if (level >= milestone.level) {
      reached = milestone;
    }
  }

  return reached;
}

// Próximo marco depois do nível pedido, ou null depois do último
export function getNextBondMilestone(level: number): BondMilestoneDef | null {
  return BOND_MILESTONES.find((milestone) => milestone.level > level) ?? null;
}

// Título do marco para o encantado (no feminino para os de BOND_FEMININE)
export function getBondTitle(encantadoId: string, milestone: BondMilestoneDef): string {
  return BOND_FEMININE.includes(encantadoId) ? milestone.titleFeminine : milestone.title;
}

/**
 * Quadras do laço já liberadas para um encantado, na ordem dos marcos.
 *
 * @param encantadoId Encantado.
 * @param level Nível do laço.
 * @returns Uma quadra por marco alcançado. Vazia se o encantado não tiver quadras.
 */
export function getUnlockedBondVerses(encantadoId: string, level: number): string[] {
  const verses = BOND_VERSES[encantadoId] ?? [];
  return BOND_MILESTONES.flatMap((milestone, index) => {
    const verse = verses[index];
    return level >= milestone.level && verse !== undefined ? [verse] : [];
  });
}


// =============================================================================
// =============================================================================
// B Ô N U S

// Multiplicador de dano pessoal pelo laço: 1 + damagePerLevel × nível
export function getBondDamageMultiplier(bond: number): number {
  return 1 + BOND.damagePerLevel * getBondLevel(bond);
}

// Bônus de origem de um laço (o do último marco), de 0 a 1
export function getBondOriginBonus(bond: number): number {
  return getBondMilestone(getBondLevel(bond))?.originBonus ?? 0;
}

/**
 * Bônus de origem de todos os laços, por atributo.
 *
 * O atributo de cada encantado é o da sinergia da origem dele
 * (src/data/synergies.ts). Origem sem sinergia não dá bônus.
 *
 * @param state Estado do jogo. Só é lido (roster).
 * @returns Soma por atributo, como a das sinergias.
 */
export function sumBondOriginBonuses(state: GameState): StatBonuses {
  const bonuses: StatBonuses = {
    damage: 0,
    bossDamage: 0,
    attackSpeed: 0,
    gold: 0,
    dropChance: 0,
    critChance: 0,
  };

  for (const owned of Object.values(state.roster)) {
    const bonus = getBondOriginBonus(owned.bond);

    if (bonus <= 0 || !hasEncantado(owned.id)) {
      continue;
    }

    const origin = getEncantado(owned.id).origin;
    const synergy = SYNERGIES.find((entry) => entry.origin === origin);

    if (synergy !== undefined) {
      bonuses[synergy.stat] += bonus;
    }
  }

  return bonuses;
}


// =============================================================================
// =============================================================================
// E N T R E G A

/**
 * Entrega os Rastros de laço da bolsa: somam no "bond" de cada encantado.
 *
 * Função pura: não altera "state".
 *
 * @param state Estado do jogo. Não é alterado.
 * @param bonds Rastros de laço por encantado (quem estava em campo ao pegar).
 * @returns Estado novo e o que foi entregue. Encantado que não está no roster, ou
 *          quantidade que não é um inteiro positivo, fica de fora.
 */
export function grantBondTrails(
  state: GameState,
  bonds: Readonly<Record<string, number>>,
): { state: GameState; granted: Record<string, number> } {
  const granted: Record<string, number> = {};
  let roster = state.roster;

  for (const [encantadoId, amount] of Object.entries(bonds)) {
    const owned = roster[encantadoId];
    const safeAmount = Math.floor(amount);

    if (owned === undefined || !(safeAmount > 0)) {
      continue;
    }

    roster = { ...roster, [encantadoId]: { ...owned, bond: owned.bond + safeAmount } };
    granted[encantadoId] = safeAmount;
  }

  return { state: roster === state.roster ? state : { ...state, roster }, granted };
}
