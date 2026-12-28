/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/attackSelectors.ts
 * O que faz: o jeito do golpe comum de um encantado, pronto para a tela: o nome curto e a frase
 * de src/data/attacks.ts. Aparece na página de cada um, na Fogueira (PartyCardView.attack, em
 * src/store/selectors.ts) e no painel ao lado do mapa (ExpeditionHudView.attack, em
 * src/store/expeditionSelectors.ts).
 *
 * O jeito vale só na expedição: a clareira bate como sempre.
 *
 * Mapa:
 *   1. Visão do jeito do golpe
 */

import { findAttackStyle } from '../domain/catalog';

// =============================================================================
// =============================================================================
// V I S Ã O   D O   J E I T O   D O   G O L P E

export interface AttackView {
  name: string; // nome curto ("Pé de vento")
  description: string; // uma frase dizendo o que o golpe faz
}

// Nome e frase do jeito do golpe, ou null para quem bate com o golpe simples
export function buildAttackView(encantadoId: string): AttackView | null {
  const style = findAttackStyle(encantadoId);
  return style === null ? null : { name: style.name, description: style.description };
}
