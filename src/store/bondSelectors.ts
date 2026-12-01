/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/bondSelectors.ts
 * O que faz: as visões dos laços para a tela: a seção "Laços" do Almanaque (uma
 * folha por encantado conquistado) e o que a janela da volta diz dos Rastros de
 * laço entregues. Segue as regras de src/store/selectors.ts: funções que só
 * leem e montam objetos simples, estáveis entre ticks.
 *
 * Mapa:
 *   1. Tipos
 *   2. Seletores
 *   3. Montagem
 */

import { BOND } from '../data/bonds';
import { SYNERGIES } from '../data/synergies';
import {
  getBondLevel,
  getBondMilestone,
  getBondOriginBonus,
  getBondProgress,
  getBondTitle,
  getBondTotalForLevel,
  getNextBondMilestone,
  getUnlockedBondVerses,
} from '../domain/bonds';
import { getEncantado, hasEncantado } from '../domain/catalog';
import type { ExpeditionReport, ModifierStat } from '../domain/types';
import { createStableSelector } from './selectorTools';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// T I P O S

// A folha de laço de um encantado conquistado
export interface BondView {
  id: string;
  name: string;
  level: number;
  title: string | null; // título do último marco, ou null antes do primeiro
  into: number; // Rastros de laço já juntados rumo ao próximo nível
  needed: number; // Rastros que o próximo nível pede, a partir do atual
  fraction: number; // de 0 a 1
  personalBonus: number; // dano do próprio encantado, de 0 em diante (0,15 = +15%)
  originBonus: number; // bônus de origem para toda a clareira, de 0 a 1
  originStat: ModifierStat | null; // atributo do bônus de origem
  // Próximo marco e quantos Rastros de laço faltam para ele; null depois do último
  nextMilestone: { level: number; title: string; missing: number } | null;
  verses: string[]; // quadras de laço liberadas, na ordem dos marcos
}

// Um laço que apertou na volta: quantos Rastros e, se subiu, o nível e o título novos
export interface BondGainView {
  name: string;
  amount: number;
  level: number; // nível depois da entrega
  levelsGained: number;
  title: string | null; // título novo, só se um marco chegou nesta entrega
}


// =============================================================================
// =============================================================================
// S E L E T O R E S

export const selectBondViews = createStableSelector(buildBondViews);

/**
 * O que a janela da volta diz dos laços.
 *
 * @param snapshot Estado atual (já com os Rastros de laço entregues).
 * @param report Relatório da volta.
 * @returns Uma linha por encantado que ganhou Rastro de laço, na ordem do relatório.
 */
export function buildBondGains(
  snapshot: GameSnapshot,
  report: ExpeditionReport,
): BondGainView[] {
  return Object.entries(report.bonds)
    .filter(([id, amount]) => amount > 0 && hasEncantado(id))
    .map(([id, amount]) => {
      const bond = snapshot.roster[id]?.bond ?? amount;
      const level = getBondLevel(bond);
      const before = getBondLevel(Math.max(0, bond - amount));
      const milestone = getBondMilestone(level);
      const isNewMilestone = milestone !== null && milestone.level > before;

      return {
        name: getEncantado(id).name,
        amount,
        level,
        levelsGained: level - before,
        title: isNewMilestone ? getBondTitle(id, milestone) : null,
      };
    });
}


// =============================================================================
// =============================================================================
// M O N T A G E M

// Uma folha por encantado conquistado, na ordem do elenco
function buildBondViews(snapshot: GameSnapshot): BondView[] {
  return Object.values(snapshot.roster)
    .filter((owned) => hasEncantado(owned.id))
    .map((owned) => {
      const definition = getEncantado(owned.id);
      const progress = getBondProgress(owned.bond);
      const milestone = getBondMilestone(progress.level);
      const next = getNextBondMilestone(progress.level);
      const synergy = SYNERGIES.find((entry) => entry.origin === definition.origin);

      return {
        id: owned.id,
        name: definition.name,
        level: progress.level,
        title: milestone === null ? null : getBondTitle(owned.id, milestone),
        into: progress.into,
        needed: progress.needed,
        fraction: progress.needed > 0 ? progress.into / progress.needed : 0,
        personalBonus: BOND.damagePerLevel * progress.level,
        originBonus: synergy === undefined ? 0 : getBondOriginBonus(owned.bond),
        originStat: synergy?.stat ?? null,
        nextMilestone:
          next === null
            ? null
            : {
                level: next.level,
                title: getBondTitle(owned.id, next),
                missing: Math.max(0, getBondTotalForLevel(next.level) - Math.floor(owned.bond)),
              },
        verses: getUnlockedBondVerses(owned.id, progress.level),
      };
    });
}
