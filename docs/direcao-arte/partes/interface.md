# Interface: como o visual é desenhado hoje, limites e custo

Parte da Etapa 2 da direção de arte. Escrita pela `interface-jogo` em 26/12/2026, sobre o commit `0893e3f`. Nada do
jogo mudou.

**Como ler.** Arquivo sem pasta fica em `src/components/expedition/`. `C/` é `src/components/`. O número depois dos dois
pontos é a linha. **Medido** quer dizer que rodei numa cópia temporária do jogo, fora do repositório. O modo de medir
está na seção 6.

## Resumo

- O jogo tem dois jeitos de desenhar que não se falam. A clareira é SVG e CSS, com o tema de `src/index.css`. O mapa é
  um canvas com 136 cores próprias escritas no código.
- O mapa já guarda pronto o que é caro (chão e figuras). Trocar o **estilo** do que é pintado uma vez não custa
  desempenho. O que custa é efeito na tela inteira a cada quadro.
- O limite que mais pesa não é o computador, é o espaço: a figura tem 53 pixels, e de 70% a 80% das visagens ficam
  sobrepostas quando há 20 ou mais na tela.
- A mudança barata de maior efeito é um contorno claro por fora do contorno escuro. Custo por quadro: zero, medido.

---

## 1. Mapa do desenho

### Quem desenha o quê

| Parte | Como | Onde |
|---|---|---|
| Página, painéis, botões, janelas | HTML com Tailwind e tema em CSS | `src/index.css:26-42` |
| Encantados, visagens e amuletos da clareira | SVG de uma cor, com cortes na cor do papel | `C/art/figures.tsx` |
| Borda irregular da clareira | Filtro SVG `xilo` | `C/ui/Figure.tsx:45-54` |
| Juazeiro | SVG próprio, com o mesmo filtro | `C/rebrota/JuazeiroTree.tsx:69-82` |
| Números que sobem na clareira | Elementos HTML com animação CSS | `C/arena/FloatingTextLayer.tsx:87-103` |
| Mapa, figuras, perigos, vida e tempo da expedição | Canvas 2D | `mapRenderer.ts:206-279` |
| Escolha de bênção e aviso de pausa | HTML por cima do canvas | `BlessingChoice.tsx:37`, `ExpeditionCanvas.tsx:120` |
| Painel ao lado do mapa | HTML | `ExpeditionSidePanel.tsx:37` |

`src/App.tsx:52` mostra a clareira **ou** a expedição. As duas põem o filtro `xilo` na página
(`C/GameScreen.tsx:102`, `ExpeditionScreen.tsx:55`), mas nada da expedição usa o filtro hoje.

### Ordem das camadas do mapa, de baixo para cima

Tudo em `drawExpedition` (`mapRenderer.ts:217-278`).

| Nº | Camada | Linha | Pintada |
|---|---|---|---|
| 1 | Fundo de tinta | 217 | a cada quadro, um retângulo |
| 2 | Chão, trilha, água e árvore | 219 | **uma vez por mapa**, depois copiada |
| 3 | Passagem de volta e "← Clareira" | 220 | a cada quadro |
| 4 | Poças de lama | 228 | **uma vez** por desenho de poça |
| 5 | Árvore e água por cima da lama | 229 | copiada do chão pronto |
| 6 | Toco e roda verde | 231 | **uma vez** cada, com transparência que pulsa |
| 7 | Luz da Botija | 232 | **uma vez**, girada a cada quadro |
| 8 | Faixas de perigo (Mula e Estouro) | 233 | a cada quadro |
| 9 | Brasa do Boitatá no chão | 234 | **uma vez**, copiada |
| 10 | Círculo do alcance do golpe | 235 | a cada quadro |
| 11 | Pegadas, com nome | 236 | figura **uma vez**, texto a cada quadro |
| 12 | Linha da Neblina até a marca | 238 | a cada quadro |
| 13 | Linhas de investida | 240 | a cada quadro |
| 14 | Visagens, labareda e barra de vida | 241 | figura **uma vez** por pose, barra a cada quadro |
| 15 | Luz baixa do respiro | 242 | a cada quadro, tela inteira |
| 16 | Névoa, e de novo as investidas e o chefe | 243-249 | véu **uma vez**, copiado |
| 17 | Aro do toco e prêmio | 251 | aro a cada quadro, prêmio **uma vez** |
| 18 | Botija e rastro | 252 | **uma vez**, copiada |
| 19 | Marca vermelha da Neblina | 253 | a cada quadro |
| 20 | "!", "?" e nome do Corpo-Seco | 254 | a cada quadro |
| 21 | Golpes voando | 258 | **uma vez** por giro |
| 22 | Personagem, aro no pé, barra de ataque e nome | 259 | figura **uma vez** por pose |
| 23 | Mula | 261 | **uma vez** por pose |
| 24 | Efeitos curtos e números de dano | 268 | a cada quadro |
| 25 | Faixa de cima e faixa da comitiva | 271 | a cada quadro |
| 26 | Nome da virada, setas da borda, aviso do chefe | 273-277 | a cada quadro |

Três regras que a arte nova precisa respeitar:

1. **Perigo ganha de prêmio** (`mapRenderer.ts:230`). Há teste para isso (`tests/prizeScreen.test.ts:351-383`).
2. **A névoa nunca esconde perigo** (`mapRenderer.ts:245`).
3. **As visagens são desenhadas na ordem em que nasceram** (`mapRenderer.ts:394`), e não por altura na tela. Num bando,
   quem está atrás pode aparecer na frente.

### Como uma figura chega à tela

1. A forma é uma lista de caminhos no formato SVG, na prancha de 120 por 120 (`creatureShapes.ts:41-49`).
2. O pintor faz o contorno escuro do corpo inteiro e pinta cada parte por cima (`figurePainter.ts:342-361`).
3. O resultado vira um **carimbo**: um desenho pronto, guardado por figura, lado, pose, cor de estado e tamanho
   (`figurePainter.ts:107`, `:264-316`).
4. No quadro, o carimbo é só copiado, em pixel inteiro. Sombra, barra e texto ficam de fora dele.

Estados que mudam o carimbo: lenta (azul), golpe levado (claro), personagem ferida (vermelho) e sumindo (só contorno)
(`figurePainter.ts:42`, `:67-71`, `:401-409`).

---

## 2. Inventário

### (a) Telas, abas e janelas

**Telas inteiras**

| Tela | Arquivo | Quando aparece |
|---|---|---|
| Clareira | `C/GameScreen.tsx:95` | sem expedição em andamento |
| Expedição | `ExpeditionScreen.tsx:49` | com expedição em andamento |
| Painel de debug | `C/DebugView.tsx:146` | só com `?debug`. Tem estilo próprio, fora do cordel (`:84-104`) |

**Regiões da clareira**

| Região | Arquivo |
|---|---|
| Cabeçalho | `C/header/AppHeader.tsx:30` |
| Zona, estágio, dia ou noite | `C/header/StageBadge.tsx:21` |
| Patacas, Raízes, Cavacos e Oferendas | `C/header/ResourceBar.tsx:21` |
| Som e volume | `C/header/SoundControl.tsx:23` |
| Exportar, Importar, Apagar tudo | `C/header/SaveMenu.tsx:26` |
| Capa do folheto, com o inimigo | `C/arena/EnemyCover.tsx:49` |
| Barras de ataque da comitiva | `C/arena/AttackBars.tsx:28` |
| Registro "O que aconteceu" | `C/arena/EventLog.tsx:45` |

**Abas**

| Aba | Painel | Quando |
|---|---|---|
| Expedições | `ExpeditionsPanel.tsx:43` | sempre. Traz preparo, Promessa e o Diário (`ExpeditionLogPanel.tsx:33`) |
| Comitiva | `C/party/PartyPanel.tsx:29` | sempre |
| Almanaque | `C/party/AlmanacPanel.tsx:38` | sempre. Laços em `C/party/BondsSection.tsx:26` |
| Juazeiro | `C/rebrota/JuazeiroPanel.tsx:47` | depois do primeiro muro (`C/GameScreen.tsx:129`) |
| Melhorias | `C/progress/UpgradesPanel.tsx:20` | sempre |
| Estágios | `C/progress/StagesPanel.tsx:24` | sempre |
| Amuletos | `C/progress/AmuletsPanel.tsx:52` | sempre |

**Janelas**

| Janela | Arquivo | Quando |
|---|---|---|
| Quem começa com você? | `C/modals/StarterModal.tsx:24` | jogo novo |
| Que bom que você voltou | `C/modals/OfflineModal.tsx:39` | volta depois de 2 minutos fora ou mais |
| Volta da expedição (4 títulos) | `C/modals/ExpeditionReportModal.tsx:34` | fim de partida |
| Rebrotar a clareira? | `C/rebrota/RebrotaConfirmModal.tsx:37` | botão "Rebrotar" |
| A clareira rebrotou | `C/rebrota/RebrotaCeremony.tsx:28` | logo depois da Rebrota |
| Exportar, Importar, Apagar (2 passos) | `C/modals/SaveModals.tsx:49`, `:100`, `:148` | botões do cabeçalho |
| Jogo aberto em outra aba | `C/modals/OtherTabNotice.tsx:17` | nas duas telas |
| Ajustes de teste | `C/debug/TuningPanel.tsx:72` | só com `?ajustes` |

**Por cima ou ao lado do mapa**

| Parte | Arquivo | Quando |
|---|---|---|
| Faixa de cima: vida, especial, tempo, bolsa | `mapRenderer.ts:682` | sempre |
| Faixa de baixo: comitiva e troca | `mapRenderer.ts:707` | com dois ou mais encantados |
| Escolha de bênção | `BlessingChoice.tsx:37` | barra cheia, toco de bênção ou Botija |
| Pausado | `ExpeditionCanvas.tsx:120` | tecla P, outra aba ou outra janela |
| "Corpo-Seco chega em N s" | `mapRenderer.ts:639` | últimos 10 segundos antes dele |
| Nome da virada | `forestDrawing.ts:141` | 2,2 segundos no respiro |
| Painel lateral: Expedição, Bênçãos, Como jogar | `ExpeditionSidePanel.tsx:49`, `:141`, `:175` | sempre |
| Imagens que faltam | `ExpeditionSidePanel.tsx:209` | só com `?ajustes` |

**Telas citadas no pedido que não existem no jogo.** Equivalentes para o protótipo:

| Pedido | O que usar |
|---|---|
| Um menu | não há menu nem tela de configurações. Use as abas da clareira ou a linha de botões do cabeçalho |
| Escolha de melhoria | existe: a de bênção no mapa. "Melhorias" também é o nome de uma aba da clareira |
| Fim de partida | é a janela de volta, já na clareira. Não há tela de queda nem de vitória no mapa |

### (b) Componentes de interface e estados

| Componente | Arquivo | Tem hoje | Falta |
|---|---|---|---|
| Botão, 3 pesos e 2 tamanhos | `C/ui/Button.tsx:40` | normal, foco, mouse, pressionado, desativado | escolhido |
| Aba | `C/ui/Tabs.tsx:59` | aberta, fechada, foco, mouse, aviso com número | pressionada |
| Cartão de bênção | `BlessingChoice.tsx:65` | normal, foco próprio, mouse | pressionado, figura |
| "Continuar" da pausa | `ExpeditionCanvas.tsx:139` | normal, foco, mouse. Feito à parte | usar o botão comum |
| Janela, 2 larguras | `C/modals/Modal.tsx:33` | abre, fecha com Esc | botão de fechar, entrada animada |
| Barra | `C/ui/Meter.tsx:35`, `:65` | tinta e urucum | marca de vida baixa |
| Barra do mapa | `mapRenderer.ts:772` | cheia e vazia, sem borda | borda, vida baixa |
| Volume | `C/header/SoundControl.tsx:37` | normal, desativado, cor do tema | trilho do cordel |
| Caixa de marcar | `C/progress/StagesPanel.tsx:54`, `C/rebrota/JuazeiroPanel.tsx:186` | padrão do navegador | desenho |
| Lista de escolha | `C/progress/AmuletsPanel.tsx:87` | fundo branco puro, fora do tema | papel, seta |
| Caixa de texto | `C/modals/SaveModals.tsx:26` | fundo branco puro, fora do tema | papel |
| Carimbo de raridade | `C/theme.ts:84`, `C/progress/AmuletsPanel.tsx:243` | 4 raridades | moldura por raridade |
| Marcas até o chefe | `C/arena/EnemyCover.tsx:166` | feita, pendente | nada |
| Medalha da borda do mapa | `edgeArrows.ts:117` | toco e Botija | nada |

**Os estados do botão, um a um** (`C/ui/Button.tsx:18-32`)

| Estado | Como é hoje |
|---|---|
| Normal | `solid` tinta cheia, `outline` só borda, `danger` urucum cheio |
| Foco do teclado | contorno urucum de 3 pixels, a 2 de distância, igual para tudo (`src/index.css:66-69`) |
| Mouse em cima | tinta a 85%, véu de tinta a 10% ou urucum a 85%. É sutil |
| Pressionado | desce 1 pixel |
| Desativado | tudo a 40% de opacidade |
| Escolhido | **não existe**. Quem precisa troca o peso para `solid` (`ExpeditionsPanel.tsx:169`, `:207`, `:262`) |

- **Fato medido:** o botão desativado fica com contraste de 2,5 entre texto e fundo. É nele que está o preço da
  melhoria que a pessoa ainda não pode pagar (`C/progress/UpgradesPanel.tsx:46-53`).
- **Fato:** não há componente de cartão. A mesma borda de 2 pixels está copiada em pelo menos seis arquivos
  (`ExpeditionsPanel.tsx:40`, `ExpeditionLogPanel.tsx:30`, `ExpeditionSidePanel.tsx:32`, `C/party/PartyPanel.tsx:57`,
  `C/rebrota/JuazeiroPanel.tsx:38`, `C/progress/UpgradesPanel.tsx:40`).

### (c) Desenhos

**Figuras SVG da clareira** (`C/art/figures.tsx`, prancha de 120 por 120)

| Encantados | Visagens e chefe | Amuletos |
|---|---|---|
| Saci `:53` | Visagem da Neblina `:164` | Figa `:245` |
| Curupira `:73` | Vulto da Capoeira `:176` | Guizo `:257` |
| Iara `:91` | Assombro do Brejo `:190` | Moeda furada `:269` |
| Caipora `:110` | Corpo-Seco `:210` | Olho-de-boi `:279` |
| Boitatá `:135` | Figura genérica, com "?" `:231` | Ferradura `:289` |
| | | Espinho de mandacaru `:309` |

Tamanho na tela, em pixels:

- capa: até 192 (`C/arena/EnemyCover.tsx:43`);
- escolha inicial: 112 (`C/modals/StarterModal.tsx:59`);
- Comitiva e Almanaque: 56 (`C/party/PartyPanel.tsx:72`, `C/party/AlmanacPanel.tsx:69`);
- barras de ataque e amuletos: 40 (`C/arena/AttackBars.tsx:54`, `C/progress/AmuletsPanel.tsx:236`).

Outros SVG: o juazeiro (`C/rebrota/JuazeiroTree.tsx:69`) e o ícone da página (`public/favicon.svg`, um raio roxo que não
tem nada do jogo).

**Formas do canvas**

| Desenho | Onde |
|---|---|
| Saci, Curupira, Iara, Caipora (2 poses), Boitatá (2 poses) | `creatureShapes.ts:113`, `:134`, `:160`, `:213`, `:245` |
| Neblina, Vulto, Assombro, Corpo-Seco, sombra com "?" | `creatureShapes.ts:265`, `:288`, `:308`, `:329`, `:350` |
| Mula sem cabeça (2 poses) | `creatureShapes.ts:393` |
| Pegada, labareda (2 poses) | `creatureShapes.ts:432`, `:437` |
| Toco, coração, estrela, pote, faísca | `thingShapes.ts:68`, `:87`, `:103`, `:115`, `:129` |
| Golpes: Saci, Curupira, Iara, Caipora, Boitatá | `thingShapes.ts:144`, `:156`, `:166`, `:177`, `:194` |
| Golpe especial: bola azul com miolo claro | `attackDrawing.ts:127` |
| Grama, trilha, água | `mapGround.ts:248`, `:268`, `:279` |
| Árvore: chão escuro e copa | `mapGround.ts:305`, `:310` |
| Passagem de volta: bloco roxo liso | `sprites.ts:55`, `mapRenderer.ts:314` |
| Poça de lama, 4 desenhos | `mudDrawing.ts:102` |
| Faixa de perigo, com setas | `dangerLanes.ts:206` |
| Linha de investida, com ponta | `mapRenderer.ts:613` |
| Marca da Neblina: linha, aro e disco | `mapRenderer.ts:536`, `:553`, `:568` |
| Alcance do golpe, aro no pé | `mapRenderer.ts:327`, `:460` |
| Roda e aro do toco | `stumpDrawing.ts:153`, `:224` |
| Luz e raios da Botija | `botijaDrawing.ts:162`, `:191` |
| Névoa: véu e fiapos | `forestDrawing.ts:259`, `:272` |
| Fogo atrás da Mula e brasas | `muleDrawing.ts:64`, `:169` |
| Seta do Corpo-Seco e medalha do prêmio | `mapRenderer.ts:654`, `edgeArrows.ts:117` |

Vagas de imagem: o toco, os prêmios, a Botija e a labareda não têm. Os golpes dividem uma só, `projectile.png`.

**Ícones lucide.** São 25 diferentes, de 14 a 18 pixels, com o traço padrão da biblioteca: perto de 1,3 pixel e ponta
redonda. É o oposto da madeira entalhada.

| Onde | Ícones |
|---|---|
| Registro, `C/arena/EventLog.tsx:89-101` | Swords, Crown, Skull, Hourglass, TrendingUp, Sparkles |
| Registro (continua) | Footprints, Gem, Hammer, TreeDeciduous |
| Recursos, `C/header/ResourceBar.tsx:28`, `:37`, `:47` | Coins, Sprout, Hammer |
| Relógio, `C/header/StageBadge.tsx:24` | Sun, Moon |
| Salvamento, `C/header/SaveMenu.tsx:34`, `:38`, `:42` | Download, Upload, Trash2 |
| Som, `C/header/SoundControl.tsx:25` | Volume2, VolumeX |
| Estágios, `C/progress/StagesPanel.tsx:39`, `:44`, `:48` | ChevronLeft, ChevronRight, ChevronsRight |
| Pacto, `C/party/AlmanacPanel.tsx:135` | Check, CircleDashed |
| Ajustes, `C/debug/TuningPanel.tsx:54` | SlidersHorizontal (só com `?ajustes`) |

O mesmo martelo quer dizer Cavacos e amuleto desmanchado. Oferendas, melhorias, bênçãos, preparos, Promessas, golpes
especiais e abas **não têm ícone nenhum**, só texto.

**Animações da clareira** (`src/index.css`)

| Animação | Linha | Duração |
|---|---|---|
| Número de dano sobe | 97-135 | 0,9 s |
| Tranco do inimigo | 138-155 | 0,14 s |
| Entrada de carimbo | 158-171 | 0,22 s |
| Página que vira (Rebrota) | 175-189 | 0,65 s |
| Carimbo da edição | 191-193 | 0,26 s, com atraso de 0,55 s |
| Galho do juazeiro | 196-198 | 0,6 s |
| Barras | 79-90 | 0,1 s e 0,16 s |

**Movimentos do mapa**

| Movimento | Onde | Duração ou ritmo |
|---|---|---|
| Balanço ao andar, 12 quadros | `figurePainter.ts:59`, `:225` | pela distância andada |
| Flutuar parada (Neblina, Iara, Boitatá, Assombro) | `figurePainter.ts:215` | 1,6 passo por segundo |
| Tremor de quem avisa | `mapRenderer.ts:392-396` | 14 por segundo |
| Inclinação de quem investe | `mapRenderer.ts:409` | enquanto corre |
| Clarão de golpe levado | `figureMotion.ts:35` | 0,12 s |
| Labareda | `figurePainter.ts:119` | 7 poses por segundo |
| Setas da faixa e enchimento | `dangerLanes.ts:266`, `:295` | aviso de 1,1 s ou 2,5 s |
| Marca da Neblina que fecha | `mapRenderer.ts:553-585` | aviso de 0,6 s ou 1 s |
| Número que sobe, aro que abre | `mapEffects.ts:51-58`, `:274` | 0,8 s |
| Respingo, pulo do caititu, brasa | `attackDrawing.ts:207`, `:245`, `:282` | 0,4 s, 0,32 s e 1,2 s |
| Prêmio pago: clarão e 14 faíscas | `mapEffects.ts:292` | 1,1 s |
| Redemoinho do Saci girando | `attackDrawing.ts:181` | 900 graus por segundo |
| Toco: pulso, prêmio flutuando, faíscas | `stumpDrawing.ts:135`, `:212`, `:254` | contínuo |
| Botija: pulinhos, luz que gira, rastro | `botijaDrawing.ts:122`, `:169`, `:213` | contínuo |
| Mula: tremor, galope, 26 brasas | `muleDrawing.ts:147`, `:121`, `:169` | por passada |
| Luz do respiro e nome da virada | `forestDrawing.ts:114`, `:141` | 0,8 s e 2,2 s |
| Névoa fechando e fiapos | `forestDrawing.ts:201`, `:225` | 2 s e contínuo |

**O que não tem animação:** visagem derrotada (some de uma vez, `mapEffects.ts:148`), Corpo-Seco vencido além do texto e
do aro, encantado que cai, abertura de janela, troca de aba e troca de tela.

---

## 3. Cores no código e cores do tema

### O tema

Sete cores com nome em `src/index.css:28-38` (tinta, pardo, jornal, jornal escuro, urucum, anil, ouro) e seis papéis de
bioma em `C/theme.ts:34-41`. O canvas **não lê nenhuma delas**. Ele repete os códigos à mão: a tinta `#1b1612`
aparece cinco vezes (`creatureShapes.ts:64`, `drawingTools.ts:29`, `figurePainter.ts:61`, `mapGround.ts:59`,
`mapRenderer.ts:146`).

O canvas usa **136 cores diferentes** (contadas por script, sem comentários). Mais da metade está em
`creatureShapes.ts` (51) e `thingShapes.ts` (37).

### Cores com função no mapa

| Função | Cor | Onde |
|---|---|---|
| Contorno de tudo | `#1b1612` | `figurePainter.ts:61`, `drawingTools.ts:29` |
| Texto claro e trilho das barras | `#f1ead8` | `drawingTools.ts:30`, `mapRenderer.ts:782` |
| Vida (personagem, comitiva e visagens) | `#b3301a` urucum | `mapRenderer.ts:147` |
| Faixa e seta do Corpo-Seco | urucum a 88% | `mapRenderer.ts:155` |
| Linha de investida | `rgba(255, 90, 60, 0.95)` | `mapRenderer.ts:153` |
| "!", dano levado, "Caiu!" | `#ff5a3c` | `mapRenderer.ts:150`, `mapEffects.ts:67`, `muleDrawing.ts:45` |
| Disco da marca da Neblina | `rgb(222, 30, 36)` | `mapRenderer.ts:144` |
| Faixa de perigo | `rgba(214, 18, 26, 0.6)` | `dangerLanes.ts:58` |
| Parte já cheia da faixa | `rgba(255, 138, 26, 0.62)` | `dangerLanes.ts:59` |
| Beira de todo perigo no chão | `#ffd84d` | `dangerLanes.ts:60` |
| Aro no pé, ataque, troca, quem está em campo | `#e8b93a` ouro | `mapRenderer.ts:148` |
| Crítico | `#e8b93a` ouro | `mapEffects.ts:66` |
| Golpe especial | `#8fd3ff` | `mapRenderer.ts:149`, `sprites.ts:91` |
| Neblina sumindo e linha até a marca | `#d6e4ff` | `mapRenderer.ts:154`, `figurePainter.ts:62` |
| Prêmio: chegue perto | `#8dffb0` | `stumpDrawing.ts:45` |
| Tesouro (Botija) | `#ffd84d` | `botijaDrawing.ts:31` |
| Cura | `#7be08a` | `mapEffects.ts:70` |
| Pegada de Rastro e de laço | `#e07b2e` e `#d9578f` | `sprites.ts:58`, `:61` |
| Passagem de volta | `#7a4fa8` | `sprites.ts:55` |
| Lenta, golpe levado, ferida | azul, creme e vermelho com véu | `figurePainter.ts:67-71` |
| Fundo das faixas de cima e de baixo | tinta a 75% | `mapRenderer.ts:152` |
| Luz baixa do respiro | `#18204e` a 36% | `forestDrawing.ts:48-49` |
| Grama, trilha, água, árvore | 11 cores | `mapGround.ts:49-59` |

### Onde urucum e ouro saem da regra do GDD

| Cor | Uso fora da regra | Onde |
|---|---|---|
| Urucum | carimbo de raridade épica | `C/theme.ts:87` |
| Urucum | foco do teclado | `src/index.css:67` |
| Urucum | número de aviso nas abas (coisa boa: dá para comprar) | `C/ui/Tabs.tsx:96` |
| Urucum | carimbo da edição nova na Rebrota | `C/rebrota/RebrotaCeremony.tsx:24-25` |
| Ouro | aro no pé, barra de ataque, troca, quem está em campo | `mapRenderer.ts:148` |
| Ouro | crítico no mapa | `mapEffects.ts:66` |
| Ouro | cor de encantado sem cor própria | `sprites.ts:89` |

**Choques de sentido, todos fatos:**

1. **Crítico tem duas cores.** Na clareira é urucum (`src/index.css:113`). No mapa é ouro (`mapEffects.ts:66`).
2. **O mesmo amarelo diz perigo e tesouro.** `#ffd84d` é a beira das faixas (`dangerLanes.ts:60`) e a Botija
   (`botijaDrawing.ts:31`).
3. **Há quatro vermelhos de perigo fora do urucum:** `#ff5a3c`, `rgb(222, 30, 36)`, `rgba(214, 18, 26)` e o véu de quem
   foi ferido. O urucum só está na vida e na faixa do Corpo-Seco.
4. **Vermelho já está em quem a pessoa protege:** gorro e golpe do Saci (`creatureShapes.ts:112`, `thingShapes.ts:150`),
   corpo do Boitatá (`creatureShapes.ts:231`) e coração de cura (`thingShapes.ts:91`). A regra "vermelho só para o
   perigo" obriga a decidir o que fazer com eles.
5. **A barra de vida das visagens é da mesma cor da barra da personagem** (`mapRenderer.ts:420`, `:690`).

### Texto que cita cor

O painel "Como jogar" explica o mapa pela cor: "Vermelho no chão", "Verde no chão", "Pegada laranja", "Pegada rosa" e
"O bloco roxo" (`ExpeditionSidePanel.tsx:188`, `:192`, `:198`, `:201`). Se essas cores mudarem, os textos mudam junto, e
texto do jogo pede aprovação.

---

## 4. Dia, noite e bioma

**Confirmado no código:** o mapa da expedição não muda com a hora nem com o bioma.

- Nenhum arquivo de `src/components/expedition/` lê hora, lua ou bioma (busca por palavra inteira:
  `dayPhase`, `clock`, `biome`, `noite`, `lua` e `anil`: nada).
- As cores do chão são fixas (`mapGround.ts:49-59`).
- `MapView`, o que o canvas recebe do mapa, não tem bioma (`src/store/expeditionSelectors.ts:92-99`).
- Os dois mapas são da Mata Atlântica (`src/data/world.ts:57` e `:95`), e a única zona do jogo também
  (`src/data/zones.ts:15-30`). Os outros cinco papéis existem só no tema.
- A clareira muda: `useCoverStyle` troca o papel por bioma e à noite (`C/GameScreen.tsx:194-200`).

### O que falta para mudar, sem mexer em `src/domain`

| Passo | Onde | Tamanho |
|---|---|---|
| Ler dia ou noite: `selectClockView` já existe e vale na partida | `src/store/selectors.ts:448`, `:565` | nenhum |
| Levar o bioma: campo novo em `MapView`, tirado da zona | `src/store/expeditionSelectors.ts:92`, `:504` | pequeno |
| Uma paleta por bioma e hora, em código de cor pronto (canvas não lê variável CSS) | arquivo novo no mapa | pequeno |
| Passar a paleta para quem desenha | `ExpeditionCanvas.tsx:71`, `mapRenderer.ts:206` | pequeno |
| Pôr a paleta na conta de "chão já pintado", senão o mapa não troca | `mapGround.ts:153-171` | pequeno |

**Pontos de atenção**

- **O dia dura 24 minutos, metade para cada fase** (`src/data/balance.ts:96`, `src/domain/clock.ts:22`). A partida dura
  5, então perto de 5 em cada 12 partidas atravessam a troca. Opinião: usar a hora da **saída** na partida inteira.
- **O jogo já usa luz baixa e azulada como aviso:** o respiro do galo escurece a tela
  (`forestDrawing.ts:114-130`). Num mapa noturno, esse sinal fica mais fraco. Precisa de outro sinal junto.
- **A noite é regra de jogo em um ponto:** a pegada do Boitatá só nasce à noite (`src/data/zones.ts:27`). Mostrar a
  hora no mapa ajudaria a entender isso.

**Contraste medido dos papéis** (referência: 4,5 para texto e 3 para figura)

| Papel | Tinta de dia | Urucum de dia | Papel à noite | Tinta | Urucum | Jornal |
|---|---|---|---|---|---|---|
| Mata Atlântica | 10,7 | 3,7 | `#7a9a8c` | 5,9 | 2,0 | 2,6 |
| Cerrado | 11,8 | 4,1 | `#a6986a` | 6,2 | 2,2 | 2,4 |
| Caatinga | 9,3 | 3,2 | `#a78081` | 5,2 | 1,8 | 2,9 |
| Pantanal | 10,4 | 3,6 | `#7395b5` | 5,7 | 2,0 | 2,6 |
| Amazônia | 8,3 | 2,9 | `#5f8e83` | 4,9 | 1,7 | 3,1 |
| Pampa | 10,1 | 3,5 | `#908cb5` | 5,6 | 2,0 | 2,7 |

- A tinta preta passa em todos, também à noite. O temor do pedido sobre a tinta à noite não se confirma nos números.
- **Quem falha é o urucum:** à noite fica entre 1,7 e 2,2 em todos os biomas. De dia, sobre o papel, nunca chega a 4,5.
  Hoje isso já vale para "Chefe do estágio", em 14 pixels sobre a capa (`C/arena/EnemyCover.tsx:106`).

---

## 5. Letras

### Como são carregadas

- Bowlby One e Bitter vêm de pacotes `@fontsource` e entram no build, sem internet (`src/main.tsx:1-2`).
- As duas usam `font-display: swap`: a página abre com a letra reserva e troca quando a fonte chega.
- O tema dá nome às duas (`src/index.css:40-41`).

### Acentos

**Medido** nos arquivos instalados (`@fontsource` 5.3.0):

| Fonte | Acentos do português | Falta |
|---|---|---|
| Bowlby One (só o peso 400) | todos, maiúsculos e minúsculos, `º`, `ª`, aspas e `·` | setas `←` e `→` |
| Bitter (variável, 100 a 900) | todos, idem | setas `←` e `→` |

O mapa escreve "← Clareira" (`mapRenderer.ts:318`), hoje em letra do sistema. Com a letra do jogo, a seta precisa ser
desenhada. Dois testes esperam esse texto exato (`tests/threats.test.ts:416`, `tests/ExpeditionScreen.test.tsx:158`).

### Onde o canvas usa cada letra

| Uso | Letra | Tamanho | Onde |
|---|---|---|---|
| Nome da virada | **Bowlby One** | 40 | `forestDrawing.ts:53` |
| Faixa de cima e da comitiva | letra do sistema, negrito | 14 | `mapRenderer.ts:158` |
| Nome, "Laço", "Pegada", "← Clareira" | letra do sistema, negrito | 11 | `mapRenderer.ts:157` |
| "!" e "?" | letra do sistema, negrito | 22 | `mapRenderer.ts:159` |
| "!" da Mula | letra do sistema, negrito | 44 | `muleDrawing.ts:46` |
| Dano, e crítico ou aviso | letra do sistema, negrito | 14 e 20 | `mapEffects.ts:246` |
| Nome de arquivo (`?ajustes`) | letra do sistema | 9 | `mapRenderer.ts:156` |

Ou seja: **só um texto do mapa usa a letra do jogo.** A letra do sistema muda de computador para computador.

**Medido:** trocar para Bitter não muda o tempo por quadro, e os textos da faixa de cima cabem no mesmo lugar. "Espaço:
golpe especial pronto" vai de 203 para 194 pixels com Bitter 14. Com Bowlby One 13, vai para 242.

### Na interface em HTML

- Os tamanhos mais usados são `text-sm`, 14 pixels (70 vezes), e `text-xs`, 12 pixels (63 vezes).
- **Duas frases do cabeçalho fogem da letra do jogo:** "Edição N" (`C/header/AppHeader.tsx:39`) e "em expedição (a
  clareira está parada)" (`ExpeditionScreen.tsx:59`) usam `font-sans`, que é a letra do sistema.
- **O itálico das quadras é falso.** Só a Bitter reta é importada (`src/main.tsx:2`), e o navegador entorta a letra.
  Vale para o Almanaque, os Laços e a escolha inicial (`C/party/AlmanacPanel.tsx:79`, `C/party/BondsSection.tsx:76`,
  `C/modals/StarterModal.tsx:63`). O itálico de verdade já está no mesmo pacote (`wght-italic.css`, 33 KB). Não é
  dependência nova.

---

## 6. Limites técnicos

### Como medi

Numa cópia temporária do jogo, já montada pela equipe com as dependências do projeto. Nada foi instalado. No
repositório, nada foi escrito fora de `docs/direcao-arte/partes/`.

- **Tempo:** Chrome 159 sem placa de vídeo, 2 processadores. Desenho da cena de `cena-base.json`, 120 quadros com o
  bando andando, mediana de 7 medidas. Serve para comparar um jeito com outro, e não para prever o tempo na casa de
  alguém.
- **Bandos:** robô do projeto, perfil agressivo, reação de 0,3 s, 20 minutos de clareira, 12 partidas por caso.
- **Testes:** fiz cada mudança na cópia e rodei os 187 testes de oito arquivos ligados à tela. Sem mudança, passam todos
  (e os 768 do projeto também).

### Tamanhos

| Coisa | Medida | Onde |
|---|---|---|
| Canvas | 960 por 576 pixels, 20 por 12 ladrilhos | `drawingTools.ts:23-24` |
| Ladrilho | 48 pixels | `drawingTools.ts:20` |
| Mapa inteiro, pintado uma vez | 1536 por 960 pixels, perto de 6 MB | `mapGround.ts:163` |
| Personagem e visagem | 53 pixels (1,1 ladrilho) | `mapRenderer.ts:125` |
| Corpo-Seco | 86 pixels (1,8) | `mapRenderer.ts:126` |
| Mula | 130 pixels (2,7) | `muleDrawing.ts:39` |
| Pegada | 29 pixels (0,6) | `mapRenderer.ts:130` |
| Toco e prêmio | 62 e de 36 a 50 pixels | `stumpDrawing.ts:48-50` |
| Golpe e golpe extra | 32 e 20 pixels | `attackDrawing.ts:35-36` |
| Golpe especial | perto de 22 pixels | `attackDrawing.ts:38`, `:134` |
| Barra de vida da visagem | 37 por 4 pixels, sem borda | `mapRenderer.ts:127`, `:779` |
| Faixas de cima e de baixo | 44 pixels cada, 15% da altura do mapa | `drawingTools.ts:26-27` |

**A conta que manda no traço:** no mapa, 1 unidade da prancha vale 0,44 pixel.

| Traço | Unidades | No mapa | Na capa da clareira |
|---|---|---|---|
| Contorno de fora | 5 | 2,2 pixels | não existe |
| Risco entre partes | 3 | 1,3 pixel | não existe |
| Corte da xilogravura | 2,6 | **1,1 pixel** | 4,2 pixels |
| Mínimo que sugiro para um corte no mapa | 5 | 2,2 pixels | |

Por isso as figuras da clareira não podem ser copiadas para o mapa: os cortes delas somem. Elas precisam de uma versão
com menos cortes, mais grossos.

### Tela e nitidez

- **O mapa nunca aparece no tamanho exato.** A borda de 2 pixels entra na largura, e o canvas é mostrado com 952 pixels
  no lugar de 960 (`ExpeditionCanvas.tsx:95`). **Medido** em 1366 e em 1920 de largura. O navegador borra tudo um pouco.
- **Tela de alta densidade não é tratada.** Não há `devicePixelRatio` em `src/`. Numa tela 2x, cada pixel do mapa vira
  quatro, e o traço fica mole ao lado da interface nítida.
- **Em telas estreitas o mapa encolhe:** 73% em 1024 pixels de largura e 38% em 390. Aí a figura fica com 39 e 20
  pixels.
- Monitor maior não aumenta o mapa: a página para em 1280 pixels (`ExpeditionScreen.tsx:54`).

### Quantas visagens ao mesmo tempo

**No código:** o teto começa em 8 e sobe 6 por minuto (`src/data/balance.ts:198-199`), vezes o que a partida mudar
(`src/domain/expeditionEnemies.ts:199-203`).

| Partida | Teto aos 3:40 | Teto no fim | Mais o Corpo-Seco |
|---|---|---|---|
| Promessa 0 | 30 | 38 | 39 |
| Com o Favo no toco (vezes 1,1) | 33 | 42 | 43 |
| Promessa com Cerco (vezes 1,2) | 36 | 46 | 47 |

A fila do Estouro pode passar um pouco do teto (`src/data/forestTurns.ts:17-18`).

**Medido com o robô**, na tela e não no mapa:

| Partida | Mediana | Depois de 3 min | Pico | 30 ou mais |
|---|---|---|---|---|
| Promessa 0, dois mapas, três comitivas | 10 a 12 | 15 a 24 | 37 a 39 | 4% a 14% do tempo |
| Com o Favo no toco | 10 | 22 a 26 | 42 e 43 | 12% e 17% |
| Promessa 2, trio | 11 | 17 e 21 | 44 | 9% e 11% |

- **30 não é o pior caso.** É o que cabe a 1 minuto e 20 do fim. O pior caso de verdade tem perto de 40.
- **O bando vira uma pilha.** Nada afasta uma visagem da outra. Com 20 ou mais na tela, de 69% a 81% têm outra a menos
  de meio corpo. Num quadro do robô, 18 visagens
  cabiam num círculo de 2 ladrilhos de largura. **Dúvida:** gente de verdade pode espalhar mais o bando.
- Outros tetos: 14 poças (`src/data/forestTurns.ts:86`), 2 pegadas (`src/data/balance.ts:191`), 12 efeitos de golpe
  (`mapEffects.ts:62`) e 4 golpes voando, no máximo medido.

### Camadas e carimbos

- **Chão:** pintado uma vez, refeito só com mapa novo, tamanho novo ou imagem nova (`mapGround.ts:153-171`).
- **Figuras:** cada carimbo é feito uma vez (`figurePainter.ts:246-316`). **Medido:** 204 carimbos e 4,7 MB na
  cena-base.
- **O cache nunca é esvaziado.** Cada tamanho em pixel é um carimbo novo (`figurePainter.ts:278`), e a marca da
  Neblina e o prêmio crescem pixel a pixel. Hoje é pequeno. Com o dobro da resolução, 17 MB na mesma cena.
- Paleta que muda no meio do jogo precisa entrar no nome do carimbo ou limpar o cache.

### O filtro `xilo` no canvas

O filtro usa `feTurbulence` e `feDisplacementMap`, com força 2,6 (`C/ui/Figure.tsx:48-51`).

| Pergunta | Resposta |
|---|---|
| O canvas aceita? | No Chrome, sim, por `context.filter`. **Dúvida:** Firefox e Safari não foram testados |
| Dá para usar a cada quadro? | **Não.** Medido: 21 ms por quadro, dez vezes o quadro inteiro de hoje |
| Dá para usar uma vez, no carimbo? | Sim. Medido: 0,4 ms por carimbo, e o tempo por quadro não muda |
| Fica bom? | **Pouco.** Com a força da clareira, a borda anda 1 pixel e quase não se vê |
| E com o dobro da força? | Os olhos e a boca se desfazem |

**Conclusão:** em 53 pixels, a borda de madeira precisa estar **no desenho** (cantos retos e quebrados no caminho), e
não num filtro. No chão, que é grande e pintado uma vez, o filtro funciona: 49 ms, uma vez só, no mapa inteiro.

### Movimento reduzido

- Na clareira, está feito (`src/index.css:205-226`).
- **No mapa, não existe.** O canvas não lê `prefers-reduced-motion`. Quem pediu menos movimento ainda vê tremor a 14 por
  segundo, redemoinho a 900 graus por segundo, clarões, névoa andando e luz que gira.

### Testes que travam desenho ou cor

O navegador dos testes não tem canvas. `tests/fakeCanvas.ts:87` finge um e anota textos, círculos, formas, áreas e a
ordem. Assim, os testes travam **ordem, posição e algumas cores**, e não a beleza.

| Arquivo | O que trava |
|---|---|
| `tests/creatures.test.ts:118-128` | todo encantado e toda visagem com forma e cores só deles |
| `tests/creatures.test.ts:172-192` | cada estado precisa mudar o desenho |
| `tests/creatures.test.ts:283-297` | 32 visagens, nenhuma pintada direto no mapa e menos de 12 camadas |
| `tests/forestScreen.test.ts:207` | cor da linha de investida |
| `tests/forestScreen.test.ts:289-311` | só a névoa pode passar da tela, e o perigo fica por cima dela |
| `tests/prizeScreen.test.ts:61-62` | vermelho e amarelo da marca da Neblina |
| `tests/prizeScreen.test.ts:159-165`, `:216`, `:364` | verde do prêmio |
| `tests/prizeScreen.test.ts:204`, `:342` | roxo do Vulto e azul-claro da Neblina |
| `tests/prizeScreen.test.ts:378` | começo do vermelho da faixa da Mula |
| `tests/prizeScreen.test.ts:425-426` | azul do especial e ouro do golpe sem desenho |
| `tests/threats.test.ts:208-245` | marca da Neblina por cima das visagens e por baixo da personagem |
| `tests/threats.test.ts:416` | textos "Saci", "Pegada: Caipora" e "← Clareira" |
| `tests/forest.test.ts:294` | 20 por 12 ladrilhos à vista |
| `tests/GameScreen.test.tsx:536`, `:542` | classe da grade das abas |

---

## 7. Custo de cada mudança

**Esforço:** pequeno é um ou dois arquivos, sem desenho novo. Médio é de três a cinco arquivos, ou até dez desenhos
simples. Grande é mais que isso. **Desempenho** é por quadro. "Medido" vale para as colunas de desempenho e de testes.

| Nº | Mudança | Esforço | Risco | Desempenho | Testes que quebram |
|---|---|---|---|---|---|
| 1 | Chão de papel com textura | pequeno | médio | zero | nenhum, medido (cores) |
| 2 | Árvore e água entalhadas | pequeno a médio | médio | zero | nenhum esperado |
| 3 | Borda irregular no desenho | grande | baixo | zero | nenhum esperado |
| 4 | Borda irregular por filtro | pequeno | alto | zero, medido | nenhum esperado |
| 5 | Contorno claro nas figuras | pequeno | médio | zero, medido | nenhum, medido |
| 6 | Paleta nova das criaturas | pequeno | médio | zero | 2, medido |
| 7 | Redesenhar criaturas | grande | alto | zero | os 2 da paleta |
| 8 | Noite no mapa, por paleta | médio | alto | zero | nenhum esperado |
| 9 | Noite no mapa, por véu | pequeno | alto | mais 0,1 a 0,5 ms, medido | nenhum, medido |
| 10 | Papel por bioma no mapa | médio | baixo | zero | nenhum esperado |
| 11 | Ícones próprios | médio | baixo | nada | nenhum esperado |
| 12 | Botões e painéis novos | médio | médio | nada | nenhum, medido (botão) |
| 13 | Estados do botão | pequeno | baixo | nada | nenhum, medido |
| 14 | Imagens PNG ou SVG | médio, mais a arte | alto | igual ao de hoje | **58**, medido |
| 15 | Movimento reduzido no mapa | médio | médio | um pouco menor | nenhum esperado |
| 16 | Letras do jogo no mapa | pequeno | baixo | igual, medido | nenhum, medido |
| 17 | Um vermelho só para o perigo | pequeno | alto | zero | 8, medido |
| 18 | Visagens em ordem de altura | pequeno | baixo | perto de zero | nenhum, medido |
| 19 | Mapa nítido em tela 2x | médio | médio | de 2,2 para 4,6 ms, medido | nenhum, medido |
| 20 | Mapa no tamanho exato em 1366 | pequeno | baixo | nada | nenhum esperado |

### Arquivos e cuidados

1. **Chão de papel:** `mapGround.ts:49-59`, `:248-276`, e as cores reservas em `sprites.ts:44-49`. O grão precisa ser
   bem mais fraco que o traço das figuras. Grão repetido de um quadrado de 256 pixels: 2,5 ms, uma vez.
2. **Árvore e água:** `mapGround.ts:279-328`. A colisão é o ladrilho inteiro (`mapGround.ts:304-307`). A árvore
   entalhada tem de ocupar o quadrado todo, ou a pessoa bate no vazio. Muita tinta preta aqui disputa com o contorno
   das figuras.
3. **Borda no desenho:** `creatureShapes.ts` e `thingShapes.ts`, caminho por caminho. Vale fazer junto com o redesenho.
4. **Borda por filtro:** `figurePainter.ts:297-316`. O primeiro quadro vai de 14 para perto de 38 ms. Some o rosto.
5. **Contorno claro:** uma linha em `figurePainter.ts:356`. **Cuidado:** a beira clara grossa é hoje o sinal do prêmio
   (`thingShapes.ts:57-60`), e o contorno claro é o de quem some (`figurePainter.ts:401`). Os dois precisam mudar junto.
   A Neblina, que já é clara, ganha pouco.
6. **Paleta:** `creatureShapes.ts`. Quebra `tests/prizeScreen.test.ts:204` e `:342`, que citam a cor pelo código. O
   Vulto quase some na tinta: contraste de 1,6 entre o roxo dele e o contorno.
7. **Redesenho:** 5 encantados, 3 visagens, o chefe e a Mula, com 13 poses ao todo. O id não muda. Reconhecer cada um de
   relance é o que mais se perde aqui.
8. **Noite por paleta:** os passos da seção 4. Trocar a paleta repinta o chão e os carimbos, uma vez.
9. **Noite por véu:** `mapRenderer.ts:268`, antes dos efeitos. Escurece também o que avisa de perigo.
10. **Bioma:** junto com o 8. Hoje só apareceria o verde, porque só há Mata Atlântica.
11. **Ícones:** um arquivo de desenhos em `C/art/` e os oito que importam `lucide-react`. São 24 para quem joga.
12. **Botões e painéis:** `C/ui/Button.tsx`, `C/ui/Tabs.tsx`, `C/modals/Modal.tsx`, `C/ui/Meter.tsx` e um cartão
    comum, no lugar das seis cópias. Dois testes leem a grade das abas (`tests/GameScreen.test.tsx:536`, `:542`).
13. **Estados:** `C/ui/Button.tsx:28-32` e quem usa `solid` como "escolhido". No desativado, trocar a opacidade por cor.
14. **Imagens:** `sprites.ts:26` e `spriteImages.ts:28-44`. Ver o aviso logo abaixo.
15. **Movimento reduzido:** ler a preferência em `ExpeditionCanvas.tsx:47` e passar para `mapRenderer.ts`,
    `mapEffects.ts`, `forestDrawing.ts`, `muleDrawing.ts`, `botijaDrawing.ts` e `stumpDrawing.ts`. O tremor é aviso de
    perigo: sem ele, o "!" e a linha têm de bastar. O enchimento das faixas fica, porque marca o tempo.
16. **Letras:** `mapRenderer.ts:156-159`, `mapEffects.ts:246` e `muleDrawing.ts:46`. Desenhar a seta de "← Clareira".
17. **Vermelho:** `mapRenderer.ts:144-155`, `dangerLanes.ts:58`, `muleDrawing.ts:45` e `mapEffects.ts:67`. O histórico
    já registra que vermelho fraco em cima da grama vira cor de terra (`docs/HISTORICO.md:321`). Papel muda essa
    conta.
18. **Ordem de altura:** `mapRenderer.ts:394`. Quem está mais embaixo na tela passa para a frente.
19. **Tela 2x:** separar a medida do jogo do pixel da tela. Há 33 medidas em pixel soltas nos arquivos do mapa.
20. **Tamanho exato:** a borda em volta do canvas (`ExpeditionCanvas.tsx:95`), e não dentro da largura dele.

**Aviso sobre as imagens (14).** `docs/SPRITES.md:12` manda só trocar `LOAD_SPRITE_IMAGES` para `true`. **Medido:**
isso quebra 58 testes, com "Image is not defined", porque os testes não têm `Image`. A publicação roda os testes antes
do build (`.github/workflows/`), então **o jogo não seria publicado**. O conserto é pequeno e fica em
`spriteImages.ts:28`. Outros limites:

- a imagem tem **uma pose só** (`figurePainter.ts:332-335`). Caipora, Boitatá e Mula perdem o passo alternado;
- o golpe em imagem sai com 14 pixels (`attackDrawing.ts:136-137`), contra 32 do desenho de hoje;
- o nome do arquivo é fixo em `.png` (`sprites.ts:95`, `:104`). SVG pede mudar isso;
- cor chapada, estados e noite ficam presos no arquivo. No código, mudar a paleta é mudar uma linha.

---

## 8. Desempenho

### O que medi, por quadro

| Jeito | Tempo | Contra hoje |
|---|---|---|
| Hoje, com 30 visagens, faixa, tocos e textos | 2,2 ms | |
| Contorno claro | 2,2 ms | igual |
| Borda irregular feita uma vez no carimbo | 2,2 ms | igual |
| Véu de noite na tela | 2,4 ms | mais 0,1 |
| Véu de noite que multiplica a cor | 2,7 ms | mais 0,5 |
| Resolução dobrada, com carimbos do tamanho certo | 4,6 ms | o dobro |
| Resolução dobrada, só esticando o desenho | 18,6 ms | oito vezes |
| Filtro SVG na tela a cada quadro | 21 ms | dez vezes |

Para 60 quadros por segundo há 16,7 ms, divididos com a simulação do jogo. O histórico tem medidas parecidas: de 3,3 a
3,8 ms com 32 visagens e muitos efeitos (`docs/HISTORICO.md:177-178`).

### O que mais ajuda

1. Pintar uma vez e copiar. Já é o jeito da casa (`docs/GUIA_DE_MANUTENCAO.md:81-83`).
2. Copiar em pixel inteiro e no tamanho exato, sem girar nem esticar.
3. Poucos tamanhos por figura.

### O que mais ameaça

1. Filtro, desfoque ou mistura de cor na tela inteira a cada quadro.
2. Girar ou esticar figura a cada quadro: já custou 2,4 ms com 32 figuras (`docs/GUIA_DE_MANUTENCAO.md:83`).
3. Desenhar muitos caminhos por visagem a cada quadro, como hachura viva ou sombra riscada.
4. Muitas paletas ao mesmo tempo. Cada cor nova multiplica os carimbos.

### Receita que recomendo para a xilogravura barata

1. **Papel:** cor do bioma, grão leve repetido e trilha como papel mais claro. Tudo na camada pronta do chão.
2. **Mata e água:** massa de tinta com cortes na cor do papel, na mesma camada. O filtro `xilo` pode entrar aqui, uma
   vez.
3. **Figura:** tinta e **uma** cor chapada, no máximo 4 ou 5 cortes de 5 unidades ou mais, cantos quebrados no próprio
   caminho. Sem textura por dentro.
4. **Separação:** contorno claro da cor do papel por fora do escuro, no carimbo. Mais ordem de altura.
5. **Perigo:** cor, beira e **trama riscada** (linhas paralelas), pintada uma vez e repetida. Assim o perigo se lê sem
   cor.
6. **Noite:** paleta pronta, trocada na saída da partida. Sem véu.
7. **Texto e barras:** Bitter e Bowlby One, barra com borda de tinta.

---

## 9. Fatos, opiniões e dúvidas

### Contradições com o GDD

1. O GDD diz que o mapa vai usar imagens. No código, o mapa se desenha sozinho, e a imagem é opcional
   (`docs/SPRITES.md:3-5`).
2. Urucum e ouro saem da regra em sete lugares (seção 3).
3. O crítico é urucum na clareira e ouro no mapa.
4. "Figuras com borda irregular de madeira" só existe na clareira.
5. O papel que escurece à noite só existe na clareira.
6. O ícone da página não é do jogo.

### Contradições com `docs/SPRITES.md`

1. Trocar a chave para `true` quebra os testes e impede a publicação. O arquivo não avisa.
2. A imagem da Mula tem vaga no código (`sprites.ts:108`, `mula-sem-cabeca.png`) e não está na lista.
3. A lista não diz que a imagem perde a segunda pose, nem que o golpe encolhe para menos da metade.

### Contradições com o pedido

1. **30 visagens não é o máximo.** Na tela, chega a 39 na Promessa 0 e a 44 na Promessa 2.
2. **Toco, faixa da Mula e Corpo-Seco nunca estão juntos** (`src/data/forestTurns.ts:43-45`). A cena-base tem os dois
   primeiros, e o Corpo-Seco vem numa variação do mesmo arquivo.
3. **A tinta preta sobre o papel da noite passa** (de 4,9 a 6,2). Quem não passa é o urucum (de 1,7 a 2,2).
4. **O urucum sobre o papel da Caatinga** dá 3,2 de dia: serve para figura, e não para texto.
5. Não há menu, tela de configurações nem tela de fim de partida no mapa. Os equivalentes estão na seção 2.

### Opiniões

1. O pior problema de leitura de hoje não é o estilo, é a pilha. Trocar a cor sem separar as figuras não resolve.
2. As mudanças 5, 18, 1, 16 e 13 dão o maior efeito pelo menor esforço, e cabem numa primeira entrega.
3. "Uma cor chapada por criatura" ajuda no código e na leitura. Só que os estados também são cor (azul, claro e
   vermelho): eles vão precisar de forma também.
4. Vale escolher **um** caminho para as figuras: desenho no código ou imagem. Para uma cor chapada com noite e bioma, o
   desenho no código é mais barato.
5. O cordel com tinta preta em tudo é o caminho de maior risco no mapa: árvore, contorno, Vulto e texto disputam o
   preto.

### Dúvidas

1. O vermelho do gorro do Saci, do corpo do Boitatá e do coração de cura fica, se vermelho for só perigo?
2. A noite do mapa segue o relógio ou fica fixa na hora da saída?
3. Se a cor das pegadas e da passagem mudar, quem aprova o texto novo de "Como jogar"?
4. O jogo precisa ficar bom em tela 2x já na próxima versão?
5. Não medi em computador com placa de vídeo, em Firefox, em Safari nem em monitor de verdade. Também não medi a trama
   riscada nas faixas.
