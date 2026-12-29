# Guia de manutenção

Este guia responde a duas perguntas: **o que mudar** e **onde mudar**. Consulte antes de mexer
no código e atualize sempre que criar um arquivo, uma ação ou uma regra nova.

Outros documentos:

- [COMO_TESTAR.md](COMO_TESTAR.md): passo a passo para rodar e testar o jogo.
- [HISTORICO.md](HISTORICO.md): o que mudou em cada etapa e em quais arquivos.
- [SPRITES.md](SPRITES.md): as imagens que faltam no mapa e onde colocar cada uma.
- [README.md](../README.md): visão geral e comandos.

## 1. Arquitetura

### As cinco pastas de `src`

| Pasta | O que tem | Pode importar de |
|---|---|---|
| `src/domain` | Regras de negócio puras: entidades, combate, fórmulas, escalonamento, pactos, amuletos, Rebrota, progresso offline, expedições | `data`, `utils` |
| `src/store` | Estado global (Zustand): o `tick`, o controle do tempo, o salvamento no `localStorage` e os seletores | `domain`, `data`, `utils`, Zustand |
| `src/data` | Datasets estáticos e tipados: inimigos, itens, zonas, amuletos, tabelas de itens, constantes | só os tipos de `domain` |
| `src/components` | Componentes visuais "burros": mostram o que recebem e chamam ações | `store`, `utils`, React, Lucide (ícones) |
| `src/utils` | Funções utilitárias puras: formatadores, sorteio, ids, comparação | nada |

Fora das pastas, `src` só tem `App.tsx`, `main.tsx` e `index.css`. Os testes ficam em `tests/`,
na raiz do projeto.

Fora de `src` também fica `tools/robo/`, o robô de testes da expedição (`npm run robo`, ver
[ROBO_DE_TESTES.md](ROBO_DE_TESTES.md)). Ele pode importar qualquer coisa de `src`, mas `src` nunca
importa nada dele: lógica de robô não entra no jogo. Ele entra no `npm run typecheck` e no lint
(`tsconfig.app.json` inclui `tools`).

### Regras de cada pasta

**`src/domain` é puro.**

- Toda função recebe o que precisa por parâmetro e devolve um valor novo. Nenhuma altera o
  estado que recebeu.
- Não lê o relógio (`Date.now`), não sorteia por conta própria (`Math.random`), não toca no
  navegador (`window`, `document`, `localStorage`) e não escreve no console. O horário e a
  fonte de sorteio entram por parâmetro.
- Não importa React nem Zustand.
- Ação que não é permitida devolve `null`, em vez de lançar erro ou alterar algo.
- `simulation.ts` e `rewards.ts` trabalham, por dentro, em uma cópia privada do estado (o
  `draft`, dentro de `RewardContext`). As funções internas alteram só essa cópia. Por fora,
  `advanceSimulation`, `dealDirectDamage` e `rewardExpeditionBag` são puras. `expeditionScene.ts` faz o
  mesmo com a cena do mapa em `advanceScene`, e `expeditionProjectiles.ts` só altera essa cena de
  trabalho.

**`src/data` só tem dados.**

- Nenhuma função e nenhum cálculo. Para consultar um dado por id, use `src/domain/catalog.ts`.
- Importa de `domain` apenas tipos (`import type`), para tipar os datasets.

**`src/store` só coordena.**

- Pega o estado atual, chama uma função pura do domínio, recebe o estado novo e grava.
- O estado é atualizado de forma imutável: nada é alterado no lugar.
- É a única camada que lê o relógio e o sorteio, e passa os dois para o domínio.
- Exceção única: `src/store/tuning.ts` (ajustes de teste) troca números direto nos objetos de
  `src/data`, a pedido da pessoa, e guarda o valor original de cada um para desfazer.
- Tudo que vem de fora (`localStorage`, código colado) entra como `unknown` e só vira
  `GameState` depois de passar por `sanitizeGameState`.

**`src/components` é burro.**

- Lê a store por seletores de `src/store/selectors.ts` (e `src/store/expeditionSelectors.ts`,
  para a expedição), que já entregam os dados prontos (nomes resolvidos, custos calculados).
  Chama ações da store.
- Não importa `domain` nem `data` e não faz conta de jogo. Só formata texto com `src/utils`.
- **Seletores granulares.** Nunca `useGameStore()` sem seletor. Cada componente lê só o que
  mostra: um valor simples (`useGameStore((store) => store.buyUpgrade)`) ou uma visão de
  `selectors.ts`, que devolve a mesma referência enquanto o conteúdo não muda.
- **Alta frequência fora do React.** O que muda a cada tick (barra de ataque, tempo do chefe)
  não passa por estado nem por seletor de React. O componente usa `LiveMeter`, que escuta a
  store por fora e escreve o `transform` direto no elemento. A transição de CSS suaviza o
  movimento. Números flutuantes e o tranco do inimigo também são feitos direto no elemento.
- **O mapa da expedição é desenhado no canvas.** `ExpeditionCanvas.tsx` lê a store com
  `getState()` a cada quadro do navegador e chama `mapRenderer.ts`. Nada do mapa passa por estado
  do React.
- **No canvas, desenhe uma vez e carimbe.** O chão inteiro (`mapGround.ts`) e cada quadro da
  passada de cada figura (`figurePainter.ts`) são pintados uma vez numa camada de fora e só copiados
  depois. Não gire nem reduza desenho a cada quadro: girar 32 figuras custava 2,4 ms, e carimbar as
  mesmas já giradas custa 0,2 ms. A meta é até 4 ms por quadro com 32 visagens.

**`src/utils` é puro e não depende de ninguém.**

### Regras de código

- **Tipagem estrita.** `any` é proibido. O `tsconfig.app.json` liga `strict` e
  `noUncheckedIndexedAccess`, e o lint tem a regra `typescript/no-explicit-any`.
- **Tipos explícitos** para entidades (`src/domain/types.ts`), estados e ações da store
  (`src/store/types.ts`) e payloads de salvamento (`PersistedSave` e `ExportedSave`, em
  `src/store/saveManager.ts`).
- **JSDoc** (parâmetros, retorno e casos de borda) em: utilitários complexos, algoritmos de
  dano e de progresso offline, e ações críticas da store. Função simples leva um comentário de
  uma linha.

### Quem vigia as regras

`tests/architecture.test.ts` lê os arquivos de `src` e falha se: aparecer uma pasta fora das
cinco, uma camada importar o que não pode, `src/data` tiver função, `src/domain` usar relógio,
sorteio, navegador ou console, `src` importar o robô de testes (`tools/`), ou aparecer `any`. Roda
junto com `npm test`.

`tests/invariants.test.ts` reúne as regras de economia e de Promessas que nunca podem quebrar: a
bolsa nunca se perde, a garantia da clareira, o bônus de conclusão só em `concluida`, o bônus da
Promessa só com o Corpo-Seco vencido, o teto de Rastros pelo pacto, as Raízes (nunca na Promessa
0, só na primeira vez acima do recorde), o recorde e `expeditionRoots` na Rebrota, a clareira
parada durante a expedição (andando, pausada ou numa ausência) e o caminho único da volta. Toda
mudança na volta, no saque, nas Promessas ou na Rebrota tem que passar por ele.

## 2. O caminho de um tick

O jogo tem duas partes, e o tick anda com uma de cada vez:

- **Clareira**: o combate por estágios, com o jogo aberto ou fechado. Só rende com a comitiva
  na clareira, ou seja, sem expedição em andamento.
- **Expedição**: a parte ativa. Só existe enquanto há uma em andamento (campo `expedition` do
  estado salvo). Enquanto ela existe, a clareira fica parada, inclusive com a expedição pausada.
  Na volta, a garantia da clareira paga pelo menos o que a clareira teria rendido no tempo
  andado (`src/domain/expeditionGuarantee.ts`).

### Clareira (todo tick sem expedição)

1. `src/store/gameLoop.ts` chama `tick(Date.now())` a cada 100 ms (16 ms durante a expedição).
2. `tick`, em `src/store/useGameStore.ts`, mede o tempo desde `lastSaveTimestamp`.
3. Até 2 minutos: chama `advanceSimulation` (`src/domain/simulation.ts`), que devolve o estado
   novo, o resumo e os eventos.
4. Mais de 2 minutos: chama `applyOfflineProgress` (`src/domain/offline.ts`), que simula com
   teto e eficiência reduzida e devolve o estado novo e o relatório.
5. A store grava o estado novo. O `persist` do Zustand entrega para `saveManager.ts`, que grava
   no `localStorage` no máximo a cada 5 segundos.
6. Os seletores de `src/store/selectors.ts` montam as visões. Só o componente cuja visão mudou
   de conteúdo é redesenhado.

Uma ação da pessoa (comprar, trocar a comitiva, partir em expedição) passa por `applyInput`, na
store: primeiro roda um `tick` até o instante do clique, depois chama a regra do domínio e grava
o estado que ela devolveu.

### Expedição (por cima da clareira)

As ações e o passo do mapa ficam em `src/store/expeditionSession.ts`. `useGameStore.ts` só junta
essas ações às outras e chama o passo dentro do `tick`.

1. A pessoa parte pela Porteira (`startExpedition`): o estado ganha `expedition` (mapa,
   quem saiu, `team` com a comitiva inteira, e a bolsa vazia) e a sessão ganha a cena (`createExpeditionScene`, em
   `src/domain/expeditionScene.ts`). `src/App.tsx` troca a clareira pela tela da expedição.
2. O teclado (`src/components/hooks/useExpeditionKeyboard.ts`) grava a direção em `moveInput`
   (`setMoveInput`), o pedido de golpe especial em `isSpecialPending` (`triggerSpecial`) e o
   pedido de troca de quem está em campo em `swapPending` (`swapFighter`, teclas 1, 2 e 3).
3. Em cada tick, depois da clareira, `runExpeditionTick`:
   - calcula os números de quem saiu (`getExpeditionFighters`, em `src/domain/expedition.ts`) e
     avança a cena (`advanceScene`), que devolve a cena nova, as visagens derrotadas, os eventos e, se for
     o caso, como a expedição terminou;
   - guarda na bolsa as derrotas e os Rastros das pegadas pegas (`applySceneStep`, em
     `src/domain/expeditionClose.ts`). A bolsa é salva, a cena não.
4. A expedição termina no fim do tempo (`concluida`), quando todos de quem saiu caem (`caiu`), na passagem
   de volta ou no botão (`voltou`), ou numa recarga no meio dela (`interrompida`).
   `endExpedition` chama `closeExpedition` (`src/domain/expeditionClose.ts`), que tira da cena o
   tempo andado, quem caiu, as bênçãos e o chefe, chama `finishExpedition` e grava a linha do
   Diário. `finishExpedition` entrega a bolsa pelo saque próprio do mapa
   (`rewardExpeditionBag`, em `src/domain/expeditionLoot.ts`, com a tabela de
   `src/data/expeditionLoot.ts` e bônus só em `concluida`). A store guarda o relatório em
   `expeditionReport`.

   **Caminho único.** O robô de testes (`tools/robo/runExpedition.ts`) usa as mesmas duas
   funções, `applySceneStep` e `closeExpedition`. Regra nova no passo da bolsa ou na volta entra
   no domínio (`expedition.ts`, `expeditionClose.ts`), nunca só na store ou só no robô: assim o
   robô mede o mesmo jogo da pessoa.
5. `src/components/expedition/ExpeditionCanvas.tsx` desenha a cena a cada quadro do navegador,
   lendo `readSceneFrame` e `selectExpeditionMapView` (`src/store/expeditionSelectors.ts`). Os eventos de `sceneEvents` viram
   números que sobem.

**Revezamento.** A comitiva inteira sai (`expedition.team`), um em campo por vez. A cena guarda
o time em `team` (vida, vida máxima, recarga do especial e se caiu, de cada um), quem está em
campo em `activeIndex` e a recarga da troca em `swapCooldown`. Os campos `playerHp`,
`playerMaxHp`, `specialCooldown` e `specialCooldownTotal` do topo da cena são os de quem está em
campo: é com eles que o passo trabalha. Ao trocar, quem sai de campo é guardado em `team` e quem
entra é copiado para o topo; no fim de `advanceScene`, `team[activeIndex]` é posto em dia. As
regras ficam em `src/domain/expeditionTeam.ts`:

- Troca pela posição (tecla 1 é a posição 0), uma a cada `swapCooldownSeconds`. Troca para quem
  caiu, para quem já está em campo ou na recarga é ignorada. Quem entra começa com a barra do
  golpe comum vazia.
- O golpe especial de quem espera a vez continua recarregando (`updateBench`).
- Quem cai fica fora até o fim (`isDown`), e o próximo de pé entra sozinho, com
  `fallInvulnerableSeconds` sem levar golpe. A expedição só termina em `caiu` quando todos caem.
- O nível de partida sai da média do dano de quem saiu (`getTeamBaseLevel`) e a encostada, da
  média da vida (`contactBaseHp`, de `getTeamContactHp`), os dois em `expeditionScaling.ts`.
- `advanceScene` recebe os números de quem saiu na mesma ordem de `team`. Quem está em campo é
  `fighters[activeIndex]`.
- O relatório da volta guarda quem saiu e quem caiu (`team` e `fallen`, de `getFallenIds`).

**Pausa.** Com `isExpeditionPaused` (campo de sessão, não salvo), `runExpeditionTick` não anda
com a cena: tempo, ondas, recargas, visagens e projéteis param, e a clareira também. Pausa ao
esconder a aba e ao trocar de janela (`src/store/gameLoop.ts`), por P, Esc ou o botão de pausa e
numa ausência com a cena ainda na memória (`holdExpeditionDuringAbsence`). Parada, a tela mostra os
detalhes (`src/components/forest/DetailsSheet.tsx`). Só continua pela pessoa, com P, Esc ou
"Continuar", que chamam `resumeExpedition`. Durante a pausa, a direção e o golpe especial pedidos são ignorados.

**Bênçãos.** Cada visagem derrotada enche a barra de bênção (`blessingKills`, na cena). A
bênção número n (contando de 0) pede `blessingKillsFirst + n × blessingKillsStep` visagens.
Cheia, a cena sorteia `blessingOptions` bênçãos (`blessingOffer`) e para de andar: com
`blessingOffer` diferente de null, `advanceScene` devolve a mesma cena, sem passar o tempo. A
pessoa escolhe pelas teclas 1, 2 e 3 (`useExpeditionKeyboard.ts`, que só chama `chooseBlessing`
com a escolha aberta) ou por um clique no cartão (`BlessingChoice.tsx`); a ação
`chooseBlessing` (`expeditionSession.ts`) chama a regra pura de mesmo nome. Pausada, a escolha
some e não pode ser feita. As regras ficam em `src/domain/expeditionBlessings.ts`:

- Dois tipos (`src/data/blessings.ts`). Da comitiva (`encantadoId` null): mudam os modificadores
  da partida. A cena guarda o preparo em `baseModifiers` e as bênçãos em `blessings` (id -> vezes),
  e `modifiers` é refeito a cada escolha (`getBlessedModifiers`). De encantado: fortalecem o golpe
  especial do dono, seja quem estiver em campo (`getSpecialPower` e `getSpecialCooldownFactor`,
  lidos por `castSpecial`).
- O sorteio deixa de fora as que chegaram ao máximo, as de encantado cujo dono não saiu ou caiu, e
  as que pedem pegadas quando não há mais pegada a pegar. No máximo uma de encantado por escolha.
- As bênçãos somem no fim da partida. O relatório da volta guarda quais foram (`blessings`).
- Decisão e números de partida: documento `claude/design-bencaos.md`, no projeto.

**Jeito das visagens e chefe do fim.** A perseguição, o passeio e a encostada ficam em
`src/domain/expeditionEnemies.ts`, que também aplica o jeito de cada visagem
(`src/data/enemyBehaviors.ts`):

- A pista se espalha: a distância em que uma visagem comum persegue começa em `enemyAggroRange`
  (9 ladrilhos) e cresce `enemyAggroRangePerMinute` (4) por minuto de partida, sem degraus. A
  conta é uma só, `getAggroRange(elapsedSeconds)`. Quem tem a pista sai de `hasTrail`, usada pelo motor e pelo robô
  (`tools/robo/sceneReader.ts`). O chefe persegue de qualquer distância, e quem está chegando por uma beira da
  tela (`isArriving`) também.
- Caminho: com linha livre para o corpo inteiro (`hasClearWalk`), a visagem vai reto. Sem ela, `getChasePoint`
  (`src/domain/expeditionPaths.ts`) dá o ponto para onde contornar. É uma busca em largura a partir do ladrilho da
  personagem, a mesma para todas, guardada por mapa e ladrilho. Ela não entra na cena nem no salvamento, e o
  resultado não depende de estar guardada. Mudou a forma de um mapa (`layout`) com o jogo aberto? Só vale recarregando.
- Empurrão (`src/domain/expeditionCrowd.ts`): depois que todas andaram, quem está a menos de `enemyPushGap` (0,8) de
  outra se afasta. Quem está mais perto da personagem recua pouco, e quem vem atrás, o resto. O Corpo-Seco e quem avisa
  a investida não saem do lugar. Quem corre na investida atravessa, e quem some não ocupa lugar. Não usa sorteio. Num
  teste que precisa de visagens paradas, ponha umas a 1 ladrilho das outras.
- Duelo (`src/domain/expeditionDuel.ts`, números em `src/data/duel.ts`): 6 segundos antes da hora do Corpo-Seco o galo
  canta e as visagens vão embora. Depois são até 60 segundos só com ele, um golpe por vez: perto, a varrida; no meio, a
  investida (`expeditionEnemies.ts`); longe, as raízes, da Promessa 1 em diante. A investida que bate em árvore de
  dentro do mapa deixa ele tonto. O golpe de trás do Curupira
  dá a volta e vai nele (`turnToBoss`). Tudo fica em `scene.duel`, que nunca é salvo. Se ele cai, a bolsa rende `DUEL.winBonus`
  a mais (`duelWon`, em `finishExpedition`). Se o tempo acaba, `bossState` vira `gone`. Num teste sem o Duelo, monte a cena com `bossState: 'present'` ou `'defeated'`.
- Ondas (`src/domain/expeditionWaves.ts`): a de sempre põe uma visagem a cada intervalo, em qualquer lugar longe da
  personagem. Com menos à vista que `getMinOnScreen`, a próxima vem em `waveThinSpawnSeconds`, por uma beira da tela.
  Quem ainda vem de fora não conta como à vista, e nunca vem mais gente ao mesmo tempo que o próprio mínimo.
  Isso vale na virada (com a visagem dela, `pickArrivalId`), e não vale no respiro nem com o Corpo-Seco já chegado.
  Num teste que não quer ninguém nascendo, `spawnTimer` alto não basta: use `bossState: 'defeated'`.
- `blink` (Visagem da Neblina): com a personagem até `triggerRange` (9 ladrilhos, que não
  cresce), sorteia o ponto de reaparecer perto de onde a personagem está naquele instante, guarda
  em `SceneEnemy.reappearAt` e some por um instante (desenhada transparente, sem bater). O ponto
  não muda se a personagem andar: a visagem reaparece nele, e quem estiver em cima leva a
  encostada na hora. Perdeu a pista no meio do aviso: o ponto some junto (`null`). Vai só na cena,
  nunca no salvamento.
- `charge` (Vulto da Capoeira e o Corpo-Seco): para com um "!" em cima (`behaviorPhase`
  "windup") e investe em linha reta ("dash") para onde a personagem estava no fim do aviso.
- `mud` (Assombro do Brejo): deixa poças de lama (`scene.mudPools`); dentro delas a personagem
  anda mais devagar (`getTerrainSpeedMultiplier`, lido por `movePlayer`).
- Sem a pista (Pés virados), o aviso e a investida param. Lenta (Assobio), tudo fica mais lento.
- Chefe: chega pelo Duelo. Seis segundos antes da hora dele o galo canta, e `src/domain/expeditionDuel.ts` o põe no mapa
  (`isBoss`), inteiro à vista e longe da personagem. Todo golpe da comitiva nele leva o dano contra chefes (`ExpeditionFighter.bossDamage`, que vem de
  `Modifiers.bossDamage`), num lugar só: `damageEnemy` do contexto da cena. A Mula usa `scorchEnemy`, sem o bônus.
  Ele persegue sempre, não conta no teto de visagens e, vencido, marca
  `bossState` "defeated". Na bolsa, rende com as fórmulas de chefe, solta as quedas dele e um
  amuleto garantido (`grantExpeditionKill`, em `expeditionLoot.ts`). O relatório guarda
  `bossDefeated`.

**Viradas da mata.** Até quatro vezes por partida a onda para e a mata muda (`docs/expedicao-variada.md`). Os
números ficam em `src/data/forestTurns.ts`, e o estado, em `scene.forest`:

- `src/domain/expeditionForest.ts` sorteia a ordem na montagem da cena e cuida das fases: `none` (a onda de
  sempre), `breath` (o galo cantou, nada nasce, e quem a tela não mostra se recolhe em `forest.retreated`) e
  `turn` (a virada está no mapa).
- `src/domain/expeditionForestTurns.ts` tem uma regra por virada em `TURN_RULES`: o que chega (`arrive`), o
  passo (`update`) e o fim (`leave`). A Mula sem cabeça fica em `src/domain/expeditionMule.ts`: é um perigo do
  mapa, não uma visagem.
- Prêmios: em toda virada, menos na Botija, acendem dois tocos (`src/domain/expeditionStumps.ts`,
  `forest.stumps`). O círculo (`reach`) pede chão livre (`minOpenShare`), e as folgas `exitGap`, `laneGap` e `pairGap`
  contam da beira dele: mudou o alcance, elas acompanham. Na Botija, uma luz foge da personagem (`src/domain/expeditionBotija.ts`, `forest.botija`).
  `forest.prizes` conta os que foram pegos e vai para a linha do Diário.
- A bênção de prêmio passa por `grantBlessingChoice` (`expeditionBlessings.ts`): abre a mesma escolha, mas
  `chooseBlessing` não desconta a barra (`forest.isGiftOffer`). Com outra escolha aberta, ela espera em
  `forest.giftsWaiting`.
- A tela lê tudo pronto em `frame.forest` (`src/store/forestSelectors.ts`). Quem pinta: a luz, o nome e a névoa
  em `forestDrawing.ts`; as faixas no chão em `dangerLanes.ts`; a Mula em `muleDrawing.ts`; e a lama em
  `mudDrawing.ts`; os tocos em `stumpDrawing.ts`; e a Botija em `botijaDrawing.ts`, todos em
  `src/components/expedition/`. Risco no chão, em 45 graus e em cor de terra, quer dizer sempre a mesma coisa: saia
  daqui. Aberto ainda mira, fechado já vem: a forma avisa, e não a cor. A terra que escurece é o tempo que
  falta. Verde-claro no chão é o contrário: chegue perto. Todo risco fica por baixo das figuras, e o prêmio que
  está em cima de um fica por baixo dele (`tests/prizeScreen.test.ts` e `tests/groundMarks.test.ts` conferem).

**Laços.** Rastros juntados depois do pacto apertam o laço com o encantado. O total fica em
`OwnedEncantado.bond` (no salvamento desde o começo, e que fica na Rebrota). As regras estão em
`src/domain/bonds.ts`, os números e as quadras em `src/data/bonds.ts`:

- Na expedição, quando não há mais pegada de pacto a surgir (`trailTargets` sem `remaining`), a
  cena faz surgir pegadas de laço (`SceneFootprint.encantadoId` null), se `bondFootprints` estiver
  ligado (`getSceneSetup` liga quando alguém sai). Pegar uma dá o Rastro de laço a quem está em
  campo naquele instante (`collectNearbyFootprints`, em `expeditionFootprints.ts`): o passo devolve
  `bonds`, a store guarda em `expedition.bonds` (`addBondsToLoot`) e a volta soma no `bond` de
  cada um (`grantBondTrails`, chamado por `finishExpedition`).
- Nível: total de `costPerLevel × n × (n + 1) ÷ 2` (`getBondLevel`). Bônus pessoal de dano por
  nível entra em `getAttackDamage` (parâmetro `bond`). Bônus de origem do último marco entra em
  `getModifiers` (`sumBondOriginBonuses`), no atributo da sinergia da origem, para todos os
  conquistados, mesmo fora da comitiva.
- A clareira não dá Rastro de laço. Decisões no documento `claude/design-lacos.md`, no projeto.

O golpe comum da expedição é um projétil que voa pelo mapa (`projectiles`, na cena). Ele sai
sozinho na visagem mais perto e para na primeira que acerta. Os projéteis somem ao bater em árvore
ou água, ou depois da distância máxima.

Cada encantado bate do seu jeito (`src/data/attacks.ts`, aplicado por `src/domain/expeditionAttacks.ts`):
o alvo leva o golpe inteiro, e o que o jeito acerta a mais leva `extraShare` dele. `launchAttack` solta o golpe
(o Curupira ganha um projétil a mais, com `isExtra`), e `hitWithAttack` cuida do acerto: atravessar (Saci),
respingar (Iara), pular (Caipora) e queimar (Boitatá). O dano sai nos eventos `hit` de sempre, e os eventos
`splash`, `bounce` e `ignite` só dizem à tela o que desenhar. A clareira não passa por aqui.

O golpe especial (espaço) é o de quem está em campo. Cada encantado tem o seu em
`src/data/specials.ts`, como uma lista de efeitos (`SpecialEffect`, em `src/domain/types.ts`):
projétil que atravessa e pode queimar (Boitatá), empurrão em volta (Saci), tempo sem levar golpe
(Saci), visagens sem a pista (Curupira), visagens lentas (Caipora), cura (Iara) e pegada na hora
(Caipora). Quem aplica cada efeito é `src/domain/expeditionSpecials.ts`, que também faz andar os
estados das visagens (`slowSeconds`, `confusedSeconds`, `burnSeconds`) a cada passo. Sem a pista,
a visagem passeia em vez de perseguir e não bate. Lenta, faz tudo mais devagar. A queimadura bate
a cada meio segundo. O dano dos efeitos conta sobre o dano do golpe comum, e a Brasa no bornal
multiplica por cima. A recarga é a do golpe (`cooldownSeconds`) vezes a do preparo, e a cena
guarda a recarga inteira em `specialCooldownTotal`, para a barra. Um encantado sem golpe nos dados
solta o projétil padrão, com `specialDamageMultiplier` e `specialCooldownSeconds` de
`src/data/balance.ts`.

Para criar um efeito novo: some o tipo em `SpecialEffect`, o caso em `applyEffect`
(`expeditionSpecials.ts`) e, se ele deixar um estado na visagem, o campo em `SceneEnemy`, o passo
em `updateEnemyStatus`, o valor inicial em `createSceneEnemy` (`expeditionEnemies.ts`) e o sinal na tela
(`SceneEnemyFrame` e, em `mapRenderer.ts`, `getEnemyTint` para cor ou `drawEnemySigns` para um sinal
em cima).

## 3. Quero mudar... onde eu mexo?

### Conteúdo e balanceamento (`src/data`)

| Quero mudar | Arquivo |
|---|---|
| Ritmo geral: vida, Patacas e XP por estágio, crítico, dano por nível | `src/data/balance.ts` |
| Teto e eficiência do progresso offline, limite que conta como ausência | `src/data/balance.ts` |
| Intervalo do tick e intervalo de gravação | `src/data/balance.ts` |
| Tamanho da comitiva | `src/data/balance.ts` |
| Duração do dia e do ciclo da lua | `src/data/balance.ts` |
| Tempo da expedição e bônus de quem aguenta até o fim | `src/data/balance.ts`, `expeditionDurationSeconds` e `expeditionCompletionBonus` |
| Saque a mais por encantado a mais que saiu (fator do time) | `src/data/balance.ts`, `expeditionTeamLootBonus`; conta em `src/domain/expeditionLoot.ts`, `getTeamLootFactor` |
| Quanto da subida de nível das ondas conta no saque da bolsa (nível do saque) | `src/data/balance.ts`, `expeditionWaveLootLevelShare`; conta em `src/domain/expeditionLoot.ts`, `getExpeditionLootLevel` |
| Regra de volume: a partir de que visagem da bolsa o saque cai à metade (0 desliga) | `src/data/balance.ts`, `expeditionLootVolumeKills`; conta em `src/domain/expeditionLoot.ts`, `getVolumeLootFactor` |
| Encostada a mais por encantado a mais que saiu: valor geral e o de cada mapa | `src/data/balance.ts`, `enemyContactTeamBonus`; `src/data/world.ts`, `contactTeamBonus` do mapa; conta em `src/domain/expeditionScaling.ts`, `getTeamContactFactor` |
| Personagem na expedição: velocidade, vida, alcance, golpe especial padrão | `src/data/balance.ts`, bloco "Expedições: personagem" |
| Golpe especial de cada encantado: nome, texto, recarga, dano, raio, duração dos efeitos | `src/data/specials.ts`, `SPECIALS` |
| Quantos golpes uma visagem aguenta no nível de partida (a escala da expedição) | `src/data/balance.ts`, `expeditionHitsPerEnemy` |
| Projéteis: velocidade, tamanho e distância máxima (comum e especial) | `src/data/balance.ts`, bloco "Expedições: projéteis" |
| Visagens na expedição: perseguição, encostada, dano (fração da vida e crescimento), passeio, distância ao nascer | `src/data/balance.ts`, bloco "Expedições: visagens" |
| Pegadas: intervalo, quantas no chão, chance na visagem derrotada, distância para pegar e para surgir; quanto a clareira ainda dá de Rastro (`clearingTrailMultiplier`) | `src/data/balance.ts`, bloco "Expedições: pegadas de Rastro" |
| Ondas: visagens no começo, teto, ritmo de chegada, nível subindo com o tempo | `src/data/balance.ts`, bloco "Expedições: ondas" |
| Mínimo de visagens na tela: quantas, quanto cresce, de quanto em quanto nascem e por onde entram | `src/data/balance.ts`, `waveMinOnScreen...`, `waveThinSpawnSeconds`, `waveEdgeDepth` e `waveAheadChance` |
| Desenho de um mapa, bônus de nível (`levelBonus`), visagens que aparecem, início e passagem de volta | `src/data/world.ts`, `EXPEDITION_MAPS` |
| Traço de um mapa: a frase da Porteira (`trait`) e o que ele muda em toda partida (`modifiers`, com os nomes de `RunModifiers`; a Beira tem `footprintRate`) | `src/data/world.ts`, `EXPEDITION_MAPS` |
| Saque de um mapa: Patacas e XP por visagem, Oferendas que caem, chance de amuleto | `src/data/expeditionLoot.ts`, `EXPEDITION_LOOT` |
| Preparos antes de partir: nome, texto, custo em Oferendas e o que mudam (`modifiers` na partida, `bagMultiplier` nas Patacas e no XP da bolsa) | `src/data/expeditionPreparations.ts`, `EXPEDITION_PREPARATIONS` |
| Laços: custo por nível, dano por nível, marcos (título, bônus de origem), títulos no feminino e as quadras de cada marco | `src/data/bonds.ts` |
| Jeito de cada visagem na expedição (sumir, investir, lama): tempos, distâncias, velocidade, poças | `src/data/enemyBehaviors.ts`, `ENEMY_BEHAVIORS` |
| Viradas da mata: horas, respiro, duração, quantas chegam e os números de cada uma | `src/data/forestTurns.ts`, `FOREST_TURNS` |
| Tocos (distância, tamanho do círculo, chão livre, folgas, tempo para encher, cura) e Botija (velocidade, distância para pegar) | `src/data/forestTurns.ts`, `stumps` e `botija` |
| Jeito do golpe comum de cada encantado na expedição: nome, frase, alcance e quanto vale o extra | `src/data/attacks.ts`, `ATTACKS` |
| Chefe do fim da expedição: quando chega, vida, encostada, velocidade | `src/data/balance.ts`, bloco "Expedições: o chefe do fim" |
| Promessas: âncora de nível de cada mapa, passo por Promessa, agravos (e a força de cada um), chegada do Corpo-Seco por Promessa, bônus de saque, Raízes da primeira vitória | `src/data/promises.ts`, `PROMISES` |
| Promessa liberada pelo nível de quem sai (`unlockLevelsBelow`) e em qual o seletor abre (`openLevelsAbove`) | `src/data/promises.ts`; contas em `src/domain/expeditionPromises.ts`, `getUnlockedPromise` e `getOpeningPromise` |
| Raízes de Promessa fácil: a partir de quantos níveis abaixo (`easyRootsLevelsBelow`) e que parte rende (`easyRootsShare`) | `src/data/promises.ts`; conta em `src/domain/expeditionPromises.ts`, `getPromiseRootsGain` |
| De que distância as visagens perseguem no começo e quanto isso cresce por minuto | `src/data/balance.ts`, `enemyAggroRange` e `enemyAggroRangePerMinute`; conta em `src/domain/expeditionEnemies.ts`, `getAggroRange` |
| Bênçãos: nome, textos (da carta e dos detalhes), dono, peso no sorteio, máximo de vezes e efeito | `src/data/blessings.ts`, `BLESSINGS` |
| O número escrito na carta e nos detalhes da bênção, que sai do efeito | `src/store/blessingSelectors.ts` |
| Ritmo das bênçãos (visagens por bênção) e quantas aparecem em cada escolha | `src/data/balance.ts`, bloco "Expedições: bênçãos" |
| Tipos de ladrilho: símbolo no desenho e se dá para passar | `src/data/world.ts`, `TILES` |
| Ataque, velocidade, origem, raridade, quadra ou pacto de um encantado | `src/data/encantados.ts` |
| Vida, Patacas, XP ou itens que uma visagem ou chefe deixa cair | `src/data/enemies.ts` |
| Nome e descrição de uma Oferenda | `src/data/items.ts` |
| Custo, bônus ou nível máximo de uma melhoria | `src/data/upgrades.ts` |
| Bônus de uma sinergia de origem | `src/data/synergies.ts` |
| Dom de um encantado (nome, texto, o que aumenta e quanto) | `src/data/gifts.ts`, `GIFTS` |
| Estágios de uma zona, inimigos, chefe, tempo do chefe, visagens até o chefe | `src/data/zones.ts` |
| Chance de Rastro de um encantado e em que hora ele aparece | `src/data/zones.ts` |
| Tipos de amuleto: nome, descrição, atributo principal e bônus base | `src/data/amulets.ts`, `AMULET_BASES` |
| Raridades de amuleto: peso no sorteio, força, bônus secundários, entalhe máximo, valor de desmanche | `src/data/amulets.ts`, `AMULET_RARITIES` |
| Chance de amuleto por chefe e por visagem, tamanho da mochila | `src/data/balance.ts`, constantes `amulet...` |
| Custo e ganho do entalhe, devolução no desmanche, ganho por estágio | `src/data/balance.ts`, constantes `carve...`, `salvage...` e `amulet...` |
| Nós do juazeiro: efeito por nível, nível máximo e custo | `src/data/juazeiro.ts`, `JUAZEIRO_NODES` |
| Nome e descrição dos galhos do juazeiro | `src/data/juazeiro.ts`, `JUAZEIRO_BRANCHES` |
| Raízes por estágio, bônus por Raiz, estágio da primeira Rebrota, mínimo de Raízes, margem do atalho, Patacas da bolsa herdada | `src/data/balance.ts`, constantes `roots...`, `rebrota...` e `startGoldKills` |

### Regras (`src/domain`)

| Quero mudar | Arquivo |
|---|---|
| O formato de uma entidade, do estado ou de um evento | `src/domain/types.ts` |
| Consulta de um dado por id, zona de um estágio | `src/domain/catalog.ts` |
| Uma fórmula (vida, Patacas, XP, dano, custo, Raízes) | `src/domain/formulas.ts` |
| Ordem dos golpes, derrota, chamada do chefe, fim do tempo do chefe | `src/domain/simulation.ts` |
| O que um inimigo derrotado entrega (Patacas, XP, itens, Rastros) | `src/domain/rewards.ts`, `grantKillRewards` |
| Uma peça de recompensa sozinha (Patacas, XP e nível, Oferenda, Rastro, amuleto) | `src/domain/rewards.ts`, bloco "Peças de recompensa" |
| Dano direto fora do ritmo dos ataques (clique, teste) | `src/domain/simulation.ts`, `dealDirectDamage` |
| Regras das ações da pessoa: comitiva, compra de melhoria, chefe, troca de estágio | `src/domain/actions.ts` |
| Como melhorias, sinergias, dons, amuletos e Raízes se combinam | `src/domain/modifiers.ts` |
| Sorteio da queda e geração dos atributos de um amuleto | `src/domain/amulets.ts`, bloco "Queda" |
| O que acontece com o amuleto que cai (mochila cheia, desmanche automático) | `src/domain/amulets.ts`, `receiveAmulet` |
| Regras de vestir, tirar, desmanchar e entalhar | `src/domain/amulets.ts` |
| Em que momento do combate o amuleto cai | `src/domain/rewards.ts`, `rollAmulet` (chamado por `grantKillRewards`) |
| Quanto a Rebrota rende, quando libera, quando o juazeiro aparece | `src/domain/rebrota.ts`, blocos 1 e 2 |
| O que fica e o que volta ao começo na Rebrota, atalho e bolsa herdada | `src/domain/rebrota.ts`, `performRebrota` |
| Compra automática de melhorias (como escolhe o que comprar) | `src/domain/rebrota.ts`, `autoBuyUpgrades` |
| Em que momento a compra automática roda | `src/domain/rewards.ts`, `runAutoBuy` |
| Custo dos nós, Raízes livres e compra de um nó | `src/domain/juazeiro.ts`, blocos 1 e 2 |
| Como o juazeiro muda tempo do chefe, mochila e ausência | `src/domain/juazeiro.ts`, bloco "Regras que dependem do juazeiro" |
| Dia, noite e fases da lua | `src/domain/clock.ts` |
| O que um pacto exige e o que acontece ao fechar | `src/domain/pact.ts` |
| Laços: nível, marcos, quadras liberadas, bônus pessoal e de origem, entrega dos Rastros de laço | `src/domain/bonds.ts` |
| Visagens na expedição: passear, perseguir, bater, jeito de cada uma, poças de lama e o chefe do fim | `src/domain/expeditionEnemies.ts` |
| Caminho das visagens até a personagem, contornando árvore e água | `src/domain/expeditionPaths.ts`, `getChasePoint` |
| Espaço entre as visagens: quem empurra, quem não sai do lugar | `src/domain/expeditionCrowd.ts`, `separateEnemies` |
| Duelo com o Corpo-Seco: a passagem, os golpes, o tonto e o prêmio | `src/domain/expeditionDuel.ts`, números em `src/data/duel.ts` |
| Ondas, mínimo de visagens na tela e onde cada uma nasce | `src/domain/expeditionWaves.ts` |
| Viradas da mata: horas, respiro, quem se recolhe e quantas voltam | `src/domain/expeditionForest.ts` |
| O que cada virada traz e o que acontece enquanto ela dura | `src/domain/expeditionForestTurns.ts`, `TURN_RULES` |
| Mula sem cabeça: a faixa, as passadas e quem ela queima | `src/domain/expeditionMule.ts` |
| Tocos: onde acendem, encher, pagar e apagar | `src/domain/expeditionStumps.ts` |
| Botija: onde aparece, para onde foge, ser pega ou perdida | `src/domain/expeditionBotija.ts` |
| Bênção de prêmio, que não mexe na barra | `src/domain/expeditionBlessings.ts`, `grantBlessingChoice` |
| O que o golpe comum de cada encantado faz a mais (atravessar, sair para trás, respingar, pular, queimar) | `src/domain/expeditionAttacks.ts` |
| Cálculo do progresso offline e junção de relatórios | `src/domain/offline.ts` |
| Estado de um jogo novo, combate contra visagem ou chefe | `src/domain/state.ts` |
| Mapa, ladrilho de uma coluna e linha, tamanho do mapa, zona por id | `src/domain/catalog.ts` |
| Vida da personagem na expedição | `src/domain/formulas.ts`, `getExpeditionMaxHp` |
| Nível de partida pela média do dano de quem sai, nível de cada mapa e das ondas, dano da encostada | `src/domain/expeditionScaling.ts` |
| Revezamento: trocar quem está em campo, recarga das trocas, quem cai e quem entra no lugar | `src/domain/expeditionTeam.ts` |
| Tempo entre trocas e tempo sem levar golpe de quem entra no lugar de quem caiu | `src/data/balance.ts`, `swapCooldownSeconds` e `fallInvulnerableSeconds` |
| Teclas da troca (1, 2 e 3) | `src/components/hooks/useExpeditionKeyboard.ts`, `SWAP_KEYS` |
| Rostos de quem saiu, vida e medalha do golpe, por cima do mapa | `src/components/forest/BodySigns.tsx` |
| Movimento e colisão da personagem, passagem de volta | `src/domain/expeditionScene.ts`, bloco "Personagem" |
| Quando o projétil comum e o especial saem, e para onde | `src/domain/expeditionScene.ts`, bloco "Golpes" |
| O que cada efeito de golpe especial faz; lentidão, falta de pista e queimadura das visagens | `src/domain/expeditionSpecials.ts` |
| O que acontece com a visagem acertada (dano, derrota, bolsa) | `src/domain/expeditionScene.ts`, `damageEnemy` |
| Dano contra chefes no Corpo-Seco | `src/domain/expeditionScene.ts`, `getBossDamage`; o valor sai de `getExpeditionFighters` (`expedition.ts`) |
| Voo do projétil, acerto, atravessar visagens e fim (parede ou distância) | `src/domain/expeditionProjectiles.ts` |
| Colisão com árvore e água, distâncias, ladrilhos livres para nascer | `src/domain/sceneGeometry.ts` |
| Pegadas de Rastro: quando surgem, onde, de quem, como são pegas, pegada da visagem derrotada | `src/domain/expeditionFootprints.ts` |
| De quem as pegadas podem ser num mapa e quantas faltam (zona, hora, pacto, bolsa) | `src/domain/expedition.ts`, `getTrailTargets` |
| O que a cena recebe para começar (mapa, quem sai, pegadas, chance de Rastro, modificadores) | `src/domain/expedition.ts`, `getSceneSetup` |
| Modificadores da partida (mapa, preparo e bênçãos; esquiva depois), pagar e conferir o preparo | `src/domain/expeditionModifiers.ts` (`getRunModifiers(preparationId, mapId)`) |
| Bônus do preparo na bolsa (Favo no toco), junto com o da Promessa | `src/domain/expeditionModifiers.ts`, `getPreparationBagMultiplier`; aplicado em `finishExpedition` (`src/domain/expedition.ts`) |
| Promessas: nível fixo, agravos acumulados, hora do Corpo-Seco, bônus de saque, Raízes, recorde do mapa e Promessa liberada | `src/domain/expeditionPromises.ts` (dados em `src/data/promises.ts`) |
| Promessa na partida e na volta (bônus só com o Corpo-Seco vencido, recorde e Raízes guardadas) | `src/domain/expedition.ts`, `startExpedition`, `getSceneSetup` e `finishExpedition` (chama `settlePromise`) |
| Nível de partida de quem sai (libera Promessa e decide as Raízes) | `src/domain/expedition.ts`, `getStartLevel`; na volta vale o da cena (`scene.baseLevel`), e não o de depois do XP |
| Raízes da expedição somadas na Rebrota (a soma arredonda para baixo; `expeditionRoots` aceita 2 casas decimais) | `src/domain/rebrota.ts`, `getRebrotaTotalGain` e `performRebrota` |
| Barra de bênção, sorteio, escolha e força dos golpes pelas bênçãos de encantado | `src/domain/expeditionBlessings.ts` |
| Partir com preparo (paga as Oferendas) | `src/domain/expedition.ts`, `startExpedition` |
| Quem entra em campo primeiro (pôr um encantado em primeiro na comitiva) | `src/domain/actions.ts`, `setPartyLeader`; rostos em `places/GatePlace.tsx`, `LeaderPicker` |
| Clareira parada durante a expedição (o que o tick anda) | `src/store/useGameStore.ts`, `tick`; `src/store/expeditionSession.ts`, `runExpeditionTick` e `holdExpeditionDuringAbsence` |
| Garantia da clareira: quanto a clareira teria rendido | `src/domain/expeditionGuarantee.ts`, `getClearingReference` |
| Garantia da clareira: pagar a diferença na volta | `src/domain/expeditionLoot.ts`, `payGuarantee` (chamado por `rewardExpeditionBag`) |
| Tempo de expedição andado, salvo para a garantia numa recarga | `ExpeditionState.activeSeconds`, gravado em `runExpeditionTick` |
| Comparação com a clareira e a garantia na janela da volta | `src/components/modals/ExpeditionReportModal.tsx`, `describeComparison` |
| Entrega dos Rastros da bolsa na volta (sem passar do pacto) | `src/domain/expeditionLoot.ts`, `rewardExpeditionBag` |
| Ordem das coisas em cada passo e quando a expedição acaba | `src/domain/expeditionScene.ts`, `runStep` |
| Quem sai em expedição e com que números | `src/domain/expedition.ts`, `getExpeditionFighters` (o primeiro em `getExpeditionFighter`) |
| Quando dá para partir | `src/domain/expedition.ts`, `canStartExpedition` e `startExpedition` |
| Como a bolsa junta as visagens | `src/domain/expedition.ts`, `addKillsToLoot` |
| O passo da cena na bolsa e o fechamento da expedição (o que sai da cena, entrega e linha do Diário), usados pela store e pelo robô | `src/domain/expeditionClose.ts`, `applySceneStep` e `closeExpedition` |
| O que a volta recebe além do desfecho e do tempo (instante, sorteio, quem caiu, bênçãos, chefe) | `src/domain/expedition.ts`, `FinishOptions` |
| O bônus de quem aguenta até o fim | `src/domain/expedition.ts`, `finishExpedition` |
| O que cada visagem da bolsa rende (ordem das peças de recompensa) | `src/domain/expeditionLoot.ts`, `rewardExpeditionBag` |
| Diário de Expedições: o que cada linha guarda, quantas linhas ficam, colunas do CSV e formato do JSON | `src/domain/expeditionLog.ts` (tipo `ExpeditionLogEntry` em `src/domain/types.ts`; limite `expeditionLogMaxEntries` em `src/data/balance.ts`) |

### Estado, ações e salvamento (`src/store`)

| Quero mudar | Arquivo |
|---|---|
| Lista de ações da store, campos de sessão, tipos de retorno | `src/store/types.ts` |
| O que o `tick` faz e quando conta como ausência | `src/store/useGameStore.ts`, bloco "Ações de simulação" |
| Partir, voltar, direção e golpe especial | `src/store/expeditionSession.ts`, bloco "Ações de expedição" |
| O passo da expedição dentro do tick e a entrega da bolsa | `src/store/expeditionSession.ts`, `runExpeditionTick` e `endExpedition` |
| Gravar a linha do Diário de Expedições na volta (em qualquer desfecho) | `src/store/expeditionSession.ts`, `endExpedition` (chama `closeExpedition`, que chama `logFinishedExpedition`) |
| Diário de Expedições pronto para a tela e texto para baixar (CSV, JSON) | `src/store/expeditionLogSelectors.ts` |
| Conferência do Diário de Expedições de um salvamento ou de um arquivo exportado (versões 1, 2 e 3) | `src/store/saveExpedition.ts`, `sanitizeExpeditionLog` |
| Contar golpes levados, trocas e especiais na cena | `src/domain/types.ts`, `SceneStats`; `src/domain/expeditionEnemies.ts` (`touchPlayer`), `expeditionTeam.ts` (`swapTo`), `expeditionSpecials.ts` (`castSpecial`) |
| O que a linha do Diário tira da cena (níveis e contadores) | `src/domain/expeditionClose.ts`, `readSceneMeasures` |
| Contar as pausas da expedição | `src/store/expeditionSession.ts`, `pauseExpedition` e `holdExpeditionDuringAbsence` (`expeditionPauses`) |
| Havia ajuste de teste ativo na partida (`tuned`) | `src/store/tuning.ts`, `startTuningWatch` e `wasTuned` |
| Versão do jogo gravada no Diário | `vite.config.ts` (`__GAME_VERSION__`), `src/utils/version.ts`; no robô, `tools/robo/version.ts` |
| Pausar e continuar a expedição | `src/store/expeditionSession.ts`, `pauseExpedition` e `resumeExpedition` |
| O que acontece com a expedição numa ausência (pausa ou "interrompida") | `src/store/expeditionSession.ts`, `holdExpeditionDuringAbsence` |
| Gravar o estado novo, aplicar uma entrada da pessoa, listas vazias únicas | `src/store/storeTools.ts` |
| Campos de sessão da expedição (cena, direção, golpe pedido, pausa, eventos, relatório) | `src/store/types.ts`, `SessionState` |
| Aba de expedições, painel, janela da volta e leitura de cada quadro | `src/store/expeditionSelectors.ts` |
| Leitura das viradas da mata para o mapa: fase, nome, faixa da Mula, névoa, tocos e Botija (`frame.forest`) | `src/store/forestSelectors.ts`, `readForest` |
| Nome e frase do jeito do golpe, para a Fogueira e o painel do mapa | `src/store/attackSelectors.ts`, `buildAttackView` |
| Seletor que reaproveita o resultado, listas com nome | `src/store/selectorTools.ts` |
| Conferência da expedição salva (mapa, quem saiu, bolsa) e dos recordes de Promessa | `src/store/saveExpedition.ts`, `sanitizeExpedition`, `sanitizeTeam`, `limitSavedPromise` (teto da Promessa, com o estado inteiro já conferido) e `sanitizePromiseRecords` |
| Ferramentas pequenas da conferência (número, inteiro, contador) e o teto do laço lido de fora (`MAX_SAVED_BOND`) | `src/store/sanitizeTools.ts` |
| Ligação entre uma ação e a regra do domínio | `src/store/useGameStore.ts`, bloco "Ações de jogo" |
| Exportar, importar, apagar tudo, gravar agora | `src/store/useGameStore.ts`, bloco "Ações de salvamento" |
| Ligação entre uma ação de amuleto e a regra do domínio | `src/store/useGameStore.ts`, bloco "Ações de amuletos" |
| Rebrotar, comprar nó, compra automática e a cerimônia | `src/store/useGameStore.ts`, bloco "Ações da Rebrota" |
| Atalhos de teste do painel de debug | `src/store/useGameStore.ts`, bloco "Ações de teste" |
| Os dados prontos que um componente recebe | `src/store/selectors.ts` (expedição: `src/store/expeditionSelectors.ts`) |
| Chave do `localStorage`, formato do código exportado, mensagens de erro | `src/store/saveManager.ts` |
| Conferência de um salvamento lido ou importado | `src/store/saveManager.ts`, bloco "Conferência do salvamento" |
| Conferência dos amuletos de um salvamento | `src/store/saveManager.ts`, `sanitizeAmulets` e `sanitizeEquipped` |
| Conferência do juazeiro de um salvamento | `src/store/saveManager.ts`, `sanitizeJuazeiro` |
| Conversão de salvamentos de versões antigas | `src/store/saveManager.ts`, `MIGRATIONS` |
| Quando o laço roda (e o intervalo mais curto na expedição), quando grava ao esconder ou fechar a aba, quando a expedição pausa sozinha | `src/store/gameLoop.ts` |
| Comportamento com duas abas abertas | `src/store/tabGuard.ts` |
| Quais números aparecem no painel "Ajustes", o nome, o grupo, o passo e o mínimo de cada um | `src/store/tuning.ts` |
| Mudar, desfazer e o atalho de nível do painel "Ajustes" | `src/store/useGameStore.ts`, `setTuning`, `resetTuning` e `debugSetLeaderLevel` |
| Mostrar o painel "Ajustes" só com `?ajustes` (e só então valer as mudanças guardadas) | `src/store/tuning.ts`, `isTuningEnabled`; `src/components/clearing/TopBar.tsx` e `expedition/TuningCorner.tsx` |

### Publicação

| Quero mudar | Arquivo |
|---|---|
| Pasta do site no GitHub Pages (base dos endereços do build) | `vite.config.ts`, `PAGES_BASE` |
| O que roda antes de publicar, versão do Node, quando publica | `.github/workflows/pages.yml` |

### Tela (`src/components`)

| Quero mudar | Arquivo |
|---|---|
| Qual tela abre (clareira, expedição ou painel de debug) | `src/App.tsx` |
| Clareira ou lugar, o foco que volta à porta, as janelas automáticas e as cores da hora | `src/components/GameScreen.tsx` |
| Onde fica cada porta na cena, a ordem do Tab os carimbos e qual delas chama | `src/components/clearing/Doors.tsx`, `PLACES`, `useStamps` e `STAMP_ORDER` |
| A cor do papel das portas, de dia e à noite | `src/components/theme.ts`, `CLEARING_TONES`, `porta` |
| O que é igual em todo lugar: "Voltar", Esc, a placa, a folha e onde entra a faixa da luta | `src/components/places/PlaceScreen.tsx` |
| O tempo do chefe dentro dos lugares | `src/components/places/BossClock.tsx` |
| O aviso "Há mais embaixo" numa lista que rola | `src/components/hooks/useHasMoreBelow.ts` |
| A ordem dos amuletos no baú | `src/store/selectors.ts`, `compareAmulets` |
| Quando "Pacto" apaga e volta | `src/components/guide/guideProgress.ts`, `seePacts` |
| Para onde vai o foco quando o botão apertado some | `src/components/hooks/useKeepFocus.ts` (para escolher: `data-refocus`) |
| A faixa da luta no pé dos lugares | `src/components/places/FightStrip.tsx` |
| Porteira: o mapa, as linhas e "Partir" | `src/components/places/GatePlace.tsx`. O que cada linha abre: `GateSheets.tsx`. Frases: `gateTexts.ts`. A vista do mapa: `MapPreview.tsx` |
| Diário de Expedições, em "Últimas saídas", na Porteira: linhas, textos, quantas aparecem, botões de baixar | `src/components/expedition/ExpeditionLogPanel.tsx` (quantas: `EXPEDITION_LOG_VISIBLE_ENTRIES`, em `src/store/expeditionLogSelectors.ts`) |
| Volta de uma expedição, em tela inteira | `src/components/modals/ExpeditionReportModal.tsx` |
| A disposição da tela da expedição | `src/components/expedition/ExpeditionScreen.tsx` |
| O que fica à vista na mata e quando cada número aparece | A regra: `docs/direcao-arte/01d-mata.md`. Os tempos: `src/store/signSelectors.ts` |
| Tamanho do mapa na janela, nitidez (`MAX_SHARPNESS`) e o mato da sobra | `src/components/expedition/forestBorder.ts` |
| Tamanho da letra dos sinais, que cresce com a janela | `src/components/hooks/useForestView.ts` |
| Cordel do tempo e a vida do Corpo-Seco no Duelo | `src/components/forest/ClockSigns.tsx` |
| Barra de vida da mata, com valor para o leitor de tela | `src/components/forest/LifeBar.tsx` |
| Virada da mata dita ao leitor de tela | `src/store/signSelectors.ts`, `selectForestNews`; `ExpeditionScreen.tsx`, `ForestNews` |
| Conta da bolsa que aparece por um instante | `src/components/forest/BagNews.tsx` |
| Sinal que fica transparente com a personagem embaixo | `src/components/forest/useGiveWay.ts` |
| Caixa das teclas: o que ensina e quando some | `src/components/forest/keyLessons.ts`. As palavras: `KeyHints.tsx` |
| Cores, tamanhos e movimentos dos sinais, dos detalhes e das bênçãos | `src/components/forest/forest.css` |
| Espaço que não aperta botão recém-aberto (`HOLD_MS`) | `src/components/hooks/useSpaceGuard.ts` |
| O canvas da expedição, que chama o desenho a cada quadro | `src/components/expedition/ExpeditionCanvas.tsx` |
| O que aparece no mapa a cada evento: números que sobem, aros, brilho do prêmio, quanto cada um dura | `src/components/expedition/mapEffects.ts` |
| Como o mapa é pintado: câmera, ordem das camadas, tamanho do ladrilho e das figuras | `src/components/expedition/mapRenderer.ts` |
| Forma, cor e jeito de andar de cada encantado e visagem no mapa, da pegada e da labareda | `src/components/expedition/creatureShapes.ts` |
| Forma do toco, dos prêmios, do pote da Botija e do golpe de cada encantado | `src/components/expedition/thingShapes.ts` |
| Contorno, sombra e cor de estado das figuras (lenta, golpe levado, sumindo) e o carimbo que as deixa baratas | `src/components/expedition/figurePainter.ts` |
| Para que lado cada figura olha, quando balança e quanto tempo clareia ao levar golpe | `src/components/expedition/figureMotion.ts` |
| Papel, trilha, água e mato do mapa | `src/components/expedition/mapGround.ts` |
| Cores do chão e dos riscos de perigo, na mata e no Duelo | `src/components/expedition/mapPalette.ts` |
| Duelo na tela: a roda da varrida, as raízes, o tonto, a frase dos 10 segundos | `src/components/expedition/duelDrawing.ts` |
| Leitura do Duelo para o mapa (`frame.duel`), quanto o chão leva para trocar de folha e a conta dos golpes do painel "Ajustes" | `src/store/duelSelectors.ts` |
| Forma do talho, a peça de todo risco no chão e das feridas das visagens | `src/components/expedition/groundCuts.ts` |
| Caminho da investida e cova da Neblina no chão: tamanho, quando se fecham, onde fica o vermelho | `src/components/expedition/groundMarks.ts` |
| Talhos de quem está quase caindo | onde: `wounds`, em `creatureShapes.ts`. A partir de quanta vida: `WOUNDED_SHARE`, em `mapRenderer.ts` |
| Poças de lama no mapa | `src/components/expedition/mudDrawing.ts` (árvore e água voltam por cima dela em `drawSolidTiles`, de `mapGround.ts`) |
| Respiro: quanto a luz baixa, o nome da virada (tamanho, tempo, lugar, figura ao lado). Névoa da Cerração: até onde fica limpa e quanto fecha | `src/components/expedition/forestDrawing.ts` |
| Faixas de perigo no chão, a da Mula e a do Estouro: enchimento, talhos, dentes, largura | `src/components/expedition/dangerLanes.ts` |
| Tocos no mapa: roda no chão, aro que enche, prêmio, faíscas | `src/components/expedition/stumpDrawing.ts` |
| Botija no mapa: luz, pulinho, rastro | `src/components/expedition/botijaDrawing.ts` |
| Golpe de cada encantado voando (tamanho, giro, rastro) e acertando (respingo, pulo, brasa) | `src/components/expedition/attackDrawing.ts` |
| Setas na borda da tela: onde ficam (`getEdgeArrow`) e a medalha dos prêmios | `src/components/expedition/edgeArrows.ts` |
| A Mula sem cabeça no mapa: tamanho, galope, espera, fogo no chão e brasas | `src/components/expedition/muleDrawing.ts` (a forma: `MULE_SHAPE`, em `creatureShapes.ts`) |
| Leitura das ameaças para o mapa: linha da investida, marca de onde cada Neblina reaparece (`reappearMarks`), segundos até o Corpo-Seco, direção dele | `src/store/threatSelectors.ts`, `readThreats` (vai no quadro como `frame.threats`) |
| Seta do Corpo-Seco na borda, ordem das camadas | `src/components/expedition/mapRenderer.ts` |
| Em que parte do aviso a investida "já vem" | `src/store/threatSelectors.ts`, `COMING_SHARE` |
| Nome das visagens no mapa, só com `?ajustes`: qual aparece quando dois se cobrem, e os tempos para sumir e voltar sem piscar | `src/components/expedition/enemyNames.ts`, `pickShownNames` (quem desenha: `drawEnemyNames`, em `mapRenderer.ts`) |
| A partir de quantos segundos a faixa do Corpo-Seco aparece | `src/store/threatSelectors.ts`, `BOSS_ARRIVAL_WARNING_SECONDS` |
| Arquivo de imagem de cada coisa do mapa, cor das pegadas e cor da bola de quem não tem golpe desenhado | `src/components/expedition/sprites.ts` |
| Ligar as imagens de verdade | `src/components/expedition/sprites.ts`, `LOAD_SPRITE_IMAGES` |
| Nome do arquivo escrito em cada desenho, só com `?ajustes` | `src/components/expedition/mapRenderer.ts`, bloco "Nomes para quem desenvolve" (quem liga: `ExpeditionCanvas.tsx`) |
| Detalhes da mata parada: golpes de cada um, bênçãos, bolsa, Corpo-Seco, Promessa, voltar com a bolsa | `src/components/forest/DetailsSheet.tsx` |
| "Ajustes" e "Imagens que faltam", só com `?ajustes` | `src/components/expedition/TuningCorner.tsx` |
| Escolha de bênção por cima do mapa (folhas no varal) | `src/components/expedition/BlessingChoice.tsx`. O varal e o desenho de cada bênção: `src/components/forest/Clothesline.tsx` |
| Teclas da expedição (direção, golpe especial, troca, escolha de bênção, abrir os detalhes e em que campos a pessoa escreve sem mexer no jogo) | `src/components/hooks/useExpeditionKeyboard.ts` |
| Aviso "Pausado" por cima do mapa | `src/components/expedition/ExpeditionCanvas.tsx`, `PauseNotice` |
| Cor do papel de cada bioma, textos de origem, raridade, fase do dia e lua | `src/components/theme.ts` |
| Carimbo de cada raridade, texto de cada bônus e opções do desmanche automático | `src/components/theme.ts`, bloco "Amuletos" |
| Cores e fontes do tema, animações (número flutuante, tranco, carimbo, barras) | `src/index.css` |
| O alto da clareira: Patacas, hora e Menu | `src/components/clearing/TopBar.tsx`, `GoldChip.tsx` e `ClockBadge.tsx` |
| Botão "Menu" da clareira, atalho Esc e a ordem das páginas | `src/components/menu/GameMenu.tsx` |
| Página "Como jogar" do Menu | `src/components/menu/HowToPlayPage.tsx` |
| Página "Configurações" | `src/components/settings/SettingsPage.tsx` |
| Som ligado e barra de volume, em Configurações | `src/components/header/SoundControl.tsx` |
| Texto grande e movimento reduzido na página | `src/components/settings/usePageSettings.ts` e as marcas `data-texto` e `data-movimento` em `src/index.css` |
| Tela cheia | `src/components/settings/fullscreen.ts` |
| Avisos fortes: cor e grossura do risco, e volume do aviso | `getPalette`, em `src/components/expedition/mapPalette.ts`, e `STRONG_WARN_VOLUME`, em `src/components/audio/soundRecipes.ts` |
| Como cada som soa (notas, timbre, duração, intervalo mínimo entre repetições) | `src/components/audio/soundRecipes.ts` |
| Som da chegada de cada virada da mata, e quanto o aviso comum baixa durante uma virada | `src/components/audio/soundRecipes.ts`, `TURN_RECIPES` e `WARN_DURING_TURN` |
| Timbre do golpe de cada encantado, e quantos tocam por segundo | `src/components/audio/soundRecipes.ts`, `ATTACK_RECIPES` |
| Qual evento toca qual som, e quais ficam em silêncio | `src/store/soundCues.ts` |
| Como o som é tocado, liberado no primeiro clique e guardado (ligado, volume) | `src/components/audio/soundEngine.ts` |
| Onde os sons ouvem o jogo (bênção abrindo, janela da volta), e quais se calam quando um prêmio é pago | `src/components/hooks/useGameSounds.ts`, ligado uma vez só em `src/App.tsx`, `PlayScreen` |
| Página "Guardar o jogo": exportar, trazer e apagar tudo | `src/components/header/SaveMenu.tsx` |
| Janelas de exportar, importar e apagar tudo (textos e confirmações) | `src/components/modals/SaveModals.tsx` |
| O que a cena da clareira reúne | `src/components/clearing/Clearing.tsx` |
| A luta: onde a comitiva está, visagem, talhos, vida, tempo do chefe, caminho até o chefe | `src/components/clearing/Battle.tsx` |
| Barras de ataque da comitiva | `src/components/clearing/AttackBars.tsx` |
| Números que sobem a cada golpe e a cada ganho | `src/components/clearing/FloatingTextLayer.tsx` |
| Último achado, no pé da clareira: frases e ícones | `src/components/clearing/LastFind.tsx` (o que conta: `src/components/hooks/useLastFind.ts`) |
| Fogueira: a roda, as sinergias e quando o baú abre primeiro | `src/components/places/FirePlace.tsx` (sinergias que aparecem: `listPossibleSynergies`, em `src/store/selectors.ts`) |
| Página de cada encantado: quadra, pacto, chamar, golpe, dom | `src/components/places/EncantadoPage.tsx` (dados juntos em `src/store/encantadoSelectors.ts`) |
| O laço, na página de cada encantado | `src/components/places/BondBlock.tsx` (dados em `src/store/bondSelectors.ts`) |
| Venda: a prateleira, o desenho de cada melhoria e o botão de compra | `src/components/places/ShopPlace.tsx` |
| Voltar um estágio, chamar o chefe e a chave do avanço | `src/components/clearing/StageControls.tsx` |
| Baú dos amuletos: quem veste, barbante, entalhe, desmanche e desmanche automático | `src/components/places/AmuletChest.tsx` |
| Juazeiro: galhos, nós, Rebrota e compra automática | `src/components/places/TreePlace.tsx` |
| Janela de confirmação da Rebrota (o que fica e o que recomeça) | `src/components/rebrota/RebrotaConfirmModal.tsx` |
| Cerimônia da edição nova | `src/components/rebrota/RebrotaCeremony.tsx` e as animações `.page-turn` e `.stamp-late` em `src/index.css` |
| Quando cada lugar, o preparo, o segundo mapa e as Promessas aparecem para quem começa, a ordem e a frase de cada um | `src/store/onboardingSelectors.ts`, tabela `DOORS`. Quantas saídas e quanto espera: `src/data/doors.ts` |
| O que já nasceu e o que a pessoa já viu (navegador, `encantados-guia`), e quem abre com tudo | `src/components/guide/guideProgress.ts` |
| O papel com a frase | `src/components/guide/GuidePaper.tsx`. Qual frase, quanto espera e a hora de cada porta: `useGuide.ts` |
| Escolhas da pessoa guardadas no navegador (`encantados-configuracoes`) | `src/components/settings/preferences.ts` |
| Quando o Juazeiro abre em jogo de antes | `src/components/clearing/Doors.tsx`, `isTreeAwake` |
| Janela de boas-vindas de volta | `src/components/modals/OfflineModal.tsx` |
| Capa: frases, botões e o que abre cada um | `src/components/cover/CoverScreen.tsx` |
| Desenho da capa: onde fica cada lenda e quem está na comitiva | `src/components/cover/CoverArt.tsx` |
| Escolha de quem começa, em tela cheia | `src/components/cover/StarterScreen.tsx` (a frase de cada um: `ENCANTADO_STYLES`, em `src/components/theme.ts`) |
| Figuras de corpo inteiro da capa, da escolha e da Fogueira | `src/components/art/coverFigures.ts`. Os `.svg` saem de `docs/direcao-arte/abertura-fonte/exportar-capa.py`: não edite à mão |
| Desenhos da clareira: paisagem, lugares, visagens de capa, ícones, rosto do Boitatá | `src/components/art/placeArt.ts`. Os `.svg` de `art/places/` saem de `docs/direcao-arte/abertura-fonte/exportar-lugares.py` e, os da mata (bênçãos, medalha, cortes), de `exportar-mata.py`: não edite à mão |
| Tons da clareira, de dia e à noite | `CLEARING_TONES`, em `src/components/theme.ts` |
| Qual tela aparece: capa, escolha, clareira ou mata | `src/App.tsx`, `PlayScreen` |
| Aviso de jogo aberto em outra aba | `src/components/modals/OtherTabNotice.tsx` |
| Base de todas as janelas (fundo, foco, Esc) | `src/components/modals/Modal.tsx` |
| Desenho de um encantado, inimigo ou amuleto | `src/components/art/figures.tsx` |
| Como a figura é mostrada e o filtro de borda irregular | `src/components/ui/Figure.tsx` (o recorte do rosto dos encantados: `FACE_FRAMES`, em `src/components/art/coverFigures.ts`) |
| Aparência das barras e dos botões | `src/components/ui/Meter.tsx`, `Button.tsx` |
| Como uma barra anda sem redesenhar o componente | `src/components/hooks/useStoreMeter.ts` |
| Como um componente recebe os eventos de combate | `src/components/hooks/useCombatFeed.ts` |
| Painel de debug: métricas, botões, seções | `src/components/DebugView.tsx` |
| Painel "Ajustes": busca, grupos, campos, atalhos e o botão do cabeçalho | `src/components/debug/TuningPanel.tsx` |

Os dados que cada componente recebe vêm de `src/store/selectors.ts` e, na expedição, de
`src/store/expeditionSelectors.ts`. Os eventos de combate
viram golpes e linhas de registro em `src/store/eventViews.ts`.

### Ferramentas (`src/utils`)

| Quero mudar | Arquivo |
|---|---|
| Como números, porcentagens, bônus com sinal, plurais, durações e datas aparecem | `src/utils/format.ts` |
| Sorteios (simples e por peso) e gerador com semente | `src/utils/random.ts` |
| Gerador de identificador único | `src/utils/id.ts` |

## 4. Receitas

### Acrescentar um encantado

1. Crie a entrada em `src/data/encantados.ts`, com `pact` preenchido (ou `isStarter: true`).
2. Se o pacto pede uma Oferenda nova, crie em `src/data/items.ts` e faça algum inimigo deixar
   cair em `src/data/enemies.ts`.
3. Acrescente o encantado em `encounters` de uma zona, em `src/data/zones.ts`, para ele deixar
   Rastros.
4. Escreva as quatro quadras de laço dele em `BOND_VERSES` (`src/data/bonds.ts`), uma por marco,
   e, se for o caso, ponha o id em `BOND_FEMININE`.
5. Dê a ele um golpe especial em `src/data/specials.ts`, um jeito de golpe em `src/data/attacks.ts` e um dom em `src/data/gifts.ts`. Se o
   dom aumentar algo que ainda não existe, some o atributo em `GiftStat` (`src/domain/types.ts`)
   e a conta em `getModifiers` (`src/domain/modifiers.ts`).
6. Rode `npm test`. O teste de dados acusa id que não existe, Oferenda sem inimigo que a
   entregue, encantado de pacto sem zona e encantado sem golpe especial ou sem dom. O teste dos
   laços acusa encantado sem as quatro quadras, e o das figuras, encantado sem desenho no
   mapa (receita "Dar figura no mapa a um encantado ou visagem").

### Acrescentar uma zona

1. Crie as visagens e o chefe em `src/data/enemies.ts`.
2. Acrescente a zona no fim da lista de `src/data/zones.ts`. Os estágios são contados em
   sequência, então ela começa onde a anterior termina.
3. Se o bioma for novo, inclua em `BiomeId`, em `src/domain/types.ts`.

### Acrescentar uma melhoria

1. Crie a entrada em `src/data/upgrades.ts`. O campo `stat` diz o que ela altera.
2. Se o atributo ainda não existe, inclua em `ModifierStat` (`src/domain/types.ts`), some em
   `src/domain/modifiers.ts` e use no ponto certo de `src/domain/simulation.ts`.

### Acrescentar uma regra de ação (o que a pessoa pode fazer)

1. Escreva a regra em `src/domain/actions.ts` como função pura: recebe o estado e os dados da
   ação e devolve o estado novo, ou `null` se a ação não for permitida. Use `{ ...state }` para
   montar o estado novo. Nunca altere o estado recebido.
2. Documente com JSDoc, incluindo os casos em que devolve `null`.
3. Declare a ação em `GameActions`, em `src/store/types.ts`.
4. Ligue a ação em `src/store/useGameStore.ts` (ou `src/store/expeditionSession.ts`, se for da
   expedição), usando `applyInput`.
5. Teste a regra em `tests/domain.test.ts` com o estado congelado (`deepFreeze`).

### Acrescentar um campo ao estado salvo

Todos os passos são obrigatórios. Pular um deles perde o campo ao salvar ou quebra saves antigos.

1. `src/domain/types.ts`: declare o campo em `GameState`.
2. `src/domain/state.ts`: dê o valor inicial em `createInitialState` e inclua em `pickGameState`.
3. `src/store/saveManager.ts`: trate o campo em `sanitizeGameState`.
4. Suba `saveVersion` em `src/data/balance.ts` e registre em `MIGRATIONS` a conversão a partir
   da versão anterior, dando ao campo novo o valor de quem nunca o teve. A chave de
   `MIGRATIONS` é a versão de origem: `MIGRATIONS[1]` leva um salvamento da versão 1 para a 2.
5. Acrescente um caso no teste de salvamento, em `tests/store.test.ts`, que abre um salvamento
   da versão anterior e confere que nada se perdeu.

O exemplo pronto é a entrada dos amuletos: `MIGRATIONS[1]`, em `src/store/saveManager.ts`, e o
bloco "amuletos e migração do salvamento", em `tests/store.test.ts`. O exemplo mais recente é o
Diário de Expedições: `MIGRATIONS[5]` e o bloco "expedições e salvamento das versões 5 e 6".
Promessas: `MIGRATIONS[6]` (o recorde sai do diário) e o bloco "salvamento v7" de
`tests/promises.test.ts`.

Campo que só existe com o jogo aberto (não é salvo) vai em `SessionState`, em
`src/store/types.ts`.

### Mostrar um dado novo na tela

1. Acrescente o campo na visão certa de `src/store/selectors.ts` ou, se for da expedição, de
   `src/store/expeditionSelectors.ts` (ou crie uma visão nova com `createStableSelector`, de
   `src/store/selectorTools.ts`). É aqui que entram as consultas a `data` e as contas do `domain`.
2. No componente, leia com `useGameStore(seletor)` e só formate o valor.

### Acrescentar algo a um lugar, ou um lugar novo

1. Monte a visão num arquivo de `src/store/`, com `createStableSelector`. Junte só dados que mudam
   no mesmo ritmo.
2. Escreva o componente em `src/components/places`. Ele lê com `useGameStore(seletor)`, chama ações
   da store e só formata. Uma ação principal por tela, com `data-autofocus`.
3. Lugar novo: acrescente o id em `PlaceId` (`src/store/onboardingSelectors.ts`), o nome em
   `PLACE_NAMES` (`theme.ts`), a folha em `CONTENTS` (`PlaceScreen.tsx`), a porta em `PLACES`
   (`clearing/Doors.tsx`) e os desenhos, aberto e fechado, em `exportar-lugares.py`. Não ponha um
   lugar dentro de outro.
4. Para a porta chamar, devolva uma palavra em `useStamps` (`clearing/Doors.tsx`), só quando há algo a
   fazer. A contagem vem de `selectBadges`.
5. Atualize a árvore no cabeçalho de `GameScreen.tsx` e a tabela da seção 3.
6. Teste em `tests/clearing.test.tsx` e `tests/GameScreen.test.tsx`. Para entrar e sair de um lugar
   no teste, use `tests/places.ts`.

### Acrescentar uma barra que anda a cada tick

1. Crie uma função de leitura em `src/store/selectors.ts`, no bloco "Leituras de alta
   frequência". Ela recebe o retrato da store e devolve uma fração de 0 a 1.
2. No componente, use `<LiveMeter read={suaLeitura} />`. Se a leitura depende de uma prop,
   crie a função com `useMemo`, como em `AttackBars.tsx`.
3. Não leia esse valor com `useGameStore(...)`: isso redesenharia o componente 10 vezes por
   segundo.

### Acrescentar um tipo de amuleto

1. `src/data/amulets.ts`: acrescente a entrada em `AMULET_BASES`, com um atributo principal que
   nenhum outro tipo usa. O atributo precisa existir em `ModifierStat` (`src/domain/types.ts`).
2. `src/components/art/figures.tsx`: desenhe a figura e registre em `FIGURES` com o mesmo id.
3. Rode `npm test`. O teste de dados confere a tabela.

Atributo novo (um que ainda não existe em `ModifierStat`) pede mais três passos: somar o
atributo em `src/domain/modifiers.ts`, usá-lo na conta certa do domínio e dar o texto em
`BONUS_LABELS`, em `src/components/theme.ts`.

### Mudar a chance ou a força dos amuletos

- Cai amuleto demais ou de menos: `amuletBossDropChance` e `amuletCommonDropChance`, em
  `src/data/balance.ts`.
- Raridade aparece demais ou de menos: o campo `weight` de `AMULET_RARITIES`. Os pesos são
  proporções entre si e não precisam somar 100.
- Amuleto forte ou fraco demais: `baseBonus` do tipo, `bonusMultiplier` da raridade ou
  `amuletStageScaling` (ganho por estágio).
- Entalhe caro ou barato demais: `carveCostBase`, `carveCostGrowth` e `carveCostMultiplier`.

### Acrescentar um nó ao juazeiro

1. `src/data/juazeiro.ts`: acrescente a entrada em `JUAZEIRO_NODES`, no galho certo.
2. Se o efeito ainda não existe, inclua em `JuazeiroEffect` (`src/domain/types.ts`) e em
   `createEmptyJuazeiroBonuses` (`src/domain/juazeiro.ts`), e use o bônus onde ele vale: em
   `getModifiers` (`src/domain/modifiers.ts`) para dano e chances, ou numa regra do bloco
   "Regras que dependem do juazeiro".
3. Rode `npm test`. O Juazeiro mostra o nó sozinho.

### Mudar o ritmo da Rebrota

- Primeira Rebrota cedo ou tarde demais: `rebrotaFirstStage`, em `src/data/balance.ts`.
- Rebrotas seguintes frequentes demais: `rebrotaMinRoots`.
- Raízes demais ou de menos: `rootsStageDivisor` e `rootsExponent`. Mexer aqui muda também quanto
  as Raízes de quem já jogou valeriam numa Rebrota futura, porque o recorde é recalculado.
- Árvore rápida ou lenta demais: `costBase` e `costStep` de cada nó.
- Depois de mudar, simule várias edições antes de publicar, como está descrito no histórico.

### Acrescentar a figura de um encantado, inimigo ou amuleto

1. Desenhe em `src/components/art/figures.tsx`, na prancha de 120 por 120. A tinta é
   `currentColor` e os cortes usam os estilos `CUT` e `CUT_FILL`.
2. Registre em `FIGURES`, com o mesmo id usado em `src/data`. Sem registro, aparece a figura
   genérica.

### Dar figura no mapa a um encantado ou visagem

1. Desenhe em `src/components/expedition/creatureShapes.ts`, na prancha de 120 por 120, olhando para
   a direita, e registre em `CREATURE_SHAPES` com o id de `src/data`. O topo do arquivo explica as
   partes, as poses e o movimento. O contorno escuro entra sozinho.
2. Encantado novo: desenhe o golpe dele em `SHOT_SHAPES` (`thingShapes.ts`), voando para a direita, e dê um timbre em
   `ATTACK_RECIPES` (`soundRecipes.ts`). Sem os dois, ele usa a bola da cor de `ENCANTADO_COLORS` (`sprites.ts`) e o som
   comum, e os testes acusam.
3. Rode `npm test`: `tests/creatures.test.ts` falha se faltar desenho ou se dois forem iguais. Sem
   desenho, a figura aparece como uma sombra com "?".
4. Olhe no tamanho do jogo, sobre grama, trilha e água. Se não der para dizer quem é sem ler,
   mude a silhueta antes da cor.

### Acrescentar um preparo de expedição

1. Acrescente uma entrada em `src/data/expeditionPreparations.ts`: `id`, `name`, `description`,
   `cost` (Oferendas de `src/data/items.ts`) e `modifiers` (só o que muda; o resto vale 1).
2. Os efeitos possíveis são os campos de `RunModifiers` (`src/domain/types.ts`). A aba
   "Porteira" e o painel "Ajustes" mostram o preparo sozinhos.
3. Rode `npm test`. O teste de dados confere ids, Oferendas e efeitos.

### Dar um jeito a uma visagem

1. Acrescente a visagem em `ENEMY_BEHAVIORS` (`src/data/enemyBehaviors.ts`) com um dos jeitos que
   já existem (`blink`, `charge`, `mud`) e os números dele. Ela passa a usar o jeito na
   expedição; o painel "Ajustes" mostra os números sozinho.
2. Para um jeito novo: acrescente o tipo em `EnemyBehaviorDef` (`src/domain/types.ts`), o começo
   em `startBehaviorIfReady` e o andamento em `updateBehaviorPhase`
   (`src/domain/expeditionEnemies.ts`), e o desenho em `drawEnemies` (`mapRenderer.ts`), se ele
   precisar de aviso próprio. Visagem nova com `charge` ou `blink` já ganha a linha da investida
   ou a marca de reaparecer (`src/store/threatSelectors.ts`); jeito novo que precise de aviso no
   mapa entra em `readThreats` e no bloco "Avisos de perigo" de `mapRenderer.ts`, só como
   leitura (o aviso nunca muda a cena).
3. Rode `npm test` e `npm run robo`: jeitos novos mudam muito o equilíbrio.

### Dar um jeito de golpe a um encantado novo

1. Uma entrada em `ATTACKS.styles` (`src/data/attacks.ts`): nome curto, uma frase e um dos efeitos que já
   existem (`pierce`, `back`, `splash`, `bounce`, `burn`). Os números entram sozinhos no painel "Ajustes".
   Sem entrada, ele bate com o golpe simples, e `tests/attacks.test.ts` acusa.
2. Para um efeito novo: o tipo em `AttackStyleEffect` (`src/domain/types.ts`), a regra em `launchAttack` ou
   `hitWithAttack` (`src/domain/expeditionAttacks.ts`), o rótulo dos números em `ATTACK_LABELS` (`tuning.ts`) e, se
   a tela precisa desenhar algo, um evento em `SceneEvent`.
3. Estado que ele deixa na visagem (lenta, queimando) passa por `applySlow` ou `applyBurn`: o mais fraco nunca
   estica o mais forte.

### Acrescentar uma virada da mata

1. O id em `ForestTurnId` (`src/domain/types.ts`), o nome em `FOREST_TURNS.turns` e os números num bloco
   próprio de `src/data/forestTurns.ts` (com o rótulo de cada um em `FOREST_PART_LABELS`, `tuning.ts`).
2. A regra em `TURN_RULES` (`src/domain/expeditionForestTurns.ts`): `arrive`, `update` e `leave`. O TypeScript
   acusa o que faltar. Virada grande ganha arquivo próprio, como `expeditionMule.ts`.
3. O que a tela precisa ver, em `src/store/forestSelectors.ts`. Evento novo pede som em `soundCues.ts`. A figura ao
   lado do nome entra em `TURN_FIGURES` (`forestDrawing.ts`) e o som da chegada, em `TURN_RECIPES`
   (`soundRecipes.ts`). Sem eles, a virada aparece só com o nome e toca o som comum.
4. Se ela põe perigo no chão, o robô precisa ler (`hazards`, em `tools/robo/sceneReader.ts`).
5. Teste em `tests/forest.test.ts`, que já passa cada virada por todo ladrilho livre dos dois mapas.

### Acrescentar uma bênção

1. Acrescente uma entrada em `src/data/blessings.ts`. Da comitiva: `...TEAM_DEFAULTS` e os
   `modifiers` que mudam a cada vez. De encantado: `...PERSONAL_DEFAULTS` e o `encantadoId` do
   dono.
2. Se o efeito ainda não existe, crie um campo em `RunModifiers` (receita abaixo).
3. Nos textos, `cardText` é a frase da carta e `description`, a dos detalhes. Não escreva número: ponha `{n}` (o
   efeito) e `{volta}` (a recarga do dono). Quem preenche é `src/store/blessingSelectors.ts`.
4. O sorteio, a tela e o painel "Ajustes" mostram a bênção sozinhos. Rode `npm test` (o teste das
   bênçãos confere ids, donos e campos) e `npm run robo` para ver o efeito no equilíbrio.

### Acrescentar algo que muda uma partida (efeito de bênção, esquiva)

1. Ponha o efeito novo como campo de `RunModifiers` (`src/domain/types.ts`) e em
   `NEUTRAL_RUN_MODIFIERS` (`src/domain/expeditionModifiers.ts`): 1 se for multiplicador, 0 se
   for soma. Sendo soma, inclua o nome em `ADDITIVE_RUN_MODIFIERS`.
2. Preparos e bênçãos já passam por `applyModifierChanges`: não precisa mudar nada para eles.
3. Na cena, leia `draft.modifiers.<campo>` onde o número é usado, nunca o preparo direto. Os
   modificadores mudam no meio da partida (a cada bênção), então leia na hora de usar.

### Acrescentar um mapa de expedição

1. Desenhe o mapa em `EXPEDITION_MAPS`, em `src/data/world.ts`: uma linha de texto por linha do
   mapa, todas do mesmo tamanho, com os símbolos de `TILES`. Feche as bordas com árvore ou água.
2. Preencha `zoneId` (de onde vêm os Rastros), `levelBonus` (níveis acima do poder de quem sai:
   0 é o mapa mais fácil), `start`, `exit` (a passagem de volta, perto do início) e `enemyIds`.
3. Dê o saque do mapa em `src/data/expeditionLoot.ts` (multiplicadores de Patacas e XP, chance
   de amuleto e Oferendas). Sem saque, o teste de dados falha.
4. Dê a âncora de nível das Promessas do mapa em `src/data/promises.ts` (`mapAnchors`). Sem
   âncora, `tests/promises.test.ts` falha. O recorde do mapa nasce sozinho (-1) no salvamento.
5. Rode `npm test`. O teste de dados confere o desenho, os ids, o início, a passagem e o saque. A
   Porteira mostra o mapa sozinha.

### Acrescentar um tipo de ladrilho

1. `src/data/world.ts`: uma entrada em `TILES`, com um símbolo que nenhum outro usa.
2. `src/components/expedition/sprites.ts`: a vaga de imagem em `TILE_SPRITES`. Se for chão,
   inclua o id em `GROUND_TILE_IDS`, para o mapa com `?ajustes` não escrever o nome do arquivo
   em cada ladrilho.
3. `docs/SPRITES.md`: uma linha na lista.

### Acrescentar um som

1. Dar um nome novo em `SoundId`, em `src/store/soundCues.ts`.
2. Escrever a receita em `SOUND_RECIPES`, em `src/components/audio/soundRecipes.ts` (o topo do
   arquivo explica cada campo de uma nota). O TypeScript reclama se faltar a receita.
3. Ligar ao evento: se for um evento da cena ou da clareira, em `getSceneSound` ou
   `getCombatSound` (`src/store/soundCues.ts`); se for uma mudança de estado (uma janela que
   abre), em `src/components/hooks/useGameSounds.ts`.
4. Se o som tocar muitas vezes seguidas, aumentar o `minGapSeconds` da receita. O volume não passa do aviso
   do chefe (`boss`). Nota aguda e áspera soa bem mais forte que a grave com o mesmo número: o galo usa 0,04.
5. A preferência de som fica no navegador (chave `encantados-som`), fora do salvamento do jogo:
   exportar e importar não levam ela, e "Apagar tudo" não mexe nela.

### Trocar os desenhos do mapa por imagens

O passo a passo está em [SPRITES.md](SPRITES.md). Em resumo: arquivos em `public/sprites/` e
`LOAD_SPRITE_IMAGES` ligado em `src/components/expedition/sprites.ts`.

### Mudar a dificuldade da expedição

- Morre rápido demais: `enemyContactHpFraction`, `enemyContactGrowth`, `enemyChaseSpeed` ou
  `waveMaxEnemiesStart` para baixo, ou `levelBonus` do mapa. A vida (`playerBaseHp`) não ajuda:
  a encostada é uma fração da vida máxima.
- Visagem aguenta golpes demais ou de menos: `expeditionHitsPerEnemy`.
- Cerco apertado ou frouxo demais no fim da partida: `enemyAggroRangePerMinute`.
- Fácil demais: `waveSpawnSpeedupPerMinute` e `waveMaxEnemiesPerMinute` para cima, ou
  `waveLevelUpSeconds` para baixo (visagens sobem de nível mais cedo).
- Golpe especial fraco ou forte: o golpe de cada encantado em `src/data/specials.ts`
  (`cooldownSeconds`, `damageMultiplier`, raios e durações). A distância da labareda é
  `specialProjectileMaxDistance`, em `src/data/balance.ts`.
- Acertar de longe demais ou de perto demais: `attackRange` e `projectileMaxDistance`.
- Favo no toco fraco ou forte: `bagMultiplier` (bônus da bolsa) e o perigo (`spawnRate` e
  `maxEnemies`) em `src/data/expeditionPreparations.ts`. Medido na Fatia 3: com perigo 1,5 o
  Favo derrubava o Brejo; com 1,1, rende de +20% a +35% na maioria dos grupos. No fecho da
  Fatia 4, o bônus subiu para 1,4 (a regra de volume come parte das visagens a mais que o Favo
  traz) e o perigo ficou em 1,1, de propósito.
- Escada das Promessas fácil ou difícil demais (chance de cumprir contra "nível visagens − seu" no
  resumo do robô): em `src/data/promises.ts`, as âncoras (`mapAnchors`) só mudam em que diferença
  cada Promessa cai; quem muda a chance numa mesma diferença é a hora do Corpo-Seco
  (`bossEarlierSeconds`: chegar antes dá mais tempo para vencê-lo) e a força dos agravos. Medido
  na Fatia 5: o Jeito apressado mais forte (1,5) quase não mexeu na chance, e o Cerco tira de 2 a
  16 pontos. A mesma diferença pesa menos com mais tempo de clareira (1 hora acha mais duro que
  4): meça sempre com `--minutos 20,60,120,240`.
- Raízes da expedição demais ou de menos: `rootsBase` e `rootsEvery` em `src/data/promises.ts`. Para
  as Promessas fáceis (mais de 4 níveis abaixo de quem sai), `easyRootsShare`.
  Estimativa da Fatia 5 (2 horas): 7 Raízes, perto de 47% das de uma edição.
- Bolsa rende pouco ou muito: `goldMultiplier`, `xpMultiplier`, `amuletChance` e `drops` do mapa,
  em `src/data/expeditionLoot.ts`, `expeditionCompletionBonus` ou `expeditionTeamLootBonus` (só
  quando sai mais de um). O `levelBonus` também muda o
  saque, porque o nível entra nas fórmulas. A meta medida está no cabeçalho de
  `src/data/expeditionLoot.ts`.
- Quem joga ativo (perfil agressivo do robô) rende demais perto de quem joga com cuidado:
  `expeditionLootVolumeKills` para baixo (cada visagem a mais rende menos) e, um pouco,
  `expeditionWaveLootLevelShare` para baixo. Os multiplicadores dos mapas e o fator do time baixam
  todos os perfis por igual e não mudam essa razão. Medido na Fatia 4: o nível do saque sozinho
  (de 1 para 0,5) levou a razão de 4,3x a 6,2x para 3,7x a 5,1x; com o volume em 10, ficou entre
  1,1x e 2,1x. Mexeu no volume, ajuste os multiplicadores dos mapas para a bolsa voltar à meta.
- Meta, medida e o que já foi tentado com comitivas que existem: `docs/calibragem-v8.md`.
- Trio sobrando ou sofrendo num mapa (e o solo bem): `contactTeamBonus` do mapa em
  `src/data/world.ts` (ou `enemyContactTeamBonus`, o geral). Sozinho, nada muda. O Brejo reage
  muito mais que a Beira ao mesmo aumento: suba em passos de 0,05 lá.
- Para testar jogando: abra o jogo com `?ajustes` no endereço (por exemplo,
  `http://localhost:5173/?ajustes`) e use o botão "Ajustes" do cabeçalho, com todos esses números e
  o nível de quem sai em expedição. As partidas com ajuste saem marcadas no Diário (`tuned`).
- Para medir sem jogar: `npm run robo` (robô de `tools/robo/`, ver
  [ROBO_DE_TESTES.md](ROBO_DE_TESTES.md)) joga com três perfis (cauteloso, agressivo e
  objetivos): ele desvia, reveza e busca pegadas, e mostra desfecho, chegada ao Corpo-Seco,
  quedas, garantia e bolsa perto da clareira, separando falha do robô de derrota em combate.
  Compare com a linha de base de `claude/calibragem-v7.md` (no Projeto), rodada com a mesma seed,
  depois de mexer nos números. O robô antigo (`npm run calibrate`, `tests/calibration.test.ts`)
  foi removido em 07/12/2026.
- Para medir com partidas de gente: Porteira, "Últimas saídas", "Baixar JSON", e depois
  `npm run robo -- --diario arquivo.json` (vários arquivos: `--diario a.json,b.json`, um grupo por
  arquivo). Desde a versão 3 do Diário (Fatia 6), a linha de gente tem o nível de partida, o nível
  das visagens, golpes levados, trocas, especiais, pausas, tempo de jogo, `tuned` e a versão do
  jogo, e a tabela "nível visagens − seu" sai preenchida. Linha com `tuned` sai num grupo à parte
  ("com ajuste") e não entra na comparação com o robô.
- Promessas fáceis ou difíceis demais: âncoras, passo e força dos agravos em
  `src/data/promises.ts`. A Promessa 0 continua seguindo os números de cima.
- Bênçãos fortes ou fracas demais: o efeito de cada uma em `src/data/blessings.ts`, ou o ritmo
  (`blessingKillsFirst` e `blessingKillsStep`). Com mais bênçãos, a partida fica mais fácil: o
  contrapeso é `waveLevelUpSeconds` e `enemyContactGrowth`.

### Acrescentar algo ao passo do mapa (uma regra nova na expedição)

1. Se precisa de dado novo na cena, inclua em `ExpeditionScene` ou `SceneEnemy`
   (`src/domain/types.ts`) e dê o valor inicial em `createExpeditionScene`
   (`src/domain/expeditionScene.ts`). A cena não é salva: não precisa de migração.
2. Escreva a regra alterando só o `draft` e chame em `runStep`
   (`src/domain/expeditionScene.ts`), na ordem certa. Regra que cresce (mais de umas poucas
   funções) vai num arquivo próprio em `src/domain`, como `expeditionProjectiles.ts`, e não
   dentro de `expeditionScene.ts`. Use a geometria de `sceneGeometry.ts`.
3. Se a tela precisa ver, acrescente em `SceneFrame` e `readSceneFrame`
   (`src/store/expeditionSelectors.ts`) e desenhe em `mapRenderer.ts`.
4. Teste em `tests/expedition.test.ts`, com a cena montada à mão e congelada (`createScene`).

### Acrescentar um sistema novo (o caminho que os amuletos seguiram)

Siga esta ordem. Cada passo só depende dos anteriores.

1. Domínio: tipos em `src/domain/types.ts` e um arquivo só do sistema em `src/domain`, com
   funções puras. Sorteio entra por parâmetro (`RandomSource`). Ação recusada devolve `null`.
2. Dados: tabelas em um arquivo novo de `src/data`, exportadas por `src/data/index.ts`, e as
   constantes em `balance.ts`. Consulta por id em `src/domain/catalog.ts`.
3. Store: campos em `GameState` (receita "Acrescentar um campo ao estado salvo"), ações em
   `GameActions` ligadas com `applyInput` (`src/store/storeTools.ts`), gatilho dentro de
   `src/domain/rewards.ts` (clareira) ou `src/domain/expeditionLoot.ts` (expedição) se o sistema
   reage a uma derrota, e a visão da tela em
   `src/store/selectors.ts`.
4. Tela: componente burro na pasta do assunto, dentro de um lugar (`src/components/places`).
5. Testes: um arquivo de teste do domínio (`tests/amulets.test.ts` é o modelo), casos de
   salvamento em `tests/store.test.ts` e casos de tela em `tests/GameScreen.test.tsx`.

### Acrescentar um tipo de linha ao registro

1. O evento nasce em `src/domain/simulation.ts` ou `src/domain/rewards.ts`, e o tipo dele fica
   em `CombatEvent` (`src/domain/types.ts`).
2. Traduza o evento em `src/store/eventViews.ts`: tipo novo em `LogEntryKind` e um caso em
   `toLogEntry`. O TypeScript acusa se faltar.
3. Dê a frase e o ícone em `src/components/clearing/LastFind.tsx`.

### Acrescentar um dado ao Diário de Expedições

1. Campo novo em `ExpeditionLogEntry` (`src/domain/types.ts`).
2. Preencha em `createLogEntry` (`src/domain/expeditionLog.ts`). Se o dado vem da cena, leia em
   `readSceneMeasures` (`src/domain/expeditionClose.ts`), e jogo e robô ganham o campo juntos. Se
   só a store ou o robô sabem (pausas, ajuste, versão), passe por `CloseDetails`, a partir de
   `endExpedition` (`src/store/expeditionSession.ts`) e de `runExpedition`
   (`tools/robo/runExpedition.ts`); o TypeScript acusa quem esquecer.
3. Coluna nova em `CSV_COLUMNS`, no mesmo arquivo, sempre no fim (quem lê o CSV pelas posições não
   perde nada). Suba `EXPEDITION_LOG_EXPORT_VERSION`. Campo opcional, que linha antiga pode não ter
   (como `prizes`), não precisa de versão nova.
4. Conferência em `sanitizeLogEntry` (`src/store/saveExpedition.ts`), com `null` para linhas
   antigas ("não se sabe"; não precisa de versão nova do salvamento).
5. Se é para aparecer na tela: `src/store/expeditionLogSelectors.ts` e
   `src/components/expedition/ExpeditionLogPanel.tsx`. Se é para o resumo de calibragem:
   `tools/robo/report.ts`.
6. Testes em `tests/expeditionLog.test.ts`.

### Acrescentar um número ao painel "Ajustes"

- Constante nova em `src/data/balance.ts`: acrescente o campo em `BALANCE_FIELDS`, em
  `src/store/tuning.ts`, com grupo, nome, passo e mínimo. O `npm run typecheck` acusa constante
  sem campo. Constante técnica (laço, gravação) vai em `TECHNICAL_BALANCE_KEYS`.
- Número dentro de outro dado (encantado, visagem, mapa, zona, melhoria): use `createObjectField`
  no bloco "Campos dos outros dados". Item novo de uma lista já coberta (uma visagem nova, um
  mapa novo) entra sozinho.
- Para testar: abra o jogo com `?ajustes`, abra "Ajustes", mude o número e confira o efeito. As
  mudanças valem para o que for calculado depois (visagens que nascem, próximo golpe, próxima
  expedição). Sem `?ajustes`, o botão não aparece e as mudanças guardadas não valem (voltam na
  próxima visita com `?ajustes`).
- Ajuste bom vira permanente trocando o valor no arquivo que aparece em "Mudanças ligadas".

### Acrescentar algo ao painel de debug

- Métrica: uma linha na lista `metrics` da seção.
- Botão: uma linha na lista `actions` da seção.
- Seção: escreva o componente e acrescente uma linha em `SECTIONS`.

## 5. Padrão dos arquivos

- Todo arquivo abre com um cabeçalho: o que faz e o mapa dos blocos.
- Cada bloco é aberto por duas réguas de `=` e um título espaçado.
- Função curta. JSDoc nas funções complexas ou críticas, comentário de uma linha nas simples.
- Constantes no topo do arquivo ou em `src/data/balance.ts`.
- Nomes do código em inglês. Comentários e textos de tela em português.
- Linhas com até 100 colunas. A exceção são os traçados das figuras em SVG.

## 6. O que atualizar junto com o código

A cada mudança, confira esta lista antes de enviar:

- [ ] Cabeçalho e mapa do arquivo alterado continuam certos.
- [ ] Arquivo novo ou responsabilidade nova: entrou nas tabelas da seção 3 deste guia e na
      estrutura do `README.md`.
- [ ] Função complexa ou ação crítica nova: tem JSDoc com parâmetros, retorno e casos de borda.
- [ ] Mudou o que dá para testar na tela: `docs/COMO_TESTAR.md` atualizado.
- [ ] Entrada nova em `docs/HISTORICO.md`, com o que mudou e em quais arquivos.
- [ ] Decisão de design nova: registrada no GDD do projeto.
- [ ] Teste automático cobrindo a mudança, e `npm test`, `npm run typecheck` e `npm run lint`
      sem erro. O `npm test` inclui o teste de arquitetura.
