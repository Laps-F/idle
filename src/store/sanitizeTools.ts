/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/sanitizeTools.ts
 * O que faz: as ferramentas pequenas da conferência do salvamento: número,
 * inteiro, número ou null, contador de ids conhecidos, lista de textos e
 * contador sem conferir ids. Qualquer coisa fora do esperado vira o valor
 * padrão, nunca erro.
 *
 * Quem usa: src/store/saveManager.ts (estado geral) e src/store/saveExpedition.ts
 * (expedição salva, Diário e recordes). Saíram de saveManager.ts na Fatia 6
 * (07/12/2026), junto com a conferência da expedição.
 *
 * Mapa:
 *   1. Números
 *   2. Contadores e listas
 */

import { isRecord } from '../utils/object';

// =============================================================================
// =============================================================================
// N Ú M E R O S

// Teto dos Rastros de laço lidos de fora: o maior inteiro exato do JavaScript (perto de 9
// quatrilhões). O laço não tem teto no jogo, e ninguém chega perto disto jogando. Acima dele, a
// conta do nível (getBondLevel, em src/domain/bonds.ts) soma 1 e o número não muda: o laço de
// repetição nunca terminaria, e um salvamento estragado travaria o jogo.
export const MAX_SAVED_BOND = Number.MAX_SAFE_INTEGER;

// Número finito e não menor que o mínimo. Qualquer outra coisa vira o valor padrão.
export function toNumber(value: unknown, fallback: number, minimum: number): number {
  const isValid = typeof value === 'number' && Number.isFinite(value);
  return isValid ? Math.max(value, minimum) : fallback;
}

// Igual a toNumber, mas sem casas decimais
export function toInteger(value: unknown, fallback: number, minimum: number): number {
  return Math.floor(toNumber(value, fallback, minimum));
}

// Número finito, não menor que o mínimo, ou null para qualquer outra coisa
export function toNullableNumber(value: unknown, minimum: number): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(value, minimum) : null;
}

// Igual a toNullableNumber, mas sem casas decimais
export function toNullableInteger(value: unknown, minimum: number): number | null {
  const number = toNullableNumber(value, minimum);
  return number === null ? null : Math.floor(number);
}


// =============================================================================
// =============================================================================
// C O N T A D O R E S   E   L I S T A S

// Contador { id: quantidade }: só ids que existem e quantidades inteiras de 0 até o máximo
export function sanitizeCounters(
  raw: unknown,
  isKnownId: (id: string) => boolean,
  maximum = Infinity,
): Record<string, number> {
  const counters: Record<string, number> = {};

  if (!isRecord(raw)) {
    return counters;
  }

  for (const [id, amount] of Object.entries(raw)) {
    if (isKnownId(id)) {
      counters[id] = Math.min(toInteger(amount, 0, 0), maximum);
    }
  }

  return counters;
}

// Lista só com os textos
export function toStringList(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : [];
}

// Contador { id: número }, sem conferir os ids. Número inválido ou negativo é descartado.
export function toNumberRecord(raw: unknown): Record<string, number> {
  const counters: Record<string, number> = {};

  if (!isRecord(raw)) {
    return counters;
  }

  for (const [id, amount] of Object.entries(raw)) {
    if (typeof amount === 'number' && Number.isFinite(amount) && amount >= 0) {
      counters[id] = amount;
    }
  }
  return counters;
}
