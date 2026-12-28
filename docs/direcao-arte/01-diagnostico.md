# Diagnóstico da arte de hoje

Etapa 2 da direção de arte, montada pelo `diretor-arte` em 26/12/2026, sobre o commit `0893e3f`. O jogo não mudou. O
Duelo com o Corpo-Seco ficou fora.

**Como ler.** Número entre parênteses é captura. Quase todas saíram do repositório: `capturas/LEIA-ME.md` diz onde estão.
Arquivo sem pasta fica em
`src/components/expedition/`. `C/` é `src/components/`. Contraste vai de 1 a 21: a referência é 4,5 para texto e 3 para
figura. As seções 1 a 6 são para ler. A 7 é o inventário, para consultar.

## 1. Resumo

1. A clareira já é um folheto de cordel e quase não precisa mudar. A exceção são os rostos de gente (item 1 da seção 3).
2. O mapa é outro jogo: 6 a 7 famílias de cor contra 3, o dobro da saturação, letra do sistema e figura com brilho.
3. O que mais separa as duas telas é o chão. O que mais atrapalha jogar é a leitura dos sinais.
4. As quatro piores falhas de leitura: a linha de investida some, o bando vira um bloco, a personagem se perde nele e
   nada avisa que a vida está acabando.
5. Nenhuma depende de redesenhar criatura. São as primeiras candidatas a entrega.
6. O mapa acerta coisas que o cordel pode estragar: contorno em tudo, cor que separa as visagens, água e mata óbvias.
7. A tinta preta passa em todos os papéis, também à noite. Quem falha é o urucum: de 1,7 a 2,2 no papel da noite.
8. Nota de leitura do mapa de hoje: 7 de 14 com cor, e 1 de 14 em cinza ou com daltonismo.
9. O teste de leitura deve usar 30 e também 38 visagens. Trinta não é o pior caso.
10. Quatro regras do GDD atrapalham o mapa. A seção 6 traz uma proposta para cada uma.
11. A comparação dos caminhos e a recomendação estão em `comparacao.html` e `partes/recomendacao.md`.

## 2. O que está bom e deve ficar

| O quê | Por quê | Captura |
|---|---|---|
| Capa com a figura grande em tinta | É o cordel do GDD, de dia e à noite | 03, 07 |
| Quem começa com você? | Figura, nome, quadra e botão, nessa ordem | 01 |
| Página que vira e carimbo da Rebrota | O melhor momento de folheto do jogo | 24b |
| Juazeiro que escurece | Mostra progresso sem ler | 12 |
| Painéis, botões e abas | Tinta sobre papel, contraste 15. Já unem as duas telas | 90 |
| Pose e silhueta das criaturas | A mesma ideia de corpo na clareira e no mapa | 89 |
| Contorno escuro em volta de tudo no mapa | Sozinha na grama, toda figura se lê: de 5,7 a 6,0 | 89 |
| Marca da Neblina, faixas do Estouro e da Mula | Têm forma própria e se leem em cinza | 41, 52, 59b |
| Prêmio com beira clara de figurinha | Nada de perigo tem essa beira | 41 |
| Tamanhos | Mula 130 px, Corpo-Seco 86, o resto 53: o tamanho avisa | 59b, 64 |
| Um golpe diferente por encantado | Cinco formas com sentido | 89 |
| Mata, água e trilha se separam | Ninguém precisa pensar onde é parede | 45 |
| Tom de pele de cada encantado | Desenhado com cuidado. Manter e não clarear | 89 |
| Desenho pronto e copiado | Trocar o estilo do que é pintado uma vez não pesa no jogo | |

## 3. Os problemas, em ordem de gravidade

Quem achou: **D** `designer-jogo`, **I** `interface-jogo`, **J** `testador-jogo`, **G** `testador-gameplay`,
**A** `diretor-arte`. A ordem é opinião minha. Os números são medidas.

### Gravidade 1: respeito, ou a pessoa perde vida ou trava por não ver

| Nº | Problema | Medida | Captura | Quem |
|---|---|---|---|---|
| 1 | Rostos em preto chapado na clareira: lembram caricatura racista | 3 dos 4. Na Caipora, só os olhos | 01, 03 | A |
| 2 | A linha de investida some | Contraste 1,2. Com 20 ou mais, só 45% à vista | 45, 64 | G |
| 3 | O bando vira um bloco só | No 5º minuto, 5 silhuetas separadas em 31 | 45, 59b, 83b | G, J, I |
| 4 | A personagem se perde no bando | 8º lugar em destaque. Em cinza, 27º | 59b | G |
| 5 | Vida baixa sem aviso no mapa | Zero pixels mudam a até 2 ladrilhos dela | 45, 46 | G, D, J |
| 6 | O vermelho diz tudo ao mesmo tempo | No último minuto, só 31% do vermelho é perigo | 59b | G, D, I |
| 7 | Sem cor, os avisos somem | 6 de 8 em cinza | 41, 59b | G |
| 8 | Visagem lenta perde o contorno | De 6 para 1,6. E o sinal é só cor | 89 | G |
| 9 | O Corpo-Seco some na pilha | 36% à vista no Brejo. A linha dele, 49% | 83b, 65 | G, J |
| 10 | Golpe próprio na cor do perigo | Curupira 8 e Boitatá 9 de diferença. Abaixo de 10 não separa | 89 | G, D |
| 11 | Aro vermelho no lugar que já é seguro | Abre onde a Neblina sumiu, e o perigo é a marca | 89 | D |
| 12 | "!" fraco e empilhado | 2,9 na grama e 2,0 na água | 59b | G, A |
| 13 | O mapa ignora o movimento reduzido | Desenho igual, ponto por ponto, com e sem | 94b | J, I |
| 14 | A bênção não cabe em 390 px | Cartões de 391 px num mapa de 221 | 93d | J |

### Gravidade 2: as telas não parecem do mesmo jogo, ou o sentido se perde

| Nº | Problema | Medida | Captura | Quem |
|---|---|---|---|---|
| 15 | Duas linguagens de cor | 3 famílias contra 6 ou 7. Saturação 0,21 contra 0,47 a 0,51 | 03, 59b | A |
| 16 | O mapa não usa o tema | 136 cores próprias no código | | I |
| 17 | Figuras com volume e brilho | Clareira usa uma tinta com cortes | 05, 89 | J, A |
| 18 | Todo especial abre o mesmo aro azul | Cinco golpes e a troca, um desenho | 89 | D, J |
| 19 | "Rastro de fogo" é uma bola azul | O texto diz labareda | 89b | D, J |
| 20 | Prêmio maior que perigo | A roda do toco tem 22 vezes a área da marca da Neblina | 41 | D |
| 21 | A Botija tem a cor da beira do perigo | `#ffd84d` nos dois | 56 | D, I |
| 22 | Pegada de pacto e de laço só mudam a cor | Diferença 6 em cinza | 41, 99 | D, G |
| 23 | O Assombro some na lama, e nada mostra quem está preso | 1,1 entre as duas cores | 83b | D |
| 24 | Letra do sistema no mapa | Só o nome da virada usa a letra do jogo | 45 | I |
| 25 | A volta é um quadrado roxo liso | Sem desenho | 98 | J |
| 26 | O preço some no botão desativado | Contraste 2,5 | 90 | I |
| 27 | Bênção sem desenho | Em 18 escolhas do CEO, 14 foram iguais | 34 | D |
| 28 | Aba Expedições começa por texto | Umas 140 palavras antes do botão. 3.265 px de altura | 03, 16 | D, J |
| 29 | A volta mostra a lista antes do ganho | Patacas vêm depois de Bênçãos, Visagens e Promessa | 20 | D |
| 30 | Ícones de biblioteca | 25, de traço fino e ponta redonda | 03 | I |
| 31 | Urucum e ouro fora da regra | 7 lugares, na seção 4 | 03, 14, 24b, 90 | I |

### Gravidade 3: acabamento

| Nº | Problema | Medida | Captura | Quem |
|---|---|---|---|---|
| 32 | Número de dano em tinta sobre figura de tinta | Só a beira de papel segura | 05, 07 | J |
| 33 | "O que aconteceu" cortado | Duas linhas e meia em 1366 x 768 | 03 | J |
| 34 | Nomes cortados em 1024 px | "Caipo...", "Boita..." | 91a | J |
| 35 | Lista, caixas e volume do navegador | Fundo branco puro, fora do papel | 13, 14, 25 | I |
| 36 | Mapa um pouco borrado | Aparece com 952 px no lugar de 960. Tela 2x não é tratada | | I |
| 37 | Janela de 1024 px | Mapa a 73%. Nome com 8 px e marca da Neblina com 41% da borda | 91c | G |
| 38 | Texto do mapa em 390 px | Encolhe para 0,38 do tamanho | 93c | J |
| 39 | Itálico falso e duas frases em outra letra | "Edição N" e "em expedição" | 03, 45 | I |
| 40 | Ícone da página é um raio roxo | Nada do jogo | | D, I |
| 41 | Janela baixa corta a comitiva | O mapa acaba a 685 px do topo da página | | G |
| 42 | O respiro do galo quase apaga o contorno | De 5,8 para 3,1. Não dá para escurecer mais | 40 | G |

**O que a medida não confirmou.** A suspeita era razoável, mas o peso é pequeno:

- As faixas do Estouro e da Mula ficam de 81% a 88% à vista, mesmo com o bando.
- Os números de dano cobrem 0,1% dos avisos.
- Nos Diários, nada prova falha de leitura. O CEO não se queixou de não enxergar.

**Limite:** o robô joga pelas posições, e não pela imagem. Nenhuma medida diz se alguém enxergou.

## 4. O que contradiz o pedido, o GDD ou os documentos

### O pedido

1. **"30 visagens" é pouco.** Veja a seção 5.
2. **A tinta preta na noite passa:** de 4,9 a 6,3. O problema da noite é o urucum, de 1,7 a 2,2.
3. **Urucum no papel da Caatinga:** 3,2 de dia. Serve para figura, e não para texto. O pior papel de dia é o da
   Amazônia: 2,9.
4. **"Vermelho só para o perigo" é mais duro que o GDD,** que também dá o vermelho à vida e ao crítico. E o gorro do
   Saci é vermelho.
5. **"Uma cor por criatura" esbarra nos estados.** Lenta, ferida e golpe levado hoje também são cor
   (`figurePainter.ts:67-71`). Eles vão precisar de forma.
6. **O mapa não tem dia, noite nem bioma.** Só a Mata Atlântica existe no jogo (`src/data/zones.ts:15-30`). As outras
   cinco cores de papel estão no tema, sem uso.
7. **Não existem** um menu, uma tela de configurações nem uma tela de fim de partida no mapa. Equivalentes para o
   protótipo: as abas da clareira, a linha de botões do cabeçalho e a janela de volta.
8. **O toco e a faixa da Mula nunca aparecem junto com o Corpo-Seco** (`src/data/forestTurns.ts:43-45`). A comparação
   precisa de duas cenas.
9. **Os Diários originais não estão no repositório.** Só há a leitura deles, em `docs/leitura-26-12.md` e
   `docs/sonda-24-12.md`.
10. **O líder ainda não chama o `diretor-arte`** quando roda com `claude --agent lider-projeto`: falta o nome em
    `.claude/agents/lider-projeto.md:4`.

### O GDD

1. Diz que o mapa "vai usar imagens". O jogo já desenha figuras e chão por código (`creatureShapes.ts`, `mapGround.ts`).
2. **Urucum fora de vida, perigo e crítico:** raridade épica (`C/theme.ts:87`), foco do teclado (`src/index.css:67`),
   número das abas (`C/ui/Tabs.tsx:96`) e carimbo da Rebrota (`C/rebrota/RebrotaCeremony.tsx:24`).
3. **Ouro fora do lendário:** aro no pé, ataque e troca (`mapRenderer.ts:148`), crítico no mapa (`mapEffects.ts:66`) e
   encantado sem cor própria (`sprites.ts:89`).
4. **O crítico tem duas cores:** urucum na clareira (`src/index.css:113`) e ouro no mapa (`mapEffects.ts:66`).
5. Borda entalhada, papel da noite e as fontes só valem na clareira.

### Os documentos do repositório

1. `docs/SPRITES.md:14` manda ligar as imagens com uma chave. Ligar quebra 58 testes e impede a publicação.
2. `docs/SPRITES.md` não lista a imagem da Mula, que já tem vaga (`sprites.ts:108`). Também não avisa que a imagem tem
   uma pose só, nem que o golpe encolhe de 32 para 14 px.
3. `docs/COMO_TESTAR.md:103` chama o golpe de "quadradinho claro". Hoje são cinco desenhos.
4. `docs/COMO_TESTAR.md:138` termina com "saindo da linha durante o aviso, ele erra". Falta dizer que é preciso
   continuar andando, porque a linha acompanha até o fim do aviso.
5. `docs/COMO_TESTAR.md:151` diz 2,5 vezes para o trio. O código dá 4 (`src/data/balance.ts:108`).
6. `docs/DIRECAO.md:69` tem o cartão "Próximo passo", decidido em 07/12. Ele não existe no código.
7. A quadra diz que o cabelo da Iara é verde (`src/data/bonds.ts:130`). O desenho é azul-escuro
   (`creatureShapes.ts:165`).

## 5. Onde as partes discordam

| Assunto | Números | Por que são diferentes |
|---|---|---|
| Teto de visagens | 38, 39, 43 e 47 | Regra na Promessa 0; mais o Corpo-Seco; com o Favo no toco; com o Cerco |
| Pico medido | 38, 39, 43 e 44 | Robô, na tela. Muda com o preparo e a Promessa da partida |
| Tempo com 30 ou mais | 14%; de 4% a 14% | O primeiro junta tudo. O segundo separa por mapa e comitiva |
| Capturas de tela cheia | 26 e 32 | É o que havia naquele instante, numa partida jogada |
| Marca da Neblina na grama | 2,3 e 4,9 | Só a cor clara; a borda inteira, com o contorno |
| Roda do toco na grama | 2,4 e 1,7 | A cor pura; a cor como aparece, meio transparente |
| Tinta no papel da noite | 5,8 e 5,9 | Arredondamento. Refiz a conta: 5,84 |
| Visagens separadas hoje | 16%, 18%, 19% e 20% | Cenas fixas, antes e depois de um ajuste; partidas cheias; 5º minuto |
| Avisos que somem em cinza | 7 e 6 de 8 | Antes e depois do ajuste. Vale o 6, de `partes/nota-leitura.md` |
| Marca da Neblina em 1024 px | 27% e 41% | O mesmo ajuste. Vale o 41% |

**Para a Etapa 3:** uma cena com 30 e outra com 38 visagens, umas 20 delas amontoadas perto da pessoa.

## 6. Regras do GDD que atrapalham, e a proposta

O GDD não foi mudado. Cada proposta depende do CEO. As contas estão em `partes/diretor-arte.md`, seção 8.

**Urucum para vida, perigo e crítico**

- **Medida:** de 2,9 a 4,1 no papel de dia e de 1,7 a 2,2 à noite. Com 30 visagens, são 30 barras da cor do perigo.
- **Proposta:** no mapa, urucum só para o perigo que acerta e para a minha vida. Sempre com beira de tinta e, à noite,
  sobre papel jornal (5,2). O crítico se conhece pela forma, igual nas duas telas.
- **Na clareira:** raridade épica, foco, número das abas e carimbo da Rebrota ganham outra cor ou forma. O anil dá 8,7
  no papel jornal e 5,2 no pardo.

**Xilogravura em tinta preta**

- **Medida:** contra o contorno, o Vulto dá 1,6 e a árvore, 2,2. Em cinza, Vulto e Assombro ficam a 9 um do outro.
- **Proposta:** no mapa, tinta é contorno e corte. Cada criatura tem uma cor chapada. Tinta cheia só para quem se mexe.

**À noite, o papel escurece em direção ao anil**

- **Medida:** o urucum cai para 2 e o papel jornal para 2,4 a 3,1. Luz baixa e azulada já é o aviso do galo
  (`forestDrawing.ts:48-49`, captura 40).
- **Proposta:** a primeira entrega do mapa é sempre de dia. A noite entra se passar na Etapa 3, com a hora fixa na
  saída.

**Figuras em SVG com borda irregular, e imagens no mapa**

- **Medida:** o filtro da borda custa 21 ms por quadro no mapa, contra 2,2 do quadro inteiro de hoje. O corte da
  clareira vira 1,1 px numa figura de 53 px.
- **Proposta:** a figura do mapa é desenhada pelo jogo, com a borda quebrada no próprio desenho e cortes de 2 px ou
  mais.

**Uma cor de papel por bioma**

- **Medida:** prêmio verde no papel verde da Mata Atlântica dá 1,4. Beira e Brejo teriam o mesmo papel.
- **Proposta:** a regra fica. O prêmio passa a se conhecer pela forma, e o desenho do cenário separa os dois mapas.

**A regra do ouro não atrapalha.** Quem a quebra é o mapa. O ouro dá de 1,0 a 1,2 no papel de dia e 9,8 sobre tinta: no
chão de papel, o aro e as barras de hoje sumiriam.

## 7. Inventário

A lista veio da seção 2 de `partes/interface.md`. O veredito é opinião minha. O motivo de cada um está em
`partes/diretor-arte.md`. **P** é a prioridade: 1 para ler, 2 para unir as telas, 3 para acabamento.

### 7.1 Telas, regiões, abas e janelas

| Item | Arquivo | Veredito | P |
|---|---|---|---|
| **Telas inteiras** | | | |
| Clareira | `C/GameScreen.tsx:95` | Manter | |
| Expedição | `ExpeditionScreen.tsx:49` | Refazer o mapa, manter a moldura | 2 |
| Painel de debug, só com `?debug` | `C/DebugView.tsx:146` | Manter: não é de quem joga | |
| **Regiões da clareira** | | | |
| Cabeçalho | `C/header/AppHeader.tsx:30` | Ajustar: letra de "Edição N" | 3 |
| Zona, estágio, dia ou noite | `C/header/StageBadge.tsx:21` | Ajustar: ícone próprio | 2 |
| Patacas, Raízes, Cavacos e Oferendas | `C/header/ResourceBar.tsx:21` | Ajustar: ícone das Oferendas | 2 |
| Som e volume | `C/header/SoundControl.tsx:23` | Ajustar: barra do navegador | 3 |
| Exportar, Importar, Apagar tudo | `C/header/SaveMenu.tsx:26` | Ajustar: pesa demais no topo | 2 |
| Capa do folheto, com o inimigo | `C/arena/EnemyCover.tsx:49` | Manter. Ajustar número e tempo do chefe | 2 |
| Barras de ataque da comitiva | `C/arena/AttackBars.tsx:28` | Manter. Nome cortado em 1024 px | 3 |
| Registro "O que aconteceu" | `C/arena/EventLog.tsx:45` | Ajustar: altura e ícones | 3 |
| **Abas** | | | |
| Expedições, com preparo e Promessa | `ExpeditionsPanel.tsx:43` | Refazer a ordem | 2 |
| Diário, na mesma aba | `ExpeditionLogPanel.tsx:33` | Ajustar: carimbo do desfecho | 3 |
| Comitiva | `C/party/PartyPanel.tsx:29` | Ajustar: figura maior | 3 |
| Almanaque | `C/party/AlmanacPanel.tsx:38` | Ajustar: figura maior com a quadra | 2 |
| Laços, no Almanaque | `C/party/BondsSection.tsx:26` | Ajustar: sinal por marco | 3 |
| Juazeiro | `C/rebrota/JuazeiroPanel.tsx:47` | Manter a árvore. Ajustar os galhos | 3 |
| Melhorias | `C/progress/UpgradesPanel.tsx:20` | Ajustar: ícone por melhoria | 3 |
| Estágios | `C/progress/StagesPanel.tsx:24` | Ajustar: caixa de marcar | 3 |
| Amuletos | `C/progress/AmuletsPanel.tsx:52` | Manter. Ajustar carimbo e lista | 2 |
| **Janelas** | | | |
| Quem começa com você? | `C/modals/StarterModal.tsx:24` | Manter | |
| Que bom que você voltou | `C/modals/OfflineModal.tsx:39` | Ajustar: falta desenho | 3 |
| Volta da expedição, 4 títulos | `C/modals/ExpeditionReportModal.tsx:34` | Refazer a ordem, com figura | 2 |
| Rebrotar a clareira? | `C/rebrota/RebrotaConfirmModal.tsx:37` | Manter | |
| A clareira rebrotou | `C/rebrota/RebrotaCeremony.tsx:28` | Manter. Ajustar a cor do carimbo | 3 |
| Exportar | `C/modals/SaveModals.tsx:49` | Ajustar: caixa branca | 3 |
| Importar | `C/modals/SaveModals.tsx:100` | Ajustar: caixa branca | 3 |
| Apagar tudo, 2 passos | `C/modals/SaveModals.tsx:148` | Manter: aqui o urucum é perigo | |
| Jogo aberto em outra aba | `C/modals/OtherTabNotice.tsx:17` | Manter | |
| Ajustes de teste, só com `?ajustes` | `C/debug/TuningPanel.tsx:72` | Manter: não é de quem joga | |
| **Por cima ou ao lado do mapa** | | | |
| Faixa de cima: vida, especial, tempo, bolsa | `mapRenderer.ts:682` | Refazer o tratamento | 2 |
| Faixa de baixo: comitiva e troca | `mapRenderer.ts:707` | Refazer o tratamento, com figura | 2 |
| Escolha de bênção | `BlessingChoice.tsx:37` | Ajustar: desenho, e caber em 390 px | 2 |
| Pausado | `ExpeditionCanvas.tsx:120` | Ajustar: botão comum | 3 |
| "Corpo-Seco chega em N s" | `mapRenderer.ts:639` | Ajustar: letra do jogo | 2 |
| Nome da virada | `forestDrawing.ts:141` | Manter | |
| Painel ao lado: Expedição | `ExpeditionSidePanel.tsx:49` | Ajustar: muito texto | 3 |
| Painel ao lado: Bênçãos | `ExpeditionSidePanel.tsx:141` | Ajustar: ícone por bênção | 2 |
| Painel ao lado: Como jogar | `ExpeditionSidePanel.tsx:175` | Ajustar: ensina pela cor | 2 |
| Imagens que faltam, só com `?ajustes` | `ExpeditionSidePanel.tsx:209` | Manter: não é de quem joga | |

### 7.2 Componentes e estados

| Componente | Arquivo | Veredito e o que falta | P |
|---|---|---|---|
| Botão, 3 pesos e 2 tamanhos | `C/ui/Button.tsx:40` | Manter a forma. Criar o estado escolhido | 2 |
| Aba | `C/ui/Tabs.tsx:59` | Manter. Criar o pressionado, mudar a cor do aviso | 2 |
| Cartão de bênção | `BlessingChoice.tsx:65` | Ajustar: figura e pressionado | 2 |
| "Continuar" da pausa | `ExpeditionCanvas.tsx:139` | Ajustar: usar o botão comum | 3 |
| Janela, 2 larguras | `C/modals/Modal.tsx:33` | Ajustar: botão de fechar e entrada | 3 |
| Barra | `C/ui/Meter.tsx:35`, `:65` | Manter. Criar a marca de vida baixa | 2 |
| Barra do mapa | `mapRenderer.ts:772` | Refazer: borda de tinta e vida baixa | 1 |
| Volume | `C/header/SoundControl.tsx:37` | Refazer: trilho do cordel | 3 |
| Caixa de marcar | `C/progress/StagesPanel.tsx:54`, `C/rebrota/JuazeiroPanel.tsx:186` | Refazer | 3 |
| Lista de escolha | `C/progress/AmuletsPanel.tsx:87` | Refazer: papel e seta | 3 |
| Caixa de texto | `C/modals/SaveModals.tsx:26` | Refazer: papel | 3 |
| Carimbo de raridade | `C/theme.ts:84`, `C/progress/AmuletsPanel.tsx:243` | Ajustar: forma por raridade | 2 |
| Marcas até o chefe | `C/arena/EnemyCover.tsx:166` | Manter | |
| Medalha da borda do mapa | `edgeArrows.ts:117` | Manter | |
| Cartão comum | não existe: a borda está copiada em 6 arquivos | Criar | 3 |

| Estado do botão | Hoje (`C/ui/Button.tsx:18-32`) | Veredito | P |
|---|---|---|---|
| Normal | Tinta cheia, só borda ou urucum cheio | Manter | |
| Foco do teclado | Contorno urucum de 3 px (`src/index.css:66-69`) | Ajustar a cor | 2 |
| Mouse em cima | Véu fraco | Ajustar: diferença maior | 3 |
| Pressionado | Desce 1 px, quase igual ao mouse | Ajustar: afundar como carimbo | 3 |
| Desativado | 40% de opacidade, contraste 2,5 | Ajustar: texto a 4,5 ou mais | 2 |
| Escolhido | Não existe | Criar | 2 |

### 7.3 Figuras da clareira

Todas em `C/art/figures.tsx`, prancha de 120 por 120, com a borda do filtro `xilo` (`C/ui/Figure.tsx:45-54`).

| Figura | Linha | Veredito | P |
|---|---|---|---|
| Saci | `:53` | Ajustar o rosto: ver a nota abaixo | 1 |
| Curupira | `:73` | Ajustar o rosto. O cabelo parece coroa: separar da Caipora | 1 |
| Iara | `:91` | Ajustar o rosto | 1 |
| Caipora | `:110` | Ajustar o rosto. A 40 px, as folhas parecem coroa de rainha | 1 |
| Boitatá | `:135` | Manter | |
| Visagem da Neblina | `:164` | Manter | |
| Vulto da Capoeira | `:176` | Manter | |
| Assombro do Brejo | `:190` | Manter | |
| Corpo-Seco | `:210` | Manter | |
| Figura genérica, com "?" | `:231` | Manter: não vi na tela | |
| Figa | `:245` | Manter | |
| Guizo | `:257` | Manter | |
| Moeda furada | `:269` | Manter | |
| Olho-de-boi | `:279` | Manter | |
| Ferradura | `:289` | Manter | |
| Espinho de mandacaru | `:309` | Manter | |
| Juazeiro | `C/rebrota/JuazeiroTree.tsx:69` | Manter | |
| Ícone da página | `public/favicon.svg` | Refazer | 3 |

**Correção de 26/12, na Etapa 3.** Eu tinha dado "manter" ao Saci e à Iara. Ampliados, os quatro rostos de gente são
preto chapado com olho redondo claro, e Saci, Curupira e Iara têm também a boca clara (`C/art/figures.tsx:64-66`,
`:82-84` e `:101-103`). Isso lembra caricatura racista, mesmo sem intenção.
O mais visível é o Saci na escolha inicial, a 112 px
(captura 01). Proposta: rosto de perfil, com olho pequeno e sem boca, ou o tom de pele do mapa. A decisão é do CEO.

Tamanhos: capa até 192 px, escolha inicial 112, Comitiva e Almanaque 56, barras de ataque e amuletos 40.

### 7.4 Desenhos do mapa

| Desenho | Onde | Veredito | P |
|---|---|---|---|
| Saci | `creatureShapes.ts:113` | Refazer o tratamento, manter a pose | 2 |
| Curupira | `creatureShapes.ts:134` | Idem | 2 |
| Iara | `creatureShapes.ts:160` | Idem. Decidir a cor do cabelo | 2 |
| Caipora, 2 poses | `creatureShapes.ts:213` | Idem. Coroa que se leia como folha | 2 |
| Boitatá, 2 poses | `creatureShapes.ts:245` | Idem. Separar do fogo da Mula | 2 |
| Neblina | `creatureShapes.ts:265` | Idem | 2 |
| Vulto | `creatureShapes.ts:288` | Idem. Clarear: dá 1,6 contra o contorno | 2 |
| Assombro | `creatureShapes.ts:308` | Idem. Separar da lama | 2 |
| Corpo-Seco | `creatureShapes.ts:329` | Idem. Nunca por baixo do bando | 1 |
| Sombra com "?" | `creatureShapes.ts:350` | Idem | 3 |
| Mula sem cabeça, 2 poses | `creatureShapes.ts:393` | Idem | 2 |
| Pegada | `creatureShapes.ts:432` | Ajustar: laço com fita, e não só outra cor | 2 |
| Labareda, 2 poses | `creatureShapes.ts:437` | Manter a forma | 2 |
| Toco | `thingShapes.ts:68` | Manter | |
| Coração e estrela | `thingShapes.ts:87`, `:103` | Manter | |
| Pote da Botija | `thingShapes.ts:115` | Manter | |
| Faísca | `thingShapes.ts:129` | Manter | |
| Golpe do Saci | `thingShapes.ts:144` | Ajustar: vermelho de perigo | 2 |
| Golpe do Curupira | `thingShapes.ts:156` | Ajustar: cor da faixa cheia | 1 |
| Golpe da Iara | `thingShapes.ts:166` | Manter | |
| Golpe da Caipora | `thingShapes.ts:177` | Ajustar: não parecer visagem pequena | 3 |
| Golpe do Boitatá | `thingShapes.ts:194` | Ajustar: cor da faixa cheia | 1 |
| Golpe especial, bola azul | `attackDrawing.ts:127` | Refazer: um desenho por encantado | 2 |
| Grama | `mapGround.ts:248` | Refazer: papel do bioma | 2 |
| Trilha | `mapGround.ts:268` | Ajustar: papel mais claro | 2 |
| Água | `mapGround.ts:279` | Refazer entalhada, com beira clara | 2 |
| Árvore: chão escuro e copa | `mapGround.ts:305`, `:310` | Refazer entalhada, do tamanho do quadrado | 2 |
| Passagem de volta | `sprites.ts:55`, `mapRenderer.ts:314` | Refazer | 2 |
| Poça de lama, 4 desenhos | `mudDrawing.ts:102` | Ajustar: separar do Assombro | 2 |
| Faixa de perigo, com setas | `dangerLanes.ts:206` | Manter a forma. Ajustar: trama riscada | 1 |
| Linha de investida | `mapRenderer.ts:613` | Refazer: contorno de tinta | 1 |
| Marca da Neblina | `mapRenderer.ts:536`, `:553`, `:568` | Manter | |
| Círculo do alcance | `mapRenderer.ts:327` | Manter, fraco | |
| Aro no pé | `mapRenderer.ts:460` | Ajustar: sair do ouro | 2 |
| Roda e aro do toco | `stumpDrawing.ts:153`, `:224` | Refazer: menor em peso que o perigo | 2 |
| Luz e raios da Botija | `botijaDrawing.ts:162`, `:191` | Refazer: raios de tinta | 2 |
| Névoa: véu e fiapos | `forestDrawing.ts:259`, `:272` | Ajustar: riscos, sem cobrir perigo | 2 |
| Fogo atrás da Mula e brasas | `muleDrawing.ts:64`, `:169` | Ajustar: já passou, então mais fraco | 3 |
| Seta do Corpo-Seco | `mapRenderer.ts:654` | Ajustar: maior | 2 |

### 7.5 Ícones de biblioteca

São 25 no código, 24 para quem joga. Veredito de todos: **refazer** em traço de madeira, com a mesma ideia. P 2.

| Onde | Ícones | Cuidado |
|---|---|---|
| Registro, `C/arena/EventLog.tsx:89-101` | Swords, Crown, Skull, Hourglass, TrendingUp | Nível e estágio usam o mesmo |
| Registro (continua) | Sparkles, Footprints, Gem, Hammer, TreeDeciduous | Martelo também é Cavaco |
| Recursos, `C/header/ResourceBar.tsx:28`, `:37`, `:47` | Coins, Sprout, Hammer | Pataca com furo no meio |
| Relógio, `C/header/StageBadge.tsx:24` | Sun, Moon | |
| Salvamento, `C/header/SaveMenu.tsx:34`, `:38`, `:42` | Download, Upload, Trash2 | Manter fácil de reconhecer |
| Som, `C/header/SoundControl.tsx:25` | Volume2, VolumeX | Manter fácil de reconhecer |
| Estágios, `C/progress/StagesPanel.tsx:39`, `:44`, `:48` | ChevronLeft, ChevronRight, ChevronsRight | |
| Pacto, `C/party/AlmanacPanel.tsx:135` | Check, CircleDashed | |
| Ajustes, `C/debug/TuningPanel.tsx:54` | SlidersHorizontal | Só com `?ajustes`: pode ficar |

**Criar:** 3 Oferendas, 4 melhorias, 14 bênçãos, 3 preparos, Promessa e 5 especiais. Hoje são só texto. P 2.

### 7.6 Animações e movimentos

| Clareira | Linha em `src/index.css` | Veredito | P |
|---|---|---|---|
| Número de dano sobe, 0,9 s | 97-135 | Ajustar: some no desenho | 2 |
| Tranco do inimigo, 0,14 s | 138-155 | Manter | |
| Entrada de carimbo, 0,22 s | 158-171 | Manter. É o gesto do jogo | |
| Página que vira, 0,65 s | 175-189 | Manter, só na Rebrota | |
| Carimbo da edição, 0,26 s | 191-193 | Manter | |
| Galho do juazeiro, 0,6 s | 196-198 | Manter | |
| Barras, 0,1 s e 0,16 s | 79-90 | Manter | |

| Mapa | Onde | Veredito | P |
|---|---|---|---|
| Balanço ao andar, 12 quadros | `figurePainter.ts:59`, `:225` | Manter | |
| Flutuar parada | `figurePainter.ts:215` | Manter | |
| Tremor de quem avisa | `mapRenderer.ts:392-396` | Manter, com pose que baste sozinha | 1 |
| Inclinação de quem investe | `mapRenderer.ts:409` | Manter | |
| Clarão de golpe levado | `figureMotion.ts:35` | Manter | |
| Labareda | `figurePainter.ts:119` | Manter | |
| Setas da faixa e enchimento | `dangerLanes.ts:266`, `:295` | Manter: é o relógio do perigo | |
| Marca da Neblina que fecha | `mapRenderer.ts:553-585` | Manter | |
| Número que sobe, aro que abre | `mapEffects.ts:51-58`, `:274` | Ajustar: nunca por cima do perigo | 2 |
| Respingo, pulo do caititu, brasa | `attackDrawing.ts:207`, `:245`, `:282` | Manter o ritmo | |
| Prêmio pago: clarão e 14 faíscas | `mapEffects.ts:292` | Ajustar: carimbo que bate | 3 |
| Redemoinho do Saci girando | `attackDrawing.ts:181` | Ajustar: mais lento | 3 |
| Toco: pulso, prêmio, faíscas | `stumpDrawing.ts:135`, `:212`, `:254` | Ajustar: menos movimento | 2 |
| Botija: pulinhos, luz, rastro | `botijaDrawing.ts:122`, `:169`, `:213` | Ajustar a luz, manter os pulinhos | 2 |
| Mula: tremor, galope, 26 brasas | `muleDrawing.ts:147`, `:121`, `:169` | Manter | |
| Luz do respiro e nome da virada | `forestDrawing.ts:114`, `:141` | Manter, se o mapa ficar de dia | |
| Névoa fechando e fiapos | `forestDrawing.ts:201`, `:225` | Ajustar | 2 |

**Criar:** movimento reduzido no mapa (P 1), encantado que cai (P 2), visagem derrotada, Corpo-Seco vencido, abertura de
janela, troca de aba e troca de tela (P 3).

## 8. Fatos, opiniões e dúvidas

### O que conferi no código antes de repetir

Sorteei 16 das 415 citações de arquivo e linha das partes do `designer-jogo` e da `interface-jogo`. As 16 batem. Refiz
também as contas de contraste dos papéis, a contagem de cores do mapa (136), a de ícones (25) e a de textos
(`text-sm` 70 vezes, `text-xs` 63).

**Corrigi:**

1. A tinta no papel da noite dá 5,8 na Mata Atlântica e 6,3 no Cerrado, e não 5,9 e 6,2 (`partes/interface.md`,
   seção 4). A conclusão não muda.
2. `docs/COMO_TESTAR.md:138` já diz que a linha acompanha a pessoa. Só a última frase ficou incompleta
   (`partes/designer.md`, seção 7, item 10).
3. A aba Expedições: o `testador-jogo` arredondou para 3.250 px. A captura 16 tem 3.265, com as abas.

Não refiz as medidas de tempo, do robô, dos testes que quebram nem as do `testador-gameplay`.

### Opiniões que mais pesam

- Primeiro a leitura: linha de investida com contorno, vida das visagens sem vermelho e bando separado. Depois o papel.
- O chão de papel é a troca que mais une as telas pelo menor custo. Sozinho, ele pode **piorar** a leitura: sobre o
  papel verde, a Neblina cai de 2,5 para 1,4 e o osso do Corpo-Seco de 1,9 para 1,05, sem contar o contorno.
- Cor chapada por criatura não é enfeite. É o que separa o bando.
- Perigo precisa de trama e beira, e não só de vermelho.

### Dúvidas para o CEO

As 11 decisões, com duas opções e uma recomendação cada, estão em `partes/recomendacao.md`. Fora de lá, falta uma: o
cartão "Próximo passo", decidido em 07/12, entra na conta da arte?

### O que a Etapa 3 já respondeu

1. **A figura de uma cor só tem rosto a 53 px?** No caminho 3, sim, com o tom de pele. No 2, o rosto vira um perfil.
2. **A beira clara separa o bando?** Um pouco: de 18% para 24% a 26%. O resto é regra do jogo.
3. **O perigo com trama se lê com o bando por cima?** Sim, também em cinza.
4. **O papel da noite aguenta o vermelho?** Sozinho, não. Com beira de tinta e de papel, sim.

### Perguntas do testador ao CEO

1. Com a tela cheia, você vê a linha da investida no chão ou só o "!"?
2. Já caiu sem perceber que a vida estava no fim?
3. Na sua janela, a faixa da comitiva aparece inteira sem rolar a página?

### O que não foi testado

- Nenhuma proposta. Tudo aqui é sobre o jogo de hoje.
- Gente. Ninguém mediu o que se lê de relance: as medidas são de pixel e de robô.
- Firefox, Safari, toque, zoom, tela 2x e computador com placa de vídeo.
- Botija sendo pega, Corpo-Seco vencido, toco que apaga sozinho e Estouro com a tela cheia: não há captura.
- As figuras com alguém que conheça o folclore. Vale fazer antes da versão para terceiros.

## 9. Como abrir as partes

| Arquivo | O que tem |
|---|---|
| `partes/designer.md` | O que cada coisa precisa comunicar, ordem de importância, tom e respeito ao folclore |
| `partes/interface.md` | Como cada coisa é desenhada, cores no código, limites, custo de 20 mudanças, desempenho |
| `partes/testador-jogo.md` | Tabela das 121 capturas, 13 defeitos com passos |
| `partes/testador-gameplay.md` | Contraste, cinza, daltonismo, tela cheia, avisos, janelas e o método de nota |
| `partes/nota-leitura.md` | Nota das versões do mapa, com os problemas graves de cada uma |
| `partes/custo-caminhos.md` | Custo de cada caminho e a ordem de entrega |
| `partes/recomendacao.md` | O caminho recomendado, o que se perde e as decisões do CEO |
| `comparacao.html` | Os quatro caminhos do mapa, para abrir no navegador |
| `partes/diretor-arte.md` | Manter, ajustar e refazer, com motivo, captura e prioridade |
| `partes/cena-base.json` | A cena do mapa que serve de base para comparar os caminhos da Etapa 3 |
| `capturas/leitura/` | Imagens da análise de leitura |
| `00-base-gdd.md` | Cópia da identidade visual do GDD |
| `PROGRESSO.md` | Onde a rodada está. Comece por ele ao retomar |
