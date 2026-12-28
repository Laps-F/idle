/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/doors.ts
 * O que faz: os números de quando cada lugar da clareira aparece para quem começa. Quem usa é
 * src/store/onboardingSelectors.ts. As duas primeiras melhorias usam o próprio preço
 * (src/data/upgrades.ts).
 */

// =============================================================================
// =============================================================================
// L U G A R E S   Q U E   N A S C E M

export const DOORS_CONFIG = {
  // Quantas expedições terminadas abrem cada coisa
  preparationTrips: 2,
  secondMapTrips: 2,
  promiseTrips: 3,

  stageChoiceStage: 5, // a partir deste estágio dá para escolher estágio, mesmo sem ter travado

  // Uma novidade por vez: quanto a próxima espera, se a pessoa não sair para outra expedição
  waitSeconds: 60,
} as const;
