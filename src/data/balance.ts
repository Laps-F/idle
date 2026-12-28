/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/balance.ts
 * O que faz: guarda todas as constantes de balanceamento e de configuração.
 * Para mudar o ritmo do jogo, mexa aqui. O motor não tem número solto.
 *
 * Mapa:
 *   1. Unidades de tempo
 *   2. Constantes de balanceamento
 */

// =============================================================================
// =============================================================================
// U N I D A D E S   D E   T E M P O

export const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;


// =============================================================================
// =============================================================================
// C O N S T A N T E S   D E   B A L A N C E A M E N T O

export const BALANCE = {
  // Salvamento
  // 2: amuletos. 3: Rebrota. 4: mundo aberto. 5: expedições. 6: diário. 7: Promessas (MIGRATIONS)
  saveVersion: 7,
  saveIntervalMs: 5 * MS_PER_SECOND, // intervalo mínimo entre gravações no localStorage

  // Laço do jogo
  tickIntervalMs: 100,
  maxSecondsWithEvents: 1, // acima disso a aba estava em segundo plano e os eventos são descartados

  // Progresso offline
  offlineThresholdSeconds: 2 * SECONDS_PER_MINUTE, // intervalo maior que isso conta como ausência
  offlineCapSeconds: 8 * SECONDS_PER_HOUR,
  offlineEfficiency: 0.5,

  // Comitiva
  maxPartySize: 3,

  // Visagens: vida = enemyBaseHp × enemyHpGrowth^(estágio − 1)
  enemyBaseHp: 10,
  enemyHpGrowth: 1.18,
  bossHpMultiplier: 8,

  // Patacas: goldBase × goldGrowth^(estágio − 1)
  goldBase: 2,
  goldGrowth: 1.15,
  bossGoldMultiplier: 5,

  // XP por visagem: xpBase × xpGrowth^(estágio − 1)
  xpBase: 4,
  xpGrowth: 1.14,
  bossXpMultiplier: 5,

  // XP para subir de nível: xpToLevelBase × nível^xpToLevelExponent
  xpToLevelBase: 20,
  xpToLevelExponent: 1.6,

  // Dano: ataque base × (1 + damagePerLevel × nível) × multiplicadores
  damagePerLevel: 0.1,
  baseCritChance: 0.05,
  critMultiplier: 2,

  // Rebrota: Raízes = piso((maior estágio ÷ rootsStageDivisor)^rootsExponent)
  rootsBonusPerRoot: 0.05, // bônus de dano e de Patacas por Raiz
  rootsStageDivisor: 10,
  rootsExponent: 1.5,
  rebrotaMinRoots: 3, // a Rebrota só libera quando renderia pelo menos isto
  rebrotaFirstStage: 35, // a primeira Rebrota pede este estágio (o freio natural da 1ª edição)
  rebrotaWorthRatio: 0.5, // a aba avisa quando a Rebrota renderia 50% das Raízes já fincadas
  rebrotaStageMargin: 10, // o atalho da trilha nunca começa a menos disto do recorde
  startGoldKills: 40, // cada nível de "Bolsa herdada" dá as Patacas de 40 visagens do início

  // Amuletos: queda
  amuletBossDropChance: 0.6, // chance de um chefe derrotado deixar um amuleto
  amuletCommonDropChance: 0.015, // chance de uma visagem comum deixar um amuleto
  amuletBagSize: 20, // quantos amuletos cabem na mochila. Os vestidos não contam.

  // Amuletos: valor de um bônus = base × raridade × escala do estágio × variação
  amuletStageScaling: 0.03, // cada estágio acima do primeiro soma 3% à força do amuleto
  amuletVarianceMin: 0.85, // variação sorteada: de 85%...
  amuletVarianceMax: 1.15, // ...a 115% do valor
  amuletExtraBonusFactor: 0.4, // um bônus secundário vale 40% do bônus base do atributo dele

  // Amuletos: entalhe e desmanche
  amuletLevelBonus: 0.1, // cada nível de entalhe soma 10% aos bônus do amuleto
  carveCostBase: 4, // Cavacos do primeiro entalhe de um amuleto comum
  carveCostGrowth: 1.35, // o custo do entalhe cresce 35% por nível
  carveRefundRate: 0.5, // parte dos Cavacos de entalhe que o desmanche devolve
  salvageStageBonus: 0.04, // cada estágio acima do primeiro soma 4% ao valor do desmanche

  // Relógio do sertão
  dayLengthMs: 24 * SECONDS_PER_MINUTE * MS_PER_SECOND, // 1 dia do jogo = 24 minutos reais
  moonCycleDays: 8, // a lua completa o ciclo em 8 dias do jogo (3h12 reais)

  // Expedições. Distâncias em ladrilhos, velocidades em ladrilhos por segundo.
  expeditionTickIntervalMs: 16, // na expedição o laço roda ~60 vezes por segundo
  sceneMaxStepSeconds: 0.05, // intervalo maior que isso é dividido em passos menores
  expeditionDurationSeconds: 300, // limite de 5 minutos. Quem aguenta até o fim ganha o bônus.
  expeditionCompletionBonus: 1, // fim do tempo: a bolsa rende o dobro de visagens
  // Cada encantado a mais que saiu soma isto às Patacas e ao XP de cada visagem da bolsa. Na
  // clareira os três batem juntos; no mapa, um por vez. Sem isso, sair com três valeria menos.
  // Fatia 4 (07/12/2026): 0,75 -> 1,5 (trio 4x). A clareira do trio rende de 4 a 6 vezes a do
  // solo; com 0,75, a bolsa do solo rendia mais que o dobro da do trio, contada contra a clareira.
  expeditionTeamLootBonus: 1.5,
  // Parte da subida de nível das ondas que conta no saque (Patacas e XP). A bolsa conta a partir
  // da visagem de nível mais baixo dela: nível do saque = mais baixo + (nível − mais baixo) × isto.
  // 1 = o saque sobe 15% por nível como na clareira; 0,5 = metade dos níveis. Pesa mais em quem
  // fica muito tempo nas ondas altas (agressivo). O amuleto continua com o nível de verdade.
  expeditionWaveLootLevelShare: 0.5,
  // Regra de volume (Fatia 4): cada visagem a mais na bolsa rende um pouco menos. A visagem número
  // i (contando de 0, sem as de bônus de quem chega ao fim) vale 1 ÷ (1 + i ÷ isto): a de número
  // 10 vale a metade, a de número 20, um terço. Como a bolsa guarda as visagens agrupadas, cada
  // uma recebe a média. O total sempre cresce com mais visagens. 0 desliga a regra. Com 10, o
  // agressivo (3 a 4 vezes mais visagens) rende no máximo perto de 2 vezes o cauteloso.
  expeditionLootVolumeKills: 10,
  // Diário de Expedições (expeditionLog.ts): linhas guardadas no salvamento. A mais antiga sai.
  expeditionLogMaxEntries: 100,

  // Expedições: escala. O nível de partida acompanha o poder de quem sai (expeditionScaling.ts).
  expeditionHitsPerEnemy: 3, // no nível de partida, uma visagem comum aguenta uns 3 golpes

  // Expedições: personagem
  playerSpeed: 4,
  bodyRadius: 0.3, // metade da largura da personagem e das visagens, para a colisão
  attackRange: 4, // a personagem atira na visagem mais perto dentro desta distância
  playerBaseHp: 100, // vida no nível 1
  playerHpPerLevel: 0.1, // cada nível do encantado soma 10% da vida base
  hurtFlashSeconds: 0.25, // tempo que a personagem pisca depois de levar um golpe
  // Golpe especial padrão, só para encantado sem golpe em src/data/specials.ts. O golpe de
  // cada encantado (dano, recarga e efeitos) fica em src/data/specials.ts.
  specialDamageMultiplier: 4, // o projétil padrão vale 4 golpes comuns
  specialCooldownSeconds: 6,
  // Revezamento: quem sai vai junto (até 3), um em campo por vez, trocando pelas teclas 1, 2 e 3
  swapCooldownSeconds: 3, // tempo entre duas trocas
  // Quem entra no lugar de quem caiu fica este tempo sem levar golpe, para não cair junto
  fallInvulnerableSeconds: 1,

  // Expedições: projéteis. O comum vai na visagem mais perto e para no primeiro que acerta.
  // O especial (Rastro de fogo e o padrão) vai para o lado em que a personagem anda e
  // atravessa as visagens.
  projectileSpeed: 10,
  projectileRadius: 0.15, // metade da largura do projétil, para acertar a visagem
  projectileMaxDistance: 5, // o projétil comum some depois de andar isto sem acertar
  specialProjectileSpeed: 12,
  specialProjectileMaxDistance: 9,

  // Expedições: visagens
  enemyWanderSpeed: 0.8,
  enemyChaseSpeed: 2.2, // mais devagar que a personagem: dá para fugir
  enemyAggroRange: 9, // no começo da partida, a visagem persegue quem está mais perto que isto
  // A pista se espalha (decisão do CEO de 08/12/2026): a distância acima cresce isto a cada minuto
  // de partida, sem degraus. 9 ladrilhos no começo, 25 aos 4 minutos. O chefe persegue sempre.
  enemyAggroRangePerMinute: 4,
  enemyContactRange: 0.6, // distância entre os centros para a visagem encostar
  enemyHitCooldownSeconds: 1, // cada visagem bate no máximo uma vez por segundo
  // 24/12/2026 (docs/calibragem-v8.md): 3% e 18% -> 4% e 12%. A vida perdida ficava quase toda no
  // último minuto. Agora a encostada pesa mais até 5 níveis acima, e menos do sexto em diante (aos
  // 3:00 na Beira).
  // 26/12/2026: 4% -> 3%, junto do bônus por tamanho do time logo abaixo. O Curupira sozinho, no
  // começo do jogo, chegava ao fim em 19 de cada 100 partidas.
  enemyContactHpFraction: 0.03, // uma encostada no nível de partida tira 3% da vida máxima...
  enemyContactGrowth: 1.12, // ...e 12% a mais a cada nível acima dele (bônus do mapa e ondas)
  // Fatia 4 (07/12/2026): a encostada fica mais forte a cada encantado a mais que saiu. Três vidas
  // e o revezamento deixavam a Promessa 0 fácil demais para o trio (100% chegavam ao fim na
  // Beira). Sozinho, nada muda. Fator = 1 + bônus × (quem saiu − 1). Este é o bônus dos mapas
  // sem contactTeamBonus próprio (src/data/world.ts); a Beira da Mata tem o dela (0,2).
  // 24/12/2026: 0,05 -> 0. Com trios de verdade (um inicial, Caipora e Boitatá), só de 30% a 48%
  // chegavam ao fim no Brejo.
  // 26/12/2026: 0 -> 0,15. Com a encostada de 3%, o trio volta a levar quase os 4% de antes (3,9%)
  // e só quem sai com menos gente fica com a parte mais leve.
  enemyContactTeamBonus: 0.15,
  // Empurrão (expeditionCrowd.ts, decisão do CEO de 27/12/2026): as visagens se afastam umas das
  // outras, para não se acumularem no mesmo ponto.
  enemyPushGap: 0.8, // distância mínima entre os centros de duas visagens. 0 desliga.
  enemyPushBossGap: 1, // o Corpo-Seco abre caminho: as outras ficam a esta distância dele
  enemyPushSpeed: 4, // o mais rápido que uma é empurrada
  enemyWanderRadius: 2.5, // até onde a visagem passeia a cada vez que anda
  enemyWaitSecondsMin: 1, // tempo parada entre dois passeios: de 1...
  enemyWaitSecondsMax: 3, // ...a 3 segundos
  enemyMinSpawnDistance: 6, // visagem nova não nasce mais perto da personagem do que isto

  // Expedições: o chefe do fim (Corpo-Seco, expeditionEnemies.ts). Chega aos 4 minutos e
  // persegue sempre. Vencer rende como chefe da clareira, com amuleto garantido.
  expeditionBossSeconds: 240,
  expeditionBossHpMultiplier: 0.6, // vezes a vida de chefe da clareira no nível em que chega
  expeditionBossContactMultiplier: 1.5, // a encostada dele bate 1,5 vez a de uma visagem
  expeditionBossSpeedMultiplier: 0.7, // persegue mais devagar que as visagens

  // Expedições: pegadas de Rastro (expeditionFootprints.ts). A clareira dá poucos Rastros.
  clearingTrailMultiplier: 0.15, // a chance de Rastro da clareira (e da ausência) vale 15%
  footprintSpawnSeconds: 20, // uma pegada nova a cada 20 s (menos com mais chance de Rastro)
  footprintMaxOnMap: 2, // pegadas no chão ao mesmo tempo
  footprintDropChance: 0.05, // chance de uma visagem derrotada deixar uma pegada onde caiu
  footprintPickupRange: 0.6, // distância entre os centros para pegar a pegada
  footprintMinSpawnDistance: 5, // pegada nova surge pelo menos a esta distância da personagem

  // Expedições: ondas. Quanto mais tempo, mais visagens, mais rápido e mais fortes.
  waveStartEnemies: 6, // visagens no mapa na hora de partir
  waveMaxEnemiesStart: 8, // teto de visagens ao mesmo tempo no começo...
  waveMaxEnemiesPerMinute: 6, // ...que sobe 6 a cada minuto
  waveSpawnSecondsStart: 2, // uma visagem nova a cada 2 segundos no começo...
  waveSpawnSecondsMin: 0.8, // ...até uma a cada 0,8 segundo
  waveSpawnSpeedupPerMinute: 0.5, // o intervalo cai 0,5 segundo por minuto
  // Mínimo na tela (expeditionWaves.ts), 26/12/2026: comitiva forte derrubava mais rápido do que
  // nascia, e a tela ficava com até 2 visagens em 40% do segundo minuto. Com menos que o mínimo à
  // vista, a próxima vem logo por uma beira da tela. Vale até o Corpo-Seco chegar.
  waveMinOnScreenStart: 3, // no começo...
  waveMinOnScreenPerMinute: 1.5, // ...e mais 1,5 por minuto
  waveThinSpawnSeconds: 0.4, // intervalo entre visagens novas enquanto falta gente na tela
  waveEdgeDepth: 2, // nascem a até 2 ladrilhos da beira, do lado de fora
  waveAheadChance: 0.5, // chance de vir do lado para onde a pessoa anda. Senão, qualquer lado
  // A cada 30 s, as visagens novas nascem um nível acima. Era 60 até as bênçãos (01/12/2026):
  // com a comitiva crescendo durante a partida, as visagens precisam crescer mais rápido.
  waveLevelUpSeconds: 30,

  // Expedições: bênçãos (src/data/blessings.ts e expeditionBlessings.ts). A barra enche com
  // visagens derrotadas: a primeira bênção pede 2, e cada uma seguinte pede 1 a mais
  // (2, 3, 4, 5...; no total 2, 5, 9, 14...). A partida para enquanto a escolha está aberta.
  blessingKillsFirst: 2,
  blessingKillsStep: 1,
  blessingOptions: 3, // bênçãos sorteadas em cada escolha
} as const;
