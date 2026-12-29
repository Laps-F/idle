/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/blessingSelectors.ts
 * O que faz: os textos de uma bênção prontos para a tela: a frase curta e o número da carta, e a
 * frase dos detalhes. As frases vêm de src/data/blessings.ts sem número: ele sai do próprio efeito.
 * Mudou a regra (também em "Ajustes"), mudou o texto.
 */

import type { BlessingDef, RunModifiers } from '../domain/types';
import { formatAmount, formatPercent } from '../utils/format';

// =============================================================================
// =============================================================================
// T E X T O S   D E   U M A   B Ê N Ç Ã O

export interface BlessingTexts {
  cardText: string;
  cardNumber: string; // "20%", "+1" ou "3 vezes"
  description: string;
}

export function readBlessingTexts(blessing: BlessingDef): BlessingTexts {
  const cardNumber = readNumber(blessing);
  return {
    cardText: blessing.cardText,
    cardNumber,
    description: blessing.description
      .replace('{n}', cardNumber)
      .replace('{volta}', formatChange(blessing.specialCooldown)),
  };
}

// Na de encantado, a força do golpe do dono. Na da comitiva, o que ela muda na partida.
function readNumber({ encantadoId, specialPower, modifiers }: BlessingDef): string {
  if (encantadoId !== null) {
    return formatChange(specialPower);
  }
  const [change] = Object.entries(modifiers) as [keyof RunModifiers, number][];
  return change === undefined ? '' : formatModifier(...change);
}

function formatModifier(name: keyof RunModifiers, value: number): string {
  switch (name) {
    case 'extraProjectiles':
      return `+${formatAmount(value)}`; // soma
    case 'healOnKill':
      return formatPercent(value); // soma, em parte da vida
    case 'pickupRange':
      return `${formatAmount(value)} vezes`;
    default:
      return formatChange(value);
  }
}

// Quanto um multiplicador muda, para mais ou para menos: 1,2 e 0,8 são 20%
function formatChange(multiplier: number): string {
  return formatPercent(Math.abs(multiplier - 1));
}
