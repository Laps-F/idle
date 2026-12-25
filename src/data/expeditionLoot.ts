/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/expeditionLoot.ts
 * O que faz: o saque próprio de cada mapa de expedição: quanto cada visagem
 * da bolsa rende em Patacas e XP, que Oferendas ela pode deixar e a chance
 * de amuleto. Separado das quedas da clareira (src/data/enemies.ts).
 *
 * Como ler:
 *   - goldMultiplier e xpMultiplier multiplicam as fórmulas da clareira
 *     (src/data/balance.ts), com o nível da visagem no lugar do estágio. O
 *     multiplicador da própria visagem (goldMultiplier e xpMultiplier de
 *     src/data/enemies.ts) também entra.
 *   - drops vale para toda visagem do mapa, no lugar da tabela da visagem.
 *     A chance de achado da comitiva multiplica cada chance.
 *   - amuletChance é a chance de amuleto por visagem, no lugar de
 *     amuletCommonDropChance. A chance de achado também multiplica.
 *
 * Calibragem (27/11/2026, passo 6 do Caminho 2): com a clareira parada
 * durante a expedição, a meta é a bolsa render cerca de 2 vezes o que a
 * clareira renderia no mesmo tempo, e uma expedição completa, 3 vezes ou
 * mais. O fator do time (expeditionTeamLootBonus, em src/data/balance.ts)
 * multiplica por cima, quando sai mais de um. Medido com o robô antigo
 * (tests/calibration.test.ts, removido em 07/12/2026): mediana de 2 a 2,9 vezes,
 * completas de 2,5 a 3,5 vezes. Tabela no histórico (docs/HISTORICO.md).
 *
 * Recalibrado com as bênçãos (01/12/2026): as visagens sobem de nível duas
 * vezes mais rápido e rendem mais cada uma, então os multiplicadores desceram
 * (Beira 5 -> 4, Brejo 6,5 -> 5,2). Medido: mediana de 1,8 a 3,8 vezes (perto
 * de 2,4 no geral), com 4 a 7 bênçãos por expedição.
 *
 * Recalibrado com os jeitos das visagens (01/12/2026): a Visagem da Neblina
 * reaparece perto, e na Beira da Mata morrem perto de 50% a mais de visagens.
 * A Beira desceu de 4 para 3. Medido: mediana perto de 2,5 vezes no geral.
 *
 * Recalibrado na Fatia 4 (07/12/2026, Etapa 1 de claude/design-promessas.md),
 * com o robô e reação 0,3: a bolsa rendia de 3,7 a 7 vezes a clareira no
 * cauteloso. Junto com o fator do time (0,75 -> 1,5) e a regra do nível do
 * saque (expeditionWaveLootLevelShare 0,5, em src/data/balance.ts), os
 * multiplicadores desceram: Beira 3 -> 1, Brejo 5,2 -> 1,35. O Brejo segue
 * pagando cerca de 1,2 vez a Beira por partida (mapa do saque). Tabela em
 * docs/HISTORICO.md.
 *
 * Segunda parte da Fatia 4 (07/12/2026): com a regra de volume
 * (expeditionLootVolumeKills 10, em src/data/balance.ts), cada visagem a mais
 * rende menos, e a encostada do trio ficou mais forte (a Beira e o Brejo caem
 * mais). Os multiplicadores subiram para a bolsa voltar à meta: Beira 1 ->
 * 3,25, Brejo 1,35 -> 3,35. O Brejo rende de 1 a 1,9 vez a Beira por partida,
 * mais pelo nível a mais que pelo multiplicador.
 *
 * Recalibrado em 24/12/2026 (docs/calibragem-v8.md), com comitivas que existem no
 * jogo: mais gente chega ao fim e leva o dobro, então os multiplicadores desceram
 * (Beira 3,25 -> 2,7, Brejo 3,35 -> 2,85). O Brejo continua pagando mais por visagem.
 *
 * Todo mapa de src/data/world.ts precisa de uma entrada aqui (tests/data.test.ts).
 */

import type { ExpeditionLootDef } from '../domain/types';

// =============================================================================
// =============================================================================
// S A Q U E   D E   C A D A   M A P A

export const EXPEDITION_LOOT: ExpeditionLootDef[] = [
  {
    mapId: 'beira-da-mata',
    goldMultiplier: 2.7,
    xpMultiplier: 2.7,
    amuletChance: 0.06,
    drops: [
      { itemId: 'mel-silvestre', chance: 0.2, min: 1, max: 2 },
      { itemId: 'cipo-trancado', chance: 0.12, min: 1, max: 1 },
    ],
  },
  {
    mapId: 'brejo-escuro',
    goldMultiplier: 2.85,
    xpMultiplier: 2.85,
    amuletChance: 0.08,
    drops: [
      { itemId: 'cipo-trancado', chance: 0.2, min: 1, max: 2 },
      { itemId: 'mel-silvestre', chance: 0.1, min: 1, max: 1 },
      // A única fonte de brasa viva fora do Corpo-Seco da clareira
      { itemId: 'brasa-viva', chance: 0.04, min: 1, max: 1 },
    ],
  },
];
