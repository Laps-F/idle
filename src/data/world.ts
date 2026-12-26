/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/world.ts
 * O que faz: os dados dos mapas de expedição: os tipos de ladrilho e os mapas.
 * O ritmo das ondas, o tempo da expedição e a força das visagens ficam em
 * src/data/balance.ts, no bloco "Expedições".
 *
 * Como ler um mapa: cada texto de "layout" é uma linha do mapa e cada
 * caractere é um ladrilho, conforme a legenda de TILES. A coluna conta da
 * esquerda (0) para a direita e a linha conta de cima (0) para baixo. A
 * passagem de volta para a clareira (exit) fica por cima do desenho, num
 * ladrilho que dá para pisar.
 *
 * Traço de cada mapa (Fatia 3, 07/12/2026): "trait" é a frase que a aba
 * Expedições mostra, e "modifiers" é o que o mapa muda em toda partida nele,
 * com os mesmos nomes de RunModifiers dos preparos. A Beira da Mata é o mapa
 * das pegadas (footprintRate). O Brejo Escuro é o mapa do saque e da brasa:
 * o traço dele já vem do nível a mais, da lama, do saque maior e da brasa viva
 * (src/data/expeditionLoot.ts), sem modificador próprio.
 *
 * Encostada pelo tamanho do time (Fatia 4, 07/12/2026): "contactTeamBonus" é
 * quanto a encostada cresce a cada encantado a mais que saiu, neste mapa.
 * Ausente: enemyContactTeamBonus (src/data/balance.ts). O Brejo já pesa por si e
 * fica no valor geral. A Beira tem um pouco a mais (docs/calibragem-v8.md).
 *
 * As imagens de cada ladrilho ainda não existem. O nome do arquivo de cada
 * uma fica em src/components/expedition/sprites.ts.
 *
 * Mapa:
 *   1. Ladrilhos
 *   2. Mapas
 */

import type { ExpeditionMapDef, TileDef } from '../domain/types';

// =============================================================================
// =============================================================================
// L A D R I L H O S

export const TILES: TileDef[] = [
  { id: 'grama', symbol: '.', name: 'Grama', isSolid: false },
  { id: 'trilha', symbol: ':', name: 'Trilha', isSolid: false },
  { id: 'arvore', symbol: 'T', name: 'Árvore', isSolid: true },
  { id: 'agua', symbol: '~', name: 'Água', isSolid: true },
];


// =============================================================================
// =============================================================================
// M A P A S

// Aparecem na aba "Expedições" da clareira, nesta ordem
export const EXPEDITION_MAPS: ExpeditionMapDef[] = [
  {
    id: 'beira-da-mata',
    name: 'Beira da Mata',
    zoneId: 'mata-atlantica',
    levelBonus: 0,
    layout: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T.....T..............T.........T',
      'T..TT..........TT..........TT..T',
      'T..TT..........TT..........TT..T',
      'T.......~~~~...................T',
      'T......~~~~~~.........T........T',
      'T.......~~~~.........TTT.......T',
      'T.....................T........T',
      'T....TT........................T',
      'T....TT.......::::::::::.......T',
      'T.::::::::::::::......::::::::.T',
      'T..............................T',
      'T.........TT...........TT......T',
      'T.........TT...........TT......T',
      'T..............~~~.............T',
      'T...TT........~~~~~.......TT...T',
      'T...TT.........~~~........TT...T',
      'T..............................T',
      'T........T..........T..........T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    start: { x: 4, y: 10 },
    exit: { x: 1, y: 10 },
    enemyIds: ['visagem-da-neblina', 'vulto-da-capoeira'],
    trait: 'Mapa das pegadas: as pegadas surgem 1,5 vez mais rápido. Bom para pacto e laço.',
    modifiers: { footprintRate: 1.5 },
    // 24/12/2026: 0,5 -> 0,05. O 0,5 foi calibrado com Saci, Iara e Curupira juntos, que o jogo não
    // permite. Com trios de verdade, de 0% a 15% chegavam ao fim.
    // 26/12/2026: 0,05 -> 0,2, junto da encostada de 4% para 3% (src/data/balance.ts). O trio leva
    // 4,2% por encostada no nível de partida (eram 4,4%) e quem sai sozinho, 3% (eram 4%).
    contactTeamBonus: 0.2,
  },
  {
    id: 'brejo-escuro',
    name: 'Brejo Escuro',
    zoneId: 'mata-atlantica',
    levelBonus: 1,
    layout: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T~~~...........T......~~~~~~~~~T',
      'T~~.....~~~...........~~~~~~~~~T',
      'T......~~~~~......TT....~~~~~~~T',
      'T.......~~~.......TT......~~~~~T',
      'T...................~~.......~~T',
      'T...TT.............~~~~.......~T',
      'T...TT..............~~........~T',
      'T.............................~T',
      'T..::::::.....................~T',
      'T.:::..::::::::...............~T',
      'T..............:::::..........~T',
      'T.......~~~~.......:::........~T',
      'T......~~~~~~.................~T',
      'T.......~~~~.......TT........~~T',
      'T..TT..............TT.......~~~T',
      'T..TT......................~~~~T',
      'T~~.......T........~~~....~~~~~T',
      'T~~~~...........~~~~~~~..~~~~~~T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    start: { x: 4, y: 10 },
    exit: { x: 1, y: 10 },
    enemyIds: ['assombro-do-brejo', 'vulto-da-capoeira'],
    trait: 'Mapa do saque e da brasa: um nível acima, lama no chão, mais Patacas e brasa viva.',
  },
];
