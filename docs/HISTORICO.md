# Histórico de mudanças

O que mudou em cada etapa e em quais arquivos. A entrada mais nova fica em cima.

## 28/12/2026: textos curtos das bênçãos, e três arquivos a menos

Aprovado pelo CEO em 28/12 (`docs/DIRECAO.md`). Nenhuma regra mudou.

- **Cartas:** nome, uma frase curta e o número grande. A de um encantado continua com o rosto e "Só para: ...". A da
  comitiva não diz mais "Para a comitiva toda", a não ser para o leitor de tela.
- **Detalhes:** as frases novas, mais curtas.
- **O número sai do efeito,** e não do texto: em `src/data/blessings.ts` as frases têm só a vaga dele. Mudar a regra, ou
  um número em "Ajustes", muda o texto junto.
- **Apagados, sem uso:** `expedition/ExpeditionSidePanel.tsx`, `header/ResourceBar.tsx` e `rebrota/JuazeiroTree.tsx`.

Arquivos alterados: `src/store/blessingSelectors.ts` (novo) e `expeditionSelectors.ts`, `src/data/blessings.ts` (textos),
`src/domain/types.ts` (campo `cardText`), `expedition/BlessingChoice.tsx`, `forest/DetailsSheet.tsx` e `forest.css`; os
testes `blessingTexts` (novo), `ExpeditionScreen`, `forestDetails` e `attacks`; `README.md` e os guias.

## 28/12/2026: o pé dos detalhes sempre à vista

Achado do `testador-jogo`: com 10 bênçãos, "Continuar" e "Voltar com a bolsa" ficavam fora da tela em 1366 por 768. Nada
mudou nas regras nem no salvamento.

- **Os botões ficam sempre à vista,** em qualquer janela e com texto grande. Se a folha não cabe, só o miolo rola, com
  uma sombra e uma seta em cima do pé. As setas para cima e para baixo rolam sem tirar o foco de "Continuar".
- **Com 10 bênçãos ou mais,** as folhas do varal ficam mais baixas, com o nome na mesma letra. As 14 cabem sem rolar em
  1366 por 768 e em 1280 por 720.
- **Foco depois da volta:** se logo em seguida um lugar nasce e passa a chamar, o foco vai junto, até a pessoa apertar uma
  tecla ou clicar.

Arquivos alterados: `src/components/forest/DetailsSheet.tsx` e `forest.css`, `clearing/Doors.tsx`; os testes
`forestDetails` e `doors`; `docs/COMO_TESTAR.md`.

## 28/12/2026: consertos do teste e da revisão da mata limpa

Achados do `testador-jogo` e do `revisor`. `saveVersion` continua 7, e as tabelas do robô saíram iguais.

- **Os rostos não tapam mais a porteira nem os prêmios:** a peça que está em cima deles fica quase transparente.
- **Detalhes:** cada bênção tem o nome embaixo da figura. Com 5 ou mais, a vaga da próxima passa para um segundo varal. A
  folha abre sempre no título e cabe na largura com texto grande em 1024.
- **Ao fechar a janela da volta,** o foco cai na porta que chama ou na Porteira. A batida que fechou não entra nela.
- **À noite, as portas quietas ficaram mais claras** (#d6d3c1). Contraste com a cena: Venda 24,1, a mais forte delas; a
  visagem inteira, de 24,3 a 26,1. Ferida, ela desce até 22,6.
- **Entre dois "Novo", chama o lugar da frase,** que é o que abriu por último.
- **Desempenho:** a sobra da janela virou faixas soltas, e as camadas de tamanhos antigos são soltas ao redimensionar.
- **Leitor de tela:** diz a virada da mata que vem e a que está, a porcentagem de cada vida e se o golpe está pronto.
- **Segurar 1, 2 ou 3** desde a troca não escolhe mais a bênção que abriu.

Arquivos alterados: `src/components/forest/` (`LifeBar.tsx` é novo), `expedition/ExpeditionCanvas.tsx`,
`ExpeditionScreen.tsx`, `forestBorder.ts`, `drawingTools.ts`, `spriteImages.ts`, `mudDrawing.ts`, `figurePainter.ts` e
`mapRenderer.ts`, `clearing/Doors.tsx`, `modals/Modal.tsx`, `theme.ts`, `hooks/useExpeditionKeyboard.ts`,
`src/store/signSelectors.ts` e `onboardingSelectors.ts`; os testes `forestSigns`, `forestDetails`, `threats`, `clearing`
e `doors`; `docs/COMO_TESTAR.md` e o guia.

## 28/12/2026: mata limpa e portas de papel

Pedido do CEO de 28/12 (`docs/DIRECAO.md`): o mapa sozinho na tela, os controles só nas primeiras vezes, o resto na
pausa ou numa tecla, e portas que parecem clicáveis sem o mouse. A regra está em `docs/direcao-arte/01d-mata.md`.
`saveVersion` continua 7, nenhuma regra do jogo mudou, e as tabelas do robô saíram iguais.

- **O mapa ocupa a janela.** Continuam 20 por 12 ladrilhos à vista, e a sobra vira folha de papel escura. Saíram o
  cabeçalho, a coluna do lado e as faixas do canvas. O mapa é desenhado no tamanho da tela, com teto de 2 pontos por
  pixel, e cada ladrilho cai em pontos inteiros: não embaça.
- **Sinais sem palavra:** rosto, vida e medalha do golpe embaixo à esquerda; quem espera a vez, só com duas ou três
  pessoas; o sol num cordel, com a caveira na hora do Corpo-Seco. Número só no minuto cheio, nos últimos 30 segundos, nos
  10 antes do Corpo-Seco e com a vida até 30%. No Duelo, a vida dele e seis blocos de 10 segundos.
- **O sinal dá passagem:** com quem está em campo embaixo dele, fica quase transparente.
- **Caixa das teclas:** cada linha some quando a pessoa usa, e não volta depois de aprendida. "Teclas na mata", em
  Configurações: "Só no começo", "Sempre" ou "Nunca". Fica no navegador, e nunca no salvamento.
- **Detalhes:** uma tela só no lugar da pausa, do painel e do Menu da mata. Abre com P, Esc, no botão de pausa e quando a
  janela perde o foco. Outras teclas não fecham mais: há o que ler. 1, 2 e 3 trocam de quem a folha fala.
- **Espaço:** só aperta um botão recém-aberto depois de solto e de 0,6 segundo. Enter e clique valem sempre.
- **Bênçãos** num varal, com um desenho para cada uma e os textos de antes.
- **Portas:** a fechada é chão; a aberta é papel com contorno e sombra dura; a que chama é tinta num recorte amarelo, uma
  por vez. À noite o papel escurece, para não chamar mais que a visagem.
- **Saíram da tela:** a linha "Mata: calma" (o nome da virada continua no mapa) e "Qualquer tecla continua".

Medidas, num computador sem placa de vídeo, com 32 visagens: 60 quadros por segundo em 1366 por 768 e em 1920 por 1080,
antes e depois. Em 2560 por 1440, 58 a 59; em 1440 por 900 com tela de dois pontos por pixel, 60. Pintar um quadro leva 2,1
ms em 1366 e 3,8 ms em 1920. Uma primeira versão pintava a sobra numa tela por cima do mapa inteiro, e caía para 36 a 40 em
2560: agora são faixas soltas nos lados.

Arquivos novos: `src/components/forest/` (sinais, caixa das teclas, detalhes, varal e `forest.css`),
`expedition/forestBorder.ts` e `TuningCorner.tsx`, `hooks/useFocusInside.ts`, `useForestView.ts`, `useSpaceGuard.ts` e
`useStoreRead.ts`, `src/store/signSelectors.ts`, desenhos em `art/places/` (saem de `exportar-mata.py`) e os testes
`keyLessons`, `forestSigns` e `forestDetails`. Alterados: `expedition/` (tela, canvas, bênção, mapa e camadas),
`hooks/useExpeditionKeyboard.ts`, `menu/`, `settings/`, `modals/Modal.tsx`, `clearing/Doors.tsx` e `TopBar.tsx`,
`places/PlaceScreen.tsx` e `MapPreview.tsx`, `art/placeArt.ts`, `theme.ts`, `GameScreen.tsx`, `src/index.css`,
`src/store/expeditionSelectors.ts`, os testes de tela, `README.md`, `docs/COMO_TESTAR.md` e o guia. Sem uso agora:
`expedition/ExpeditionSidePanel.tsx` e `header/ResourceBar.tsx`.

## 28/12/2026: consertos do teste dos lugares

Achados do `testador-jogo` na clareira com lugares. `saveVersion` continua 7, e nenhum número mudou.

- **Tempo do chefe dentro dos lugares:** a faixa do pé diz "Escapa em N s", em papel cheio nos últimos 10. Na Porteira,
  que não tem faixa, um aviso embaixo do nome.
- **Texto grande em 1024:** as portas não cobrem mais as barras de ataque; os galhos do Juazeiro ficam um embaixo do
  outro quando não cabem lado a lado; e "Saber mais" cresce com a folha, com a ação antes dos números.
- **Menu no celular:** fica dentro da tela com qualquer número de Patacas. Se não couber, o alto quebra em duas linhas.
- **Baú:** "Vestir" continua na mesma pessoa e mostra o que ela vestiu. Ele diz quantos amuletos há, mostra três por
  linha, avisa "Há mais embaixo" e traz os melhores primeiro (raridade, entalhe e bônus principal).
- **"Pacto"** apaga depois que a pessoa viu na Fogueira quem dá para trazer. Volta só com alguém novo. A lembrança fica no
  navegador (`encantados-guia`), e não no salvamento.

Arquivos alterados: `src/components/places/BossClock.tsx` e `hooks/useHasMoreBelow.ts` (novos);
`places/AmuletChest.tsx`, `EncantadoPage.tsx`, `FightStrip.tsx`, `FirePlace.tsx`, `PlaceScreen.tsx` e `TreePlace.tsx`;
`clearing/AttackBars.tsx`, `Doors.tsx`, `FloatingTextLayer.tsx`, `GoldChip.tsx` e `TopBar.tsx`; `guide/guideProgress.ts`;
`src/store/selectors.ts`; os testes `clearing`, `GameScreen` e `doors`; `docs/COMO_TESTAR.md` e
`docs/GUIA_DE_MANUTENCAO.md`.

## 28/12/2026: consertos da revisão dos lugares

Achados de `docs/direcao-arte/partes/revisao-lugares.md`. `saveVersion` continua 7, e nenhum número mudou.

- **O Menu da clareira** abre por cima das portas. Elas apareciam desenhadas em cima dele.
- **O foco do teclado** não cai mais no nada quando o botão apertado some: "Abrir", "Ver a comitiva", "Vestir em".
- **Na Porteira,** a frase do guia aparece embaixo do nome do lugar. Antes, contava como vista sem ninguém ler.
- **O número de dano** nasce à esquerda da visagem, e não em cima dela.
- **"Avançar sozinho"** é explicado ao passar o mouse e em "Como jogar".
- **O último achado** usa os nossos desenhos, e o rosto de quem subiu de nível.
- **A moeda** dos botões da Venda tem furo também no botão de contorno.
- **Textos:** "Bornal fundo" fala em baú, e não em mochila. Saiu a palavra "aba" do que já é lugar.
- **Testes** para três regras: dentro de um lugar só nasce o que é dele, o baú cede a um pacto pronto, e antes das
  Promessas a saída é na 0.

Arquivos alterados: `src/components/hooks/useKeepFocus.ts` (novo); `clearing/TopBar.tsx`, `LastFind.tsx`,
`FloatingTextLayer.tsx` e `StageControls.tsx`; `places/PlaceScreen.tsx`, `FirePlace.tsx` e `ShopPlace.tsx`;
`guide/GuidePaper.tsx`, `menu/HowToPlayPage.tsx`, `theme.ts`, `hooks/useLastFind.ts`; `src/store/eventViews.ts`,
`tuning.ts`; `src/data/juazeiro.ts` (texto); comentários em `src/data`, `src/store` e `src/domain/types.ts`; os testes
`GameScreen`, `clearing` e `doors`; `docs/COMO_TESTAR.md`, `docs/GUIA_DE_MANUTENCAO.md`.

## 28/12/2026: a clareira é um lugar, e as abas saíram

Entrega 9: a estrutura A de `docs/direcao-arte/01c-abertura.md`, seção 5. `saveVersion` continua 7, e nenhuma regra do
jogo mudou.

- **Clareira em tela cheia:** a luta no meio e, no próprio desenho, Venda, Porteira, Fogueira e Juazeiro. Fechados, são a
  lenha apagada, a porteira com tábua e o broto. No alto, só Patacas, dia ou noite e Menu. A visagem ganha talhos conforme
  perde vida.
- **Cada lugar é uma tela inteira,** a um clique, com "Voltar" ou Esc. O foco volta à porta. Na Venda, na Fogueira e no
  Juazeiro, a luta segue numa faixa no pé.
- **A porta só chama com algo a fazer:** "Novo", "Gastar" (uma vez por expedição), "Pacto", "Vestir", "Rebrotar", "Fincar".
- **Porteira:** a vista do mapa e "Partir". Promessa, preparo, Diário ("Últimas saídas") e regras ("Como é a saída") são
  uma linha cada, que abre no lugar do mapa.
- **Fogueira:** a página de cada encantado junta quadra, pacto, golpe, dom e laço. A mochila virou o baú, com os amuletos
  num barbante.
- **Estágios** ficam embaixo das marcas: "Voltar um estágio", "Próximo", "Mais alto", "Chamar o chefe", "Avançar sozinho".
- **O registro** virou o último achado. Derrota comum não aparece mais.
- **A volta da expedição** é uma tela inteira: quem saiu na frente entra pela porteira, e o resto fica em "Ver tudo".
- **A passagem de volta** no mapa é a porteirinha de papel, e não mais um quadrado roxo.
- **Boitatá:** o rosto pequeno não corta mais o focinho.
- **Jogo de antes** abre com as portas todas, sem frase.

Arquivos novos: `src/components/clearing/` e `places/` (várias peças vieram de `arena/`, `party/`, `progress/`, `header/`,
`rebrota/`, `expedition/ExpeditionsPanel.tsx` e `ui/Tabs.tsx`), `art/placeArt.ts` e `art/places/`, `ui/Drawing.tsx`,
`guide/useGuide.ts`, `hooks/useLastFind.ts`, `src/store/encantadoSelectors.ts`, `tests/clearing.test.tsx`,
`tests/places.ts`, `docs/direcao-arte/abertura-fonte/exportar-lugares.py`, capturas 40 a 71 em
`docs/direcao-arte/capturas/jogo/`. Alterados: `GameScreen.tsx`, `theme.ts`, `src/index.css`, `guide/`, `ui/Figure.tsx` e
`Meter.tsx`, `modals/Modal.tsx` e `ExpeditionReportModal.tsx`, `cover/StarterScreen.tsx`,
`expedition/ExpeditionLogPanel.tsx`, `mapRenderer.ts` e `thingShapes.ts`, `src/store/onboardingSelectors.ts`,
`selectors.ts` e `expeditionSelectors.ts`; os testes de tela; `README.md` e os guias.

## 28/12/2026: última leva antes de o CEO jogar

Achados de `docs/direcao-arte/partes/revisao-codigo-1.md` e `teste-abertura.md`. `saveVersion` continua 7.

- **Uma novidade por volta.** Depois da primeira expedição, abrir um lugar não solta o próximo: ele espera um minuto ou a
  volta seguinte. Nada nasce com uma janela aberta. A tabela de `01c-abertura.md` tem a nota.
- **Porteira:** os mapas vêm primeiro, com "Partir" à vista. O preparo fica recolhido, e a linha diz o escolhido.
- **Um Saci só:** os rostos aprovados aparecem também nas barras de ataque, na Comitiva e no Almanaque.
- **Janelas:** o Tab dá a volta dentro delas. Enter fecha a volta, a ausência e a Rebrota, e o espaço não. Janela mais alta
  que a tela começa no título.
- **Urucum só no que machuca** (decisão 4): o número das abas virou contorno; o amuleto épico, três filetes de tinta; e o
  carimbo da Rebrota, tinta.
- **Frases:** a do preparo voltou a aparecer. "Travou?" só para quem viu um chefe escapar. A da Porteira não some mais
  para a da Venda.
- **Textos:** "Apagar tudo" cita laços, Raízes e amuletos. "Trazer um jogo", sem jogo, não fala em "jogo atual".
  "Movimento" avisa que o mapa ainda não muda.
- **Tela:** texto grande em 1024 não esmaga mais a arena. Em 390, o nome do jogo cabe na capa.
- **Números** das portas foram para `src/data/doors.ts`.

Arquivos alterados: `src/data/doors.ts` (novo) e `index.ts`; `src/store/onboardingSelectors.ts`;
`src/components/guide/GuidePaper.tsx` e `guideProgress.ts`, `expedition/ExpeditionsPanel.tsx` e `duelDrawing.ts`,
`art/coverFigures.ts`, `ui/Figure.tsx` e `Tabs.tsx`, `modals/Modal.tsx`, `SaveModals.tsx`, `OfflineModal.tsx` e
`ExpeditionReportModal.tsx`, `rebrota/RebrotaCeremony.tsx`, `settings/SettingsPage.tsx`, `cover/CoverScreen.tsx`,
`arena/AttackBars.tsx`, `GameScreen.tsx`, `theme.ts`; `src/App.tsx`; `src/index.css`; os testes `doors`, `menu`, `cover`,
`gameSounds`, `GameScreen` e `ExpeditionScreen`; `README.md`, `docs/GUIA_DE_MANUTENCAO.md`, `docs/COMO_TESTAR.md`,
`docs/ROBO_DE_TESTES.md`, `docs/direcao-arte/01c-abertura.md`.

## 28/12/2026: o Corpo-Seco nasce sempre à vista

Em 5 de 16 chegadas ele nascia atrás da faixa de cima da tela. Agora o lugar desconta as faixas de cima e de baixo, a figura
e o aviso dele (`DUEL.arrivalInset`), também com a câmera na beira do mapa.

Arquivos alterados: `src/data/duel.ts`, `src/domain/expeditionDuel.ts`, `types.ts`, `tests/duel.test.ts`.

## 28/12/2026: consertos de tela do teste jogado

Achados em `docs/direcao-arte/partes/teste-versao-1.md`. `saveVersion` continua 7.

- **Lago encostado na lama** troca de cor junto com o chão, no Duelo.
- **"Ele vai embora em 10 s."** aparece embaixo dos pés de quem joga. Vai para cima se o Corpo-Seco está embaixo.
- **"Corpo-Seco chegou!"** nasce acima do nome dele.
- **A volta diz o prêmio do Duelo:** "As que fugiram caíram junto: +12% na bolsa".
- **Partir com a página rolada** volta ao topo, onde está o mapa.
- **O Diário de Expedições** fica fechado, numa linha que abre.
- **Texto grande:** a figura da clareira cede altura, e a barra de ataque cabe no começo do jogo.

Arquivos alterados: `src/components/expedition/mapGround.ts`, `mapRenderer.ts`, `duelDrawing.ts`, `mapEffects.ts`,
`ExpeditionScreen.tsx` e `ExpeditionLogPanel.tsx`; `src/components/modals/ExpeditionReportModal.tsx`;
`src/components/arena/EnemyCover.tsx`; `src/store/expeditionSelectors.ts`; `tests/duelScreen.test.ts`,
`tests/ExpeditionScreen.test.tsx`; `docs/COMO_TESTAR.md`.

## 28/12/2026: a capa e a escolha em tela cheia

Entrega 5 de `docs/direcao-arte/partes/custo-2c.md`, pela seção 2 de `01c-abertura.md` e pela arte de `abertura.html`.
`saveVersion` continua 7.

- **O jogo abre numa capa.** Quem nunca jogou lê "Começar", com a mata seca e o broto. Quem volta lê "Continuar", com a
  comitiva na frente e quanto a ausência rendeu. O foco já está no botão: `Enter` basta.
- **Escolha em tela cheia,** com os três rostos aprovados em 28/12, e a quadra só de quem está escolhido.
- **A clareira rende por baixo da capa,** no mesmo laço. Os golpes dela ficam calados ali.
- **A janela da ausência e a da volta interrompida** aparecem depois de "Continuar". Quem já abriu "Ver tudo" não vê a da
  ausência de novo.
- **Tela cheia escolhida antes** volta no clique de "Começar" ou "Continuar".
- **"Apagar tudo" leva à capa,** e o Menu da clareira tem "Capa".
- **O foco do teclado** virou anil. Era urucum, que é só do que machuca (decisão 4).

Medido no navegador, em 1366 x 768. Palavras e botões na primeira tela: de 406 e 19 para 14 e 3. Na escolha: 48 e 4. Na
clareira do segundo zero: de 274 e 15 para 25 e 1.

**Ficou de fora:** a folha de passagem entre as telas.

Arquivos alterados: `src/components/cover/CoverScreen.tsx` e `CoverArt.tsx`, `src/components/menu/MenuPages.tsx`,
`src/components/art/coverFigures.ts` e `art/cover/*.svg` (novos); `modals/StarterModal.tsx` virou
`cover/StarterScreen.tsx`; `src/App.tsx`, `GameScreen.tsx`, `header/AppHeader.tsx`, `menu/GameMenu.tsx`,
`modals/OfflineModal.tsx`, `ui/Button.tsx`, `theme.ts`, `hooks/useGameSounds.ts`, `guide/GuidePaper.tsx`;
`src/index.css`; `tests/cover.test.tsx` (novo), `tests/ExpeditionScreen.test.tsx`, `tests/gameSounds.test.tsx`,
`tests/menu.test.tsx`, `tests/GameScreen.test.tsx`, `tests/doors.test.tsx`;
`docs/direcao-arte/abertura-fonte/exportar-capa.py` (novo); `README.md`, `docs/GUIA_DE_MANUTENCAO.md`,
`docs/COMO_TESTAR.md`.

## 28/12/2026: um botão "Menu" e as Configurações

Entrega 4 de `docs/direcao-arte/partes/custo-2c.md`, pelas seções 2 e 3 de `01c-abertura.md`. `saveVersion` continua 7: as
escolhas moram no navegador (`encantados-configuracoes`), fora do salvamento.

- **Um botão "Menu"** no lugar de Som, volume, Exportar, Importar e Apagar tudo, nas duas telas. Abre também com Esc.
- **Na clareira a luta segue. Na mata a partida pausa,** e só "Continuar" ou Esc voltam. P continua sendo a pausa rápida.
- **Configurações:** som, volume, tamanho do texto, movimento, avisos fortes, tela cheia e "Abrir todos os lugares", que só
  aparece para quem ainda tem lugar fechado.
- **Avisos fortes** muda mesmo o mapa: o risco no chão fica quase tinta e 55% mais grosso, e o aviso soa mais alto.
- **"Como jogar"** tem as teclas e uma frase por coisa da mata.
- **"Guardar o jogo"** junta exportar, trazer e apagar. Não aparece na mata.

**Ficou de fora:** texto grande e movimento reduzido dentro do mapa, trocar teclas (entrega 10) e "Dicas do guia"
(entrega 8).

**Testes antigos que mudaram de propósito:** os que achavam som, exportar, importar e apagar no cabeçalho
(`tests/gameSounds.test.tsx`, `tests/GameScreen.test.tsx`).

Arquivos alterados: `src/components/menu/GameMenu.tsx` e `HowToPlayPage.tsx`, `src/components/settings/SettingsPage.tsx`,
`SettingRow.tsx`, `fullscreen.ts` e `usePageSettings.ts`, `src/components/ui/Choice.tsx` (novos); `settings/preferences.ts`,
`header/AppHeader.tsx`, `SaveMenu.tsx` e `SoundControl.tsx`, `modals/Modal.tsx` e `SaveModals.tsx`, `ui/Button.tsx`,
`expedition/ExpeditionScreen.tsx`, `ExpeditionCanvas.tsx`, `mapPalette.ts`, `mapRenderer.ts` e `groundMarks.ts`,
`hooks/useExpeditionKeyboard.ts` e `useGameSounds.ts`, `audio/soundRecipes.ts`; `src/App.tsx`; `src/index.css`;
`tests/menu.test.tsx` (novo), `tests/gameSounds.test.tsx`, `tests/GameScreen.test.tsx`, `tests/doors.test.tsx`; `README.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `docs/COMO_TESTAR.md`.

## 28/12/2026: os lugares da clareira nascem um a um

O CEO achou que o jogo "tem MUITA informação logo após abrir". Entrega 3 de `docs/direcao-arte/partes/custo-2c.md`, pela
tabela da seção 6 de `01c-abertura.md`. `saveVersion` continua 7: nada novo é salvo.

- **Jogo novo abre só com a luta.** Cada aba nasce quando passa a servir, uma novidade por vez, com um carimbo "Novo" e uma
  frase curta no pé da tela. A próxima espera a pessoa abrir a anterior, ou 60 segundos.
- **Dentro das abas também:** as melhorias aparecem conforme as Patacas ganhas; o preparo e o Brejo Escuro, na 2ª saída; as
  Promessas, na 3ª ou quando o Corpo-Seco chega. Antes disso a saída é na Promessa 0, sem dizer.
- **O gatilho só lê dado que nunca volta atrás,** e o que nasceu não fecha, nem na Rebrota.
- **Jogo de antes abre com tudo,** sem frase. A marca de jogo novo fica no navegador, gravada na escolha de quem começa.
  Jogo trazido de fora também abre com tudo.
- **Nomes:** "Melhorias" virou "Venda", e "Expedições" virou "Porteira" (decisão A9).
- **A Porteira abre com uma frase.** O texto longo foi para "Como funciona", fechado (decisão T3).
- **Cabeçalho:** "Patacas" ganhou o nome por extenso.

A frase do amuleto perdeu o fim ("na Fogueira"), porque a Fogueira ainda não existe.

Arquivos alterados: `src/store/onboardingSelectors.ts`, `src/components/guide/GuidePaper.tsx`, `guideProgress.ts` e
`src/components/settings/preferences.ts` (novos); `src/components/GameScreen.tsx`, `ui/Tabs.tsx`,
`expedition/ExpeditionsPanel.tsx`, `progress/UpgradesPanel.tsx`, `party/AlmanacPanel.tsx`, `arena/ArenaPanel.tsx`,
`arena/EnemyCover.tsx`, `header/AppHeader.tsx`, `header/ResourceBar.tsx`, `modals/StarterModal.tsx`,
`modals/SaveModals.tsx`; `tests/doors.test.tsx` (novo), `tests/GameScreen.test.tsx`; `README.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `docs/COMO_TESTAR.md`.

## 28/12/2026: o Duelo com o Corpo-Seco aparece na tela

A regra do Duelo já valia, mas a tela não mostrava nem a roda nem as raízes. Entrega 2 de
`docs/direcao-arte/partes/custo-2c.md`, só o mínimo para jogar. `saveVersion` continua 7.

- **Golpes no chão, por baixo das figuras:** a varrida é uma roda de lâminas em volta dele, que enche como ponteiro. As
  raízes são galhos que crescem do meio. Na metade do aviso a roda fecha o anel, os galhos buscam o vizinho, e só então
  aparece o vermelho, nas pontas. A beira de fora é a de verdade.
- **A linha da investida dele** muda de forma quando trava, e não na metade do aviso. O par vermelho fica no trecho que
  está na tela, perto de quem joga, mesmo com a linha de 11 ladrilhos.
- **Tonto:** ele tomba para a frente, com "Tonto!" em cima e cinco marcas que se apagam.
- **Faixa de cima:** na luta, a vida dele, em cor de osso, e quanto falta para ele ir embora, no lugar do tempo da partida
  e da bolsa. A barra sai de cima da cabeça dele. Faltando 10 segundos, a frase aparece uma vez em cima de quem joga, por
  1,5 segundo. Se há golpe avisado, ela espera.
- **Outra folha de chão** do galo ao silêncio, apagada, para só os dois terem cor.
- **Painel "Ajustes":** quantos golpes do Corpo-Seco saíram e quantos acertaram, na partida ou no último Duelo.
- **Consertos:** o painel dizia "Corpo-Seco chega em 0 s" depois que ele ia embora. O aviso da investida dele era medido
  com o tempo do Estouro. Quem fugia do galo ganhava um "?".

**Ficou para a entrega 6:** o varal, a folha que cai, o cartaz, as lições, a casca que racha e a sombra. O mapa continua sem
noite própria (decisão 7).

Arquivos alterados: `src/store/duelSelectors.ts` e `src/components/expedition/duelDrawing.ts` (novos); `src/store/types.ts`,
`useGameStore.ts`, `expeditionSession.ts`, `expeditionSelectors.ts`; `src/components/expedition/mapRenderer.ts`,
`ExpeditionSidePanel.tsx`; `src/components/debug/TuningPanel.tsx`; `tests/duelScreen.test.ts` (novo),
`tests/ExpeditionScreen.test.tsx`, `tests/TuningPanel.test.tsx`; `README.md`, `docs/GUIA_DE_MANUTENCAO.md`,
`docs/COMO_TESTAR.md`.

## 28/12/2026: o golpe de trás do Curupira volta, no Duelo

No Duelo não há ninguém atrás, e o segundo golpe do Curupira ia embora sem acertar. Agora ele dá a volta e vai no
Corpo-Seco, com a mesma força de antes (0,6 de um golpe). Fora do Duelo nada muda. `saveVersion` continua 7.

- **Números:** `DUEL.backShot`, em `src/data/duel.ts`: quanto ele vira e até onde voa.
- **Medido com o robô,** Curupira sozinho, 48 partidas por perfil, diferença de nível 0: no agressivo, de 67% para 93% de
  vitórias. No cauteloso, de 0% para 2%.

Arquivos alterados: `src/domain/expeditionAttacks.ts`, `expeditionProjectiles.ts`, `types.ts`; `src/data/duel.ts`;
`src/store/tuning.ts`; `tests/duel.test.ts`; `docs/GUIA_DE_MANUTENCAO.md`.

## 28/12/2026: o mapa de papel e o perigo riscado no chão

O CEO achou a linha de investida clara demais e por cima das figuras, e pediu algo "marcado no chão, mais leve de ver".
Também tirou a barra de vida das visagens (T8) e o vermelho do crítico e da vida do inimigo (T11). Entrega 1 de
`docs/direcao-arte/partes/custo-2c.md`. `saveVersion` continua 7.

- **Chão de papel:** a cor da capa da Mata Atlântica, com capim riscado, trilha clara, água com ondas e mato em leque. A
  beira do que barra é a única linha forte. As cores moram num arquivo só (`mapPalette.ts`).
- **Perigo no chão, por baixo de todas as figuras:** investida, cova da Neblina, faixa do Estouro e da Mula. São talhos em
  45 graus, em cor de terra. Aberto ainda mira, fechado já vem: na metade do aviso os talhos crescem e se encontram, e a
  Neblina abre os olhos. Vale em cinza.
- **O vermelho** ficou num par de talhos da investida, o mais perto de quem joga que esteja à vista, antes dos pés dela, e
  nos dentes da faixa da Mula. A Neblina não tem nenhum.
- **Visagem sem barra de vida:** com 40% da vida ou menos, abrem cinco talhos no corpo, nunca no rosto.
- **Crítico em tinta, num estouro de papel,** igual na clareira e no mapa. A vida do inimigo na capa é de tinta.
- **Consertos de leitura:** beira de papel em volta das figuras, quem está mais embaixo passa na frente, "!" colados viram um,
  sai o aro vermelho onde a Neblina some, e um coração partido avisa a vida baixa (30%).
- **Prêmio em cima de um risco fica por baixo dele.** Perigo continua ganhando de prêmio.
- **Na névoa,** os riscos voltam por cima dela, com quem investe, o Corpo-Seco e quem está no claro.
- **"Como jogar"** diz "Risco no chão é perigo". Dizia "Vermelho no chão".

**Testes antigos que mudaram de propósito:** a marca da Neblina ficava por cima das visagens e agora fica por baixo
(`tests/threats.test.ts`), e os que citavam o vermelho, o amarelo e a linha antigos (`tests/prizeScreen.test.ts`,
`tests/forestScreen.test.ts`).

**A noite do mapa não existe ainda** (decisão 7): o chão é o mesmo de dia e à noite.

Arquivos alterados: `src/components/expedition/mapPalette.ts`, `groundCuts.ts` e `groundMarks.ts` (novos), `mapGround.ts`,
`dangerLanes.ts`, `mapRenderer.ts`, `figurePainter.ts`, `creatureShapes.ts`, `thingShapes.ts`, `mapEffects.ts`,
`muleDrawing.ts`, `drawingTools.ts`, `forestDrawing.ts`, `sprites.ts`, `ExpeditionSidePanel.tsx`;
`src/components/arena/EnemyCover.tsx`; `src/index.css`; `src/store/threatSelectors.ts`; `tests/groundMarks.test.ts` (novo);
`README.md`, `docs/GUIA_DE_MANUTENCAO.md`, `docs/COMO_TESTAR.md`.

## 27/12/2026: o Duelo com o Corpo-Seco

O CEO decidiu ter o Duelo em 27/12, "fazer já e com o Duelo único", e aceitou a regra (D1 a D6) em 28/12. O perigo dele (D7)
espera a partida do CEO. Regra em `docs/direcao-arte/partes/duelo.md`, medidas em `duelo-medidas.md`. `saveVersion` continua 7:
a cena não é salva.

- **A passagem:** 6 segundos antes da hora dele o galo canta, e as visagens vão embora. Ele nasce entre 6 e 9 ladrilhos,
  dentro da tela. São até 60 segundos, e não nasce ninguém. Depois, 3 segundos de silêncio, e a mata volta.
- **Três golpes, um por vez, sem sorteio.** Perto, a varrida, com três raízes por fora da Promessa 1 em diante, no
  caminho de quem foge reto. No meio, a investida, que mira onde a pessoa vai estar e trava 0,35 segundo antes da
  corrida. Longe, as raízes secas, da Promessa 1 em diante.
- **A investida dele:** corrida de 6 para 9, e distância de 6 para 11 (`src/data/enemyBehaviors.ts`). Mira até 7
  ladrilhos à frente.
- **Tonto:** a investida que bate em árvore de dentro do mapa, depois de 2 ladrilhos de corrida, para ele por 2,5
  segundos, levando 1,5 vez o dano. Na beira e na água ele só para.
- **Prêmio:** vencer rende 12% a mais em Patacas e XP, em qualquer Promessa. Quem fugiu volta com a mesma vida se ele não
  cair.
- **Vida dele:** de 0,6 para 1,3 vez a de chefe da clareira, agora em `DUEL.hpMultiplier`.
- **Especiais nele:** Pés virados e Assobio duram metade, e o Redemoinho não o tira do lugar.
- **Robô:** vê a roda, as marcas e a linha travada como perigo no chão, e sabe que ele tonto não é perigo.
- **A tela** entrou em 28/12, na entrada mais acima.

Medido com o robô, já com a corrida de 11, 48 partidas por perfil, reação 0,3, na diferença de nível 0: o cauteloso foi de
2% para 48% de vitórias, e o agressivo, de 81% para 94%. **O robô quase nunca cai no Duelo:** 0 de 257, e 1 de 257 vendo os
golpes com 0,6 segundo de atraso.

Arquivos alterados: `src/domain/expeditionDuel.ts` e `src/data/duel.ts` (novos), `expeditionEnemies.ts`,
`expeditionScene.ts`, `expeditionSpecials.ts`, `expeditionWaves.ts`, `expedition.ts`, `expeditionClose.ts`, `types.ts`;
`src/data/balance.ts`, `enemyBehaviors.ts`, `index.ts`; `src/store/tuning.ts`; `tools/robo/sceneReader.ts`,
`steering.ts`; `tests/duel.test.ts` (novo); `README.md`, `docs/GUIA_DE_MANUTENCAO.md`.

## 27/12/2026: as visagens se empurram

Decisão do CEO: "visagens devem realmente empurrar, ou seja, nao se acumular no mesmo pixel". Em 26/12 o empurrão foi
avaliado para o travamento, e não foi preciso. Agora o motivo é outro: ler o bando. `saveVersion` continua 7.

- **Regra:** entre os centros de duas visagens cabem 0,8 ladrilho (`enemyPushGap`), e 1 entre uma visagem e o
  Corpo-Seco (`enemyPushBossGap`). Mais perto que isso, elas se afastam, a até 4 ladrilhos por segundo.
- **Quem não sai do lugar:** o Corpo-Seco, que abre caminho, e quem avisa a investida. Quem corre na investida
  atravessa. Quem some não ocupa lugar e volta na marca.
- **Sem sorteio.** Mesma seed, mesmo resultado, mas as partidas do robô deixam de ser as de antes.
- **Teste antigo que mudou:** em `tests/attacks.test.ts`, a segunda visagem da queimadura do Boitatá foi de 0,5 para 1
  ladrilho da primeira. A meio ladrilho elas se empurram.

Medido com o robô, 64 partidas, reação 0,3, com 20 visagens ou mais no mapa:

| | Antes | Depois |
|---|---|---|
| Distância até a vizinha mais perto, metade e pior 10% | 0,14 e 0 | 0,80 e 0,77 |
| Dividem o mesmo ponto (menos de 0,1 e de 0,3) | 35% e 50% | 0,1% e 0,8% |
| Chegam ao fim | 66% | 63% |
| Encostadas por minuto | 10,4 | 10,1 |
| Encostam ao mesmo tempo em quem fica parada (30 visagens) | 30 | 3 |

Arquivos alterados: `src/domain/expeditionCrowd.ts` (novo), `expeditionScene.ts`; `src/data/balance.ts`;
`src/store/tuning.ts`; `tests/crowd.test.ts` (novo), `tests/attacks.test.ts`; `README.md`,
`docs/GUIA_DE_MANUTENCAO.md`.

## 26/12/2026: acertos da revisão e encostada mais leve para quem sai com menos gente

- **O caminho dependia de quem pisou primeiro:** o campo de caminho é guardado por ladrilho, mas partia do ponto exato da
  personagem. O primeiro canto pisado decidia o caminho das partidas seguintes, e a mesma seed podia dar outro
  resultado no robô (regra 11). Agora parte do centro do ladrilho. Teste novo em `tests/chase.test.ts`.
- **Encostada:** 4% da vida viraram 3% (`enemyContactHpFraction`), por causa do começo duro do Curupira sozinho.
- **Encostada do time:** a geral, do Brejo, de 0 para 0,15 (`enemyContactTeamBonus`). A da Beira, de 0,05 para 0,2
  (`contactTeamBonus`). O trio leva quase o mesmo de antes: 3,9% no Brejo (eram 4%) e 4,2% na Beira (eram 4,4%).
- **Mínimo na tela, mais firme:** quem ainda vinha de fora da tela já contava como à vista, e um time muito forte
  seguia com a tela rala no primeiro minuto. Agora não conta, e nunca vêm mais visagens juntas que o próprio mínimo.
- **Dica da tela:** "ande dentro do círculo do toco até o aro encher".

Chega ao fim com 5 minutos de clareira, Promessa 0, reação 0,3, 100 partidas por número:

| Comitiva | Mapa | Jogo no ar (PR #13) | Só os consertos | Com a encostada nova |
|---|---|---|---|---|
| Curupira | Beira | 16% | 16% | 35% |
| Curupira | Brejo | 29% | 24% | 25% |
| Curupira, Caipora e Boitatá | Beira | 50% | 51% | 62% |
| Curupira, Caipora e Boitatá | Brejo | 48% | 49% | 51% |

O começo melhorou na Beira. No Brejo ficou igual, dentro do erro da medida (uns 10 pontos para cada lado).

O jogo do CEO refeito, 30 partidas por caso, segundos por partida com até 2 visagens à vista:

| Partida do Diário | Jogo no ar | Agora | Pior trecho seguido |
|---|---|---|---|
| 3, Beira | 24,5 s | 4,7 s | de 20 s para 7 s |
| 4, Brejo | 20,0 s | 4,9 s | de 22 s para 9 s |

Antes desse último acerto do mínimo na tela, em 12 casos (três iniciais, uma dupla e dois trios, com 5 e com 20
minutos), 32 partidas por mapa em cada: a chegada ao fim foi de 50% para 61%, a bolsa de 2,54 para 2,91 vezes a clareira (15% a mais) e as visagens derrubadas de 74 para 95. Quem mais
passou a derrubar foram o Saci e a Iara sozinhos. A bolsa não foi rebaixada: é decisão do CEO.

A escada das Promessas ficou mais leve quando as visagens estão no nível de quem sai, e igual para cima. Medida do
`revisor` na versão final, com dois dos comandos de `docs/calibragem-v8.md` e 40 partidas por diferença:

| Nível das visagens menos o de quem sai | Jogo no ar | Agora | Meta |
|---|---|---|---|
| -2 | 85% | 92% | 70% ou mais |
| 0 | 30% | 55% | 30% a 50% |
| +2 | 18% | 12% | 10% a 20% |
| +4 | 0% | 0% | menos de 5% |

A diferença 0 passou um pouco da meta, mas o erro com 40 partidas é maior que essa sobra.

Arquivos alterados: `src/domain/expeditionPaths.ts`, `src/domain/expeditionWaves.ts`, `src/data/balance.ts`,
`src/data/world.ts`, `src/components/expedition/ExpeditionSidePanel.tsx`, `tests/chase.test.ts`, `tests/prizes.test.ts`,
`tests/waves.test.ts`, `docs/calibragem-v8.md`.

## 26/12/2026: visagens que contornam, tocos com lugar para rodar e tela que não esvazia

Três pontos da sessão do CEO de 25 e 26/12, e um defeito achado na leitura do Diário. `saveVersion` continua 7. A
encostada mudou depois, na entrada de cima. As tabelas do robô mudam: o caminho, os lugares dos tocos e os
nascimentos mudam todas as partidas.

- **Visagem presa em quina:** elas andavam em linha reta e paravam atrás de um bloco ou da lagoa. Agora seguem um campo
  de caminho (`src/domain/expeditionPaths.ts`, novo): uma busca só, a partir do ladrilho da personagem, serve para
  todas. Com linha livre para o corpo inteiro, vão reto. Vale para o Corpo-Seco. A investida e a fila do Estouro
  continuam retas e param em árvore: é o abrigo da pessoa. O passeio não travava e não mudou.
- **Tocos:** o círculo foi de 1,3 para 2,6 ladrilhos de raio (4 vezes a área), para a pessoa rodar dentro dele. Ele
  pede chão livre (`minOpenShare`), e as folgas (`exitGap`, `laneGap` e a nova `pairGap`) contam da beira, então, na
  hora em que acende, o círculo nunca encosta na faixa da Mula, na passagem de volta nem no outro. As passadas
  seguintes da Mula acendem em cima da pessoa, e aí podem cruzar o círculo. Para caber, os tocos acendem até 9
  ladrilhos da pessoa (eram 8). Nos cantos do mapa, ou com a faixa da Mula acesa (cerca de 1 em cada 10), mais longe.
- **Tela vazia:** há um mínimo de visagens à vista, 3 no começo e mais 1,5 por minuto
  (`src/domain/expeditionWaves.ts`, novo, que ficou também com as ondas). Abaixo dele, nasce uma a cada 0,4 segundo,
  logo fora da tela, metade das vezes do lado para onde a pessoa anda. Vale também durante a virada, com as visagens
  dela. Não vale no respiro do galo nem depois que o Corpo-Seco chega.
- **Dano contra chefes no mapa:** o dom do Boitatá, os amuletos, o Juazeiro, a sinergia e o laço de fogo prometiam dano
  contra chefes, e a expedição não contava. Agora todo golpe que acerta o Corpo-Seco leva o bônus: comum, extra,
  especial e queimadura. A Mula não, porque tira parte da vida. O nível de partida não muda.
- **Robô:** prevê a visagem que contorna (`detour`), roda dentro do círculo do toco e usa a conta do motor para
  saber quem tem a pista (`hasTrail`).

Medido com o robô (reação 0,3, Promessa 0). "Presa": perseguindo de longe e com menos de 0,3 ladrilho de saldo em 1,5 s.

| | Antes | Depois |
|---|---|---|
| Tempo de perseguição presa, trio | 20,6% | 0,3% |
| Visagens presas por minuto, trio | 35 | 1,2 |
| Parada de verdade, sem sair do lugar | 7% a 17% | 0,0% |
| Corpo-Seco preso (parado de verdade) | 19,6% (6% a 24%) | 0,4% (0,0%) |
| Vida que custa encher um toco, só trocando o raio | 7,0% | 3,7% |
| Tocos pagos, em todas as comitivas | 78% | 92% |
| Jogo do CEO refeito, partida 3: até 2 à vista | 24,5 s por partida | 5,9 s |
| O mesmo, no segundo minuto | 23% do tempo | 3% |

O 0,3% que sobra é visagem que vai e volta porque a pessoa trocou de lado do obstáculo. Segurar o lado escolhido foi
testado e piorou. Empurrar as que andam empilhadas não foi preciso: 47% andam coladas em outra, contra 49% antes.
Trazer de volta quem ficou longe da tela também não: sobra pouco tempo vazio para isso resolver.

- **Testes novos:** `tests/chase.test.ts`, `tests/waves.test.ts` e `tests/bossDamage.test.ts`.
- **Testes antigos que mudaram:** `tests/attacks.test.ts` e `tests/forest.test.ts` montam a cena com o Corpo-Seco
  vencido, para ninguém nascer nela. Em `tests/prizes.test.ts`, o par de tocos com menos de 90 graus era até 5% dos
  casos. Agora é até 1% sem a Mula, e até 12% com a faixa dela acesa num canto.

Arquivos alterados: `src/domain/expeditionPaths.ts` e `expeditionWaves.ts` (novos), `expeditionEnemies.ts`,
`expeditionScene.ts`, `sceneGeometry.ts`, `expeditionStumps.ts`, `expeditionForestTurns.ts`, `expeditionMule.ts`,
`expeditionSpecials.ts`, `expedition.ts`, `types.ts`; `src/data/balance.ts`, `forestTurns.ts`; `src/store/tuning.ts`;
`tools/robo/brain.ts`, `sceneReader.ts`, `steering.ts`; os testes acima; `README.md`, `docs/COMO_TESTAR.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `docs/ROBO_DE_TESTES.md`, `docs/expedicao-variada.md`.

## 25/12/2026: calibragem v8, com comitivas que existem

Números medidos com as três iniciais sozinhas, em dupla e em trio. Tabelas, tentativas e o que não coube em
`docs/calibragem-v8.md`. As metas são propostas do líder, e o CEO ainda não confirmou. `saveVersion` continua 7.

- **Encostada do time:** Beira de 0,5 para 0,05, e a geral (Brejo) de 0,05 para 0. O 0,5 vinha de um trio impossível.
- **Encostada:** 3% da vida e mais 18% por nível viraram 4% e 12%. O começo pesa mais, e o fim, menos.
- **Jeito de bater:** o extra vale 0,6 (era 0,4), e o Saci atravessa 1 visagem a mais (eram 2). A frase dele mudou.
- **Curupira:** o segundo projétil sai para trás de quem anda, e não para o lado oposto ao do alvo.
- **Estouro:** a fila nunca sai com menos de 5 Vultos (`stampede.minLine`), mesmo com o mapa cheio. O número também
  está no painel de ajustes.
- **Bolsa:** multiplicadores da Beira de 3,25 para 2,7 e do Brejo de 3,35 para 2,85.
- **Resultado com 20 minutos:** trios de 8% para 55% de chegada ao fim na Beira e de 38% para 43% no Brejo. Escada das
  Promessas: 89%, 35%, 15% e 0% nas diferenças -2, 0, +2 e +4.
- **Pés virados do Curupira:** recarga de 8 para 6 segundos (`src/data/specials.ts`), por último. Sozinho com 5 minutos,
  ele foi a 15% na Beira e 35% no Brejo, no cauteloso. No jogo que estava no ar, eram 0% e 5%.
- **Depois do teste no navegador:** o toco enche em 3 segundos, e não 4. A bênção Pés bem virados para em 1 vez, e não
  2. O prêmio de um toco que saiu por cima da tela não fica mais solto no alto: só a medalha da borda aparece
  (`isInView`, em `edgeArrows.ts`).
- **Fora da meta:** antes dessas trocas, o Curupira sozinho no começo do jogo (3% e 13%), o Saci sozinho na Beira (93%), os trios do Brejo e
  a distância entre as iniciais (de 2,7 a 3,3 vezes; a meta era 2).
- **Testes antigos que mudaram:** o Saci acerta mais 1, e não 2 (`tests/attacks.test.ts`); e, com o mapa cheio, a fila do
  Estouro passa do teto (`tests/forest.test.ts`).

Arquivos alterados: `src/data/attacks.ts`, `balance.ts`, `expeditionLoot.ts`, `forestTurns.ts`, `specials.ts`,
`world.ts`;
`src/domain/expeditionAttacks.ts`, `expeditionForest.ts`, `expeditionForestTurns.ts`, `types.ts`; `src/store/tuning.ts`;
`tests/attacks.test.ts`, `tests/forest.test.ts`; `docs/calibragem-v8.md` (novo), `docs/expedicao-variada.md`,
`docs/GUIA_DE_MANUTENCAO.md`.

## 24/12/2026: expedição variada, acertos da revisão

O `revisor` jogou 3.250 partidas ao acaso (6,2 milhões de passos) sem travar o jogo normal, e achou isto:

- **Mapa congelado com `?ajustes` em zero:** toco ou poça de raio zero criava uma tela de tamanho zero, o desenho dava
  erro e o mapa parava até o fim da partida. Agora a camada tem no mínimo 1 pixel (`createLayer`, em
  `spriteImages.ts`), e o próximo quadro é pedido antes de desenhar: um erro de desenho não apaga mais o mapa.
- **Virada junto do chefe:** da Promessa 5 em diante, a terceira virada ainda estava no mapa quando o Corpo-Seco
  chegava. `bossMarginSeconds` foi de 20 para 30.
- **Escolha de bênção:** a que vem de um toco ou da Botija agora diz "Prêmio".
- **"Aos 4 minutos chega o Corpo-Seco":** era falso da Promessa 2 em diante. Virou "Perto do fim".
- **Evento novo sem desenho** volta a dar erro de tipo (`mapEffects.ts` não tem mais `default`).
- **Mula com `maxEscape` enorme** não trava mais a conta de saída.
- **Testes novos:** a poça que fecharia a saída, o toco de cura antes da Mula, a camada sem tamanho e o título do prêmio.

## 24/12/2026: expedição variada, partes 3 e 4: prêmios e golpes na tela e no som

O desenho e o som dos tocos, da Botija e do golpe de cada encantado. Nenhuma regra, número ou salvamento mudou.

- **Verde-claro no chão quer dizer "chegue perto"**, o contrário da faixa vermelha. O perigo sempre fica por cima do
  prêmio: a primeira versão deixava a luz da Botija e a roda do toco cobrirem a marca da Neblina.
- **Tocos:** o toco com o prêmio flutuando em cima (coração com cruz na cura, estrela com fita na bênção), uma roda
  verde do tamanho exato do alcance e um aro que enche em volta. Enchendo, sobem faíscas e o prêmio cresce. Pago,
  brilha. Apagado, some em meio segundo, sem som forte nem brilho.
- **Botija:** o pote de barro com ouro numa luz dourada com raios, aos pulinhos, com rastro de faíscas.
- **Setas na borda:** fora da tela, uma medalha com o mesmo símbolo do prêmio.
- **Marca da Neblina, também na Cerração:** o disco enche de vermelho com o aviso e tem a beira amarela das faixas. O
  fantasma continua por cima.
- **Golpes:** cada tiro tem a forma e a cor de quem atirou, mesmo depois da troca. Saci: redemoinho que gira.
  Curupira: meia-lua, e outra menor para trás. Iara: gota, que espirra em volta do alvo. Caipora: o caititu, que
  pula para a segunda visagem. Boitatá: bola de fogo, que deixa brasa no chão. O especial continua a bola azul.
- **Números de dano:** a tela só escreve o do golpe principal. O evento `hit` marca o dano a mais com `isExtra`.
- **Defeito antigo:** "Corpo-Seco chegou!" e "vencido!" nunca apareciam no mapa, só o aro. Agora aparecem.
- **Som:** receitas definitivas dos tocos e da Botija, a chegada da Botija e um timbre por golpe (`ATTACK_RECIPES`),
  com no máximo uns 11 por segundo. Toco pago e Botija pega calam a cura e a bênção que vêm junto. Medido no Chrome
  com peso para o ouvido: os prêmios ficam de 1 a 10 decibéis abaixo do aviso do chefe, e os golpes, de 13 a 16. O
  teste agora mede assim também. Ninguém ouviu ainda com caixa de som.
- **Textos:** uma linha com o golpe comum na aba Comitiva e no painel do mapa. "Como jogar" caiu de 14 itens para 9,
  com menos da metade das letras. O painel juntou as linhas da bolsa e só mostra o preparo quando há um.
- **Tempo de desenho:** com 32 visagens, 8 tiros, 12 efeitos e 14 números no Chrome sem placa de vídeo, a média por
  quadro fica entre 3,3 ms e 3,8 ms (mediana de 7 medidas). Em partidas do robô, o máximo foi 4 tiros e 3 efeitos.
- **Teste antigo que mudou:** `getEdgeArrow` agora vem de `edgeArrows.ts` (`tests/threats.test.ts`).

Arquivos alterados: `src/components/expedition/thingShapes.ts`, `stumpDrawing.ts`, `botijaDrawing.ts`,
`attackDrawing.ts`, `mapEffects.ts` e `edgeArrows.ts` (novos), `mapRenderer.ts`, `ExpeditionCanvas.tsx`,
`ExpeditionSidePanel.tsx`, `figurePainter.ts`, `spriteImages.ts`, `creatureShapes.ts`, `forestDrawing.ts`,
`dangerLanes.ts`; `src/components/party/PartyPanel.tsx`; `src/components/audio/soundRecipes.ts`, `soundEngine.ts`;
`src/components/hooks/useGameSounds.ts`; `tests/prizeScreen.test.ts` (novo), `fakeCanvas.ts`, `forestSounds.test.ts`,
`gameSounds.test.tsx`, `ExpeditionScreen.test.tsx`, `GameScreen.test.tsx`, `threats.test.ts`; `README.md`,
`docs/COMO_TESTAR.md`, `docs/GUIA_DE_MANUTENCAO.md`, `docs/SPRITES.md`.

## 24/12/2026: expedição variada, parte 4: cada encantado bate do seu jeito

Parte 4 de `docs/expedicao-variada.md`. Só na expedição: a clareira bate como sempre. `saveVersion` continua 7.

- **O alvo leva sempre o golpe inteiro.** O que o jeito acerta a mais vale 0,4 do mesmo golpe
  (`extraShare`, em `src/data/attacks.ts`, com o nome e a frase de cada um).
- **Saci, Pé de vento:** atravessa a primeira visagem e acerta até 2 atrás dela.
- **Curupira, Passo ao contrário:** sai outro projétil para trás de quem anda. A primeira versão saía para o lado
  oposto ao do alvo e quase não acertava: quem foge tem o bando de um lado só.
- **Iara, Respingo:** acerta quem está a até 1,2 ladrilho do alvo, e deixa todos a 70% da velocidade por 0,8 s.
- **Caipora, Salto do caititu:** pula para a visagem mais perto do alvo, a até 3 ladrilhos dele.
- **Boitatá, Fogo que fica:** o alvo queima, e a queimadura inteira soma 0,4 em 2 segundos.
- **Crítico:** o extra é uma parte do golpe que saiu, com o crítico dele. Não há sorteio a mais.
- **Dois caminhos:** cada projétil é um golpe inteiro, com o jeito dele. Extra não dá extra.
- **Estados que se juntam:** o mais fraco não apaga nem estica o mais forte. O golpe da Iara não prolonga o
  Assobio, e o do Boitatá não prolonga o Rastro de fogo. Antes, uma queimadura fraca esticava a forte.
- **Bênçãos:** Mão benta e Vento a favor param em 3 vezes (eram 5), e Dois caminhos, em 1 (eram 2). Sobra
  escolha até o fim: o robô mais forte levou 23 bênçãos, e quem sai sozinho tem 25. No fim dessas partidas,
  algumas escolhas mostram 2 opções em vez de 3.
- **Tela:** cada projétil diz quem atirou e se é o extra (`ownerId` e `isExtra`), e o evento `hit` também marca o dano a
  mais (`isExtra`), para o mapa só escrever o número do golpe principal. Três eventos novos, sem som:
  `splash`, `bounce` e `ignite`. O nome e a frase do jeito saem em `PartyCardView.attack` e
  `ExpeditionHudView.attack`.
- **Robô, defeito antigo:** mirar o golpe especial é andar para lá, e o Boitatá podia pisar na passagem de volta
  sem querer. Agora ele não mira por cima dela.
- **Teste antigo que mudou:** "o projétil comum para na primeira visagem" usava o Saci, que agora atravessa. Passou
  a usar um encantado sem jeito (`tests/expedition.test.ts`).

Cada encantado sozinho (3 perfis, 12 partidas cada, reação 0,3, Promessa 0), em visagens por partida, contra a média
dos cinco. "Antes" é o mesmo jogo com o extra em zero, com 8 partidas por perfil:

| Encantado | 0 min, Beira | 0 min, Brejo | 20 min, Beira | 20 min, Brejo | Visagens a mais com o jeito |
|---|---|---|---|---|---|
| Saci | +96% → +77% | +81% → +70% | +86% → +78% | +85% → +93% | +14% a +42% |
| Curupira | -52% → -57% | -52% → -66% | -44% → -56% | -33% → -49% | -6% a +20% |
| Iara | -13% → +19% | -25% → +33% | +7% → +17% | +7% → +24% | +31% a +141% |
| Caipora | -42% → -39% | -48% → -32% | -50% → -28% | -53% → -46% | +39% a +79% |
| Boitatá | +11% → 0% | +44% → -5% | +1% → -10% | -6% → -21% | -10% a +19% |

A meta era até 25% da média. O Boitatá fica dentro, e a Iara passa só no Brejo sem clareira. **Saci, Curupira e Caipora continuam fora, e já
estavam:** a vida das visagens acompanha o dano de um golpe, então quem bate mais vezes por segundo derruba mais, e
isso vale também na clareira. O jeito novo aproximou a Caipora. A linha do
Curupira é da primeira versão. Com o segundo projétil saindo para trás de quem anda, ele derrubou de 20% a 38% a
mais que isso (16 partidas por perfil), e é assim que ficou.

Medida do conjunto (`--minutos 20 --partidas 12 --reacao 0.3`, Promessa 0), antes de todas as partes → depois:

| Comitiva, mapa e perfil | Chega ao fim | Visagens | Bolsa ÷ clareira | Prêmios pegos |
|---|---|---|---|---|
| Curupira e Caipora, Beira, cauteloso | 0% → 8% | 16 → 26 | 1,06 → 1,59 | 48% |
| Curupira e Caipora, Beira, agressivo | 0% → 0% | 40 → 63 | 2,17 → 2,55 | 67% |
| Curupira e Caipora, Brejo, cauteloso | 33% → 50% | 16 → 25 | 1,11 → 2,00 | 63% |
| Curupira e Caipora, Brejo, agressivo | 17% → 25% | 29 → 61 | 2,08 → 2,60 | 77% |
| Saci, Beira, cauteloso | 50% → 100% | 73 → 100 | 2,38 → 3,12 | 56% |
| Saci, Beira, agressivo | 42% → 100% | 235 → 183 | 2,71 → 4,46 | 100% |
| Saci, Brejo, cauteloso | 17% → 75% | 44 → 95 | 1,74 → 3,39 | 53% |
| Saci, Brejo, agressivo | 67% → 67% | 273 → 179 | 5,49 → 4,77 | 98% |
| Trio, Beira, cauteloso | 0% → 8% | 35 → 36 | 1,56 → 1,75 | 17% |
| Trio, Beira, agressivo | 0% → 0% | 41 → 71 | 2,34 → 2,50 | 40% |
| Trio, Brejo, cauteloso | 8% → 42% | 20 → 39 | 1,65 → 2,39 | 36% |
| Trio, Brejo, agressivo | 0% → 25% | 49 → 94 | 2,38 → 3,17 | 58% |

São 12 partidas por grupo, então uma partida vale 8 pontos no desfecho. O Saci sozinho passou da meta (50% a 75%
chegam ao fim, e o cauteloso rende de 1,5 a 2,5 vezes a clareira). As outras comitivas melhoraram e continuam
abaixo dela na Beira. Fica para a calibragem. Em 336 partidas com Promessas 0, 2 e 4, os cinco sozinhos e os
três trios reais, nenhum erro nem travamento.

Arquivos alterados: `src/data/attacks.ts`, `src/domain/expeditionAttacks.ts`, `src/store/attackSelectors.ts` e
`tests/attacks.test.ts` (novos); `src/data/blessings.ts`, `index.ts`; `src/domain/types.ts`, `catalog.ts`,
`expeditionScene.ts`, `expeditionProjectiles.ts`, `expeditionSpecials.ts`; `src/store/expeditionSelectors.ts`,
`selectors.ts`, `soundCues.ts`, `tuning.ts`; `tools/robo/brain.ts`; `tests/expedition.test.ts`,
`tests/robo.test.ts`; `docs/GUIA_DE_MANUTENCAO.md`, `docs/ROBO_DE_TESTES.md`, `README.md`.

## 24/12/2026: expedição variada, parte 3: tocos e Botija

Parte 3 de `docs/expedicao-variada.md`. O prêmio depende dos pés, e nunca do dano. `saveVersion` continua 7.

- **Tocos:** com a virada acendem dois, a 5 a 8 ladrilhos da personagem, um com cura de 25% da vida e outro com uma
  escolha de bênção. Ficam separados por 90 graus ou mais, vistos dela, em lugar a que dá para chegar andando,
  fora da faixa acesa da Mula e longe da saída. Só nos cantos do mapa não cabe um par a 90 graus: vale o
  mais aberto.
- **Encher:** 4 segundos somados a até 1,3 ladrilho. Sair não perde o que encheu. Um paga e o outro apaga. No fim
  da virada, os dois apagam.
- **Bênção de prêmio:** não desconta a barra de bênção nem encarece as próximas. Se a barra encher no mesmo passo,
  as duas escolhas abrem, uma depois da outra. Sem bênção para oferecer, o prêmio vira cura.
- **Botija:** quinta virada. As visagens do mapa voltam espalhadas, e uma luz aparece a 6 a 8 ladrilhos e foge a 3,2
  ladrilhos por segundo (a personagem anda a 4). Contorna árvore e água e não chega perto da saída.
  Encostar abre uma bênção de prêmio. O golpe não mira nela. Com cinco viradas e quatro horas, uma fica de
  fora de cada partida.
- **Sorteio:** a ordem das viradas agora sai de cinco, e o lugar dos prêmios é mais um sorteio. Todas as partidas do
  robô mudaram de 0:40 em diante.
- **Eventos e sons:** `stumpLit`, `stumpPaid`, `stumpFaded`, `botijaCaught` e `botijaLost`, com receitas provisórias.
- **Tela:** `frame.forest.stumps` e `frame.forest.botija` (`src/store/forestSelectors.ts`), e `isGift` na escolha de
  bênção.
- **Diário:** campo `prizes`, com os prêmios pegos. É opcional: a versão do formato continua 3, e linha sem ele
  continua igual. No CSV, é a última coluna.
- **Robô:** vai ao toco de cura com a vida baixa e ao de bênção com ela alta, persegue a Botija e larga se o lugar
  encheu, se a vida está no fim ou se não dá mais tempo. O resumo ganhou "prêmios da mata pegos". Em 336 partidas
  de todo tipo, pegou 56% (a meta era de 40% a 80%). Varia muito: o Saci agressivo pega quase todos, e o trio
  cauteloso na Beira, 17%.
- **Testes antigos que mudaram:** a leitura das viradas (`tests/forest.test.ts`) e as últimas colunas do CSV
  (`tests/expeditionLog.test.ts`) ganharam os campos novos.

Só com esta parte, sem a 4 (Curupira e Caipora, 20 min, reação 0,3, 12 partidas), contra as medidas da parte 2:
visagens 21 → 23 e 40 → 72 na Beira, 23 → 20 e 41 → 60 no Brejo (cauteloso e agressivo). Chega ao fim 0% → 8%,
0% → 0%, 25% → 25% e 8% → 0%. As bênçãos do agressivo foram de 7 para 13 por partida.

Arquivos alterados: `src/domain/expeditionStumps.ts`, `expeditionBotija.ts` e `tests/prizes.test.ts` (novos);
`src/data/forestTurns.ts`; `src/domain/types.ts`, `expeditionForest.ts`, `expeditionForestTurns.ts`,
`expeditionBlessings.ts`, `expeditionClose.ts`, `expeditionLog.ts`, `sceneGeometry.ts`; `src/store/forestSelectors.ts`,
`expeditionSelectors.ts`, `saveExpedition.ts`, `soundCues.ts`, `tuning.ts`; `src/components/audio/soundRecipes.ts`
(receitas provisórias); `tools/robo/brain.ts`, `profiles.ts`, `sceneReader.ts`, `runExpedition.ts`, `report.ts`;
`tests/forest.test.ts`, `expeditionLog.test.ts`, `robo.test.ts`, `sound.test.ts`, `tuning.test.ts`;
`docs/GUIA_DE_MANUTENCAO.md`, `docs/ROBO_DE_TESTES.md`, `README.md`.

## 24/12/2026: expedição variada, parte 2: as viradas na tela e no som

O desenho e o som das viradas da entrada de baixo. Nenhuma regra, número ou salvamento mudou.

- **Respiro:** o galo canta, a luz do mapa baixa e o nome da virada aparece grande por uns 2 segundos, com a
  figura de quem vem. Com a personagem no alto da tela, o nome vai para baixo.
- **Faixa vermelha com beira amarela quer dizer "saia daqui"**, no Estouro e na Mula. O laranja enche do lado de
  onde o perigo vem, e, cheia a faixa, ele sai. As setas correm para onde ele vai.
- **Estouro:** as linhas paralelas viravam confusão. A fila inteira agora é uma faixa só, que para onde uma
  árvore ou a água para o Vulto: o chão limpo atrás dela mostra o abrigo.
- **Cerração:** a névoa fecha pelas beiras em volta da personagem e deixa limpo o alcance do golpe. As marcas,
  as linhas de investida e o Corpo-Seco ficam por cima dela. Com todas sumindo juntas, as linhas de cada
  Neblina até a marca saíram: eram cinco riscos cruzados.
- **Atoleiro:** lama nova, escura e com brilho molhado, para se separar da trilha, da água e do Assombro. A lama
  cobria árvore e água. Agora as duas aparecem por cima dela.
- **Mula sem cabeça:** espera na beira da tela, com "!", batendo os cascos cada vez mais rápido. Atravessa a galope,
  com fogo no lugar da cabeça, o chão queimando atrás e brasas.
- **Defeitos do primeiro desenho, achados na tela:** a faixa vermelha fraca virava cor de terra em cima da grama; na
  faixa em pé, o rabo e o fogo da Mula saíam cortados; e na espera as patas dela tremiam sem ritmo.
- **Painel:** uma linha fixa, "Mata: calma", "Mata: vem aí Estouro" ou "Mata: agora, Estouro". "Como jogar" ganhou
  uma linha para todas as viradas.
- **Som:** receitas definitivas do galo, da faixa da Mula, da travessia e da chegada de cada virada
  (`TURN_RECIPES`). O tocador ganhou nota que cresce e segura (`attack`, `hold`) e chiado filtrado, para sopro e
  tremor de chão. Nenhum passa do aviso do chefe. Com uma virada no mapa, o aviso comum de visagem toca com menos da
  metade do volume e no máximo uma vez a cada 1,2 segundo.
- **Tempo de desenho:** com 32 visagens no Chrome sem placa de vídeo, a média por quadro ficou entre 2,2 ms
  (Estouro) e 3,5 ms (névoa fechando) em todas as viradas. Sem virada, 2,8 ms. É a mediana de 7 medidas.
- **Volume medido no Chrome,** com peso para o ouvido: o galo, o sopro e a travessia quase empatam com o aviso do
  chefe, e os outros ficam de 3 a 5 decibéis abaixo. Ninguém ouviu ainda com caixa de som.

Arquivos alterados: `src/components/expedition/dangerLanes.ts`, `muleDrawing.ts` e `mudDrawing.ts` (novos),
`forestDrawing.ts`, `drawingTools.ts`, `mapRenderer.ts`, `mapGround.ts`, `figurePainter.ts`, `ExpeditionCanvas.tsx`,
`ExpeditionSidePanel.tsx`; `src/components/audio/soundRecipes.ts`, `soundEngine.ts`;
`src/components/hooks/useGameSounds.ts`; `tests/forestScreen.test.ts` e `tests/forestSounds.test.ts` (novos),
`tests/fakeCanvas.ts`, `tests/gameSounds.test.tsx`, `tests/ExpeditionScreen.test.tsx`; `docs/COMO_TESTAR.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `README.md`.

## 24/12/2026: expedição variada, parte 2: viradas da mata

Parte 2 de `docs/expedicao-variada.md`. A cena nova não é salva, e `saveVersion` continua 7.

- **Horas:** aos 0:40, 1:30, 2:20 e 3:10 o galo canta. Por 6 segundos nada nasce, as visagens comuns perdem a
  pista por 3 segundos, e as que a tela não mostra se recolhem com a vida que tinham. Depois a virada chega
  e dura 20 segundos, e a onda de sempre recomeça. A ordem é sorteada na montagem da cena, sem repetir.
- **Estouro:** uma fila de Vultos na borda da tela avisa e investe junta, sem mirar ninguém. A árvore é o
  abrigo.
- **Cerração:** só Neblinas, que somem juntas 3 vezes, com até 5 marcas no chão. A névoa da tela é só leitura.
- **Atoleiro:** Assombros, com até 14 poças. A lama nova nunca fecha a saída de quem está em campo.
- **Mula sem cabeça:** uma faixa de 3 ladrilhos acende por 2,5 segundos, e a Mula atravessa o mapa, 3 vezes.
  Tira 60% da vida das visagens, 8% da do Corpo-Seco e 12% da pessoa. Só acende onde há saída a até 5 passos.
- **Bolsa:** quem se recolhe não foi derrotado e nunca entrou na bolsa. O que a Mula derruba conta como
  visagem derrotada. A regra 1 continua valendo.
- **Corpo-Seco:** virada a menos de 20 segundos da chegada dele, ou com ele no mapa, é pulada.
- **Sorteio:** a ordem das viradas sai depois das primeiras visagens da partida. O começo é o mesmo de antes,
  e de 0:40 em diante todas as partidas do robô mudaram.
- **Robô:** lê a faixa, as linhas da fila e as marcas como perigo no chão e sai delas. O respiro não conta
  como travamento.
- **Sons:** quatro ids novos (`rooster`, `forestTurn`, `muleWarn` e `mulePass`).
- **Ajustes:** todos os números das viradas estão no painel, no grupo delas.
- **Testes antigos que mudaram:** as cenas montadas à mão ganharam o campo `forest`, sem viradas
  (`tests/blessings.test.ts`, `bonds.test.ts`, `enemies.test.ts`, `expedition.test.ts`, `specials.test.ts`).
  Nenhum valor esperado mudou.

Medida (Curupira e Caipora, `--minutos 20 --partidas 12 --reacao 0.3`, Promessa 0), antes → depois:

| Mapa e perfil | Chega ao fim | Visagens | Bolsa ÷ clareira |
|---|---|---|---|
| Beira, cauteloso | 0% → 0% | 16 → 21 | 1,06 → 1,37 |
| Beira, agressivo | 0% → 0% | 40 → 40 | 2,17 → 1,91 |
| Brejo, cauteloso | 33% → 25% | 16 → 23 | 1,11 → 1,77 |
| Brejo, agressivo | 17% → 8% | 29 → 41 | 2,08 → 2,33 |

Nenhuma falha do robô. São 12 partidas por grupo, então uma partida vale 8 pontos no desfecho.

Arquivos alterados: `src/data/forestTurns.ts`, `src/domain/expeditionForest.ts`, `expeditionForestTurns.ts`,
`expeditionMule.ts`, `src/store/forestSelectors.ts` e `tests/forest.test.ts` (novos); `src/data/index.ts`;
`src/domain/types.ts`, `expeditionScene.ts`, `expeditionEnemies.ts`, `sceneGeometry.ts`;
`src/store/expeditionSelectors.ts`, `threatSelectors.ts`, `soundCues.ts`, `tuning.ts`;
`src/components/audio/soundRecipes.ts`; `tools/robo/brain.ts`, `sceneReader.ts`, `steering.ts`,
`stuckDetector.ts`, `runExpedition.ts`; os testes citados; `docs/GUIA_DE_MANUTENCAO.md`, `README.md`.

## 24/12/2026: expedição variada, parte 1: cara própria

Parte 1 de `docs/expedicao-variada.md`. Só desenho: nenhuma regra, número ou salvamento mudou. O robô não
usa nenhum destes arquivos.

- **O problema:** todas as visagens eram o mesmo quadrado vermelho, e todos os encantados, o mesmo
  amarelo. Só o nome escrito separava, e com 20 na tela ninguém lê nome.
- **Figuras:** cada encantado e cada visagem tem forma e cor próprias, nas mesmas poses das xilogravuras
  da clareira (`src/components/expedition/creatureShapes.ts`, novo). São caminhos escritos no código, sem
  arquivo de imagem.
- **Vida:** as figuras olham para o lado em que andam, balançam ao andar e param quando param. A Neblina, a
  Iara, o Boitatá e o Assombro se mexem também parados. Quem avisa que vai investir treme, e quem investe se
  inclina para a frente. A visagem que leva golpe clareia por um instante (`figureMotion.ts`, novo).
- **Estados por cima da forma:** lenta fica azul, queimando ganha labaredas, sem a pista tem "?", avisando
  tem "!" e sumindo vira só o contorno. Quem está em campo fica vermelho ao levar golpe e tem um aro
  amarelo no chão, para se achar no meio do bando.
- **Nomes:** no mapa, só o do Corpo-Seco e o de quem está em campo. O nome e o nível das visagens só
  aparecem com `?ajustes`, e `enemyNames.ts` ficou só para isso.
- **Chão:** grama com tufos no lugar da grade, trilha com pedrinhas, água com brilho e espuma, árvore com
  copa (`mapGround.ts`, novo). A colisão é a mesma, o ladrilho inteiro.
- **Pegadas e golpes:** a pegada tem forma de pé. O golpe comum tem a cor de quem está em campo.
- **Tempo de desenho:** com 32 visagens no Chrome sem placa de vídeo, a média por quadro na Beira foi de
  3,2 ms para 2,9 ms, e 95% dos quadros ficam em até 3,9 ms. A primeira versão girava cada figura a cada
  quadro e levava 6,7 ms. Agora o chão e cada quadro da passada são pintados uma vez e carimbados
  (`figurePainter.ts`, novo). O primeiro quadro da partida leva perto de 50 ms, uma vez só (eram 15).
- **Imagens de verdade:** `LOAD_SPRITE_IMAGES` continua valendo. A imagem entra no lugar do desenho e ganha o
  mesmo movimento (`spriteImages.ts`, novo, com o que saiu de `mapRenderer.ts`).
- **Testes antigos que mudaram** (`tests/threats.test.ts`): os que liam o nome das visagens agora pedem
  `?ajustes`, e o do Corpo-Seco não traz mais o nível. Testes novos em `tests/creatures.test.ts`.

Arquivos alterados: `src/components/expedition/mapRenderer.ts`, `sprites.ts`, `ExpeditionCanvas.tsx`,
`ExpeditionSidePanel.tsx` (textos de "Como jogar" sobre as pegadas) e os cinco novos acima;
`tests/creatures.test.ts` (novo), `tests/fakeCanvas.ts`, `tests/threats.test.ts`; `docs/COMO_TESTAR.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `docs/SPRITES.md`, `README.md`.

## 24/12/2026: marca da Neblina no mapa e tela só com o que vale

Parte de tela da tarefa 5 e a tarefa 9 de `docs/plano-desenvolvimento.md` (P6 e P9). Nenhuma mudança de
regra, número ou salvamento. O robô não usa nenhum dos arquivos alterados.

- **Marca da Neblina:** saiu o anel em volta da personagem. No ponto exato (`reappearAt`) fica um disco
  claro no chão, onde um bloco vermelho cresce, e um aro que se fecha sobre ele: encostou, ela
  reaparece. Uma linha fina liga a Neblina à marca, e ela ganha um contorno da mesma cor enquanto some.
  Tudo tem contorno escuro, para ler em grama, trilha, lama e água. Uma marca por Neblina
  (`frame.threats.reappearMarks`), por cima das visagens e por baixo da personagem, com as linhas por
  baixo de tudo.
- **Nomes das visagens:** de nomes que se cobririam, aparece um só, e quem já está escrito continua. O
  coberto some depois de 0,3 s, e o escondido só volta com folga por 1,5 s
  (`src/components/expedition/enemyNames.ts`, novo). A memória fica só no desenho e acaba com a partida.
  O nome do Corpo-Seco aparece sempre. A primeira versão escolhia do zero a cada quadro, e os nomes
  piscavam: de 10 a 12 mudanças por segundo no navegador. Agora são de 0,5 a 0,8, com até 18 visagens na
  tela.
- **Aba "Juazeiro" fora do alcance do mouse (defeito antigo):** a quarta aba passava da coluna e ficava
  atrás da arena. Agora, em janela larga, quatro abas viram duas linhas de duas, e até três dividem uma
  linha, sempre dentro da coluna (`src/components/ui/Tabs.tsx`).
- **Nomes de arquivo no mapa e "Imagens que faltam":** só com `?ajustes`. `SHOW_SPRITE_LABELS` saiu, e
  os nomes têm um bloco próprio em `mapRenderer.ts`. No lugar de "saci.png", embaixo da personagem fica o
  nome de quem está em campo: sem ele, a troca não mudava nada na figura.
- **Sinergias:** a aba "Comitiva" mostra só as que a pessoa consegue acender, contando quem está no
  elenco e quem entra por pacto. Como os iniciais que ela não escolheu nunca entram, quem começou com o
  Curupira vê só a "Guarda da Mata", e quem começou com o Saci ou a Iara não vê a lista. Os dados ficam.
- **Lua:** saiu do cabeçalho. Fica só "Dia" ou "Noite". O código da lua fica.
- **Botão "Som":** não sai mais do lugar no mudo. A largura é fixa, e a barra fica apagada em vez de
  sumir.
- **Promessas do recorde para baixo:** dizia "As Raízes desta Promessa já vieram", o que é falso para os
  degraus pulados. Agora diz "Só rende Raízes acima do seu recorde."
- **Raízes de Promessa fácil:** a linha diz por que rende pouco ("só 0,1 Raiz, por estar muito abaixo da
  sua força"; `isRootsReduced`, em `src/store/expeditionSelectors.ts`).
- **"Libera a Promessa 1":** só aparece enquanto a 1 não está liberada.
- **Sobra de Raiz na Rebrota:** o juazeiro dizia que "0,1 Raiz" entrava na próxima Rebrota. Agora diz que
  só Raiz inteira entra e a sobra se perde, e a janela de confirmação mostra a sobra no que volta ao
  começo (`rootsLeftover`, em `src/store/selectors.ts`).
- **Janela da volta:** "1,8 vez isso" aparecia como "1 vez isso".
- **Como jogar:** a Neblina "reaparece na marca do chão", e não mais "perto".
- **Testes antigos que mudaram:** o anel (`tests/threats.test.ts`); a legenda das imagens, agora com
  `?ajustes`, e a frase das Raízes (`tests/ExpeditionScreen.test.tsx`); a barra apagada no mudo, e não
  ausente (`tests/gameSounds.test.tsx`); "Guarda da Mata" na lista de quem tem Saci e Caipora, que saiu
  porque ali ela nunca acende (`tests/GameScreen.test.tsx`); "0,1 Raiz, que entram na próxima Rebrota",
  que era falso, e "0,1 Raiz guardada" na Promessa fácil (`tests/ExpeditionScreen.test.tsx`).

Arquivos alterados: `src/store/threatSelectors.ts`, `selectors.ts`, `expeditionSelectors.ts`;
`src/components/expedition/mapRenderer.ts`, `enemyNames.ts` (novo), `sprites.ts`, `ExpeditionCanvas.tsx`,
`ExpeditionSidePanel.tsx`, `ExpeditionsPanel.tsx`, `ExpeditionScreen.tsx` (comentário);
`src/components/header/SoundControl.tsx`, `StageBadge.tsx`; `src/components/party/PartyPanel.tsx`;
`src/components/ui/Tabs.tsx`; `src/components/rebrota/JuazeiroPanel.tsx`, `RebrotaConfirmModal.tsx`;
`src/components/modals/ExpeditionReportModal.tsx`; `tests/fakeCanvas.ts` (novo) e os testes citados; `docs/COMO_TESTAR.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `docs/SPRITES.md`, `README.md`.

## 24/12/2026: Promessa pelo nível, pista que se espalha, marca da Neblina e robô com comitiva real

Tarefas 3, 4 e 5 de `docs/plano-desenvolvimento.md` (a 5 só no domínio e na leitura do robô) e a troca
da comitiva de referência do robô. `saveVersion` continua 7. Nenhum número foi calibrado.

- **Robô, comitivas que existem:** o jogo só deixa escolher um inicial, e o `trio` do robô era Saci,
  Iara e Curupira. Agora `solo` é Saci, `dupla` é Saci e Caipora, e `trio` (padrão) é Saci, Caipora e
  Boitatá. Comitiva com dois iniciais é recusada com mensagem (`checkParty`). Os números de `trio`
  medidos antes de hoje não valem para comparação.
- **Promessa liberada pelo nível:** além de recorde + 1, fica liberada a maior Promessa até 2 níveis
  abaixo do nível de partida de quem sai (`unlockLevelsBelow`). Com nível 32 e sem recorde: Beira até a
  9, Brejo até a 7. Cumprir salta o recorde para ela, e as puladas não rendem Raízes depois.
- **Onde o seletor abre:** na maior liberada, mas nunca mais de 2 níveis acima de quem sai
  (`openLevelsAbove`), para quem acabou de rebrotar. As outras liberadas continuam na lista.
- **Raízes de Promessa fácil:** mais de 4 níveis abaixo do nível de partida, rende 10% das Raízes
  (`easyRootsLevelsBelow`, `easyRootsShare`). Vale o nível da hora de partir. `expeditionRoots` e
  `rootsEarned` aceitam 2 casas decimais, arredondadas a cada soma. Na Rebrota, a soma com as Raízes
  do estágio é arredondada para baixo, e a sobra se perde.
- **Salvamento:** a leitura cortava a Promessa da expedição salva em recorde + 1. Agora o teto é o
  mesmo da partida, com o nível (`limitSavedPromise`), então recarregar no meio grava a Promessa certa
  no Diário. Raízes inteiras de salvamentos antigos continuam iguais.
- **A pista se espalha:** as visagens perseguem a partir de 9 ladrilhos no começo, mais 4 por minuto, sem
  degraus (`enemyAggroRangePerMinute`; conta única em `getAggroRange`, para o motor e o robô). O chefe
  não mudou. A Neblina só some com a personagem a até 9 ladrilhos (`triggerRange`).
- **Marca fixa da Neblina:** o ponto de reaparecer é sorteado no começo do aviso, fica em
  `SceneEnemy.reappearAt` e não anda com a personagem. Perdeu a pista, o ponto some. Quem estiver em
  cima dele leva a encostada quando ela reaparece. O desenho da marca está na entrada de cima.
- **Tela:** "0,1 Raiz" no lugar de "0" (`formatCount` e `formatAmount`, em `src/utils/format.ts`).
- **Ajustes:** os seis números novos estão no painel.
- **Acertos da revisão:**
  - o robô recusa também comitiva com encantado repetido ou com mais gente que `maxPartySize`;
  - laço enorme num salvamento estragado travava o jogo na conta do nível. Agora para em
    `MAX_SAVED_BOND` na leitura, no elenco e na bolsa da expedição. Nenhum laço de quem joga muda;
  - a leitura do robô conta a chegada do Corpo-Seco na hora da Promessa (`bossArrivalSeconds`), e não
    sempre aos 4 minutos. Nenhuma decisão do robô usa esse número ainda, e o resumo da Promessa 0 saiu
    idêntico;
  - ainda travam ou dão erro com número absurdo no salvamento (defeitos antigos, tarefa 8): `stage`,
    `maxStage`, `recordStage`, `expedition.loot`, `expedition.trails` e `promiseRecords`.
- **Equipe e documentos:** entrou o agente `testador-gameplay`. `CLAUDE.md` ganhou a liberação pelo nível
  (regra 5) e os 10% de Raízes (regra 6). `docs/sonda-24-12.md` guarda a análise das três partidas do CEO e
  as duas opções para as visagens caírem mais rápido, que esperam a decisão dele.
- **Testes que mudaram de valor, por causa das regras novas:** Raízes 2,9 no salvamento viravam 2 e
  agora ficam 2,9 (`tests/promises.test.ts`); o teste do seletor aberto na maior liberada ganhou um
  Saci no nível 14 de partida, porque com ele fraco o seletor agora abre na 0
  (`tests/ExpeditionScreen.test.tsx`).

Medida (`--minutos 20 --partidas 20 --reacao 0.3`, Promessa 0): partidas que chegaram ao fim, antes e
depois das regras novas, com as mesmas comitivas. São 20 partidas por grupo, então diferença de até uns
20 pontos pode ser sorte. O sorteio do ponto da Neblina mudou de hora, o que muda todas as partidas.

| Mapa e perfil | solo | dupla | trio |
|---|---|---|---|
| Beira, cauteloso | 65% -> 55% | 35% -> 20% | 0% -> 0% |
| Beira, agressivo | 75% -> 55% | 20% -> 5% | 5% -> 0% |
| Beira, objetivos | 65% -> 65% | 30% -> 5% | 0% -> 5% |
| Brejo, cauteloso | 20% -> 20% | 15% -> 45% | 0% -> 10% |
| Brejo, agressivo | 65% -> 65% | 15% -> 10% | 10% -> 0% |
| Brejo, objetivos | 5% -> 0% | 15% -> 45% | 5% -> 45% |

O trio antigo, impossível, chegava ao fim em 45% a 90% com as regras de antes. O trio real já ficava
entre 0% e 10% com elas: a queda do trio vem da comitiva, e não das regras novas.

Arquivos alterados: `src/data/promises.ts`, `balance.ts`, `enemyBehaviors.ts`; `src/domain/types.ts`,
`expedition.ts`, `expeditionClose.ts`, `expeditionEnemies.ts`, `expeditionPromises.ts`, `rebrota.ts`;
`src/store/expeditionSelectors.ts`, `saveExpedition.ts`, `saveManager.ts`, `sanitizeTools.ts`,
`tuning.ts`; `src/utils/format.ts`;
`src/components/expedition/ExpeditionsPanel.tsx` e `ExpeditionSidePanel.tsx`;
`tools/robo/setup.ts`, `cli.ts`, `runExpedition.ts`, `sceneReader.ts`; testes (`promises`, `enemies`,
`robo`, `store`, `ExpeditionScreen`, `format`, `tuning`, `bonds` e as cenas montadas à mão); `README.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `docs/ROBO_DE_TESTES.md`.

## 24/12/2026: som na expedição

Tarefa 1 de `docs/plano-desenvolvimento.md` (P1 de `docs/analise-projeto.md`). A expedição estava muda
desde 02/12: os sons eram ligados dentro da clareira, que sai da tela quando a comitiva parte. Agora
tocam nas duas telas. Nenhum som novo, nenhuma mudança de regra, número ou salvamento.

- **Ligação:** `useGameSounds` saiu de `GameScreen` e foi para `PlayScreen` (`src/App.tsx`), acima das
  duas telas. Fica ligado uma vez só e continua ouvindo ao partir e ao voltar, então a janela da volta
  também toca. O painel `?debug` segue sem som.
- **Controle:** o botão "Som"/"Mudo" e a barra de volume entraram no cabeçalho da expedição.
- **Teclado:** com o foco na barra de volume, a expedição tratava as teclas como escrita: a personagem
  não andava e as setas mudavam o volume. Agora as teclas do jogo valem com o foco na barra, como já
  valiam com o foco num botão. Na expedição, o volume se muda com o mouse. Na clareira, as setas e o
  espaço continuam mexendo no controle. As caixas de texto de Importar e Ajustes não mudaram.
- **Bênção sem dobro:** pausar e continuar com a escolha aberta tocaria o som da bênção outra vez. O
  som agora olha a escolha na cena, e não o que aparece na tela.
- **Testes:** `tests/gameSounds.test.tsx` (novo) monta o `<App />` e confere evento do mapa, bênção e
  janela da volta, uma vez cada; a clareira antes e depois da expedição; o mudo nas duas telas; e as
  teclas com o foco no botão, na barra e nas caixas de texto.
- **Equipe e documentos, na mesma data:** entraram a equipe de sete agentes (`.claude/agents/`), o
  `CLAUDE.md` com as regras do projeto, `docs/DIRECAO.md`, `docs/plano-desenvolvimento.md` e
  `docs/analise-projeto.md`. A lista de arquivos do `README.md` ganhou os que faltavam, e o comentário
  de `src/data/world.ts` passou a apontar para a pasta certa de `sprites.ts`.

Arquivos alterados: `src/App.tsx`, `src/components/GameScreen.tsx`,
`src/components/expedition/ExpeditionScreen.tsx`, `src/components/hooks/useGameSounds.ts`,
`src/components/hooks/useExpeditionKeyboard.ts`, `tests/gameSounds.test.tsx` (novo),
`docs/COMO_TESTAR.md`, `docs/GUIA_DE_MANUTENCAO.md`, `README.md`, `src/data/world.ts` (comentário).

## 08/12/2026: leitura mínima das ameaças (Fatia 7 do roteiro)

Fatia 7 de `claude/roteiro-ate-versao-para-terceiros.md`: dar para ver a investida, o sumiço e o
Corpo-Seco a tempo, sem imagens, antes da sessão real (Fatia 8). Só leitura e desenho: o motor, o
sorteio e os números não mudaram, e o resumo do robô sai idêntico ao de antes com a mesma seed
(`npm run robo -- --minutos 20 --partidas 10 --sem-arquivos`, comparado com `diff`).

- **Leitura** (`src/store/threatSelectors.ts`, novo, `readThreats`; entra em `readSceneFrame` como
  `frame.threats`):
  - investida do Vulto e do Corpo-Seco: da visagem até onde ela vai parar. Avisando, mira a
    personagem agora, na distância da investida do jeito, e para antes de árvore e água (a mesma
    conta de colisão do motor, `isWalkablePosition`); correndo, é o que falta da corrida;
  - Neblina sumindo: o anel em volta da personagem onde ela pode reaparecer (`minDistance` e
    `maxDistance` do jeito), com o quanto o sumiço já andou;
  - Corpo-Seco: segundos até chegar (aviso nos últimos 10, `BOSS_ARRIVAL_WARNING_SECONDS`) e, no
    mapa, a direção e a distância a partir da personagem.
- **Desenho** (`src/components/expedition/mapRenderer.ts`, bloco "Avisos de perigo"): linha
  vermelha tracejada durante o aviso (fica mais forte até a corrida) e cheia durante a corrida,
  mais grossa no Corpo-Seco; anel claro tracejado da Neblina; faixa "Corpo-Seco chega em N s" no
  alto do mapa; seta na borda da tela, com "Corpo-Seco" e a distância, quando ele está fora dela
  (`getEdgeArrow`).
- **Testes:** `tests/threats.test.ts` (novo): linha avisando, correndo e parando antes da beira;
  sem linha sem jeito em curso; anel com o sumiço mais adiantado; segundos até o chefe e o aviso;
  direção do chefe; a leitura não muda a cena; a seta só fora da tela; o quadro desenhado com os
  avisos (contexto de canvas de mentira).
- **Capturas:** uma de cada aviso, feitas com o próprio `drawExpedition` num navegador sem tela,
  ficam registradas na conversa da fatia (fora do repositório).

Arquivos alterados: `src/store/threatSelectors.ts` (novo), `src/store/expeditionSelectors.ts`,
`src/components/expedition/mapRenderer.ts`, `tests/threats.test.ts` (novo),
`docs/COMO_TESTAR.md`, `docs/GUIA_DE_MANUTENCAO.md`.

## 08/12/2026: Diário para gente e "Ajustes" fora da vista (Fatia 6 do roteiro)

Fatia 6 de `claude/roteiro-ate-versao-para-terceiros.md`. Objetivo: a sessão real gravar os
mesmos números que o robô, sem ruído de ajuste. Sem mudança de regra nem de número: o resumo do
robô sai idêntico ao de antes com a mesma seed (`npm run robo -- --minutos 20 --partidas 10
--sem-arquivos`, comparado com `diff`), só com a seção nova "Medidas da partida" no fim.

- **Contadores na cena** (`ExpeditionScene.stats`, tipo `SceneStats`): golpes levados
  (`touchPlayer`, em `expeditionEnemies.ts`), trocas feitas (`swapTo`, em `expeditionTeam.ts`; quem
  entra quando alguém cai não conta) e golpes especiais soltos (`castSpecial`, em
  `expeditionSpecials.ts`). O robô passou a ler os golpes levados daí, em vez de contar os eventos
  por fora.
- **Diário versão 3** (`src/domain/expeditionLog.ts`, CSV e JSON): campos novos no fim da linha:
  `startLevel`, `enemyLevel`, `hitsTaken`, `swaps`, `specials`, `pauses`, `playSeconds` (tempo de
  jogo na volta: o da clareira, com a ausência), `tuned` e `gameVersion`. `closeExpedition` lê da
  cena os níveis e os contadores (`readSceneMeasures`) e recebe da store e do robô as pausas, o
  ajuste e a versão (`CloseDetails`), então jogo e robô gravam os mesmos campos. Linhas das
  versões 1 e 2 continuam sendo lidas, com os campos novos como `null`; expedição fechada sem
  cena (recarga no meio) também grava `null` onde não se sabe.
- **Conferência separada:** a conferência da expedição salva, do Diário e dos recordes de Promessa
  saiu de `saveManager.ts` (de 1.029 para 721 linhas) para `src/store/saveExpedition.ts`, e as
  ferramentas pequenas de conferência para `src/store/sanitizeTools.ts`, sem mudar comportamento.
- **Pausas:** `expeditionPauses` na sessão (`src/store/expeditionSession.ts`), contando a tecla
  P, a aba escondida, a outra janela e a ausência longa com a cena na memória.
- **"Ajustes" fora da vista:** o botão só aparece com `?ajustes` no endereço
  (`isTuningEnabled`, em `src/store/tuning.ts`), na clareira e na expedição. Sem `?ajustes`, as
  mudanças guardadas no navegador não valem (voltam na próxima visita com `?ajustes`). A partida
  sai com `tuned: true` se havia campo mudado no começo ou na volta, ou se algum ajuste ou atalho
  de teste foi usado no meio (`startTuningWatch` e `wasTuned`).
- **Versão do jogo:** `vite.config.ts` põe `__GAME_VERSION__` no build ("versão do
  package.json+commit", como `0.0.0+5f7c9ff`), lida em `src/utils/version.ts`. O robô monta o
  mesmo texto em `tools/robo/version.ts`.
- **Robô:** `--diario a.json,b.json` aceita vários arquivos, um grupo por arquivo (o nome do
  arquivo abre o nome do grupo). A coluna "nível visagens − seu" sai preenchida nas partidas de
  gente da versão 3. Linha com `tuned` sai num grupo à parte ("com ajuste"). Seção nova no fim do
  resumo: "Medidas da partida" (nível de partida, trocas e especiais por minuto, pausas por
  partida, partidas com ajuste e versão).

Arquivos alterados: `src/domain/types.ts`, `expeditionScene.ts`, `expeditionEnemies.ts`,
`expeditionTeam.ts`, `expeditionSpecials.ts`, `expeditionLog.ts`, `expeditionClose.ts`;
`src/store/saveManager.ts`, `saveExpedition.ts` (novo), `sanitizeTools.ts` (novo),
`expeditionSession.ts`, `tuning.ts`, `types.ts`, `useGameStore.ts`; `src/utils/version.ts` (novo);
`src/App.tsx` (comentário), `src/components/header/AppHeader.tsx`,
`src/components/expedition/ExpeditionScreen.tsx`, `src/components/GameScreen.tsx` (comentário);
`vite.config.ts`; `tools/robo/runExpedition.ts`, `cli.ts`, `report.ts`, `version.ts` (novo);
testes (`expeditionLog`, `team`, `robo`, `invariants`, `TuningPanel` e as cenas montadas à mão);
`README.md`, `docs/GUIA_DE_MANUTENCAO.md`, `docs/ROBO_DE_TESTES.md`, `docs/COMO_TESTAR.md`.

## 07/12/2026: escada das Promessas calibrada (Fatia 5 do roteiro) e fecho da Fatia 4

Fatia 5 de `claude/roteiro-ate-versao-para-terceiros.md` (Etapa 3 de
`claude/design-promessas.md`) e as decisões que fecharam a Fatia 4. Registro completo em
`claude/calibragem-v7.md`, no Projeto. Sem regra nova em `src/domain/`, sem agravo novo, sem
mudar telas nem o salvamento (`saveVersion` 7).

- **Robô, perfil objetivos** (`tools/robo/profiles.ts` e `brain.ts`): `bossChase` ganhou
  `spendSpecials`, `huntDistance` e `blessingPreference`. Da Promessa 1 em diante, com o
  Corpo-Seco no mapa, o objetivos gasta nele os golpes que tiram vida, fica a 2,3 ladrilhos dele e
  escolhe bênçãos de dano. Antes ele vencia o chefe em 0% a 5% das partidas, mesmo com folga; na
  diferença −2 com 60 minutos, agora vence em 70% (Beira) e 85% (Brejo). Só soltar os golpes não
  bastava: no trio, só o Redemoinho do Saci tira vida, e faltava dano das bênçãos.
- **Escada** (`src/data/promises.ts`): âncora do Brejo 14 -> 15; Corpo-Seco das Promessas 4 e 5
  mais cedo (50 e 80 segundos antes, era 30 e 40); Raízes a cada 4 Promessas (era 3). Força dos
  agravos e bônus de saque sem mudança.
- **Fecho da Fatia 4:** Favo no toco com bônus de 1,4 (era 1,3), perigo 1,1 mantido; texto da aba
  atualizado. Meta da garantia trocada por "paga nas quedas antes de 2 minutos e nunca falha como
  piso".

Medição (`npm run robo -- --promessa 0,1,2,3,4,5 --minutos 20,60,120,240 --comitiva trio
--reacao 0.3`, 2.880 partidas, 1 falha de IA), chance de cumprir (objetivos e agressivo):

| Nível das visagens − seu | Meta | Antes | Agora |
|---|---|---|---|
| −2 ou menos | 70% ou mais | 96% | 97% |
| 0 | 30% a 50% | 57% | 46% |
| +2 | 10% a 20% | 2% | 15% |
| +4 ou mais | menos de 5% | 0% | 0,4% |

O Cerco foi medido desligado e ligado: tira de 2 a 16 pontos de chance em 6 de 7 grupos (o
achado antigo de que ele ajudava o agressivo não se confirmou). Raízes da expedição em 2 horas:
perto de 7 (47% das de uma edição).

Arquivos alterados: `src/data/promises.ts`, `src/data/expeditionPreparations.ts`,
`tools/robo/profiles.ts`, `tools/robo/brain.ts`, `tools/robo/runExpedition.ts`,
`tests/promises.test.ts`, `tests/store.test.ts`, `tests/robo.test.ts`,
`tests/expedition.test.ts`, `tests/ExpeditionScreen.test.tsx`, `docs/ROBO_DE_TESTES.md`,
`docs/GUIA_DE_MANUTENCAO.md`.

## 07/12/2026: regras novas da Fatia 4 (volume da bolsa e encostada do time)

Segunda parte da Fatia 4 de `claude/roteiro-ate-versao-para-terceiros.md`: as regras que a
primeira parte deixou para decisão. Registro completo em `claude/calibragem-v7.md`, no Projeto.
Sem mudar o salvamento (`saveVersion` 7), as telas (só o painel "Ajustes") nem o robô.

- **Regra de volume na bolsa** (`expeditionLootVolumeKills` 10; `getVolumeLootFactor` em
  `src/domain/expeditionLoot.ts`). A visagem número i da bolsa vale 1 ÷ (1 + i ÷ 10), e cada uma
  recebe a média. As visagens de bônus de quem chega ao fim não contam no volume
  (`ExpeditionBag.volumeKills`, preenchido em `finishExpedition`), então a concluída continua
  rendendo o dobro. O total sempre cresce com mais visagens. A garantia não muda.
- **Encostada pelo tamanho do time** (`getTeamContactFactor` e `getMapContactTeamBonus` em
  `src/domain/expeditionScaling.ts`). Fator = 1 + bônus × (quem saiu − 1), fixo na partida, dentro
  de `contactBaseHp` da cena. Bônus por mapa: `contactTeamBonus` no mapa (`src/data/world.ts`;
  Beira 0,5) ou o geral `enemyContactTeamBonus` (0,05, vale no Brejo). Sozinho, nada muda.
- **Saque dos mapas de volta para cima:** Beira 1 -> 3,25, Brejo 1,35 -> 3,35, para compensar a
  regra de volume.
- Painel "Ajustes": campos novos para o volume, o bônus geral da encostada e o bônus da Beira.

Medição (`npm run robo`, trio, reação 0,3, Promessa 0, nenhuma falha de IA):

| Medida | Meta | Antes | Agora |
|---|---|---|---|
| Cauteloso | 1,5x a 2,5x | 1,79x a 2,54x | 1,69x a 2,51x |
| Objetivos | 2x a 3x | 1,96x a 2,97x | 1,40x a 3,03x |
| Agressivo | 3x a 4,5x | 7,2x a 12,5x | 2,46x a 5,00x |
| Agressivo ÷ cauteloso | até 2x (2,2x) | 3,7x a 5,1x | 1,13x a 2,14x |
| Concluídas ÷ não concluídas (meta nova) | 1,5x ou mais | | 2,00x a 2,15x |
| Garantia paga | 10% a 25% | 0,8% | 0% (solo 3,9%) |
| Trio, 20 min, cauteloso / objetivos (40 partidas) | 50% a 75% | Beira 100/95, Brejo 80/70 | Beira 75/53, Brejo 73/75 |
| Solo, 5 min, Beira, cauteloso (reação 0,3 / 0,5) | 30% / 15% | 48% / 30% | 48% / 30% |

A garantia não paga no trio porque ele não cai cedo na Promessa 0 (quem não chega ao fim termina
depois de 3:27). O Favo no toco, medido de novo, ficou dentro da meta em 2 de 6 grupos: o perigo
a mais derruba mais partidas com a encostada nova. Os dois pontos ficam para decisão.

Arquivos alterados: `src/data/balance.ts`, `src/data/expeditionLoot.ts`, `src/data/world.ts`,
`src/domain/types.ts`, `src/domain/expeditionLoot.ts`, `src/domain/expedition.ts`,
`src/domain/expeditionScaling.ts`, `src/domain/expeditionScene.ts`, `src/store/tuning.ts`,
`tests/expedition.test.ts`, `tests/invariants.test.ts` (regras 10 e 11), `tests/team.test.ts`,
`docs/GUIA_DE_MANUTENCAO.md`.

## 07/12/2026: economia da Promessa 0 calibrada (Fatia 4 do roteiro)

Fatia 4 de `claude/roteiro-ate-versao-para-terceiros.md`, Etapas 1 e 2 de
`claude/design-promessas.md`, com reação 0,3 como referência. Registro completo (tabelas,
modelo e o que ficou para decisão) em `claude/calibragem-v7.md`, no Projeto. Sem mudar o
salvamento (`saveVersion` 7), as telas nem o robô.

- **Saque dos mapas mais baixo.** Patacas e XP da Beira da Mata de 3 para 1, do Brejo Escuro de
  5,2 para 1,35 (`src/data/expeditionLoot.ts`). O Brejo segue rendendo de 1,1 a 1,4 vez a Beira.
- **Fator do time de 0,75 para 1,5** (`expeditionTeamLootBonus`; o trio rende 4 vezes, era 2,5).
  A clareira do trio rende de 4 a 6 vezes a do solo; com 0,75, a bolsa do solo rendia mais que o
  dobro da do trio, contada contra a clareira.
- **Regra pequena: nível do saque** (`expeditionWaveLootLevelShare` 0,5, em
  `src/data/balance.ts`; `getExpeditionLootLevel` em `src/domain/expeditionLoot.ts`). Nas Patacas
  e no XP, só metade da subida das ondas conta, a partir da visagem de nível mais baixo da bolsa.
  O amuleto usa o nível de verdade. Corta perto de 15% da vantagem do agressivo.
- **Dificuldade sem mudança.** `enemyContactGrowth` (1,20 e 1,24) e `waveLevelUpSeconds` (27 e 24)
  foram medidos: antes de a Beira do trio descer de 90%, o Brejo sai da meta e o solo com reação
  0,5 cai abaixo de 15%. Fica para decisão (encostada pelo tamanho do time, ou aceitar a Beira
  fácil para o trio).
- **Favo no toco sem mudança** (`bagMultiplier` 1,3): medido de novo, +20% a +33% em 5 de 6
  grupos.

Medição (`npm run robo -- --minutos 5,20,60 --comitiva trio --reacao 0.3`, Promessa 0, nenhuma
falha de IA), bolsa ÷ clareira (mediana):

| Perfil | Meta | Antes | Agora |
|---|---|---|---|
| Cauteloso | 1,5x a 2,5x | 3,85x a 6,96x | 1,79x a 2,54x |
| Objetivos | 2x a 3x | 4,28x a 8,47x | 1,96x a 2,97x |
| Agressivo | 3x a 4,5x | 18,3x a 42,5x | 7,2x a 12,5x |
| Agressivo ÷ cauteloso | até 2x | 4,3x a 6,2x | 3,7x a 5,1x |

Concluídas, todas juntas: 2,97x. Garantia paga em 0,8% das partidas do trio (5,6% no solo). As
concluídas e as quedas são as mesmas de antes: a economia não mexe no combate. A meta do
agressivo pede uma regra de volume (cada visagem a mais rende um pouco menos), que fica para
decisão; no modelo, ela leva a razão para 2,0x a 2,3x.

Arquivos alterados: `src/data/expeditionLoot.ts`, `src/data/balance.ts`,
`src/domain/expeditionLoot.ts`, `src/store/tuning.ts` (campo novo no painel "Ajustes"),
`tests/expedition.test.ts` (nível do saque e amuleto com o nível de verdade),
`docs/GUIA_DE_MANUTENCAO.md`.

## 07/12/2026: preparos e mapas com papel (Fatia 3 do roteiro)

Fatia 3 de `claude/roteiro-ate-versao-para-terceiros.md`, com as decisões 2 e 3 (opção A). Cada
preparo e cada mapa ganham um motivo claro de escolha. Sem Oferenda, preparo ou mapa novos, sem
mexer na Trilha de cipó nem na Brasa no bornal, e sem mudar o salvamento (`saveVersion` 7).

- **Favo no toco vira o preparo do saque.** Campo novo `bagMultiplier` no preparo
  (`ExpeditionPreparationDef`): o Favo multiplica as Patacas e o XP de cada visagem da bolsa por
  1,3, em qualquer desfecho, por cima do bônus da Promessa (os dois se multiplicam em
  `finishExpedition`). A garantia da clareira continua sendo o piso e o bônus de conclusão
  continua repetindo as visagens. O perigo continua, menor: visagens 1,1 vez mais rápidas e teto
  1,1 vez maior (era 1,5 e 1,5). Texto novo na aba.
- **Traço de cada mapa.** `ExpeditionMapDef` ganhou `trait` (a frase da aba) e `modifiers` (o que
  o mapa muda em toda partida, com os nomes de `RunModifiers`). A Beira da Mata é o mapa das
  pegadas (`footprintRate` 1,5). O Brejo Escuro segue como o mapa do saque e da brasa, sem
  modificador próprio. `getRunModifiers(preparationId, mapId)` junta mapa e preparo, e
  `getSceneSetup` passa o mapa; os agravos da Promessa e as bênçãos entram por cima, como antes.
- **Tela:** uma linha com o traço em cada mapa da aba Expedições. O painel "Ajustes" mostra o
  `bagMultiplier` do Favo e os modificadores dos mapas.

Medição (`npm run robo -- --preparos todos --minutos 20 --comitiva trio --reacao 0.3`, sem
falha de IA):

- Pegadas por minuto na Beira de 1,30x a 1,57x as do Brejo, em todos os perfis e preparos.
- Favo contra sem preparo, no mesmo mapa (bolsa ÷ clareira e concluídas): Beira cauteloso +27%
  (sem perda), objetivos +36% (+5 pontos), agressivo +19% (−5 pontos; ganho médio +26%); Brejo
  cauteloso +27% (−15 pontos), objetivos +23% (sem perda), agressivo −16% (−30 pontos).
- Com o perigo antigo (1,5), o Favo derrubava de 35 a 55 pontos de concluídas no Brejo. Com 40
  partidas por grupo, o perigo 1,1 passa em 5 dos 6 grupos (+22% a +33%, até 12 pontos a menos).
  A exceção é o agressivo no Brejo (de +2% a −16% de bolsa, de 17 a 30 pontos a menos): fica
  para a Fatia 4, que calibra a economia e a dificuldade.

Arquivos alterados: `src/domain/types.ts`, `src/data/expeditionPreparations.ts`,
`src/data/world.ts`, `src/domain/expeditionModifiers.ts`, `src/domain/expedition.ts`,
`src/domain/expeditionLoot.ts` (comentários), `src/store/expeditionSelectors.ts`,
`src/store/tuning.ts`, `ExpeditionsPanel.tsx`, `tests/expedition.test.ts` (Favo, garantia,
Promessa e traço dos mapas), `tests/promises.test.ts` e `tests/store.test.ts` (a Beira agora
começa com pegadas 1,5 vez mais rápidas), `docs/GUIA_DE_MANUTENCAO.md`.

## 07/12/2026: arrumação mínima antes de crescer (Fatia 2 do roteiro)

Fatia 2 de `claude/roteiro-ate-versao-para-terceiros.md` (no Projeto). Nenhuma regra, número,
tela ou salvamento mudou (`saveVersion` continua 7). O robô dá o mesmo resultado, byte a byte,
com a mesma seed.

- **Caminho único da volta.** `src/domain/expeditionClose.ts` (novo) tem `applySceneStep`
  (guarda na bolsa as visagens, os Rastros e os Rastros de laço de um passo da cena) e
  `closeExpedition` (tira da cena o tempo andado, quem caiu, as bênçãos e o chefe, entrega a
  bolsa e grava a linha do Diário). A store (`expeditionSession.ts`) e o robô
  (`tools/robo/runExpedition.ts`) chamam só essas duas funções, em vez de repetir a sequência
  à mão.
- **`finishExpedition` com objeto de opções.** Os quatro parâmetros do fim (instante e sorteio,
  quem caiu, bênçãos, chefe vencido) viraram um objeto só, `FinishOptions`:
  `finishExpedition(state, outcome, seconds, { startTimestamp, random, fallen, blessings,
  bossDefeated })`. Os três últimos são opcionais.
- **Invariantes num teste só.** `tests/invariants.test.ts` (novo, 21 testes) cobre a volta nas 16
  combinações de 4 desfechos × Promessa 0 e 2 × Corpo-Seco vencido ou não (bolsa inteira,
  garantia, bônus de conclusão, bônus da Promessa, teto de Rastros), as Raízes, o recorde e a
  Rebrota, a clareira parada com a expedição andando, pausada ou numa ausência, a volta depois do
  jogo fechado e o caminho único.
- **Robô antigo removido.** `tests/calibration.test.ts` e o script `npm run calibrate` saíram. O
  robô de `tools/robo/` (`npm run robo`) cobre tudo o que ele media.

Conferência: `npm run robo -- --minutos 20 --partidas 10 --sem-arquivos` saiu idêntico ao de
antes da mudança, e uma rodada mais larga (`--minutos 5,20 --comitiva solo,trio --partidas 5
--promessa 0,2 --reacao 0.3`) gerou `resumo.md`, `diario.json`, `diario.csv` e
`diagnostico.json` idênticos.

Arquivos novos: `src/domain/expeditionClose.ts`, `tests/invariants.test.ts`. Alterados:
`src/domain/expedition.ts`, `src/store/expeditionSession.ts`, `tools/robo/runExpedition.ts`, as
chamadas de `finishExpedition` nos testes (`blessings`, `enemies`, `expeditionLog`, `promises`,
`team`), `package.json`, um comentário em `src/data/expeditionLoot.ts`, `README.md`,
`docs/GUIA_DE_MANUTENCAO.md`, `docs/ROBO_DE_TESTES.md` e `docs/COMO_TESTAR.md`. Apagado:
`tests/calibration.test.ts`.

## 04/12/2026: Promessas, segunda fatia (tela, Diário e robô)

Continua a primeira fatia (logo abaixo), com o escopo enxuto do desenho. Sem `--carreira`, sem
Cerrado e sem mexer em outras telas.

- **Diário:** cada linha guarda também `promiseRecord` (recorde do mapa logo depois da volta) e
  `bossGold` (Patacas que vieram do Corpo-Seco, para medir a parte do chefe na bolsa). Os dois
  entram no CSV e no JSON, que passa para a versão 2. Linha antiga (v6 ou da primeira fatia) lê
  esses dois campos como `null`, sem perder nada. A aba mostra, em cada linha, a Promessa, se foi
  cumprida, as Raízes e o recorde.
- **Aba Expedições:** cada mapa tem o seletor de Promessa (da 0 até a liberada, recorde + 1; sem
  escolha, fica a maior liberada), o nível das visagens contra o seu, os agravos, a hora do
  Corpo-Seco, o bônus, as Raízes da primeira vez e o recorde ("Recorde: Promessa 1, edição 1").
- **Linhas pontuais:** no painel do mapa (Promessa, recorde, Raízes que cumprir guarda e as já
  guardadas), na janela da volta (cumprida ou não, bônus, Raízes, recorde) e no juazeiro (Raízes
  guardadas pelas Promessas). O ganho da Rebrota no juazeiro agora soma essas Raízes, como a
  Rebrota já fazia.
- **Robô:** `--promessa a,b` com recorde forçado (`withPromiseRecord`); `objetivos` vai atrás do
  Corpo-Seco da Promessa 1 em diante (`bossChase` no perfil; o `agressivo` continua igual); o
  resumo ganhou a tabela "Promessa e chefe". O `cli.ts` só roda pela linha de comando, para os
  testes poderem ler as opções.

Alterados: `types.ts`, `expedition.ts`, `expeditionLoot.ts` (`bossGold`), `expeditionLog.ts`,
`saveManager.ts`, `expeditionSelectors.ts`, `expeditionLogSelectors.ts`, `selectors.ts`,
`ExpeditionsPanel.tsx`, `ExpeditionLogPanel.tsx`, `ExpeditionSidePanel.tsx`,
`ExpeditionReportModal.tsx`, `JuazeiroPanel.tsx`, `tools/robo/` (`cli.ts`, `setup.ts`,
`profiles.ts`, `brain.ts`, `runExpedition.ts`, `report.ts`), testes (`expeditionLog`, `robo`,
`ExpeditionScreen`) e `docs/ROBO_DE_TESTES.md`.

## 04/12/2026: Promessas, primeira fatia (motor e salvamento v7)

Desenho em `claude/design-promessas.md` (Projeto). Esta fatia traz só o núcleo: dados, regras,
ligação com a cena, a bolsa e a Rebrota, e o salvamento v7. Ainda sem tela, sem `--promessa` no
robô e sem calibragem: todos os números de `src/data/promises.ts` são valores de partida.

- **Escala:** Promessa 0 igual a antes (nível pelo poder de quem sai). Da 1 em diante, nível fixo
  `âncora + 2 × N` (Beira 12, Brejo 14). A encostada continua medida a partir do nível de quem
  saiu, então Promessa acima do seu nível bate mais forte.
- **Agravos acumulados** (Cerco, Jeito apressado, Corpo aberto, Ondas ligeiras; depois o ciclo
  recomeça) entram nos modificadores da partida. Só um campo novo em `RunModifiers`:
  `enemyBehaviorRate` (divide a recarga dos jeitos, também do Corpo-Seco).
- **Corpo-Seco** chega de 4:00 (Promessas 0 e 1) até 3:20 (Promessa 5 em diante), contado a partir
  de `expeditionBossSeconds`, então o painel "Ajustes" continua valendo.
- **Volta:** Corpo-Seco vencido = Promessa cumprida. A bolsa inteira ganha `1 + 0,15 × N` nas
  Patacas e no XP; sem o chefe, vem inteira e sem bônus. O recorde do mapa sobe e, para N ≥ 1 na
  primeira vez acima do recorde, `1 + piso((N − 1) ÷ 3)` Raízes vão para `expeditionRoots`.
- **Rebrota:** finca as Raízes do estágio mais `expeditionRoots`, que volta a zero. Os recordes
  ficam. As Raízes da expedição não liberam a Rebrota sozinhas.
- **Salvamento v7:** `promiseRecords` e `expeditionRoots` no estado, `promise` na expedição e
  `promise`, `promiseFulfilled` e `rootsEarned` no diário (também no CSV). `MIGRATIONS[6]` dá o
  recorde 0 aos mapas em que o diário tem uma partida da pessoa com o Corpo-Seco vencido, sem
  Raízes retroativas.

Arquivos novos: `src/data/promises.ts`, `src/domain/expeditionPromises.ts`,
`tests/promises.test.ts`. Alterados: `types.ts`, `balance.ts`, `state.ts`, `expedition.ts`,
`expeditionScene.ts`, `expeditionEnemies.ts`, `expeditionScaling.ts`, `expeditionModifiers.ts`,
`expeditionLoot.ts`, `expeditionLog.ts`, `rebrota.ts`, `saveManager.ts`, `expeditionSession.ts`
(parâmetro `promise` em `startExpedition`), `expeditionSelectors.ts` (contagem até o chefe pela
hora da Promessa), `store/types.ts`, testes que montam cena ou expedição à mão, e
`docs/GUIA_DE_MANUTENCAO.md`.

## 02/12/2026: Diário de Expedições e robô de testes novo

Dois pedidos juntos: registrar cada expedição para calibrar o jogo com dados, e um robô que jogue
a expedição de verdade (o antigo não desviava, não recuava e travava a caminho das pegadas).

### Diário de Expedições (no jogo)

- Cada expedição que termina, por qualquer desfecho (aguentou, caiu, voltou, interrompida), vira
  uma linha: mapa, quem saiu, preparo, duração, desfecho, visagens (total, bônus e por tipo),
  bênçãos, se o Corpo-Seco chegou e se foi vencido, quem caiu, bolsa entregue (Patacas, XP,
  Rastros de pacto e de laço, Oferendas, amuletos), **quanto a clareira teria rendido no mesmo
  tempo** e quanto a garantia pagou.
- "Quanto a clareira teria rendido" é o custo de oportunidade de sair, já que a clareira para
  durante a expedição. Precisa ser medido antes de ligar a Rebrota à expedição.
- Fica no salvamento (versão 6; quem vem da 5 começa com o diário vazio), com as últimas 100.
  A aba Expedições mostra as 10 mais recentes e baixa o diário inteiro em CSV ou JSON.

Arquivos novos: `src/domain/expeditionLog.ts`, `src/store/expeditionLogSelectors.ts`,
`src/components/expedition/ExpeditionLogPanel.tsx`, `tests/expeditionLog.test.ts`. Alterados:
`types.ts` (`ExpeditionLogEntry`, `GameState.expeditionLog`), `state.ts`, `balance.ts`
(`saveVersion` 6, `expeditionLogMaxEntries`), `saveManager.ts` (`MIGRATIONS[5]`,
`sanitizeExpeditionLog`), `expeditionSession.ts` (grava a linha em `endExpedition`), `tuning.ts`,
`format.ts` (`formatDayAndTime`), `ExpeditionsPanel.tsx`.

### Robô de testes (`npm run robo`)

Fica em `tools/robo/`, fora de `src` (o teste de arquitetura agora confere que o jogo não importa
nada de lá). Joga direto no motor, com seed, e grava no formato do diário. Guia completo:
`docs/ROBO_DE_TESTES.md`.

Por que o antigo travava (medido em 20 partidas com o trio): havia pegada no chão em 91% a 96%
do tempo, mas ele só ia atrás em 8% a 13%; quando ia, ficava parado em 59% a 79% do tempo,
empurrando árvore ou água (andava em linha reta); e trocava de ideia 34 a 82 vezes por minuto.

O novo:

- **Navegação por mapa de distâncias**, que contorna árvore e água, com a passagem de volta como
  parede (conferida a cada passo de 0,05 s, para não cortar a quina). Vigia de travamento: alvo
  que não chega perto em 4 s fica de lado por 10 s; parado 30 s é "preso".
- **Desvio**: testa 16 direções prevendo 0,5 s de visagens (perseguição, aviso e investida) e
  escolhe a de menos perigo que ainda avança. Sai da linha da investida (testado).
- **Golpes e revezamento** pelo efeito de cada golpe, troca por vida, por golpe de defesa pronto,
  pelo Corpo-Seco e por laço.
- **Três perfis**: cauteloso, agressivo e objetivos.
- **Relatório** que separa falha de IA (preso, saída sem querer, sem progresso) de derrota em
  combate, e lista onde o robô mais travou.

Medição (20 partidas por grupo, 720 no total, sem preparo): **nenhuma falha de IA** e 46 segundos
empurrando parede em mais de 55 horas de jogo. Os 1.960 travamentos foram todos por perigo (o
robô recuou das visagens), nenhum por parede. Resumo (mediana de "bolsa ÷ clareira"):

| Cenário | Mapa | cauteloso | agressivo | objetivos |
|---|---|---|---|---|
| 5 min solo | Beira | 60% fim, 7,1x | 75% fim, 32x | 55% fim, 5,2x |
| 5 min solo | Brejo | 30% fim, 5,5x | 45% fim, 31x | 15% fim, 5,2x |
| 20 min trio | Beira | 100% fim, 4,9x | 95% fim, 23x | 100% fim, 5,7x |
| 20 min trio | Brejo | 90% fim, 6,7x | 95% fim, 38x | 95% fim, 11x |
| 60 min trio | Beira | 100% fim, 4,7x | 95% fim, 23x | 100% fim, 6,7x |
| 60 min trio | Brejo | 90% fim, 7,6x | 70% fim, 32x | 95% fim, 12x |

O que a medição mostra (a conferir com partidas de gente, pelo diário):

- Jogando bem, a expedição rende muito mais que a clareira: de quase 4x (cauteloso) a mais de
  20x (agressivo). A garantia não pagou em nenhuma das 720. O robô antigo media perto de 2,5x
  porque travava e caía.
- Com o trio, de 60% a 100% chegam ao fim (quase sempre 90% ou mais): a meta de 5 minutos ficou
  fácil para quem desvia.
- O Corpo-Seco chega em quase todas, mas só o perfil agressivo vai atrás dele. Sozinho, o Saci
  agressivo vence o chefe em 35% a 100%; com o trio, em 0% a 30%.
- O Brejo Escuro é o mapa difícil: é onde mais partidas caem.
- Preparos (20 min trio, 10 partidas por grupo): a **Trilha de cipó** quase dobra as pegadas por
  minuto (de 3,7 para 5 a 7). A **Brasa no bornal** dobra as vitórias do agressivo sobre o
  Corpo-Seco na Beira (de 30% para 60%) e aumenta um pouco a bolsa. O **Favo no toco** derruba o
  Brejo Escuro (só 20% a 60% chegam ao fim) e não enche mais a bolsa: hoje não compensa.
- O robô vê tudo e decide a cada 0,1 s, melhor que uma pessoa. Com `--reacao 0.3` (decide a cada
  0,3 s) ele já cai mais. Os números de gente vão sair do diário.

Arquivos novos: `tools/robo/` (`sceneReader.ts`, `navigation.ts`, `steering.ts`,
`stuckDetector.ts`, `profiles.ts`, `brain.ts`, `setup.ts`, `runExpedition.ts`, `report.ts`,
`cli.ts`), `tests/robo.test.ts`, `docs/ROBO_DE_TESTES.md`. Alterados: `package.json` (script
`robo` e o `tsx`), `tsconfig.app.json` (inclui `tools`), `.gitignore` (`tools/robo/saida/`),
`tests/architecture.test.ts`. O robô antigo (`npm run calibrate`) ficou, só para comparar com as
tabelas antigas.

## 02/12/2026: som

Primeiro pedaço da opção C da análise de 27/11/2026. O jogo não tinha som nenhum; agora tem sons
curtos montados na hora pela Web Audio API, sem arquivo de áudio.

- Expedição: golpe (crítico mais agudo), visagem que cai, encostada, pegada de pacto e de laço,
  golpe especial, cura, troca de quem está em campo, queda, aviso antes do jeito da visagem,
  chegada e derrota do chefe, escolha de bênção abrindo e janela da volta.
- Clareira: só subir de nível, amuleto épico ou lendário que fica na mochila e a Rebrota. Os
  golpes da clareira ficam em silêncio, porque ela roda sozinha e viraria barulho.
- Cada som tem um intervalo mínimo antes de tocar de novo, e num mesmo tick cada som entra uma
  vez só.
- Botão "Som"/"Mudo" e barra de volume no cabeçalho. A escolha fica no navegador (chave
  `encantados-som`), fora do salvamento.
- O navegador só deixa tocar depois do primeiro clique ou tecla. Sem Web Audio, nada toca e nada
  quebra.

Arquivos novos: `src/store/soundCues.ts` (qual evento pede qual som),
`src/components/audio/soundRecipes.ts` (as notas de cada som),
`src/components/audio/soundEngine.ts` (toque e preferência),
`src/components/hooks/useGameSounds.ts` (liga a store aos sons),
`src/components/header/SoundControl.tsx` e `tests/sound.test.ts`. Alterados: `AppHeader.tsx`
(botão), `GameScreen.tsx` (monta os sons).

## 01/12/2026: jeito das visagens e o chefe do fim

Resto da opção A da análise de 27/11/2026: as visagens só mudavam nos números, então a partida se
resolvia sempre andando em círculo, e o fim era só o relógio acabar.

Jeitos (`src/data/enemyBehaviors.ts`, aplicados por `src/domain/expeditionEnemies.ts`):

- **Visagem da Neblina, sumir:** perseguindo, a cada 5 segundos some por 0,6 segundo
  (transparente, sem bater) e reaparece a 1,8 a 3 ladrilhos da personagem.
- **Vulto da Capoeira, investir:** com a personagem a até 5 ladrilhos, a cada 4 segundos para com
  um "!" por 0,8 segundo e investe em linha reta (7 ladrilhos por segundo, até 5) para onde ela
  estava no fim do aviso. Dá para sair da frente.
- **Assombro do Brejo, lama:** perseguindo, a cada 4 segundos deixa uma poça de lama (raio 1,1,
  dura 6 segundos, no máximo 6 no mapa). Dentro dela a personagem anda a 55% da velocidade.
- Sem a pista (Pés virados), o aviso e a investida param. Lenta (Assobio), tudo fica mais lento.
- Cada visagem nasce com uma parte sorteada da recarga, para não agirem todas juntas.

Chefe do fim (Corpo-Seco, o chefe da zona do mapa):

- Chega aos 4 minutos, longe da personagem, com "Corpo-Seco chegou!". É maior, persegue de
  qualquer distância (a 70% da velocidade das visagens) e investe como o Vulto, com aviso mais
  longo (1,1 segundo). Não conta no teto de visagens.
- Vida: 60% da de chefe da clareira no nível em que chega. Encostada: 1,5 vez a de uma visagem.
- Vencido, rende com as fórmulas de chefe (5 vezes as Patacas), solta as quedas dele (brasa viva
  em metade das vezes) e sempre um amuleto. A janela da volta mostra "Chefe vencido".
- O painel ao lado do mapa conta quanto falta para ele chegar.

Arrumação: a perseguição, o passeio e a encostada saíram de `expeditionScene.ts` para
`expeditionEnemies.ts`, junto com os jeitos, como a análise de 27/11/2026 pedia.

Calibragem (robô, sem mexer nele):

- Só os jeitos, sem chefe: 26% das expedições chegam ao fim (antes, 30%). Na Beira da Mata morrem
  perto de 50% a mais de visagens (a Neblina reaparece perto), e a bolsa foi a quase 3 vezes a
  clareira. O saque da Beira desceu de 4 para 3.
- Com o chefe como pensado no começo (vida de chefe inteira, encostada dobrada, 80% da
  velocidade), só 10%. Testado também sem a investida dele: 9%. O peso vem dele perseguir sempre,
  e o robô só foge de quem chega a 2,5 ladrilhos. Ficou: vida 60%, encostada 1,5 vez, 70% da
  velocidade.
- Final: 15% das expedições chegam ao fim, bolsa perto de 2,5 vezes a clareira (de 1,6 a 3,4), e o
  robô vence o chefe em 13 de 240 expedições, todas na Beira da Mata. Uma pessoa desvia da
  investida e corre do chefe melhor que o robô; vale conferir jogando. Se o fim ficar pesado
  demais, os ajustes estão no painel, no grupo "Expedição: chefe do fim".

Arquivos:

- `src/data/enemyBehaviors.ts` (novo): o jeito de cada visagem e do chefe.
- `src/data/balance.ts`: bloco "Expedições: o chefe do fim".
- `src/data/expeditionLoot.ts`: Beira da Mata de 4 para 3.
- `src/domain/expeditionEnemies.ts` (novo): visagem nova, chefe, perseguição, passeio, encostada,
  jeitos e poças.
- `src/domain/expeditionScene.ts`: usa o módulo novo; lama na velocidade da personagem; o chefe
  vencido marca a cena.
- `src/domain/expeditionLoot.ts`: o chefe rende como chefe, com quedas e amuleto garantido.
- `src/domain/expedition.ts`, `src/domain/types.ts`: jeito e chefe na visagem, poças e estado do
  chefe na cena, eventos `warn`, `boss` e `bossDefeated`, `bossDefeated` no relatório.
- `src/store/expeditionSelectors.ts`, `expeditionSession.ts`, `tuning.ts`.
- `src/components/expedition/mapRenderer.ts` (poças, "!", transparência, chefe maior),
  `ExpeditionCanvas.tsx`, `ExpeditionSidePanel.tsx`, `ExpeditionReportModal.tsx`.
- Testes: `tests/enemies.test.ts` (novo); chefe na tela (`tests/ExpeditionScreen.test.tsx`);
  coluna "chefe" no robô (`tests/calibration.test.ts`).

## 01/12/2026: laços

Com só 8 Rastros no jogo, as pegadas sumiam depois dos dois pactos. Decidido em 01/12/2026: os laços
entram logo depois das bênçãos, sem esperar o Cerrado. Desenho completo no documento
`claude/design-lacos.md`, no projeto, com as decisões de 27/11/2026 (pegadas de laço só de quem
sai; a clareira não dá Rastro de laço; títulos Conhecido, Compadre, Parente e De casa).

Regras:

- **Pegadas de laço:** quando não há mais pegada de pacto a surgir, surgem pegadas de laço, no
  mesmo ritmo (Trilha de cipó, chance de Rastro, Assobio da Caipora e a visagem derrotada valem
  também para elas). Com o revezamento, o Rastro de laço vai para quem está em campo no instante
  em que a pegada é pega (decisão do estudo da comitiva): a pessoa troca para quem quer fortalecer.
- **Níveis:** o próximo nível custa 5 × nível (5, 15, 30, 50, 75...), sem teto.
- **Bônus pessoal:** +5% de dano do próprio encantado por nível, na clareira e na expedição.
- **Marcos:** níveis 1, 5, 10 e 20, com título (no feminino para a Iara e a Caipora: Conhecida,
  Comadre), uma quadra nova no Almanaque e bônus de origem para toda a clareira (nenhum, +3%, +6%,
  +10%), mesmo fora da comitiva, no atributo da sinergia da origem.
- **Rebrota:** os laços ficam (já estava em `src/domain/rebrota.ts`).
- **Salvamento:** sem versão nova. O total vai para `OwnedEncantado.bond`, que existia desde o
  começo. A expedição salva ganha `bonds` (campo que falta vira vazio).
- 20 quadras novas de cordel, uma por marco para cada encantado.

Tela: seção "Laços" no Almanaque (nível, título, barra, bônus, próximo marco e quadras), "laço N"
no cartão da comitiva, pegada de laço rosa escrita "Laço" no mapa (vaga de imagem
`pegada-laco.png`), efeito "+1 laço: Saci", "Rastros de laço" no painel ao lado do mapa e na
janela da volta (com o nível novo e o título, quando um marco chega), e a linha "Pegadas" da aba
"Expedições" avisando das pegadas de laço. O registro de eventos não mostra os laços: a entrega
da expedição não passa por ele (a janela da volta mostra tudo).

Medição: o robô de calibragem ganhou um modo que busca pegadas, usado só numa tabela à parte (o de
sempre não busca, para a tabela de equilíbrio continuar comparável). Com o trio de 60 minutos,
na Beira da Mata, surgem de 2 a 13 pegadas de laço por expedição (uma a cada 14 segundos, mais
ou menos); o robô pega mediana de 0,6 por minuto e, numa expedição em que não ficou preso, 2,2
por minuto. O robô fica preso em árvore e água no caminho até a pegada, então uma pessoa deve
pegar perto de 2 por minuto: nível 1 em 3 minutos, nível 5 em perto de 40 minutos de expedição
para um encantado só. A tabela de equilíbrio (sem buscar pegadas) ficou no mesmo lugar: 30% das
expedições chegam ao fim (era 34%; a diferença é do sorteio, que mudou com as pegadas de laço).

Arquivos:

- `src/data/bonds.ts` (novo): números, marcos e quadras.
- `src/domain/bonds.ts` (novo): nível, marcos, quadras liberadas, bônus e entrega.
- `src/domain/formulas.ts`: `getAttackDamage` recebe o `bond` (bônus pessoal).
- `src/domain/modifiers.ts`: bônus de origem dos laços.
- `src/domain/expeditionFootprints.ts`: pegadas de laço e `canSpawnFootprint`.
- `src/domain/expeditionScene.ts`, `src/domain/types.ts`: `bondFootprints` na cena e na montagem,
  `bonds` no passo, na expedição salva e no relatório, evento `bond`.
- `src/domain/expedition.ts`: `addBondsToLoot`; `finishExpedition` entrega os laços.
- `src/domain/expeditionBlessings.ts`: o Chamado do rastro aparece também com pegadas de laço.
- `src/store/bondSelectors.ts` (novo), `expeditionSelectors.ts`, `expeditionSession.ts`,
  `selectors.ts`, `saveManager.ts`.
- `src/components/party/BondsSection.tsx` (novo), `AlmanacPanel.tsx`, `PartyPanel.tsx`,
  `ExpeditionCanvas.tsx`, `mapRenderer.ts`, `sprites.ts`, `ExpeditionSidePanel.tsx`,
  `ExpeditionsPanel.tsx`, `ExpeditionReportModal.tsx`.
- Testes: `tests/bonds.test.ts` (novo); laços na tela (`tests/GameScreen.test.tsx`,
  `tests/ExpeditionScreen.test.tsx`); robô que busca pegadas (`tests/calibration.test.ts`).

## 01/12/2026: bênçãos da expedição

A expedição era plana: em 5 minutos só a dificuldade mudava. Com as bênçãos, a comitiva cresce
dentro da partida. Decisões da usuária: a escolha pausa a partida, e os laços entram logo depois
das bênçãos. Quem recebe a bênção ficou para eu decidir: a comitiva toda, com algumas bênçãos de
encantado que têm dono fixo. Só quem está em campo castigaria a troca, que é o que dá papel à
comitiva. Desenho completo no documento `claude/design-bencaos.md`, no projeto.

Regras:

- **Barra:** cada visagem derrotada enche a barra. A primeira bênção pede 2 visagens, e cada uma
  seguinte pede 1 a mais (2, 3, 4, 5...).
- **Escolha:** 1 entre 3 bênçãos sorteadas pelo peso, sem repetir, no máximo uma de encantado.
  Teclas 1, 2 e 3 ou um clique. A partida fica parada (até o relógio dos 5 minutos) enquanto a
  escolha está aberta. Pausada (P, aba escondida), a escolha some e volta ao continuar.
- **Da comitiva (9):** Mão benta (dano do golpe comum), Vento a favor (velocidade do golpe
  comum), Olho comprido (alcance), Dois caminhos (projétil a mais, noutra visagem), Corpo fechado
  (encostada mais fraca), Água benta (cura por visagem derrotada), Pé ligeiro (velocidade),
  Paciência de santo (recarga dos especiais) e Chamado do rastro (pega pegadas de longe; só
  aparece se houver pegada a pegar). Valem para quem estiver em campo.
- **De encantado (5):** Gorro encantado (Saci), Pés bem virados (Curupira), Voz do rio (Iara),
  Montada no caititu (Caipora) e Olhos de brasa (Boitatá). O golpe especial do dono fica 40% mais
  forte (dano, alcance, duração e cura) e recarrega 15% mais rápido, a cada vez. Só aparecem para
  quem saiu e está de pé.
- Somem no fim da partida. A janela da volta mostra quais foram.

Recalibragem. Com as bênçãos e os números antigos, o robô chegava ao fim em 55% a 95% das
expedições (antes, de 24% a 38%) e a bolsa ia a 3 a 6 vezes a clareira. Mudou:

- `waveLevelUpSeconds` de 60 para 30: as visagens novas sobem um nível a cada 30 segundos.
- `enemyContactGrowth` de 1,15 para 1,18.
- Saque (`src/data/expeditionLoot.ts`): Beira da Mata de 5 para 4 vezes, Brejo Escuro de 6,5 para
  5,2 (as visagens de nível mais alto rendem mais cada uma).

Testado também: ritmo mais lento (3, 5, 7...), que dava só 3 bênçãos por partida, pouco para a
meta de 4 a 6. Ficou o ritmo de 2, 3, 4... com as visagens crescendo mais rápido.

Medição final (robô, 20 expedições por linha; mesmas colunas do passo 6 do Caminho 2, mais a
mediana de bênçãos escolhidas):

| Jogo | Quem saiu | Mapa | Tempo | Completas | Visagens | Bênçãos | Bolsa | Completas | Piso |
|---|---|---|---|---|---|---|---|---|---|
| 5 min | sozinho | Beira | 230 s | 3/20 | 17 | 4 | 1,77 | 1,34 | 2 |
| 5 min | sozinho | Brejo | 180 s | 1/20 | 15 | 4 | 2,45 | 1,04 | 2 |
| 5 min | três | Beira | 250 s | 4/20 | 20 | 5 | 2,39 | 2,78 | 4 |
| 5 min | três | Brejo | 251 s | 4/20 | 18 | 4 | 2,18 | 5,80 | 2 |
| 20 min | sozinho | Beira | 282 s | 7/20 | 23 | 5 | 2,85 | 3,89 | 1 |
| 20 min | sozinho | Brejo | 239 s | 6/20 | 17 | 4 | 2,89 | 5,31 | 0 |
| 20 min | três | Beira | 300 s | 13/20 | 21 | 5 | 2,10 | 2,10 | 2 |
| 20 min | três | Brejo | 300 s | 10/20 | 21 | 5 | 2,88 | 3,93 | 2 |
| 60 min | sozinho | Beira | 300 s | 11/20 | 41 | 7 | 3,80 | 4,62 | 3 |
| 60 min | sozinho | Brejo | 246 s | 5/20 | 17 | 4 | 1,97 | 2,28 | 3 |
| 60 min | três | Beira | 300 s | 12/20 | 23 | 5 | 1,79 | 4,07 | 6 |
| 60 min | três | Brejo | 267 s | 6/20 | 21 | 5 | 2,38 | 3,05 | 2 |

Leitura:

- 34% das expedições chegam ao fim (antes das bênçãos, de 24% a 38% por linha). A bolsa fica
  perto de 2,4 vezes a clareira (de 1,8 a 3,8). A garantia pagou em 12% das expedições (antes,
  8%).
- De 4 a 7 bênçãos por expedição (mediana 5).
- O fim ficou mais apertado: as visagens chegam ao último minuto uns 10 níveis acima da partida,
  com a encostada perto de 5 vezes a do começo. Jogando de verdade, vale conferir se o último
  minuto ficou tenso na medida, ou pesado demais.

Arquivos:

- `src/data/blessings.ts` (novo): as 14 bênçãos.
- `src/data/balance.ts`: bloco "Expedições: bênçãos" (`blessingKillsFirst`, `blessingKillsStep`,
  `blessingOptions`), `waveLevelUpSeconds` e `enemyContactGrowth`.
- `src/data/expeditionLoot.ts`: multiplicadores do saque.
- `src/domain/expeditionBlessings.ts` (novo): barra, sorteio, escolha e força dos golpes.
- `src/domain/types.ts`: `BlessingDef`; `RunModifiers` com dano, velocidade e alcance do golpe
  comum, alcance das pegadas, projéteis a mais e cura por visagem; a cena com `baseModifiers`,
  `blessings`, `blessingKills`, `blessingsTaken` e `blessingOffer`; o relatório com `blessings`.
- `src/domain/expeditionModifiers.ts`: somas (`ADDITIVE_RUN_MODIFIERS`) e `applyModifierChanges`.
- `src/domain/expeditionScene.ts`: a cena para com a escolha aberta; o golpe comum com dano,
  velocidade, alcance e projéteis a mais das bênçãos; a derrota enche a barra e cura.
- `src/domain/expeditionSpecials.ts`: força e recarga das bênçãos de encantado; `healPlayer`.
- `src/domain/expeditionFootprints.ts`: alcance das pegadas.
- `src/domain/expedition.ts`: `finishExpedition` leva as bênçãos ao relatório.
- `src/store/expeditionSession.ts`: ação `chooseBlessing`.
- `src/store/expeditionSelectors.ts`: `selectBlessingOffer`, as bênçãos no painel e no
  relatório, e o círculo de alcance com o Olho comprido.
- `src/store/tuning.ts`: grupo "Expedição: bênçãos" no painel "Ajustes".
- `src/components/expedition/BlessingChoice.tsx` (novo): os cartões por cima do mapa.
- `src/components/expedition/ExpeditionCanvas.tsx`, `ExpeditionSidePanel.tsx`,
  `src/components/hooks/useExpeditionKeyboard.ts` e
  `src/components/modals/ExpeditionReportModal.tsx`.
- Testes: `tests/blessings.test.ts` (novo); escolha na tela (`tests/ExpeditionScreen.test.tsx`)
  e na store (`tests/store.test.ts`); o robô escolhe bênçãos (`tests/calibration.test.ts`).

## 27/11/2026: calibragem da expedição (Passo 6 do Caminho 2)

Com a clareira parada durante a expedição, o revezamento e os dons, o saque foi recalibrado para
as metas do estudo da comitiva: a bolsa render cerca de 2 vezes o que a clareira renderia no
mesmo tempo, e uma expedição completa, 3 vezes ou mais.

O que mudou:

- **Saque dos mapas** (`src/data/expeditionLoot.ts`): Beira da Mata de 4 para 5 vezes a fórmula
  da clareira, Brejo Escuro de 5 para 6,5 (Patacas e XP).
- **Bônus de quem aguenta até o fim** (`expeditionCompletionBonus`): de 50% para 100% a mais de
  visagens (a bolsa dobra).
- **Fator do time** (`expeditionTeamLootBonus`, novo, 0,75): cada encantado a mais que saiu soma
  75% às Patacas e ao XP de cada visagem da bolsa (três saindo: 2,5 vezes). Motivo: na clareira
  os três batem juntos e rendem cerca de três vezes; no mapa, só um bate por vez. Sem o fator,
  sair com a comitiva inteira rendia de 0,5 a 0,8 vez a clareira, menos que sair sozinho.
- **Encostada, ondas e duração:** ficaram como estavam. Com o robô novo, que joga num jogo de
  verdade (melhorias compradas, nível do encantado), o revezamento não deixou os 5 minutos fáceis
  demais: sozinho, 24% das expedições chegaram ao fim; com três, 38%. O teste do passo 4 (6 de
  8) usava um robô e números mais simples.
- **Robô de calibragem** (`tests/calibration.test.ts`, novo): `npm run calibrate` mede de novo.
  Não roda no `npm test`.

Medição final (robô, 20 expedições por linha; "bolsa" e "completas" são Patacas da bolsa ÷
Patacas da clareira no mesmo tempo, antes da garantia, em mediana; "piso" é quantas precisaram
da garantia):

| Jogo | Quem saiu | Mapa | Tempo | Completas | Visagens | Bolsa | Completas | Piso |
|---|---|---|---|---|---|---|---|---|
| 5 min | sozinho | Beira | 165 s | 0/20 | 17 | 2,05 | - | 2 |
| 5 min | sozinho | Brejo | 158 s | 1/20 | 10 | 2,02 | 0,79 | 2 |
| 5 min | três | Beira | 239 s | 7/20 | 18 | 2,08 | 1,61 | 1 |
| 5 min | três | Brejo | 218 s | 6/20 | 12 | 2,42 | 3,17 | 2 |
| 20 min | sozinho | Beira | 286 s | 8/20 | 20 | 2,87 | 3,50 | 1 |
| 20 min | sozinho | Brejo | 141 s | 1/20 | 14 | 2,88 | 4,61 | 1 |
| 20 min | três | Beira | 260 s | 9/20 | 14 | 1,60 | 1,36 | 5 |
| 20 min | três | Brejo | 287 s | 9/20 | 19 | 2,23 | 2,46 | 2 |
| 60 min | sozinho | Beira | 274 s | 8/20 | 25 | 2,35 | 2,69 | 0 |
| 60 min | sozinho | Brejo | 300 s | 11/20 | 18 | 2,44 | 2,80 | 1 |
| 60 min | três | Beira | 258 s | 8/20 | 23 | 2,09 | 3,36 | 1 |
| 60 min | três | Brejo | 256 s | 7/20 | 17 | 2,44 | 2,72 | 2 |

Leitura:

- A mediana da bolsa fica entre 1,6 e 2,9 vezes a clareira (perto de 2,2 no geral). A garantia
  só precisou pagar em 8% das expedições.
- As completas ficam perto de 3 vezes (de 2,5 a 3,5 quando há várias). O robô completa fugindo
  mais do que lutando, então mata menos que uma pessoa; jogando de verdade, deve passar disso.
- Linhas com 1 ou 2 completas são pouco confiáveis (uma expedição só decide a mediana).

Arquivos:

- `src/data/expeditionLoot.ts`: multiplicadores e o cabeçalho com a meta.
- `src/data/balance.ts` e `src/store/tuning.ts`: `expeditionCompletionBonus` e
  `expeditionTeamLootBonus` (também nos ajustes).
- `src/domain/expeditionLoot.ts`: `getTeamLootFactor` e `teamSize` na bolsa.
- `src/domain/expedition.ts`: a bolsa leva quantos saíram.
- `tests/calibration.test.ts` (novo) e `package.json` (`npm run calibrate`).
- `tests/team.test.ts`: o fator do time.

## 27/11/2026: dom de cada encantado (Passo 5 do Caminho 2)

Cada encantado ganhou um dom, que vale enquanto ele está na comitiva. Com isso, montar a
comitiva passa a ser escolher o que se quer, e não só o maior dano (diagnóstico do estudo da
comitiva).

| Encantado | Dom | O que faz |
|---|---|---|
| Saci | Ligeireza | +10% de velocidade de ataque da comitiva |
| Curupira | Dono da mata | +15% de chance de Oferenda |
| Iara | Brilho do rio | +15% de Patacas |
| Caipora | Faro de caça | +15% de chance de Rastro |
| Boitatá | Fogo que guarda | +20% de dano contra chefes |

Regras:

- O dom é um fator próprio, (1 + dom), que multiplica o resto (melhorias, sinergias, amuletos).
  Os de Rastro e de Oferenda multiplicam essas chances no fim, como o juazeiro.
- Vale onde a comitiva estiver. Como a comitiva inteira sai no revezamento, os dons valem também
  na expedição (a Ligeireza do Saci deixa o golpe comum mais rápido, o Faro de caça da Caipora
  deixa as pegadas mais frequentes). A garantia da clareira também conta com eles.
- Na aba "Comitiva", cada cartão mostra o dom, em negrito e com "Valendo agora" para quem está na
  comitiva.

Os números são o ponto de partida, a calibrar no passo 6.

Arquivos:

- `src/data/gifts.ts` (novo): `GIFTS`, um dom por encantado.
- `src/domain/types.ts`: `GiftStat` e `GiftDef`.
- `src/domain/catalog.ts`: `findGift`.
- `src/domain/modifiers.ts`: `sumGiftBonuses` e os dons na conta de `getModifiers`.
- `src/store/selectors.ts`: o dom no cartão da comitiva (`GiftView`).
- `src/components/party/PartyPanel.tsx`: a linha "Dom" em cada cartão.
- Testes: um dom por encantado (`tests/data.test.ts`), cada dom só com ele na comitiva
  (`tests/domain.test.ts`), a linha na aba (`tests/GameScreen.test.tsx`).

## 27/11/2026: revezamento na expedição (Passo 4 do Caminho 2)

A comitiva inteira sai na expedição, um encantado em campo por vez. Decisão da usuária, a partir
do estudo da comitiva: revezamento, e quem cai fica fora.

Regras:

- **Quem sai:** a comitiva toda, na ordem dela (até 3). O primeiro entra em campo; o botão
  "Trocar quem entra primeiro" escolhe quem começa.
- **Troca:** teclas 1, 2 e 3 (em cima das letras ou no teclado numérico), uma troca a cada 3
  segundos (`swapCooldownSeconds`). Cada um tem a própria vida e o próprio golpe especial. Quem
  entra começa com a barra do golpe comum vazia. O golpe de quem espera a vez continua
  recarregando, então dá para trocar para soltar o golpe de outro.
- **Quem cai:** fica fora até o fim. O próximo de pé entra sozinho, com 1 segundo sem levar golpe
  (`fallInvulnerableSeconds`), para não cair junto. A expedição só termina em "caiu" quando todos
  caem. A Iara cura quem está em campo, mas não levanta quem caiu.
- **Escala:** o nível de partida sai da média do dano de quem sai, e a encostada, da média da
  vida. Levar um encantado fraco para treinar deixa as visagens mais duras para ele.
- **Na tela:** faixa embaixo do mapa com os três (tecla, vida, recarga do golpe, quem está em
  campo e quem caiu) e a barra da troca; "Em campo" e a tecla de cada um no painel ao lado;
  "Caiu!" quando alguém cai; a janela da volta diz quem caiu no caminho.
- **Salvamento:** a expedição guarda `team`. Salvamento de antes abre com só quem tinha saído. A
  versão continua 5.

Medido com um robô simples (foge das visagens, solta o golpe com visagem perto, troca com a vida
abaixo de 35%), Beira da Mata, 8 sementes: sozinho, 1 de 8 aguentou os 5 minutos; com três, 4
sem trocar e 6 trocando, com mais visagens na bolsa. Como o estudo previa, três vidas deixam a
meta de 5 minutos fácil. O ajuste (encostada, ondas ou duração) entra no passo 6, de calibragem.

Arquivos:

- `src/domain/expeditionTeam.ts` (novo): `createTeam`, `syncActiveMember`, `updateBench`,
  `canSwapTo`, `swapTo`, `replaceFallen` e `getFallenIds`.
- `src/domain/types.ts`: `ExpeditionState.team`; `ExpeditionScene.team`, `activeIndex`,
  `swapCooldown` e `contactBaseHp`; `SceneTeamMember`; `SceneSetup.fighters` (no lugar de
  `fighter`); `ExpeditionInput.swapTo`; eventos `swap` e `fall`; `ExpeditionReport.team` e
  `fallen`.
- `src/domain/expeditionScene.ts`: `advanceScene` recebe os números de quem saiu; a troca pedida
  acontece no começo do passo; quem cai dá lugar ao próximo; a encostada usa `contactBaseHp`.
- `src/domain/expeditionScaling.ts`: `getTeamBaseLevel` e `getTeamContactHp`.
- `src/domain/expedition.ts`: `getExpeditionFighters`; `startExpedition` leva a comitiva;
  `finishExpedition` recebe quem caiu.
- `src/data/balance.ts` e `src/store/tuning.ts`: `swapCooldownSeconds` e
  `fallInvulnerableSeconds`, também nos ajustes.
- `src/store/expeditionSession.ts`, `types.ts`, `useGameStore.ts`: ação `swapFighter` e campo de
  sessão `swapPending`.
- `src/store/saveManager.ts`: `sanitizeTeam`.
- `src/store/expeditionSelectors.ts`: faixa do time no quadro, quem reveza na aba, quem está em
  campo no painel, quem saiu e quem caiu no relatório.
- `src/components/`: teclas 1, 2 e 3 (`useExpeditionKeyboard.ts`), faixa do time
  (`mapRenderer.ts`), eventos de troca e queda (`ExpeditionCanvas.tsx`), textos da aba, do painel
  e da janela da volta.
- Testes: `tests/team.test.ts` (novo); `advanceScene` com lista nos testes de cena; troca na
  store, no teclado e na aba.

## 27/11/2026: golpe especial de cada encantado (Passo 3 do Caminho 2)

Cada encantado passou a ter um golpe especial próprio na expedição (tecla espaço), puxado do
folclore, a partir da tabela do estudo da comitiva. É o que prepara o revezamento (passo 4): com 3
em campo, trocar de encantado vai mudar o golpe disponível.

Os golpes:

| Encantado | Golpe | O que faz | Recarga |
|---|---|---|---|
| Saci | Redemoinho | 1 segundo sem levar golpe, e empurra 2,5 ladrilhos para longe as visagens que estão a até 2,5 ladrilhos, com 1 golpe comum de dano | 6 s |
| Curupira | Pés virados | as visagens a até 6 ladrilhos perdem a pista por 3 segundos: passeiam, não perseguem nem batem | 8 s |
| Iara | Canto da Iara | recupera 25% da vida máxima | 10 s |
| Caipora | Assobio | as visagens a até 4 ladrilhos andam a 40% da velocidade por 4 segundos, e surge uma pegada se alguém precisar de Rastro | 8 s |
| Boitatá | Rastro de fogo | o projétil de antes (4 golpes comuns, atravessa), e quem ele acerta queima meio golpe comum por segundo, por 3 segundos | 6 s |

Regras:

- O dano dos efeitos conta sobre o dano do golpe comum de quem está em campo. A Brasa no bornal
  dobra esse dano e encurta a recarga de qualquer golpe em um terço, como antes.
- Um estado novo do mesmo tipo fica com o mais longo (ou o mais forte, na queimadura).
- O empurrão para em árvore e água. A queimadura bate a cada meio segundo e pode derrubar a
  visagem, que conta como derrota normal (vai para a bolsa e pode deixar pegada).
- Encantado sem golpe nos dados solta o projétil padrão (`specialDamageMultiplier` e
  `specialCooldownSeconds` de `src/data/balance.ts`, que agora servem só para isso).
- Na tela: anel azul ao soltar um golpe de área, número verde na cura, personagem meio apagada
  no Redemoinho, visagem azulada quando lenta, alaranjada embaixo quando queima e com "?" quando
  sem a pista. A aba "Expedições" mostra o golpe de quem sai, e o painel ao lado do mapa também.

Os números são o ponto de partida. A calibragem entra no passo 6, junto com o resto.

Arquivos:

- `src/data/specials.ts` (novo): `SPECIALS`, um golpe por encantado.
- `src/domain/expeditionSpecials.ts` (novo): `castSpecial`, os efeitos, `applyBurn`,
  `updateEnemyStatus`, `isConfused`, `getSpeedMultiplier` e `getSpecialCooldown`.
- `src/domain/types.ts`: `SpecialDef` e `SpecialEffect`; `SceneEnemy` com lentidão, falta de pista
  e queimadura; `ExpeditionScene.invulnerableSeconds` e `specialCooldownTotal`; queimadura no
  projétil; eventos `special` e `heal`; `SceneSetup.fighter` com o `encantadoId`.
- `src/domain/expeditionScene.ts`: o especial chama `castSpecial`; as visagens andam com os
  estados; a encostada respeita o Redemoinho; a derrota não conta duas vezes.
- `src/domain/expeditionProjectiles.ts`: o projétil leva a queimadura e o aviso de acerto recebe
  o projétil inteiro.
- `src/domain/expeditionFootprints.ts`: `spawnFootprintNow`, para o Assobio.
- `src/domain/catalog.ts`: `getSpecial` e `hasSpecial`.
- `src/store/expeditionSelectors.ts`: golpe de quem sai na aba e no painel, estados no quadro,
  barra do especial pela recarga inteira guardada na cena.
- `src/components/expedition/`: textos do golpe (`ExpeditionsPanel.tsx`,
  `ExpeditionSidePanel.tsx`), anel e cura (`ExpeditionCanvas.tsx`), sinais nas visagens e na
  personagem (`mapRenderer.ts`).
- `src/data/balance.ts` e `src/store/tuning.ts`: o golpe especial de `BALANCE` virou o padrão.
- Testes: `tests/specials.test.ts` (novo), `tests/data.test.ts` (um golpe por encantado), os
  testes do especial em `tests/expedition.test.ts` passaram a usar o Boitatá, e a aba e o painel
  em `tests/ExpeditionScreen.test.tsx`.
- Dois testes da store que falhavam às vezes, por sorteio, ficaram firmes: a garantia de 30
  segundos (a personagem podia cair parada; agora fica no Redemoinho) e o amuleto do save antigo
  (a clareira podia sortear outro).

## 27/11/2026: clareira parada durante a expedição e garantia da clareira (Passo 2 do Caminho 2)

Decisão da usuária: a clareira só rende com a comitiva na clareira. Durante a expedição ela para,
inclusive com a expedição pausada. Em troca, a garantia de que a expedição vale a pena.

Regras:

- **Expedição em andamento:** o tick anda só com a cena do mapa. A clareira não rende nada.
- **Expedição pausada** (aba escondida, outra janela, tecla P, ausência longa com a cena na
  memória): nada anda, nem a cena nem a clareira. Só a marca de tempo segue. Uma ausência longa
  nessa situação não rende e não abre a janela de boas-vindas.
- **Recarga no meio:** a expedição termina "interrompida" no último instante salvo, com a
  garantia pelo tempo andado (salvo em `activeSeconds`). A ausência depois disso rende na
  clareira, como antes, porque a comitiva já voltou.
- **Garantia da clareira:** na volta, o jogo simula a clareira pelo tempo que a expedição andou
  (sem as pausas), numa cópia do estado e com sorteio de semente própria. A bolsa rende pelo
  menos essas Patacas e esse XP, em qualquer desfecho. A diferença entra como "Garantia da
  clareira". A garantia não devolve estágios, Oferendas nem amuletos.
- **Janela da volta:** mostra "Na clareira, esse tempo renderia N Patacas" e, conforme o caso,
  "A expedição rendeu X vezes isso" ou a linha da garantia.

Ponto a acompanhar: o saque do Caminho 1 foi calibrado com a clareira rodando junto (a expedição
rendia de 1 a 1,3 vez a clareira, em cima dela). Com a clareira parada, uma expedição mediana fica
perto do piso. A meta (cerca de 2 vezes a clareira, 3 ou mais para quem conclui) entra no passo
de calibragem do Caminho 2, depois do revezamento.

Arquivos:

- `src/domain/expeditionGuarantee.ts` (novo): `getClearingReference`.
- `src/domain/expeditionLoot.ts`: `rewardExpeditionBag` aceita o piso (`floor`) e devolve o que a
  garantia pagou; `payGuarantee`.
- `src/domain/expedition.ts`: `finishExpedition` calcula a referência e preenche o relatório;
  `startExpedition` começa `activeSeconds` em zero.
- `src/domain/types.ts`: `ExpeditionState.activeSeconds`; `ExpeditionReport.clearingGold`,
  `clearingXp`, `guaranteeGold` e `guaranteeXp`.
- `src/store/useGameStore.ts`: o `tick` anda com a clareira ou com a expedição, nunca as duas.
- `src/store/expeditionSession.ts`: `runExpeditionTick` grava a marca de tempo e o tempo andado
  (também pausada); `holdExpeditionDuringAbsence` não deixa a ausência render com a cena na
  memória; `endExpedition` usa o tempo salvo numa recarga.
- `src/store/saveManager.ts`: confere `activeSeconds` (salvamento de antes abre com zero). A
  versão continua 5.
- `src/store/expeditionSelectors.ts` e `src/components/modals/ExpeditionReportModal.tsx`:
  comparação com a clareira e a garantia.
- Textos: `ExpeditionsPanel.tsx`, `ExpeditionCanvas.tsx` (aviso de pausa) e `ExpeditionScreen.tsx`.
- Testes: `tests/expedition.test.ts` (bloco "garantia da clareira") e `tests/store.test.ts`
  (clareira parada, pausa e ausência sem render, garantia na volta, recarga no meio).
- Documentação: guia de manutenção, `README.md` e `docs/COMO_TESTAR.md` (passos 12a, 12e a 12h).

## 27/11/2026: escolher quem sai primeiro (Passo 1 do Caminho 2)

Até aqui, quem saía em expedição era o primeiro a ter entrado na comitiva, e não havia como
trocar sem tirar e pôr de volta. O Caminho 2 (a comitiva em campo, estudo em
`claude/estudo-comitiva.md` no projeto) começa por isso.

- A aba "Expedições" ganhou "Trocar quem sai", com um botão por encantado da comitiva. O marcado
  é quem sai. Com um só na comitiva, os botões não aparecem.
- Regra: `setPartyLeader` (`src/domain/actions.ts`) põe o encantado em primeiro e mantém a ordem
  dos outros. Não vale com expedição em andamento. Na clareira a ordem não muda nada.
- Ação da store `setPartyLeader` e lista `partyMembers` em `selectExpeditionList`.
- Testes: `tests/domain.test.ts` e `tests/ExpeditionScreen.test.tsx`.
- Salvamento: sem mudança (a ordem já era salva em `party`).

## 26/11/2026: preparos com Oferendas e modificadores da partida (Etapa 5 do Caminho 1)

Primeiro uso das Oferendas depois dos pactos: antes de partir, a pessoa pode pagar um preparo.

| Preparo | Custo | Efeito na partida |
|---|---|---|
| Favo no toco | 3 mel silvestre | visagens chegam 1,5 vez mais rápido e o teto sobe 1,5 vez |
| Trilha de cipó | 3 cipó trançado | pegadas surgem duas vezes mais rápido |
| Brasa no bornal | 1 brasa viva | golpe especial com o dobro de dano e recarga de 4 s (era 6) |

- Um preparo por expedição, opcional, pago ao partir. Não volta, nem se a expedição acabar cedo.
- Sem Oferendas bastantes, o preparo fica apagado na aba "Expedições", com o custo e quanto se
  tem. Escolher de novo desfaz a escolha.
- O preparo aparece no painel ao lado do mapa e na janela da volta.
- **Estrutura para a esquiva e as bênçãos:** tudo o que muda uma partida passa por um objeto só,
  `RunModifiers` (velocidade, dano e recarga do especial, ritmo e teto de visagens, ritmo das
  pegadas, dano recebido). `getRunModifiers` monta o objeto (hoje só do preparo) e a cena lê
  `draft.modifiers`, nunca o preparo direto. As bênçãos vão multiplicar por cima do mesmo objeto.
- O salvamento continua na versão 5. A expedição salva sem `preparationId`, ou com um preparo que
  não existe mais, abre sem preparo (o custo já tinha sido pago).

Medição: o robô das outras etapas cai em pouco mais de 1 minuto, e com 8 sementes a variação dele
é maior que o efeito dos preparos. Os testes confirmam que cada preparo faz o que promete, mas o
equilíbrio entre eles (por exemplo, se o Favo no toco compensa o perigo a mais) precisa de jogo
de verdade.

Arquivos:

- `src/data/expeditionPreparations.ts` (novo): `EXPEDITION_PREPARATIONS`. Exportado em
  `src/data/index.ts`.
- `src/domain/expeditionModifiers.ts` (novo): `NEUTRAL_RUN_MODIFIERS`, `getRunModifiers`,
  `canAffordPreparation` e `payPreparation`.
- `src/domain/types.ts`: `RunModifiers`, `ExpeditionPreparationDef`,
  `ExpeditionState.preparationId`, `SceneSetup.modifiers`, `ExpeditionScene.modifiers` e
  `ExpeditionReport.preparationId`.
- `src/domain/catalog.ts`: `getExpeditionPreparation` e `hasExpeditionPreparation`.
- `src/domain/expedition.ts`: `startExpedition` aceita o preparo e paga; `getSceneSetup` passa os
  modificadores; o relatório conta o preparo.
- `src/domain/expeditionScene.ts`: velocidade, dano recebido, ritmo e teto das ondas, recarga e
  dano do especial e ritmo das pegadas lidos de `draft.modifiers`.
- `src/store/expeditionSession.ts` e `src/store/types.ts`: `startExpedition(mapId, preparationId)`.
- `src/store/expeditionSelectors.ts`: lista de preparos com custo e se dá para pagar; o preparo no
  painel e na volta; a barra do especial segue a recarga modificada.
- `src/store/saveManager.ts`: confere `preparationId`.
- `src/store/tuning.ts`: grupo "Expedição: preparos com Oferendas".
- Tela: `ExpeditionsPanel.tsx` (escolha do preparo), `ExpeditionSidePanel.tsx` e
  `ExpeditionReportModal.tsx`.
- Testes: `tests/expedition.test.ts` (bloco "preparos com Oferendas"), `tests/data.test.ts`,
  `tests/store.test.ts` (partir com preparo, salvamento) e `tests/ExpeditionScreen.test.tsx`
  (escolher, partir, desfazer).
- Documentação: guia de manutenção (tabelas e duas receitas novas), `docs/COMO_TESTAR.md` (passos
  9e a 9i) e `README.md`.

Com isso o Caminho 1 está completo: pausa, escala, saque próprio, pegadas e preparos.

## 26/11/2026: pegadas de Rastro na expedição (Etapa 4 do Caminho 1)

A expedição virou a fonte principal de Rastros. A clareira continua dando alguns, para quem só
joga idle não travar nos pactos.

Regras:

- **Clareira e ausência:** a chance de Rastro de cada zona vale 15% do que valia
  (`clearingTrailMultiplier`).
- **Pegadas:** uma surge a cada 20 segundos (`footprintSpawnSeconds`, a primeira aos 10) num
  ladrilho livre a pelo menos 5 ladrilhos da personagem. No máximo 2 no chão
  (`footprintMaxOnMap`). Uma visagem derrotada deixa uma pegada onde caiu em 5% das vezes
  (`footprintDropChance`).
- **De quem:** só de encantados da zona do mapa que ainda precisam de Rastro para o pacto, na hora
  certa (o Boitatá só à noite). Nunca surge mais pegada do que falta, contando o que já está na
  bolsa. Pegada que fica no chão no fim da expedição se perde.
- **Chance de Rastro:** Olho de mateiro, sinergia da mata e Faro de mateiro encurtam o intervalo
  entre pegadas.
- **Pegar:** passar por cima (a 0,6 ladrilho). O Rastro vai para a bolsa, que é salva. Na volta,
  ele é entregue sem passar do que o pacto pede. Uma recarga no meio também entrega.
- **Tela:** bloco laranja pequeno escrito "Pegada: Caipora" (vaga `pegada.png`), "+1 Rastro" ao
  pegar, "Rastros" no painel de cima e "Rastros na bolsa" ao lado do mapa. A aba "Expedições"
  mostra de quem as pegadas podem ser em cada mapa e quantas faltam.

Ritmo medido (Saci com 15 minutos de jogo, de dia, doze sementes, com o pacto da Caipora pedindo
999 Rastros só na simulação, para o teto não atrapalhar a conta):

| Onde | Rastros por minuto |
|---|---|
| Clareira, antes | 0,99 |
| Clareira, agora | 0,18 |
| Expedição, robô que desvia e vai até as pegadas | 1,27 em média (de 0 a 4) |

A expedição rende em média quase 7 vezes mais que a clareira, dentro da meta de 5 a 10 vezes.
Com 10% na clareira, a diferença chegava a 20 vezes. Por isso ficou 15%. Na prática: só na
clareira, os 3 Rastros da Caipora levam uns 15 minutos; numa expedição, de 1 a 3 minutos.

Ponto a observar: depois dos dois pactos, nenhuma pegada surge, porque são só 8 Rastros no jogo
inteiro. As pegadas ganham peso quando houver mais encantados (Cerrado).

Arquivos:

- `src/domain/expeditionFootprints.ts` (novo): intervalo, surgir, pegar e a pegada da visagem
  derrotada.
- `src/domain/expeditionScene.ts`: `createExpeditionScene` recebe um `SceneSetup` (mapa, quem sai,
  de quem são as pegadas, chance de Rastro). O passo chama as pegadas e devolve `trails`.
- `src/domain/expedition.ts`: `getTrailTargets`, `getSceneSetup`, `addTrailsToLoot`,
  `countTrails`. A bolsa (`ExpeditionState.trails`) guarda os Rastros.
- `src/domain/expeditionLoot.ts`: `rewardExpeditionBag` (no lugar de `rewardExpeditionKills`)
  entrega visagens e Rastros. As visagens da expedição não sorteiam mais Rastro.
- `src/domain/rewards.ts`: `rollTrails` usa `clearingTrailMultiplier`.
- `src/domain/types.ts`: `TrailTarget`, `SceneFootprint`, `SceneSetup`, campos novos da cena, o
  evento `trail` e `SceneStepResult.trails`.
- `src/data/balance.ts`: bloco "Expedições: pegadas de Rastro".
- `src/store/saveManager.ts`: a bolsa salva sem `trails` (salvamento da versão 5 de antes) abre
  sem Rastros. O salvamento continua na versão 5.
- `src/store/expeditionSession.ts`: monta a cena por `getSceneSetup` e guarda os Rastros pegos.
- `src/store/expeditionSelectors.ts`: pegadas no quadro, Rastros na bolsa e de quem são as
  pegadas de cada mapa.
- `src/store/tuning.ts`: grupo "Expedição: pegadas de Rastro".
- Tela: `mapRenderer.ts`, `sprites.ts`, `ExpeditionCanvas.tsx`, `ExpeditionSidePanel.tsx` e
  `ExpeditionsPanel.tsx`.
- Testes: `tests/expedition.test.ts` (bloco "pegadas de Rastro"), `tests/domain.test.ts` (a
  clareira dá só uma fração), `tests/store.test.ts` (bolsa salva com e sem Rastros) e
  `tests/tuning.test.ts`.
- Documentação: guia de manutenção, `docs/SPRITES.md`, `docs/COMO_TESTAR.md` (passos 9b a 9d e
  13) e `README.md`.

## 26/11/2026: saque próprio da expedição (Etapa 3 do Caminho 1)

A bolsa deixou de usar as regras da clareira (`rewardKills`) e passou a ter uma tabela por mapa,
em `src/data/expeditionLoot.ts`:

| Mapa | Patacas e XP por visagem | Amuleto por visagem | Oferendas |
|---|---|---|---|
| Beira da Mata | 4 vezes a fórmula da clareira | 6% | mel 20% (1 a 2), cipó 12% |
| Brejo Escuro | 5 vezes | 8% | cipó 20% (1 a 2), mel 10%, brasa viva 4% |

- As fórmulas usam o nível da visagem no lugar do estágio, com os multiplicadores de sempre
  (Bolsa de couro, sinergias, amuletos, Raízes). O multiplicador de cada tipo de visagem também
  entra.
- As Oferendas vêm da tabela do mapa, para qualquer visagem. O Brejo Escuro é a primeira fonte
  de brasa viva fora do Corpo-Seco.
- O amuleto usa a chance do mapa, com a força do nível da visagem.
- Os Rastros continuam pelas regras da clareira, na zona do mapa, até a Etapa 4 (pegadas).
- O bônus de quem aguenta até o fim (50% a mais de visagens) continua igual.

Calibragem (Saci sozinho, cinco sementes, uma expedição comparada com 5 minutos de clareira no
mesmo momento do jogo):

| Momento | Beira, parado | Beira, desviando | Brejo, parado | Brejo, desviando |
|---|---|---|---|---|
| 1 min | 0,4 a 0,7 | 0,3 a 1,0 | 0,1 a 0,5 | 0,4 a 0,9 |
| 15 min | 0,6 a 0,7 | 0,5 a 1,7 (mediana 1,0) | 0,2 a 0,9 | 0,5 a 1,3 (mediana 0,9) |
| 60 min | 0,7 a 1,4 | 1,1 a 1,8 (mediana 1,3) | 0,3 a 1,4 | 0,9 a 2,2 (mediana 1,2) |

Os números são Patacas da expedição divididas pelas Patacas da clareira. O XP ficou na mesma
faixa. A meta (1 a 1,5 vez, para uma expedição boa) bate a partir dos 15 minutos. No primeiro
minuto rende menos, porque caem poucas visagens. Quem fica parado ganha menos do que quem joga.
Amuletos: cerca de 1 por expedição na Beira e, em média, de 0,6 a 3 no Brejo, contra 0 a 3 em 5 minutos de
clareira.

Arquivos:

- `src/data/expeditionLoot.ts` (novo): `EXPEDITION_LOOT`. Exportado em `src/data/index.ts`.
- `src/domain/expeditionLoot.ts` (novo): `rewardExpeditionKills`.
- `src/domain/expedition.ts`: `finishExpedition` usa `rewardExpeditionKills`.
- `src/domain/rewards.ts`: `grantKill` (Patacas, XP e contagem, comum à clareira e à
  expedição); `rollAmulet` aceita a chance do mapa; `rewardKills` saiu.
- `src/domain/amulets.ts`: `rollAmuletDrop` aceita `baseChance`.
- `src/domain/catalog.ts`: `getExpeditionLoot` e `hasExpeditionLoot`.
- `src/domain/types.ts`: `ExpeditionLootDef`.
- `src/store/tuning.ts`: grupo "Expedição: saque de cada mapa" no painel "Ajustes".
- Testes: `tests/expedition.test.ts` (bloco "saque próprio da expedição") e `tests/data.test.ts`
  (todo mapa tem saque válido).
- Documentação: guia de manutenção (tabelas e receitas), `docs/COMO_TESTAR.md` (passos 9 e 9a)
  e `README.md`. Salvamento continua na versão 5.

## 26/11/2026: escala da expedição pelo poder de quem sai (Etapa 2 do Caminho 1)

Antes, as visagens nasciam no nível fixo do mapa (1 e 4) e batiam um número fixo por nível. Com
o jogo andando, a expedição ficava fácil e rendia pouco. Agora a dificuldade acompanha a força de
quem sai.

Regras novas:

- **Nível de partida** = o maior nível em que uma visagem comum aguenta `expeditionHitsPerEnemy`
  (3) golpes de quem sai: 1 + piso(log(3 × dano ÷ 10) ÷ log(1,18)), no mínimo 1. Fica fixo
  durante a expedição. Melhorias, amuletos, sinergias, Raízes e o nível do encantado entram,
  porque estão no dano.
- **Mapas:** `level` virou `levelBonus`, somado ao nível de partida. Beira da Mata +0, Brejo
  Escuro +1 (era o nível 4 fixo; +3 deixou o Brejo pesado demais na medição abaixo).
- **Ondas:** continuam subindo 1 nível por minuto.
- **Encostada:** vida máxima × 3% (`enemyContactHpFraction`) × 1,15 (`enemyContactGrowth`) por
  nível acima da partida × multiplicador de vida da visagem. A vida maior de um encantado mais
  forte deixou de deixar a expedição mais fácil.
- A aba "Expedições" mostra o nível de cada mapa para quem sairia agora, e explica a escala.
- Como a bolsa usa o nível da visagem no lugar do estágio, ela já rende mais com a comitiva mais
  forte. O saque próprio da expedição é a Etapa 3.

Ritmo medido (Saci sozinho comprando melhorias sem parar, três sementes, um robô parado e um robô
que foge das visagens de perto e se aproxima das de longe):

| Momento | Nível de partida | Beira, parado | Beira, desviando | Brejo, parado | Brejo, desviando |
|---|---|---|---|---|---|
| 1 min de jogo | 2 a 3 | 1min40 a 3min40 | 1min10 a 2min | 10 a 45 s | 30 s a 4min10 |
| 15 min | 10 | 1min30 a 3min50 | 1min50 a 5 min | 12 s a 2min | 1min20 a 3 min |
| 60 min | 15 | 3 a 5 min | 1min40 a 2min40 | 15 s a 4 min | 3 a 3min40 |

O ponto principal: a Beira da Mata aguenta mais ou menos o mesmo tempo em qualquer momento do
jogo, quando antes ficava trivial. O robô desviando é fraco (entra em becos), então uma pessoa
deve durar mais. Cada expedição rendeu de 2 a 28 visagens, menos que o imaginado na análise
(150). Com 1 hora, a bolsa rende de 20% a 45% das Patacas de 5 minutos de clareira. Isso entra
na conta da Etapa 3.

Arquivos:

- `src/domain/expeditionScaling.ts` (novo): `getFighterBaseLevel`, `getMapStartLevel`,
  `getWaveLevel` (saiu de `expeditionScene.ts`) e `getEnemyContactDamage` (saiu de
  `formulas.ts`, com a fórmula nova).
- `src/domain/expeditionScene.ts`: `createExpeditionScene` recebe quem sai (vida e dano), em vez
  da vida. A cena guarda `baseLevel`.
- `src/domain/types.ts`: `ExpeditionMapDef.levelBonus` no lugar de `level`;
  `ExpeditionScene.baseLevel`.
- `src/data/balance.ts`: `expeditionHitsPerEnemy`, `enemyContactHpFraction` e
  `enemyContactGrowth` no lugar de `enemyDamageBase` e `enemyDamageGrowth`.
- `src/data/world.ts`: `levelBonus` 0 e 1.
- `src/store/expeditionSession.ts`: passa quem sai para a cena.
- `src/store/expeditionSelectors.ts`: nível de cada mapa pelo poder de quem sairia.
- `src/store/tuning.ts`: campos novos no painel "Ajustes" e o bônus de cada mapa.
- `src/components/expedition/ExpeditionsPanel.tsx`: texto da escala.
- Testes: `tests/expedition.test.ts` (nível de partida, bônus do mapa, ondas, encostada),
  `tests/tuning.test.ts` e `tests/data.test.ts`.
- Documentação: guia de manutenção, `docs/COMO_TESTAR.md` (passo 8a) e `README.md`. O salvamento
  continua na versão 5: o nível de partida fica na cena, que não é salva.

## 26/11/2026: pausa da expedição (Etapa 1 do Caminho 1)

A expedição continuava rodando com a aba escondida: a personagem ficava parada, apanhava e caía,
e depois de 2 minutos fora a expedição acabava como "interrompida". Agora ela pausa.

- Pausa ao esconder a aba, ao trocar de janela, pela tecla P e numa ausência longa com a cena
  ainda na memória (computador dormindo, por exemplo).
- Pausada, a cena não anda: tempo, ondas, recargas, visagens e projéteis param. A clareira
  continua rendendo.
- Só a pessoa continua: qualquer tecla ou um clique no aviso "Pausado". A tecla que continua não
  faz mais nada (o espaço não solta o especial). Shift, Ctrl, Alt e Tab sozinhos não continuam.
- "Interrompida" ficou só para a recarga da página no meio da expedição, quando a cena se perde.
- A pausa é só estado de sessão. O salvamento continua na versão 5.

Arquivos:

- `src/store/types.ts`: campo de sessão `isExpeditionPaused` e as ações `pauseExpedition` e
  `resumeExpedition`.
- `src/store/expeditionSession.ts`: as duas ações, `holdExpeditionDuringAbsence` (pausa ou
  "interrompida" numa ausência) e o passo do mapa parado durante a pausa. A direção e o golpe
  especial pedidos durante a pausa são ignorados.
- `src/store/useGameStore.ts`: o `tick` chama `holdExpeditionDuringAbsence` no lugar de encerrar a
  expedição. A pausa entra nos valores iniciais e no "apagar tudo" e "importar".
- `src/store/gameLoop.ts`: pausa ao esconder a aba e no `blur` da janela.
- `src/store/expeditionSelectors.ts`: `selectIsExpeditionPaused`.
- `src/components/hooks/useExpeditionKeyboard.ts`: tecla P e qualquer tecla para continuar.
- `src/components/expedition/ExpeditionCanvas.tsx`: aviso `PauseNotice` por cima do mapa.
- `src/components/expedition/ExpeditionSidePanel.tsx`: a pausa em "Como jogar".
- Testes: `tests/store.test.ts` (a ausência agora pausa; cena parada e volta; pausa sem
  expedição; voltar pausada) e `tests/ExpeditionScreen.test.tsx` (outra janela, aba escondida,
  tecla P, qual tecla continua, clique no aviso).
- Documentação: guia de manutenção, `docs/COMO_TESTAR.md` (passos 12a a 12e) e `README.md`.

## 26/11/2026: arrumação antes de ligar a clareira e a expedição (Etapa 0 do Caminho 1)

Antes de mexer na expedição (pausa, escala, saque próprio, pegadas e preparos), as partes que vão
mudar saíram dos arquivos grandes. O jogo se comporta igual: com a mesma semente, 30 minutos de
clareira e uma expedição inteira dão o mesmo resultado, byte a byte, antes e depois. O salvamento
continua na versão 5.

Domínio:

- `src/domain/rewards.ts` (novo): as peças de recompensa (`grantGold`, `grantXpToParty`,
  `rollItemDrops`, `grantItem`, `rollTrails`, `grantTrail`, `rollAmulet`, `runAutoBuy`), a
  recompensa completa de uma derrota (`grantKillRewards`), o contexto de trabalho
  (`RewardContext`, `createRewardContext`, `toResult`) e `rewardKills`, que saiu de
  `simulation.ts`. A clareira e a expedição passam a usar as mesmas peças.
- `src/domain/simulation.ts`: ficou só com o combate da clareira (de 611 para 345 linhas).
  `SimulationOptions` continua exportado daqui, vindo de `rewards.ts`.
- `src/domain/sceneGeometry.ts` (novo): `isWalkablePosition`, `listFreeTileCenters`, distâncias e
  centro de ladrilho, que estavam em `expeditionScene.ts`.
- `src/domain/expeditionProjectiles.ts` (novo): disparo e voo dos projéteis. Avisa o acerto por uma
  função (`onHit`), e a cena decide o que acontece com a visagem.
- `src/domain/expeditionScene.ts`: de 764 para 589 linhas.
- `src/domain/expedition.ts`: importa `rewardKills` de `rewards.ts`.

Store:

- `src/store/expeditionSession.ts` (novo): as ações de expedição, `runExpeditionTick` e
  `endExpedition`, que estavam em `useGameStore.ts`.
- `src/store/storeTools.ts` (novo): `commitState`, `applyInput`, os tipos `SetStore` e `GetStore`
  e as listas vazias únicas.
- `src/store/useGameStore.ts`: de 787 para 558 linhas.
- `src/store/expeditionSelectors.ts` (novo): o bloco "Expedições" de `selectors.ts` (aba, painel,
  janela da volta, `readSceneFrame`).
- `src/store/selectorTools.ts` (novo): `createStableSelector`, `toNamedAmounts` e `NamedAmount`.
- `src/store/selectors.ts`: de 1.295 para cerca de 1.000 linhas. Continua exportando `NamedAmount`.

Tela: os componentes da expedição (`App.tsx`, `ExpeditionCanvas`, `ExpeditionSidePanel`,
`ExpeditionsPanel`, `mapRenderer.ts` e `ExpeditionReportModal`) passaram a ler de
`expeditionSelectors.ts`.

Testes: `tests/expedition.test.ts` importa `isWalkablePosition` de `sceneGeometry.ts`. Nenhum teste
mudou de conteúdo.

Documentação: guia de manutenção (regras, caminho do tick, tabelas e receitas) e `README.md`.

## 26/11/2026: botão de fechar no painel "Ajustes"

O painel "Ajustes" só fechava pela tecla Esc, e sem botão parecia que não fechava nunca. Entrou
o botão "Fechar" ao lado de "Desfazer tudo" e outro no fim da janela.

- `src/components/debug/TuningPanel.tsx`: os dois botões.
- `tests/TuningPanel.test.tsx`: caso "fecha pelo botão Fechar".

## 26/11/2026: painel de ajustes de teste

Para testar a dificuldade sem mexer no código, entrou o painel "Ajustes", no cabeçalho da
clareira e da expedição. Ele lista todos os números de balanceamento (cerca de 130), em grupos e
com busca, e troca o valor na hora:

- todas as constantes de `src/data/balance.ts`, menos as técnicas (laço, gravação, versão);
- nível de cada mapa de expedição;
- multiplicadores de vida, Patacas e XP de cada visagem e a chance de cada queda;
- dano base e intervalo de cada encantado;
- visagens até o chefe, tempo do chefe e chance de Rastro de cada zona;
- custo, crescimento do custo e bônus de cada melhoria.

Atalhos: nível do primeiro da comitiva e +1000 Patacas. As mudanças ficam no navegador (chave
`encantados-ajustes`), aparecem no botão ("Ajustes (N)") e numa lista com o arquivo onde mudar de
vez. "Voltar" e "Desfazer tudo" voltam ao código.

Exceção à arquitetura, registrada no guia: `src/store/tuning.ts` troca os números direto nos
objetos de `src/data`. Constante nova em `balance.ts` sem campo no painel faz o `typecheck` falhar.

Arquivos:

- `src/store/tuning.ts` (novo): lista de campos, mudar, desfazer, guardar e carregar.
- `src/store/useGameStore.ts`: aplica os ajustes guardados ao abrir; ações `setTuning`,
  `resetTuning` e `debugSetLeaderLevel`.
- `src/store/types.ts`: campo de sessão `tuningVersion` e as ações novas.
- `src/store/selectors.ts`: bloco "Ajustes de teste" (`selectTuningView`, `selectTuningChangeCount`).
- `src/components/debug/TuningPanel.tsx` (novo): botão e janela.
- `src/components/header/AppHeader.tsx` e `src/components/expedition/ExpeditionScreen.tsx`: o
  botão no cabeçalho.
- `tests/tuning.test.ts` e `tests/TuningPanel.test.tsx` (novos).

## 26/11/2026: projéteis na expedição

O golpe especial em área não ficou bom. Os golpes da expedição viraram projéteis, simples e sem
arte (blocos pequenos, como o resto do mapa):

- **Comum:** sai sozinho quando a barra de ataque enche e há visagem a até 4 ladrilhos (antes
  1,6). Voa reto na direção em que a visagem estava e para na primeira que acerta.
- **Especial (espaço):** sai para o lado em que a personagem andou por último, com 4 vezes o
  dano, e atravessa todas as visagens no caminho. Recarga de 6 segundos, como antes.
- Os dois somem ao bater em árvore ou água, ou depois da distância máxima (5 e 9 ladrilhos).
- O acerto é conferido no trecho inteiro que o projétil andou em cada passo, para um projétil
  rápido não atravessar uma visagem sem tocar nela.
- Saíram o anel azul do golpe especial e o evento `special`.

Ritmo medido parado no lugar (pior caso): no nível 1 a personagem cai entre 1min30 e 2min30; no
nível 10 já aguenta os 5 minutos. Com o alcance maior, desviar ficou mais vantajoso.

Arquivos:

- `src/domain/types.ts`: `SceneProjectile`; a cena ganhou `projectiles`, `facingX`, `facingY` e
  `nextProjectileUid`.
- `src/domain/expeditionScene.ts`: disparos no bloco "Golpes" e o bloco novo "Projéteis" (voo,
  acerto, atravessar, fim).
- `src/data/balance.ts`: `attackRange: 4`, bloco "Expedições: projéteis"; saiu `specialRadius`.
- `src/store/selectors.ts`: projéteis no `SceneFrame`.
- `src/components/expedition/mapRenderer.ts`: camada dos projéteis; saiu o anel.
- `src/components/expedition/sprites.ts`: vagas `projectile.png` e `special-projectile.png`.
- `src/components/expedition/ExpeditionCanvas.tsx` e `ExpeditionSidePanel.tsx`: textos e
  legenda.
- `tests/expedition.test.ts`: bloco "golpes e projéteis".

## 26/11/2026: clareira e expedições (caminho C)

O protótipo do mundo aberto virou um passeio: andar e bater sozinho, sem perigo. A decisão foi
seguir o caminho C do documento "pivo-gameplay-ativa" do projeto: a **clareira** (o combate por
estágios de antes) é a base idle e rende sempre, e a **expedição** é a parte ativa, que sai da
clareira. A tela antiga voltou a ser a principal e `?classico` deixou de existir. O salvamento
subiu para a versão 5.

Regras da expedição:

- Sai o primeiro encantado da comitiva, com vida (100 no nível 1, +10% por nível).
- As visagens perseguem quem chega a 9 ladrilhos e batem ao encostar (uma vez por segundo
  cada). Andam mais devagar que a personagem.
- Ondas: começa com 6 visagens. O teto e o ritmo de chegada sobem a cada minuto, e as visagens
  novas nascem um nível acima a cada minuto.
- Golpe comum automático, como antes. Golpe especial na tecla espaço: acerta todas em volta
  (2,5 ladrilhos) com 4 vezes o dano, e recarrega em 6 segundos.
- A expedição termina no fim dos 5 minutos (bônus de 50% a mais de visagens na bolsa), quando a
  vida zera, pela passagem de volta ou pelo botão. A bolsa nunca se perde.
- A clareira continua rendendo durante a expedição. A expedição não roda com o jogo fechado:
  uma ausência ou recarga no meio dela entrega a bolsa como "interrompida".

Ritmo medido parado no lugar, sem desviar (o pior jeito de jogar): no nível 1 a personagem cai
entre 30 segundos e 2 minutos e meio; no nível 10 já aguenta os 5 minutos. Desviando, aguenta
mais. Não há ausência no mapa: a conta do protótipo anterior (`worldOffline.ts`) saiu.

Domínio:

- `src/domain/expeditionScene.ts` (antes `world.ts`, reescrito): cena com vida, perseguição,
  encostada, ondas, golpe especial, fim do tempo e passagem de volta.
- `src/domain/expedition.ts` (novo): quem sai (`getExpeditionFighter`), partir, bolsa e a volta
  com o bônus (`finishExpedition`, que usa `rewardKills`).
- `src/domain/worldOffline.ts`: apagado.
- `src/domain/formulas.ts`: `getEnemyContactDamage` e `getExpeditionMaxHp`.
- `src/domain/types.ts`: bloco "Expedições". `GameState.world` saiu e entrou
  `GameState.expedition` (mapa, quem saiu e a bolsa).
- `src/domain/catalog.ts`: `getExpeditionMap` e `hasExpeditionMap` no lugar das consultas de mapa
  do mundo aberto. `src/domain/state.ts`: jogo novo sem expedição.

Dados:

- `src/data/world.ts`: `EXPEDITION_MAPS`, com a passagem de volta (`exit`) no lugar das
  passagens entre mapas.
- `src/data/balance.ts`: `saveVersion: 5` e os blocos "Expedições" (personagem, visagens, ondas).

Store:

- `src/store/useGameStore.ts`: a clareira roda em todo tick e a expedição anda por cima
  (`runExpeditionTick`, `endExpedition`). Ações `startExpedition`, `leaveExpedition`,
  `setMoveInput`, `triggerSpecial` e `dismissExpeditionReport`. Saíram `setEngine` e
  `setWorldInput`.
- `src/store/types.ts`: campos de sessão `expeditionScene`, `moveInput`, `isSpecialPending`,
  `sceneEvents` e `expeditionReport`. Saiu o campo `engine`.
- `src/store/gameLoop.ts`: o intervalo cai para 16 ms durante a expedição e volta a 100 ms.
- `src/store/saveManager.ts`: `MIGRATIONS[4]` (versão 4 para 5) e `sanitizeExpedition`.
- `src/store/selectors.ts`: bloco "Expedições" (aba, painel, janela da volta e `readSceneFrame`).

Tela:

- `src/components/expedition/` (antes `world/`): `ExpeditionsPanel` (aba da clareira),
  `ExpeditionScreen`, `ExpeditionCanvas`, `mapRenderer.ts` (com vida, tempo, bolsa e golpe
  especial desenhados por cima do mapa), `ExpeditionSidePanel` e `sprites.ts`.
- `src/components/modals/ExpeditionReportModal.tsx` (novo): janela da volta.
- `src/components/hooks/useExpeditionKeyboard.ts` (antes `useWorldKeyboard.ts`): espaço para o
  golpe especial.
- `src/components/GameScreen.tsx`: aba "Expedições" na lateral esquerda e a janela da volta.
- `src/App.tsx`: clareira ou expedição conforme o estado. `?debug` continua.

Testes:

- `tests/expedition.test.ts` (antes `world.test.ts`): cena, perseguição, encostada, queda,
  golpes, ondas, fim do tempo, partir, bolsa e bônus.
- `tests/ExpeditionScreen.test.tsx` (antes `WorldScreen.test.tsx`): aba, troca de tela, teclado,
  voltar e janela da volta.
- `tests/data.test.ts`, `tests/store.test.ts` e `tests/GameScreen.test.tsx` ajustados.

## 25/11/2026: protótipo do mundo aberto

Começo da mudança de gênero escolhida no documento "pivo-gameplay-ativa" do projeto: o caminho A,
mundo aberto no estilo de Legends of Idleon. A personagem anda por mapas vistos de cima, bate
sozinha nas visagens que chegam perto e continua lutando com o jogo fechado. A tela principal
passou a ser o mundo aberto. A tela antiga continua em `?classico`. A Rebrota fica para ser
repensada depois. O salvamento subiu para a versão 4.

Tudo é protótipo: dois mapas, sem imagens (blocos coloridos com o nome do arquivo que vai entrar),
visagens que só passeiam e não batem, e só o primeiro da comitiva luta no mapa.

Domínio:

- `src/domain/world.ts` (novo): cena do mapa, movimento com colisão, passagens entre mapas,
  nascimento, passeio e volta das visagens, golpe automático, quem anda e bate
  (`getWorldFighter`) e o registro da posição (`recordWorldStep`).
- `src/domain/worldOffline.ts` (novo): ritmo do mapa (visagens por segundo) e os ganhos do
  tempo fora, com o teto e a eficiência de sempre.
- `src/domain/simulation.ts`: o bloco de recompensas passou a receber o estágio e a zona por
  parâmetro, e ganhou a função pública `rewardKills`, que entrega as recompensas das derrotas no
  mapa pelas mesmas regras.
- `src/domain/types.ts`: bloco "Mundo aberto" (ladrilho, mapa, passagem, cena, visagem no mapa,
  entrada, eventos). O `GameState` ganhou `world` (mapa e posição da personagem).
- `src/domain/catalog.ts`: `getZone`, `hasZone`, `getWorldMap`, `hasWorldMap`,
  `getFirstWorldMap`, `getTileAt` e `getMapSize`. `src/domain/state.ts`: `createStartPosition`.

Dados:

- `src/data/world.ts` (novo): quatro tipos de ladrilho e os mapas "Beira da Mata" (nível 1) e
  "Brejo Escuro" (nível 4), ligados por uma passagem.
- `src/data/balance.ts`: `saveVersion: 4` e o bloco do mundo aberto (velocidades, alcance,
  tamanho do corpo, passeio, volta das visagens, ritmo da ausência).

Store:

- `src/store/useGameStore.ts`: o tick roda um motor por vez (campo de sessão `engine`).
  `runWorldTick` anda com a cena e entrega as derrotas para `rewardKills`. A ausência usa a conta
  do mapa no motor `mundo`. Ações novas `setEngine` e `setWorldInput`.
- `src/store/types.ts`: `GameEngine` e os campos de sessão `engine`, `worldScene`, `worldInput`
  e `worldEvents`.
- `src/store/gameLoop.ts`: `startGameLoop(engine)`, com 16 ms no mundo aberto.
- `src/store/saveManager.ts`: `MIGRATIONS[3]` (versão 3 para 4) e `sanitizeWorld`.
- `src/store/selectors.ts`: bloco "Mundo aberto" com `selectWorldMapView`, `selectWorldHud` e
  `readWorldFrame`.

Tela:

- `src/components/world/` (nova pasta): `WorldScreen`, `WorldCanvas` (desenho no canvas, fora do
  React), `worldRenderer.ts` (câmera e camadas), `WorldSidePanel` e `sprites.ts` (o arquivo de
  imagem de cada coisa do mapa).
- `src/components/hooks/useWorldKeyboard.ts` (novo): setas e W, A, S e D.
- `src/App.tsx`: abre o mundo aberto por padrão, `?classico` para a tela antiga e `?debug` para
  o painel.
- `public/sprites/` (nova pasta) e `docs/SPRITES.md` (novo): onde entram as imagens e a lista de
  arquivos.

Testes:

- `tests/world.test.ts` (novo): montagem da cena, movimento, colisão, passagens, golpe, volta das
  visagens, recompensas e ausência no mapa.
- `tests/WorldScreen.test.tsx` (novo): escolha inicial, painel, legenda das imagens e teclado.
- `tests/data.test.ts`: mapas (desenho retangular, ladrilhos conhecidos, ids, início e
  passagens). `tests/store.test.ts`: salvamento da versão 3, passo e ausência no mapa, posição
  estragada ao importar.

## 25/11/2026: Rebrota e juazeiro

O prestígio do jogo, conforme o design aprovado (documento "design-rebrota" do projeto). O
salvamento subiu para a versão 3.

Domínio:

- `src/domain/rebrota.ts` (novo): Raízes que a Rebrota rende (só o que passa do recorde),
  quando libera, quando o juazeiro aparece, `performRebrota` (o que fica e o que recomeça) e a
  compra automática de melhorias.
- `src/domain/juazeiro.ts` (novo): custo dos nós, Raízes livres, compra de nó e o efeito dos
  nós em tempo do chefe, mochila e ausência.
- `src/domain/types.ts`: tipos do juazeiro. O `GameState` ganhou `juazeiro`, `edition`,
  `recordStage`, `editionSeconds` e `autoBuy`, e as estatísticas ganharam `bossesFailed`.
  `Modifiers` ganhou as chances de Rastro, de Oferenda e de amuleto, separadas da de achado.
  `OfflineReport` passou a guardar o teto e a eficiência que valeram. Evento novo: `rebrota`.
- `src/domain/modifiers.ts`, `simulation.ts`, `offline.ts`, `amulets.ts`, `state.ts`,
  `actions.ts`, `catalog.ts`: o juazeiro entra no dano, no crítico, nas chances, no tempo do
  chefe, na ausência e na mochila. A simulação conta o tempo da edição, os chefes perdidos e
  roda a compra automática a cada inimigo derrotado.

Dados:

- `src/data/juazeiro.ts` (novo): três galhos e treze nós.
- `src/data/balance.ts`: `saveVersion: 3`, `rebrotaMinRoots`, `rebrotaFirstStage`,
  `rebrotaWorthRatio`, `rebrotaStageMargin` e `startGoldKills`.

Store:

- `src/store/useGameStore.ts`: bloco "Ações da Rebrota" (rebrotar, comprar nó, ligar a compra
  automática, fechar a cerimônia) e a ação de teste `debugGrantRoots`. `applyInput` passou a
  aceitar campos de sessão gravados junto com o estado.
- `src/store/saveManager.ts`: `MIGRATIONS[2]` (versão 2 para 3) e `sanitizeJuazeiro`.
- `src/store/selectors.ts`: `selectJuazeiroPanel`, `selectIsJuazeiroRevealed`,
  `selectRebrotaCeremony`, a edição no cabeçalho, o aviso da aba e a Rebrota no relatório de
  volta.
- `src/store/types.ts`, `eventViews.ts`: ações novas, a cerimônia na sessão e a linha de registro.

Tela:

- `src/components/rebrota/` (nova pasta): `JuazeiroPanel`, `JuazeiroTree`,
  `RebrotaConfirmModal` e `RebrotaCeremony`.
- `GameScreen.tsx`: aba "Juazeiro" na lateral esquerda, só depois do primeiro muro, e a
  cerimônia. `AppHeader.tsx`: "Edição N". `EventLog.tsx`, `OfflineModal.tsx`, `DebugView.tsx`:
  linha da Rebrota, aviso no relatório de volta, métricas e botões de teste.
- `ui/Modal.tsx`: opção `panelClassName`. `src/index.css`: animações `.page-turn`,
  `.stamp-late` e `.branch-grow`, desligadas para quem pede movimento reduzido.

Testes:

- `tests/rebrota.test.ts` (novo): 25 testes das regras.
- `tests/store.test.ts`: salvamento da versão 2, Rebrota pela store, juazeiro guardado e
  juazeiro adulterado. `tests/GameScreen.test.tsx`: aba escondida e revelada, Rebrota com
  confirmação e cerimônia, compra de nó e chave da compra automática.

Calibragem (simulação de 8 horas, três sementes, jogando de forma perfeita):

- A primeira edição desacelera sozinha entre 25 e 30 minutos, por volta do estágio 37 a 43.
- Pedindo só 3 Raízes (estágio 21), a primeira Rebrota liberava aos 10 minutos,
  cedo demais. Passou a pedir o estágio 35 (`rebrotaFirstStage`) e agora libera entre 21 e
  23 minutos, o que deve dar 25 a 35 minutos para uma pessoa.
- Cada edição passa do recorde anterior em 7 a 13 minutos.
- Edição 4 ou 5 depois de 2 horas, estágio 77 a 88. Depois disso a única zona pesa: o
  progresso fica lento, o que reforça o Cerrado como próxima etapa de conteúdo.
- Com os números atuais, o atalho máximo começa no estágio 21, sempre abaixo do limite de 10
  estágios antes do recorde. O limite fica como proteção para números futuros.

## 25/11/2026: publicação no GitHub Pages

O jogo passa a abrir em https://laps-f.github.io/idle/.

- `.github/workflows/pages.yml` (novo): a cada envio para o `main`, roda lint, testes e build e
  publica a pasta `dist` no Pages.
- `vite.config.ts`: base `/idle/` no build e no `npm run preview`. O `npm run dev` continua em `/`.
- `index.html`: o ícone usa `%BASE_URL%`, para funcionar dentro da pasta `/idle/`.
- `README.md`, `docs/COMO_TESTAR.md`, `docs/GUIA_DE_MANUTENCAO.md`: endereço do site, como a
  publicação funciona e o que fazer se ela falhar.

## 15/11/2026: amuletos, o primeiro sistema de retenção

Chefes e visagens passam a deixar amuletos, que os encantados vestem. Amuleto que sobra vira
Cavacos, e Cavacos pagam o entalhe. O salvamento subiu para a versão 2.

Domínio:

- `src/domain/amulets.ts` (novo): sorteio da queda (`rollAmuletDrop`), geração dos atributos
  (`generateAmulet`), entrada na mochila (`receiveAmulet`), vestir e tirar (`equipAmulet`,
  `unequipAmulet`), desmanche (`salvageAmulet`, `salvageBagUpTo`, `setAutoSalvage`) e entalhe
  (`carveAmulet`). Tudo função pura, com o sorteio recebido por parâmetro.
- `src/domain/types.ts`: `Amulet`, `AmuletBonus`, `AmuletBaseDef`, `AmuletRarityDef`. O
  `GameState` ganhou `amulets`, `equipped`, `shavings`, `autoSalvage` e `nextAmuletNumber`. O
  resumo da simulação e os eventos de combate ganharam os campos de amuleto.
- `src/domain/simulation.ts`: `rollAmulet`, chamado a cada inimigo derrotado. É por aqui que o
  sistema entra no `tick` e no progresso offline.
- `src/domain/modifiers.ts`: os amuletos de quem está na comitiva entram como um terceiro
  multiplicador, ao lado de melhorias e sinergias.
- `src/domain/catalog.ts`, `state.ts`, `offline.ts`: consultas, estado inicial e soma dos
  relatórios.

Dados:

- `src/data/amulets.ts` (novo): seis tipos (`AMULET_BASES`) e quatro raridades com peso de
  sorteio (`AMULET_RARITIES`).
- `src/data/balance.ts`: chances de queda, tamanho da mochila, entalhe, desmanche e
  `saveVersion: 2`.

Store:

- `src/store/useGameStore.ts`: bloco "Ações de amuletos" e a ação de teste `debugGrantAmulet`.
- `src/store/saveManager.ts`: `MIGRATIONS[1]` leva um salvamento da versão 1 para a 2, e a
  conferência passou a tratar amuletos (tipo ou raridade desconhecidos, bônus inválidos,
  entalhe acima do máximo, amuleto vestido por duas pessoas).
- `src/store/selectors.ts`: `selectAmuletPanel`, Cavacos no cabeçalho, aviso na aba e amuletos
  no relatório de volta.
- `src/store/eventViews.ts`: linhas "amuleto encontrado" e "amuleto desmanchado".

Tela:

- `src/components/progress/AmuletsPanel.tsx` (novo): a aba "Amuletos".
- `src/components/GameScreen.tsx`: a aba nova, com aviso quando há amuleto para vestir.
- `src/components/art/figures.tsx`: xilogravuras dos seis amuletos.
- `src/components/theme.ts`: carimbos de raridade e textos dos bônus.
- `src/components/ui/Button.tsx`: tamanho `small`.
- `ResourceBar.tsx`, `EventLog.tsx`, `OfflineModal.tsx`, `DebugView.tsx`: Cavacos, linhas de
  registro, ganhos da ausência e o botão "Ganhar um amuleto".
- `src/index.css`: a cor `ouro`, só para o carimbo de lendário.

Ferramentas:

- `src/utils/random.ts`: `pickWeighted`, o sorteio por peso.
- `src/utils/format.ts`: `formatSignedPercent` e `formatCount`.

Testes:

- `tests/amulets.test.ts` (novo): 26 testes das regras, com sorteio de semente fixa e estado
  congelado.
- `tests/store.test.ts`: abertura e importação de salvamento da versão 1, amuletos
  adulterados, ações e queda pelo `tick`.
- `tests/GameScreen.test.tsx`: a aba, vestir, guardar, desmanchar, entalhar e desmanche
  automático.

Medições (um Saci sozinho, comprando melhorias sem parar, três sementes):

- Sem usar amuletos: estágio 19 ou 20 em 1 hora e 28 em 5 horas.
- Vestindo o melhor amuleto e entalhando: estágio 25 a 27 em 1 hora e 35 a 41 em 5 horas.
- Caem de 20 a 27 amuletos na primeira hora.

## 15/11/2026: interface de produção do MVP

A tela do jogo, no visual de folheto de cordel. O painel de debug continua em `/?debug`.

Tela:

- `src/App.tsx`: escolhe entre a tela do jogo e o painel de debug.
- `src/components/GameScreen.tsx` (novo): disposição em tela única, abas laterais e janelas
  automáticas. Traz a árvore de componentes no cabeçalho do arquivo.
- `src/components/header/` (novo): `AppHeader`, `ResourceBar`, `StageBadge` e `SaveMenu`.
- `src/components/arena/` (novo): `ArenaPanel`, `EnemyCover`, `AttackBars`,
  `FloatingTextLayer` e `EventLog`.
- `src/components/party/` (novo): `PartyPanel` e `AlmanacPanel`.
- `src/components/progress/` (novo): `UpgradesPanel` e `StagesPanel`.
- `src/components/modals/` (novo): `Modal`, `StarterModal`, `OfflineModal`, `SaveModals` e
  `OtherTabNotice`.
- `src/components/ui/` (novo): `Figure`, `Meter` (com `LiveMeter`), `Button` e `Tabs`.
- `src/components/art/figures.tsx` (novo): nove xilogravuras em SVG (cinco encantados, três
  visagens e o Corpo-Seco).
- `src/components/hooks/` (novo): `useStoreMeter` (barra movida por ref) e `useCombatFeed`
  (eventos de combate por fora do React).
- `src/components/theme.ts` (novo): papel de cada bioma e textos de apresentação.
- `src/index.css`: tema de cordel no Tailwind e animações em CSS. `src/main.tsx`: fontes.

Store e domínio:

- `src/store/selectors.ts`: visões granulares para a tela (cabeçalho, estágio, relógio,
  inimigo, vida, comitiva, sinergias, pactos, avisos das abas, escolha inicial) e as leituras
  de alta frequência `readAttackProgress` e `readBossTimeFraction`.
- `src/store/eventViews.ts` (novo): traduz os eventos de combate em golpes e linhas de registro.
- `src/domain/offline.ts`: `hasOfflineGains`. Ausência que não rendeu nada deixou de gerar
  relatório, para a janela de volta não abrir vazia.
- `src/utils/format.ts`: `formatDecimal`.

Dependências novas: `lucide-react` (ícones), `@fontsource/bowlby-one` e
`@fontsource-variable/bitter` (fontes, servidas junto com o jogo).

Testes:

- `tests/GameScreen.test.tsx` (novo): cada painel e janela, e a prova de que a barra de ataque
  anda sem redesenhar o componente.
- `tests/architecture.test.ts`: `lucide-react` liberado para `components`. Corrigida uma falha
  do próprio teste: ele não enxergava importações feitas de dentro de subpastas.

## 14/11/2026: adequação às diretrizes de arquitetura e Clean Code

Revisão de todo o código contra as diretrizes de arquitetura. O jogo se comporta igual.

Pastas:

- `src/engine` virou `src/domain`. `src/types/game.ts` virou `src/domain/types.ts`.
- Os testes saíram de `src/__tests__` para `tests/`, na raiz. `src` ficou só com as cinco
  pastas (`domain`, `store`, `data`, `components`, `utils`) e os arquivos de entrada.

Domínio puro:

- As funções do domínio deixaram de alterar o estado recebido. `advanceSimulation`,
  `dealDirectDamage` e `applyOfflineProgress` devolvem o estado novo. `sealPact` devolve o
  estado novo ou `null`.
- O sorteio deixou de ter `Math.random` como padrão: agora é sempre passado por parâmetro.
- Os eventos de combate vêm no resultado da simulação, em vez de sair por uma função de aviso.
- `src/domain/actions.ts` (novo): as regras das ações da pessoa, que estavam dentro da store.
- `src/domain/catalog.ts` (novo): as consultas por id e `getZoneForStage`, que estavam em
  `src/data/index.ts`. `src/data` ficou sem nenhuma função.
- `src/domain/state.ts`: `createCommonEnemyCombat` e `createBossCombat` no lugar das funções
  que alteravam o combate.

Store:

- `src/store/types.ts` (novo): tipagens da store, do estado de sessão e dos retornos.
- `src/store/useGameStore.ts`: ficou só coordenando. Cada ação chama uma regra do domínio.
- `src/store/selectors.ts` (novo): visões prontas para a tela, que devolvem a mesma referência
  enquanto o conteúdo não muda.
- `src/store/saveManager.ts`: payloads de salvamento tipados (`PersistedSave`, `ExportedSave`).
  O que vem de fora entra como `unknown` e só vira `GameState` depois da conferência, sem
  conversão forçada de tipo. A leitura do `localStorage` já devolve o estado migrado e conferido.
- `saveNow` passou a devolver um comprovante (`SaveReceipt`).

Componentes:

- `src/components/DebugView.tsx`: deixou de importar `domain` e `data` e de fazer contas. Recebe
  tudo pelos seletores. O botão "Desafiar chefe" fica apagado quando não há chefe para desafiar.

Utilitários e tipagem:

- `src/utils/id.ts` (novo): gerador de identificador único, usado por `tabGuard.ts`.
- `tsconfig.app.json`: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` e
  `noImplicitReturns` ligados. `.oxlintrc.json`: regra `typescript/no-explicit-any`.
- JSDoc nos utilitários complexos, nos algoritmos de dano e de ausência e nas ações críticas
  da store.

Testes:

- `tests/architecture.test.ts` (novo): vigia as regras de pastas, de importação, de pureza do
  domínio e a proibição de `any`.
- `tests/domain.test.ts`: reescrito para as funções puras. O estado de entrada é congelado, então
  qualquer alteração indevida derruba o teste.

## 14/11/2026: documentação e ausência no painel de debug

- Documentação nova: `docs/GUIA_DE_MANUTENCAO.md` (o que mudar e onde), `docs/COMO_TESTAR.md`
  (passo a passo de teste) e este histórico.
- Painel de debug ganhou a seção "Ausência": botões para simular 1 hora e 12 horas fora e o
  relatório de volta. Arquivo: `src/components/DebugView.tsx`.
- Store ganhou a ação de teste `debugSkipTime`. Arquivo: `src/store/useGameStore.ts`.
- Testes novos em `src/__tests__/DebugView.test.tsx`.

## 14/11/2026: painel de debug

- `src/components/DebugView.tsx`: métricas em tempo real, indicador de tick, controles de
  teste e salvamento (gravar, exportar, importar, apagar tudo em três cliques).
- `src/store/useGameStore.ts`: contador `tickCount` e ações de teste `debugHitEnemy` e
  `debugGrantGold`.
- `src/engine/simulation.ts`: `dealDirectDamage`, dano direto que segue o caminho normal de
  derrota e recompensas.
- `src/utils/format.ts`: números com K, M, B, T, Qa e Qi, duração e horário.
- `src/store/saveManager.ts`: `getSavedGameSize`, usado na mensagem de gravação.
- Tailwind instalado (`vite.config.ts`, `src/index.css`). `src/App.tsx` passou a mostrar o
  painel.
- Testes novos: `src/__tests__/DebugView.test.tsx` e `src/__tests__/format.test.ts`.

## 14/11/2026: revisão do motor

- Entrada antes da atualização: toda ação da pessoa simula o jogo até o instante do clique
  antes de ser aplicada (`applyInput`, em `src/store/useGameStore.ts`).
- Uma aba só: `src/store/tabGuard.ts` avisa quando o jogo é aberto em outra aba. A aba antiga
  para de simular e de gravar (`yieldToAnotherTab` na store, `disable` em
  `src/store/saveManager.ts`).
- `src/store/gameLoop.ts`: liga a proteção de abas e documenta por que usa `setInterval`.

## 14/11/2026: motor e estado global

- Base do projeto: Vite, React, TypeScript e Zustand.
- `src/types/game.ts`: tipagens.
- `src/data`: encantados, visagens, Oferendas, melhorias, sinergias, zona Mata Atlântica e
  constantes de balanceamento.
- `src/engine`: fórmulas, relógio do sertão, combate por eventos, pactos e progresso offline.
- `src/store`: `useGameStore` com `tick` por tempo real, relatório de ausência, gravação no
  `localStorage`, exportar, importar e apagar tudo.
- Testes dos dados, do motor e da store.
