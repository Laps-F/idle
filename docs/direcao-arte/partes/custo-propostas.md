# Quanto custam as propostas

Etapa 2B, 26/12/2026, escrito pela `interface-jogo`. Nada do jogo mudou. A conversa com o `diretor-arte` está em
`../dialogo/02-custo.md`, e o número entre parênteses (02-06) é a mensagem.

**Como ler.** *Medido* saiu de script. *Conta* é estimativa. *Opinião* está escrita como opinião. Caminho sem pasta
fica em `src/components/`. Medidas de tempo: Chrome sem placa de vídeo, 2 processadores, cópia em `/tmp`. Servem para
comparar. Nada foi medido em computador de gente, no Firefox nem no Safari.

## 1. Assinatura no mapa

| Pergunta | Resposta | Tipo |
|---|---|---|
| Quanto demora um carimbo novo | Neblina 0,4 ms, Vulto 0,5, Assombro 0,4, Corpo-Seco 1,4, Mula 1,3 | medido em 27/12 |
| Carimbos de visagem numa partida, hoje | 220 a 406 | medido, 12 partidas do robô |
| Com vida em 2 estados e cor que foge em 8 rumos | 522 a 994 | medido |
| O mesmo, com 4 poses por passada no lugar de 12 | **251 a 461** | medido |
| Depois dos ajustes (cor foge só para trás) | menos que isso | conta |
| Memória, com 32 KB por carimbo de 53 px | de 8 a 15 MB, contra 7 a 13 hoje | conta |
| Maior número de carimbos novos num passo de 0,1 s | 11, ou perto de 6 ms | medido e conta |
| Primeira pintura do mapa inteiro | de 95 a 126 ms. Hoje, de 28 a 40, na mesma página | medido, ordem fixa |

**O redesenho de 27/12 muda pouco.** Medi de novo a versão das 13:03, com marca, linha, Corpo-Seco, Neblina e roupas
novas:

| Peça | Antes | Agora |
|---|---|---|
| Corpo-Seco, um carimbo | 1,2 ms | 1,4 ms: foi de 86 para 103 camadas |
| Neblina, um carimbo | 0,3 ms | 0,4 ms |
| Roupa e gesto das cinco pessoas | | o mesmo número de carimbos. Só uma pessoa está em campo |
| Vida: talho **e** barra | 2 estados de carimbo | igual. A barra é um retângulo, e a conta de quem está na frente já vem na 1b |
| Conta de visagens no alto | uma figura e um número | saiu |

**O que multiplica e o que é de graça**

| Peça | Multiplica | Sai por deslocamento? |
|---|---|---|
| Sobra de papel, tinta pesada, cor fora do lugar | Nada. É a mesma pintura, com mais camadas | Não precisa |
| Lado | 2, como hoje. O motor espelha a figura (`expedition/figurePainter.ts:112`) | Não |
| Vida em 2 estados | 2 | Dava, com o talho por cima. São 2 cópias por figura no lugar de 1. Carimbo é mais simples |
| Cor que foge no aviso | 1 pose a mais, para trás (02-04). Em 8 rumos seriam 8 | Dava, em 3 camadas. Mas o fio entre braço e corpo some |
| Nascer com 106% | Nada, se for a cópia esticada. Um jogo de carimbos, se for pintado | Sim, é o que ficou |
| Segunda madeira | Nada. Só na clareira, em SVG | Não se aplica |

**O que muda no código:** `creatureShapes.ts`, `thingShapes.ts`, `figurePainter.ts`, `figureMotion.ts`,
`mapRenderer.ts` e `mapEffects.ts`. **O motor não muda.** A vida já vem por visagem
(`src/store/expeditionSelectors.ts:484`), e o clarão nasce no desenho (`expedition/figureMotion.ts:145`).

- **O caminho vem pronto no arquivo.** Facetar na hora custa de 0,2 a 0,9 ms por figura, e só serve a quem desenha.
- **8 poses por segundo caiu.** Com uma bênção de velocidade, a personagem dá 8 passos por segundo: a pose parava, e
  ela deslizava (02-01). Ficou **4 poses por passada**, na distância. O relógio de 8 vale para quem flutua parado.
- **Queda em 3 quadros** precisa do lado e da pose de quem caiu. O aviso do motor traz só lugar e tipo
  (`src/domain/types.ts:1011`). A memória do desenho já tem o resto (`figureMotion.ts`). Pequeno, sem mexer no motor.
- **"Quase caindo" serve para escolher alvo, e não como aviso de acerto.** *Medido* com corte em 40%: dura de 1,5 a
  7,8 s, e de 17% a 30% das que estão na tela estão nele. Mas de 17% a 54% caem sem passar por ele.
- **Clareira:** a figura com talhos pede um seletor novo, em degraus (0, 1, 3 e 5), para o React redesenhar 3 vezes
  por visagem, e não a cada golpe. Arquivo novo em `src/store/`. Hoje só a barra lê a vida
  (`arena/EnemyCover.tsx:131`).

Esforço grande (*conta*), risco médio. É o mesmo pacote de figuras de `custo-caminhos.md`, mais o talho.

## 2. Enxame

**O que ficou:** Fusão. Quem é do mesmo tipo e se encosta divide a mesma cor, sem tinta entre as duas. Investida,
Corpo-Seco e quem está a menos de 2 ladrilhos ficam sempre fora da mancha.

| ms por quadro, medido em duas voltas | Hoje | Combinada 3+4 | Assinatura sem bando | Fusão |
|---|---|---|---|---|
| 38 no Brejo | 1,2 a 1,6 | 2,0 a 2,8 | 2,1 a 2,6 | 2,7 a 3,3 |
| 44 | 1,3 a 1,8 | 2,3 a 3,1 | 2,1 a 3,0 | **2,6 a 4,0**, e 5,3 com a máquina ocupada. Em 27/12, na versão nova, de 3,2 a 4,0 |

- Cabe: o quadro tem 16,7 ms. A diferença entre voltas chega a 0,9 ms, então só a ordem de grandeza vale.
- **A conta de vizinhas de 44 leva 0,04 ms.** Pode rodar a cada quadro. O que não pode é a visagem trocar de lado a
  cada quadro.
- **Piscar, medido em 702 s do robô:** 3 trocas por segundo na tela inteira, 8 nos segundos cheios, 29 no pior. Em
  Tinta, cada troca pinta a figura de outra cor. Em Fusão, só some o fio entre duas da mesma cor. É a principal razão
  para a Fusão.
- **O defeito que a medida achou:** na primeira versão, 42 das 169 encostadas (25%) vieram de visagem escondida na
  mancha. Com a regra dos 2 ladrilhos, 0 de 169. Medi de novo na versão corrigida.
- **Onde mora:** um arquivo novo em `expedition/`, com memória por partida, como `figureMotion.ts`. Não toca
  `src/domain`.
- **Condição para entrar:** clarão do golpe, lenta e queimando continuam visíveis em cada uma.
- Esforço médio, risco médio. **Vem depois das figuras novas.** Testes: um novo para a regra dos 2 ladrilhos e um para
  a espera.
- **Limite:** o robô foge em roda e joga em passos de 0,1 s. Gente faz outro bando.

## 3. Planos de atenção e destaque da personagem

| Peça | Custo | Observação |
|---|---|---|
| Recorte amarelo | 1 carimbo a mais por pose. Perto de 2 MB para um trio (*conta*) | com a tinta larga por fora, tapa 13% mais que a primeira versão: 2.320 contra 2.053 pixels |
| Halo | igual | agora tapa 2% menos que o amarelo. A leitura já escolheu o amarelo |
| Vida baixa: o papel amarelo rasga | 1 carimbo a mais por pose | não tapa nada além do recorte. A estrela vermelha tapava 49% mais (02-14) |
| Chão calmo | uma pintura por mapa | `mapGround.ts`, o passo 3 de `custo-caminhos.md` |

## 4. Transições

| Fato | Onde |
|---|---|
| A troca de tela é seca: uma tela **ou** a outra | `src/App.tsx:52` |
| A partida começa no clique. O primeiro passo vem 16 ms depois | `src/store/gameLoop.ts:90` |
| Do clique ao primeiro quadro andando: 34 a 62 ms | medido, 4 partidas |
| O perigo mais perto nasce a 6 ladrilhos. Primeira investida possível perto dos 2 s | `src/data/balance.ts:179` e conta |

**Como fazer sem comer tempo:** a folha fecha em 240 ms **antes** de `startExpedition`, o mapa pinta escondido, e a
folha abre em 160 ms. Na volta, a partida já acabou, e a folha só abre.

**Montei a folha numa cópia do jogo e medi, em cinco partidas:**

| | Resultado |
|---|---|
| Relógio da partida quando a folha some | 0,20 a 0,22 s |
| Quando metade do mapa já aparece | 0,08 a 0,10 s |
| Dois cliques em Partir | uma partida só, com a trava |
| Tecla segurada desde o clique | continua valendo |
| Trocar de janela com a folha fechando | **a partida começa sem pausa**. Precisa do conserto abaixo |
| Movimento reduzido | troca seca, em 12 ms |
| Testes do projeto | 768 de 768 passam, sem mudar nenhum |

- **Onde:** `src/App.tsx` (`PlayScreen`), um componente novo em `ui/` e o botão de `expedition/ExpeditionsPanel.tsx`.
  Só `transform`.
- **Armadilha:** a pausa escuta a saída da janela (`gameLoop.ts:58`). Quem trocar de janela durante a folha partiria
  sem pausa. É preciso conferir o foco na hora de partir e pausar.
- **Dois cliques:** o segundo não pode partir de novo nem pagar outro preparo. O botão trava enquanto a folha fecha.
- **Teclado:** as teclas da partida só ligam com a tela dela montada. Quem já segura a seta continua andando, pela
  repetição do teclado. A folha não recebe foco nem clique.
- **Janela da volta:** ela pega o foco ao abrir (`modals/Modal.tsx`). A folha não pode atrasar isso.
- **Movimento reduzido e testes:** troca seca. O navegador dos testes não tem `matchMedia`, então nenhum teste muda
  (*medido*). Faltam testes novos: tempo, foco, clique duplo e janela trocada.
- Esforço pequeno a médio, risco médio.

## 5. As outras telas

**Testes** é quantas linhas de teste citam o texto ou o botão (*medido* por busca). É o teto do que quebra, e não a
previsão.

| Tela | Arquivos | Esforço | Risco | Testes | Dado novo | Cabe em 1366 x 768? |
|---|---|---|---|---|---|---|
| Capa | `arena/EnemyCover.tsx`, `FloatingTextLayer.tsx`, `index.css`, `art/figures.tsx` | médio, mais as figuras | baixo | 5 | degraus de vida, seletor | sim: capa de 592 x 462 |
| Capa do chefe | `EnemyCover.tsx` | pequeno | baixo | as mesmas | não | sim |
| "O chefe escapou" | `EnemyCover.tsx` | pequeno | baixo | 0 | guardar que acabou de escapar: do evento, na tela | sim |
| Barras de ataque | `arena/AttackBars.tsx`, retratos | pequeno | baixo | 0 | não | sim |
| O que aconteceu | `arena/EventLog.tsx`, `src/store/eventViews.ts` | médio | baixo | 0 | juntar em 3 linhas, na visão | sim |
| **Expedições** | `expedition/ExpeditionsPanel.tsx`, `ExpeditionLogPanel.tsx` | médio | **médio** | 19, mais 17 com "Promessa 0" | não | **só com um mapa por vez** |
| Comitiva | `party/PartyPanel.tsx` | pequeno | baixo | poucas | não | rola: hoje, 757 em 553 |
| Almanaque e laços | `party/AlmanacPanel.tsx`, `BondsSection.tsx` | médio | baixo | 4 | não | rola: hoje, 1.007 |
| Juazeiro | `rebrota/JuazeiroPanel.tsx`, `JuazeiroTree.tsx` | médio | baixo | até 47 | não: o ganho de agora já é visão | rola: hoje, 1.911 |
| Estágios | `progress/StagesPanel.tsx` | pequeno | baixo | 5 | não | sim, 587 |
| Amuletos | `progress/AmuletsPanel.tsx`, `theme.ts` | pequeno | baixo | 1 | não | rola: hoje, 2.176 |
| Guardar o jogo | `header/SaveMenu.tsx`, `modals/SaveModals.tsx` | pequeno | baixo | 15 | não | sim |
| Volta da ausência | `modals/OfflineModal.tsx` | pequeno | baixo | 1 | não | sim |
| Melhorias | `progress/UpgradesPanel.tsx` | pequeno | baixo | 4 | não | sim |
| Bênção | `expedition/BlessingChoice.tsx`, 14 figuras | médio | baixo | 4 | não. Textos novos esperam o CEO | sim, com 224 x **252** |
| Topo | `header/ResourceBar.tsx`, `StageBadge.tsx`, ícones | pequeno | baixo | 1 | não | sim |
| Aviso de aba raro | `ui/Tabs.tsx`, `GameScreen.tsx` | pequeno | baixo | 1 | não: o pacto pronto já vem à parte (`selectors.ts:250`) | sim |
| Topo da expedição | `expedition/ExpeditionScreen.tsx` | pequeno | médio | 12 de som | não | ganha 42 px |
| Painel "O que vem" | `expedition/ExpeditionSidePanel.tsx`, visão nova | pequeno | baixo | 5 | escolher o que chega primeiro, na visão | sim |
| Respiro com ação | `expedition/forestDrawing.ts` | pequeno | baixo | poucas | não | sim |
| Pausa | `expedition/ExpeditionCanvas.tsx` | pequeno | baixo | 2 | não | sim |
| Corpo-Seco: aviso, chegada, vencido | `mapRenderer.ts`, `mapEffects.ts`, `edgeArrows.ts` | médio | médio | 3 | não: evento e tempo já existem | sim |
| Volta da expedição | `modals/ExpeditionReportModal.tsx`, porteira | médio | baixo | 12 | **sim, no motor:** qual amuleto veio | sim: perto de 600 (*conta*) |

**O dado do amuleto.** O evento da clareira já traz qual amuleto caiu e a raridade (`src/domain/types.ts:363`). O
resumo da volta só conta quantos (`src/domain/rewards.ts:289`). É trabalho do `motor-expedicao`: um campo no resumo,
um teste e a visão. Sem ele, entra o saco com o número, e a tela fica pronta para receber a figura.

**Ícones.** Os 25 de biblioteca estão em oito arquivos. Trocar um por um é seguro, porque todos já têm palavra ou nome
escondido ao lado.

### As contas de pixels, conferidas no jogo

| Conta dele | Medido | Situação |
|---|---|---|
| Aba com 279 x 580 | **276 x 553** de miolo. Com barra de rolar no Windows, 261 (*conta*) | corrigida |
| Aba Expedições: 568, sem rolar | **767 a 803** com dois mapas. **499 a 517** com um por vez | trocada para um por vez (02-12) |
| Aba na amostra pronta | conteúdo de 524. Com o topo de 96, sobram 543 na aba | cabe, com 19 de folga. O topo não pode crescer mais |
| Cartão do mapa: 174 | 223 a 241. Na versão de um por vez, 212 a 230 | corrigida |
| Nome e nível numa linha | não cabe: 154 + 120 em 252 | nível desceu |
| Carta da bênção: 224 x 176 | 176 nas da comitiva, 208 a 252 nas de encantado | 252 nas três |
| "Partir" hoje | a 1.613 px do alto, depois de 386 palavras. No jogo novo, 1.465 e 352 | pior do que `01b` dizia (140) |
| Volta: 560 | 514 na amostra, com 520 de largura. Perto de 600 na janela de hoje, com 448 de largura: "A comitiva te trouxe de volta" tem 505 px e quebra em duas na janela de 400 | cabe em 768 |

**Aviso:** 768 é a altura da tela, e não da página. Num notebook de 768, sobram perto de 650 (*conta*). Aí a aba tem
uns 430 de miolo, e a aba Expedições volta a rolar. "Partir" continua à vista, porque está antes da metade.

## 6. Cor por sentido, no jogo inteiro

**Para o `testador-gameplay`:** a coluna "Proposta" é o que vale conferir. Hoje quer dizer o código do commit
`0893e3f`.

### Vermelho

| Tela | Onde | Hoje | Sentido | Proposta | Situação |
|---|---|---|---|---|---|
| Mapa | faixa da Mula e do Estouro, `expedition/dangerLanes.ts:58` | `rgba(214, 18, 26)` | perigo | urucum em risco de 45 graus | certo |
| Mapa | marca da Neblina, `mapRenderer.ts:144` | `rgb(222, 30, 36)` | perigo | urucum, disco serrado | certo |
| Mapa | linha de investida, `mapRenderer.ts:153` | `#ff5a3c` | perigo | urucum com calço | certo |
| Mapa | "!", dano levado, "Caiu!", `mapRenderer.ts:150`, `mapEffects.ts:67` | `#ff5a3c` | perigo | urucum | certo |
| Mapa | vida da comitiva, `mapRenderer.ts:690` e `:726` | urucum | vida de quem é seu | urucum | certo |
| Mapa | vida das visagens, `mapRenderer.ts:420` | urucum | vida de quem é contra você | talho, e barra de tinta só na ferida da frente. Chefe, barra de tinta | medido: a ferida à vista continua em 25%, só que mais forte. É a **T8, saída B** |
| Mapa | aviso e seta do Corpo-Seco, `mapRenderer.ts:155` | urucum | relógio | tinta em jornal | certo |
| Mapa | personagem com vida baixa | não existe | alerta | recorte amarelo rasgado e coração partido pequeno | medido: aparece, de 0 para 1.039 pixels. Corte em 30% |
| Mapa | gorro e golpe do Saci, `creatureShapes.ts:112`, `thingShapes.ts:150` | `#d8321f`, `#ff5a44` | quem é seu | carmim `#a3284e` | passa |
| Mapa | corpo do Boitatá, `creatureShapes.ts:231` | `#e2481a` | quem é seu | tinta | certo |
| Mapa | coração do toco, `thingShapes.ts:91` | `#ff4f70` | prêmio | verde, com cruz | certo |
| Mapa | fogo da Mula, `creatureShapes.ts:386` | `#ff7a1a` | perigo | urucum | certo |
| Clareira | vida do inimigo, `arena/EnemyCover.tsx:137` | urucum | vida de quem é contra você | tinta | espera a **T11** |
| Clareira | "Chefe do estágio", `EnemyCover.tsx:106` | urucum | título | carimbo de tinta | certo |
| Clareira | crítico, `src/index.css:113` | urucum | acerto seu | tinta, no estouro de papel | espera a **T11** |
| Todas | foco do teclado, `src/index.css:67` | urucum | onde estou | anil com beira de jornal | aceito (02-12) |
| Abas | aviso com número, `ui/Tabs.tsx:96` | urucum | novidade boa | contorno de tinta | certo |
| Amuletos | carimbo épico, `theme.ts:87` | urucum | raridade | tinta e três filetes | aceito (02-12) |
| Rebrota | carimbo da edição, `rebrota/RebrotaCeremony.tsx:24` | urucum | festa | tinta | aceito (02-12) |
| Janelas | apagar tudo, `ui/Button.tsx:31` | urucum cheio | não tem volta | contorno | fica: é o único que machuca fora do mapa |
| Janelas | erro ao importar, `modals/SaveModals.tsx:129` | urucum | erro | tinta em negrito, com filete de tinta de 4 px à esquerda. O texto não muda | **decidido.** Dono: `interface-jogo`, na entrega 5 |

### Amarelo e ouro

| Tela | Onde | Hoje | Sentido | Proposta | Situação |
|---|---|---|---|---|---|
| Mapa | aro no pé, `mapRenderer.ts:463` | ouro `#e8b93a` | quem está em campo | recorte `#f0cf6a` | certo |
| Mapa | moldura na faixa de baixo, `:721` | ouro | quem está em campo | o mesmo recorte | aceito (02-16) |
| Mapa | barra de ataque e de troca, `:494` e `:735` | ouro | recarga | anil no golpe, tinta na troca | certo |
| Mapa | crítico, `mapEffects.ts:66` | ouro | acerto seu | tinta, no estouro de papel | certo |
| Mapa | beira de perigo, `dangerLanes.ts:60` | `#ffd84d` | perigo | dentes de tinta | certo |
| Mapa | Botija e rastro, `botijaDrawing.ts:31` | `#ffd84d` | prêmio | tampa em barro, brilho em jornal | aceito (02-12) |
| Mapa | prêmio de bênção, `thingShapes.ts:105` | `#ffd23f` | prêmio | estrela de papel com fitas em anil, sem amarelo | certo |
| Mapa | olhos do Vulto, `creatureShapes.ts:300` | `#ffd23f` | decoração | tinta | certo |
| Mapa | olho e chama do Boitatá | `#ffb52e` | quem é seu | `#f3c53c` | a 6 do ouro, que não aparece no mapa. Espera a **T12** |
| Clareira | olho e chama do Boitatá | corte de papel | quem é seu | `#f3c53c` | fica ao lado do ouro na aba Amuletos. Espera a **T12** |
| Amuletos | carimbo lendário, `theme.ts:88` | ouro em tinta | raridade | igual, com quatro filetes | certo, e agora é o único ouro |
| Capa | papel do Cerrado, `theme.ts:36` | `#f0cf6a` | lugar | igual | ali o recorte da pessoa vira lilás `#cdbbe3`. **Decidido.** Dono: `interface-jogo`, na entrega 13 |

### Azul e verde

| Tela | Onde | Hoje | Sentido | Proposta | Situação |
|---|---|---|---|---|---|
| Mapa | recarga do especial, `mapRenderer.ts:149` | `#8fd3ff` | recarga | anil | certo |
| Mapa | visagem lenta, `figurePainter.ts:68` | véu azul | estado | uma onda clara no pé | medido: três juntas não viram remendo. O desenho parece cinto (04-11): `diretor-arte`, na Etapa 4 |
| Mapa | água, `mapGround.ts:54` | `#3d6f9e` | parede | azul médio | a 39 do anil. Passa |
| Mapa | respiro, `forestDrawing.ts:48` | anil escuro | vem virada | a mesma | certo |
| Amuletos | carimbo raro, `theme.ts:86` | anil | raridade | anil, com dois filetes | divide com o foco. As formas não se parecem |
| Todas | foco | urucum | onde estou | anil | certo |
| Clareira | noite, `theme.ts:44` | mistura de anil | hora | igual | certo |
| Mapa | toco: chegue perto, `stumpDrawing.ts:45` | `#8dffb0` | prêmio | aro verde-folha | certo |
| Mapa | cura, `mapEffects.ts:70` | `#7be08a` | vida que volta | verde com beira de papel e tinta por fora, à noite | a 8 do mato. Quem separa é a beira |
| Mapa | mata e chão | verdes | parede e lugar | verdes | o verde vale três coisas. Só a forma separa |
| Mapa | cabelo e golpe da Caipora | `#8fce3e` | quem é seu | `#4c8a2c` | a 15 da folha da cura |

**Textos que citam cor** no "Como jogar" e mudam junto, com aprovação do CEO: vermelho, verde, pegada laranja, pegada
rosa e bloco roxo (`expedition/ExpeditionSidePanel.tsx:188-201`). As pegadas passam a se separar pelo desenho, então a
frase precisa dizer o desenho.

### As distâncias que importam

Lab, CIE76, a mesma régua de `metodo-leitura/leitura.js`. Abaixo de 10, a pessoa não separa. Refaça com `python3
partes/medir-cores.py`.

| Par | Normal | Deuteranopia | Protanopia | Cinza |
|---|---|---|---|---|
| Urucum e gorro do Saci | 36 | 34 | 37 | 3 |
| Urucum e laranja do Curupira | 30 | 25 | 33 | 20 |
| Urucum e pote da Botija | 38 | 13 | 16 | 12 |
| Urucum e mata | 81 | 24 | 18 | 9 |
| Urucum e pele da Caipora | 31 | 8 | 12 | 7 |
| Recorte amarelo e ouro do lendário | 16 | 14 | 17 | 7 |
| Recorte amarelo e olho do Boitatá | 17 | 16 | 19 | 3 |
| Ouro do lendário e olho do Boitatá | 6 | 5 | 6 | 4 |
| Recorte amarelo e osso do Corpo-Seco | 29 | 28 | 31 | 3 |
| Recorte amarelo e barro do Assombro | 19 | 14 | 18 | 10 |
| Recorte do Cerrado (lilás) e papel do Cerrado | 73 | 71 | 75 | 6 |
| Recorte do Cerrado (lilás) e branco da Neblina | 26 | 20 | 22 | 14 |
| Recorte do Cerrado (lilás) e roxo do Vulto | 45 | 42 | 41 | 33 |
| Recorte do Cerrado (lilás) e osso do Corpo-Seco | 46 | 43 | 45 | 9 |
| Verde da cura e mata | 8 | 5 | 6 | 4 |
| Verde da cura e verde da Caipora | 15 | 14 | 17 | 6 |
| Anil e água | 39 | 36 | 37 | 35 |
| Anil e tinta | 38 | 38 | 37 | 19 |

**Por que lilás no Cerrado.** O amarelo da pessoa é a própria cor do papel de lá. A amostra trocava por rosa, que fica
a 10 do osso do Corpo-Seco com deuteranopia. O lilás, papel do Pampa, nunca fica abaixo de 20 de nenhuma visagem nem
do papel, fora o cinza, em que só a tinta larga separa. O `diretor-arte` pinta, e o `testador-gameplay` mede quando
houver mapa de Cerrado. Hoje o jogo só tem Mata Atlântica (`src/data/zones.ts:18`), então nada espera por isso.

**Leitura:** épico, foco, aba e perigo eram a **mesma** cor, distância zero. Com os ajustes, só sobra urucum no que
machuca, na vida da comitiva e no botão de apagar. **Em cinza, a cor não separa quase nada.** Por isso cada sentido
precisa também de forma: risco para o perigo, recorte para a pessoa, filete para a raridade, cruz para a cura.

## 7. Ordem de entrega sugerida

Cada linha pode ir ao ar sozinha. O critério é: o que ajuda mais, custa menos e não depende de decisão.

| Nº | Entrega | Esforço | Espera o CEO? |
|---|---|---|---|
| 1 | A 1b, já pronta em cópia, com os testes | pequeno | já aceita, na decisão 9 |
| 2 | Cor por sentido fora do mapa: foco, abas, épico, título do chefe, carimbo da Rebrota | pequeno | não |
| 3 | Crítico e vida do inimigo em tinta, na clareira | pequeno | **T11**. Se for sim, vai junto com a 2 |
| 4 | Aba Expedições com um mapa por vez, e "Partir" à vista | médio | T3, T5 e T9. Dá para ir antes, com os textos de hoje |
| 5 | Topo da expedição, painel "O que vem", "Guardar o jogo", com o erro ao importar | pequeno | T9, pelos textos |
| 6 | Volta da expedição com Patacas primeiro, e o saco com o número | médio | T9. A figura do amuleto, T6 |
| 7 | Folheto de ida e volta | pequeno a médio | não |
| 8 | Paleta única no mapa, chão, mato e água | médio | não: o caminho já foi aceito |
| 9 | Perigos em risco de 45 graus, com a marca e a linha novas, e o anúncio do Corpo-Seco | médio | anúncio, **T7** |
| 10 | Visagens e chefe na assinatura, com 4 poses por passada | grande | o jeito da vida, **T8** |
| 11 | Encantados, com o recorte, e as cartas de bênção | grande | T4, T9 e **T12**. O olhar do CEO nos rostos |
| 12 | Bando em Fusão | médio | não. Já medido: acalma a tela, e não ajuda a contar |
| 13 | Capa com talhos, retratos, Almanaque, Juazeiro, ícones, noite e outros biomas | grande | **T1** |

- **T2** não trava nenhuma entrega. Trava a versão para terceiros.
- **T10** não gera trabalho de tela na saída A. A saída B é uma peça pequena, na entrega 9. A C é do `motor-expedicao`
  e do `calibragem-robo`.

- **2 a 7 não precisam de figura nova.** São as que mais mudam a sessão de quem joga, e nenhuma mexe em regra.
- **Enxame por último entre os do mapa.** A mancha usa as figuras da entrega 10. Antes delas, seria trabalho jogado
  fora.
- **O dado do amuleto** pode andar ao lado, com o `motor-expedicao`, a qualquer hora depois da 6.

## 8. Limites desta parte

- As amostras são desenho em cópia, e não o jogo. O jogo ainda desenha chuva de efeitos, névoa e a clareira por trás,
  que elas não têm.
- O robô não é gente. Os números do bando valem para o perfil agressivo, trio, 20 minutos de clareira, Promessa 0.
- Testes que quebram: contei linhas que citam o texto. Não montei as telas novas no jogo.
- A folha foi medida com um papel liso, e não com o desenho do folheto. O desenho foi medido à parte, na página de
  propostas.
