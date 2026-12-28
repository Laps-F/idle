/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/duel.ts
 * O que faz: os números do Duelo com o Corpo-Seco (src/domain/expeditionDuel.ts). A hora em que
 * ele chega sai da Promessa (src/data/promises.ts). A velocidade e a encostada dele, de
 * src/data/balance.ts. O aviso e a corrida da investida, de src/data/enemyBehaviors.ts.
 *
 * Como ler: tempos em segundos, distâncias em ladrilhos. O dano é uma parte da vida máxima de
 * quem está em campo, antes do que muda a encostada (bênção Corpo fechado, agravo Corpo aberto).
 *
 * Mapa:
 *   1. Duelo
 */

import type { DuelConfig } from '../domain/types';

// =============================================================================
// =============================================================================
// D U E L O

export const DUEL: DuelConfig = {
  // Vida dele, em vezes a de chefe da clareira no nível em que chega. Era 0,6. Sozinho com ele, todo
  // golpe acerta, e o robô o derrubava em 11 segundos. Uma vida por pessoas que saíram (1,4, 1,25 e
  // 1,1) foi testada e voltou: no nível de quem sai, o trio passava 32 pontos do sozinho.
  hpMultiplier: 1.3,
  winBonus: 0.12, // quem vence leva isto a mais em Patacas e XP, no lugar das que fugiram

  // A passagem
  roosterSeconds: 6, // o galo canta isto antes de ele chegar, e as visagens vão embora
  fightSeconds: 60, // depois disto ele volta para a terra
  calmSeconds: 3, // silêncio antes de a mata voltar
  minDistance: 6, // ele nasce entre estas duas distâncias da personagem, dentro da tela
  maxDistance: 9,
  // Do centro dele até a beira da tela, no mínimo, ao chegar. A tela tem uma faixa em cima e outra
  // embaixo (0,92 ladrilho cada), ele tem 1,8 de altura, e "Corpo-Seco chegou!" sobe até 1,8.
  arrivalInset: { top: 2.9, bottom: 1.85, side: 1 },

  // O ritmo
  firstBlowSeconds: 1.5, // antes disto ele só anda
  restSeconds: 1.8, // entre um golpe e outro: a hora de bater
  hurtHpFraction: 0.5, // abaixo desta parte da vida...
  hurtRestSeconds: 1.3, // ...o descanso é este

  // Qual golpe: perto, a varrida; no meio, a investida; longe, as raízes
  nearRange: 2.5,
  farRange: 6,
  maxChargesInRow: 2, // depois de duas investidas seguidas, raízes

  // A investida mira onde a personagem vai estar, e a linha trava lockSeconds antes da corrida
  charge: { damage: 0.12, lockSeconds: 0.35, maxLead: 7 },
  sweep: { fromPromise: 0, radius: 2.2, warnSeconds: 1.1, damage: 0.12 },
  // Raízes que acendem com a varrida, num arco no caminho de quem foge reto
  arc: {
    fromPromise: 1,
    marks: 3,
    spreadDegrees: 45, // entre uma e outra, vistas dele
    warnSeconds: 1.3,
    minDistance: 3.5, // dele
    maxDistance: 7,
    startSeconds: 0.25, // o que quem está parada demora para sair, na conta de onde ela vai estar
    escapeSeconds: 0.4, // sempre há saída em linha reta para quem reage neste tempo
  },
  roots: {
    fromPromise: 1,
    marks: 3,
    everySeconds: 0.35,
    warnSeconds: 1.2,
    radius: 0.9,
    damage: 0.1,
    maxHits: 2,
  },

  // Tonto: a investida bateu em árvore de dentro do mapa, depois de correr minRun
  stun: { seconds: 2.5, damageTaken: 1.5, minRun: 2 },

  // O golpe de trás do Curupira dá a volta e vai no Corpo-Seco: quanto ele vira por segundo (em
  // radianos) e até onde voa. Fora do Duelo, ele segue reto (src/data/attacks.ts).
  backShot: { turnPerSecond: 14, maxDistance: 10 },

  // Pés virados e Assobio duram esta parte do tempo nele
  specialShare: 0.5,
};
