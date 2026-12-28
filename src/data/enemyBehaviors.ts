/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/enemyBehaviors.ts
 * O que faz: o jeito de cada visagem na expedição. Todas perseguem e batem ao
 * encostar; o jeito é o que cada uma faz a mais, para a partida não se resolver
 * sempre do mesmo modo (análise de 27/11/2026, opção A, implementada em
 * 01/12/2026). Quem aplica é src/domain/expeditionEnemies.ts.
 *
 * Como ler (tempos em segundos, distâncias em ladrilhos):
 *   - blink (Visagem da Neblina): perseguindo, com a personagem até triggerRange,
 *     some por windupSeconds e reaparece num ladrilho livre entre minDistance e
 *     maxDistance de onde a personagem estava quando ela começou a sumir. O ponto
 *     não muda se a personagem andar. triggerRange não cresce com o tempo de
 *     partida, como a perseguição: ela não vem do outro lado do mapa.
 *   - charge (Vulto da Capoeira e o Corpo-Seco): com a personagem até
 *     triggerRange, para e avisa por windupSeconds ("!" em cima) e investe em
 *     linha reta, a "speed" ladrilhos por segundo, por até maxDistance. A direção
 *     é a de onde a personagem estava no fim do aviso: dá para sair da frente.
 *   - mud (Assombro do Brejo): perseguindo, deixa uma poça de lama a cada
 *     cooldownSeconds. Dentro dela, a personagem anda a slowMultiplier da
 *     velocidade. maxPools é o teto de poças no mapa.
 *   - cooldownSeconds: tempo entre um uso e outro do jeito. Cada visagem nasce
 *     com uma parte sorteada desse tempo, para não agirem todas juntas.
 *
 * Visagem sem entrada aqui só persegue e bate, como antes.
 *
 * Mapa:
 *   1. Jeitos
 */

import type { EnemyBehaviorDef } from '../domain/types';

// =============================================================================
// =============================================================================
// J E I T O S

export const ENEMY_BEHAVIORS: Record<string, EnemyBehaviorDef> = {
  'visagem-da-neblina': {
    kind: 'blink',
    cooldownSeconds: 5,
    windupSeconds: 0.6,
    triggerRange: 9,
    minDistance: 1.8,
    maxDistance: 3,
  },
  'vulto-da-capoeira': {
    kind: 'charge',
    cooldownSeconds: 4,
    windupSeconds: 0.8,
    triggerRange: 5,
    speed: 7,
    maxDistance: 5,
  },
  'assombro-do-brejo': {
    kind: 'mud',
    cooldownSeconds: 4,
    radius: 1.1,
    durationSeconds: 6,
    slowMultiplier: 0.55,
    maxPools: 6,
  },
  // O chefe do fim investe com aviso mais longo e corre mais. 27/12/2026: corrida de 6 para 9 e
  // distância de 6 para 11. Quem anda de lado já andou 3 ladrilhos quando a linha trava: com 8, ele
  // parava antes de alcançar (src/data/duel.ts).
  'corpo-seco': {
    kind: 'charge',
    cooldownSeconds: 5,
    windupSeconds: 1.1,
    triggerRange: 6,
    speed: 9,
    maxDistance: 11,
  },
};
