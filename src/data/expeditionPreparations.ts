/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/expeditionPreparations.ts
 * O que faz: os preparos que a pessoa pode fazer antes de partir em
 * expedição, pagando Oferendas. É o primeiro uso das Oferendas depois dos
 * pactos (decidido em 26/11/2026, Caminho 1).
 *
 * Como ler:
 *   - cost: Oferendas gastas ao partir. Não voltam, nem se a expedição acabar cedo.
 *   - modifiers: só o que muda. O que não aparece vale 1 (normal). Os nomes
 *     são os de RunModifiers (src/domain/types.ts) e quem aplica é a cena
 *     (src/domain/expeditionScene.ts). Todos são multiplicadores:
 *       playerSpeed      velocidade da personagem
 *       specialDamage    dano do golpe especial
 *       specialCooldown  recarga do golpe especial (0,5 = metade do tempo)
 *       spawnRate        ritmo das visagens novas (2 = chegam duas vezes mais rápido)
 *       maxEnemies       teto de visagens no mapa
 *       footprintRate    ritmo das pegadas (2 = surgem duas vezes mais rápido)
 *       damageTaken      dano de cada encostada
 *   - bagMultiplier: vezes as Patacas e o XP de cada visagem da bolsa, na
 *     volta. Ausente: 1. Junta-se ao bônus da Promessa; a garantia e o bônus
 *     de conclusão continuam valendo.
 *   - Uma expedição usa no máximo um preparo.
 *
 * Papel de cada um (Fatia 3, 07/12/2026): Favo no toco é o preparo do saque,
 * Trilha de cipó o das pegadas e dos laços, Brasa no bornal o do chefe e da
 * Promessa.
 *
 * Para criar um preparo novo, basta acrescentar uma entrada aqui. A aba
 * "Expedições" mostra sozinha, e tests/data.test.ts confere ids, Oferendas e
 * números.
 */

import type { ExpeditionPreparationDef } from '../domain/types';

// =============================================================================
// =============================================================================
// P R E P A R O S

export const EXPEDITION_PREPARATIONS: ExpeditionPreparationDef[] = [
  {
    id: 'favo-no-toco',
    name: 'Favo no toco',
    description:
      'O cheiro do mel atrai mais visagens e mais saque: a bolsa rende 40% a mais de Patacas ' +
      'e XP, e o perigo também cresce.',
    cost: { 'mel-silvestre': 3 },
    // Perigo menor que antes (era 1,5 e 1,5): com ele, o Favo derrubava de 35 a 55 pontos de
    // concluídas no Brejo (robô, Fatia 3, 07/12/2026). O perigo 1,1 fica: é o risco do Favo.
    modifiers: { spawnRate: 1.1, maxEnemies: 1.1 },
    // 1,3 -> 1,4 no fecho da Fatia 4: com a regra de volume, as visagens a mais que o Favo traz
    // rendem menos, e o bônus maior compensa.
    bagMultiplier: 1.4,
  },
  {
    id: 'trilha-de-cipo',
    name: 'Trilha de cipó',
    description: 'Cipó trançado amarrado nas árvores: as pegadas aparecem duas vezes mais.',
    cost: { 'cipo-trancado': 3 },
    modifiers: { footprintRate: 2 },
  },
  {
    id: 'brasa-no-bornal',
    name: 'Brasa no bornal',
    description: 'Uma brasa viva guardada: o golpe especial bate o dobro e recarrega mais rápido.',
    cost: { 'brasa-viva': 1 },
    modifiers: { specialDamage: 2, specialCooldown: 2 / 3 },
  },
];
