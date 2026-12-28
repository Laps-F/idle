(() => {
  // ../j1b-montada/src/data/amulets.ts
  var AMULET_BASES = [
    {
      id: "figa",
      name: "Figa de guin\xE9",
      description: "M\xE3o fechada, talhada em madeira escura. D\xE1 mais for\xE7a a cada golpe.",
      stat: "damage",
      baseBonus: 0.12
    },
    {
      id: "guizo",
      name: "Guizo de cascavel",
      description: "Chocalha sozinho quando o perigo chega. Apressa a m\xE3o de quem luta.",
      stat: "attackSpeed",
      baseBonus: 0.05
    },
    {
      id: "moeda-furada",
      name: "Moeda furada",
      description: "Pataca velha, com um furo no meio. Dinheiro chama dinheiro.",
      stat: "gold",
      baseBonus: 0.12
    },
    {
      id: "olho-de-boi",
      name: "Olho-de-boi",
      description: "Semente grande e lustrosa, que enxerga o que o mato esconde.",
      stat: "dropChance",
      baseBonus: 0.08
    },
    {
      id: "ferradura",
      name: "Ferradura",
      description: "Achada na estrada, de pontas para cima. Guarda a sorte do golpe certeiro.",
      stat: "critChance",
      baseBonus: 0.03
    },
    {
      id: "espinho-de-mandacaru",
      name: "Espinho de mandacaru",
      description: "Comprido e duro, do cacto que aguenta a seca. Fura at\xE9 o couro de um chefe.",
      stat: "bossDamage",
      baseBonus: 0.15
    }
  ];
  var AMULET_RARITIES = [
    {
      rarity: "comum",
      weight: 62,
      bonusMultiplier: 1,
      extraBonuses: 0,
      maxLevel: 5,
      salvageValue: 1,
      carveCostMultiplier: 1
    },
    {
      rarity: "raro",
      weight: 27,
      bonusMultiplier: 1.6,
      extraBonuses: 1,
      maxLevel: 10,
      salvageValue: 3,
      carveCostMultiplier: 2
    },
    {
      rarity: "epico",
      weight: 9,
      bonusMultiplier: 2.5,
      extraBonuses: 2,
      maxLevel: 15,
      salvageValue: 9,
      carveCostMultiplier: 4
    },
    {
      rarity: "lendario",
      weight: 2,
      bonusMultiplier: 4,
      extraBonuses: 3,
      maxLevel: 20,
      salvageValue: 30,
      carveCostMultiplier: 8
    }
  ];

  // ../j1b-montada/src/data/balance.ts
  var MS_PER_SECOND = 1e3;
  var SECONDS_PER_MINUTE = 60;
  var SECONDS_PER_HOUR = 3600;
  var BALANCE = {
    // Salvamento
    // 2: amuletos. 3: Rebrota. 4: mundo aberto. 5: expedições. 6: diário. 7: Promessas (MIGRATIONS)
    saveVersion: 7,
    saveIntervalMs: 5 * MS_PER_SECOND,
    // intervalo mínimo entre gravações no localStorage
    // Laço do jogo
    tickIntervalMs: 100,
    maxSecondsWithEvents: 1,
    // acima disso a aba estava em segundo plano e os eventos são descartados
    // Progresso offline
    offlineThresholdSeconds: 2 * SECONDS_PER_MINUTE,
    // intervalo maior que isso conta como ausência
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
    rootsBonusPerRoot: 0.05,
    // bônus de dano e de Patacas por Raiz
    rootsStageDivisor: 10,
    rootsExponent: 1.5,
    rebrotaMinRoots: 3,
    // a Rebrota só libera quando renderia pelo menos isto
    rebrotaFirstStage: 35,
    // a primeira Rebrota pede este estágio (o freio natural da 1ª edição)
    rebrotaWorthRatio: 0.5,
    // a aba avisa quando a Rebrota renderia 50% das Raízes já fincadas
    rebrotaStageMargin: 10,
    // o atalho da trilha nunca começa a menos disto do recorde
    startGoldKills: 40,
    // cada nível de "Bolsa herdada" dá as Patacas de 40 visagens do início
    // Amuletos: queda
    amuletBossDropChance: 0.6,
    // chance de um chefe derrotado deixar um amuleto
    amuletCommonDropChance: 0.015,
    // chance de uma visagem comum deixar um amuleto
    amuletBagSize: 20,
    // quantos amuletos cabem na mochila. Os vestidos não contam.
    // Amuletos: valor de um bônus = base × raridade × escala do estágio × variação
    amuletStageScaling: 0.03,
    // cada estágio acima do primeiro soma 3% à força do amuleto
    amuletVarianceMin: 0.85,
    // variação sorteada: de 85%...
    amuletVarianceMax: 1.15,
    // ...a 115% do valor
    amuletExtraBonusFactor: 0.4,
    // um bônus secundário vale 40% do bônus base do atributo dele
    // Amuletos: entalhe e desmanche
    amuletLevelBonus: 0.1,
    // cada nível de entalhe soma 10% aos bônus do amuleto
    carveCostBase: 4,
    // Cavacos do primeiro entalhe de um amuleto comum
    carveCostGrowth: 1.35,
    // o custo do entalhe cresce 35% por nível
    carveRefundRate: 0.5,
    // parte dos Cavacos de entalhe que o desmanche devolve
    salvageStageBonus: 0.04,
    // cada estágio acima do primeiro soma 4% ao valor do desmanche
    // Relógio do sertão
    dayLengthMs: 24 * SECONDS_PER_MINUTE * MS_PER_SECOND,
    // 1 dia do jogo = 24 minutos reais
    moonCycleDays: 8,
    // a lua completa o ciclo em 8 dias do jogo (3h12 reais)
    // Expedições. Distâncias em ladrilhos, velocidades em ladrilhos por segundo.
    expeditionTickIntervalMs: 16,
    // na expedição o laço roda ~60 vezes por segundo
    sceneMaxStepSeconds: 0.05,
    // intervalo maior que isso é dividido em passos menores
    expeditionDurationSeconds: 300,
    // limite de 5 minutos. Quem aguenta até o fim ganha o bônus.
    expeditionCompletionBonus: 1,
    // fim do tempo: a bolsa rende o dobro de visagens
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
    expeditionHitsPerEnemy: 3,
    // no nível de partida, uma visagem comum aguenta uns 3 golpes
    // Expedições: personagem
    playerSpeed: 4,
    bodyRadius: 0.3,
    // metade da largura da personagem e das visagens, para a colisão
    attackRange: 4,
    // a personagem atira na visagem mais perto dentro desta distância
    playerBaseHp: 100,
    // vida no nível 1
    playerHpPerLevel: 0.1,
    // cada nível do encantado soma 10% da vida base
    hurtFlashSeconds: 0.25,
    // tempo que a personagem pisca depois de levar um golpe
    // Golpe especial padrão, só para encantado sem golpe em src/data/specials.ts. O golpe de
    // cada encantado (dano, recarga e efeitos) fica em src/data/specials.ts.
    specialDamageMultiplier: 4,
    // o projétil padrão vale 4 golpes comuns
    specialCooldownSeconds: 6,
    // Revezamento: quem sai vai junto (até 3), um em campo por vez, trocando pelas teclas 1, 2 e 3
    swapCooldownSeconds: 3,
    // tempo entre duas trocas
    // Quem entra no lugar de quem caiu fica este tempo sem levar golpe, para não cair junto
    fallInvulnerableSeconds: 1,
    // Expedições: projéteis. O comum vai na visagem mais perto e para no primeiro que acerta.
    // O especial (Rastro de fogo e o padrão) vai para o lado em que a personagem anda e
    // atravessa as visagens.
    projectileSpeed: 10,
    projectileRadius: 0.15,
    // metade da largura do projétil, para acertar a visagem
    projectileMaxDistance: 5,
    // o projétil comum some depois de andar isto sem acertar
    specialProjectileSpeed: 12,
    specialProjectileMaxDistance: 9,
    // Expedições: visagens
    enemyWanderSpeed: 0.8,
    enemyChaseSpeed: 2.2,
    // mais devagar que a personagem: dá para fugir
    enemyAggroRange: 9,
    // no começo da partida, a visagem persegue quem está mais perto que isto
    // A pista se espalha (decisão do CEO de 08/12/2026): a distância acima cresce isto a cada minuto
    // de partida, sem degraus. 9 ladrilhos no começo, 25 aos 4 minutos. O chefe persegue sempre.
    enemyAggroRangePerMinute: 4,
    enemyContactRange: 0.6,
    // distância entre os centros para a visagem encostar
    enemyHitCooldownSeconds: 1,
    // cada visagem bate no máximo uma vez por segundo
    // 24/12/2026 (docs/calibragem-v8.md): 3% e 18% -> 4% e 12%. A vida perdida ficava quase toda no
    // último minuto. Agora a encostada pesa mais até 5 níveis acima, e menos do sexto em diante (aos
    // 3:00 na Beira).
    // 26/12/2026: 4% -> 3%, junto do bônus por tamanho do time logo abaixo. O Curupira sozinho, no
    // começo do jogo, chegava ao fim em 19 de cada 100 partidas.
    enemyContactHpFraction: 0.03,
    // uma encostada no nível de partida tira 3% da vida máxima...
    enemyContactGrowth: 1.12,
    // ...e 12% a mais a cada nível acima dele (bônus do mapa e ondas)
    // Fatia 4 (07/12/2026): a encostada fica mais forte a cada encantado a mais que saiu. Três vidas
    // e o revezamento deixavam a Promessa 0 fácil demais para o trio (100% chegavam ao fim na
    // Beira). Sozinho, nada muda. Fator = 1 + bônus × (quem saiu − 1). Este é o bônus dos mapas
    // sem contactTeamBonus próprio (src/data/world.ts); a Beira da Mata tem o dela (0,2).
    // 24/12/2026: 0,05 -> 0. Com trios de verdade (um inicial, Caipora e Boitatá), só de 30% a 48%
    // chegavam ao fim no Brejo.
    // 26/12/2026: 0 -> 0,15. Com a encostada de 3%, o trio volta a levar quase os 4% de antes (3,9%)
    // e só quem sai com menos gente fica com a parte mais leve.
    enemyContactTeamBonus: 0.15,
    enemyWanderRadius: 2.5,
    // até onde a visagem passeia a cada vez que anda
    enemyWaitSecondsMin: 1,
    // tempo parada entre dois passeios: de 1...
    enemyWaitSecondsMax: 3,
    // ...a 3 segundos
    enemyMinSpawnDistance: 6,
    // visagem nova não nasce mais perto da personagem do que isto
    // Expedições: o chefe do fim (Corpo-Seco, expeditionEnemies.ts). Chega aos 4 minutos e
    // persegue sempre. Vencer rende como chefe da clareira, com amuleto garantido.
    expeditionBossSeconds: 240,
    expeditionBossHpMultiplier: 0.6,
    // vezes a vida de chefe da clareira no nível em que chega
    expeditionBossContactMultiplier: 1.5,
    // a encostada dele bate 1,5 vez a de uma visagem
    expeditionBossSpeedMultiplier: 0.7,
    // persegue mais devagar que as visagens
    // Expedições: pegadas de Rastro (expeditionFootprints.ts). A clareira dá poucos Rastros.
    clearingTrailMultiplier: 0.15,
    // a chance de Rastro da clareira (e da ausência) vale 15%
    footprintSpawnSeconds: 20,
    // uma pegada nova a cada 20 s (menos com mais chance de Rastro)
    footprintMaxOnMap: 2,
    // pegadas no chão ao mesmo tempo
    footprintDropChance: 0.05,
    // chance de uma visagem derrotada deixar uma pegada onde caiu
    footprintPickupRange: 0.6,
    // distância entre os centros para pegar a pegada
    footprintMinSpawnDistance: 5,
    // pegada nova surge pelo menos a esta distância da personagem
    // Expedições: ondas. Quanto mais tempo, mais visagens, mais rápido e mais fortes.
    waveStartEnemies: 6,
    // visagens no mapa na hora de partir
    waveMaxEnemiesStart: 8,
    // teto de visagens ao mesmo tempo no começo...
    waveMaxEnemiesPerMinute: 6,
    // ...que sobe 6 a cada minuto
    waveSpawnSecondsStart: 2,
    // uma visagem nova a cada 2 segundos no começo...
    waveSpawnSecondsMin: 0.8,
    // ...até uma a cada 0,8 segundo
    waveSpawnSpeedupPerMinute: 0.5,
    // o intervalo cai 0,5 segundo por minuto
    // Mínimo na tela (expeditionWaves.ts), 26/12/2026: comitiva forte derrubava mais rápido do que
    // nascia, e a tela ficava com até 2 visagens em 40% do segundo minuto. Com menos que o mínimo à
    // vista, a próxima vem logo por uma beira da tela. Vale até o Corpo-Seco chegar.
    waveMinOnScreenStart: 3,
    // no começo...
    waveMinOnScreenPerMinute: 1.5,
    // ...e mais 1,5 por minuto
    waveThinSpawnSeconds: 0.4,
    // intervalo entre visagens novas enquanto falta gente na tela
    waveEdgeDepth: 2,
    // nascem a até 2 ladrilhos da beira, do lado de fora
    waveAheadChance: 0.5,
    // chance de vir do lado para onde a pessoa anda. Senão, qualquer lado
    // A cada 30 s, as visagens novas nascem um nível acima. Era 60 até as bênçãos (01/12/2026):
    // com a comitiva crescendo durante a partida, as visagens precisam crescer mais rápido.
    waveLevelUpSeconds: 30,
    // Expedições: bênçãos (src/data/blessings.ts e expeditionBlessings.ts). A barra enche com
    // visagens derrotadas: a primeira bênção pede 2, e cada uma seguinte pede 1 a mais
    // (2, 3, 4, 5...; no total 2, 5, 9, 14...). A partida para enquanto a escolha está aberta.
    blessingKillsFirst: 2,
    blessingKillsStep: 1,
    blessingOptions: 3
    // bênçãos sorteadas em cada escolha
  };

  // ../j1b-montada/src/data/encantados.ts
  var STARTERS = [
    {
      id: "saci",
      name: "Saci",
      origin: "vento",
      rarity: "comum",
      baseAttack: 3,
      attackInterval: 1,
      isStarter: true,
      pact: null,
      verse: [
        "Num p\xE9 s\xF3, de vento e riso,",
        "roda, some e d\xE1 um n\xF3.",
        "Quem persegue perde o siso,",
        "quem faz gra\xE7a n\xE3o anda s\xF3."
      ].join("\n")
    },
    {
      id: "curupira",
      name: "Curupira",
      origin: "mata",
      rarity: "comum",
      baseAttack: 6,
      attackInterval: 1.8,
      isStarter: true,
      pact: null,
      verse: [
        "P\xE9 virado engana o rastro",
        "de quem entra pra ferir.",
        "Quem respeita acha o lastro",
        "do caminho pra sair."
      ].join("\n")
    },
    {
      id: "iara",
      name: "Iara",
      origin: "agua",
      rarity: "comum",
      baseAttack: 4.5,
      attackInterval: 1.4,
      isStarter: true,
      pact: null,
      verse: [
        "Canta a Iara, o rio escuta,",
        "prata fina vem do fundo.",
        "Quem n\xE3o teme a \xE1gua bruta",
        "carrega o brilho do mundo."
      ].join("\n")
    }
  ];
  var PACT_ENCANTADOS = [
    {
      id: "caipora",
      name: "Caipora",
      origin: "mata",
      rarity: "raro",
      baseAttack: 9,
      attackInterval: 1.6,
      isStarter: false,
      pact: {
        trailsNeeded: 3,
        offerings: [{ itemId: "mel-silvestre", amount: 5 }]
      },
      verse: [
        "Montada em porco-do-mato,",
        "conta os bichos, um a um.",
        "Deixe mel no p\xE9 do mato",
        "e n\xE3o falta amparo algum."
      ].join("\n")
    },
    {
      id: "boitata",
      name: "Boitat\xE1",
      origin: "fogo",
      rarity: "epico",
      baseAttack: 22,
      attackInterval: 2.4,
      isStarter: false,
      pact: {
        trailsNeeded: 5,
        offerings: [
          { itemId: "brasa-viva", amount: 3 },
          { itemId: "cipo-trancado", amount: 8 }
        ],
        dayPhase: "noite"
      },
      verse: [
        "Cobra de fogo na campina,",
        "olho aceso noite afora.",
        "Queima s\xF3 quem desatina",
        "e p\xF5e fogo fora de hora."
      ].join("\n")
    }
  ];
  var ENCANTADOS = [...STARTERS, ...PACT_ENCANTADOS];

  // ../j1b-montada/src/data/enemies.ts
  var MATA_ATLANTICA_ENEMIES = [
    {
      id: "visagem-da-neblina",
      name: "Visagem da Neblina",
      hpMultiplier: 1,
      goldMultiplier: 1,
      xpMultiplier: 1,
      drops: [{ itemId: "mel-silvestre", chance: 0.12, min: 1, max: 1 }]
    },
    {
      id: "vulto-da-capoeira",
      name: "Vulto da Capoeira",
      hpMultiplier: 1.25,
      goldMultiplier: 1.3,
      xpMultiplier: 1.2,
      drops: [{ itemId: "cipo-trancado", chance: 0.15, min: 1, max: 2 }]
    },
    {
      id: "assombro-do-brejo",
      name: "Assombro do Brejo",
      hpMultiplier: 0.8,
      goldMultiplier: 0.8,
      xpMultiplier: 0.9,
      drops: [
        { itemId: "mel-silvestre", chance: 0.08, min: 1, max: 1 },
        { itemId: "cipo-trancado", chance: 0.08, min: 1, max: 1 }
      ]
    }
  ];
  var BOSSES = [
    {
      id: "corpo-seco",
      name: "Corpo-Seco",
      hpMultiplier: 1,
      goldMultiplier: 1,
      xpMultiplier: 1,
      drops: [
        { itemId: "brasa-viva", chance: 0.5, min: 1, max: 1 },
        { itemId: "mel-silvestre", chance: 1, min: 1, max: 2 }
      ]
    }
  ];
  var ENEMIES = [...MATA_ATLANTICA_ENEMIES, ...BOSSES];

  // ../j1b-montada/src/data/items.ts
  var ITEMS = [
    {
      id: "mel-silvestre",
      name: "Mel silvestre",
      description: "Favo colhido em oco de \xE1rvore. A Caipora n\xE3o resiste.",
      rarity: "comum"
    },
    {
      id: "cipo-trancado",
      name: "Cip\xF3 tran\xE7ado",
      description: "Cip\xF3 firme, bom para amarrar promessa e segurar fogo.",
      rarity: "comum"
    },
    {
      id: "brasa-viva",
      name: "Brasa viva",
      description: "Sobra acesa do Corpo-Seco. N\xE3o apaga nem debaixo de chuva.",
      rarity: "raro"
    }
  ];

  // ../j1b-montada/src/data/juazeiro.ts
  var JUAZEIRO_NODES = [
    // Força
    {
      id: "cerne-duro",
      branch: "forca",
      name: "Cerne duro",
      description: "+15% de dano por n\xEDvel.",
      effect: "damage",
      valuePerLevel: 0.15,
      maxLevel: 10,
      costBase: 1,
      costStep: 1
    },
    {
      id: "espinho-velho",
      branch: "forca",
      name: "Espinho velho",
      description: "+20% de dano contra chefes por n\xEDvel.",
      effect: "bossDamage",
      valuePerLevel: 0.2,
      maxLevel: 5,
      costBase: 2,
      costStep: 2
    },
    {
      id: "folego-de-vaqueiro",
      branch: "forca",
      name: "F\xF4lego de vaqueiro",
      description: "+3 segundos no tempo do chefe por n\xEDvel.",
      effect: "bossTime",
      valuePerLevel: 3,
      maxLevel: 5,
      costBase: 3,
      costStep: 2
    },
    {
      id: "golpe-de-facao",
      branch: "forca",
      name: "Golpe de fac\xE3o",
      description: "+3% de chance de cr\xEDtico por n\xEDvel.",
      effect: "critChance",
      valuePerLevel: 0.03,
      maxLevel: 5,
      costBase: 4,
      costStep: 2
    },
    // Vento
    {
      id: "atalho-da-trilha",
      branch: "vento",
      name: "Atalho da trilha",
      description: "Cada edi\xE7\xE3o come\xE7a 5 est\xE1gios \xE0 frente por n\xEDvel.",
      effect: "startStage",
      valuePerLevel: 5,
      maxLevel: 4,
      costBase: 3,
      costStep: 3
    },
    {
      id: "bolsa-herdada",
      branch: "vento",
      name: "Bolsa herdada",
      description: "Cada edi\xE7\xE3o come\xE7a com as Patacas de 40 visagens por n\xEDvel.",
      effect: "startGold",
      valuePerLevel: 1,
      maxLevel: 3,
      costBase: 2,
      costStep: 2
    },
    {
      id: "mao-ligeira",
      branch: "vento",
      name: "M\xE3o ligeira",
      description: "Libera a compra autom\xE1tica de melhorias, que voc\xEA liga e desliga.",
      effect: "autoBuy",
      valuePerLevel: 1,
      maxLevel: 1,
      costBase: 8,
      costStep: 0
    },
    {
      id: "rede-de-dormir",
      branch: "vento",
      name: "Rede de dormir",
      description: "A aus\xEAncia rende 10% a mais por n\xEDvel (come\xE7a em 50%).",
      effect: "offlineEfficiency",
      valuePerLevel: 0.1,
      maxLevel: 3,
      costBase: 4,
      costStep: 4
    },
    {
      id: "noite-comprida",
      branch: "vento",
      name: "Noite comprida",
      description: "+2 horas no teto da aus\xEAncia por n\xEDvel (come\xE7a em 8 horas).",
      effect: "offlineCap",
      valuePerLevel: 7200,
      // 2 horas, em segundos
      maxLevel: 2,
      costBase: 6,
      costStep: 6
    },
    // Lua
    {
      id: "faro-de-mateiro",
      branch: "lua",
      name: "Faro de mateiro",
      description: "+25% de chance de Rastro por n\xEDvel.",
      effect: "trailChance",
      valuePerLevel: 0.25,
      maxLevel: 4,
      costBase: 2,
      costStep: 2
    },
    {
      id: "mao-de-rezadeira",
      branch: "lua",
      name: "M\xE3o de rezadeira",
      description: "+25% de chance de Oferenda por n\xEDvel.",
      effect: "itemChance",
      valuePerLevel: 0.25,
      maxLevel: 4,
      costBase: 2,
      costStep: 2
    },
    {
      id: "patua",
      branch: "lua",
      name: "Patu\xE1",
      description: "+20% de chance de amuleto por n\xEDvel.",
      effect: "amuletChance",
      valuePerLevel: 0.2,
      maxLevel: 5,
      costBase: 3,
      costStep: 2
    },
    {
      id: "bornal-fundo",
      branch: "lua",
      name: "Bornal fundo",
      description: "+10 vagas na mochila de amuletos por n\xEDvel.",
      effect: "bagSize",
      valuePerLevel: 10,
      maxLevel: 3,
      costBase: 3,
      costStep: 3
    }
  ];

  // ../j1b-montada/src/data/synergies.ts
  var SYNERGIES = [
    {
      origin: "mata",
      name: "Guarda da Mata",
      description: "+20% de chance de Oferenda e de Rastro.",
      membersNeeded: 2,
      stat: "dropChance",
      bonus: 0.2
    },
    {
      origin: "agua",
      name: "Mar\xE9 Cheia",
      description: "+20% de Patacas.",
      membersNeeded: 2,
      stat: "gold",
      bonus: 0.2
    },
    {
      origin: "vento",
      name: "Redemoinho",
      description: "+15% de velocidade de ataque.",
      membersNeeded: 2,
      stat: "attackSpeed",
      bonus: 0.15
    },
    {
      origin: "fogo",
      name: "Fogo Corredor",
      description: "+25% de dano contra chefes.",
      membersNeeded: 2,
      stat: "bossDamage",
      bonus: 0.25
    },
    {
      origin: "noite",
      name: "Hora Morta",
      description: "+15% de chance de cr\xEDtico durante a noite.",
      membersNeeded: 2,
      stat: "critChance",
      bonus: 0.15,
      dayPhase: "noite"
    }
  ];

  // ../j1b-montada/src/data/gifts.ts
  var GIFTS = [
    {
      encantadoId: "saci",
      name: "Ligeireza",
      description: "+10% de velocidade de ataque da comitiva.",
      stat: "attackSpeed",
      bonus: 0.1
    },
    {
      encantadoId: "curupira",
      name: "Dono da mata",
      description: "+15% de chance de Oferenda.",
      stat: "itemChance",
      bonus: 0.15
    },
    {
      encantadoId: "iara",
      name: "Brilho do rio",
      description: "+15% de Patacas.",
      stat: "gold",
      bonus: 0.15
    },
    {
      encantadoId: "caipora",
      name: "Faro de ca\xE7a",
      description: "+15% de chance de Rastro.",
      stat: "trailChance",
      bonus: 0.15
    },
    {
      encantadoId: "boitata",
      name: "Fogo que guarda",
      description: "+20% de dano contra chefes.",
      stat: "bossDamage",
      bonus: 0.2
    }
  ];

  // ../j1b-montada/src/data/upgrades.ts
  var UPGRADES = [
    {
      id: "reza-forte",
      name: "Reza forte",
      description: "+10% de dano por n\xEDvel.",
      baseCost: 10,
      costFactor: 1.15,
      stat: "damage",
      bonusPerLevel: 0.1
    },
    {
      id: "passo-ligeiro",
      name: "Passo ligeiro",
      description: "+2% de velocidade de ataque por n\xEDvel.",
      baseCost: 25,
      costFactor: 1.22,
      stat: "attackSpeed",
      bonusPerLevel: 0.02,
      maxLevel: 50
    },
    {
      id: "bolsa-de-couro",
      name: "Bolsa de couro",
      description: "+10% de Patacas por n\xEDvel.",
      baseCost: 40,
      costFactor: 1.18,
      stat: "gold",
      bonusPerLevel: 0.1
    },
    {
      id: "olho-de-mateiro",
      name: "Olho de mateiro",
      description: "+3% de chance de Oferenda e de Rastro por n\xEDvel.",
      baseCost: 60,
      costFactor: 1.25,
      stat: "dropChance",
      bonusPerLevel: 0.03,
      maxLevel: 25
    }
  ];

  // ../j1b-montada/src/data/zones.ts
  var ZONES = [
    {
      id: "mata-atlantica",
      biome: "mata-atlantica",
      name: "Mata Atl\xE2ntica",
      stageCount: 10,
      enemyIds: ["visagem-da-neblina", "vulto-da-capoeira", "assombro-do-brejo"],
      bossId: "corpo-seco",
      killsToBoss: 10,
      bossTimeLimit: 30,
      encounters: [
        { encantadoId: "caipora", trailChance: 0.12 },
        { encantadoId: "boitata", trailChance: 0.08, dayPhase: "noite" }
      ]
    }
  ];

  // ../j1b-montada/src/data/expeditionLoot.ts
  var EXPEDITION_LOOT = [
    {
      mapId: "beira-da-mata",
      goldMultiplier: 2.7,
      xpMultiplier: 2.7,
      amuletChance: 0.06,
      drops: [
        { itemId: "mel-silvestre", chance: 0.2, min: 1, max: 2 },
        { itemId: "cipo-trancado", chance: 0.12, min: 1, max: 1 }
      ]
    },
    {
      mapId: "brejo-escuro",
      goldMultiplier: 2.85,
      xpMultiplier: 2.85,
      amuletChance: 0.08,
      drops: [
        { itemId: "cipo-trancado", chance: 0.2, min: 1, max: 2 },
        { itemId: "mel-silvestre", chance: 0.1, min: 1, max: 1 },
        // A única fonte de brasa viva fora do Corpo-Seco da clareira
        { itemId: "brasa-viva", chance: 0.04, min: 1, max: 1 }
      ]
    }
  ];

  // ../j1b-montada/src/data/forestTurns.ts
  var FOREST_TURNS = {
    turns: [
      { id: "estouro", name: "Estouro" },
      { id: "cerracao", name: "Cerra\xE7\xE3o" },
      { id: "atoleiro", name: "Atoleiro" },
      { id: "mula", name: "Mula sem cabe\xE7a" },
      { id: "botija", name: "Botija" }
    ],
    startSeconds: [40, 90, 140, 190],
    // Mais que o respiro e a virada juntos (26 s): nenhuma virada divide a tela com o Corpo-Seco
    bossMarginSeconds: 30,
    breathSeconds: 6,
    lostTrailSeconds: 3,
    turnSeconds: 20,
    viewWidth: 20,
    viewHeight: 12,
    viewMargin: 0.5,
    // metade do desenho de uma visagem, com folga
    minEnemies: 6,
    minPlayerDistance: 4,
    maxPlayerDistance: 9,
    minGap: 1.2,
    // Estouro: a árvore é o abrigo. Com o mapa perto do teto, 31% das filas saíam com 3 Vultos ou
    // menos, e isso não é uma fila (24/12/2026): minLine vale mesmo passando um pouco do teto.
    stampede: {
      enemyId: "vulto-da-capoeira",
      maxLine: 10,
      minLine: 5,
      windupSeconds: 1.1,
      distance: 14,
      minRun: 3,
      edgeInset: 1
    },
    // Cerração: ler as marcas no chão
    fog: {
      enemyId: "visagem-da-neblina",
      pulses: 3,
      firstPulseSeconds: 1,
      pulseEverySeconds: 6,
      windupSeconds: 1,
      maxMarks: 5,
      markGap: 1.2,
      fadeSeconds: 2
    },
    // Atoleiro: escolher o caminho. A lama nova nunca fecha a saída.
    mire: {
      enemyId: "assombro-do-brejo",
      maxPools: 14,
      behaviorRate: 2,
      clearDirections: 4,
      clearDistance: 3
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
      maxEscape: 5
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
      holdSeconds: 3,
      // 25/12/2026: 4 -> 3. Quem desvia muito não conseguia encher nenhum
      healFraction: 0.25
    },
    // Botija: a luz é mais lenta que a personagem (playerSpeed: 4), então dá para alcançar
    botija: {
      minDistance: 6,
      maxDistance: 8,
      maxPath: 14,
      exitGap: 3,
      speed: 3.2,
      reach: 0.8,
      lookAhead: 1.5
    }
  };

  // ../j1b-montada/src/data/expeditionPreparations.ts
  var EXPEDITION_PREPARATIONS = [
    {
      id: "favo-no-toco",
      name: "Favo no toco",
      description: "O cheiro do mel atrai mais visagens e mais saque: a bolsa rende 40% a mais de Patacas e XP, e o perigo tamb\xE9m cresce.",
      cost: { "mel-silvestre": 3 },
      // Perigo menor que antes (era 1,5 e 1,5): com ele, o Favo derrubava de 35 a 55 pontos de
      // concluídas no Brejo (robô, Fatia 3, 07/12/2026). O perigo 1,1 fica: é o risco do Favo.
      modifiers: { spawnRate: 1.1, maxEnemies: 1.1 },
      // 1,3 -> 1,4 no fecho da Fatia 4: com a regra de volume, as visagens a mais que o Favo traz
      // rendem menos, e o bônus maior compensa.
      bagMultiplier: 1.4
    },
    {
      id: "trilha-de-cipo",
      name: "Trilha de cip\xF3",
      description: "Cip\xF3 tran\xE7ado amarrado nas \xE1rvores: as pegadas aparecem duas vezes mais.",
      cost: { "cipo-trancado": 3 },
      modifiers: { footprintRate: 2 }
    },
    {
      id: "brasa-no-bornal",
      name: "Brasa no bornal",
      description: "Uma brasa viva guardada: o golpe especial bate o dobro e recarrega mais r\xE1pido.",
      cost: { "brasa-viva": 1 },
      modifiers: { specialDamage: 2, specialCooldown: 2 / 3 }
    }
  ];

  // ../j1b-montada/src/data/specials.ts
  var SPECIALS = [
    {
      encantadoId: "saci",
      name: "Redemoinho",
      description: "Some no vento por 1 segundo e empurra as visagens em volta.",
      cooldownSeconds: 6,
      effects: [
        { kind: "invulnerable", seconds: 1 },
        { kind: "push", radius: 2.5, distance: 2.5, damageMultiplier: 1 }
      ]
    },
    {
      encantadoId: "curupira",
      name: "P\xE9s virados",
      description: "Deixa pegadas ao contr\xE1rio: as visagens por perto perdem a pista por 3 segundos.",
      // 24/12/2026: 8 -> 6. Quem bate mais devagar precisa do golpe mais vezes: sozinho, com 5
      // minutos de clareira, só 3% chegavam ao fim na Beira (docs/calibragem-v8.md).
      cooldownSeconds: 6,
      effects: [{ kind: "confuse", radius: 6, seconds: 3 }]
    },
    {
      encantadoId: "iara",
      name: "Canto da Iara",
      description: "Um canto que acalma: recupera 25% da vida.",
      cooldownSeconds: 10,
      effects: [{ kind: "heal", fraction: 0.25 }]
    },
    {
      encantadoId: "caipora",
      name: "Assobio",
      description: "As visagens por perto ficam lentas por 4 segundos, e uma pegada aparece.",
      cooldownSeconds: 8,
      effects: [
        { kind: "slow", radius: 4, seconds: 4, speedMultiplier: 0.4 },
        { kind: "footprint" }
      ]
    },
    {
      encantadoId: "boitata",
      name: "Rastro de fogo",
      description: "Uma labareda que atravessa as visagens e deixa todas queimando por 3 segundos.",
      cooldownSeconds: 6,
      effects: [{ kind: "projectile", damageMultiplier: 4, burnDpsMultiplier: 0.5, burnSeconds: 3 }]
    }
  ];

  // ../j1b-montada/src/data/attacks.ts
  var ATTACKS = {
    extraShare: 0.6,
    styles: [
      {
        encantadoId: "saci",
        name: "P\xE9 de vento",
        description: "Atravessa a primeira visagem e acerta mais uma atr\xE1s dela, mais fraco.",
        effect: { kind: "pierce", extraTargets: 1 }
      },
      {
        encantadoId: "curupira",
        name: "Passo ao contr\xE1rio",
        description: "A cada golpe sai outro, mais fraco, para tr\xE1s de quem anda.",
        effect: { kind: "back" }
      },
      {
        encantadoId: "iara",
        name: "Respingo",
        description: "Espirra em quem est\xE1 colado no alvo, mais fraco, e deixa todos lentos por um instante.",
        effect: { kind: "splash", radius: 1.2, slowSeconds: 0.8, slowMultiplier: 0.7 }
      },
      {
        encantadoId: "caipora",
        name: "Salto do caititu",
        description: "Depois do alvo, pula para a visagem mais perto dele, mais fraco.",
        effect: { kind: "bounce", range: 3 }
      },
      {
        encantadoId: "boitata",
        name: "Fogo que fica",
        description: "O alvo continua queimando por 2 segundos depois do golpe.",
        effect: { kind: "burn", seconds: 2 }
      }
    ]
  };

  // ../j1b-montada/src/data/blessings.ts
  var TEAM_DEFAULTS = {
    encantadoId: null,
    weight: 10,
    specialPower: 1,
    specialCooldown: 1,
    needsFootprints: false
  };
  var TEAM_BLESSINGS = [
    {
      ...TEAM_DEFAULTS,
      id: "mao-benta",
      name: "M\xE3o benta",
      description: "O golpe comum bate 20% mais forte.",
      maxStacks: 3,
      modifiers: { attackDamage: 1.2 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "vento-a-favor",
      name: "Vento a favor",
      description: "O golpe comum sai 15% mais r\xE1pido.",
      maxStacks: 3,
      modifiers: { attackSpeed: 1.15 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "olho-comprido",
      name: "Olho comprido",
      description: "O golpe comum mira e voa 20% mais longe.",
      maxStacks: 3,
      modifiers: { attackRange: 1.2 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "dois-caminhos",
      name: "Dois caminhos",
      description: "O golpe comum solta um proj\xE9til a mais, numa outra visagem por perto.",
      maxStacks: 1,
      modifiers: { extraProjectiles: 1 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "corpo-fechado",
      name: "Corpo fechado",
      description: "As encostadas tiram 15% menos vida.",
      maxStacks: 3,
      modifiers: { damageTaken: 0.85 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "agua-benta",
      name: "\xC1gua benta",
      description: "Cada visagem derrotada cura 2% da vida de quem est\xE1 em campo.",
      maxStacks: 3,
      modifiers: { healOnKill: 0.02 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "pe-ligeiro",
      name: "P\xE9 ligeiro",
      description: "Quem est\xE1 em campo anda 10% mais r\xE1pido.",
      maxStacks: 3,
      modifiers: { playerSpeed: 1.1 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "paciencia-de-santo",
      name: "Paci\xEAncia de santo",
      description: "Os golpes especiais de todos recarregam 15% mais r\xE1pido.",
      maxStacks: 3,
      modifiers: { specialCooldown: 0.85 }
    },
    {
      ...TEAM_DEFAULTS,
      id: "chamado-do-rastro",
      name: "Chamado do rastro",
      description: "As pegadas s\xE3o pegas de 3 vezes mais longe.",
      maxStacks: 1,
      modifiers: { pickupRange: 3 },
      needsFootprints: true
    }
  ];
  var PERSONAL_DEFAULTS = {
    weight: 6,
    maxStacks: 2,
    modifiers: {},
    specialPower: 1.4,
    specialCooldown: 0.85,
    needsFootprints: false
  };
  var PERSONAL_BLESSINGS = [
    {
      ...PERSONAL_DEFAULTS,
      id: "gorro-encantado",
      name: "Gorro encantado",
      description: "O Redemoinho do Saci fica 40% mais largo, longo e forte, e recarrega 15% mais r\xE1pido.",
      encantadoId: "saci"
    },
    {
      ...PERSONAL_DEFAULTS,
      id: "pes-bem-virados",
      name: "P\xE9s bem virados",
      description: "Os P\xE9s virados do Curupira alcan\xE7am e duram 40% mais, e recarregam 15% mais r\xE1pido.",
      encantadoId: "curupira",
      // 25/12/2026: 2 -> 1. Com duas, o golpe durava mais que a recarga, e quase nenhuma visagem por
      // perto voltava a perseguir: o fim da partida perdia a pressão.
      maxStacks: 1
    },
    {
      ...PERSONAL_DEFAULTS,
      id: "voz-do-rio",
      name: "Voz do rio",
      description: "O Canto da Iara cura 40% a mais e recarrega 15% mais r\xE1pido.",
      encantadoId: "iara"
    },
    {
      ...PERSONAL_DEFAULTS,
      id: "montada-no-caititu",
      name: "Montada no caititu",
      description: "O Assobio da Caipora alcan\xE7a 40% mais longe e dura mais, e recarrega 15% mais r\xE1pido.",
      encantadoId: "caipora"
    },
    {
      ...PERSONAL_DEFAULTS,
      id: "olhos-de-brasa",
      name: "Olhos de brasa",
      description: "O Rastro de fogo do Boitat\xE1 bate e queima 40% mais, e recarrega 15% mais r\xE1pido.",
      encantadoId: "boitata"
    }
  ];
  var BLESSINGS = [...TEAM_BLESSINGS, ...PERSONAL_BLESSINGS];

  // ../j1b-montada/src/data/bonds.ts
  var BOND = {
    costPerLevel: 5,
    damagePerLevel: 0.05
  };
  var BOND_MILESTONES = [
    { level: 1, title: "Conhecido", titleFeminine: "Conhecida", originBonus: 0 },
    { level: 5, title: "Compadre", titleFeminine: "Comadre", originBonus: 0.03 },
    { level: 10, title: "Parente", titleFeminine: "Parente", originBonus: 0.06 },
    { level: 20, title: "De casa", titleFeminine: "De casa", originBonus: 0.1 }
  ];
  var BOND_FEMININE = ["iara", "caipora"];
  var BOND_VERSES = {
    saci: [
      [
        "Deixou fumo no meu banco,",
        "deu um n\xF3 no meu cord\xE3o.",
        "Quando o vento vem de flanco,",
        "j\xE1 sei: \xE9 visita, irm\xE3o."
      ].join("\n"),
      [
        "Batizou meu redemoinho",
        "com gorro e com gargalhada.",
        "Compadre de p\xE9 sozinho",
        "n\xE3o me deixa na estrada."
      ].join("\n"),
      [
        "Hoje o vento \xE9 da fam\xEDlia,",
        "senta \xE0 mesa, rouba o p\xE3o.",
        "Quem tem Saci na mob\xEDlia",
        "nunca fica em solid\xE3o."
      ].join("\n"),
      [
        "J\xE1 n\xE3o some, j\xE1 n\xE3o foge,",
        "tem cadeira e tem cachimbo.",
        "Se o Estio vier hoje,",
        "leva um sopro e vai pro limbo."
      ].join("\n")
    ],
    curupira: [
      [
        "Vi pegada ao contr\xE1rio,",
        "segui firme e fui dar volta.",
        "Ele riu do meu fad\xE1rio",
        "e me deu a trilha solta."
      ].join("\n"),
      [
        "Compadre da mata escura,",
        "me ensinou a pisar leve.",
        "Quem respeita a criatura",
        "acha o rumo, e o rumo \xE9 breve."
      ].join("\n"),
      [
        "Cabelo de fogo aceso",
        "vem sentar junto \xE0 fogueira.",
        "J\xE1 n\xE3o sou ca\xE7ador preso,",
        "sou parente da touceira."
      ].join("\n"),
      [
        "Mora agora na soleira,",
        "p\xE9s pra tr\xE1s, olhar pra frente.",
        "Quem guardar a mata inteira",
        "tem o Curupira rente."
      ].join("\n")
    ],
    iara: [
      [
        "Cantou baixo na lagoa,",
        "n\xE3o me puxou para o fundo.",
        'Disse: "tua voz \xE9 boa,',
        'leva o rio pelo mundo."'
      ].join("\n"),
      [
        "Comadre das \xE1guas claras,",
        "me ensinou a esperar.",
        "Peixe vem, e as horas raras",
        "viram ouro devagar."
      ].join("\n"),
      [
        "Penteia o cabelo verde",
        "na beira da minha pia.",
        "Parente nunca se perde:",
        "a corrente \xE9 companhia."
      ].join("\n"),
      [
        "De casa, a mo\xE7a do rio",
        "canta a seca para fora.",
        "N\xE3o h\xE1 po\xE7o t\xE3o vazio",
        "que n\xE3o encha na demora."
      ].join("\n")
    ],
    caipora: [
      [
        "Montada no caititu,",
        "cobrou fumo na porteira.",
        'Disse: "n\xE3o ca\xE7a o tatu',
        'e te deixo a capoeira."'
      ].join("\n"),
      [
        "Comadre dos bichos todos,",
        "assobia e a mata escuta.",
        "Me ensinou os seus modos:",
        "quem respeita n\xE3o disputa."
      ].join("\n"),
      [
        "J\xE1 divide a rede e o fumo,",
        "conta causo de on\xE7a e anta.",
        "Parente que d\xE1 o rumo",
        "e na volta ainda canta."
      ].join("\n"),
      [
        "Mora agora no terreiro,",
        "com seus porcos e seu pito.",
        "Ca\xE7ador que \xE9 desordeiro",
        "some longe com um grito."
      ].join("\n")
    ],
    boitata: [
      [
        "Vi a cobra de fogo \xE0 noite",
        "correr baixo no capim.",
        "N\xE3o me deu nenhum a\xE7oite,",
        "s\xF3 piscou olhando pra mim."
      ].join("\n"),
      [
        "Compadre de olhos de brasa",
        "guarda o campo da queimada.",
        "Quem p\xF5e fogo e n\xE3o se atrasa",
        "acha a cobra enrolada."
      ].join("\n"),
      [
        "Parente da lamparina,",
        "acende a noite comprida.",
        "Quando a treva se avizinha,",
        "ele vira a nossa guarida."
      ].join("\n"),
      [
        "De casa, dorme no fog\xE3o,",
        "enrolado em cinza quente.",
        "Guarda a brasa e o cora\xE7\xE3o",
        "da clareira e de toda a gente."
      ].join("\n")
    ]
  };

  // ../j1b-montada/src/data/enemyBehaviors.ts
  var ENEMY_BEHAVIORS = {
    "visagem-da-neblina": {
      kind: "blink",
      cooldownSeconds: 5,
      windupSeconds: 0.6,
      triggerRange: 9,
      minDistance: 1.8,
      maxDistance: 3
    },
    "vulto-da-capoeira": {
      kind: "charge",
      cooldownSeconds: 4,
      windupSeconds: 0.8,
      triggerRange: 5,
      speed: 7,
      maxDistance: 5
    },
    "assombro-do-brejo": {
      kind: "mud",
      cooldownSeconds: 4,
      radius: 1.1,
      durationSeconds: 6,
      slowMultiplier: 0.55,
      maxPools: 6
    },
    // O chefe do fim da expedição investe mais devagar e com aviso mais longo
    "corpo-seco": {
      kind: "charge",
      cooldownSeconds: 5,
      windupSeconds: 1.1,
      triggerRange: 6,
      speed: 6,
      maxDistance: 6
    }
  };

  // ../j1b-montada/src/data/world.ts
  var TILES = [
    { id: "grama", symbol: ".", name: "Grama", isSolid: false },
    { id: "trilha", symbol: ":", name: "Trilha", isSolid: false },
    { id: "arvore", symbol: "T", name: "\xC1rvore", isSolid: true },
    { id: "agua", symbol: "~", name: "\xC1gua", isSolid: true }
  ];
  var EXPEDITION_MAPS = [
    {
      id: "beira-da-mata",
      name: "Beira da Mata",
      zoneId: "mata-atlantica",
      levelBonus: 0,
      layout: [
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T.....T..............T.........T",
        "T..TT..........TT..........TT..T",
        "T..TT..........TT..........TT..T",
        "T.......~~~~...................T",
        "T......~~~~~~.........T........T",
        "T.......~~~~.........TTT.......T",
        "T.....................T........T",
        "T....TT........................T",
        "T....TT.......::::::::::.......T",
        "T.::::::::::::::......::::::::.T",
        "T..............................T",
        "T.........TT...........TT......T",
        "T.........TT...........TT......T",
        "T..............~~~.............T",
        "T...TT........~~~~~.......TT...T",
        "T...TT.........~~~........TT...T",
        "T..............................T",
        "T........T..........T..........T",
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
      ],
      start: { x: 4, y: 10 },
      exit: { x: 1, y: 10 },
      enemyIds: ["visagem-da-neblina", "vulto-da-capoeira"],
      trait: "Mapa das pegadas: as pegadas surgem 1,5 vez mais r\xE1pido. Bom para pacto e la\xE7o.",
      modifiers: { footprintRate: 1.5 },
      // 24/12/2026: 0,5 -> 0,05. O 0,5 foi calibrado com Saci, Iara e Curupira juntos, que o jogo não
      // permite. Com trios de verdade, de 0% a 15% chegavam ao fim.
      // 26/12/2026: 0,05 -> 0,2, junto da encostada de 4% para 3% (src/data/balance.ts). O trio leva
      // 4,2% por encostada no nível de partida (eram 4,4%) e quem sai sozinho, 3% (eram 4%).
      contactTeamBonus: 0.2
    },
    {
      id: "brejo-escuro",
      name: "Brejo Escuro",
      zoneId: "mata-atlantica",
      levelBonus: 1,
      layout: [
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T~~~...........T......~~~~~~~~~T",
        "T~~.....~~~...........~~~~~~~~~T",
        "T......~~~~~......TT....~~~~~~~T",
        "T.......~~~.......TT......~~~~~T",
        "T...................~~.......~~T",
        "T...TT.............~~~~.......~T",
        "T...TT..............~~........~T",
        "T.............................~T",
        "T..::::::.....................~T",
        "T.:::..::::::::...............~T",
        "T..............:::::..........~T",
        "T.......~~~~.......:::........~T",
        "T......~~~~~~.................~T",
        "T.......~~~~.......TT........~~T",
        "T..TT..............TT.......~~~T",
        "T..TT......................~~~~T",
        "T~~.......T........~~~....~~~~~T",
        "T~~~~...........~~~~~~~..~~~~~~T",
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
      ],
      start: { x: 4, y: 10 },
      exit: { x: 1, y: 10 },
      enemyIds: ["assombro-do-brejo", "vulto-da-capoeira"],
      trait: "Mapa do saque e da brasa: um n\xEDvel acima, lama no ch\xE3o, mais Patacas e brasa viva."
    }
  ];

  // ../j1b-montada/src/data/promises.ts
  var PROMISES = {
    // Nível da Promessa N = âncora do mapa + levelStep × N. O Brejo fica 3 níveis acima da Beira
    // (era 2): assim, com 1 hora de clareira a Beira cai na diferença 0 e com 2 horas o Brejo cai
    // na diferença 0 e +2, em vez de as duas caírem no mesmo ponto.
    mapAnchors: {
      "beira-da-mata": 12,
      "brejo-escuro": 15
    },
    levelStep: 2,
    // Agravos, na ordem em que entram (força sem mudança na Etapa 3). Cada um usa um campo de
    // RunModifiers que já existe, com exceção de enemyBehaviorRate.
    firstAggravationPromise: 2,
    aggravations: [
      {
        id: "cerco",
        name: "Cerco",
        description: "Cabem mais visagens no mapa ao mesmo tempo.",
        modifiers: { maxEnemies: 1.2 }
      },
      {
        id: "jeito-apressado",
        name: "Jeito apressado",
        description: "Investida, sumi\xE7o e lama v\xEAm 25% mais vezes.",
        modifiers: { enemyBehaviorRate: 1.25 }
      },
      {
        id: "corpo-aberto",
        name: "Corpo aberto",
        description: "Cada encostada tira mais vida.",
        modifiers: { damageTaken: 1.2 }
      },
      {
        id: "ondas-ligeiras",
        name: "Ondas ligeiras",
        description: "Visagens novas chegam 25% mais r\xE1pido.",
        modifiers: { spawnRate: 1.25 }
      }
    ],
    // Promessa:          0  1   2   3   4   5 (e acima)
    // 4 e 5: 30 e 40 -> 50 e 80 (Fatia 5). Com o chefe mais cedo, sobra tempo para vencê-lo na
    // diferença +2 (de 2% a 5% para 15%).
    bossEarlierSeconds: [0, 0, 10, 20, 50, 80],
    lootBonusPerPromise: 0.15,
    // +15% por Promessa, só com ela cumprida
    rootsBase: 1,
    rootsEvery: 4,
    // era 3 (Fatia 5): com 2 horas, a expedição rende perto de 7 Raízes
    // Promessa liberada pelo nível (decisão do CEO de 08/12/2026)
    unlockLevelsBelow: 2,
    // O seletor abre na maior liberada, mas nunca mais que isto acima de quem sai (depois de uma
    // Rebrota, o recorde continua alto e a comitiva volta fraca)
    openLevelsAbove: 2,
    // Raízes de Promessa fácil: "não deixa de render, mas rende praticamente zero" (decisão do
    // CEO de 24/12/2026). Exatamente 4 níveis abaixo ainda rende tudo.
    easyRootsLevelsBelow: 4,
    easyRootsShare: 0.1
  };

  // ../j1b-montada/src/domain/catalog.ts
  var ENCANTADOS_BY_ID = indexById(ENCANTADOS);
  var ENEMIES_BY_ID = indexById(ENEMIES);
  var ITEMS_BY_ID = indexById(ITEMS);
  var UPGRADES_BY_ID = indexById(UPGRADES);
  var AMULET_BASES_BY_ID = indexById(AMULET_BASES);
  var JUAZEIRO_NODES_BY_ID = indexById(JUAZEIRO_NODES);
  var ZONES_BY_ID = indexById(ZONES);
  var EXPEDITION_MAPS_BY_ID = indexById(EXPEDITION_MAPS);
  var EXPEDITION_PREPARATIONS_BY_ID = indexById(EXPEDITION_PREPARATIONS);
  var BLESSINGS_BY_ID = indexById(BLESSINGS);
  var SPECIALS_BY_ENCANTADO = new Map(SPECIALS.map((special) => [special.encantadoId, special]));
  var ATTACK_STYLES_BY_ENCANTADO = new Map(
    ATTACKS.styles.map((style) => [style.encantadoId, style])
  );
  var GIFTS_BY_ENCANTADO = new Map(GIFTS.map((gift) => [gift.encantadoId, gift]));
  var EXPEDITION_LOOT_BY_MAP = new Map(EXPEDITION_LOOT.map((loot) => [loot.mapId, loot]));
  var TILES_BY_SYMBOL = new Map(TILES.map((tile) => [tile.symbol, tile]));
  function getEncantado(id) {
    return getOrThrow(ENCANTADOS_BY_ID, id, "Encantado");
  }
  function hasEncantado(id) {
    return ENCANTADOS_BY_ID.has(id);
  }
  function getEnemy(id) {
    return getOrThrow(ENEMIES_BY_ID, id, "Inimigo");
  }
  function hasEnemy(id) {
    return ENEMIES_BY_ID.has(id);
  }
  function getItem(id) {
    return getOrThrow(ITEMS_BY_ID, id, "Item");
  }
  function getZone(id) {
    return getOrThrow(ZONES_BY_ID, id, "Zona");
  }
  function getExpeditionMap(id) {
    return getOrThrow(EXPEDITION_MAPS_BY_ID, id, "Mapa");
  }
  function getExpeditionPreparation(id) {
    return getOrThrow(EXPEDITION_PREPARATIONS_BY_ID, id, "Preparo de expedi\xE7\xE3o");
  }
  function hasExpeditionPreparation(id) {
    return EXPEDITION_PREPARATIONS_BY_ID.has(id);
  }
  function getSpecial(encantadoId) {
    return getOrThrow(SPECIALS_BY_ENCANTADO, encantadoId, "Golpe especial");
  }
  function hasSpecial(encantadoId) {
    return SPECIALS_BY_ENCANTADO.has(encantadoId);
  }
  function getBlessing(id) {
    return getOrThrow(BLESSINGS_BY_ID, id, "B\xEAn\xE7\xE3o");
  }
  function hasBlessing(id) {
    return BLESSINGS_BY_ID.has(id);
  }
  function findAttackStyle(encantadoId) {
    return ATTACK_STYLES_BY_ENCANTADO.get(encantadoId) ?? null;
  }
  function findGift(encantadoId) {
    return GIFTS_BY_ENCANTADO.get(encantadoId) ?? null;
  }
  function getTileAt(map, column, row) {
    const symbol = map.layout[row]?.[column];
    return symbol === void 0 ? null : TILES_BY_SYMBOL.get(symbol) ?? null;
  }
  function getMapSize(map) {
    return { width: map.layout[0]?.length ?? 0, height: map.layout.length };
  }
  function indexById(definitions) {
    return new Map(definitions.map((definition) => [definition.id, definition]));
  }
  function getOrThrow(definitionsById, id, kind) {
    const definition = definitionsById.get(id);
    if (definition === void 0) {
      throw new Error(`${kind} com id "${id}" n\xE3o existe em src/data.`);
    }
    return definition;
  }

  // ../j1b-montada/src/domain/bonds.ts
  function getBondTotalForLevel(level) {
    const safeLevel = Math.max(0, Math.floor(level));
    return BOND.costPerLevel * safeLevel * (safeLevel + 1) / 2;
  }
  function getBondLevel(bond) {
    if (!(bond > 0) || !(BOND.costPerLevel > 0)) {
      return 0;
    }
    let level = Math.floor((Math.sqrt(1 + 8 * bond / BOND.costPerLevel) - 1) / 2);
    while (getBondTotalForLevel(level + 1) <= bond) {
      level += 1;
    }
    while (level > 0 && getBondTotalForLevel(level) > bond) {
      level -= 1;
    }
    return level;
  }
  function getBondProgress(bond) {
    const level = getBondLevel(bond);
    const start = getBondTotalForLevel(level);
    return {
      level,
      into: Math.max(0, Math.floor(bond) - start),
      needed: getBondTotalForLevel(level + 1) - start
    };
  }
  function getBondMilestone(level) {
    let reached = null;
    for (const milestone of BOND_MILESTONES) {
      if (level >= milestone.level) {
        reached = milestone;
      }
    }
    return reached;
  }
  function getNextBondMilestone(level) {
    return BOND_MILESTONES.find((milestone) => milestone.level > level) ?? null;
  }
  function getBondTitle(encantadoId, milestone) {
    return BOND_FEMININE.includes(encantadoId) ? milestone.titleFeminine : milestone.title;
  }
  function getUnlockedBondVerses(encantadoId, level) {
    const verses = BOND_VERSES[encantadoId] ?? [];
    return BOND_MILESTONES.flatMap((milestone, index) => {
      const verse = verses[index];
      return level >= milestone.level && verse !== void 0 ? [verse] : [];
    });
  }
  function getBondDamageMultiplier(bond) {
    return 1 + BOND.damagePerLevel * getBondLevel(bond);
  }
  function getBondOriginBonus(bond) {
    return getBondMilestone(getBondLevel(bond))?.originBonus ?? 0;
  }
  function sumBondOriginBonuses(state) {
    const bonuses = {
      damage: 0,
      bossDamage: 0,
      attackSpeed: 0,
      gold: 0,
      dropChance: 0,
      critChance: 0
    };
    for (const owned of Object.values(state.roster)) {
      const bonus = getBondOriginBonus(owned.bond);
      if (bonus <= 0 || !hasEncantado(owned.id)) {
        continue;
      }
      const origin = getEncantado(owned.id).origin;
      const synergy = SYNERGIES.find((entry) => entry.origin === origin);
      if (synergy !== void 0) {
        bonuses[synergy.stat] += bonus;
      }
    }
    return bonuses;
  }

  // ../j1b-montada/src/domain/clock.ts
  var NIGHT_START = 0.5;
  var FIRST_MOON_PHASE = "nova";
  var MOON_PHASES = [FIRST_MOON_PHASE, "crescente", "cheia", "minguante"];
  function getDayProgress(timestamp) {
    const positionInDay = timestamp % BALANCE.dayLengthMs;
    return positionInDay / BALANCE.dayLengthMs;
  }
  function getDayPhase(timestamp) {
    return getDayProgress(timestamp) < NIGHT_START ? "dia" : "noite";
  }
  function getMoonPhase(timestamp) {
    const dayIndex = Math.floor(timestamp / BALANCE.dayLengthMs);
    const dayInCycle = dayIndex % BALANCE.moonCycleDays;
    const daysPerPhase = BALANCE.moonCycleDays / MOON_PHASES.length;
    const phaseIndex = Math.floor(dayInCycle / daysPerPhase);
    return MOON_PHASES[phaseIndex] ?? FIRST_MOON_PHASE;
  }
  function matchesClock(requirement, timestamp) {
    const isDayPhaseRight = requirement.dayPhase === void 0 || requirement.dayPhase === getDayPhase(timestamp);
    const isMoonPhaseRight = requirement.moonPhase === void 0 || requirement.moonPhase === getMoonPhase(timestamp);
    return isDayPhaseRight && isMoonPhaseRight;
  }

  // ../j1b-montada/src/domain/formulas.ts
  function getEnemyMaxHp(stage, enemy, isBoss) {
    const baseHp = growByStage(BALANCE.enemyBaseHp, BALANCE.enemyHpGrowth, stage);
    const bossMultiplier = isBoss ? BALANCE.bossHpMultiplier : 1;
    return Math.max(1, Math.ceil(baseHp * enemy.hpMultiplier * bossMultiplier));
  }
  function getAttackDamage(encantado, level, modifiers, isBoss, bond = 0) {
    const levelMultiplier = 1 + BALANCE.damagePerLevel * level;
    const bossMultiplier = isBoss ? modifiers.bossDamage : 1;
    const bondMultiplier = getBondDamageMultiplier(bond);
    return encantado.baseAttack * levelMultiplier * bondMultiplier * modifiers.damage * bossMultiplier;
  }
  function getAttackInterval(encantado, modifiers) {
    return encantado.attackInterval / modifiers.attackSpeed;
  }
  function getRootsMultiplier(roots) {
    return 1 + BALANCE.rootsBonusPerRoot * roots;
  }
  function getExpeditionMaxHp(level) {
    return Math.round(BALANCE.playerBaseHp * (1 + BALANCE.playerHpPerLevel * (level - 1)));
  }
  function growByStage(base, growth, stage) {
    return base * Math.pow(growth, stage - 1);
  }

  // ../j1b-montada/src/utils/random.ts
  function pickRandom(options, random) {
    const index = Math.min(Math.floor(random() * options.length), options.length - 1);
    const picked = options[index];
    if (picked === void 0) {
      throw new Error("pickRandom recebeu uma lista vazia.");
    }
    return picked;
  }

  // ../j1b-montada/src/domain/juazeiro.ts
  function getNodeLevel(levels, nodeId) {
    return levels[nodeId] ?? 0;
  }
  function getJuazeiroBonuses(levels) {
    const bonuses = createEmptyJuazeiroBonuses();
    for (const node of JUAZEIRO_NODES) {
      const level = Math.min(getNodeLevel(levels, node.id), node.maxLevel);
      bonuses[node.effect] += node.valuePerLevel * level;
    }
    return bonuses;
  }
  function createEmptyJuazeiroBonuses() {
    return {
      damage: 0,
      bossDamage: 0,
      critChance: 0,
      bossTime: 0,
      startStage: 0,
      startGold: 0,
      autoBuy: 0,
      offlineEfficiency: 0,
      offlineCap: 0,
      trailChance: 0,
      itemChance: 0,
      amuletChance: 0,
      bagSize: 0
    };
  }

  // ../j1b-montada/src/domain/amulets.ts
  var RARITY_ORDER = AMULET_RARITIES.map((definition) => definition.rarity);
  function getEffectiveBonuses(amulet) {
    const levelMultiplier = 1 + BALANCE.amuletLevelBonus * amulet.level;
    return amulet.bonuses.map((bonus) => ({
      stat: bonus.stat,
      value: roundBonus(bonus.value * levelMultiplier)
    }));
  }
  function getPartyAmuletBonuses(state) {
    return state.party.flatMap((encantadoId) => {
      const amuletId = state.equipped[encantadoId];
      const amulet = amuletId === void 0 ? void 0 : state.amulets[amuletId];
      return amulet === void 0 ? [] : getEffectiveBonuses(amulet);
    });
  }
  function roundBonus(value) {
    return Math.round(value * 1e4) / 1e4;
  }

  // ../j1b-montada/src/domain/modifiers.ts
  function getActiveSynergies(party, dayPhase) {
    const membersByOrigin = countMembersByOrigin(party);
    return SYNERGIES.filter((synergy) => {
      const memberCount = membersByOrigin.get(synergy.origin) ?? 0;
      const hasEnoughMembers = memberCount >= synergy.membersNeeded;
      const isPhaseRight = synergy.dayPhase === void 0 || synergy.dayPhase === dayPhase;
      return hasEnoughMembers && isPhaseRight;
    });
  }
  function getModifiers(state, dayPhase) {
    const upgradeBonus = sumUpgradeBonuses(state.upgrades);
    const synergyBonus = sumSynergyBonuses(getActiveSynergies(state.party, dayPhase));
    const amuletBonus = sumAmuletBonuses(getPartyAmuletBonuses(state));
    const juazeiro = getJuazeiroBonuses(state.juazeiro);
    const rootsMultiplier = getRootsMultiplier(state.roots);
    const giftBonus = sumGiftBonuses(state.party);
    const bondBonus = sumBondOriginBonuses(state);
    const multiplierOf = (stat) => (1 + upgradeBonus[stat]) * (1 + synergyBonus[stat]) * (1 + amuletBonus[stat]) * (1 + giftBonus[stat]) * (1 + bondBonus[stat]);
    const dropChance = multiplierOf("dropChance");
    const critChance = BALANCE.baseCritChance + upgradeBonus.critChance + synergyBonus.critChance + amuletBonus.critChance + juazeiro.critChance + giftBonus.critChance + bondBonus.critChance;
    return {
      damage: multiplierOf("damage") * rootsMultiplier * (1 + juazeiro.damage),
      bossDamage: multiplierOf("bossDamage") * (1 + juazeiro.bossDamage),
      attackSpeed: multiplierOf("attackSpeed"),
      gold: multiplierOf("gold") * rootsMultiplier,
      dropChance,
      critChance: Math.min(1, critChance),
      trailChance: dropChance * (1 + juazeiro.trailChance) * (1 + giftBonus.trailChance),
      itemChance: dropChance * (1 + juazeiro.itemChance) * (1 + giftBonus.itemChance),
      amuletChance: dropChance * (1 + juazeiro.amuletChance)
    };
  }
  function countMembersByOrigin(party) {
    const membersByOrigin = /* @__PURE__ */ new Map();
    for (const encantadoId of party) {
      const origin = getEncantado(encantadoId).origin;
      membersByOrigin.set(origin, (membersByOrigin.get(origin) ?? 0) + 1);
    }
    return membersByOrigin;
  }
  function sumUpgradeBonuses(upgradeLevels) {
    const bonuses = createEmptyBonuses();
    for (const upgrade of UPGRADES) {
      const level = upgradeLevels[upgrade.id] ?? 0;
      bonuses[upgrade.stat] += upgrade.bonusPerLevel * level;
    }
    return bonuses;
  }
  function sumSynergyBonuses(synergies) {
    const bonuses = createEmptyBonuses();
    for (const synergy of synergies) {
      bonuses[synergy.stat] += synergy.bonus;
    }
    return bonuses;
  }
  function sumGiftBonuses(party) {
    const bonuses = {
      ...createEmptyBonuses(),
      trailChance: 0,
      itemChance: 0
    };
    for (const encantadoId of party) {
      const gift = findGift(encantadoId);
      if (gift !== null) {
        bonuses[gift.stat] += gift.bonus;
      }
    }
    return bonuses;
  }
  function sumAmuletBonuses(amuletBonuses) {
    const bonuses = createEmptyBonuses();
    for (const bonus of amuletBonuses) {
      bonuses[bonus.stat] += bonus.value;
    }
    return bonuses;
  }
  function createEmptyBonuses() {
    return { damage: 0, bossDamage: 0, attackSpeed: 0, gold: 0, dropChance: 0, critChance: 0 };
  }

  // ../j1b-montada/src/domain/expeditionModifiers.ts
  var NEUTRAL_RUN_MODIFIERS = Object.freeze({
    playerSpeed: 1,
    specialDamage: 1,
    specialCooldown: 1,
    spawnRate: 1,
    maxEnemies: 1,
    footprintRate: 1,
    damageTaken: 1,
    attackDamage: 1,
    attackSpeed: 1,
    attackRange: 1,
    pickupRange: 1,
    enemyBehaviorRate: 1,
    extraProjectiles: 0,
    healOnKill: 0
  });
  function canAffordPreparation(state, preparationId) {
    if (!hasExpeditionPreparation(preparationId)) {
      return false;
    }
    const { cost } = getExpeditionPreparation(preparationId);
    return Object.entries(cost).every(([itemId, amount]) => (state.inventory[itemId] ?? 0) >= amount);
  }

  // ../j1b-montada/src/domain/expeditionPromises.ts
  var ROOTS_PRECISION = 100;
  var NO_RECORD = Object.freeze({
    best: -1,
    bestAt: null,
    bestEdition: null
  });
  function toPromise(promise) {
    return Number.isFinite(promise) ? Math.max(0, Math.floor(promise)) : 0;
  }
  function getPromiseLevel(mapId, promise) {
    const level = toPromise(promise);
    if (level === 0) {
      return null;
    }
    const anchor = PROMISES.mapAnchors[mapId];
    if (anchor === void 0) {
      throw new Error(`Mapa sem \xE2ncora de Promessa: ${mapId}`);
    }
    return anchor + PROMISES.levelStep * level;
  }
  function getPromiseAggravations(promise) {
    const count = Math.max(0, toPromise(promise) - PROMISES.firstAggravationPromise + 1);
    const { aggravations } = PROMISES;
    if (aggravations.length === 0) {
      return [];
    }
    return Array.from(
      { length: count },
      (_, index) => aggravations[index % aggravations.length]
    );
  }
  function getBossArrivalSeconds(promise) {
    const table = PROMISES.bossEarlierSeconds;
    const index = Math.min(toPromise(promise), table.length - 1);
    const earlier = table[index] ?? 0;
    return Math.max(0, BALANCE.expeditionBossSeconds - earlier);
  }
  function getPromiseLootMultiplier(promise) {
    return 1 + PROMISES.lootBonusPerPromise * toPromise(promise);
  }
  function getPromiseRootsReward(promise) {
    const level = toPromise(promise);
    if (level < 1) {
      return 0;
    }
    return PROMISES.rootsBase + Math.floor((level - 1) / Math.max(1, PROMISES.rootsEvery));
  }
  function getPromiseRootsGain(mapId, promise, startLevel) {
    const level = getPromiseLevel(mapId, promise);
    if (level === null) {
      return 0;
    }
    const isEasy = level < startLevel - PROMISES.easyRootsLevelsBelow;
    return roundRoots(getPromiseRootsReward(promise) * (isEasy ? PROMISES.easyRootsShare : 1));
  }
  function roundRoots(amount) {
    return Number.isInteger(amount) ? amount : Math.round(amount * ROOTS_PRECISION) / ROOTS_PRECISION;
  }
  function getPromiseRecord(state, mapId) {
    return state.promiseRecords[mapId] ?? { ...NO_RECORD };
  }
  function getHighestPromiseUpTo(mapId, maxLevel) {
    const anchor = getPromiseLevel(mapId, 1);
    if (anchor === null || !(PROMISES.levelStep > 0) || !Number.isFinite(maxLevel)) {
      return 0;
    }
    return Math.max(0, 1 + Math.floor((maxLevel - anchor) / PROMISES.levelStep));
  }
  function getUnlockedPromise(state, mapId, startLevel) {
    const byRecord = getPromiseRecord(state, mapId).best + 1;
    return Math.max(byRecord, getHighestPromiseUpTo(mapId, startLevel - PROMISES.unlockLevelsBelow));
  }
  function getOpeningPromise(state, mapId, startLevel) {
    return Math.min(
      getUnlockedPromise(state, mapId, startLevel),
      getHighestPromiseUpTo(mapId, startLevel + PROMISES.openLevelsAbove)
    );
  }

  // ../j1b-montada/src/domain/rewards.ts
  function isTrailStillNeeded(state, encantadoId) {
    const pact = getEncantado(encantadoId).pact;
    const isOwned = encantadoId in state.roster;
    if (isOwned || pact === null) {
      return false;
    }
    return (state.trails[encantadoId] ?? 0) < pact.trailsNeeded;
  }

  // ../j1b-montada/src/domain/expeditionScaling.ts
  var LEVEL_EPSILON = 1e-9;
  function getAverage(values) {
    return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
  }
  function getTeamBaseLevel(fighters) {
    return getFighterBaseLevel(getAverage(fighters.map((fighter) => fighter.damage)));
  }
  function getFighterBaseLevel(damage) {
    const reachableHp = BALANCE.expeditionHitsPerEnemy * damage;
    if (!(reachableHp > BALANCE.enemyBaseHp)) {
      return 1;
    }
    const ratio = reachableHp / BALANCE.enemyBaseHp;
    const levelsAbove = Math.log(ratio) / Math.log(BALANCE.enemyHpGrowth);
    return 1 + Math.floor(levelsAbove + LEVEL_EPSILON);
  }
  function getMapStartLevel(baseLevel, map, fixedLevel = null) {
    return Math.max(1, fixedLevel ?? baseLevel + map.levelBonus);
  }
  function getWaveLevel(baseLevel, map, elapsedSeconds, fixedLevel = null) {
    const levelsFromTime = Math.floor(elapsedSeconds / BALANCE.waveLevelUpSeconds);
    return getMapStartLevel(baseLevel, map, fixedLevel) + Math.max(0, levelsFromTime);
  }
  function getEnemyContactDamage(maxHp, level, baseLevel, enemy) {
    const levelsAbove = Math.max(0, level - baseLevel);
    const fraction = BALANCE.enemyContactHpFraction * Math.pow(BALANCE.enemyContactGrowth, levelsAbove);
    return Math.max(1, Math.ceil(maxHp * fraction * enemy.hpMultiplier));
  }

  // ../j1b-montada/src/domain/expedition.ts
  function getExpeditionFighters(state, timestamp) {
    const ids = state.expedition?.team ?? state.party;
    const modifiers = getModifiers(state, getDayPhase(timestamp));
    return ids.flatMap((encantadoId) => {
      const owned = state.roster[encantadoId];
      if (owned === void 0) {
        return [];
      }
      const encantado = getEncantado(encantadoId);
      return [
        {
          encantadoId,
          // O nível de partida sai deste dano. O de chefe vai à parte, e só vale no Corpo-Seco
          damage: getAttackDamage(encantado, owned.level, modifiers, false, owned.bond),
          bossDamage: modifiers.bossDamage,
          attackInterval: getAttackInterval(encantado, modifiers),
          critChance: modifiers.critChance,
          maxHp: getExpeditionMaxHp(owned.level)
        }
      ];
    });
  }
  function getStartLevel(state, timestamp) {
    return getTeamBaseLevel(getExpeditionFighters(state, timestamp));
  }
  function countTrails(trails) {
    return Object.values(trails).reduce((sum, amount) => sum + amount, 0);
  }
  function getTrailTargets(state, mapId, timestamp) {
    const zone = getZone(getExpeditionMap(mapId).zoneId);
    const inBag = state.expedition?.trails ?? {};
    return zone.encounters.filter((encounter) => matchesClock(encounter, timestamp)).filter((encounter) => isTrailStillNeeded(state, encounter.encantadoId)).map(({ encantadoId }) => ({
      encantadoId,
      remaining: getTrailsMissing(state, encantadoId) - (inBag[encantadoId] ?? 0)
    })).filter((target) => target.remaining > 0);
  }
  function getTrailsMissing(state, encantadoId) {
    const pact = getEncantado(encantadoId).pact;
    return pact === null ? 0 : Math.max(0, pact.trailsNeeded - (state.trails[encantadoId] ?? 0));
  }
  function countLoot(loot) {
    return loot.reduce((sum, entry) => sum + entry.count, 0);
  }

  // ../j1b-montada/src/domain/sceneGeometry.ts
  var SCENE_EPSILON = 1e-9;
  function isWalkablePosition(map, x, y, radius = BALANCE.bodyRadius) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return false;
    }
    const corners = [
      { x: x - radius, y: y - radius },
      { x: x + radius, y: y - radius },
      { x: x - radius, y: y + radius },
      { x: x + radius, y: y + radius }
    ];
    return corners.every((corner) => {
      const tile = getTileAt(map, Math.floor(corner.x), Math.floor(corner.y));
      return tile !== null && !tile.isSolid;
    });
  }
  function listFreeTileCenters(map) {
    const { width, height } = getMapSize(map);
    const spots = [];
    for (let row = 0; row < height; row += 1) {
      for (let column = 0; column < width; column += 1) {
        const center = toTileCenter(column, row);
        const isExit = column === map.exit.x && row === map.exit.y;
        if (!isExit && isWalkablePosition(map, center.x, center.y)) {
          spots.push(center);
        }
      }
    }
    return spots;
  }
  var SIDES = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 }
  ];
  function spreadTiles(map, from, maxSteps, canEnter = () => true) {
    const start = toTileCenter(Math.floor(from.x), Math.floor(from.y));
    const seen = /* @__PURE__ */ new Set([`${start.x},${start.y}`]);
    const rings = [[start]];
    for (let step = 0; step < maxSteps; step += 1) {
      const next = [];
      for (const tile of rings[step] ?? []) {
        for (const side of SIDES) {
          const center = { x: tile.x + side.x, y: tile.y + side.y };
          const key = `${center.x},${center.y}`;
          if (!seen.has(key) && canEnter(center) && isWalkablePosition(map, center.x, center.y)) {
            seen.add(key);
            next.push(center);
          }
        }
      }
      if (next.length === 0) {
        break;
      }
      rings.push(next);
    }
    return rings;
  }
  function listTilesInReach(map, from, maxSteps) {
    const isInside = (center) => getExitDistance(map, center) >= 1;
    return spreadTiles(map, from, maxSteps, isInside).slice(1).flat();
  }
  function getPlayerPoint(scene) {
    return { x: scene.playerX, y: scene.playerY };
  }
  function toTileCenter(column, row) {
    return { x: column + 0.5, y: row + 0.5 };
  }
  function getDistance(first, second) {
    return Math.hypot(first.x - second.x, first.y - second.y);
  }
  function getExitDistance(map, point) {
    return getDistance(point, toTileCenter(map.exit.x, map.exit.y));
  }
  function getViewRect(map, player) {
    const { width, height } = getMapSize(map);
    const { viewWidth, viewHeight } = FOREST_TURNS;
    const left = clampView(player.x - viewWidth / 2, width, viewWidth);
    const top = clampView(player.y - viewHeight / 2, height, viewHeight);
    return { left, top, right: left + viewWidth, bottom: top + viewHeight };
  }
  function clampView(wanted, mapSize, viewSize) {
    return mapSize <= viewSize ? (mapSize - viewSize) / 2 : Math.max(0, Math.min(wanted, mapSize - viewSize));
  }
  function isInRect(point, rect, margin = 0) {
    return point.x >= rect.left - margin && point.x <= rect.right + margin && point.y >= rect.top - margin && point.y <= rect.bottom + margin;
  }

  // ../j1b-montada/src/domain/expeditionFootprints.ts
  function canSpawnFootprint(scene) {
    return scene.bondFootprints || scene.trailTargets.some((target) => target.remaining > 0);
  }

  // ../j1b-montada/src/domain/expeditionBlessings.ts
  function getBlessingKillsNeeded(blessingsTaken) {
    const needed = BALANCE.blessingKillsFirst + blessingsTaken * BALANCE.blessingKillsStep;
    return Math.max(1, Math.round(needed));
  }
  function grantBlessingChoice(draft, random) {
    const { forest } = draft;
    const choicesBefore = forest.giftsWaiting + (draft.blessingOffer === null ? 0 : 1);
    if (countBlessingsLeft(draft) <= choicesBefore) {
      return false;
    }
    forest.giftsWaiting += 1;
    openNextOffer(draft, random);
    return true;
  }
  function countBlessingsLeft(scene) {
    return listAvailableBlessings(scene).reduce(
      (total, blessing) => total + blessing.maxStacks - (scene.blessings[blessing.id] ?? 0),
      0
    );
  }
  function openNextOffer(draft, random) {
    const { forest } = draft;
    const isGift = forest.giftsWaiting > 0;
    const isBarFull = draft.blessingKills >= getBlessingKillsNeeded(draft.blessingsTaken);
    if (draft.blessingOffer !== null || !isGift && !isBarFull) {
      return;
    }
    const options = rollBlessingOffer(draft, random);
    if (options.length === 0) {
      return;
    }
    draft.blessingOffer = options;
    forest.isGiftOffer = isGift;
    forest.giftsWaiting -= isGift ? 1 : 0;
  }
  function listAvailableBlessings(scene) {
    const standing = new Set(
      scene.team.filter((member) => !member.isDown).map((member) => member.encantadoId)
    );
    const hasFootprintsLeft = scene.footprints.length > 0 || canSpawnFootprint(scene);
    return BLESSINGS.filter(
      (blessing) => blessing.weight > 0 && (scene.blessings[blessing.id] ?? 0) < blessing.maxStacks && (blessing.encantadoId === null || standing.has(blessing.encantadoId)) && (!blessing.needsFootprints || hasFootprintsLeft)
    );
  }
  function rollBlessingOffer(scene, random) {
    let pool = listAvailableBlessings(scene);
    const offer = [];
    while (offer.length < BALANCE.blessingOptions && pool.length > 0) {
      const picked = pickByWeight(pool, random);
      offer.push(picked.id);
      pool = pool.filter(
        (blessing) => blessing.id !== picked.id && (picked.encantadoId === null || blessing.encantadoId === null)
      );
    }
    return offer;
  }
  function pickByWeight(pool, random) {
    const total = pool.reduce((sum, blessing) => sum + blessing.weight, 0);
    let roll = random() * total;
    for (const blessing of pool) {
      roll -= blessing.weight;
      if (roll < 0) {
        return blessing;
      }
    }
    return pool[pool.length - 1];
  }

  // ../j1b-montada/src/domain/expeditionSpecials.ts
  function getSpecialCooldown(encantadoId, cooldownMultiplier) {
    const base = hasSpecial(encantadoId) ? getSpecial(encantadoId).cooldownSeconds : BALANCE.specialCooldownSeconds;
    return base * cooldownMultiplier;
  }
  function healPlayer(context, fraction) {
    const { draft } = context;
    const amount = Math.min(draft.playerMaxHp - draft.playerHp, draft.playerMaxHp * fraction);
    if (amount <= 0) {
      return;
    }
    draft.playerHp += amount;
    context.events.push({ type: "heal", x: draft.playerX, y: draft.playerY, amount });
  }

  // ../j1b-montada/src/store/attackSelectors.ts
  function buildAttackView(encantadoId) {
    const style = findAttackStyle(encantadoId);
    return style === null ? null : { name: style.name, description: style.description };
  }

  // ../j1b-montada/src/utils/object.ts
  function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function isDeepEqual(first, second) {
    if (Object.is(first, second)) {
      return true;
    }
    if (Array.isArray(first) && Array.isArray(second)) {
      return areArraysEqual(first, second);
    }
    if (isRecord(first) && isRecord(second)) {
      return areRecordsEqual(first, second);
    }
    return false;
  }
  function areArraysEqual(first, second) {
    if (first.length !== second.length) {
      return false;
    }
    return first.every((value, index) => isDeepEqual(value, second[index]));
  }
  function areRecordsEqual(first, second) {
    const firstKeys = Object.keys(first);
    if (firstKeys.length !== Object.keys(second).length) {
      return false;
    }
    return firstKeys.every((key) => key in second && isDeepEqual(first[key], second[key]));
  }

  // ../j1b-montada/src/store/selectorTools.ts
  function createStableSelector(build) {
    let cached = null;
    return (snapshot) => {
      const view = build(snapshot);
      if (cached !== null && isDeepEqual(cached.view, view)) {
        return cached.view;
      }
      cached = { view };
      return view;
    };
  }
  function toNamedAmounts(counters, getName) {
    return Object.entries(counters).map(([id, amount]) => ({ id, name: getName(id), amount }));
  }

  // ../j1b-montada/src/store/bondSelectors.ts
  var selectBondViews = createStableSelector(buildBondViews);
  function buildBondGains(snapshot, report) {
    return Object.entries(report.bonds).filter(([id, amount]) => amount > 0 && hasEncantado(id)).map(([id, amount]) => {
      const bond = snapshot.roster[id]?.bond ?? amount;
      const level = getBondLevel(bond);
      const before = getBondLevel(Math.max(0, bond - amount));
      const milestone = getBondMilestone(level);
      const isNewMilestone = milestone !== null && milestone.level > before;
      return {
        name: getEncantado(id).name,
        amount,
        level,
        levelsGained: level - before,
        title: isNewMilestone ? getBondTitle(id, milestone) : null
      };
    });
  }
  function buildBondViews(snapshot) {
    return Object.values(snapshot.roster).filter((owned) => hasEncantado(owned.id)).map((owned) => {
      const definition = getEncantado(owned.id);
      const progress = getBondProgress(owned.bond);
      const milestone = getBondMilestone(progress.level);
      const next = getNextBondMilestone(progress.level);
      const synergy = SYNERGIES.find((entry) => entry.origin === definition.origin);
      return {
        id: owned.id,
        name: definition.name,
        level: progress.level,
        title: milestone === null ? null : getBondTitle(owned.id, milestone),
        into: progress.into,
        needed: progress.needed,
        fraction: progress.needed > 0 ? progress.into / progress.needed : 0,
        personalBonus: BOND.damagePerLevel * progress.level,
        originBonus: synergy === void 0 ? 0 : getBondOriginBonus(owned.bond),
        originStat: synergy?.stat ?? null,
        nextMilestone: next === null ? null : {
          level: next.level,
          title: getBondTitle(owned.id, next),
          missing: Math.max(0, getBondTotalForLevel(next.level) - Math.floor(owned.bond))
        },
        verses: getUnlockedBondVerses(owned.id, progress.level)
      };
    });
  }

  // ../j1b-montada/src/domain/expeditionEnemies.ts
  function createSceneEnemy(draft, enemyId, spot, random, isBoss = false) {
    const enemyDef = getEnemy(enemyId);
    const map = getExpeditionMap(draft.mapId);
    const level = getWaveLevel(draft.baseLevel, map, draft.elapsedSeconds, draft.fixedStartLevel);
    const hpMultiplier = isBoss ? BALANCE.expeditionBossHpMultiplier : 1;
    const maxHp = Math.max(1, Math.ceil(getEnemyMaxHp(level, enemyDef, isBoss) * hpMultiplier));
    const contact = getEnemyContactDamage(draft.contactBaseHp, level, draft.baseLevel, enemyDef);
    const behavior = ENEMY_BEHAVIORS[enemyId];
    const enemy = {
      uid: draft.nextEnemyUid,
      enemyId,
      level,
      x: spot.x,
      y: spot.y,
      hp: maxHp,
      maxHp,
      damage: isBoss ? contact * BALANCE.expeditionBossContactMultiplier : contact,
      hitCooldown: 0,
      targetX: spot.x,
      targetY: spot.y,
      waitSeconds: rollWaitSeconds(random),
      slowSeconds: 0,
      slowMultiplier: 1,
      confusedSeconds: 0,
      burnSeconds: 0,
      burnDps: 0,
      burnTickSeconds: 0,
      isBoss,
      behaviorCooldown: behavior === void 0 ? 0 : random() * getBehaviorCooldown(draft, behavior),
      behaviorPhase: "none",
      phaseSeconds: 0,
      dashX: 0,
      dashY: 0,
      dashLeft: 0,
      reappearAt: null
    };
    draft.nextEnemyUid += 1;
    return enemy;
  }
  function isTurnOn(scene, turnId) {
    return scene.forest.phase === "turn" && scene.forest.turnId === turnId;
  }
  function hurtPlayer(context, damage) {
    const { draft } = context;
    draft.playerHp = Math.max(0, draft.playerHp - damage);
    draft.hurtSeconds = BALANCE.hurtFlashSeconds;
    draft.stats.hitsTaken += 1;
    context.events.push({ type: "hurt", x: draft.playerX, y: draft.playerY, damage });
  }
  function getBehaviorCooldown(draft, behavior) {
    const isMire = behavior.kind === "mud" && isTurnOn(draft, "atoleiro");
    const rate = draft.modifiers.enemyBehaviorRate * (isMire ? FOREST_TURNS.mire.behaviorRate : 1);
    return rate > 0 ? behavior.cooldownSeconds / rate : behavior.cooldownSeconds;
  }
  function beginWindup(context, enemy, seconds) {
    enemy.behaviorPhase = "windup";
    enemy.phaseSeconds = seconds;
    context.events.push({ type: "warn", x: enemy.x, y: enemy.y });
  }
  function pickReappearPoint(context, behavior, avoid = [], gap = 0) {
    const player = getPlayerPoint(context.draft);
    const spots = listFreeTileCenters(context.map).filter((spot) => {
      const distance = getDistance(spot, player);
      const isApart = avoid.every((mark) => getDistance(spot, mark) >= gap);
      return isApart && distance >= behavior.minDistance && distance <= behavior.maxDistance;
    });
    return spots.length === 0 ? null : pickRandom(spots, context.random);
  }
  function rollWaitSeconds(random) {
    const range = BALANCE.enemyWaitSecondsMax - BALANCE.enemyWaitSecondsMin;
    return BALANCE.enemyWaitSecondsMin + random() * range;
  }

  // ../j1b-montada/src/domain/expeditionMule.ts
  var SIDES2 = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 }
  ];
  function getLaneRect(map, lane) {
    const { width, height } = getMapSize(map);
    const near = lane.laneCenter - FOREST_TURNS.mule.laneWidth / 2;
    const far = lane.laneCenter + FOREST_TURNS.mule.laneWidth / 2;
    return lane.isHorizontal ? { left: 0, right: width, top: near, bottom: far } : { left: near, right: far, top: 0, bottom: height };
  }
  function getLaneThrough(map, point, isHorizontal) {
    const { width, height } = getMapSize(map);
    const half = FOREST_TURNS.mule.laneWidth / 2;
    const [wanted, size] = isHorizontal ? [point.y, height] : [point.x, width];
    return { isHorizontal, laneCenter: Math.max(half, Math.min(wanted, size - half)) };
  }
  function hasEscape(map, from, lane) {
    let frontier = [{ x: Math.floor(from.x), y: Math.floor(from.y) }];
    const seen = new Set(frontier.map((tile) => `${tile.x},${tile.y}`));
    for (let step = 0; step < FOREST_TURNS.mule.maxEscape && frontier.length > 0; step += 1) {
      const next = [];
      for (const tile of frontier) {
        for (const side of SIDES2) {
          const neighbor = { x: tile.x + side.x, y: tile.y + side.y };
          const center = toTileCenter(neighbor.x, neighbor.y);
          const key = `${neighbor.x},${neighbor.y}`;
          const isExit = neighbor.x === map.exit.x && neighbor.y === map.exit.y;
          if (seen.has(key) || isExit || !isWalkablePosition(map, center.x, center.y)) {
            continue;
          }
          if (!isInRect(center, lane)) {
            return true;
          }
          seen.add(key);
          next.push(neighbor);
        }
      }
      frontier = next;
    }
    return false;
  }
  function startMule(context) {
    const direction = context.random() < 0.5 ? 1 : -1;
    lightLane(context, direction, FOREST_TURNS.mule.passes - 1);
  }
  function lightLane(context, direction, passesLeft) {
    const { draft, map } = context;
    const { warnSeconds, restSeconds } = FOREST_TURNS.mule;
    const player = getPlayerPoint(draft);
    const lanes = [true, false].map((isHorizontal) => getLaneThrough(map, player, isHorizontal)).filter((lane2) => hasEscape(map, player, getLaneRect(map, lane2)));
    const lane = lanes.length > 0 ? pickRandom(lanes, context.random) : null;
    const shown = lane ?? getLaneThrough(map, player, true);
    draft.forest.mule = {
      ...shown,
      phase: lane === null ? "rest" : "warn",
      secondsLeft: lane === null ? restSeconds : warnSeconds,
      passesLeft,
      direction,
      position: getEdge(map, shown.isHorizontal, direction === 1 ? -1 : 1),
      hitUids: [],
      hasHitPlayer: false
    };
    if (lane !== null) {
      context.events.push({ type: "muleWarn", ...player });
    }
  }
  function getEdge(map, isHorizontal, side) {
    const { width, height } = getMapSize(map);
    const half = FOREST_TURNS.mule.bodyLength / 2;
    return side === -1 ? -half : (isHorizontal ? width : height) + half;
  }
  function updateMule(context, seconds) {
    const { mule } = context.draft.forest;
    if (mule === null) {
      return;
    }
    if (mule.phase === "pass") {
      cross(context, mule, seconds);
      return;
    }
    mule.secondsLeft = Math.max(0, mule.secondsLeft - seconds);
    if (mule.secondsLeft > SCENE_EPSILON) {
      return;
    }
    if (mule.phase === "warn") {
      mule.phase = "pass";
      context.events.push({ type: "mulePass", ...toMapPoint(mule, mule.position) });
    } else if (mule.passesLeft > 0) {
      lightLane(context, mule.direction === 1 ? -1 : 1, mule.passesLeft - 1);
    } else {
      context.draft.forest.mule = null;
    }
  }
  function cross(context, mule, seconds) {
    const half = FOREST_TURNS.mule.bodyLength / 2;
    const before = mule.position;
    mule.position += mule.direction * FOREST_TURNS.mule.speed * seconds;
    const from = Math.min(before, mule.position) - half;
    const to = Math.max(before, mule.position) + half;
    const lane = getLaneRect(context.map, mule);
    burn(context, mule, mule.isHorizontal ? { ...lane, left: from, right: to } : { ...lane, top: from, bottom: to });
    const end = getEdge(context.map, mule.isHorizontal, mule.direction);
    const hasCrossed = mule.direction === 1 ? mule.position >= end : mule.position <= end;
    if (hasCrossed) {
      mule.position = end;
      mule.phase = "rest";
      mule.secondsLeft = FOREST_TURNS.mule.restSeconds;
    }
  }
  function toMapPoint(mule, position) {
    return mule.isHorizontal ? { x: position, y: mule.laneCenter } : { x: mule.laneCenter, y: position };
  }
  function burn(context, mule, stretch) {
    const { draft } = context;
    const { enemyHpFraction, bossHpFraction, playerHpFraction } = FOREST_TURNS.mule;
    for (const enemy of [...draft.enemies]) {
      if (mule.hitUids.includes(enemy.uid) || !isInRect(enemy, stretch)) {
        continue;
      }
      mule.hitUids.push(enemy.uid);
      context.scorchEnemy(enemy, enemy.maxHp * (enemy.isBoss ? bossHpFraction : enemyHpFraction));
    }
    if (mule.hasHitPlayer || !isInRect(getPlayerPoint(draft), stretch)) {
      return;
    }
    mule.hasHitPlayer = true;
    if (draft.invulnerableSeconds <= 0) {
      hurtPlayer(context, Math.max(1, Math.ceil(draft.playerMaxHp * playerHpFraction)));
    }
  }

  // ../j1b-montada/src/domain/expeditionStumps.ts
  function payBlessingPrize(context) {
    return grantBlessingChoice(context.draft, context.random) ? "bencao" : payHealPrize(context);
  }
  function payHealPrize(context) {
    healPlayer(context, FOREST_TURNS.stumps.healFraction);
    return "cura";
  }

  // ../j1b-montada/src/domain/expeditionBotija.ts
  var DIRECTION_COUNT = 16;
  var PATH_STEP = 0.25;
  var INERTIA = 0.3;
  var DIRECTIONS = Array.from({ length: DIRECTION_COUNT }, (_, index) => {
    const angle = index / DIRECTION_COUNT * 2 * Math.PI;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  });
  function showBotija(context) {
    const { draft, map } = context;
    const { minDistance, maxDistance, maxPath } = FOREST_TURNS.botija;
    const player = getPlayerPoint(draft);
    const options = listTilesInReach(map, player, maxPath).filter((spot) => {
      const distance = getDistance(spot, player);
      return distance >= minDistance && distance <= maxDistance && canStand(map, spot);
    });
    draft.forest.botija = options.length === 0 ? null : { ...pickRandom(options, context.random), directionX: 0, directionY: 0 };
  }
  function hideBotija(context) {
    const { forest } = context.draft;
    if (forest.botija !== null) {
      context.events.push({ type: "botijaLost", x: forest.botija.x, y: forest.botija.y });
      forest.botija = null;
    }
  }
  function updateBotija(context, seconds) {
    const { draft, map } = context;
    const { botija } = draft.forest;
    if (botija === null) {
      return;
    }
    const player = getPlayerPoint(draft);
    if (getDistance(botija, player) <= FOREST_TURNS.botija.reach) {
      draft.forest.botija = null;
      draft.forest.prizes += 1;
      payBlessingPrize(context);
      context.events.push({ type: "botijaCaught", x: botija.x, y: botija.y });
      return;
    }
    flee(map, botija, player, FOREST_TURNS.botija.speed * seconds);
  }
  function flee(map, botija, player, distance) {
    let best = { x: 0, y: 0 };
    let bestScore = getDistance(botija, player);
    for (const direction of DIRECTIONS) {
      if (!canStand(map, moveBy(botija, direction, distance))) {
        continue;
      }
      const end = moveBy(botija, direction, getOpenPath(map, botija, direction));
      const turn2 = direction.x * botija.directionX + direction.y * botija.directionY;
      const score = getDistance(end, player) + INERTIA * turn2;
      if (score > bestScore) {
        best = direction;
        bestScore = score;
      }
    }
    const next = moveBy(botija, best, distance);
    botija.x = next.x;
    botija.y = next.y;
    botija.directionX = best.x;
    botija.directionY = best.y;
  }
  function getOpenPath(map, from, direction) {
    let path = 0;
    while (path + PATH_STEP <= FOREST_TURNS.botija.lookAhead && canStand(map, moveBy(from, direction, path + PATH_STEP))) {
      path += PATH_STEP;
    }
    return path;
  }
  function moveBy(from, direction, distance) {
    return { x: from.x + direction.x * distance, y: from.y + direction.y * distance };
  }
  function canStand(map, point) {
    return isWalkablePosition(map, point.x, point.y) && getExitDistance(map, point) >= FOREST_TURNS.botija.exitGap;
  }

  // ../j1b-montada/src/domain/expeditionForestTurns.ts
  var RUN_STEP = 0.25;
  var doNothing = () => void 0;
  var TURN_RULES = {
    estouro: {
      arrive: arriveStampede,
      update: doNothing,
      leave: doNothing,
      hasStumps: true,
      enemyId: FOREST_TURNS.stampede.enemyId
    },
    cerracao: {
      arrive: arriveFog,
      update: updateFog,
      leave: leaveFog,
      hasStumps: true,
      enemyId: FOREST_TURNS.fog.enemyId
    },
    atoleiro: {
      arrive: arriveMire,
      update: doNothing,
      leave: doNothing,
      hasStumps: true,
      enemyId: FOREST_TURNS.mire.enemyId
    },
    mula: {
      arrive: arriveMule,
      update: updateMule,
      leave: leaveMule,
      hasStumps: true,
      enemyId: null
    },
    botija: {
      arrive: arriveBotija,
      update: updateBotija,
      leave: hideBotija,
      hasStumps: false,
      enemyId: null
    }
  };
  function restoreHp(draft, enemy) {
    const fraction = draft.forest.retreated.shift();
    if (fraction !== void 0) {
      enemy.hp = Math.min(enemy.maxHp, Math.max(1, Math.ceil(enemy.maxHp * fraction)));
    }
  }
  function pickArrivalId(context) {
    const { phase, turnId } = context.draft.forest;
    const own = phase === "turn" && turnId !== null ? TURN_RULES[turnId].enemyId : null;
    return own ?? pickRandom(context.map.enemyIds, context.random);
  }
  function addArrival(context, enemyId, spot) {
    const { draft } = context;
    const enemy = createSceneEnemy(draft, enemyId, spot, context.random);
    restoreHp(draft, enemy);
    draft.enemies.push(enemy);
    return enemy;
  }
  function pickSpreadSpots(context, count) {
    const { draft, map, random } = context;
    const { minPlayerDistance, maxPlayerDistance, minGap } = FOREST_TURNS;
    const player = getPlayerPoint(draft);
    let options = listFreeTileCenters(map).filter(
      (spot) => getDistance(spot, player) >= minPlayerDistance
    );
    const spots = [];
    while (spots.length < count && options.length > 0) {
      const near = options.filter((spot) => getDistance(spot, player) <= maxPlayerDistance);
      const picked = pickRandom(near.length > 0 ? near : options, random);
      spots.push(picked);
      options = options.filter((spot) => getDistance(spot, picked) >= minGap);
    }
    return spots;
  }
  function arriveMire(context, count) {
    for (const spot of pickSpreadSpots(context, count)) {
      addArrival(context, FOREST_TURNS.mire.enemyId, spot).behaviorCooldown = 0;
    }
  }
  function arriveSpread(context, count) {
    for (const spot of pickSpreadSpots(context, count)) {
      addArrival(context, pickArrivalId(context), spot);
    }
  }
  function arriveMule(context, count) {
    arriveSpread(context, count);
    startMule(context);
  }
  function arriveBotija(context, count) {
    arriveSpread(context, count);
    showBotija(context);
  }
  function leaveMule(context) {
    context.draft.forest.mule = null;
  }
  var LINE_DIRECTIONS = [
    { x: 1, y: 0 },
    // da esquerda
    { x: -1, y: 0 },
    // da direita
    { x: 0, y: 1 },
    // de cima
    { x: 0, y: -1 }
    // de baixo
  ];
  function planStampede(map, player) {
    const view = getViewRect(map, player);
    const lines = LINE_DIRECTIONS.map((direction) => buildLine(map, player, view, direction));
    return lines.reduce((best, line) => line.room > best.room ? line : best);
  }
  function buildLine(map, player, view, direction) {
    const { maxLine, minRun, distance } = FOREST_TURNS.stampede;
    const line = { directionX: direction.x, directionY: direction.y };
    const spots = listLineTiles(view, player, direction).slice(0, maxLine).filter((spot) => isWalkablePosition(map, spot.x, spot.y)).filter((spot) => getDistance(spot, player) >= FOREST_TURNS.minPlayerDistance).map((spot) => ({ spot, run: getFreeRun(map, spot, direction, distance) })).filter(({ run }) => run >= minRun);
    const reachesPlayer = spots.some(({ spot }) => {
      const ahead = (player.x - spot.x) * direction.x + (player.y - spot.y) * direction.y;
      return ahead > 0 && ahead <= distance;
    });
    return {
      ...line,
      spots: spots.map(({ spot }) => spot),
      room: reachesPlayer ? spots.reduce((sum, { run }) => sum + run, 0) : 0
    };
  }
  function listLineTiles(view, player, direction) {
    const { edgeInset } = FOREST_TURNS.stampede;
    const isHorizontal = direction.x !== 0;
    const isForward = direction.x + direction.y > 0;
    const start = isHorizontal ? view.left : view.top;
    const end = isHorizontal ? view.right : view.bottom;
    const edge = isForward ? Math.floor(start + edgeInset) : Math.ceil(end - edgeInset) - 1;
    const first = Math.ceil(isHorizontal ? view.top : view.left);
    const last = Math.floor(isHorizontal ? view.bottom : view.right) - 1;
    const aligned = isHorizontal ? player.y : player.x;
    return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index).sort((one, other) => Math.abs(one + 0.5 - aligned) - Math.abs(other + 0.5 - aligned)).map((lane) => isHorizontal ? toTileCenter(edge, lane) : toTileCenter(lane, edge));
  }
  function getFreeRun(map, start, direction, limit) {
    let run = 0;
    while (run + RUN_STEP <= limit + SCENE_EPSILON && isWalkablePosition(
      map,
      start.x + direction.x * (run + RUN_STEP),
      start.y + direction.y * (run + RUN_STEP)
    )) {
      run += RUN_STEP;
    }
    return run;
  }
  function arriveStampede(context, count) {
    const { windupSeconds, distance, enemyId, minLine } = FOREST_TURNS.stampede;
    const line = planStampede(context.map, getPlayerPoint(context.draft));
    for (const spot of line.spots.slice(0, Math.max(count, minLine))) {
      const enemy = addArrival(context, enemyId, spot);
      enemy.fixedDash = { directionX: line.directionX, directionY: line.directionY, distance };
      beginWindup(context, enemy, windupSeconds);
    }
  }
  function arriveFog(context, count) {
    const { forest } = context.draft;
    forest.pulsesLeft = FOREST_TURNS.fog.pulses;
    forest.pulseTimer = FOREST_TURNS.fog.firstPulseSeconds;
    for (const spot of pickSpreadSpots(context, count)) {
      addArrival(context, FOREST_TURNS.fog.enemyId, spot);
    }
  }
  function leaveFog(context) {
    const { enemyId } = FOREST_TURNS.fog;
    const cooldown = ENEMY_BEHAVIORS[enemyId]?.cooldownSeconds ?? 0;
    context.draft.forest.pulsesLeft = 0;
    for (const enemy of context.draft.enemies) {
      if (enemy.enemyId === enemyId) {
        enemy.behaviorCooldown = Math.max(enemy.behaviorCooldown, context.random() * cooldown);
      }
    }
  }
  function updateFog(context, seconds) {
    const { forest } = context.draft;
    if (forest.pulsesLeft <= 0) {
      return;
    }
    forest.pulseTimer -= seconds;
    if (forest.pulseTimer > SCENE_EPSILON) {
      return;
    }
    forest.pulsesLeft -= 1;
    forest.pulseTimer = FOREST_TURNS.fog.pulseEverySeconds;
    vanishTogether(context);
  }
  function vanishTogether(context) {
    const { draft } = context;
    const { enemyId, maxMarks, markGap, windupSeconds } = FOREST_TURNS.fog;
    const behavior = ENEMY_BEHAVIORS[enemyId];
    if (behavior?.kind !== "blink") {
      return;
    }
    const player = getPlayerPoint(draft);
    const marks = draft.enemies.flatMap((enemy) => enemy.reappearAt ?? []);
    const ready = draft.enemies.filter((enemy) => enemy.enemyId === enemyId && enemy.behaviorPhase === "none").filter((enemy) => enemy.confusedSeconds <= 0).sort((one, other) => getDistance(one, player) - getDistance(other, player));
    for (const enemy of ready.slice(0, Math.max(0, maxMarks - marks.length))) {
      const mark = pickReappearPoint(context, behavior, marks, markGap);
      if (mark === null) {
        return;
      }
      marks.push(mark);
      enemy.reappearAt = mark;
      beginWindup(context, enemy, windupSeconds);
    }
  }

  // ../j1b-montada/src/store/expeditionSelectors.ts
  var mapViewCache = /* @__PURE__ */ new Map();
  function selectExpeditionMapView(snapshot) {
    const mapId = snapshot.expeditionScene?.mapId ?? snapshot.expedition?.mapId;
    if (mapId === void 0) {
      return null;
    }
    const cached = mapViewCache.get(mapId);
    if (cached !== void 0) {
      return cached;
    }
    const view = buildMapView(mapId);
    mapViewCache.set(mapId, view);
    return view;
  }
  var selectExpeditionList = createStableSelector(buildExpeditionList);
  var selectExpeditionHud = createStableSelector(buildExpeditionHud);
  var selectExpeditionReport = createStableSelector(buildExpeditionReport);
  var selectBlessingOffer = createStableSelector(buildBlessingOffer);
  function buildBossView(scene, mapId) {
    if (scene === null) {
      return null;
    }
    return {
      name: getBossName(mapId),
      state: scene.bossState,
      // Em segundos inteiros, para o painel redesenhar só uma vez por segundo
      arrivesInSeconds: Math.max(0, Math.ceil(scene.bossArrivalSeconds - scene.elapsedSeconds))
    };
  }
  function getBossName(mapId) {
    return getEnemyName(getZone(getExpeditionMap(mapId).zoneId).bossId);
  }
  function getEnemyName(enemyId) {
    return hasEnemy(enemyId) ? getEnemy(enemyId).name : enemyId;
  }
  function getEncantadoName(encantadoId) {
    return hasEncantado(encantadoId) ? getEncantado(encantadoId).name : encantadoId;
  }
  function buildMapView(mapId) {
    const map = getExpeditionMap(mapId);
    const { width, height } = getMapSize(map);
    const tiles = Array.from(
      { length: height },
      (_, row) => Array.from({ length: width }, (_2, column) => getTileAt(map, column, row)?.id ?? "desconhecido")
    );
    return { id: map.id, name: map.name, width, height, tiles, exit: map.exit };
  }
  function buildExpeditionList(snapshot) {
    const fighters = getExpeditionFighters(snapshot, snapshot.lastSaveTimestamp);
    const fighter = fighters[0] ?? null;
    const baseLevel = getTeamBaseLevel(fighters);
    return {
      leaderName: fighter === null ? null : getEncantado(fighter.encantadoId).name,
      leaderMaxHp: fighter?.maxHp ?? 0,
      leaderSpecial: fighter === null ? null : buildSpecialView(fighter.encantadoId),
      durationSeconds: BALANCE.expeditionDurationSeconds,
      completionBonus: BALANCE.expeditionCompletionBonus,
      options: EXPEDITION_MAPS.map((map) => ({
        id: map.id,
        name: map.name,
        level: getMapStartLevel(baseLevel, map),
        enemyNames: map.enemyIds.map((enemyId) => getEnemy(enemyId).name),
        trait: map.trait,
        footprints: getTrailTargets(snapshot, map.id, snapshot.lastSaveTimestamp).map(
          ({ encantadoId, remaining }) => ({
            id: encantadoId,
            name: getEncantado(encantadoId).name,
            amount: remaining
          })
        ),
        baseLevel,
        record: getPromiseRecord(snapshot, map.id).best,
        recordEdition: getPromiseRecord(snapshot, map.id).bestEdition,
        promises: buildPromiseOptions(snapshot, map, baseLevel),
        openingPromise: getOpeningPromise(snapshot, map.id, baseLevel)
      })),
      preparations: buildPreparations(snapshot),
      partyMembers: snapshot.party.map((id, index) => ({
        id,
        name: getEncantado(id).name,
        isLeader: index === 0,
        specialName: buildSpecialView(id).name
      })),
      relayMembers: buildTeamKeys(snapshot.party).slice(1)
    };
  }
  function buildPromiseOptions(state, map, baseLevel) {
    const record = getPromiseRecord(state, map.id).best;
    const unlocked = getUnlockedPromise(state, map.id, baseLevel);
    return Array.from({ length: unlocked + 1 }, (_, promise) => {
      const fixedLevel = getPromiseLevel(map.id, promise);
      const rootsReward = promise > record ? getPromiseRootsGain(map.id, promise, baseLevel) : 0;
      return {
        promise,
        level: getMapStartLevel(baseLevel, map, fixedLevel),
        isFixedLevel: fixedLevel !== null,
        aggravations: countAggravations(promise),
        bossArrivalSeconds: getBossArrivalSeconds(promise),
        lootBonus: getPromiseLootMultiplier(promise) - 1,
        rootsReward,
        isRootsReduced: rootsReward > 0 && rootsReward < getPromiseRootsReward(promise)
      };
    });
  }
  function countAggravations(promise) {
    const views = [];
    for (const aggravation of getPromiseAggravations(promise)) {
      const view = views.find((item) => item.id === aggravation.id);
      if (view === void 0) {
        const { id, name, description } = aggravation;
        views.push({ id, name, description, times: 1 });
      } else {
        view.times += 1;
      }
    }
    return views;
  }
  function buildExpeditionHud(snapshot) {
    const { expedition } = snapshot;
    if (expedition === null) {
      return null;
    }
    const scene = snapshot.expeditionScene;
    const activeId = scene?.team[scene.activeIndex]?.encantadoId ?? expedition.encantadoId;
    return {
      mapName: getExpeditionMap(expedition.mapId).name,
      activeName: getEncantado(activeId).name,
      special: buildSpecialView(activeId),
      attack: buildAttackView(activeId),
      team: buildTeamKeys(expedition.team),
      lootCount: countLoot(expedition.loot),
      trailCount: countTrails(expedition.trails),
      bonds: toNamedAmounts(expedition.bonds, (id) => getEncantado(id).name),
      boss: buildBossView(scene, expedition.mapId),
      preparationName: getPreparationName(expedition.preparationId),
      promise: expedition.promise,
      promiseRecord: getPromiseRecord(snapshot, expedition.mapId).best,
      rootsIfFulfilled: expedition.promise > getPromiseRecord(snapshot, expedition.mapId).best ? getPromiseRootsGain(
        expedition.mapId,
        expedition.promise,
        scene?.baseLevel ?? getStartLevel(snapshot, snapshot.lastSaveTimestamp)
      ) : 0,
      expeditionRoots: snapshot.expeditionRoots,
      blessings: buildBlessingList(scene),
      blessingKills: scene?.blessingKills ?? 0,
      blessingKillsNeeded: getBlessingKillsNeeded(scene?.blessingsTaken ?? 0)
    };
  }
  function buildBlessingList(scene) {
    if (scene === null) {
      return [];
    }
    return Object.keys(scene.blessings).filter(hasBlessing).map((id) => buildBlessingView(scene, id)).sort((first, second) => blessingOrder(first.id) - blessingOrder(second.id));
  }
  function buildBlessingOffer(snapshot) {
    const scene = snapshot.expeditionScene;
    const offer = scene?.blessingOffer ?? null;
    if (scene === null || offer === null || snapshot.isExpeditionPaused) {
      return null;
    }
    return {
      isGift: scene.forest.isGiftOffer,
      options: offer.filter(hasBlessing).map((id, index) => ({
        ...buildBlessingView(scene, id),
        key: String(index + 1)
      }))
    };
  }
  function buildBlessingView(scene, id) {
    const blessing = getBlessing(id);
    return {
      id,
      name: blessing.name,
      description: blessing.description,
      ownerName: blessing.encantadoId === null ? null : getEncantado(blessing.encantadoId).name,
      stacks: scene.blessings[id] ?? 0,
      maxStacks: blessing.maxStacks
    };
  }
  function blessingOrder(id) {
    return BLESSINGS.findIndex((blessing) => blessing.id === id);
  }
  function buildExpeditionReport(snapshot) {
    const report = snapshot.expeditionReport;
    if (report === null) {
      return null;
    }
    const { summary } = report;
    const encantadoName = (id) => getEncantado(id).name;
    return {
      outcome: report.outcome,
      mapName: getExpeditionMap(report.mapId).name,
      seconds: report.seconds,
      kills: report.kills,
      bonusKills: report.bonusKills,
      gold: summary.gold,
      xp: summary.xp,
      items: toNamedAmounts(summary.items, (id) => getItem(id).name),
      trails: toNamedAmounts(summary.trails, encantadoName),
      levelUps: toNamedAmounts(summary.levelUps, encantadoName),
      amuletsFound: summary.amuletsFound,
      preparationName: getPreparationName(report.preparationId),
      clearingGold: report.clearingGold,
      clearingXp: report.clearingXp,
      guaranteeGold: report.guaranteeGold,
      guaranteeXp: report.guaranteeXp,
      teamNames: report.team.map(encantadoName),
      fallenNames: report.fallen.map(encantadoName),
      bonds: buildBondGains(snapshot, report),
      bossName: report.bossDefeated ? getBossName(report.mapId) : null,
      promise: report.promise,
      promiseFulfilled: report.promiseFulfilled,
      promiseLootBonus: report.promiseFulfilled ? getPromiseLootMultiplier(report.promise) - 1 : 0,
      rootsEarned: report.rootsEarned,
      promiseRecord: report.promiseRecord,
      expeditionRoots: snapshot.expeditionRoots,
      blessings: toNamedAmounts(
        report.blessings,
        (id) => hasBlessing(id) ? getBlessing(id).name : id
      )
    };
  }
  function buildTeamKeys(ids) {
    return ids.map((id, index) => ({
      key: String(index + 1),
      name: getEncantado(id).name,
      specialName: buildSpecialView(id).name
    }));
  }
  function buildSpecialView(encantadoId) {
    if (!hasSpecial(encantadoId)) {
      return {
        name: "Golpe especial",
        description: "Um proj\xE9til que atravessa as visagens no caminho.",
        cooldownSeconds: getSpecialCooldown(encantadoId, 1)
      };
    }
    const special = getSpecial(encantadoId);
    return {
      name: special.name,
      description: special.description,
      cooldownSeconds: special.cooldownSeconds
    };
  }
  function getPreparationName(preparationId) {
    return preparationId === null ? null : getExpeditionPreparation(preparationId).name;
  }
  function buildPreparations(snapshot) {
    return EXPEDITION_PREPARATIONS.map((preparation) => {
      const itemIds = Object.keys(preparation.cost);
      const toAmounts = (counters) => itemIds.map((id) => ({ id, name: getItem(id).name, amount: counters[id] ?? 0 }));
      return {
        id: preparation.id,
        name: preparation.name,
        description: preparation.description,
        cost: toAmounts(preparation.cost),
        have: toAmounts(snapshot.inventory),
        canAfford: canAffordPreparation(snapshot, preparation.id)
      };
    });
  }

  // ../j1b-montada/src/utils/format.ts
  var NUMBER_SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi"];
  var THOUSAND = 1e3;
  var SECONDS_PER_MINUTE2 = 60;
  var SECONDS_PER_HOUR2 = 3600;
  function formatNumber(value) {
    if (!Number.isFinite(value)) {
      return "0";
    }
    if (Math.abs(value) < THOUSAND) {
      return String(Math.floor(value));
    }
    const suffixIndex = Math.floor(Math.log10(Math.abs(value)) / 3);
    if (suffixIndex >= NUMBER_SUFFIXES.length) {
      return value.toExponential(2).replace(".", ",");
    }
    const scaled = value / Math.pow(THOUSAND, suffixIndex);
    return scaled.toFixed(2).replace(".", ",") + NUMBER_SUFFIXES[suffixIndex];
  }
  function formatDuration(totalSeconds) {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(seconds / SECONDS_PER_HOUR2);
    const minutes = Math.floor(seconds % SECONDS_PER_HOUR2 / SECONDS_PER_MINUTE2);
    const remainingSeconds = seconds % SECONDS_PER_MINUTE2;
    if (hours > 0) {
      return `${hours}h ${padTwoDigits(minutes)}min ${padTwoDigits(remainingSeconds)}s`;
    }
    if (minutes > 0) {
      return `${minutes}min ${padTwoDigits(remainingSeconds)}s`;
    }
    return `${remainingSeconds}s`;
  }
  function padTwoDigits(value) {
    return String(value).padStart(2, "0");
  }

  // ../j1b-montada/src/components/expedition/drawingTools.ts
  var TILE_PX = 48;
  var VIEW_WIDTH_PX = 960;
  var VIEW_HEIGHT_PX = 576;
  var HUD_HEIGHT = 44;
  var TEAM_STRIP_HEIGHT = 44;
  var INK_COLOR = "#1b1612";
  var PAPER_COLOR = "#f1ead8";
  function toScreen(value, cameraOffset) {
    return value * TILE_PX - cameraOffset;
  }
  function strokeOutlined(context, color, width) {
    context.strokeStyle = INK_COLOR;
    context.lineWidth = width + 2;
    context.stroke();
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }
  function drawCenteredText(context, text, x, y, font, color = PAPER_COLOR, outlineWidth = 3) {
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "bottom";
    context.lineJoin = "round";
    context.lineWidth = outlineWidth;
    context.strokeStyle = INK_COLOR;
    context.strokeText(text, x, y);
    context.fillStyle = color;
    context.fillText(text, x, y);
  }
  function getGrain(index, salt) {
    const mixed = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
    return mixed - Math.floor(mixed);
  }
  function getRemainder(value, size) {
    return (value % size + size) % size;
  }

  // ../j1b-montada/src/components/expedition/creatureShapes.ts
  var SHAPE_BOARD = 120;
  var INK = "#1b1612";
  var EYE_WHITE = "#fbf6e6";
  function patch(path, fill) {
    return { path, fill, line: { color: INK, width: 3 } };
  }
  function detail(path, fill) {
    return { path, fill, isDetail: true };
  }
  function limb(path, color, width) {
    return { path, line: { color, width } };
  }
  function scratch(path, color, width) {
    return { path, line: { color, width }, isDetail: true };
  }
  function ellipse(x, y, radiusX, radiusY) {
    const side = `${radiusX} ${radiusY} 0 1 0`;
    return `M${x - radiusX} ${y} a${side} ${2 * radiusX} 0 a${side} ${-2 * radiusX} 0 Z`;
  }
  function circle(x, y, radius) {
    return ellipse(x, y, radius, radius);
  }
  function eyes(leftX, rightX, y, radius) {
    const pupil = radius * 0.55;
    return [leftX, rightX].flatMap((x) => [
      detail(circle(x, y, radius), EYE_WHITE),
      detail(circle(x + radius * 0.35, y + radius * 0.1, pupil), INK)
    ]);
  }
  var SACI_SKIN = "#7a4c2c";
  var SACI_RED = "#d8321f";
  var SACI = {
    motion: { hop: 14, sway: 7, squash: 0.06, isFloating: false },
    poses: [
      [
        limb("M18 98 C36 86 88 86 104 97 C110 106 84 116 34 111", "#e3f1ee", 7),
        patch("M54 80 L68 80 L67 101 L85 105 L85 115 L54 115 Z", SACI_SKIN),
        patch("M46 56 L24 72 L31 81 L52 68 Z", SACI_SKIN),
        patch("M74 56 L99 45 L103 55 L78 70 Z", SACI_SKIN),
        patch("M44 52 L78 52 L79 72 L43 72 Z", SACI_SKIN),
        patch("M42 69 L80 69 L78 87 L46 87 Z", SACI_RED),
        patch(circle(62, 37, 22), SACI_SKIN),
        patch("M37 32 Q20 32 6 48 Q4 16 40 8 Q74 -2 86 30 Q62 18 37 32 Z", SACI_RED),
        scratch("M41 29 Q62 18 82 27", "#9c1d10", 4),
        ...eyes(63, 77, 38, 5.5),
        scratch("M63 49 Q70 54 77 48", INK, 3.5)
      ]
    ]
  };
  var CURUPIRA_SKIN = "#b87443";
  var CURUPIRA = {
    motion: { hop: 5, sway: 6, squash: 0.03, isFloating: false },
    poses: [
      [
        patch(
          "M30 48 L12 34 L29 33 L20 11 L41 21 L48 -2 L62 17 L79 1 L83 21 L103 15 L90 48 Z",
          "#f2641d"
        ),
        detail("M38 42 L29 28 L46 33 L50 13 L62 29 L75 13 L77 33 L90 27 L83 42 Z", "#ffc83d"),
        patch("M46 84 L58 84 L58 115 L24 115 Q16 103 34 102 L46 101 Z", CURUPIRA_SKIN),
        patch("M76 84 L88 84 L90 115 L64 115 Q58 103 70 102 L77 101 Z", CURUPIRA_SKIN),
        scratch("M29 107 L29 114 M36 106 L36 114 M69 107 L69 114", INK, 2.5),
        patch("M46 64 L22 74 L28 84 L52 76 Z", CURUPIRA_SKIN),
        patch("M80 64 L104 74 L98 84 L76 76 Z", CURUPIRA_SKIN),
        patch("M46 60 L82 60 L84 80 L45 80 Z", CURUPIRA_SKIN),
        patch("M42 76 L87 76 L90 95 L77 88 L66 97 L54 88 L40 95 Z", "#3f7f3a"),
        patch(circle(63, 46, 20), CURUPIRA_SKIN),
        ...eyes(64, 78, 45, 5.5),
        scratch("M64 56 L77 56", INK, 3.5)
      ]
    ]
  };
  var IARA_SKIN = "#a9693d";
  var IARA_TAIL = "#25b3a4";
  var IARA = {
    motion: { hop: 2, sway: 8, squash: 0.03, isFloating: true },
    poses: [
      [
        limb("M14 110 Q30 100 46 110 T78 110 T108 110", "#cdeefb", 7),
        patch("M36 36 Q28 2 62 4 Q92 6 88 36 L84 52 L46 58 Q48 82 30 92 Q18 66 36 36 Z", "#22304a"),
        patch(
          "M46 76 L80 76 Q88 98 66 106 Q44 112 32 98 L14 112 L12 82 L34 88 Q48 94 46 76 Z",
          IARA_TAIL
        ),
        patch("M50 58 L34 74 L41 82 L56 70 Z", IARA_SKIN),
        patch("M76 58 L98 50 L102 60 L79 71 Z", IARA_SKIN),
        patch("M50 54 L78 54 L80 80 L46 80 Z", IARA_SKIN),
        patch("M48 60 L79 60 L79 70 L48 70 Z", IARA_TAIL),
        patch(circle(63, 34, 19), IARA_SKIN),
        patch("M42 38 Q42 10 66 12 Q82 14 83 30 Q64 20 56 32 Q50 42 42 38 Z", "#22304a"),
        patch(circle(46, 20, 8), "#ffd84d"),
        ...eyes(63, 76, 37, 5),
        scratch("M64 46 Q70 50 76 46", INK, 3),
        scratch("M52 90 Q62 96 74 90 M44 100 Q54 104 64 99", "#a4f1e2", 4)
      ]
    ]
  };
  var CAITITU = "#6d5341";
  var CAIPORA_SKIN = "#a3622f";
  function createCaipora(legs) {
    return [
      patch(legs, "#4c382b"),
      limb("M84 6 L90 78", "#8a5a2b", 6),
      patch("M78 12 L84 -6 L91 11 Z", "#e8e2d0"),
      patch(
        "M12 84 Q14 60 46 62 L78 62 Q92 62 98 70 L118 82 L116 92 L98 96 Q90 104 70 104 L34 104 Q12 104 12 84 Z",
        CAITITU
      ),
      detail("M80 63 Q92 66 88 80 Q86 94 78 103 L68 103 Q78 86 72 63 Z", "#e6d5ab"),
      patch("M88 66 L94 54 L101 70 Z", CAITITU),
      detail(circle(102, 77, 4), EYE_WHITE),
      detail(circle(103, 77, 2.2), INK),
      scratch("M22 72 L18 62 M34 66 L31 56", "#3a2b20", 5),
      patch("M42 48 L62 48 L68 78 Q52 84 38 78 Z", CAIPORA_SKIN),
      patch("M58 52 L84 46 L87 55 L62 65 Z", CAIPORA_SKIN),
      patch("M32 34 Q26 10 52 8 Q76 8 73 34 L66 46 L36 48 Z", "#2f2018"),
      patch(circle(55, 32, 15), CAIPORA_SKIN),
      patch("M34 24 L28 8 L42 14 L48 -2 L57 12 L70 0 L70 22 Q52 12 34 24 Z", "#8fce3e"),
      ...eyes(55, 66, 32, 4.5)
    ];
  }
  var CAIPORA = {
    motion: { hop: 5, sway: 4, squash: 0.02, isFloating: false },
    poses: [
      createCaipora(
        "M20 94 L32 94 L30 116 L19 116 Z M38 96 L49 96 L48 116 L38 116 Z M68 96 L79 96 L79 116 L69 116 Z M86 94 L97 94 L97 116 L87 116 Z"
      ),
      createCaipora(
        "M20 94 L32 94 L22 115 L10 111 Z M38 96 L49 96 L59 112 L49 117 Z M68 96 L79 96 L70 116 L59 112 Z M86 94 L97 94 L108 111 L98 117 Z"
      )
    ]
  };
  function createBoitata(body, flames) {
    return [
      patch(flames, "#ff9a1f"),
      limb(body, "#e2481a", 24),
      scratch(body, "#ffb52e", 11),
      patch("M72 44 L48 40 L62 30 L42 16 L66 17 L59 0 L82 9 L93 -4 L102 20 Z", "#ff9a1f"),
      detail("M74 36 L60 34 L69 28 L56 20 L72 21 L69 8 L84 16 L91 7 L96 24 Z", "#ffe27a"),
      limb("M110 50 L121 55 M110 50 L120 44", "#ffe27a", 4),
      patch("M68 36 Q68 17 92 18 Q115 21 115 43 Q113 59 92 59 Q68 59 68 36 Z", "#e2481a"),
      detail("M76 46 Q90 59 111 47 Q105 57 92 57 Q80 57 76 46 Z", "#ffb52e"),
      detail(circle(86, 36, 7.5), "#fff6b8"),
      detail(circle(103, 37, 7.5), "#fff6b8"),
      detail(circle(89, 37, 3.6), INK),
      detail(circle(106, 38, 3.6), INK)
    ];
  }
  var BOITATA = {
    motion: { hop: 2, sway: 3, squash: 0.03, isFloating: true },
    poses: [
      createBoitata(
        "M16 92 Q30 70 44 92 T76 92 Q93 74 80 50",
        "M18 104 L-4 100 L8 90 L-4 78 L18 80 L22 58 L36 80 Z M46 92 L60 62 L70 92 Z"
      ),
      createBoitata(
        "M16 98 Q30 112 46 94 T74 96 Q95 82 80 50",
        "M18 110 L-4 108 L8 97 L-2 84 L20 86 L30 68 L38 92 Z M44 92 L52 62 L68 88 Z"
      )
    ]
  };
  var VISAGEM_DA_NEBLINA = {
    motion: { hop: 5, sway: 4, squash: 0.04, isFloating: true },
    poses: [
      [
        patch(
          "M60 8 C88 8 100 32 98 58 C97 78 102 92 114 104 C100 102 90 104 84 114 C76 104 68 104 60 114 C52 104 44 104 36 114 C30 104 20 102 6 104 C18 92 23 78 22 58 C20 32 32 8 60 8 Z",
          "#dfeaff"
        ),
        detail(
          "M30 56 C28 34 38 18 54 14 C42 30 38 60 44 100 C36 96 30 98 22 100 C30 86 32 72 30 56 Z",
          "#b4c8ee"
        ),
        detail(ellipse(56, 46, 8, 13), INK),
        detail(ellipse(82, 46, 8, 13), INK),
        detail(ellipse(70, 74, 7, 10), INK)
      ]
    ]
  };
  var VULTO_DA_CAPOEIRA = {
    motion: { hop: 3, sway: 7, squash: 0.03, isFloating: false },
    poses: [
      [
        patch("M36 56 L8 88 L4 108 L15 101 L19 112 L27 99 L50 78 Z", "#33234a"),
        patch(
          "M66 14 C88 8 106 24 104 46 C104 58 96 66 88 70 C94 84 96 100 94 116 L20 116 C16 86 22 58 40 44 C44 28 52 18 66 14 Z",
          "#43305f"
        ),
        patch("M76 66 L104 84 L116 104 L104 103 L103 114 L92 105 L66 86 Z", "#33234a"),
        detail("M44 50 C32 64 28 88 30 112 L40 112 C38 88 42 68 54 52 Z", "#6a4f91"),
        detail("M66 34 L82 42 L67 47 Z", "#ffd23f"),
        detail("M102 36 L89 43 L100 48 Z", "#ffd23f"),
        scratch("M72 57 L79 60 L85 56 L92 59", "#ffd23f", 3.5)
      ]
    ]
  };
  var ASSOMBRO_DO_BREJO = {
    motion: { hop: 0, sway: 2, squash: 0.09, isFloating: true },
    poses: [
      [
        limb("M26 70 L18 26 M42 56 L40 18", "#7f9a3c", 6),
        patch(ellipse(17, 20, 6, 14), "#8a4b22"),
        patch(ellipse(40, 12, 6, 13), "#8a4b22"),
        patch(
          "M4 112 C2 98 14 94 16 82 C20 52 40 38 64 38 C92 38 108 60 108 84 C108 94 118 98 116 112 Z",
          "#6b4423"
        ),
        detail("M26 84 C28 62 44 48 62 46 C48 58 42 72 42 90 C38 98 28 96 26 84 Z", "#96683a"),
        detail("M8 108 Q24 98 40 106 T76 106 T112 108 L114 112 L6 112 Z", "#4a2d15"),
        ...eyes(66, 92, 66, 11),
        scratch("M60 90 Q70 82 79 90 T98 89", INK, 5)
      ]
    ]
  };
  var BONE = "#dccba0";
  var CORPO_SECO = {
    motion: { hop: 2, sway: 5, squash: 0.02, isFloating: false },
    poses: [
      [
        limb("M46 88 L38 102 L42 116 M70 88 L80 102 L76 116", BONE, 9),
        limb("M44 58 L18 52 L22 24 M22 26 L8 16 M22 26 L22 6 M22 26 L38 12", BONE, 7),
        limb("M76 60 L94 74 L114 62 M112 63 L121 49 M112 63 L124 63 M112 63 L121 76", BONE, 7),
        patch("M34 54 Q58 44 84 54 L72 94 L46 94 Z", "#7d5a38"),
        scratch("M42 62 L79 62 M45 73 L76 73 M48 84 L73 84 M60 54 L60 92", BONE, 5),
        patch("M38 28 Q36 3 64 3 Q92 3 92 28 Q92 38 84 43 L82 54 L54 54 L51 43 Q39 39 38 28 Z", BONE),
        detail("M51 20 L70 26 L66 35 L54 34 Z", INK),
        detail("M88 20 L75 26 L78 35 L86 34 Z", INK),
        detail(circle(63, 29, 3), "#ff5a3c"),
        detail(circle(82, 29, 3), "#ff5a3c"),
        detail("M72 34 L68 40 L75 40 Z", INK),
        scratch("M56 47 L81 47 M62 44 L62 51 M68 44 L68 51 M74 44 L74 51", INK, 2.5)
      ]
    ]
  };
  var UNKNOWN_CREATURE = {
    motion: { hop: 3, sway: 4, squash: 0.03, isFloating: false },
    poses: [
      [
        patch(
          "M60 8 C90 8 106 32 106 62 C106 92 88 114 60 114 C32 114 14 92 14 62 C14 32 30 8 60 8 Z",
          "#8a8378"
        ),
        scratch("M44 46 Q44 28 60 28 Q78 28 78 46 Q78 58 62 64 L62 74", EYE_WHITE, 9),
        detail(circle(62, 92, 6), EYE_WHITE)
      ]
    ]
  };
  var MULE_COAT = "#5f3b28";
  var MULE_HOOF = "#dfe6ea";
  function createMule(legs, hooves) {
    return [
      patch("M26 54 Q4 44 -6 62 Q-12 78 -2 90 Q0 72 28 70 Z", "#2b1a12"),
      limb(legs, MULE_COAT, 10),
      ...hooves.map(([x, y]) => patch(circle(x, y, 6.5), MULE_HOOF)),
      patch("M20 60 Q24 42 52 46 L80 42 Q98 42 98 58 L94 76 Q70 86 40 82 Q20 80 20 60 Z", MULE_COAT),
      detail("M28 58 Q34 50 54 52 L78 50 Q58 58 30 66 Z", "#8a5a3c"),
      patch("M70 50 L84 20 L104 26 L99 60 Z", MULE_COAT),
      patch("M72 54 L56 42 L69 38 L58 24 L76 26 L84 18 L82 40 Z", "#ff7a1a"),
      patch(
        "M80 28 L58 18 L74 10 L60 -8 L84 -2 L86 -17 L100 -4 L116 -15 L113 4 L127 8 L108 32 Z",
        "#ff7a1a"
      ),
      detail("M86 26 L72 16 L84 11 L76 0 L92 5 L95 -6 L103 5 L112 -2 L110 12 L118 13 L104 28 Z", "#ffd84d"),
      detail("M91 25 L86 15 L95 13 L98 4 L104 14 L109 15 L101 27 Z", "#fff6d0")
    ];
  }
  var MULE_SHAPE = {
    motion: { hop: 9, sway: 6, squash: 0.03, isFloating: false },
    poses: [
      createMule("M86 72 L104 84 L120 78 M78 76 L92 94 L110 98 M34 72 L16 88 L0 84 M42 78 L28 98 L10 104", [
        [120, 78],
        [110, 98],
        [0, 84],
        [10, 104]
      ]),
      createMule("M86 72 L92 94 L78 108 M78 76 L76 96 L62 106 M34 72 L38 94 L52 106 M42 78 L52 94 L68 110", [
        [78, 108],
        [62, 106],
        [52, 106],
        [68, 110]
      ])
    ]
  };
  var FOOT_SOLE = "M44 60 Q34 34 58 34 Q84 34 80 62 Q76 78 78 94 Q78 116 60 116 Q42 116 44 92 Z";
  var FOOT_TOES = [
    circle(32, 26, 11),
    circle(50, 13, 9),
    circle(68, 11, 8),
    circle(84, 17, 7),
    circle(96, 29, 6)
  ].join(" ");
  var STILL = { hop: 0, sway: 0, squash: 0, isFloating: false };
  function createFootprintShape(color) {
    return { motion: STILL, poses: [[patch(FOOT_SOLE, color), patch(FOOT_TOES, color)]] };
  }
  var FLAME_SHAPE = {
    motion: STILL,
    poses: [
      [
        patch("M6 116 L14 66 L30 92 L42 40 L60 86 L80 50 L90 92 L108 70 L114 116 Z", "#ff7a1a"),
        detail("M22 114 L28 94 L36 104 L46 72 L60 102 L78 78 L86 104 L98 92 L100 114 Z", "#ffd84d")
      ],
      [
        patch("M6 116 L10 76 L28 94 L34 56 L56 84 L68 36 L86 90 L112 60 L114 116 Z", "#ff7a1a"),
        detail("M20 114 L22 98 L34 106 L42 84 L58 104 L68 70 L82 104 L102 88 L102 114 Z", "#ffd84d")
      ]
    ]
  };
  var CREATURE_SHAPES = {
    saci: SACI,
    curupira: CURUPIRA,
    iara: IARA,
    caipora: CAIPORA,
    boitata: BOITATA,
    "visagem-da-neblina": VISAGEM_DA_NEBLINA,
    "vulto-da-capoeira": VULTO_DA_CAPOEIRA,
    "assombro-do-brejo": ASSOMBRO_DO_BREJO,
    "corpo-seco": CORPO_SECO
  };
  function getCreatureShape(creatureId) {
    return CREATURE_SHAPES[creatureId] ?? UNKNOWN_CREATURE;
  }

  // ../j1b-montada/src/components/expedition/sprites.ts
  var LOAD_SPRITE_IMAGES = false;
  var SPRITE_FOLDER = "sprites/";
  var TILE_SPRITES = {
    grama: { file: "grass.png", color: "#7f9f56" },
    trilha: { file: "path.png", color: "#c7a66d" },
    arvore: { file: "tree.png", color: "#2f5a2b" },
    agua: { file: "water.png", color: "#3d6f9e" }
  };
  var MISSING_TILE_SPRITE = { file: "faltando.png", color: "#ff00aa" };
  var EXIT_SPRITE = { file: "portal.png", color: "#7a4fa8" };
  var FOOTPRINT_SPRITE = { file: "pegada.png", color: "#e07b2e" };
  var BOND_FOOTPRINT_SPRITE = { file: "pegada-laco.png", color: "#d9578f" };
  var GROUND_TILE_IDS = ["grama", "trilha"];
  function getTileSprite(tileId) {
    return TILE_SPRITES[tileId] ?? MISSING_TILE_SPRITE;
  }
  var ENCANTADO_COLORS = {
    saci: "#ff6a55",
    curupira: "#ff9a2e",
    iara: "#4fe0d2",
    caipora: "#c6f25a",
    boitata: "#ffe04a"
  };
  var PLAYER_COLOR = "#e8b93a";
  var ENEMY_COLOR = "#b3301a";
  var SPECIAL_PROJECTILE_COLOR = "#8fd3ff";
  function getPlayerSprite(encantadoId) {
    return { file: `${encantadoId ?? "personagem"}.png`, color: getEncantadoColor(encantadoId) };
  }
  function getEncantadoColor(encantadoId) {
    return ENCANTADO_COLORS[encantadoId ?? ""] ?? PLAYER_COLOR;
  }
  function getEnemySprite(enemyId) {
    return { file: `${enemyId}.png`, color: ENEMY_COLOR };
  }
  var MULE_SPRITE = { file: "mula-sem-cabeca.png", color: "#ff7a1a" };
  function getProjectileSprite(ownerId, isSpecial) {
    return isSpecial ? { file: "special-projectile.png", color: SPECIAL_PROJECTILE_COLOR } : { file: "projectile.png", color: getEncantadoColor(ownerId) };
  }

  // ../j1b-montada/src/components/expedition/spriteImages.ts
  var spriteImages = /* @__PURE__ */ new Map();
  var loadedCount = 0;
  function getSpriteImage(file) {
    if (!LOAD_SPRITE_IMAGES) {
      return null;
    }
    if (spriteImages.has(file)) {
      return spriteImages.get(file) ?? null;
    }
    const image = new Image();
    spriteImages.set(file, null);
    image.onload = () => {
      spriteImages.set(file, image);
      loadedCount += 1;
    };
    image.src = `${"/"}${SPRITE_FOLDER}${file}`;
    return null;
  }
  function getLoadedImageCount() {
    return loadedCount;
  }
  function drawSlot(context, slot, left, top, size) {
    const image = getSpriteImage(slot.file);
    if (image !== null) {
      context.drawImage(image, left, top, size, size);
      return;
    }
    context.fillStyle = slot.color;
    context.fillRect(left, top, size, size);
    context.strokeStyle = "rgba(27, 22, 18, 0.35)";
    context.lineWidth = 1;
    context.strokeRect(left + 0.5, top + 0.5, size - 1, size - 1);
  }
  function createLayer(width, height) {
    if (typeof document === "undefined") {
      return null;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);
    const context = canvas.getContext("2d");
    return context === null ? null : { canvas, context };
  }
  var paintedLayers = /* @__PURE__ */ new Map();
  function getPaintedLayer(name, width, height, paint) {
    const known = paintedLayers.get(name);
    if (known !== void 0) {
      return known;
    }
    const layer = createLayer(width, height);
    if (layer === null) {
      return null;
    }
    paint(layer.context);
    paintedLayers.set(name, layer.canvas);
    return layer.canvas;
  }

  // ../j1b-montada/src/components/expedition/figurePainter.ts
  var MARGIN = 26;
  var ICON_MARGIN = 34;
  var CYCLE_FRAMES = 12;
  var OUTLINE_WIDTH = 5;
  var OUTLINE_COLOR = "#1b1612";
  var PAPER_EDGE_WIDTH = 5;
  var GHOST_COLOR = "#d6e4ff";
  var SHADOW_COLOR = "rgba(27, 22, 18, 0.28)";
  var FLOAT_STEPS_PER_SECOND = 1.6;
  var FLAME_POSES_PER_SECOND = 7;
  var TINT_COLORS = {
    slow: "rgba(110, 195, 255, 0.55)",
    hit: "rgba(255, 250, 235, 0.75)",
    hurt: "rgba(255, 70, 45, 0.65)"
  };
  var STILL_POSE = { facing: 1, isMoving: false, steps: 0, isHit: false };
  function drawFigure(context, look) {
    const hasImage = getSpriteImage(look.slot.file) !== null;
    if (!canDrawShapes() && !hasImage) {
      drawSlot(context, look.slot, look.x - look.size / 2, look.y - look.size / 2, look.size);
      return;
    }
    const tint = look.tint ?? "none";
    const lean = look.lean ?? 0;
    const { facing } = look.pose;
    const frame = getCycleFrame(look.shape.motion, look.pose, look.seconds);
    const footY = look.y + look.size / 2;
    if (tint !== "ghost") {
      drawShadow(context, look.x, footY, look.size);
    }
    const move2 = getMove(look.shape.motion, frame);
    const hop = move2.hop * look.size / SHAPE_BOARD;
    const key = `${look.slot.file}|${hasImage}|${tint}|${facing}|${frame}|${lean}`;
    const { size, margin = MARGIN } = look;
    const place = { footX: look.x, footY: footY - hop, size, margin };
    stamp(context, key, place, (target) => {
      target.rotate((move2.tilt + lean) * facing * Math.PI / 180);
      target.scale(facing * (1 + move2.squash), 1 - move2.squash);
      target.translate(-SHAPE_BOARD / 2, -SHAPE_BOARD);
      paintFigure(target, look, move2.pose, tint);
    });
  }
  function drawFlames(context, x, y, size, seconds) {
    if (!canDrawShapes()) {
      return;
    }
    const pose = getCyclePart(seconds * FLAME_POSES_PER_SECOND, FLAME_SHAPE.poses.length);
    const place = { footX: x, footY: y + size / 2 + 2, size, margin: MARGIN };
    stamp(context, `labareda|${pose}`, place, (target) => {
      target.scale(0.85, 0.6);
      target.translate(-SHAPE_BOARD / 2, -SHAPE_BOARD);
      paintParts(target, FLAME_SHAPE.poses[pose] ?? [], "none");
    });
  }
  function canDrawShapes() {
    return typeof Path2D === "function";
  }
  function drawShadow(context, x, footY, size) {
    context.fillStyle = SHADOW_COLOR;
    context.beginPath();
    context.ellipse(x, footY - 1, size * 0.36, size * 0.11, 0, 0, 2 * Math.PI);
    context.fill();
  }
  function drawIcon(context, look) {
    const { shape, x, y, size, angle = 0, facing = 1, outline = OUTLINE_WIDTH } = look;
    if (!canDrawShapes()) {
      context.fillStyle = shape.color;
      context.beginPath();
      context.arc(x, y, size / 2, 0, 2 * Math.PI);
      context.fill();
      return;
    }
    const place = { footX: x, footY: y + size / 2, size, margin: ICON_MARGIN };
    stamp(context, `${shape.name}|${facing}|${angle}|${outline}`, place, (target) => {
      target.translate(0, -SHAPE_BOARD / 2);
      target.rotate(angle * Math.PI / 180);
      target.scale(facing, 1);
      target.translate(-SHAPE_BOARD / 2, -SHAPE_BOARD / 2);
      paintParts(target, shape.parts, "none", outline);
    });
  }
  var REST_FRAME = -1;
  var AT_REST = { hop: 0, tilt: 0, squash: 0, pose: 0 };
  function getCycleFrame(motion, pose, seconds) {
    if (!pose.isMoving && !motion.isFloating) {
      return REST_FRAME;
    }
    const steps = pose.steps + (motion.isFloating ? seconds * FLOAT_STEPS_PER_SECOND : 0);
    return getCyclePart(steps / 2 * CYCLE_FRAMES, CYCLE_FRAMES);
  }
  function getCyclePart(value, count) {
    return (Math.floor(value) % count + count) % count;
  }
  function getMove(motion, frame) {
    if (frame === REST_FRAME) {
      return AT_REST;
    }
    const steps = 2 * frame / CYCLE_FRAMES;
    const wave = Math.sin(steps * Math.PI);
    return {
      hop: Math.abs(wave) * motion.hop,
      tilt: wave * motion.sway,
      squash: Math.cos(steps * 2 * Math.PI) * motion.squash,
      pose: Math.floor(steps)
    };
  }
  var stamps = /* @__PURE__ */ new Map();
  function stamp(context, key, place, paint) {
    const { footX, footY } = place;
    const pixels = Math.round(place.size);
    if (pixels < 1) {
      return;
    }
    const unit = pixels / SHAPE_BOARD;
    const stampKey = `${key}|${pixels}`;
    const margin = Math.ceil(place.margin * unit);
    const canvas = stamps.get(stampKey) ?? createStamp(stampKey, unit, margin, paint);
    if (canvas !== null) {
      const left = Math.round(footX - pixels / 2) - margin;
      context.drawImage(canvas, left, Math.round(footY) - pixels - margin);
      return;
    }
    context.save();
    context.translate(footX, footY);
    context.scale(unit, unit);
    paint(context);
    context.restore();
  }
  function createStamp(stampKey, unit, margin, paint) {
    const pixels = Math.round(SHAPE_BOARD * unit);
    const side = pixels + 2 * margin;
    const layer = createLayer(side, side);
    if (layer === null) {
      return null;
    }
    layer.context.translate(margin + pixels / 2, margin + pixels);
    layer.context.scale(unit, unit);
    paint(layer.context);
    stamps.set(stampKey, layer.canvas);
    return layer.canvas;
  }
  function paintFigure(target, look, poseIndex, tint) {
    const image = getSpriteImage(look.slot.file);
    if (image !== null) {
      target.drawImage(image, 0, 0, SHAPE_BOARD, SHAPE_BOARD);
      applyTint(target, tint);
      return;
    }
    const { poses } = look.shape;
    paintParts(target, poses[poseIndex % poses.length] ?? [], tint, OUTLINE_WIDTH, PAPER_EDGE_WIDTH);
  }
  function paintParts(target, parts, tint, outline = OUTLINE_WIDTH, paperEdge = 0) {
    target.lineJoin = "round";
    target.lineCap = "round";
    if (tint === "ghost") {
      paintGhost(target, parts);
      return;
    }
    for (const part of parts) {
      paintPart(target, part);
    }
    applyTint(target, tint);
    target.globalCompositeOperation = "destination-over";
    paintOutline(target, parts, OUTLINE_COLOR, outline);
    if (paperEdge > 0) {
      paintOutline(target, parts, PAPER_COLOR, outline + paperEdge);
    }
    target.globalCompositeOperation = "source-over";
  }
  function paintPart(target, part) {
    const path = new Path2D(part.path);
    if (part.fill !== void 0) {
      target.fillStyle = part.fill;
      target.fill(path);
    }
    if (part.line !== void 0) {
      target.strokeStyle = part.line.color;
      target.lineWidth = part.line.width;
      target.stroke(path);
    }
  }
  function paintOutline(target, parts, color, width) {
    target.strokeStyle = color;
    target.fillStyle = color;
    for (const part of parts) {
      if (part.isDetail) {
        continue;
      }
      const path = new Path2D(part.path);
      target.lineWidth = (part.line?.width ?? 0) + 2 * width;
      target.stroke(path);
      if (part.fill !== void 0) {
        target.fill(path);
      }
    }
  }
  function paintGhost(target, parts) {
    paintOutline(target, parts, OUTLINE_COLOR, OUTLINE_WIDTH + 2);
    paintOutline(target, parts, GHOST_COLOR, OUTLINE_WIDTH);
    target.globalCompositeOperation = "destination-out";
    target.globalAlpha = 0.75;
    paintOutline(target, parts, OUTLINE_COLOR, 0);
    target.globalAlpha = 1;
    target.globalCompositeOperation = "source-over";
  }
  function applyTint(target, tint) {
    if (tint === "none" || tint === "ghost") {
      return;
    }
    const reach = 2 * MARGIN;
    target.globalCompositeOperation = "source-atop";
    target.fillStyle = TINT_COLORS[tint];
    target.fillRect(-reach, -reach, SHAPE_BOARD + 2 * reach, SHAPE_BOARD + 2 * reach);
    target.globalCompositeOperation = "source-over";
  }

  // ../j1b-montada/src/components/expedition/thingShapes.ts
  var CREAM = "#fff6e2";
  function star(x, y, outer, inner, points) {
    const corners = Array.from({ length: 2 * points }, (_, index) => {
      const radius = index % 2 === 0 ? outer : inner;
      const angle = index / points * Math.PI - Math.PI / 2;
      const [across, down] = [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
      return `${across.toFixed(1)} ${down.toFixed(1)}`;
    });
    return `M${corners.join(" L")} Z`;
  }
  function windArm(turn2, size) {
    const angle = turn2 * Math.PI / 180;
    const corners = [[-14, -20], [0, -68], [66, -42], [44, -30], [24, 12]].map(([x = 0, y = 0]) => {
      const [side, up] = [x * size, y * size];
      const across = 60 + side * Math.cos(angle) - up * Math.sin(angle);
      const down = 60 + side * Math.sin(angle) + up * Math.cos(angle);
      return `${across.toFixed(1)} ${down.toFixed(1)}`;
    });
    return `M${corners[0]} Q${corners[1]} ${corners[2]} Q${corners[3]} ${corners[4]} Z`;
  }
  function sticker(path, fill) {
    return [{ path, fill: CREAM, line: { color: CREAM, width: 16 } }, patch(path, fill)];
  }
  var STUMP_SHAPE = {
    name: "toco",
    color: "#7a4f2c",
    parts: [
      patch(
        "M20 60 L22 94 Q6 100 2 113 L32 108 L50 117 L68 109 L92 117 L118 112 Q102 98 98 92 L100 60 Z",
        "#7a4f2c"
      ),
      scratch("M36 78 L35 100 M57 82 L58 108 M80 78 L79 98", "#54351a", 5),
      patch(ellipse(60, 60, 41, 18), "#ecca92"),
      scratch(`${ellipse(60, 60, 27, 11)} ${ellipse(60, 60, 12, 4.5)}`, "#b58747", 3.5),
      patch("M19 62 Q24 84 32 74 Q38 92 47 77 Q34 74 28 64 Z", "#6fae45")
    ]
  };
  var HEART = "M60 106 C22 78 8 58 11 36 C15 12 46 8 60 33 C74 8 105 12 109 36 C112 58 98 78 60 106 Z";
  var HEART_SHAPE = {
    name: "premio-cura",
    color: "#ff5d7a",
    parts: [
      ...sticker(HEART, "#ff4f70"),
      detail(
        "M50 38 L70 38 L70 51 L83 51 L83 69 L70 69 L70 82 L50 82 L50 69 L37 69 L37 51 L50 51 Z",
        CREAM
      )
    ]
  };
  var LOW_LIFE_SHAPE = {
    name: "vida-baixa",
    color: "#b3301a",
    parts: [
      patch(circle(60, 60, 54), CREAM),
      detail(
        "M60 100 C30 78 18 62 20 44 C22 24 50 22 60 42 C70 22 98 24 100 44 C102 62 90 78 60 100 Z",
        "#b3301a"
      ),
      scratch("M60 42 L51 58 L68 66 L56 84", CREAM, 7)
    ]
  };
  var STAR = star(60, 50, 50, 22, 5);
  var RIBBONS = "M44 74 L28 116 L43 108 L52 119 L62 82 Z M76 74 L92 116 L77 108 L68 119 L58 82 Z";
  var BLESSING_SHAPE = {
    name: "premio-bencao",
    color: "#ffd23f",
    parts: [
      { path: RIBBONS, fill: CREAM, line: { color: CREAM, width: 12 } },
      patch(RIBBONS, "#2f8fd6"),
      ...sticker(STAR, "#ffd23f"),
      detail(star(60, 50, 27, 13, 5), "#fff3b0")
    ]
  };
  var POT_SHAPE = {
    name: "botija",
    color: "#ffd84d",
    parts: [
      patch("M28 34 Q30 8 46 16 Q54 -4 68 10 Q88 4 92 34 Z", "#ffd84d"),
      detail(`${circle(50, 24, 5)} ${circle(68, 19, 5)} ${circle(80, 28, 4)}`, "#fff6c4"),
      patch("M32 44 Q2 62 12 92 Q22 117 60 117 Q98 117 108 92 Q118 62 88 44 Z", "#c05a2a"),
      patch("M24 32 L96 32 L92 47 L28 47 Z", "#dd7f45"),
      detail("M30 62 Q20 76 28 94 Q36 100 36 92 Q30 78 40 62 Z", "#e59a62"),
      scratch("M22 80 L36 70 L48 80 L60 70 L72 80 L84 70 L98 80", "#ffd84d", 6)
    ]
  };
  var SPARK_SHAPE = {
    name: "faisca",
    color: "#ffe58a",
    parts: [
      detail("M60 0 Q66 54 120 60 Q66 66 60 120 Q54 66 0 60 Q54 54 60 0 Z", "#ffe58a"),
      detail("M60 28 Q63 57 92 60 Q63 63 60 92 Q57 63 28 60 Q57 57 60 28 Z", "#ffffff")
    ]
  };
  var SACI_SHOT = {
    name: "golpe-saci",
    color: "#ff6a55",
    parts: [
      ...[0, 120, 240].map((turn2) => patch(windArm(turn2, 1), "#f6fffd")),
      detail(circle(60, 60, 25), "#f6fffd"),
      ...[0, 120, 240].map((turn2) => detail(windArm(turn2, 0.62), "#ff5a44")),
      detail(circle(60, 60, 8), "#f6fffd")
    ]
  };
  var CURUPIRA_SHOT = {
    name: "golpe-curupira",
    color: "#ff9a2e",
    parts: [
      patch("M34 4 Q112 18 112 60 Q112 102 34 116 Q72 92 72 60 Q72 28 34 4 Z", "#ff8a1c"),
      detail("M66 20 Q102 34 102 60 Q102 86 66 100 Q86 82 86 60 Q86 38 66 20 Z", "#ffe08a")
    ]
  };
  var IARA_SHOT = {
    name: "golpe-iara",
    color: "#4fe0d2",
    parts: [
      patch("M2 60 Q44 26 76 22 Q114 24 115 60 Q114 96 76 98 Q44 94 2 60 Z", "#28c4d6"),
      detail("M62 36 Q88 28 100 46 Q84 40 66 48 Z", "#e8fffb"),
      detail(circle(92, 74, 6), "#a6f4ee")
    ]
  };
  var CAITITU_SHAPE = {
    name: "golpe-caipora",
    color: "#c6f25a",
    parts: [
      limb("M30 84 L14 106 M44 88 L40 110 M76 88 L90 108 M88 82 L108 98", "#3f2d22", 11),
      patch(
        "M8 58 Q12 32 46 30 L76 30 Q94 30 100 44 L120 60 L116 76 L96 80 Q86 94 60 94 Q14 94 8 58 Z",
        "#8a6248"
      ),
      detail("M74 32 Q90 40 84 62 Q82 80 74 92 L60 93 Q72 70 62 32 Z", "#f2e6bd"),
      patch("M20 42 L22 14 L36 28 L46 8 L56 26 L70 10 L76 32 Q44 26 20 42 Z", "#a9e03e"),
      detail(circle(98, 54, 6), CREAM),
      detail(circle(100, 54, 3.4), INK)
    ]
  };
  var BOITATA_SHOT = {
    name: "golpe-boitata",
    color: "#ffb52e",
    parts: [
      patch(
        "M0 44 L34 44 L16 22 L62 24 Q116 20 116 60 Q116 100 62 96 L16 98 L34 76 L0 78 L20 60 Z",
        "#f2541b"
      ),
      detail("M34 52 L54 40 Q102 34 102 60 Q102 86 54 80 L34 70 L46 60 Z", "#ffc02e"),
      detail(circle(80, 60, 15), "#fff8d0")
    ]
  };
  var SHOT_SHAPES = {
    saci: SACI_SHOT,
    curupira: CURUPIRA_SHOT,
    iara: IARA_SHOT,
    caipora: CAITITU_SHAPE,
    boitata: BOITATA_SHOT
  };
  function getShotShape(encantadoId) {
    return SHOT_SHAPES[encantadoId] ?? null;
  }

  // ../j1b-montada/src/components/expedition/attackDrawing.ts
  var SHOT_PX = 32;
  var EXTRA_SHOT_PX = 20;
  var SHOT_OUTLINE = 8;
  var SPECIAL_GROWTH = 1.5;
  var TURN_STEP = 22.5;
  var SPIN_STEP = 15;
  var SPIN_PER_SECOND = 900;
  var TAIL = [
    { gap: 0.32, alpha: 0.4, size: 0.8 },
    { gap: 0.62, alpha: 0.2, size: 0.6 }
  ];
  var SPLASH_COLOR = "#c8fff8";
  var SPLASH_DROPS = 8;
  var JUMP_DOTS = 6;
  var JUMP_HEIGHT_PX = 22;
  var EMBER_WIDTH_PX = 46;
  var EMBER_HEIGHT_PX = 26;
  function createShotMemory() {
    return /* @__PURE__ */ new Map();
  }
  function readShots(memory, frame) {
    const alive = new Set(frame.projectiles.map(({ uid }) => uid));
    for (const uid of memory.keys()) {
      if (!alive.has(uid)) {
        memory.delete(uid);
      }
    }
    for (const { uid, x, y } of frame.projectiles) {
      const known = memory.get(uid);
      const from = known ?? { x: frame.playerX, y: frame.playerY, angle: 0, traveled: 0 };
      const [stepX, stepY] = [x - from.x, y - from.y];
      const length = Math.hypot(stepX, stepY);
      const angle = length > 1e-6 ? Math.atan2(stepY, stepX) * 180 / Math.PI : from.angle;
      memory.set(uid, { x, y, angle, traveled: from.traveled + length });
    }
  }
  function drawProjectiles(context, frame, memory, camera) {
    readShots(memory, frame);
    for (const projectile of frame.projectiles) {
      const place = { x: toScreen(projectile.x, camera.left), y: toScreen(projectile.y, camera.top) };
      const shape = projectile.isSpecial ? null : getShotShape(projectile.ownerId);
      const slot = getProjectileSprite(projectile.ownerId, projectile.isSpecial);
      const hasImage = getSpriteImage(slot.file) !== null;
      const state = memory.get(projectile.uid);
      if (shape !== null && state !== void 0 && !hasImage && canDrawShapes()) {
        drawShot(context, projectile, shape, state, place, frame.secondsLeft);
      } else {
        drawPlainShot(context, projectile, place, frame.projectileRadius * TILE_PX);
      }
    }
  }
  function drawPlainShot(context, { ownerId, isSpecial, isExtra }, { x, y }, radius) {
    const slot = getProjectileSprite(ownerId, isSpecial);
    const shown = radius * (isSpecial ? SPECIAL_GROWTH : isExtra ? EXTRA_SHOT_PX / SHOT_PX : 1);
    if (getSpriteImage(slot.file) !== null) {
      drawSlot(context, slot, x - radius, y - radius, 2 * radius);
      return;
    }
    const rings = [[shown + 2, INK_COLOR], [shown, slot.color], [shown * 0.4, PAPER_COLOR]];
    for (const [ringRadius, color] of rings) {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, ringRadius, 0, 2 * Math.PI);
      context.fill();
    }
  }
  function drawShot(context, { isExtra, ownerId }, shape, state, { x, y }, secondsLeft) {
    const size = isExtra ? EXTRA_SHOT_PX : SHOT_PX;
    const turn2 = getTurn(ownerId, state, secondsLeft);
    const direction = state.angle * Math.PI / 180;
    for (const { gap, alpha, size: part } of TAIL) {
      if (state.traveled > gap) {
        context.globalAlpha = alpha;
        drawIcon(context, {
          shape,
          ...turn2,
          x: x - Math.cos(direction) * gap * TILE_PX,
          y: y - Math.sin(direction) * gap * TILE_PX,
          size: Math.round(size * part),
          outline: 0
        });
      }
    }
    context.globalAlpha = 1;
    drawIcon(context, { shape, ...turn2, x, y, size, outline: SHOT_OUTLINE });
  }
  function getTurn(ownerId, state, secondsLeft) {
    if (ownerId === "saci") {
      return { angle: roundTo(-secondsLeft * SPIN_PER_SECOND % 120, SPIN_STEP) };
    }
    if (ownerId === "caipora") {
      return { facing: Math.abs(state.angle) > 90 ? -1 : 1 };
    }
    return { angle: roundTo(state.angle, TURN_STEP) };
  }
  function roundTo(value, step) {
    return Math.round(value / step) * step + 0;
  }
  function drawSplash(context, { x, y }, radius, progress) {
    const reach = radius * (1 - (1 - progress) ** 2);
    const shape = getShotShape("iara");
    context.globalAlpha = 0.9 * (1 - progress);
    context.strokeStyle = SPLASH_COLOR;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(x, y, Math.max(1, reach), 0, 2 * Math.PI);
    context.stroke();
    for (let index = 0; shape !== null && index < SPLASH_DROPS; index += 1) {
      const angle = index / SPLASH_DROPS * 360;
      const direction = angle * Math.PI / 180;
      drawIcon(context, {
        shape,
        x: x + Math.cos(direction) * reach,
        y: y + Math.sin(direction) * reach,
        size: 14,
        angle,
        outline: SHOT_OUTLINE
      });
    }
    context.globalAlpha = 1;
  }
  function drawJump(context, from, to, progress) {
    const getPlace = (part) => ({
      x: from.x + (to.x - from.x) * part,
      y: from.y + (to.y - from.y) * part - Math.sin(part * Math.PI) * JUMP_HEIGHT_PX
    });
    context.fillStyle = CAITITU_SHAPE.color;
    for (let index = 0; index < JUMP_DOTS; index += 1) {
      const part = index / JUMP_DOTS;
      if (part < progress) {
        const { x, y } = getPlace(part);
        context.globalAlpha = Math.max(0, 1 - (progress - part) * 1.4);
        context.beginPath();
        context.arc(x, y, 3.5, 0, 2 * Math.PI);
        context.fill();
      }
    }
    context.globalAlpha = 1;
    drawIcon(context, {
      shape: CAITITU_SHAPE,
      ...getPlace(progress),
      size: EXTRA_SHOT_PX + 5,
      facing: to.x < from.x ? -1 : 1,
      outline: SHOT_OUTLINE
    });
  }
  function drawEmber(context, { x, y }, progress) {
    const layer = getPaintedLayer("brasa", EMBER_WIDTH_PX, EMBER_HEIGHT_PX, paintEmber);
    context.globalAlpha = 1 - progress ** 2;
    if (layer === null) {
      context.fillStyle = "#ff7a1a";
      context.beginPath();
      context.arc(x, y, EMBER_HEIGHT_PX / 2, 0, 2 * Math.PI);
      context.fill();
    } else {
      const left = Math.round(x - EMBER_WIDTH_PX / 2);
      context.drawImage(layer, left, Math.round(y - EMBER_HEIGHT_PX / 2));
    }
    context.globalAlpha = 1;
  }
  function paintEmber(target) {
    const [middleX, middleY] = [EMBER_WIDTH_PX / 2, EMBER_HEIGHT_PX / 2];
    target.fillStyle = "rgba(60, 24, 10, 0.6)";
    target.beginPath();
    target.ellipse(middleX, middleY, middleX - 1, middleY - 1, 0, 0, 2 * Math.PI);
    target.fill();
    for (let index = 0; index < 9; index += 1) {
      const angle = index / 9 * 2 * Math.PI;
      const reach = 0.25 + 0.5 * getGrain(index, 51);
      const x = middleX * (1 + Math.cos(angle) * reach);
      const y = middleY * (1 + Math.sin(angle) * reach);
      const size = 2.5 + 2 * getGrain(index, 52);
      for (const [color, radius] of [["#ff5a1f", size + 1.5], ["#ffd84d", size * 0.55]]) {
        target.fillStyle = color;
        target.beginPath();
        target.arc(x, y, radius, 0, 2 * Math.PI);
        target.fill();
      }
    }
  }

  // ../j1b-montada/src/components/expedition/edgeArrows.ts
  var EDGE_ARROW_MARGIN = 28;
  var BADGE_RADIUS = 19;
  var BADGE_ICON_PX = 26;
  var BADGE_TIP_PX = 15;
  function isInView(target) {
    return target.x >= 0 && target.x <= VIEW_WIDTH_PX && target.y >= HUD_HEIGHT && target.y <= VIEW_HEIGHT_PX;
  }
  function getEdgeArrow(origin, target) {
    if (isInView(target)) {
      return null;
    }
    const box = {
      left: EDGE_ARROW_MARGIN,
      right: VIEW_WIDTH_PX - EDGE_ARROW_MARGIN,
      top: HUD_HEIGHT + EDGE_ARROW_MARGIN,
      bottom: VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT - EDGE_ARROW_MARGIN
    };
    const start = {
      x: Math.max(box.left, Math.min(box.right, origin.x)),
      y: Math.max(box.top, Math.min(box.bottom, origin.y))
    };
    const dx = target.x - start.x;
    const dy = target.y - start.y;
    const steps = [
      dx > 0 ? (box.right - start.x) / dx : dx < 0 ? (box.left - start.x) / dx : Infinity,
      dy > 0 ? (box.bottom - start.y) / dy : dy < 0 ? (box.top - start.y) / dy : Infinity
    ];
    const step = Math.max(0, Math.min(1, ...steps));
    return { x: start.x + dx * step, y: start.y + dy * step, angle: Math.atan2(dy, dx) };
  }
  function drawArrowHead(context, x, y, angle, size) {
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x - size * Math.cos(angle - 0.45), y - size * Math.sin(angle - 0.45));
    context.lineTo(x - size * Math.cos(angle + 0.45), y - size * Math.sin(angle + 0.45));
    context.closePath();
    context.fill();
  }
  function drawPrizeArrow(context, player, prize, shape, color) {
    const arrow = getEdgeArrow(player, prize);
    if (arrow === null) {
      return;
    }
    const { x, y, angle } = arrow;
    const reach = BADGE_RADIUS + BADGE_TIP_PX;
    for (const [fill, extra] of [[INK_COLOR, 3], [color, 0]]) {
      context.fillStyle = fill;
      const tip = reach + extra * 1.6;
      drawArrowHead(context, x + Math.cos(angle) * tip, y + Math.sin(angle) * tip, angle, 28 + extra);
      context.beginPath();
      context.arc(x, y, BADGE_RADIUS + extra, 0, 2 * Math.PI);
      context.fill();
    }
    context.fillStyle = INK_COLOR;
    context.beginPath();
    context.arc(x, y, BADGE_RADIUS - 3, 0, 2 * Math.PI);
    context.fill();
    drawIcon(context, { shape, x, y, size: BADGE_ICON_PX });
  }

  // ../j1b-montada/src/components/expedition/botijaDrawing.ts
  var TREASURE_COLOR = "#ffd84d";
  var TREASURE_RGB = "255, 216, 77";
  var POT_PX = 46;
  var HOP_PX = 9;
  var HOPS_PER_SECOND = 3.2;
  var LIGHT_RADIUS_PX = 84;
  var RAYS = 10;
  var RAY_TURN_PER_SECOND = 0.7;
  var TRAIL_SECONDS = 1.3;
  var TRAIL_STEP_TILES = 0.28;
  var FADE_SECONDS = 0.7;
  function createBotijaMemory() {
    return { trail: [], last: null };
  }
  function advanceMemory(memory, botija, secondsLeft) {
    if (memory.last !== null && secondsLeft > memory.last.at) {
      Object.assign(memory, createBotijaMemory());
    }
    memory.trail = memory.trail.filter(({ at }) => at - secondsLeft < TRAIL_SECONDS);
    if (botija === null) {
      return;
    }
    const point = { x: botija.x, y: botija.y, at: secondsLeft };
    const tail = memory.trail.at(-1);
    if (tail === void 0 || Math.hypot(tail.x - point.x, tail.y - point.y) >= TRAIL_STEP_TILES) {
      memory.trail.push(point);
    }
    memory.last = point;
  }
  function drawBotijaLight(context, botija, memory, camera, secondsLeft) {
    advanceMemory(memory, botija, secondsLeft);
    const strength = getStrength(botija, memory, secondsLeft);
    if (memory.last !== null && strength > 0) {
      const x = toScreen(memory.last.x, camera.left);
      drawLight(context, x, toScreen(memory.last.y, camera.top), strength, secondsLeft);
    }
  }
  function drawBotija(context, botija, memory, camera, secondsLeft) {
    drawTrail(context, memory.trail, camera, secondsLeft);
    const strength = getStrength(botija, memory, secondsLeft);
    if (memory.last !== null && strength > 0) {
      const hop = Math.abs(Math.sin(secondsLeft * HOPS_PER_SECOND * Math.PI)) * HOP_PX;
      context.globalAlpha = strength;
      drawIcon(context, {
        shape: POT_SHAPE,
        x: toScreen(memory.last.x, camera.left),
        y: toScreen(memory.last.y, camera.top) - 6 - hop,
        size: POT_PX
      });
      context.globalAlpha = 1;
    }
  }
  function getStrength(botija, { last }, secondsLeft) {
    return botija !== null || last === null ? 1 : 1 - (last.at - secondsLeft) / FADE_SECONDS;
  }
  function drawBotijaArrow(context, botija, camera, player) {
    if (botija !== null) {
      const target = { x: toScreen(botija.x, camera.left), y: toScreen(botija.y, camera.top) };
      drawPrizeArrow(context, player, target, POT_SHAPE, TREASURE_COLOR);
    }
  }
  function drawLight(context, x, y, strength, secondsLeft) {
    const pulse = 0.86 + 0.14 * Math.sin(secondsLeft * 7);
    const size = 2 * LIGHT_RADIUS_PX;
    const light = getPaintedLayer("luz-botija", size, size, paintLight);
    context.globalAlpha = strength * pulse;
    if (light === null) {
      context.fillStyle = `rgba(${TREASURE_RGB}, 0.5)`;
      context.beginPath();
      context.arc(x, y, LIGHT_RADIUS_PX * 0.6 * strength, 0, 2 * Math.PI);
      context.fill();
    } else {
      context.save();
      context.translate(x, y);
      context.rotate(secondsLeft * RAY_TURN_PER_SECOND);
      const shown = LIGHT_RADIUS_PX * (0.4 + 0.6 * strength);
      context.drawImage(light, -shown, -shown, 2 * shown, 2 * shown);
      context.restore();
    }
    context.globalAlpha = 1;
  }
  function paintLight(target) {
    const middle = LIGHT_RADIUS_PX;
    const light = target.createRadialGradient(middle, middle, 0, middle, middle, middle);
    light.addColorStop(0, "rgba(255, 250, 215, 0.95)");
    light.addColorStop(0.35, `rgba(${TREASURE_RGB}, 0.62)`);
    light.addColorStop(1, `rgba(${TREASURE_RGB}, 0)`);
    target.fillStyle = light;
    target.fillRect(0, 0, 2 * middle, 2 * middle);
    target.beginPath();
    for (let index = 0; index < RAYS; index += 1) {
      const angle = index / RAYS * 2 * Math.PI;
      const length = middle * (index % 2 === 0 ? 1 : 0.8);
      target.moveTo(middle, middle);
      for (const side of [angle - 0.09, angle + 0.09]) {
        target.lineTo(middle + Math.cos(side) * length, middle + Math.sin(side) * length);
      }
    }
    target.fill();
  }
  function drawTrail(context, trail, camera, secondsLeft) {
    for (const { x, y, at } of trail) {
      const age = (at - secondsLeft) / TRAIL_SECONDS;
      const seed = Math.round(at * 100);
      context.globalAlpha = Math.max(0, 1 - age);
      drawIcon(context, {
        shape: SPARK_SHAPE,
        x: toScreen(x, camera.left) + (getGrain(seed, 41) - 0.5) * 0.6 * TILE_PX,
        y: toScreen(y, camera.top) + (getGrain(seed, 42) - 0.5) * 0.6 * TILE_PX,
        size: 8 + 4 * Math.round(4 * (1 - age))
      });
    }
    context.globalAlpha = 1;
  }

  // ../j1b-montada/src/components/expedition/stumpDrawing.ts
  var PRIZE_COLOR = "#8dffb0";
  var PRIZE_RGB = "141, 255, 176";
  var STUMP_PX = 62;
  var PRIZE_PX = 36;
  var PRIZE_FULL_GROWTH = 0.4;
  var PRIZE_RISE_PX = 32;
  var PRIZE_LIFT_PX = 34;
  var PRIZE_LIFT_PROGRESS = 0.2;
  var PRIZE_TOP_PX = HUD_HEIGHT + 26;
  var FLOAT_PX = 3;
  var RING_WIDTH_PX = 7;
  var RING_START = -Math.PI / 2;
  var FOG_NEAR_TILES = 4.5;
  var FADE_SECONDS2 = 0.6;
  var SPARK_COUNT = 7;
  function createStumpMemory() {
    return { lit: [], fading: [], secondsLeft: 0 };
  }
  function readFading(memory, stumps, secondsLeft) {
    if (secondsLeft > memory.secondsLeft) {
      Object.assign(memory, createStumpMemory());
    }
    const isLit = ({ x, y }) => stumps.some((stump) => stump.x === x && stump.y === y);
    const gone = memory.lit.filter((stump) => !isLit(stump)).map((stump) => ({ stump, goneAt: secondsLeft }));
    memory.fading = [...memory.fading, ...gone].filter(
      ({ goneAt }) => goneAt - secondsLeft < FADE_SECONDS2
    );
    memory.lit = [...stumps];
    memory.secondsLeft = secondsLeft;
    return memory.fading.map(({ stump, goneAt }) => ({
      stump,
      alpha: 1 - (goneAt - secondsLeft) / FADE_SECONDS2
    }));
  }
  function getPrizeShape(prize) {
    return prize === "cura" ? HEART_SHAPE : BLESSING_SHAPE;
  }
  function drawStumps(context, stumps, memory, camera, secondsLeft) {
    for (const { stump, alpha } of readFading(memory, stumps, secondsLeft)) {
      context.globalAlpha = alpha;
      drawStump(context, stump, camera);
    }
    for (const stump of stumps) {
      const wave = 0.5 + 0.5 * Math.sin(secondsLeft * 3.4 + stump.x);
      context.globalAlpha = stump.isFilling ? 1 : 0.62 + 0.3 * wave;
      drawFloor(context, stump, camera);
      context.globalAlpha = 1;
      drawStump(context, stump, camera);
    }
    context.globalAlpha = 1;
  }
  function drawStump(context, stump, camera) {
    drawIcon(context, { shape: STUMP_SHAPE, ...toPlace(stump, camera), size: STUMP_PX });
  }
  function toPlace(point, camera) {
    return { x: toScreen(point.x, camera.left), y: toScreen(point.y, camera.top) };
  }
  function drawFloor(context, stump, camera) {
    const radius = Math.round(stump.reach * TILE_PX);
    const { x, y } = toPlace(stump, camera);
    const layer = getPaintedLayer(`roda-toco|${radius}`, 2 * radius, 2 * radius, (target) => {
      const light = target.createRadialGradient(radius, radius, 0, radius, radius, radius);
      light.addColorStop(0, `rgba(${PRIZE_RGB}, 0.75)`);
      light.addColorStop(0.55, `rgba(${PRIZE_RGB}, 0.3)`);
      light.addColorStop(1, `rgba(${PRIZE_RGB}, 0.5)`);
      target.fillStyle = light;
      target.beginPath();
      target.arc(radius, radius, radius, 0, 2 * Math.PI);
      target.fill();
    });
    if (layer !== null) {
      context.drawImage(layer, Math.round(x) - radius, Math.round(y) - radius);
      return;
    }
    context.fillStyle = `rgba(${PRIZE_RGB}, 0.4)`;
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fill();
  }
  function drawStumpPrizes(context, stumps, camera, view, secondsLeft) {
    for (const stump of stumps) {
      const place = toPlace(stump, camera);
      const distance = Math.hypot(stump.x - view.playerX, stump.y - view.playerY);
      const covered = view.fog * Math.max(0, Math.min(1, (distance - FOG_NEAR_TILES) / 3));
      if (covered > 0) {
        context.globalAlpha = 0.6 * covered;
        drawFloor(context, stump, camera);
        context.globalAlpha = 1;
      }
      drawRing(context, stump, place);
      if (stump.isFilling) {
        drawRisingSparks(context, stump, place, secondsLeft);
      }
      if (!isInView(place)) {
        continue;
      }
      const float = FLOAT_PX * Math.sin(secondsLeft * 4 + stump.x);
      const lift = PRIZE_LIFT_PX * Math.min(1, stump.progress / PRIZE_LIFT_PROGRESS);
      drawIcon(context, {
        shape: getPrizeShape(stump.prize),
        x: place.x,
        y: Math.max(PRIZE_TOP_PX, place.y - PRIZE_RISE_PX - lift + float),
        size: Math.round(PRIZE_PX * (1 + PRIZE_FULL_GROWTH * stump.progress))
      });
    }
  }
  function drawRing(context, stump, { x, y }) {
    const radius = stump.reach * TILE_PX;
    const traceArc = (part) => {
      context.beginPath();
      context.arc(x, y, radius, RING_START, RING_START + part * 2 * Math.PI);
    };
    traceArc(1);
    context.globalAlpha = 0.55;
    context.strokeStyle = INK_COLOR;
    context.lineWidth = RING_WIDTH_PX + 3;
    context.stroke();
    context.globalAlpha = 1;
    context.strokeStyle = PRIZE_COLOR;
    context.lineWidth = 1.5;
    context.stroke();
    if (stump.progress > 0) {
      traceArc(stump.progress);
      context.strokeStyle = PRIZE_COLOR;
      context.lineWidth = RING_WIDTH_PX;
      context.stroke();
    }
  }
  function drawRisingSparks(context, stump, { x, y }, secondsLeft) {
    for (let index = 0; index < SPARK_COUNT; index += 1) {
      const age = getRemainder(-secondsLeft * 0.9 + getGrain(index, 31), 1);
      const angle = getGrain(index, 32) * 2 * Math.PI;
      const distance = stump.reach * TILE_PX * (0.45 + 0.5 * getGrain(index, 33));
      context.globalAlpha = Math.min(1, 2 - 2 * age);
      drawIcon(context, {
        shape: SPARK_SHAPE,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance * 0.7 - age * 46,
        size: index % 2 === 0 ? 16 : 11
      });
    }
    context.globalAlpha = 1;
  }
  function drawStumpArrows(context, stumps, camera, player) {
    for (const stump of stumps) {
      const { x, y } = toPlace(stump, camera);
      drawPrizeArrow(context, player, { x, y }, getPrizeShape(stump.prize), PRIZE_COLOR);
    }
  }

  // ../j1b-montada/src/components/expedition/mapEffects.ts
  var EFFECT_SECONDS = {
    text: 0.8,
    ring: 0.8,
    splash: 0.4,
    jump: 0.32,
    ember: 1.2,
    burst: 1.1
  };
  var FLOATING_TEXT_RISE = 1;
  var SPECIAL_RING_MIN_RADIUS = 1;
  var BURST_SPARKS = 14;
  var BURST_REACH_PX = 92;
  var CRIT_COLOR = "#e8b93a";
  var HURT_COLOR = "#ff5a3c";
  var TRAIL_COLOR = "#ffb35c";
  var BOND_COLOR = "#ff8fbf";
  var HEAL_COLOR = "#7be08a";
  var RING_COLOR = "rgba(143, 211, 255, 0.9)";
  function toEffects(event) {
    const at = (look, rise = 0) => ({
      x: event.x,
      y: event.y - rise,
      ageSeconds: 0,
      look
    });
    const write = (text, color, rise, isBig = true) => at({ kind: "text", text, color, isBig }, rise);
    const ring = (color, radius) => at({ kind: "ring", color, radius });
    switch (event.type) {
      case "hit": {
        if (isExtraHit(event)) {
          return [];
        }
        const damage = formatNumber(event.damage);
        return event.isCrit ? [write(`${damage}!`, CRIT_COLOR, 0.4)] : [write(damage, PAPER_COLOR, 0.4, false)];
      }
      case "hurt":
        return [write(`-${formatNumber(event.damage)}`, HURT_COLOR, 0.6)];
      case "heal":
        return [write(`+${formatNumber(event.amount)}`, HEAL_COLOR, 0.6)];
      case "trail":
        return [write("+1 Rastro", TRAIL_COLOR, 0.4)];
      case "bond":
        return [write(`+1 la\xE7o: ${getEncantadoName(event.encantadoId)}`, BOND_COLOR, 0.4)];
      case "fall":
        return [write("Caiu!", HURT_COLOR, 0.6)];
      case "special":
        return [ring(RING_COLOR, Math.max(event.radius, SPECIAL_RING_MIN_RADIUS))];
      case "swap":
        return [ring(RING_COLOR, SPECIAL_RING_MIN_RADIUS)];
      // o nome aparece no painel ao lado
      case "splash":
        return [at({ kind: "splash", radius: event.radius })];
      case "bounce":
        return [at({ kind: "jump", toX: event.toX, toY: event.toY })];
      case "ignite":
        return [at({ kind: "ember" }, -0.35)];
      // no pé da visagem
      case "stumpLit":
        return [ring(PRIZE_COLOR, 2)];
      case "stumpPaid":
        return [at({ kind: "burst", shape: getPrizeShape(event.prize), color: PRIZE_COLOR })];
      case "botijaCaught":
        return [at({ kind: "burst", shape: POT_SHAPE, color: TREASURE_COLOR })];
      case "boss":
        return [
          write(`${getEnemyName(event.enemyId)} chegou!`, HURT_COLOR, 0.8),
          ring(HURT_COLOR, 1.5)
        ];
      case "bossDefeated":
        return [
          write(`${getEnemyName(event.enemyId)} vencido!`, TRAIL_COLOR, 0.8),
          ring(TRAIL_COLOR, 1.5)
        ];
      // Calados de propósito (ver o comentário acima). Sem "default", evento novo dá erro de tipo.
      case "defeat":
      case "warn":
      // quem investe já tem "!" e linha; onde a Neblina some não há perigo, só na marca
      case "rooster":
      case "forestTurn":
      case "muleWarn":
      case "mulePass":
      case "stumpFaded":
      case "botijaLost":
        return [];
    }
  }
  function isExtraHit(event) {
    return event.isExtra === true;
  }
  function getProgress({ ageSeconds, look }) {
    return Math.min(1, ageSeconds / EFFECT_SECONDS[look.kind]);
  }
  function drawGroundEffects(context, effects, camera) {
    for (const effect of effects) {
      if (effect.look.kind === "ember") {
        drawEmber(context, toPlace2(effect, camera), getProgress(effect));
      }
    }
  }
  function drawEffects(context, effects, camera) {
    for (const effect of effects) {
      if (effect.look.kind !== "text") {
        drawEffect(context, effect, camera);
      }
    }
    for (const effect of effects) {
      if (effect.look.kind === "text") {
        drawEffect(context, effect, camera);
      }
    }
  }
  function drawEffect(context, effect, camera) {
    const { look } = effect;
    const place = toPlace2(effect, camera);
    const progress = getProgress(effect);
    switch (look.kind) {
      case "text": {
        const y = place.y - progress * FLOATING_TEXT_RISE * TILE_PX;
        const font = look.isBig ? "bold 20px sans-serif" : "bold 14px sans-serif";
        context.globalAlpha = 1 - progress;
        drawCenteredText(context, look.text, place.x, y, font, look.color);
        context.globalAlpha = 1;
        break;
      }
      case "ring":
        drawOpeningRing(context, place, look.radius * TILE_PX, look.color, progress);
        break;
      case "splash":
        drawSplash(context, place, look.radius * TILE_PX, progress);
        break;
      case "jump":
        drawJump(context, place, toPlace2({ x: look.toX, y: look.toY }, camera), progress);
        break;
      case "burst":
        drawBurst(context, place, look, progress);
        break;
      case "ember":
        break;
    }
  }
  function toPlace2({ x, y }, camera) {
    return { x: toScreen(x, camera.left), y: toScreen(y, camera.top) };
  }
  function drawOpeningRing(context, { x, y }, radius, color, progress, width = 3) {
    context.globalAlpha = 1 - progress;
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.arc(x, y, Math.max(1, radius * progress), 0, 2 * Math.PI);
    context.stroke();
    context.globalAlpha = 1;
  }
  function drawBurst(context, { x, y }, { shape, color }, progress) {
    const open = 1 - (1 - progress) ** 3;
    context.globalAlpha = Math.max(0, 0.65 * (1 - 2.2 * progress));
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, BURST_REACH_PX * (0.4 + 0.6 * open), 0, 2 * Math.PI);
    context.fill();
    drawOpeningRing(context, { x, y }, BURST_REACH_PX * 1.25, color, open, 6);
    context.globalAlpha = 1 - progress;
    for (let index = 0; index < BURST_SPARKS; index += 1) {
      const angle = index / BURST_SPARKS * 2 * Math.PI;
      const reach = BURST_REACH_PX * open * (index % 2 === 0 ? 1.1 : 0.7);
      drawIcon(context, {
        shape: SPARK_SHAPE,
        x: x + Math.cos(angle) * reach,
        y: y + Math.sin(angle) * reach,
        size: index % 2 === 0 ? 24 : 16
      });
    }
    context.globalAlpha = Math.min(1, 3 * (1 - progress));
    const top = HUD_HEIGHT + 34;
    drawIcon(context, { shape, x, y: Math.max(top, y - 34 - 44 * open), size: 56 });
    context.globalAlpha = 1;
  }

  // ../j1b-montada/src/components/expedition/dangerLanes.ts
  var LANE_COLOR = "rgba(214, 18, 26, 0.6)";
  var LANE_FILL_COLOR = "rgba(255, 138, 26, 0.62)";
  var DANGER_EDGE_COLOR = "#ffd84d";
  var LANE_ARROW_COLOR = "rgba(255, 240, 184, 0.9)";
  var LANE_ARROW_GAP_PX = 120;
  var LANE_ARROW_SPEED_PX = 260;
  var LANE_ARROW_REACH_PX = 72;
  var OUTSIDE_PX = 24;
  var CHARGER_REACH = 0.6;
  var STRAIGHT_TOLERANCE = 1e-6;
  function getMuleLane(mule, camera) {
    const { isHorizontal, direction, warnProgress, isCrossing } = mule;
    const left = toScreen(mule.laneX, camera.left);
    const top = toScreen(mule.laneY, camera.top);
    const right = toScreen(mule.laneX + mule.laneWidth, camera.left);
    const bottom = toScreen(mule.laneY + mule.laneHeight, camera.top);
    const [from, to] = isHorizontal ? [Math.max(-OUTSIDE_PX, left), Math.min(VIEW_WIDTH_PX + OUTSIDE_PX, right)] : [Math.max(-OUTSIDE_PX, top), Math.min(VIEW_HEIGHT_PX + OUTSIDE_PX, bottom)];
    return {
      isHorizontal,
      direction,
      strips: [
        {
          start: direction === 1 ? from : to,
          end: direction === 1 ? to : from,
          low: isHorizontal ? top : left,
          high: isHorizontal ? bottom : right
        }
      ],
      progress: warnProgress,
      isRunning: isCrossing
    };
  }
  function listStampede(frame) {
    if (frame.forest.phase !== "turn" || frame.forest.turnId !== "estouro") {
      return [];
    }
    const rows = /* @__PURE__ */ new Map();
    for (const charge of frame.threats.charges) {
      const heading = getStraightHeading(charge);
      if (heading !== null && !charge.isBoss) {
        rows.set(heading, [...rows.get(heading) ?? [], charge]);
      }
    }
    return [...rows.values()].reduce((best, row) => row.length > best.length ? row : best, []);
  }
  function getStraightHeading(charge) {
    const dx = charge.toX - charge.fromX;
    const dy = charge.toY - charge.fromY;
    if (Math.abs(dy) < STRAIGHT_TOLERANCE && dx !== 0) {
      return dx > 0 ? "direita" : "esquerda";
    }
    if (Math.abs(dx) < STRAIGHT_TOLERANCE && dy !== 0) {
      return dy > 0 ? "baixo" : "cima";
    }
    return null;
  }
  function getStampedeLane(row, camera) {
    const heading = row.map(getStraightHeading)[0];
    const isHorizontal = heading === "direita" || heading === "esquerda";
    const strips = row.map((charge) => ({
      start: getAlong(charge.fromX, charge.fromY, isHorizontal, camera),
      end: getAlong(charge.toX, charge.toY, isHorizontal, camera),
      middle: getAlong(charge.fromX, charge.fromY, !isHorizontal, camera)
    })).sort((one, other) => one.middle - other.middle);
    return {
      isHorizontal,
      direction: heading === "direita" || heading === "baixo" ? 1 : -1,
      strips: strips.map(({ start, end, middle }, index) => ({
        start,
        end,
        low: getSide(middle, strips[index - 1]?.middle, -1),
        high: getSide(middle, strips[index + 1]?.middle, 1)
      })),
      progress: Math.max(...row.map((charge) => charge.progress)),
      isRunning: row.some((charge) => charge.isDashing)
    };
  }
  function getAlong(x, y, isHorizontal, camera) {
    return isHorizontal ? toScreen(x, camera.left) : toScreen(y, camera.top);
  }
  function getSide(middle, neighbor, side) {
    const reach = CHARGER_REACH * TILE_PX;
    const gap = neighbor === void 0 ? Infinity : Math.abs(neighbor - middle);
    return middle + side * (gap <= 2 * reach ? gap / 2 : reach);
  }
  function drawDangerLane(context, lane, secondsLeft) {
    if (lane.strips.length === 0) {
      return;
    }
    traceLane(context, lane, lane.strips);
    context.fillStyle = LANE_COLOR;
    context.fill();
    if (!lane.isRunning) {
      traceLane(context, lane, getFilledStrips(lane));
      context.fillStyle = LANE_FILL_COLOR;
      context.fill();
      drawArrows(context, lane, secondsLeft);
    }
    traceLane(context, lane, lane.strips);
    strokeOutlined(context, DANGER_EDGE_COLOR, 3);
  }
  function traceLane(context, lane, strips) {
    context.beginPath();
    for (const group of groupTouching(strips)) {
      const front = group.flatMap(({ end, low, high }) => [[end, low], [end, high]]);
      const back = group.flatMap(({ start, low, high }) => [[start, low], [start, high]]);
      [...front, ...back.reverse()].forEach(([along, across], index) => {
        const [x, y] = lane.isHorizontal ? [along, across] : [across, along];
        return index === 0 ? context.moveTo(x, y) : context.lineTo(x, y);
      });
      context.closePath();
    }
  }
  function groupTouching(strips) {
    const groups = [];
    for (const strip of strips) {
      const group = groups.at(-1);
      const last = group?.at(-1);
      if (group !== void 0 && last !== void 0 && strip.low - last.high < 1) {
        group.push(strip);
      } else {
        groups.push([strip]);
      }
    }
    return groups;
  }
  function getFilledStrips({ strips, direction, progress }) {
    const longest = Math.max(...strips.map(({ start, end }) => Math.abs(end - start)));
    return strips.map((strip) => {
      const length = Math.min(Math.abs(strip.end - strip.start), longest * progress);
      return { ...strip, end: strip.start + direction * length };
    });
  }
  function drawArrows(context, lane, secondsLeft) {
    context.save();
    traceLane(context, lane, lane.strips);
    context.clip();
    context.beginPath();
    for (const group of groupTouching(lane.strips)) {
      traceArrows(context, { ...lane, strips: group }, secondsLeft);
    }
    context.strokeStyle = LANE_ARROW_COLOR;
    context.lineWidth = 9;
    context.lineJoin = "miter";
    context.stroke();
    context.restore();
  }
  function traceArrows(context, { strips, direction, isHorizontal }, secondsLeft) {
    const [low, high] = [
      Math.min(...strips.map((strip) => strip.low)),
      Math.max(...strips.map((strip) => strip.high))
    ];
    const middle = (low + high) / 2;
    const reach = Math.min(LANE_ARROW_REACH_PX, (high - low) * 0.28);
    const ends = strips.flatMap(({ start, end }) => [start, end]);
    const first = direction === 1 ? Math.min(...ends) : Math.max(...ends);
    const length = Math.max(...ends) - Math.min(...ends);
    const depth = reach * 0.76;
    for (let along = getRemainder(-secondsLeft * LANE_ARROW_SPEED_PX, LANE_ARROW_GAP_PX); along < length + depth; along += LANE_ARROW_GAP_PX) {
      const tip = first + direction * along;
      const tail = tip - direction * depth;
      const points = [[tail, middle - reach], [tip, middle], [tail, middle + reach]];
      points.forEach(([one, other], index) => {
        const [x, y] = isHorizontal ? [one, other] : [other, one];
        return index === 0 ? context.moveTo(x, y) : context.lineTo(x, y);
      });
    }
  }

  // ../j1b-montada/src/components/expedition/enemyNames.ts
  var HIDE_GAP = { side: 0, height: 10 };
  var SHOW_GAP = { side: 16, height: 24 };
  var HIDE_SECONDS = 0.3;
  var SHOW_SECONDS = 1.5;
  function createNameMemory() {
    return { states: /* @__PURE__ */ new Map(), secondsLeft: 0, nextTurn: 0 };
  }
  function advanceMemory2(memory, tags, secondsLeft) {
    const elapsed = memory.secondsLeft - secondsLeft;
    memory.secondsLeft = secondsLeft;
    if (elapsed < 0) {
      memory.states.clear();
      return 0;
    }
    const present = new Set(tags.map((tag) => tag.uid));
    for (const uid of memory.states.keys()) {
      if (!present.has(uid)) {
        memory.states.delete(uid);
      }
    }
    return elapsed;
  }
  function pickShownNames(memory, tags, secondsLeft) {
    const elapsed = advanceMemory2(memory, tags, secondsLeft);
    const written = [];
    for (const tag of sortByTurn(memory, tags)) {
      const state = updateName(memory, tag, written, elapsed);
      if (state.isShown) {
        written.push(tag);
      }
    }
    return new Set(written.map((tag) => tag.uid));
  }
  function sortByTurn(memory, tags) {
    const getTurn2 = (tag) => {
      const state = memory.states.get(tag.uid);
      return tag.isBoss ? -1 : state?.isShown === true ? state.turn : Infinity;
    };
    return [...tags].sort((first, second) => {
      const turns = [getTurn2(first), getTurn2(second)];
      return turns[0] === turns[1] ? first.distance - second.distance : turns[0] - turns[1];
    });
  }
  function updateName(memory, tag, written, elapsed) {
    const known = memory.states.get(tag.uid);
    const isShown = known?.isShown ?? false;
    const isCovered2 = written.some((other) => isCovering(other, tag, isShown ? HIDE_GAP : SHOW_GAP));
    const hasReason = !tag.isBoss && (isShown ? isCovered2 : !isCovered2);
    const seconds = hasReason ? (known?.seconds ?? SHOW_SECONDS) + elapsed : 0;
    const isChanging = tag.isBoss ? !isShown : hasReason && seconds >= getPatience(isShown);
    const state = isChanging ? { isShown: !isShown, turn: memory.nextTurn, seconds: 0 } : { isShown, turn: known?.turn ?? 0, seconds };
    memory.nextTurn += isChanging ? 1 : 0;
    memory.states.set(tag.uid, state);
    return state;
  }
  function getPatience(isShown) {
    return isShown ? HIDE_SECONDS : SHOW_SECONDS;
  }
  function isCovering(first, second, gap) {
    return Math.abs(first.x - second.x) < (first.width + second.width) / 2 + gap.side && Math.abs(first.y - second.y) < gap.height;
  }

  // ../j1b-montada/src/components/expedition/figureMotion.ts
  var TURN_TILES = 0.12;
  var STEP_TILES = 0.55;
  var TELEPORT_TILES = 1;
  var REST_SECONDS = 0.12;
  var HIT_SECONDS = 0.12;
  var PLAYER_KEY = 0;
  function createMotionMemory() {
    return { states: /* @__PURE__ */ new Map(), secondsLeft: 0 };
  }
  function advanceMemory3(memory, secondsLeft) {
    const elapsed = memory.secondsLeft - secondsLeft;
    memory.secondsLeft = secondsLeft;
    if (elapsed < 0) {
      memory.states.clear();
      return 0;
    }
    return elapsed;
  }
  function createState(point) {
    return {
      x: point.x,
      y: point.y,
      hpFraction: point.hpFraction,
      facing: point.startFacing,
      isMoving: false,
      steps: 0,
      isHit: false,
      drift: 0,
      restSeconds: REST_SECONDS,
      hitSeconds: 0
    };
  }
  function readFigurePoses(memory, points, secondsLeft) {
    const elapsed = advanceMemory3(memory, secondsLeft);
    const states = /* @__PURE__ */ new Map();
    for (const point of points) {
      const known = memory.states.get(point.key);
      states.set(point.key, known === void 0 ? createState(point) : move(known, point, elapsed));
    }
    memory.states = states;
    return states;
  }
  function move(state, point, elapsed) {
    const stepX = point.x - state.x;
    const length = Math.hypot(stepX, point.y - state.y);
    const isStep = length > 0 && length <= TELEPORT_TILES;
    const restSeconds = isStep ? 0 : state.restSeconds + elapsed;
    const hitSeconds = point.hpFraction < state.hpFraction ? HIT_SECONDS : Math.max(0, state.hitSeconds - elapsed);
    return {
      ...turn(state, isStep ? stepX : 0),
      x: point.x,
      y: point.y,
      hpFraction: point.hpFraction,
      isMoving: restSeconds < REST_SECONDS,
      steps: state.steps + (isStep ? length / STEP_TILES : 0),
      restSeconds,
      hitSeconds,
      isHit: hitSeconds > 0
    };
  }
  function turn(state, stepX) {
    const drift = Math.max(0, state.drift - stepX * state.facing);
    if (drift < TURN_TILES) {
      return { ...state, drift };
    }
    return { ...state, drift: 0, facing: state.facing === 1 ? -1 : 1 };
  }

  // ../j1b-montada/src/components/expedition/forestDrawing.ts
  var BREATH_COLOR = "#18204e";
  var BREATH_ALPHA = 0.36;
  var LIGHT_SECONDS = 0.8;
  var TITLE_SECONDS = 2.2;
  var TITLE_FADE_SECONDS = 0.35;
  var TITLE_FONT = '40px "Bowlby One", "Arial Black", sans-serif';
  var TITLE_FIGURE_PX = 74;
  var TITLE_CLEAR_PX = 210;
  var TITLE_LOW_GAP_PX = 84;
  var FOG_COLOR = "205, 217, 236";
  var FOG_CLEAR_TILES = 3.8;
  var FOG_CLOSED_TILES = 8.5;
  var FOG_CLOSED_ALPHA = 0.9;
  var FOG_WISPS = 44;
  var FOG_DRIFT_PX = 38;
  var WISP_WIDTH_PX = 170;
  var WISP_HEIGHT_PX = 46;
  var TURN_FIGURES = {
    estouro: getEnemyFigure("vulto-da-capoeira"),
    cerracao: getEnemyFigure("visagem-da-neblina"),
    atoleiro: getEnemyFigure("assombro-do-brejo"),
    mula: { slot: MULE_SPRITE, shape: MULE_SHAPE },
    botija: POT_SHAPE
  };
  function getEnemyFigure(enemyId) {
    return { slot: getEnemySprite(enemyId), shape: getCreatureShape(enemyId) };
  }
  function createForestMemory() {
    return { phase: "none", startedAt: 0, isTitleLow: false };
  }
  function readPhaseAge(memory, forest, secondsLeft) {
    if (memory.phase !== forest.phase || secondsLeft > memory.startedAt) {
      memory.phase = forest.phase;
      memory.startedAt = secondsLeft;
    }
    return memory.startedAt - secondsLeft;
  }
  function drawBreathLight(context, forest, memory, secondsLeft) {
    const age = readPhaseAge(memory, forest, secondsLeft);
    if (forest.phase !== "breath") {
      return;
    }
    context.globalAlpha = BREATH_ALPHA * getFade(age, forest.secondsLeft, LIGHT_SECONDS);
    context.fillStyle = BREATH_COLOR;
    context.fillRect(0, 0, VIEW_WIDTH_PX, VIEW_HEIGHT_PX);
    context.globalAlpha = 1;
  }
  function drawTurnTitle(context, forest, memory, secondsLeft, playerY) {
    const age = readPhaseAge(memory, forest, secondsLeft);
    if (age === 0) {
      memory.isTitleLow = playerY < TITLE_CLEAR_PX;
    }
    if (forest.phase !== "breath" || forest.turnId === null || age >= TITLE_SECONDS) {
      return;
    }
    const name = forest.turnName ?? "";
    const figure = TURN_FIGURES[forest.turnId];
    const centerX = VIEW_WIDTH_PX / 2;
    const bottom = memory.isTitleLow ? VIEW_HEIGHT_PX - TITLE_LOW_GAP_PX : HUD_HEIGHT + 82;
    context.globalAlpha = getFade(age, TITLE_SECONDS - age, TITLE_FADE_SECONDS);
    context.font = TITLE_FONT;
    const width = context.measureText(name).width;
    if (figure !== void 0) {
      const x = centerX - width / 2 - TITLE_FIGURE_PX * 0.2;
      const place = { x, y: bottom - TITLE_FIGURE_PX * 0.48, size: TITLE_FIGURE_PX };
      if ("parts" in figure) {
        drawIcon(context, { ...place, shape: figure });
      } else {
        drawFigure(context, { ...place, ...figure, pose: STILL_POSE, seconds: 0 });
      }
    }
    const nameX = centerX + (figure === void 0 ? 0 : TITLE_FIGURE_PX * 0.45);
    drawCenteredText(context, name, nameX, bottom, TITLE_FONT, PAPER_COLOR, 9);
    context.globalAlpha = 1;
  }
  function getFade(age, remaining, fade) {
    return Math.max(0, Math.min(1, age / fade, remaining / fade));
  }
  var fogLayers = null;
  function drawFog(context, fog, player, secondsLeft) {
    if (fog <= 0) {
      return;
    }
    fogLayers ??= createFogLayers();
    if (fogLayers === null) {
      return;
    }
    const left = Math.round(player.x) - VIEW_WIDTH_PX;
    const top = Math.round(player.y) - VIEW_HEIGHT_PX;
    context.globalAlpha = Math.min(1, fog);
    context.drawImage(fogLayers.veil.canvas, left, top);
    drawWisps(context, fogLayers.wisp, player, secondsLeft);
    context.globalAlpha = 1;
  }
  function drawWisps(context, { canvas }, player, secondsLeft) {
    for (let index = 0; index < FOG_WISPS; index += 1) {
      const angle = getGrain(index, 1) * 2 * Math.PI;
      const distance = FOG_CLOSED_TILES * TILE_PX * (0.78 + getGrain(index, 2) * 1.1);
      const drift = FOG_DRIFT_PX * Math.sin(secondsLeft * 0.5 + index);
      const x = player.x + Math.cos(angle) * distance * 1.2 + drift - canvas.width / 2;
      const y = player.y + Math.sin(angle) * distance - canvas.height / 2;
      const isOnScreen = x > -canvas.width && x < VIEW_WIDTH_PX && y > -canvas.height && y < VIEW_HEIGHT_PX;
      if (isOnScreen) {
        context.drawImage(canvas, Math.round(x), Math.round(y));
      }
    }
  }
  function createFogLayers() {
    const veil = createLayer(2 * VIEW_WIDTH_PX, 2 * VIEW_HEIGHT_PX);
    const wisp = createLayer(WISP_WIDTH_PX, WISP_HEIGHT_PX);
    if (veil === null || wisp === null) {
      return null;
    }
    paintVeil(veil.context);
    paintWisp(wisp.context);
    return { veil, wisp };
  }
  function paintVeil(context) {
    const gradient = context.createRadialGradient(
      VIEW_WIDTH_PX,
      VIEW_HEIGHT_PX,
      FOG_CLEAR_TILES * TILE_PX,
      VIEW_WIDTH_PX,
      VIEW_HEIGHT_PX,
      FOG_CLOSED_TILES * TILE_PX
    );
    gradient.addColorStop(0, `rgba(${FOG_COLOR}, 0)`);
    gradient.addColorStop(0.45, `rgba(${FOG_COLOR}, 0.6)`);
    gradient.addColorStop(1, `rgba(${FOG_COLOR}, ${FOG_CLOSED_ALPHA})`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 2 * VIEW_WIDTH_PX, 2 * VIEW_HEIGHT_PX);
  }
  function paintWisp(context) {
    const clouds = [
      { x: 0.5, y: 0.5, width: 0.5, height: 0.34 },
      { x: 0.36, y: 0.4, width: 0.28, height: 0.36 },
      { x: 0.66, y: 0.58, width: 0.3, height: 0.36 }
    ];
    context.fillStyle = "rgba(245, 249, 255, 0.16)";
    for (const { x, y, width, height } of clouds) {
      context.beginPath();
      context.ellipse(
        x * WISP_WIDTH_PX,
        y * WISP_HEIGHT_PX,
        width * WISP_WIDTH_PX,
        height * WISP_HEIGHT_PX,
        0,
        0,
        2 * Math.PI
      );
      context.fill();
    }
  }

  // ../j1b-montada/src/components/expedition/mapGround.ts
  var GRASS = "#7f9f56";
  var GRASS_LIGHT = "#88a85e";
  var GRASS_BLADE = "#68883f";
  var TRAIL = "#c7a66d";
  var TRAIL_PEBBLE = "#a98951";
  var WATER = "#3d6f9e";
  var WATER_GLINT = "#9fd0ea";
  var TREE_SHADE = "#24471f";
  var TREE_LEAF = "#356a30";
  var TREE_LIGHT = "#558f43";
  var INK2 = "#1b1612";
  function drawGround(context, map, camera, tileSize) {
    const painted2 = getPaintedMap(map, tileSize);
    if (painted2 !== null) {
      context.drawImage(painted2.canvas, -camera.left, -camera.top);
      return;
    }
    forEachTile(map, tileSize, (tileId, { x, y }) => {
      drawSlot(context, getTileSprite(tileId), x - camera.left, y - camera.top, tileSize);
    });
  }
  function drawSolidTiles(context, map, camera, tileSize, circles) {
    const painted2 = circles.length > 0 ? getPaintedMap(map, tileSize) : null;
    for (const { column, row, tileId } of listSolidTiles(map, circles)) {
      const x = column * tileSize;
      const y = row * tileSize;
      const [left, top] = [x - camera.left, y - camera.top];
      if (painted2 === null) {
        drawSlot(context, getTileSprite(tileId), left, top, tileSize);
      } else {
        context.drawImage(painted2.canvas, x, y, tileSize, tileSize, left, top, tileSize, tileSize);
      }
    }
  }
  function listSolidTiles(map, circles) {
    const found = /* @__PURE__ */ new Map();
    for (const { x, y, radius } of circles) {
      for (let row = Math.floor(y - radius); row <= Math.floor(y + radius); row += 1) {
        for (let column = Math.floor(x - radius); column <= Math.floor(x + radius); column += 1) {
          const tileId = map.tiles[row]?.[column];
          if (tileId !== void 0 && !GROUND_TILE_IDS.includes(tileId)) {
            found.set(`${column},${row}`, { tileId, column, row });
          }
        }
      }
    }
    return [...found.values()];
  }
  var painted = null;
  function getPaintedMap(map, tileSize) {
    const images = getLoadedImageCount();
    if (painted?.map === map && painted.tileSize === tileSize && painted.images === images) {
      return painted.layer;
    }
    const layer = createLayer(map.width * tileSize, map.height * tileSize);
    if (layer === null) {
      return null;
    }
    paintMap(layer.context, map, tileSize);
    painted = { layer, map, tileSize, images };
    return layer;
  }
  function paintMap(context, map, tileSize) {
    forEachTile(map, tileSize, (tileId, place) => paintTile(context, tileId, place, GROUND_PAINTERS));
    forEachTile(map, tileSize, (tileId, place) => paintTile(context, tileId, place, TOP_PAINTERS));
  }
  function forEachTile(map, size, visit) {
    for (let row = 0; row < map.height; row += 1) {
      for (let column = 0; column < map.width; column += 1) {
        const place = { map, column, row, x: column * size, y: row * size, size };
        visit(map.tiles[row]?.[column] ?? "", place);
      }
    }
  }
  function paintTile(context, tileId, place, painters) {
    const slot = getTileSprite(tileId);
    const painter = getSpriteImage(slot.file) === null ? painters[tileId] : void 0;
    if (painter !== void 0) {
      painter(context, place);
    } else if (painters === GROUND_PAINTERS) {
      drawSlot(context, slot, place.x, place.y, place.size);
    }
  }
  var GROUND_PAINTERS = {
    grama: paintGrass,
    trilha: paintTrail,
    agua: paintWater,
    arvore: paintTreeShade
  };
  var TOP_PAINTERS = { arvore: paintTreeTop };
  function getGrain2({ column, row }, salt) {
    const mixed = Math.sin(column * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453;
    return mixed - Math.floor(mixed);
  }
  function fillTile(context, place, color) {
    context.fillStyle = color;
    context.fillRect(place.x, place.y, place.size, place.size);
  }
  function fillCircle(context, x, y, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fill();
  }
  function paintGrass(context, place) {
    fillTile(context, place, (place.column + place.row) % 2 === 0 ? GRASS : GRASS_LIGHT);
    if (getGrain2(place, 1) < 0.55) {
      return;
    }
    const x = place.x + place.size * (0.2 + 0.6 * getGrain2(place, 2));
    const y = place.y + place.size * (0.35 + 0.5 * getGrain2(place, 3));
    context.strokeStyle = GRASS_BLADE;
    context.lineWidth = 2;
    context.beginPath();
    for (const lean of [-4, 0, 4]) {
      context.moveTo(x + lean / 2, y);
      context.lineTo(x + lean, y - 7 + Math.abs(lean) / 2);
    }
    context.stroke();
  }
  function paintTrail(context, place) {
    fillTile(context, place, TRAIL);
    for (const salt of [4, 6]) {
      const x = place.x + place.size * (0.15 + 0.7 * getGrain2(place, salt));
      const y = place.y + place.size * (0.15 + 0.7 * getGrain2(place, salt + 1));
      fillCircle(context, x, y, 1.5 + 1.5 * getGrain2(place, salt + 2), TRAIL_PEBBLE);
    }
  }
  function paintWater(context, place) {
    const { x, y, size } = place;
    fillTile(context, place, WATER);
    context.fillStyle = WATER_GLINT;
    const foam = 3;
    if (!isSameTile(place, 0, -1)) context.fillRect(x, y, size, foam);
    if (!isSameTile(place, 0, 1)) context.fillRect(x, y + size - foam, size, foam);
    if (!isSameTile(place, -1, 0)) context.fillRect(x, y, foam, size);
    if (!isSameTile(place, 1, 0)) context.fillRect(x + size - foam, y, foam, size);
    if (getGrain2(place, 9) > 0.4) {
      const left = x + size * (0.15 + 0.3 * getGrain2(place, 10));
      const top = y + size * (0.3 + 0.4 * getGrain2(place, 11));
      context.fillRect(left, top, size * 0.32, 2.5);
      context.fillRect(left + size * 0.12, top + 6, size * 0.2, 2.5);
    }
  }
  function isSameTile({ map, column, row }, stepX, stepY) {
    const neighbor = map.tiles[row + stepY]?.[column + stepX];
    return neighbor === void 0 || neighbor === map.tiles[row]?.[column];
  }
  function paintTreeShade(context, place) {
    fillTile(context, place, TREE_SHADE);
  }
  function paintTreeTop(context, place) {
    const { x, y, size } = place;
    const shift = (getGrain2(place, 12) - 0.5) * 4;
    const balls = [
      [0.3, 0.62, 0.27],
      [0.7, 0.62, 0.27],
      [0.5, 0.36, 0.33]
    ];
    const centers = balls.map(([ballX, ballY, radius]) => ({
      x: x + ballX * size + shift,
      y: y + ballY * size,
      radius: radius * size
    }));
    centers.forEach((ball) => fillCircle(context, ball.x, ball.y, ball.radius + 2, INK2));
    centers.forEach((ball) => fillCircle(context, ball.x, ball.y, ball.radius, TREE_LEAF));
    fillCircle(context, x + 0.42 * size + shift, y + 0.27 * size, 0.13 * size, TREE_LIGHT);
    fillCircle(context, x + 0.24 * size + shift, y + 0.56 * size, 0.08 * size, TREE_LIGHT);
  }

  // ../j1b-montada/src/components/expedition/mudDrawing.ts
  var MUD_EDGE_COLOR = "#2a2112";
  var MUD_COLOR = "#51432a";
  var MUD_WET_COLOR = "#3d321f";
  var MUD_SHINE_COLOR = "#b9b48f";
  var MUD_EDGE_PX = 4;
  var VARIANTS = 4;
  var CORNERS = 9;
  var ROUGHNESS = 0.17;
  function drawMudPools(context, pools, camera) {
    const parts = ["edge", "body"];
    for (const part of parts) {
      for (const pool of pools) {
        const x = toScreen(pool.x, camera.left);
        const y = toScreen(pool.y, camera.top);
        drawPool(context, part, x, y, pool.radius * TILE_PX, pool.uid % VARIANTS);
      }
    }
  }
  var stamps2 = /* @__PURE__ */ new Map();
  function drawPool(context, part, x, y, radius, variant) {
    const reach = Math.ceil(radius);
    const key = `${part}|${variant}|${reach}`;
    const canvas = stamps2.get(key) ?? createStamp2(key, part, reach, variant);
    if (canvas !== null) {
      context.drawImage(canvas, Math.round(x) - reach, Math.round(y) - reach);
      return;
    }
    context.fillStyle = part === "edge" ? MUD_EDGE_COLOR : MUD_COLOR;
    context.beginPath();
    context.arc(x, y, part === "edge" ? radius : radius - MUD_EDGE_PX, 0, 2 * Math.PI);
    context.fill();
  }
  function createStamp2(key, part, radius, variant) {
    const layer = createLayer(2 * radius, 2 * radius);
    if (layer === null) {
      return null;
    }
    const { context, canvas } = layer;
    context.translate(radius, radius);
    if (part === "edge") {
      fillBlob(context, radius, variant, MUD_EDGE_COLOR);
    } else {
      fillBlob(context, radius - MUD_EDGE_PX, variant, MUD_COLOR);
      fillBlob(context, radius * 0.7, variant + VARIANTS, MUD_WET_COLOR);
      paintShine(context, radius, variant);
      paintBubbles(context, radius, variant);
    }
    stamps2.set(key, canvas);
    return canvas;
  }
  function fillBlob(context, radius, variant, color) {
    const corners = Array.from({ length: CORNERS }, (_, index) => {
      const angle = index / CORNERS * 2 * Math.PI;
      const reach = radius * (1 - ROUGHNESS * getGrain(index, variant + 1));
      return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
    });
    const getMiddle = (index) => {
      const one = corners[index % CORNERS] ?? { x: 0, y: 0 };
      const other = corners[(index + 1) % CORNERS] ?? { x: 0, y: 0 };
      return { x: (one.x + other.x) / 2, y: (one.y + other.y) / 2 };
    };
    const start = getMiddle(CORNERS - 1);
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(start.x, start.y);
    corners.forEach((corner, index) => {
      const end = getMiddle(index);
      context.quadraticCurveTo(corner.x, corner.y, end.x, end.y);
    });
    context.fill();
  }
  function paintShine(context, radius, variant) {
    const streaks = [
      { x: -0.12, y: -0.34, width: 0.3 },
      { x: 0.2, y: -0.2, width: 0.12 },
      { x: 0.14, y: 0.36, width: 0.2 }
    ];
    context.fillStyle = MUD_SHINE_COLOR;
    streaks.forEach(({ x, y, width }, index) => {
      const shift = 0.16 * (getGrain(index, variant + 11) - 0.5);
      context.beginPath();
      context.ellipse((x + shift) * radius, y * radius, width * radius, 2.2, 0, 0, 2 * Math.PI);
      context.fill();
    });
  }
  function paintBubbles(context, radius, variant) {
    context.strokeStyle = MUD_SHINE_COLOR;
    context.lineWidth = 1.5;
    for (let index = 0; index < 3; index += 1) {
      const angle = getGrain(index, variant + 21) * 2 * Math.PI;
      const distance = radius * (0.35 + 0.3 * getGrain(index, variant + 22));
      context.beginPath();
      context.arc(
        Math.cos(angle) * distance,
        Math.sin(angle) * distance,
        2.5 + 2.5 * getGrain(index, variant + 23),
        0,
        2 * Math.PI
      );
      context.stroke();
    }
  }

  // ../j1b-montada/src/components/expedition/muleDrawing.ts
  var MULE_SIZE_TILES = 2.7;
  var MULE_STEPS_PER_TILE = 0.42;
  var MULE_WAITING_STEPS = 12;
  var MULE_VERTICAL_LEAN = 38;
  var MULE_VERTICAL_SHIFT = 0.25;
  var MULE_MARGIN = 90;
  var WARNING_COLOR = "#ff5a3c";
  var SIGN_FONT = "bold 44px sans-serif";
  var FIRE_COLOR = "rgba(255, 112, 26, 0.5)";
  var TRAIL_TILES = 7;
  var TRAIL_LAYERS = 4;
  var EMBER_COLORS = ["#ffd84d", "#ff9a1f", "#ff5a2a"];
  var EMBER_COUNT = 26;
  function drawFireTrail(context, mule, camera) {
    if (!mule.isCrossing) {
      return;
    }
    const left = toScreen(mule.laneX, camera.left);
    const top = toScreen(mule.laneY, camera.top);
    const head = getPosition(mule, camera);
    const step = TRAIL_TILES * TILE_PX / TRAIL_LAYERS;
    context.fillStyle = FIRE_COLOR;
    for (let index = 1; index <= TRAIL_LAYERS; index += 1) {
      const from = mule.direction === 1 ? head - step * index : head;
      if (mule.isHorizontal) {
        context.fillRect(from, top, step * index, mule.laneHeight * TILE_PX);
      } else {
        context.fillRect(left, from, mule.laneWidth * TILE_PX, step * index);
      }
    }
  }
  function getPosition(mule, camera) {
    return mule.isHorizontal ? toScreen(mule.x, camera.left) : toScreen(mule.y, camera.top);
  }
  function drawMule(context, mule, camera, secondsLeft) {
    const size = MULE_SIZE_TILES * TILE_PX;
    const place = mule.isCrossing ? { x: toScreen(mule.x, camera.left), y: toScreen(mule.y, camera.top) } : getWaitingPlace(mule, camera, size, secondsLeft);
    if (mule.isCrossing) {
      drawEmbers(context, mule, place);
    }
    const traveled = Math.abs(mule.isHorizontal ? mule.x : mule.y);
    drawFigure(context, {
      slot: MULE_SPRITE,
      shape: MULE_SHAPE,
      x: place.x - (mule.isHorizontal ? 0 : MULE_VERTICAL_SHIFT * size * mule.direction),
      y: place.y,
      size,
      pose: {
        facing: mule.isHorizontal ? mule.direction : 1,
        isMoving: true,
        steps: mule.isCrossing ? traveled * MULE_STEPS_PER_TILE : MULE_WAITING_STEPS * mule.warnProgress ** 2,
        isHit: false
      },
      seconds: -secondsLeft,
      lean: mule.isHorizontal ? 0 : MULE_VERTICAL_LEAN * mule.direction,
      margin: MULE_MARGIN
    });
    if (!mule.isCrossing) {
      drawCenteredText(context, "!", place.x, place.y - size * 0.5, SIGN_FONT, WARNING_COLOR, 6);
    }
  }
  function getWaitingPlace(mule, camera, size, secondsLeft) {
    const inset = size * 0.5;
    const shake = Math.sin(secondsLeft * 40) * (1 + 3 * mule.warnProgress);
    const alongX = mule.direction === 1 ? inset : VIEW_WIDTH_PX - inset;
    const bottom = VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT;
    const alongY = mule.direction === 1 ? HUD_HEIGHT + size * 0.75 : bottom - inset;
    return mule.isHorizontal ? { x: alongX + shake, y: toScreen(mule.y, camera.top) } : { x: toScreen(mule.x, camera.left) + shake, y: alongY };
  }
  function drawEmbers(context, mule, place) {
    const position = mule.isHorizontal ? mule.x : mule.y;
    for (let index = 0; index < EMBER_COUNT; index += 1) {
      const age = getRemainder(Math.abs(position) * 0.35 + getGrain(index, 5), 1);
      const behind = (0.4 + age * TRAIL_TILES * 0.9) * TILE_PX * mule.direction;
      const side = (getGrain(index, 6) - 0.5) * 2.2 * TILE_PX;
      const rise = age * 26;
      const size = 3 + 7 * (1 - age);
      const x = mule.isHorizontal ? place.x - behind : place.x + side;
      const y = mule.isHorizontal ? place.y + side : place.y - behind;
      context.globalAlpha = 1 - age;
      context.fillStyle = EMBER_COLORS[index % EMBER_COLORS.length] ?? EMBER_COLORS[0];
      context.fillRect(x - size / 2, y - rise - size / 2, size, size);
    }
    context.globalAlpha = 1;
  }

  // ../j1b-montada/src/components/expedition/mapRenderer.ts
  var FIGURE_SIZE = 1.1;
  var BOSS_FIGURE_SIZE = 1.8;
  var BAR_WIDTH = 0.7;
  var FOOTPRINT_SIZE = 0.6;
  var FOOTPRINT_SHAPE = createFootprintShape(FOOTPRINT_SPRITE.color);
  var BOND_FOOTPRINT_SHAPE = createFootprintShape(BOND_FOOTPRINT_SPRITE.color);
  var WARNING_SHAKE_PX = 1.5;
  var WARNING_SHAKES_PER_SECOND = 14;
  var DASH_LEAN_DEGREES = 16;
  var REAPPEAR_MARK_RADIUS = 0.55;
  var REAPPEAR_RING_RADIUS = 1.15;
  var REAPPEAR_FIRST_FILL = 0.35;
  var REAPPEAR_DANGER_COLOR = "rgb(222, 30, 36)";
  var BACKGROUND_COLOR = "#1b1612";
  var HP_COLOR = "#b3301a";
  var ATTACK_COLOR = "#e8b93a";
  var SPECIAL_COLOR = "#8fd3ff";
  var HURT_COLOR2 = "#ff5a3c";
  var RANGE_COLOR = "rgba(241, 234, 216, 0.35)";
  var HUD_BACKGROUND = "rgba(27, 22, 18, 0.75)";
  var CHARGE_COLOR = "rgba(255, 90, 60, 0.95)";
  var MIST_COLOR = "#d6e4ff";
  var BOSS_BAND_COLOR = "rgba(179, 48, 26, 0.88)";
  var LABEL_FONT = "9px sans-serif";
  var NAME_FONT = "bold 11px sans-serif";
  var HUD_FONT = "bold 14px sans-serif";
  var SIGN_FONT2 = "bold 22px sans-serif";
  var BOSS_ARROW_PX = 26;
  var COVERED_X = 0.55;
  var COVERED_Y = 0.75;
  var SIGN_GAP_PX = 26;
  var CHARGE_EDGE_PX = 5;
  var CHARGE_START = 0.45;
  var LOW_LIFE_FRACTION = 0.3;
  var LOW_LIFE_PX = 34;
  function createDrawMemory() {
    return {
      motions: createMotionMemory(),
      names: createNameMemory(),
      forest: createForestMemory(),
      stumps: createStumpMemory(),
      botija: createBotijaMemory(),
      shots: createShotMemory()
    };
  }
  var mostra = (peca) => !(globalThis.OCULTAR?.has(peca) ?? false);
  function drawExpedition(context, map, frame, effects, hasFileNames = false, memory = createDrawMemory()) {
    const isSameMap = frame !== null && frame.mapId === map.id;
    const camera = getCamera(map, isSameMap ? frame : null);
    context.fillStyle = BACKGROUND_COLOR;
    context.fillRect(0, 0, VIEW_WIDTH_PX, VIEW_HEIGHT_PX);
    drawGround(context, map, camera, TILE_PX);
    drawExit(context, map, camera);
    if (hasFileNames) {
      drawTileFileNames(context, map, camera);
    }
    if (isSameMap) {
      const poses = readFigurePoses(memory.motions, listFigurePoints(frame), frame.secondsLeft);
      const { forest, secondsLeft } = frame;
      drawMudPools(context, frame.mudPools, camera);
      drawSolidTiles(context, map, camera, TILE_PX, frame.mudPools);
      drawStumps(context, forest.stumps, memory.stumps, camera, secondsLeft);
      drawBotijaLight(context, forest.botija, memory.botija, camera, secondsLeft);
      if (mostra("faixa")) drawDangerLanes(context, frame, camera);
      drawGroundEffects(context, effects, camera);
      drawAttackRange(context, frame, camera);
      drawFootprints(context, frame, camera);
      if (forest.phase !== "turn" || forest.turnId !== "cerracao") {
        if (mostra("marca")) drawReappearLines(context, frame, camera);
      }
      drawEnemies(context, frame, frame.enemies, camera, poses);
      drawBreathLight(context, forest, memory.forest, secondsLeft);
      if (forest.fog > 0) {
        drawFog(context, forest.fog, getPlayerPlace(frame, camera), secondsLeft);
      }
      if (mostra("linha")) drawChargeLines(context, frame, camera);
      if (forest.fog > 0) {
        const bosses = frame.enemies.filter((enemy) => enemy.isBoss);
        drawEnemies(context, frame, bosses, camera, poses);
      }
      const view = { fog: forest.fog, playerX: frame.playerX, playerY: frame.playerY };
      drawStumpPrizes(context, forest.stumps, camera, view, secondsLeft);
      drawBotija(context, forest.botija, memory.botija, camera, secondsLeft);
      if (mostra("marca")) drawReappearMarks(context, frame, camera);
      if (mostra("sinais")) drawEnemySigns(context, frame, camera);
      if (hasFileNames) {
        drawEnemyNames(context, frame, camera, memory.names);
      }
      drawProjectiles(context, frame, memory.shots, camera);
      if (mostra("personagem")) drawPlayer(context, frame, camera, poses);
      if (forest.mule !== null && mostra("mula")) {
        drawMule(context, forest.mule, camera, secondsLeft);
      }
      if (hasFileNames) {
        drawFigureFileNames(context, frame, camera);
      }
    }
    drawEffects(context, effects, camera);
    if (isSameMap) {
      if (mostra("painel")) drawHud(context, frame);
      const player = getPlayerPlace(frame, camera);
      drawTurnTitle(context, frame.forest, memory.forest, frame.secondsLeft, player.y);
      drawStumpArrows(context, frame.forest.stumps, camera, player);
      drawBotijaArrow(context, frame.forest.botija, camera, player);
      drawBossArrival(context, frame);
      drawBossEdgeArrow(context, frame, camera);
    }
  }
  function getCamera(map, frame) {
    const mapWidth = map.width * TILE_PX;
    const mapHeight = map.height * TILE_PX;
    const focusX = frame === null ? mapWidth / 2 : frame.playerX * TILE_PX;
    const focusY = frame === null ? mapHeight / 2 : frame.playerY * TILE_PX;
    return {
      left: Math.round(clampCamera(focusX - VIEW_WIDTH_PX / 2, mapWidth, VIEW_WIDTH_PX)),
      top: Math.round(clampCamera(focusY - VIEW_HEIGHT_PX / 2, mapHeight, VIEW_HEIGHT_PX))
    };
  }
  function clampCamera(wanted, mapSize, viewSize) {
    if (mapSize <= viewSize) {
      return (mapSize - viewSize) / 2;
    }
    return Math.max(0, Math.min(wanted, mapSize - viewSize));
  }
  function drawExit(context, map, camera) {
    const x = toScreen(map.exit.x, camera.left);
    const y = toScreen(map.exit.y, camera.top);
    drawSlot(context, EXIT_SPRITE, x, y, TILE_PX);
    drawCenteredText(context, "\u2190 Clareira", x + TILE_PX / 2, y - 4, NAME_FONT);
  }
  function getPlayerPlace(frame, camera) {
    return { x: toScreen(frame.playerX, camera.left), y: toScreen(frame.playerY, camera.top) };
  }
  function drawAttackRange(context, frame, camera) {
    context.strokeStyle = RANGE_COLOR;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(
      toScreen(frame.playerX, camera.left),
      toScreen(frame.playerY, camera.top),
      frame.attackRange * TILE_PX,
      0,
      2 * Math.PI
    );
    context.stroke();
  }
  function drawFootprints(context, frame, camera) {
    const size = FOOTPRINT_SIZE * TILE_PX;
    for (const footprint of frame.footprints) {
      const x = toScreen(footprint.x, camera.left);
      const y = toScreen(footprint.y, camera.top);
      drawFigure(context, {
        slot: footprint.isBond ? BOND_FOOTPRINT_SPRITE : FOOTPRINT_SPRITE,
        shape: footprint.isBond ? BOND_FOOTPRINT_SHAPE : FOOTPRINT_SHAPE,
        x,
        y,
        size,
        pose: STILL_POSE,
        seconds: 0
      });
      const label = footprint.isBond ? "La\xE7o" : `Pegada: ${footprint.name}`;
      drawCenteredText(context, label, x, y - size / 2 - 4, NAME_FONT);
    }
  }
  function listFigurePoints(frame) {
    const player = {
      key: PLAYER_KEY,
      x: frame.playerX,
      y: frame.playerY,
      hpFraction: 1,
      // a vida muda na troca: o golpe levado vem de frame.isHurt
      startFacing: 1
    };
    const enemies = frame.enemies.map((enemy) => ({
      key: enemy.uid,
      x: enemy.x,
      y: enemy.y,
      hpFraction: enemy.hpFraction,
      startFacing: enemy.x <= frame.playerX ? 1 : -1
    }));
    return [player, ...enemies];
  }
  function drawEnemies(context, frame, enemies, camera, poses) {
    const dashing = new Set(
      frame.threats.charges.filter((charge) => charge.isDashing).map((charge) => charge.uid)
    );
    const shake = Math.sin(frame.secondsLeft * WARNING_SHAKES_PER_SECOND * 2 * Math.PI);
    const byHeight = [...enemies].sort((one, other) => one.y - other.y || one.uid - other.uid);
    for (const [index, enemy] of byHeight.entries()) {
      const size = getEnemySize(enemy);
      const x = toScreen(enemy.x, camera.left) + (enemy.isWarning ? shake * WARNING_SHAKE_PX : 0);
      const y = toScreen(enemy.y, camera.top);
      const pose = poses.get(enemy.uid) ?? STILL_POSE;
      drawFigure(context, {
        slot: getEnemySprite(enemy.enemyId),
        shape: getCreatureShape(enemy.enemyId),
        x,
        y,
        size,
        pose,
        seconds: -frame.secondsLeft + enemy.uid * 0.37,
        // cada uma balança no próprio tempo
        tint: getEnemyTint(enemy, pose),
        lean: dashing.has(enemy.uid) ? DASH_LEAN_DEGREES : 0
      });
      if (enemy.isBurning) {
        drawFlames(context, x, y, size, -frame.secondsLeft + enemy.uid);
      }
      if (enemy.hpFraction >= 1 || isCovered(enemy, byHeight.slice(index + 1))) {
        continue;
      }
      if (mostra("barras")) drawBar(
        context,
        x - size * BAR_WIDTH / 2,
        y - size / 2 - 8,
        size * BAR_WIDTH,
        enemy.hpFraction,
        INK_COLOR,
        4,
        true
      );
    }
  }
  function isCovered(enemy, inFront) {
    return !enemy.isBoss && inFront.some(
      (other) => !other.isFading && Math.abs(other.x - enemy.x) < COVERED_X && other.y - enemy.y < COVERED_Y
    );
  }
  function getEnemySize(enemy) {
    return (enemy.isBoss ? BOSS_FIGURE_SIZE : FIGURE_SIZE) * TILE_PX;
  }
  function getEnemyTint(enemy, pose) {
    if (enemy.isFading) {
      return "ghost";
    }
    if (pose.isHit) {
      return "hit";
    }
    return enemy.isSlowed ? "slow" : "none";
  }
  function drawEnemySigns(context, frame, camera) {
    const written = [];
    for (const enemy of [...frame.enemies].sort((one, other) => other.y - one.y)) {
      const x = toScreen(enemy.x, camera.left);
      const top = toScreen(enemy.y, camera.top) - getEnemySize(enemy) / 2 - 10;
      if (enemy.isBoss) {
        drawCenteredText(context, enemy.name, x, top, NAME_FONT);
      }
      const sign = enemy.isWarning ? "!" : enemy.isConfused ? "?" : null;
      const y = top - (enemy.isBoss ? 12 : 0);
      const isRepeated = written.some(
        (other) => other.sign === sign && Math.hypot(other.x - x, other.y - y) < SIGN_GAP_PX
      );
      if (sign !== null && !isRepeated) {
        written.push({ sign, x, y });
        drawCenteredText(context, sign, x, y, SIGN_FONT2, sign === "!" ? HURT_COLOR2 : PAPER_COLOR);
      }
    }
  }
  function drawFootRing(context, x, footY) {
    context.beginPath();
    context.ellipse(x, footY - 1, 0.52 * TILE_PX, 0.2 * TILE_PX, 0, 0, 2 * Math.PI);
    strokeOutlined(context, ATTACK_COLOR, 2);
  }
  function drawPlayer(context, frame, camera, poses) {
    const size = FIGURE_SIZE * TILE_PX;
    const x = toScreen(frame.playerX, camera.left);
    const y = toScreen(frame.playerY, camera.top);
    const bottom = y + size / 2;
    const name = frame.team.find((member) => member.isActive)?.name ?? "";
    drawFootRing(context, x, bottom);
    context.globalAlpha = frame.isInvulnerable ? 0.4 : 1;
    drawFigure(context, {
      slot: getPlayerSprite(frame.activeId),
      shape: getCreatureShape(frame.activeId),
      x,
      y,
      size,
      pose: poses.get(PLAYER_KEY) ?? STILL_POSE,
      seconds: -frame.secondsLeft,
      tint: frame.isHurt ? "hurt" : "none"
    });
    context.globalAlpha = 1;
    const barWidth = size * BAR_WIDTH;
    drawBar(context, x - barWidth / 2, bottom + 3, barWidth, frame.attackProgress, ATTACK_COLOR);
    drawCenteredText(context, name, x, bottom + 21, NAME_FONT);
    if (frame.hpFraction > 0 && frame.hpFraction <= LOW_LIFE_FRACTION) {
      const beat = 2 * Math.sin(frame.secondsLeft * 8);
      drawIcon(context, { shape: LOW_LIFE_SHAPE, x, y: y - size / 2 - 16 + beat, size: LOW_LIFE_PX });
    }
  }
  function drawDangerLanes(context, frame, camera) {
    const { mule } = frame.forest;
    const stampede = listStampede(frame);
    if (mule !== null) {
      drawDangerLane(context, getMuleLane(mule, camera), frame.secondsLeft);
      drawFireTrail(context, mule, camera);
    }
    if (stampede.length > 0) {
      drawDangerLane(context, getStampedeLane(stampede, camera), frame.secondsLeft);
    }
  }
  function drawReappearLines(context, frame, camera) {
    for (const mark of frame.threats.reappearMarks) {
      drawReappearLine(context, mark, camera);
    }
  }
  function drawReappearMarks(context, frame, camera) {
    for (const mark of frame.threats.reappearMarks) {
      drawReappearRing(context, mark, camera);
    }
    for (const mark of frame.threats.reappearMarks) {
      drawReappearDisc(context, mark, camera);
    }
  }
  function drawReappearLine(context, mark, camera) {
    const distance = Math.hypot(mark.x - mark.fromX, mark.y - mark.fromY);
    const part = distance > 0 ? Math.max(0, 1 - REAPPEAR_MARK_RADIUS / distance) : 0;
    const endX = mark.fromX + (mark.x - mark.fromX) * part;
    const endY = mark.fromY + (mark.y - mark.fromY) * part;
    context.beginPath();
    context.moveTo(toScreen(mark.fromX, camera.left), toScreen(mark.fromY, camera.top));
    context.lineTo(toScreen(endX, camera.left), toScreen(endY, camera.top));
    strokeOutlined(context, MIST_COLOR, 1.5);
  }
  function drawReappearRing(context, mark, camera) {
    const closing = (REAPPEAR_RING_RADIUS - REAPPEAR_MARK_RADIUS) * (1 - mark.progress);
    const radius = (REAPPEAR_MARK_RADIUS + closing) * TILE_PX;
    context.beginPath();
    context.arc(toScreen(mark.x, camera.left), toScreen(mark.y, camera.top), radius, 0, 2 * Math.PI);
    strokeOutlined(context, MIST_COLOR, 3);
  }
  function drawReappearDisc(context, mark, camera) {
    const x = toScreen(mark.x, camera.left);
    const y = toScreen(mark.y, camera.top);
    const radius = REAPPEAR_MARK_RADIUS * TILE_PX;
    const filled = radius * (REAPPEAR_FIRST_FILL + (1 - REAPPEAR_FIRST_FILL) * mark.progress);
    context.globalAlpha = 0.75;
    fillCircle2(context, x, y, radius, MIST_COLOR);
    context.globalAlpha = 1;
    fillCircle2(context, x, y, filled, REAPPEAR_DANGER_COLOR);
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    strokeOutlined(context, DANGER_EDGE_COLOR, 2.5);
    context.globalAlpha = 0.95;
    drawFigure(context, {
      slot: getEnemySprite(mark.enemyId),
      shape: getCreatureShape(mark.enemyId),
      x,
      y,
      size: FIGURE_SIZE * TILE_PX * mark.progress,
      pose: STILL_POSE,
      seconds: 0
    });
    context.globalAlpha = 1;
  }
  function drawChargeLines(context, frame, camera) {
    const stampede = new Set(listStampede(frame).map((charge) => charge.uid));
    for (const charge of frame.threats.charges) {
      if (!stampede.has(charge.uid)) {
        drawChargeLine(context, charge, camera);
      }
    }
  }
  function drawChargeLine(context, charge, camera) {
    const centerX = toScreen(charge.fromX, camera.left);
    const centerY = toScreen(charge.fromY, camera.top);
    const [toX, toY] = [toScreen(charge.toX, camera.left), toScreen(charge.toY, camera.top)];
    const width = charge.isBoss ? 6 : 4;
    const angle = Math.atan2(toY - centerY, toX - centerX);
    const figure = (charge.isBoss ? BOSS_FIGURE_SIZE : FIGURE_SIZE) * TILE_PX;
    const start = Math.min(figure * CHARGE_START, Math.hypot(toX - centerX, toY - centerY) / 2);
    const [fromX, fromY] = [centerX + Math.cos(angle) * start, centerY + Math.sin(angle) * start];
    const strength = charge.isDashing ? 0.9 : 0.35 + 0.65 * charge.progress;
    const layers = [[INK_COLOR, CHARGE_EDGE_PX, 1], [CHARGE_COLOR, 0, strength]];
    for (const [color, edge, alpha] of layers) {
      const reach = edge / 2;
      context.globalAlpha = alpha;
      context.strokeStyle = color;
      context.fillStyle = color;
      context.lineWidth = width + edge;
      context.setLineDash(charge.isDashing || edge > 0 ? [] : [10, 6]);
      context.beginPath();
      context.moveTo(fromX, fromY);
      context.lineTo(toX, toY);
      context.stroke();
      context.setLineDash([]);
      const tip = [toX + Math.cos(angle) * reach * 1.8, toY + Math.sin(angle) * reach * 1.8];
      drawArrowHead(context, tip[0], tip[1], angle, width * 3 + edge * 1.6);
    }
    context.globalAlpha = 1;
  }
  function drawBossArrival(context, frame) {
    const seconds = frame.threats.bossArrivalSeconds;
    if (seconds === null || !frame.threats.isBossArrivalSoon) {
      return;
    }
    const top = HUD_HEIGHT + 6;
    context.fillStyle = BOSS_BAND_COLOR;
    context.fillRect(VIEW_WIDTH_PX / 2 - 170, top, 340, 30);
    const text = `Corpo-Seco chega em ${Math.ceil(seconds)} s`;
    drawCenteredText(context, text, VIEW_WIDTH_PX / 2, top + 20, HUD_FONT, PAPER_COLOR);
  }
  function drawBossEdgeArrow(context, frame, camera) {
    const boss = frame.threats.boss;
    if (boss === null) {
      return;
    }
    const target = { x: toScreen(boss.x, camera.left), y: toScreen(boss.y, camera.top) };
    const arrow = getEdgeArrow(getPlayerPlace(frame, camera), target);
    if (arrow === null) {
      return;
    }
    context.fillStyle = BOSS_BAND_COLOR;
    drawArrowHead(context, arrow.x, arrow.y, arrow.angle, BOSS_ARROW_PX);
    const labelY = arrow.y + (arrow.y < VIEW_HEIGHT_PX / 2 ? 26 : -18);
    const labelX = Math.max(60, Math.min(VIEW_WIDTH_PX - 60, arrow.x));
    drawCenteredText(context, `Corpo-Seco ${Math.round(boss.distance)}`, labelX, labelY, NAME_FONT);
  }
  function drawHud(context, frame) {
    const barWidth = 220;
    const isSpecialReady = frame.specialReadiness >= 1;
    context.fillStyle = HUD_BACKGROUND;
    context.fillRect(0, 0, VIEW_WIDTH_PX, HUD_HEIGHT);
    drawHudText(context, `Vida ${formatNumber(frame.hp)} / ${formatNumber(frame.maxHp)}`, 12, 18);
    drawBar(context, 12, 26, barWidth, frame.hpFraction, HP_COLOR, 8);
    const specialLabel = isSpecialReady ? "Espa\xE7o: golpe especial pronto" : "Golpe especial";
    drawHudText(context, specialLabel, 260, 18);
    drawBar(context, 260, 26, 200, frame.specialReadiness, SPECIAL_COLOR, 8);
    drawHudText(context, `Falta ${formatDuration(Math.ceil(frame.secondsLeft))}`, 640, 30, "center");
    const loot = formatNumber(frame.lootCount);
    const bagText = `Bolsa: ${loot} \xB7 Rastros: ${formatNumber(frame.trailCount)}`;
    drawHudText(context, bagText, VIEW_WIDTH_PX - 12, 30, "right");
    if (frame.team.length > 1) {
      drawTeamStrip(context, frame);
    }
  }
  function drawTeamStrip(context, frame) {
    const top = VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT;
    const slotWidth = 220;
    context.fillStyle = HUD_BACKGROUND;
    context.fillRect(0, top, VIEW_WIDTH_PX, TEAM_STRIP_HEIGHT);
    frame.team.forEach((member, index) => {
      const left = 12 + index * (slotWidth + 16);
      const name = `${member.key} ${member.name}`;
      const label = member.isDown ? `${name} (caiu)` : name;
      context.globalAlpha = member.isDown ? 0.4 : 1;
      if (member.isActive) {
        context.strokeStyle = ATTACK_COLOR;
        context.lineWidth = 2;
        context.strokeRect(left - 6, top + 4, slotWidth + 12, TEAM_STRIP_HEIGHT - 8);
      }
      drawHudText(context, label, left, top + 20);
      drawBar(context, left, top + 26, slotWidth, member.hpFraction, HP_COLOR, 6);
      drawBar(context, left, top + 34, slotWidth, member.specialReadiness, SPECIAL_COLOR, 3);
      context.globalAlpha = 1;
    });
    const swapLeft = 12 + frame.team.length * (slotWidth + 16);
    const swapLabel = frame.swapReadiness >= 1 ? "Troca pronta" : "Troca";
    drawHudText(context, swapLabel, swapLeft, top + 20);
    const swapWidth = VIEW_WIDTH_PX - swapLeft - 12;
    drawBar(context, swapLeft, top + 26, swapWidth, frame.swapReadiness, ATTACK_COLOR, 6);
  }
  function drawHudText(context, text, x, y, align = "left") {
    context.font = HUD_FONT;
    context.textAlign = align;
    context.textBaseline = "alphabetic";
    context.fillStyle = PAPER_COLOR;
    context.fillText(text, x, y);
  }
  function fillCircle2(context, x, y, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fill();
  }
  function drawBar(context, left, top, width, fraction, color, height = 4, hasEdge = false) {
    const filled = Math.max(0, Math.min(1, fraction)) * width;
    if (hasEdge) {
      context.fillStyle = INK_COLOR;
      context.fillRect(left - 1, top - 1, width + 2, height + 2);
    }
    context.fillStyle = PAPER_COLOR;
    context.fillRect(left, top, width, height);
    context.fillStyle = color;
    context.fillRect(left, top, filled, height);
  }
  function drawEnemyNames(context, frame, camera, names) {
    context.font = NAME_FONT;
    const tags = frame.enemies.map((enemy) => toNameTag(context, frame, enemy));
    const shown = pickShownNames(names, tags, frame.secondsLeft);
    frame.enemies.forEach((enemy, index) => {
      const tag = tags[index];
      if (tag !== void 0 && !enemy.isBoss && shown.has(enemy.uid)) {
        const label = getEnemyLabel(enemy);
        drawCenteredText(context, label, tag.x - camera.left, tag.y - camera.top, NAME_FONT);
      }
    });
  }
  function getEnemyLabel(enemy) {
    return `${enemy.name} ${enemy.level}`;
  }
  function toNameTag(context, frame, enemy) {
    return {
      uid: enemy.uid,
      x: enemy.x * TILE_PX,
      y: enemy.y * TILE_PX - getEnemySize(enemy) / 2 - 10,
      width: context.measureText(getEnemyLabel(enemy)).width,
      isBoss: enemy.isBoss,
      distance: Math.hypot(enemy.x - frame.playerX, enemy.y - frame.playerY)
    };
  }
  function drawTileFileNames(context, map, camera) {
    const center = TILE_PX / 2;
    map.tiles.forEach((line, row) => {
      line.forEach((tileId, column) => {
        const x = toScreen(column, camera.left) + center;
        const y = toScreen(row, camera.top) + center;
        const isOnScreen = x > 0 && x < VIEW_WIDTH_PX && y > 0 && y < VIEW_HEIGHT_PX;
        if (isOnScreen && !GROUND_TILE_IDS.includes(tileId)) {
          drawFileName(context, getTileSprite(tileId), x, y + 5);
        }
      });
    });
    const exitX = toScreen(map.exit.x, camera.left) + center;
    drawFileName(context, EXIT_SPRITE, exitX, toScreen(map.exit.y, camera.top) + center + 5);
  }
  function drawFigureFileNames(context, frame, camera) {
    for (const enemy of frame.enemies) {
      const x = toScreen(enemy.x, camera.left);
      const y = toScreen(enemy.y, camera.top) + getEnemySize(enemy) / 2 + 12;
      drawFileName(context, getEnemySprite(enemy.enemyId), x, y);
    }
    const playerX = toScreen(frame.playerX, camera.left);
    const playerY = toScreen(frame.playerY, camera.top) + FIGURE_SIZE * TILE_PX / 2 + 33;
    drawFileName(context, getPlayerSprite(frame.activeId), playerX, playerY);
  }
  function drawFileName(context, slot, x, y) {
    if (getSpriteImage(slot.file) === null) {
      drawCenteredText(context, slot.file, x, y, LABEL_FONT);
    }
  }

  // ../j1b-montada/adaptador-leitura.ts
  var janela = window;
  janela.desenharLeitura = (canvas, quadro, efeitos, opcoes = {}) => {
    canvas.width = 960;
    canvas.height = 576;
    const contexto = canvas.getContext("2d", { willReadFrequently: true });
    const mapa = selectExpeditionMapView({ expeditionScene: { mapId: quadro.mapId } });
    const memoria = createDrawMemory();
    memoria.forest.phase = quadro.forest.phase;
    memoria.forest.startedAt = quadro.secondsLeft + 3;
    globalThis.OCULTAR = new Set(opcoes.ocultar ?? []);
    if (contexto !== null && mapa !== null) {
      drawExpedition(contexto, mapa, quadro, efeitos, false, memoria);
    }
  };
  janela.paraEfeitos = toEffects;
})();
/*
 * Acrescentado à mão, só para a medida. No jogo, a 1b não cria mais o aro vermelho de aviso (mapEffects.ts, 'warn').
 * As cenas de cenas.json foram gravadas com o jogo de hoje e já trazem esse aro pronto: aqui ele é tirado delas.
 */
(() => {
  const desenha = window.desenharLeitura;
  const ehAroDeAviso = ({ look }) => look.kind === 'ring' && look.color === '#ff5a3c' && look.radius === 0.6;
  window.desenharLeitura = (canvas, quadro, efeitos, opcoes) =>
    desenha(canvas, quadro, efeitos.filter((efeito) => !ehAroDeAviso(efeito)), opcoes);
})();
