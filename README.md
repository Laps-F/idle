# Encantados

Idle de coleção com folclore brasileiro, para navegador.

**Jogar:** https://laps-f.github.io/idle/ (painel de debug em
https://laps-f.github.io/idle/?debug) Você percorre os biomas com uma
comitiva de encantados (Saci, Curupira, Iara, Caipora, Boitatá) e enfrenta as visagens do
Estio. Roda inteiro no navegador e salva no `localStorage`.

Estado atual: o jogo tem duas partes.

- **Clareira** (a parte idle): um lugar com quatro portas, Venda, Porteira, Fogueira e Juazeiro, que
  aparecem uma por vez para quem começa. A comitiva luta sozinha por estágios, com uma zona (Mata
  Atlântica), cinco encantados, melhorias, pactos, amuletos, Rebrota com o juazeiro, salvamento e
  progresso offline. Ela rende com o jogo aberto ou fechado, mas só com a comitiva na clareira:
  durante uma expedição, ela para.
- **Expedições** (a parte ativa, em protótipo): da Porteira, a comitiva sai por um mapa
  visto de cima, um encantado em campo por vez (as teclas 1, 2 e 3 trocam, e quem cai fica fora). As visagens perseguem e batem, e as ondas ficam mais fortes com o tempo. O
  golpe comum é um projétil que sai sozinho na visagem mais perto. Na tecla espaço sai o golpe
  especial, um para cada encantado: o Redemoinho do Saci, os Pés virados do Curupira, o Canto da
  Iara, o Assobio da Caipora e o Rastro de fogo do Boitatá. A cada tantas visagens derrotadas,
  a partida para e a pessoa escolhe uma bênção, que vale até o fim da expedição. A bolsa volta
  inteira, e quem aguenta os 5 minutos ganha um bônus. Perto do fim vem o Duelo: a mata esvazia, e a
  pessoa enfrenta o Corpo-Seco sozinha por até 60 segundos. São dois mapas, desenhados no canvas.

O visual segue o folheto de cordel: página de papel pardo, painéis de papel jornal e a arena
como capa do folheto, em papel colorido (uma cor por bioma) com as figuras em xilogravura.

## Documentação

- [docs/GUIA_DE_MANUTENCAO.md](docs/GUIA_DE_MANUTENCAO.md): o que mudar e onde mudar.
- [docs/COMO_TESTAR.md](docs/COMO_TESTAR.md): passo a passo para rodar e testar.
- [docs/HISTORICO.md](docs/HISTORICO.md): o que mudou em cada etapa.
- [docs/SPRITES.md](docs/SPRITES.md): as imagens que faltam no mapa e onde colocar cada uma.
- [docs/ROBO_DE_TESTES.md](docs/ROBO_DE_TESTES.md): o robô que joga a expedição e mede o
  equilíbrio (`npm run robo`).
- [docs/DIRECAO.md](docs/DIRECAO.md): as decisões do projeto, com data.
- [docs/plano-desenvolvimento.md](docs/plano-desenvolvimento.md): as tarefas até a próxima entrega.
- [docs/direcao-arte/README.md](docs/direcao-arte/README.md): como o visual, a abertura e o Duelo foram
  decididos, com as provas e o que falta.
- [docs/analise-projeto.md](docs/analise-projeto.md): o estado do projeto em 24/12/2026 e os
  problemas conhecidos.
- [CLAUDE.md](CLAUDE.md) e `.claude/agents/`: as regras e a equipe de agentes do Claude Code. Para
  abrir a sessão com o líder: `claude --agent lider-projeto`.

Toda mudança no código atualiza o histórico e, quando mudar o assunto deles, o guia de manutenção, o
roteiro de teste e este arquivo. A lista do que conferir está na seção 6 do guia de manutenção.

## Como rodar

```bash
npm install
npm run dev        # abre o jogo em http://localhost:5173 (painel de debug em /?debug)
npm test           # roda os testes dos dados, do domínio, da store, do painel e da arquitetura
npm run robo       # robô que joga a expedição com 3 perfis e mede o equilíbrio (uns 2 min)
npm run typecheck  # confere as tipagens
npm run build      # gera a versão final em dist/
npm run preview    # abre a versão final em http://localhost:4173/idle/, igual ao site
```

## Publicação no GitHub Pages

O site https://laps-f.github.io/idle/ é atualizado sozinho a cada envio para o ramo `main`. Quem
faz isso é `.github/workflows/pages.yml`: roda o lint, os testes e o build e publica a pasta
`dist`. Se um teste falhar, nada é publicado e o site fica na versão anterior. O andamento
aparece na aba Actions do repositório.

- O site mora na pasta `/idle/`, por isso o build usa essa base (`PAGES_BASE`, em
  `vite.config.ts`). Se o repositório mudar de nome, troque ali.
- Configuração feita uma vez no GitHub: Settings, Pages, Source "GitHub Actions".
- O salvamento fica no `localStorage` do endereço. Jogo salvo no `localhost` não aparece no site
  e vice-versa. Para levar de um para o outro, use Menu, "Guardar o jogo".

## Como o código está dividido

```
src/
  domain/              regras de negócio puras, sem React, sem relógio e sem sorteio próprio
    types.ts           entidades e tipagens do jogo
    catalog.ts         consulta dos dados por id e zona de cada estágio
    formulas.ts        contas de vida, Patacas, XP, custo e Raízes
    clock.ts           dia, noite e lua a partir de um horário
    modifiers.ts       junta melhorias, sinergias, amuletos, Raízes e juazeiro
    state.ts           jogo novo e combate contra visagem ou chefe
    simulation.ts      combate: avança qualquer intervalo de tempo
    rewards.ts         peças de recompensa (Patacas, XP, Oferendas, Rastros, amuleto)
    actions.ts         regras das ações da pessoa (comitiva, melhorias, chefe, estágio)
    pact.ts            confere e fecha pactos
    amulets.ts         amuletos: queda, atributos, mochila, vestir, desmanche e entalhe
    juazeiro.ts        juazeiro: custo dos nós, Raízes livres, compra e efeito de cada galho
    rebrota.ts         Rebrota: Raízes ganhas, quando libera, rebrotar, compra automática
    offline.ts         ganhos do tempo ausente
    expedition.ts      expedições: quem sai, partir, bolsa e a volta com o bônus
    expeditionScene.ts expedições em tempo real: movimento, golpes, a ordem do passo e fim
    expeditionProjectiles.ts  voo e acerto dos projéteis da expedição
    expeditionScaling.ts  escala da expedição: nível pelo poder de quem sai, dano da encostada
    expeditionTeam.ts  revezamento: trocar quem está em campo, quem cai e quem entra
    expeditionSpecials.ts  golpe especial de cada encantado e os estados das visagens
    expeditionLoot.ts  saque próprio da expedição: o que cada visagem da bolsa rende
    expeditionFootprints.ts  pegadas de Rastro no mapa: surgir e pegar
    expeditionModifiers.ts  o que muda numa partida (preparos) e o pagamento do preparo
    expeditionBlessings.ts  bênçãos: a barra que enche, a escolha e o efeito na partida
    expeditionEnemies.ts  visagens no mapa: perseguir, bater, o jeito de cada uma e o Corpo-Seco
    expeditionPaths.ts  o caminho das visagens até a personagem, contornando árvore e água
    expeditionCrowd.ts  as visagens se empurram: duas nunca ficam no mesmo ponto
    expeditionDuel.ts  o Duelo com o Corpo-Seco: o galo, os golpes dele e a volta da mata
    expeditionWaves.ts  as ondas e o mínimo de visagens na tela
    expeditionForest.ts  viradas da mata: a hora do galo, o respiro e a virada
    expeditionForestTurns.ts  o que cada virada traz
    expeditionMule.ts  a Mula sem cabeça: a faixa, as passadas e quem ela queima
    expeditionStumps.ts  os tocos: onde acendem, encher e pagar
    expeditionBotija.ts  a Botija: a luz que foge com um prêmio
    expeditionAttacks.ts  o jeito do golpe comum de cada encantado
    expeditionGuarantee.ts  garantia: quanto a clareira teria rendido no mesmo tempo
    bonds.ts           laços: nível, bônus pessoal e marcos
    expeditionPromises.ts  Promessas: nível, agravos, bônus, Raízes e recorde de cada mapa
    expeditionClose.ts caminho único que fecha a expedição, usado pelo jogo e pelo robô
    expeditionLog.ts   Diário de Expedições: uma linha por volta, exportar em CSV e JSON
    sceneGeometry.ts   distâncias, colisão e ladrilhos livres do mapa
  data/                datasets estáticos e tipados, sem função e sem cálculo
    balance.ts         constantes das fórmulas (ritmo do jogo)
    encantados.ts      encantados e seus pactos
    enemies.ts         visagens e chefes, com as tabelas de itens
    items.ts           Oferendas
    upgrades.ts        melhorias compradas com Patacas
    doors.ts           quando cada lugar da clareira aparece para quem começa
    synergies.ts       bônus de origem da comitiva
    gifts.ts           dom de cada encantado, que vale com ele na comitiva
    specials.ts        golpe especial de cada encantado na expedição
    zones.ts           zonas, estágios e Rastros
    amulets.ts         tipos e raridades de amuleto
    juazeiro.ts        galhos e nós do juazeiro
    world.ts           mapas de expedição: tipos de ladrilho e mapas desenhados em texto
    expeditionLoot.ts  saque de cada mapa: Patacas, XP, Oferendas e chance de amuleto
    expeditionPreparations.ts  preparos pagos com Oferendas antes de partir
    blessings.ts       bênçãos da expedição
    bonds.ts           números e textos dos laços
    enemyBehaviors.ts  o jeito de cada visagem na expedição
    forestTurns.ts     números das viradas da mata, dos tocos e da Botija
    attacks.ts         o jeito do golpe comum de cada encantado na expedição
    promises.ts        números das Promessas: nível, agravos, hora do Corpo-Seco, bônus e Raízes
    index.ts           ponto único de importação dos datasets
  store/               estado global (Zustand), tempo e salvamento
    types.ts           tipagens da store: ações, estado de sessão, retornos
    useGameStore.ts    a store: tick e ações, que só chamam o domínio
    expeditionSession.ts  ações da expedição, passo do mapa e entrega da bolsa
    storeTools.ts      peças comuns da store: gravar o estado novo e aplicar uma entrada
    selectors.ts       dados prontos para a tela, com reaproveitamento de resultado
    expeditionSelectors.ts  dados prontos da expedição (aba, painel, volta, cada quadro)
    expeditionLogSelectors.ts  Diário de Expedições pronto para a tela e para baixar
    threatSelectors.ts perigos que o mapa mostra a tempo (investida, sumiço e Corpo-Seco)
    onboardingSelectors.ts  quando cada lugar da clareira aparece para quem começa, e a frase
    blessingSelectors.ts  textos de uma bênção, com o número tirado do efeito
    signSelectors.ts   o que os sinais por cima do mapa mostram, e o que a caixa das teclas observa
    duelSelectors.ts   o Duelo com o Corpo-Seco pronto para o mapa, e a conta dos golpes dele
    forestSelectors.ts viradas da mata prontas para o mapa
    attackSelectors.ts nome e frase do jeito do golpe de cada encantado
    bondSelectors.ts   laços prontos para a tela
    selectorTools.ts   seletor estável e listas com nome, usados pelos seletores
    eventViews.ts      eventos de combate traduzidos em golpes e linhas de registro
    saveManager.ts     gravação, exportação, importação e conferência do salvamento
    saveExpedition.ts  conferência da expedição salva, do Diário e dos recordes de Promessa
    sanitizeTools.ts   ferramentas pequenas da conferência do salvamento
    gameLoop.ts        liga o tick (mais rápido na expedição) e grava ao esconder ou fechar a aba
    tabGuard.ts        garante que só uma aba cuida do jogo
    tuning.ts          ajustes de teste: troca números de balanceamento com o jogo aberto
    soundCues.ts       qual som cada evento do jogo pede
  components/          componentes visuais burros
    expedition/        expedições: Diário, tela e canvas do mapa (mapRenderer.ts), com o tamanho
                       dele na janela e o mato da sobra (forestBorder), as figuras (creatureShapes, figurePainter, figureMotion), o chão (mapGround), as
                       cores dele (mapPalette), os riscos de perigo (groundCuts, groundMarks), a
                       lama (mudDrawing), o Duelo (duelDrawing), as viradas da mata
                       (forestDrawing, dangerLanes, muleDrawing),
                       os prêmios (stumpDrawing, botijaDrawing, edgeArrows), os golpes (attackDrawing), a
                       forma das coisas (thingShapes), os efeitos curtos (mapEffects) e as vagas de
                       imagem (sprites, spriteImages)
    forest/            por cima do mapa: rosto, vida, golpe, tempo, bolsa, a caixa das teclas, os
                       detalhes da mata parada e o varal das bênçãos
    cover/             a capa e a escolha de quem começa
    GameScreen.tsx     a clareira ou um dos lugares dela, e as janelas
    theme.ts           tons da clareira, cor do papel de cada bioma e textos de origem, raridade e relógio
    guide/             lugares que nascem um a um: o papel com a frase e o que já nasceu
    menu/              botão "Menu" da clareira, suas páginas e "Como jogar"
    settings/          Configurações: a página, o que fica no navegador e o que muda na tela
    header/            as páginas de som e de guardar
    audio/             sons feitos na hora pela Web Audio API (receitas e toque)
    clearing/          a cena: paisagem, luta, as quatro portas, o alto e o último achado
    places/            por dentro de cada lugar: Venda, Porteira, Fogueira e Juazeiro
    rebrota/           confirmação e cerimônia da Rebrota
    modals/            janelas: boas-vindas de volta, salvamento, outra aba
    ui/                peças reutilizáveis: figura, desenho, barras, botão e escolha
    art/               xilogravuras em SVG. cover/ e places/ são gerados
    debug/             painel "Ajustes" (números de balanceamento para testes)
    hooks/             barra movida por ref, escuta dos eventos de combate, sons e teclado da expedição
    DebugView.tsx      painel de debug: métricas, indicador de tick, ausência e controles
  utils/               funções utilitárias puras
    format.ts          números grandes, porcentagem, bônus com sinal, plural, duração e horário
    random.ts          sorteios (simples e por peso) e gerador com semente
    id.ts              gerador de identificador único
    object.ts          comparação de objetos
    base64.ts          Base64 com acentos
    version.ts         versão do jogo, para o Diário
  App.tsx              liga o laço e escolhe a tela: clareira, expedição ou debug
public/sprites/        onde entram as imagens do mapa (lista em docs/SPRITES.md)
tests/                 testes automáticos, incluindo o que vigia a arquitetura (fakeCanvas.ts: canvas
                       de mentira para o mapa. places.ts: entrar e sair dos lugares)
tools/robo/            robô de testes da expedição (fora do jogo; src nunca importa daqui)
docs/                  guia de manutenção, roteiro de teste e histórico
.github/workflows/     publicação automática no GitHub Pages
vite.config.ts         configuração do Vite, incluindo a base /idle/ do site
```

As regras de cada pasta estão na seção 1 do guia de manutenção. Em resumo: número mora em
`src/data`, regra mora em `src/domain` como função pura, a store só coordena e os componentes
só mostram. O teste `tests/architecture.test.ts` falha se alguma dessas regras for quebrada.

## Como o tempo funciona

O jogo não confia no `setInterval`. O campo `lastSaveTimestamp` marca até onde o estado já foi
simulado. Cada `tick` mede o tempo real que passou desde então e simula exatamente esse
intervalo:

- até 2 minutos: conta como jogo aberto e rende 100%, mesmo que a aba esteja em segundo plano;
- mais de 2 minutos: conta como ausência. Rende 50%, com teto de 8 horas, e gera o relatório
  de "bem-vindo de volta" em `offlineReport`.

A simulação pula de evento em evento (próximo golpe ou fim do tempo do chefe). Por isso a mesma
função serve para 0,1 segundo e para 8 horas.

Toda ação da pessoa (comprar, trocar a comitiva, fechar pacto) primeiro simula o jogo até o
instante do clique e só depois é aplicada. Assim uma compra nunca vale para o tempo que já
passou.

O laço usa `setInterval`, não `requestAnimationFrame`, porque o segundo para em abas
escondidas. O desenho fica com o React e com CSS.

### Clareira e expedição

A clareira (o combate por estágios) roda em todo tick sem expedição, com o jogo aberto ou fechado.
Durante uma expedição, o tick anda só com a cena do mapa (`src/store/expeditionSession.ts` chama
`src/domain/expeditionScene.ts`), a clareira fica parada (também com a expedição pausada) e o
laço passa a rodar a cada 16 ms para a personagem andar suave. Na volta, a garantia da clareira
(`src/domain/expeditionGuarantee.ts`) paga pelo menos as Patacas e o XP que a clareira teria
rendido no tempo andado.

- As visagens derrotadas no mapa vão para a bolsa (`src/domain/expedition.ts`). A bolsa é salva.
  A cena (onde estão as visagens, a vida) não é.
- Pegadas de Rastro surgem no chão (`src/domain/expeditionFootprints.ts`). Passar por cima guarda
  um Rastro na bolsa. A expedição é a fonte principal de Rastros: a clareira dá só 15% do que
  dava (`clearingTrailMultiplier`).
- Cada encantado tem um dom (`src/data/gifts.ts`), que vale enquanto ele está na comitiva: mais
  velocidade, Patacas, chance de Oferenda, de Rastro ou dano contra chefes. Os dons entram na conta
  dos multiplicadores (`src/domain/modifiers.ts`), na clareira e na expedição.
- Cada encantado tem um golpe especial próprio na expedição (`src/data/specials.ts`, aplicado por
  `src/domain/expeditionSpecials.ts`). O golpe de quem sai aparece na Porteira, em "Como é a saída".
- O golpe comum também muda com quem bate (`src/data/attacks.ts`): o do Saci atravessa, o do Curupira sai também
  para trás de quem anda, o da Iara respinga, o da Caipora pula e o do Boitatá queima.
- Até quatro vezes por partida a mata muda (`src/data/forestTurns.ts`, regras em `src/domain/expeditionForest.ts`). Em
  cada virada acendem dois tocos com prêmio, ou foge uma luz com uma bênção (a Botija).
- Visagens com jeito próprio (`src/data/enemyBehaviors.ts`, regras em
  `src/domain/expeditionEnemies.ts`): a Visagem da Neblina some e reaparece num ponto
  marcado perto de onde você estava, o Vulto da
  Capoeira avisa e investe em linha reta, o Assombro do Brejo deixa poças de lama. Aos 4
  minutos chega o Corpo-Seco, o chefe do fim; vencer rende como chefe e deixa um amuleto.
- As visagens começam perseguindo a 9 ladrilhos, e essa distância cresce 4 por minuto de partida.
- Promessas (`src/data/promises.ts`, regras em `src/domain/expeditionPromises.ts`): cada mapa libera
  a seguinte à do recorde ou, para quem está forte, a maior até 2 níveis abaixo de quem sai.
  Promessa mais de 4 níveis abaixo rende só 10% das Raízes.
- Laços (`src/data/bonds.ts`, regras em `src/domain/bonds.ts`): sem pegada de pacto a surgir,
  surgem pegadas de laço. Cada uma aperta o laço de quem está em campo ao pegar. O laço dá +5% de
  dano por nível ao próprio encantado e, nos marcos, título, quadra e bônus de origem para toda a
  clareira. Fica na Rebrota.
- Bênçãos (`src/data/blessings.ts`, regras em `src/domain/expeditionBlessings.ts`): a barra
  enche com visagens derrotadas e, cheia, a partida para numa escolha de 1 entre 3. As da
  comitiva valem para quem estiver em campo; as de encantado fortalecem o golpe especial do dono.
- Antes de partir, dá para pagar um preparo com Oferendas (`src/data/expeditionPreparations.ts`):
  mais visagens, mais pegadas ou um golpe especial mais forte. O que muda na partida passa por um
  objeto só, `RunModifiers` (`src/domain/expeditionModifiers.ts`).
- Na volta, a bolsa vira Patacas, XP, Oferendas, Rastros e amuletos pelo saque próprio de cada
  mapa (`src/data/expeditionLoot.ts`, entregue por `src/domain/expeditionLoot.ts`).
- A expedição não roda com o jogo fechado. Ela pausa ao esconder a aba, ao trocar de janela e
  por P, Esc ou o botão de pausa. Parada, mostra os detalhes, e só continua por P, Esc ou
  "Continuar". Uma recarga no meio dela entrega a bolsa como "interrompida". A clareira rende a ausência como sempre.

O mapa é desenhado num canvas, fora do React, a cada quadro do navegador
(`requestAnimationFrame`). O React só desenha os sinais por cima dele e as janelas.

## Salvamento

- Gravação automática no `localStorage`, no máximo uma vez a cada 5 segundos, e na hora ao
  esconder ou fechar a aba.
- `exportSave()` devolve um código em Base64. `importSave(codigo)` troca o jogo atual pelo do
  código. `hardReset()` apaga tudo.
- Todo salvamento lido ou importado passa por uma conferência que descarta ids desconhecidos e
  valores inválidos.
- Só uma aba cuida do jogo. Se ele for aberto em outra aba, a antiga para de simular e de
  gravar (`isOpenInAnotherTab`) e a nova continua de onde o salvamento parou.
- Mudou o formato do `GameState`? Suba `saveVersion` em `balance.ts` e registre a conversão em
  `MIGRATIONS`, dentro de `saveManager.ts`.
- O salvamento está na versão 7. Jogos gravados nas versões anteriores abrem normalmente: a
  versão 1 (antes dos amuletos) ganha mochila vazia e zero Cavacos, a versão 2 (antes da
  Rebrota) começa na edição 1, sem nós no juazeiro, a 4 deixa o mundo aberto, a 5 (antes do
  diário) começa com o Diário de Expedições vazio, e a 6 (antes das Promessas) começa sem Raízes da
  expedição e com recorde 0 nos mapas em que o Diário mostra o Corpo-Seco vencido. O mesmo vale para códigos exportados.
- O Diário de Expedições guarda as últimas 100 expedições (`expeditionLogMaxEntries`) dentro do
  salvamento. A Porteira baixa, em "Últimas saídas", o diário inteiro em CSV ou JSON.

## Amuletos

O primeiro sistema de retenção. Chefes vencidos (60% de chance) e visagens (1,5%) deixam
amuletos, em quatro raridades. Cada amuleto tem um bônus principal, que vem do tipo, e de zero
a três bônus secundários, conforme a raridade. Quanto mais alto o estágio, mais forte ele cai.

- Cada encantado veste um amuleto. Só vale o de quem está na comitiva.
- A mochila guarda 20. Com ela cheia, o que cair vira Cavacos.
- Desmanchar um amuleto rende Cavacos. Cavacos pagam o entalhe, que fortalece o amuleto.
- O desmanche automático transforma em Cavacos, na hora, o que cair até a raridade escolhida.

As regras ficam em `src/domain/amulets.ts`, os números em `src/data/amulets.ts` e em
`src/data/balance.ts`, e a tela em `src/components/places/AmuletChest.tsx`.

## Rebrota e juazeiro

O prestígio. Quando a jornada desacelera, a clareira rebrota: o jogo recomeça do estágio 1 numa
nova edição do folheto, e a pessoa finca Raízes.

- A primeira Rebrota libera no estágio 35 (cerca de 25 minutos). As seguintes, quando renderiam
  pelo menos 3 Raízes. Só conta o que passar do recorde das edições passadas.
- Cada Raiz fincada dá +5% de dano e de Patacas para sempre.
- As Raízes livres compram nós do juazeiro, em três galhos: Força (dano e chefes), Vento
  (começar adiante, comprar melhorias sozinho, render mais na ausência) e Lua (Rastros,
  Oferendas, amuletos). Gastar não tira o bônus das Raízes.
- Fica: encantados, Almanaque, Rastros, amuletos, Cavacos, Raízes e juazeiro. Volta ao começo:
  estágio, Patacas, melhorias, nível dos encantados e Oferendas.
- O Juazeiro só abre quando a Rebrota libera ou no primeiro chefe perdido.

As regras ficam em `src/domain/rebrota.ts` e `src/domain/juazeiro.ts`, os nós em
`src/data/juazeiro.ts`, os números em `src/data/balance.ts`, e a tela em
`src/components/rebrota/`. O design completo está no documento "design-rebrota" do projeto.

## Árvore de componentes

```
App                          liga o laço do jogo e os sons e escolhe a tela
├─ CoverScreen               a capa: Começar ou Continuar (sempre a primeira tela)
│  ├─ CoverArt               a mata seca, quem está na comitiva ou o broto
│  └─ MenuPages, OfflineModal  abertos pelos botões menores
├─ StarterScreen             quem começa com você, em tela cheia, só em jogo novo
├─ ExpeditionScreen          expedição em andamento (fica no lugar da clareira)
│  ├─ ExpeditionCanvas       mapa, efeitos e o mato da sobra, na janela inteira (mapRenderer.ts)
│  ├─ ForestSigns            sinais sem palavra: BodySigns, ClockSigns, BagNews e KeyHints
│  ├─ BlessingChoice         escolha de bênção, num varal
│  ├─ DetailsSheet           a mata parada (P, Esc, pausa ou janela sem foco): os detalhes, a volta,
│  │                         Configurações e Como jogar
│  ├─ TuningCorner           "Ajustes" e a lista de imagens, só com ?ajustes
│  └─ OtherTabNotice
├─ GameScreen                a clareira ou um lugar dela
│  ├─ Clearing               a cena inteira
│  │  ├─ Landscape           a paisagem, nos tons da hora
│  │  ├─ TopBar              Patacas, dia ou noite e GameMenu ("Menu", também com Esc)
│  │  │  ├─ HowToPlayPage    teclas e uma frase por coisa da mata
│  │  │  ├─ SettingsPage     som, texto, movimento, avisos fortes, tela cheia, lugares
│  │  │  └─ SaveMenu         guardar, trazer e apagar (ExportModal, ImportModal, ResetModal)
│  │  ├─ Battle              visagem, vida, caminho até o chefe ou tempo dele
│  │  │  ├─ StageControls    voltar um estágio, chamar o chefe e a chave do avanço
│  │  │  ├─ AttackBars       quem luta, com a barra do golpe (por ref)
│  │  │  └─ FloatingTextLayer  números que sobem (fora do React)
│  │  ├─ Doors               as quatro portas, fechadas ou abertas, com o carimbo
│  │  └─ GuidePaper ou LastFind  a frase de um lugar novo ou o último achado
│  ├─ PlaceScreen            dentro de um lugar: "Voltar", o desenho e a folha
│  │  ├─ ShopPlace           Venda: melhorias na prateleira
│  │  ├─ GatePlace           Porteira: MapPreview, quem entra primeiro e "Partir"
│  │  │  └─ GateSheets       Promessa, preparo, como é a saída. ExpeditionLogPanel: o Diário
│  │  ├─ FirePlace           Fogueira: a roda e as sinergias
│  │  │  ├─ EncantadoPage    quadra, pacto, números e laço (BondBlock)
│  │  │  └─ AmuletChest      baú dos amuletos
│  │  ├─ TreePlace           Juazeiro: galhos, Rebrota (RebrotaConfirmModal), compra automática
│  │  └─ FightStrip          a luta no pé, menos na Porteira
│  └─ OfflineModal, ExpeditionReportModal, RebrotaCeremony, OtherTabNotice
└─ DebugView                 painel de debug, em /?debug
```

Como a tela se mantém leve:

- Cada componente lê da store só o que mostra, por um seletor que devolve a mesma referência
  enquanto o conteúdo não muda. Em 30 segundos de jogo (300 ticks) a tela inteira redesenha
  cerca de 30 vezes, acompanhando os golpes, e não os ticks.
- As barras de ataque e a do tempo do chefe andam por ref e transição de CSS. O componente
  delas não redesenha.
- Os números flutuantes e o tranco do inimigo são feitos direto no elemento, com animação de
  CSS.

## Ajustes de teste

Com `?ajustes` no endereço (por exemplo, `http://localhost:5173/?ajustes`), o botão "Ajustes"
aparece no cabeçalho da clareira e da expedição. Sem ele, o botão some e o jogo roda com os
números do código (as mudanças guardadas voltam na próxima visita com `?ajustes`). Cada partida
com ajuste sai marcada no Diário de Expedições (`tuned`). O painel mostra todos os números
de balanceamento: vida, dano e recompensas das visagens, vida e dano da personagem, ondas,
projéteis, nível dos mapas, chances de queda, melhorias, amuletos, Rebrota e mais. Cada número
muda na hora, fica guardado no navegador (chave `encantados-ajustes`, separada do salvamento) e
volta ao valor do código com "Voltar" ou "Desfazer tudo". O painel também lista as mudanças com
o arquivo onde mudar de vez, para um ajuste bom virar permanente. Depois de um Duelo, mostra
quantos golpes do Corpo-Seco acertaram.

- Lista de campos e como cada um é lido e escrito: `src/store/tuning.ts`. Constante nova em
  `src/data/balance.ts` precisa de um campo em `BALANCE_FIELDS` (o TypeScript acusa se faltar).
- Tela: `src/components/debug/TuningPanel.tsx`. Para esconder o botão dos jogadores, troque
  `SHOW_TUNING_BUTTON` para `false`.

## Painel de debug

Abra `/?debug`. O `DebugView` lê tudo direto da store e não liga o laço (isso é do `App`).
Para adaptar:

- nova métrica: uma linha na lista `metrics` da seção;
- novo botão: uma linha na lista `actions` da seção;
- nova seção: escreva o componente e acrescente uma linha em `SECTIONS`;
- mostrar só algumas seções: `<DebugView sectionIds={['loop', 'save']} />`.

Os botões de teste usam as ações `debugHitEnemy`, `debugGrantGold`, `debugSkipTime`,
`debugGrantAmulet`, `debugGrantRoots` e `rebrota` da store.

## Próximas etapas

1. Caminho 1 (ligar a clareira e a expedição): pronto. Pausa, escala, saque próprio, pegadas e
   preparos com Oferendas.
2. Jogar a expedição e decidir se o combate é divertido. Balancear as ondas e os preparos.
3. Caminho 2 (a comitiva em campo): pronto. Escolher quem entra primeiro, clareira parada com
   garantia, golpe especial de cada encantado, revezamento, dons e calibragem (medida com o
   robô da época, substituído pelo `npm run robo`).
4. Bênçãos da expedição: prontas (01/12/2026), com recalibragem das ondas e do saque.
5. Laços: prontos (01/12/2026). Depois dos pactos, as pegadas da expedição apertam o laço de
   quem está em campo, com bônus de dano, títulos, quadras e bônus de origem.
6. Visagens com jeito próprio e o Corpo-Seco no fim da expedição: prontos (01/12/2026).
7. Repensar a Rebrota com a clareira e as expedições.
8. Som: pronto (02/12/2026), feito na hora pela Web Audio API, com botão de mudo e volume.
   Diário de Expedições e robô de testes novo (`npm run robo`): prontos (02/12/2026). Medir o
   custo de oportunidade da expedição antes de ligar a Rebrota a ela (item 7).
9. Imagens no lugar dos blocos coloridos (docs/SPRITES.md) e controle na tela para celular.
