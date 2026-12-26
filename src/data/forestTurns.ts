/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/forestTurns.ts
 * O que faz: os números das viradas da mata, dos tocos e da Botija (docs/expedicao-variada.md,
 * partes 2 e 3). Quem aplica as fases é src/domain/expeditionForest.ts; cada virada,
 * src/domain/expeditionForestTurns.ts; a Mula, src/domain/expeditionMule.ts; os tocos,
 * src/domain/expeditionStumps.ts; e a Botija, src/domain/expeditionBotija.ts.
 *
 * Como ler (tempos em segundos, distâncias em ladrilhos):
 *   - Cada hora de startSeconds tem uma virada, na ordem sorteada no começo da partida, sem
 *     repetir. Com mais viradas que horas, as que sobram ficam de fora da partida.
 *   - Na hora, o galo canta: por breathSeconds nada nasce, e as visagens que a tela não mostra
 *     se recolhem com a vida que tinham. Depois a virada chega e dura turnSeconds. Só então a
 *     onda de sempre recomeça.
 *   - viewWidth e viewHeight são o tamanho do canvas do mapa em ladrilhos
 *     (src/components/expedition/mapRenderer.ts). tests/forest.test.ts confere que são iguais.
 *   - Quantas chegam: quem se recolheu, no mínimo minEnemies, sem passar do teto do mapa. Só a
 *     fila do Estouro passa: ela nunca sai com menos de minLine, se couber no lugar.
 *   - Tocos: dois em toda virada, menos na Botija, que é o próprio prêmio. A bênção de prêmio não
 *     mexe na barra de bênção (src/domain/expeditionBlessings.ts).
 *
 * Para mudar com o jogo aberto: "?ajustes" (src/store/tuning.ts, createForestFields).
 *
 * Mapa:
 *   1. Viradas
 */

import type { ForestTurnsConfig } from '../domain/types';

// =============================================================================
// =============================================================================
// V I R A D A S

export const FOREST_TURNS: ForestTurnsConfig = {
  turns: [
    { id: 'estouro', name: 'Estouro' },
    { id: 'cerracao', name: 'Cerração' },
    { id: 'atoleiro', name: 'Atoleiro' },
    { id: 'mula', name: 'Mula sem cabeça' },
    { id: 'botija', name: 'Botija' },
  ],

  startSeconds: [40, 90, 140, 190],
  // Mais que o respiro e a virada juntos (26 s): nenhuma virada divide a tela com o Corpo-Seco
  bossMarginSeconds: 30,
  breathSeconds: 6,
  lostTrailSeconds: 3,
  turnSeconds: 20,

  viewWidth: 20,
  viewHeight: 12,
  viewMargin: 0.5, // metade do desenho de uma visagem, com folga

  minEnemies: 6,
  minPlayerDistance: 4,
  maxPlayerDistance: 9,
  minGap: 1.2,

  // Estouro: a árvore é o abrigo. Com o mapa perto do teto, 31% das filas saíam com 3 Vultos ou
  // menos, e isso não é uma fila (24/12/2026): minLine vale mesmo passando um pouco do teto.
  stampede: {
    enemyId: 'vulto-da-capoeira',
    maxLine: 10,
    minLine: 5,
    windupSeconds: 1.1,
    distance: 14,
    minRun: 3,
    edgeInset: 1,
  },

  // Cerração: ler as marcas no chão
  fog: {
    enemyId: 'visagem-da-neblina',
    pulses: 3,
    firstPulseSeconds: 1,
    pulseEverySeconds: 6,
    windupSeconds: 1,
    maxMarks: 5,
    markGap: 1.2,
    fadeSeconds: 2,
  },

  // Atoleiro: escolher o caminho. A lama nova nunca fecha a saída.
  mire: {
    enemyId: 'assombro-do-brejo',
    maxPools: 14,
    behaviorRate: 2,
    clearDirections: 4,
    clearDistance: 3,
  },

  // Mula sem cabeça: é fogo, passa por árvore e por água
  mule: {
    passes: 3,
    warnSeconds: 2.5,
    restSeconds: 1,
    speed: 16,
    laneWidth: 3,
    bodyLength: 2,
    enemyHpFraction: 0.6,
    bossHpFraction: 0.08,
    playerHpFraction: 0.12,
    maxEscape: 5,
  },

  // Tocos: o prêmio depende dos pés, e nunca do dano. O círculo é um lugar para rodar e desviar
  // enquanto enche. exitGap, laneGap e pairGap contam da beira dele.
  stumps: {
    minDistance: 5,
    maxDistance: 9,
    maxPath: 16,
    minAngleDegrees: 90,
    exitGap: 1.2,
    laneGap: 0.3,
    pairGap: 0.5,
    minOpenShare: 0.75,
    // 26/12/2026: 1,3 -> 2,6 (4 vezes a área). No círculo pequeno, encher era ficar parado
    // apanhando
    reach: 2.6,
    holdSeconds: 3, // 25/12/2026: 4 -> 3. Quem desvia muito não conseguia encher nenhum
    healFraction: 0.25,
  },

  // Botija: a luz é mais lenta que a personagem (playerSpeed: 4), então dá para alcançar
  botija: {
    minDistance: 6,
    maxDistance: 8,
    maxPath: 14,
    exitGap: 3,
    speed: 3.2,
    reach: 0.8,
    lookAhead: 1.5,
  },
};
