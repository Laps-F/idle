/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/promises.ts
 * O que faz: os números das Promessas da expedição. Desenho fechado em
 * 04/12/2026 (claude/design-promessas.md). Quem aplica as regras é
 * src/domain/expeditionPromises.ts.
 *
 * Como ler:
 *   - Promessa 0: o nível das visagens acompanha o poder de quem sai (o bônus
 *     do mapa, levelBonus em src/data/world.ts, continua valendo). Não tem
 *     agravo, não tem bônus de saque e não rende Raízes.
 *   - Promessa N >= 1: nível fixo = mapAnchors[mapa] + levelStep × N.
 *     Beira da Mata: 14, 16, 18... Brejo Escuro: 16, 18, 20...
 *   - Agravos: a Promessa 2 traz o primeiro da lista, a 3 o segundo, e assim
 *     por diante, somando aos anteriores. Depois do último (Promessa 5), o
 *     ciclo recomeça: a Promessa 6 aplica o Cerco mais uma vez, e assim segue.
 *   - Corpo-Seco: chega bossEarlierSeconds[N] segundos antes do normal
 *     (BALANCE.expeditionBossSeconds, 4:00). De 4:00 nas Promessas 0 e 1 até
 *     3:20 da Promessa 5 em diante.
 *   - Bônus de saque: 1 + lootBonusPerPromise × N nas Patacas e no XP de toda a
 *     bolsa, só se o Corpo-Seco cair.
 *   - Raízes: na primeira vez que a Promessa N >= 1 é cumprida acima do recorde
 *     do mapa, rootsBase + piso((N − 1) ÷ rootsEvery): 1, 1, 1, 2, 2, 2, 3...
 *
 * Todos os números desta tabela são valores de partida, a calibrar com o robô
 * (Etapas 0 a 3, com --promessa e --reacao 0.3) e com a sessão real.
 *
 * Mapa:
 *   1. Promessas
 */

import type { PromiseConfig } from '../domain/types';

// =============================================================================
// =============================================================================
// P R O M E S S A S

export const PROMISES: PromiseConfig = {
  // Nível da Promessa N = âncora do mapa + levelStep × N (a calibrar)
  mapAnchors: {
    'beira-da-mata': 12,
    'brejo-escuro': 14,
  },
  levelStep: 2,

  // Agravos, na ordem em que entram (a calibrar na Etapa 3). Cada um usa um campo de
  // RunModifiers que já existe, com exceção de enemyBehaviorRate.
  firstAggravationPromise: 2,
  aggravations: [
    {
      id: 'cerco',
      name: 'Cerco',
      description: 'Cabem mais visagens no mapa ao mesmo tempo.',
      modifiers: { maxEnemies: 1.2 },
    },
    {
      id: 'jeito-apressado',
      name: 'Jeito apressado',
      description: 'Investida, sumiço e lama vêm 25% mais vezes.',
      modifiers: { enemyBehaviorRate: 1.25 },
    },
    {
      id: 'corpo-aberto',
      name: 'Corpo aberto',
      description: 'Cada encostada tira mais vida.',
      modifiers: { damageTaken: 1.2 },
    },
    {
      id: 'ondas-ligeiras',
      name: 'Ondas ligeiras',
      description: 'Visagens novas chegam 25% mais rápido.',
      modifiers: { spawnRate: 1.25 },
    },
  ],

  // Promessa:          0  1   2   3   4   5 (e acima)
  bossEarlierSeconds: [0, 0, 10, 20, 30, 40],

  lootBonusPerPromise: 0.15, // +15% por Promessa, só com ela cumprida

  rootsBase: 1,
  rootsEvery: 3,
};
