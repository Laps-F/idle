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
 *     Beira da Mata: 14, 16, 18... Brejo Escuro: 17, 19, 21...
 *   - Agravos: a Promessa 2 traz o primeiro da lista, a 3 o segundo, e assim
 *     por diante, somando aos anteriores. Depois do último (Promessa 5), o
 *     ciclo recomeça: a Promessa 6 aplica o Cerco mais uma vez, e assim segue.
 *   - Corpo-Seco: chega bossEarlierSeconds[N] segundos antes do normal
 *     (BALANCE.expeditionBossSeconds, 4:00). De 4:00 nas Promessas 0 e 1 até
 *     2:40 da Promessa 5 em diante. Chegar antes também dá mais tempo para
 *     vencê-lo: nas Promessas altas, isso segura a chance de cumprir.
 *   - Bônus de saque: 1 + lootBonusPerPromise × N nas Patacas e no XP de toda a
 *     bolsa, só se o Corpo-Seco cair.
 *   - Raízes: na primeira vez que a Promessa N >= 1 é cumprida acima do recorde
 *     do mapa, rootsBase + piso((N − 1) ÷ rootsEvery): 1, 1, 1, 1, 2, 2, 2, 2, 3...
 *   - Liberada (24/12/2026): recorde + 1 ou, se for maior, a maior Promessa cujo
 *     nível está até unlockLevelsBelow abaixo do nível de partida de quem sai.
 *     Nível 32 sem recorde: Beira até a 9 (nível 30), Brejo até a 7 (nível 29).
 *   - Raízes de Promessa fácil (24/12/2026): Promessa mais de easyRootsLevelsBelow
 *     níveis abaixo do nível de partida rende só easyRootsShare das Raízes.
 *
 * Calibrado na Etapa 3 (Fatia 5, 07/12/2026), com
 * npm run robo -- --promessa 0,1,2,3,4,5 --minutos 20,60,120,240 --comitiva trio --reacao 0.3:
 * Brejo 14 -> 15, Corpo-Seco das Promessas 4 e 5 mais cedo (30 e 40 -> 50 e
 * 80 segundos antes) e Raízes a cada 4 Promessas (era 3). Chance de cumprir
 * por "nível das visagens − seu": −2 ou menos 97%, 0 46%, +2 15%, +4 ou mais
 * 0,4% (metas: 70% ou mais, 30% a 50%, 10% a 20%, menos de 5%). Tabela em
 * claude/calibragem-v7.md. Ainda a conferir na sessão real.
 *
 * Mapa:
 *   1. Promessas
 */

import type { PromiseConfig } from '../domain/types';

// =============================================================================
// =============================================================================
// P R O M E S S A S

export const PROMISES: PromiseConfig = {
  // Nível da Promessa N = âncora do mapa + levelStep × N. O Brejo fica 3 níveis acima da Beira
  // (era 2): assim, com 1 hora de clareira a Beira cai na diferença 0 e com 2 horas o Brejo cai
  // na diferença 0 e +2, em vez de as duas caírem no mesmo ponto.
  mapAnchors: {
    'beira-da-mata': 12,
    'brejo-escuro': 15,
  },
  levelStep: 2,

  // Agravos, na ordem em que entram (força sem mudança na Etapa 3). Cada um usa um campo de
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
  // 4 e 5: 30 e 40 -> 50 e 80 (Fatia 5). Com o chefe mais cedo, sobra tempo para vencê-lo na
  // diferença +2 (de 2% a 5% para 15%).
  bossEarlierSeconds: [0, 0, 10, 20, 50, 80],

  lootBonusPerPromise: 0.15, // +15% por Promessa, só com ela cumprida

  rootsBase: 1,
  rootsEvery: 4, // era 3 (Fatia 5): com 2 horas, a expedição rende perto de 7 Raízes

  // Promessa liberada pelo nível (decisão do CEO de 08/12/2026)
  unlockLevelsBelow: 2,
  // O seletor abre na maior liberada, mas nunca mais que isto acima de quem sai (depois de uma
  // Rebrota, o recorde continua alto e a comitiva volta fraca)
  openLevelsAbove: 2,

  // Raízes de Promessa fácil: "não deixa de render, mas rende praticamente zero" (decisão do
  // CEO de 24/12/2026). Exatamente 4 níveis abaixo ainda rende tudo.
  easyRootsLevelsBelow: 4,
  easyRootsShare: 0.1,
};
