# Onde a leitura falha hoje

Etapa de análise da direção de arte. Escrito pelo `testador-gameplay` em 26/12/2026, sobre o commit `0893e3f`. Nada
do jogo mudou. O Duelo com o Corpo-Seco não entra em nenhuma conta.

**Como ler.** *Medida* saiu de script. *Hipótese*, *opinião* e *dúvida* vêm marcadas. Arquivo sem pasta fica em
`src/components/expedition/`. Não sou uma pessoa: digo o que os pixels mostram, e não o que alguém sente.

## Resposta

A leitura falha em três pontos: a **linha de investida**, que quase não contrasta com o chão e fica coberta pelo bando;
a **pilha de visagens**, que transforma 31 em umas 5 silhuetas no último minuto; e a **vida baixa**, que não dá sinal
perto da figura. Sem cor, quase todo perigo some do chão. A marca da Neblina e as faixas das viradas funcionam.

### As 7 falhas, da mais grave para a menos

| Nº | Falha | Número | Quando |
|---|---|---|---|
| 1 | Linha de investida some no chão e no bando | contraste 1,2; coberta em 46% dos avisos | 20 ou mais na tela |
| 2 | O bando vira uma pilha | 5 silhuetas separadas em 31 | do 3º minuto em diante |
| 3 | Vida baixa sem sinal perto da figura | zero pixels mudam | perto de 7 s por partida |
| 4 | A personagem não se destaca | entre as 3 que mais destoam em 54 a 59% | 26 ou mais na tela |
| 5 | Perigo que só se entende pela cor | 7 de 8 avisos somem em cinza | sempre, para parte das pessoas |
| 6 | Ficar lenta apaga o contorno | contraste de 6,0 para 1,6 | depois da Iara e do Assobio |
| 7 | Janela pequena quebra o fio fino | borda da marca: 69% para 27%; texto de 8 px | 1024 de largura |

- Na 1, "coberta" é menos da metade à vista na maior parte do aviso.
- Na 4, há um momento pior: no Redemoinho, a borda legível do Saci vai de 78% para 33%.

Logo atrás: golpe do Curupira e do Boitatá na cor do perigo, luz do respiro sem folga (contorno de 3,2) e "Chefe do
estágio" em urucum à noite (2,0).

## Como medi

- **Ideia:** desenho a mesma cena **com** e **sem** uma peça, no desenhista do próprio jogo. Os pixels que mudam são a
  peça. Assim não dependo de olhar a imagem.
- **Contraste:** fórmula da WCAG 2, de 1 a 21. Referência: 3 para figura, 4,5 para texto.
- **Borda legível:** em cada ponto do contorno, ou o dentro e o fora têm contraste de 3, ou há uma linha com contraste
  de 3 contra os dois lados. Dou a parte do contorno que passa.
- **Diferença de cor:** CIEDE2000 entre as cores principais. Abaixo de 10, a cor sozinha não separa. Em cinza, uso a
  diferença de claridade (L*, de 0 a 100): abaixo de 15, não separa. Esses dois cortes são escolha minha.
- **Daltonismo:** matrizes de Machado, Oliveira e Fernandes (2009), severidade 1,0, em RGB linear. É simulação, e não
  uma pessoa.
- **Partidas:** robô do projeto, reação de 0,3 s, seeds 500 a 502 e 600 a 606. 24 partidas com 20 minutos de clareira
  (dois mapas, quatro comitivas) e 21 com 1 minuto de clareira (cada inicial sozinho, na Beira).

## 1. Contraste de cada peça com o chão

*Medida.* "Contorno" é o contraste no meio da borda. "%" é quanto da borda passa de 3. Chão embaixo da peça.

| Peça | Grama | Trilha | Árvore | Água |
|---|---|---|---|---|
| Os cinco encantados | 5,7 a 6,0 · 81 a 87% | 6,8 a 7,1 · 92 a 96% | 2,8 a 3,0 · 41 a 52% | 3,3 a 3,4 · 66 a 77% |
| Neblina | 5,8 · 76% | 7,3 · 75% | 2,8 · 40% | 3,3 · 64% |
| Vulto | 6,0 · 100% | 7,8 · 90% | 2,7 · 8% | 3,4 · 85% |
| Assombro | 5,9 · 84% | 7,3 · 86% | 2,6 · 20% | 3,3 · 70% |
| Corpo-Seco | 6,0 · 81% | 7,8 · 80% | 2,8 · 39% | 3,4 · 76% |
| **Qualquer visagem lenta** | **1,6 · 0%** | **2,1 · 0%** | 1,3 · 2 a 5% | 1,2 a 1,5 · 0 a 10% |
| Neblina sumindo | 3,6 · 55% | 4,2 · 58% | 3,2 · 59% | 2,8 · 23% |
| **Linha de investida, começo** | **1,1 · 0%** | **1,1 · 0%** | 1,1 · 3% | 1,0 · 3% |
| **Linha de investida, fim e correndo** | **1,2 · 0%** | **1,2 · 0%** | 1,2 · 5 a 26% | 1,5 · 0% |
| Faixa da Mula | 2,2 · 12% | 2,2 · 8% | 2,2 · 3% | 2,2 · 31% |
| Faixa do Estouro | 2,2 · 35% | 6,0 · 74% | 6,0 · 77% | 6,0 · 76% |
| Marca da Neblina | 4,9 · 69% | 5,3 · 97% | 4,4 · 87% | 3,2 · 69% |
| "!" | 2,9 · 39% | 3,7 · 80% | 2,8 · 32% | 2,0 · 0% |
| Lama | 5,3 · 100% | 6,7 · 100% | não nasce | não nasce |
| Roda do toco | 1,7 · 10% | 2,2 · 9% | 2,2 · 13% | 2,3 · 1% |
| Luz da Botija | 1,1 · 0% | 1,1 · 13% | 1,1 · 12% | 1,1 · 0% |
| Pegada (pacto e laço) | 3,2 · 54 a 58% | 3,5 · 69 a 83% | 3,4 a 4,4 · 60 a 82% | 3,0 a 3,8 · 48 a 68% |
| Golpe do Saci | 3,3 · 53% | 3,9 · 60% | 2,5 · 38% | 2,0 · 18% |
| Golpe do Curupira | 1,8 · 41% | 1,8 · 46% | 1,9 · 10% | 1,5 · 12% |
| Golpe da Iara | 3,7 · 53% | 4,2 · 53% | 2,3 · 25% | 2,5 · 3% |
| Golpe da Caipora | 4,7 · 58% | 6,0 · 63% | 2,0 · 12% | 2,7 · 36% |
| Golpe do Boitatá | 3,7 · 54% | 4,4 · 53% | 2,2 · 16% | 2,4 · 13% |
| Golpe especial | 3,5 · 85% | 4,4 · 92% | 3,9 · 72% | 3,4 · 78% |
| Número do meu golpe | 2,8 · 22% | 2,9 · 35% | 3,6 · 76% | 3,0 · 51% |
| Número crítico | 2,5 · 3% | 2,8 · 15% | 2,4 · 18% | 2,0 · 0% |
| Dano que levei | 2,5 · 0% | 2,8 · 18% | 1,7 · 0% | 1,9 · 0% |
| Barra de vida da visagem | 2,3 · 0% | 2,4 · 0% | 2,1 · 46% | 1,3 · 46% |

O que isso sugere:

- **O contorno de tinta segura quase tudo.** Sozinha na grama ou na trilha, toda figura se lê.
- **A linha de investida é a única peça de perigo sem contorno.** `drawChargeLine` só faz `stroke`
  (`mapRenderer.ts:613-636`), e o resto passa por `strokeOutlined`. Ela depende só da cor.
- **Ficar lenta apaga o contorno junto.** O azul do estado é pintado por cima da figura inteira, inclusive da linha
  escura (`figurePainter.ts:67-71`). O contraste cai de 6 para 1,6.
- **Em cima da árvore, nada passa de 3 com folga.** O contorno escuro some no chão escuro. É a prévia do que aconteceria
  num mapa de noite (seção 5).
- Os números foram medidos 0,16 s depois de nascer, já com 20% de transparência. Eles só perdem contraste a partir daí
  (`mapEffects.ts:251`).

## 2. Em cinza e com daltonismo

*Medida.* Diferença de cor entre as cores principais de cada par. Em cinza, diferença de claridade. **Negrito** não
separa. Imagem: `capturas/leitura/01-cinza-e-daltonismo.jpg`.

| Par | Normal | Cinza | Deuteranopia | Protanopia | Tritanopia |
|---|---|---|---|---|---|
| Linha de investida e grama | 51 | **3** | **7** | 11 | 46 |
| Faixa da Mula cheia e grama | 41 | **3** | **9** | 10 | 43 |
| Faixa da Mula no começo e grama | 48 | 18 | 13 | 24 | 45 |
| Roda do toco e grama | **9** | **10** | **8** | **8** | 11 |
| Roda do toco e faixa cheia (prêmio e perigo) | 48 | **13** | 12 | 18 | 53 |
| Botija e faixa cheia (prêmio e perigo) | 35 | **13** | **8** | 15 | 26 |
| Pegada de pacto e pegada de laço | 37 | **6** | 25 | 39 | **7** |
| Pegada de pacto e grama | 38 | **2** | **8** | **8** | 41 |
| Pegada de pacto e linha de investida | 14 | **2** | **1** | **7** | **7** |
| Golpe do Curupira e faixa cheia | **8** | **8** | **7** | **8** | **4** |
| Golpe do Boitatá e faixa cheia | **9** | **3** | **2** | **6** | **7** |
| Golpe do Curupira e linha de investida | 18 | **9** | **8** | 13 | **9** |
| Crítico meu e dano que levei | 34 | **14** | 10 | 20 | 19 |
| Neblina normal e lenta | 13 | **10** | 11 | **9** | 15 |
| Vulto normal e lento | 30 | 29 | 24 | 27 | 39 |
| Assombro normal e lento | 38 | 23 | 36 | 37 | 45 |
| Vulto e Assombro | 34 | **9** | 37 | 36 | 19 |
| Assombro e lama | 14 | **11** | 11 | **9** | 14 |
| Assombro e Caipora | **8** | **5** | **7** | **8** | **7** |

O que deixa de se distinguir, e o que segura:

- **Perigo contra o chão.** Sem o vermelho, a linha de investida some por completo: não tem contorno, seta escura nem
  textura. A faixa da Mula perde a cor, mas sobram a beira amarela com tinta e as setas claras. É a forma que salva.
- **Prêmio contra perigo.** A cor deixa de separar, a forma ainda separa: roda redonda contra faixa reta, coração
  contra marca. A Botija é o caso fraco, porque a luz dela tem o amarelo da beira das faixas.
- **Pegada de pacto contra pegada de laço.** Mesmo desenho, só muda a cor (`mapRenderer.ts:131-132`). Em cinza e com
  tritanopia, resta o texto de 11 pixels. Aqui a cor é o único sinal da figura.
- **Lenta contra normal.** Também é só cor (`figurePainter.ts:67-71`). Para Vulto e Assombro a claridade ajuda. Para a
  Neblina, que já é clara e azulada, a diferença é fraca em qualquer visão.
- **Golpe próprio contra perigo.** Curupira e Boitatá atiram na cor da faixa cheia **para todo mundo**, não só para quem
  tem daltonismo. Quem separa é o tamanho e o movimento.
- **Limite:** a medida compara a cor principal. Olhos, folhas e orelhas ajudam a separar Assombro e Caipora.

## 3. Tela cheia

Imagem: `capturas/leitura/02-tela-cheia-do-robo.jpg` (duas partidas do robô, aos 293 e 295 s).

**O que conta como separada:** visagem com metade ou mais do corpo à vista e 40% ou mais da borda legível.

### Ao longo da partida

*Medida.* 1.191 quadros de 45 partidas. Um quadro a cada 10 s, e a cada 4 s no último minuto (20 min de clareira). Um a
cada 20 s nas de 1 minuto. "Fila" é o lugar da personagem entre as manchas de cor da tela: 1 é a que mais destoa.

| Momento (20 min de clareira) | Visagens na tela | Separadas | Fila, em cor | Fila, em cinza | Chão livre |
|---|---|---|---|---|---|
| 1º minuto | 6 | 59% | 2 | 2 | 95% |
| 2º | 10 | 43% | 2 | 3 | 94% |
| 3º | 15 | 30% | 2 | 4 | 93% |
| 4º | 21 | 29% | 2 | 4 | 92% |
| 5º | 31 | 20% | 2 | 5 | 92% |

| Visagens na tela | Quadros | Separadas | Personagem entre as 3 que mais destoam |
|---|---|---|---|
| 1 a 9 | 377 | 62% | 89% dos quadros |
| 10 a 19 | 306 | 39% | 68% |
| 20 a 25 | 171 | 28% | 69% |
| 26 a 33 | 194 | 21% | 54% |
| 34 ou mais | 129 | 19% | 59% |

As mesmas contas em cenas fixas:

| Cena | Contam | Metade à vista | Separadas |
|---|---|---|---|
| Montada, 30 visagens | 28 | 12 | 9 |
| Robô, Beira, 293 s, 38 com o Corpo-Seco | 38 | 10 | 8 |
| Robô, Brejo, 295 s, 38 com o Corpo-Seco | 38 | 7 | **0** |

### Onde o olho se perde

- **A tela não enche. O bando empilha.** No último minuto, 92% do chão continua à vista. Mas a mediana é de 5 silhuetas
  separadas em 31. Entre partidas, vai de 8% a 38%.
- **Com 26 ou mais, metade das visagens está 95% tapada por outras.** O Vulto é o pior: na mediana, sobra 1% dele à
  vista. A Neblina, 69%. O Corpo-Seco, 90%.
- **Por que o Vulto some:** corpo escuro com contorno escuro. Dois Vultos encostados viram uma mancha só. A Neblina,
  clara, mostra o contorno mesmo em cima das outras. A forma dos dois é parecida: 81% da silhueta coincide.
- **Lentas pioram.** Com 5 ou mais lentas e 26 na tela, são 13% separadas. Sem lentas, 22%.
- **As barras de vida viram um borrão.** Cada visagem leva a sua, até com a vida cheia (`mapRenderer.ts:417`). Na pilha,
  são riscos vermelhos sobre o corpo de quem está na frente.
- **O vermelho perde o sentido.** Nos dois primeiros minutos, de 73% a 85% do vermelho e do laranja da tela é perigo. No
  último, 31%. O resto é barra de vida, Saci, Boitatá e golpe.

### A personagem

- **Quase nada a tapa:** está 100% à vista na mediana, e 92% ou mais em 9 de cada 10 quadros. O pouco que falta é
  número, efeito e a faixa de cima.
- **Mas ela só se destaca pela cor.** Com 26 ou mais, está entre as três manchas que mais destoam em 54% a 59% dos
  quadros. Em cinza, cai para o 7º a 9º lugar.
- **Por encantado, com 26 ou mais** (40 quadros cada): Boitatá e Curupira se acham melhor (97% e 82% entre as três). A
  Iara é a pior, com 40%, e depois a Caipora, com 50%, e o Saci, com 55%.
- **O Redemoinho apaga o Saci.** Ele fica a 40% (`mapRenderer.ts:481`), a borda legível cai de 78% para 33%, e é nessa
  hora que ele está dentro do bando (imagem 3, embaixo, à esquerda). O mesmo acontece com quem entra depois de uma
  queda (`src/domain/expeditionTeam.ts:174`).

**Limite:** o robô foge em roda, e quem persegue faz fila. Gente pode espalhar mais o bando.

## 4. Momentos de perigo

*Medida.* Avisos das 24 partidas de 20 minutos, sorteados entre 9.121 investidas e 2.664 marcas, e todos os das viradas
que apareceram na tela. Até 8 quadros por aviso, do começo ao fim. "À vista" é a parte do aviso que não está coberta.

| Aviso | Medidos | Tempo | À vista, em média | Coberta* | O que cobre |
|---|---|---|---|---|---|
| **Investida, menos de 20 visagens** | 65 | 0,8 s | 56% | 20% | visagens 28%, personagem 10% |
| **Investida, 20 ou mais** | 155 | 0,8 s | **45%** | **46%** | visagens 39%, personagem 8% |
| **Investida do Corpo-Seco** | 82 | 1,1 s | **49%** | **39%** | visagens 37%, personagem 8% |
| "!" em cima de quem investe | os mesmos | 0,8 e 1,1 s | 94% | 1% | outros sinais |
| Marca da Neblina | 220 | 0,6 s | 92% | 0% | visagens 5% |
| Marcas da Cerração | 88 | 1,0 s | 97% | 0% | quase nada |
| Faixa do Estouro | 16 | 1,1 s | 88% | 0% | visagens 9% |
| Faixa da Mula | 71 | 2,5 s | 81% | 0% | a própria Mula 11%, visagens 4% |

\* Menos da metade à vista na maior parte do aviso.

- **A investida é a falha.** Com 20 ou mais na tela, a linha tem metade à vista por 0,4 s dos 0,8 s (mediana). Em 1 de
  cada 4 avisos, nunca chega à metade. Ela é pintada **antes** das visagens (`mapRenderer.ts:240-241`) e, onde aparece,
  tem contraste de 1,2.
- **Resta o "!".** Ele aparece bem, mas diz quem vai correr, e não para onde. Na pilha, vários "!" juntos não dizem nem
  quem. Imagem: `capturas/leitura/03-momentos-de-perigo.jpg`, no alto à esquerda.
- **São muitas ao mesmo tempo.** No último minuto, 8% do tempo tem 10 avisos de investida ou mais. O pico foi 34.
- **O Corpo-Seco se vê, a linha dele não.** O corpo fica 90% à vista, e ele está dentro da tela em 82% do tempo.
- **Os números quase não atrapalham:** cobrem 0,1% dos avisos. A preocupação da `designer.md` (seção 5) não se confirma
  nas partidas do robô. A ordem das camadas continua errada, mas o peso é pequeno.
- **A faixa da comitiva e a de cima cobrem pouco aviso** (0 a 2%), mas a personagem encosta nelas em 7% do tempo.
- **A marca da Neblina é o modelo a copiar:** por cima das visagens, com beira clara e escura, e forma própria. É o
  aviso com menos tempo e o que melhor se lê.

### Vida baixa

- *Medida:* quando a vida cai de 100% para 15%, mudam **zero** pixels a até 2 ladrilhos da figura. Só muda a barra de 8
  pixels no canto de cima e a da faixa de baixo.
- O robô passou 2,5% do tempo com menos de 25% de vida, perto de 7 s por partida.
- A figura fica vermelha ao levar golpe, com vida cheia ou no fim, então isso não avisa que a vida acabou.

## 5. Noite, luz do respiro e névoa

### Clareira à noite

*Medida*, nos pixels de `capturas/05`, `07` e `08`. O papel vai de `(169, 211, 161)` para `(122, 154, 139)`.

| Contra o papel | Dia | Noite |
|---|---|---|
| Tinta (nomes, figura, vida por extenso) | 10,7 | 5,8 |
| Urucum ("Chefe do estágio", número crítico) | 3,7 | **2,0** |
| Papel claro (parte vazia da barra) | 1,4 | 2,6 |

- **A noite não estraga a figura nem o nome.** Quem falha é o urucum, justo no texto que avisa do chefe.
- **O número do dano some em cima da visagem, de dia e de noite.** Ele é da cor da tinta (`src/index.css:104-107`) e
  nasce sobre a figura, que também é tinta. Só o fio de 3 pixels em volta o desenha. Ver o "28" e o "10" na captura 07.

### Luz baixa do respiro do galo

*Medida.* Véu `#18204e` a 36% (`forestDrawing.ts:48-49`), por cima de chão, visagens e tocos.

| Peça, na grama | Sem a luz baixa | No respiro |
|---|---|---|
| Contorno de Vulto, Neblina e Assombro | 5,8 a 6,0 | 3,1 a 3,2 |
| Contorno das visagens nas partidas (96 respiros) | 5,7 | 3,2 |
| Linha de investida, fim do aviso | 1,2 | 1,2 |

- A personagem fica por cima da luz e vira a mancha que mais destoa (1º lugar na mediana). O respiro cumpre o papel.
- **O contorno já desce para perto do limite de 3.** Não há folga para escurecer mais.
- **O respiro não é calmo.** Quem já estava lá continua investindo: 430 avisos em 576 s de respiro, 45 por minuto. A
  linha nasce por baixo dessa luz (`mapRenderer.ts:240-242`).

### Névoa da Cerração

*Medida*, em 88 quadros com a névoa fechada. Contorno das visagens com metade ou mais à vista:

| Distância da personagem | Contorno | Borda legível |
|---|---|---|
| Até 4 ladrilhos | 5,3 | 50% |
| 4 a 6 | 2,3 | 17% |
| 6 a 8 | 1,4 | 0% |
| Mais de 8 | 1,3 | 0% |

- A névoa esconde de longe, como foi pensada. As marcas ficam 97% à vista, porque são pintadas por cima.
- **Ponto de atenção:** o Vulto investe de até 5 ladrilhos (`src/data/enemyBehaviors.ts:37-71`). Entre 4 e 6, o corpo
  dele já quase não se lê. Sobram o "!" e a linha.

### O mapa, se escurecesse (*hipótese*)

O mapa não tem noite. Simulei o véu do respiro por cima de tudo, em duas forças, na grama:

| Peça | Hoje | Véu a 36% | Véu a 55% |
|---|---|---|---|
| Contorno dos encantados | 6,0 | 3,1 | 2,2 |
| Contorno das visagens | 5,9 | 3,2 | 2,2 |
| Marca da Neblina | 4,9 | 2,9 | 2,1 |
| "!" | 2,9 | 2,2 | 1,7 |
| Golpe do Saci | 3,3 | 2,2 | 1,9 |

- Com véu a 50%, a cena de 38 visagens fica com **zero** silhuetas separadas, e 6 das 7 figuras passam a sumir no
  chão. O vermelho deixa de ser vermelho. Imagem: `capturas/leitura/04-hipotese-de-noite-no-mapa.jpg`.
- **Conta que serve de trava:** para o contorno de tinta manter contraste de 3, o chão precisa ter claridade L* de 42
  ou mais. Para 4,5, L* de 53. A grama de hoje tem 62. A árvore, 27: por isso ela já falha.
- **Sugestão:** noite pela cor do chão, dentro desse limite, e não por véu. Mais escuro que isso, só com contorno claro.

## 6. Tamanho da janela

*Medida* com o jogo aberto em cada largura.

| Janela | Mapa na tela | Escala | Figura | Nome e pegada | Número de dano | Barra da visagem | Fim do mapa |
|---|---|---|---|---|---|---|---|
| 1920, 1366 e 1280 | 952 px | 99% | 52 px | 11 px | 14 px | 4 px | 685 px |
| 1024 | 696 px | 73% | 38 px | **8 px** | 10 px | 2,9 px | 559 px |
| 800 | 772 px | 80% | 42 px | **9 px** | 11 px | 3,2 px | 605 px |

| Borda legível na grama | 100% | 1024 | 800 |
|---|---|---|---|
| Encantados | 84% | 68% | 61 a 68% |
| Personagem, nas partidas com 26 ou mais | 78% | 58% | 60% |
| Marca da Neblina | 69% | **27%** | **29%** |
| Pegada de pacto | 58% | 31% | 34% |
| Vulto | 100% | 91% | 92% |
| Visagens separadas, tela cheia | 16% | 15% | 15% |

- **1024 é a pior largura, e não 800.** Até 1024 o painel fica ao lado do mapa. Em 800 ele desce e o mapa cresce.
- **O que quebra primeiro é o fio fino:** marca da Neblina, pegada e textos. A silhueta grande aguenta.
- **Altura:** o mapa acaba a 685 pixels do topo da página. Janela mais baixa que isso corta a faixa da comitiva, que
  ocupa os últimos 44 (vida, troca e teclas 1, 2 e 3). *Opinião:* num notebook de 1366 x 768, a janela do navegador
  costuma ter menos que isso, por causa das abas e da barra do sistema. Vale conferir com o CEO.
- **Limite:** a borda foi medida reduzindo a imagem no canvas. O navegador reduz de um jeito parecido, mas não igual.

## 7. O que os Diários sugerem

Os arquivos originais não estão no repositório. Usei `docs/sonda-24-12.md` e `docs/leitura-26-12.md`.

**Fala do CEO:** pegar o bônus custa muito dano, a tela às vezes fica quase vazia, visagens ficam presas em quinas, e o
chefe seria o desafio maior. **O CEO não disse nada sobre não enxergar algo.**

| O que o Diário mostra | O que pode ter a ver com leitura (*hipótese*) | O que mais explica |
|---|---|---|
| Golpes por minuto: de 13 e 12 para 8 e 5 | Aprendeu a ler os avisos | Nível e comitiva maiores |
| Trocas: 0 e 0, depois 4 e 7 | A faixa da comitiva passou a ser vista | Com um só encantado não há troca |
| Especiais: 2, 8 e 8 em 24/12 | "Especial pronto" fica longe da figura | Partidas de 74 a 85 s |
| O Corpo-Seco chegou 3 vezes e nunca caiu | Nenhuma: ele fica 90% à vista | O golpe vai em quem está perto |
| 14 de 18 bênçãos iguais | Cartão só com texto | A bênção pode ser melhor mesmo |

- **Nenhum número do Diário prova falha de leitura.** Ele não guarda qual perigo acertou, nem quantas visagens havia.
- A partida 2 (dupla, caiu aos 241 s) acabou quando a tela enche e o Corpo-Seco chega. É coincidência de tempo, e
  não causa provada.

## 8. Método de nota para as quatro versões

Mede igual hoje, cordel fiel, cordel com cor chapada e cordel leve. Cópia em `partes/metodo-leitura/` e original em
`/tmp/leitura-metodo/`. A mesma entrada dá sempre a mesma saída (conferido).

### Como rodar

```bash
cp -r <versão>/src <versão>/package.json /tmp/versao-x/     # sempre numa cópia
ln -s /tmp/encantados/jogo/node_modules /tmp/versao-x/node_modules
cd docs/direcao-arte/partes/metodo-leitura
bash montar.sh /tmp/versao-x /tmp/versao-x.js               # põe o interruptor de peças e junta num arquivo
python3 medir.py /tmp/versao-x.js --nome fiel --saida /tmp/nota-fiel     # --sem-noite, se não houver
python3 comparar.py /tmp/nota-hoje /tmp/nota-fiel /tmp/nota-chapada /tmp/nota-leve
python3 ver_como.py entrada.png cinza saida.png             # ou deuteranopia, protanopia, tritanopia
```

- **O que a versão precisa ter:** `window.desenharLeitura(canvas, quadro, efeitos, { ocultar, hora })`, num canvas de
  960 x 576, sem sorteio. Para uma cópia do jogo, `adaptador-hoje.ts` já faz isso. A noite chega em `hora: 'noite'`:
  quem fizer a versão noturna liga a paleta ali.
- **Versão feita fora do jogo** (como `comparacao-fonte/`) pula o `montar.sh`: passe os `.js` dela ao `medir.py`, na
  ordem de carregar. Ela mesma põe `window.desenharLeitura`, e cada estilo é medido numa rodada separada.
- **Se `montar.sh` parar** com "não achei", a versão mudou `mapRenderer.ts`. Ponha à mão o `if (mostra(...))` na peça.
- **Versão que for só imagem parada não entra na nota.** Sem ligar e desligar peças, não há o que medir.
- **Cenas** (`cenas.json`): a montada com 30, a dela com chefe e seis do robô (38 na Beira, 38 no Brejo, 35 com muitas
  linhas, Cerração, Estouro e uma leve com 10, só para foto). Na da Beira, o Saci está no Redemoinho.

### Critérios

"Destaca" quer dizer: metade ou mais da borda com contraste de 3, **ou** cor a 25 ou mais do chão, na grama **e** na
trilha. Em cinza, a "cor" é só claridade. Em daltonismo, vale o pior dos três tipos.

| Critério | Reprova (0) | Atenção (1) | Passa (2) |
|---|---|---|---|
| Achar a personagem | lugar 4 ou pior, ou borda abaixo de 50% | lugar 2 ou 3 | 1º lugar e borda de 70% |
| Ver o perigo | 2 ou mais dos 8 avisos somem | 1 some | nenhum |
| Separar visagem de cenário | 2 ou mais das 7 figuras somem | 1 some | nenhuma |
| Separar visagens entre si | menos de 25% separadas | 25 a 39% | 40% ou mais |
| Prêmio contra perigo | 2 ou mais dos 6 pares se confundem | 1 par | nenhum |
| Ler vida | contraste abaixo de 3 | sem sinal perto | sinal de 150 px ou mais |
| Ver o golpe próprio | 3 ou mais dos 6 golpes falham | 1 ou 2 | nenhum |

O que cada linha mede:

- **Achar a personagem:** o lugar dela na fila das manchas de cor que mais destoam e a borda legível. Mediana das três
  cenas cheias.
- **Ver o perigo:** quais avisos não destacam. São a faixa da Mula (começo e cheia), a do Estouro, a linha (começo,
  fim e correndo), a marca e o "!".
- **Separar visagem de cenário:** quais das quatro visagens, e das três lentas, não destacam.
- **Separar visagens entre si:** a parte separada (seção 3) nas três cenas cheias.
- **Prêmio contra perigo:** pares com diferença de cor abaixo de 10. Roda do toco contra a faixa (começo e cheia) e a
  marca, Botija contra a faixa, pegada contra a linha, e pegada de pacto contra a de laço.
- **Ler vida:** contraste entre a barra cheia e a vazia, e quantos pixels mudam a até 2 ladrilhos da figura quando a
  vida cai para 15%.
- **Ver o golpe próprio:** golpe que não destaca, ou que fica a menos de 15 da cor da faixa cheia ou da linha.

Tira 1 ponto: em "ver o perigo", se menos de 75% dos avisos estão metade à vista. Em "prêmio contra perigo", se menos
da metade do vermelho é perigo.

**Regra de decisão** (*opinião*):

1. Versão que tira 0 em "ver o perigo" ou "achar a personagem", de dia, não segue. O jogo de hoje já
   reprovaria na segunda.
2. Nenhum critério pode ficar pior que hoje, em nenhuma condição.
3. Empate se resolve pela medida entre parênteses, e não pela soma.

### Nota de hoje

A referência para as outras três.

| Critério | Dia | Cinza | Daltonismo |
|---|---|---|---|
| Achar a personagem | 0 (8º lugar, borda 71%) | 0 (27º) | 0 (14º) |
| Ver o perigo | 1 (1 de 8 some, 80% vistos) | 0 (7 de 8) | 0 (7 de 8) |
| Separar visagem de cenário | 2 (0 de 7) | 0 (3 de 7) | 0 (3 de 7) |
| Separar visagens entre si | 0 (16%) | 0 (16%) | 0 (16%) |
| Prêmio contra perigo | 2 (0 de 6 pares) | 0 (2 de 6) | 0 (3 de 6) |
| Ler vida | 1 (contraste 5,2, sinal 0 px) | 1 | 1 |
| Ver o golpe próprio | 1 (2 de 6) | 0 (3 de 6) | 0 (3 de 6) |
| **Soma, de 14** | **7** | **1** | **1** |

À noite não há nota, porque o mapa não tem noite. Com véu a 50% (*hipótese*), a soma seria 2.

**O método reage?** Testei uma versão com contorno de tinta só na linha de investida: "ver o perigo", de dia, foi de 1
para 2, e o resto da nota ficou igual.

**Mudou na Etapa 3** (26/12/2026, ver `nota-leitura.md`, seção 2): o medidor procura a linha do contorno até 5 pixels, e
não 3, e espera as letras carregarem. A soma de hoje continua 7, 1 e 1. Entraram `--bioma` e o `conferir.py`, que testa
o contrato e os defeitos que a nota não pega.

**Limites do método:** cortes escolhidos por mim, e não por norma, fora o contraste de 3. Entre pares, o corte em
cinza é 10, mais brando que o 15 da seção 2, para sobrar diferença entre as versões. Não mede movimento, som,
beleza nem cansaço. Três cenas cheias são poucas para "separar visagens": diferença de menos de 5 pontos é empate.

## 9. O que ficou de fora e o que falta saber

**O que o robô não mostra:** ele joga pelas posições, não pela imagem. Então nenhuma medida aqui diz se alguém
enxergou ou não. Também foge em roda, e isso faz o bando empilhar.

**Não testado**

- Movimento: tremor, pisca e tela correndo não entram. Tudo foi medido em quadro parado.
- Pessoa com daltonismo de verdade. Só simulação.
- Tela de celular, tela 2x, brilho baixo e reflexo.
- Promessa com Cerco e Favo no toco, que chegam a 47 visagens (`interface.md`, seção 6).
- Personagem parada, quem nunca usa especial e quem desiste. Mudam o bando, e não o desenho.
- Bênçãos, janelas e abas da clareira. Só a noite da capa entrou.

**Perguntas ao CEO**

1. Quando você leva uma investida com a tela cheia, chega a ver a linha no chão ou só o "!"?
2. Já caiu sem perceber que a vida estava no fim?
3. Na sua janela, a faixa de baixo (comitiva e troca) aparece inteira sem rolar a página?

**Dúvidas para a equipe**

- `diretor-arte`: o contraste de 3 vale para as quatro versões, também na noite? Se sim, o chão tem piso (L* 42).
- `motor-expedicao`: separar visagens encostadas é regra de movimento, e não arte. Só o desenho não resolve a falha 2.
- `interface-jogo`: vale rodar este método no teste do contorno claro. É a mudança barata que mais pode mexer na 2.

**Para refazer as medidas longas:** scripts em `/tmp/gameplay-leitura/` (`gravar.mts` joga e grava as partidas, `t1.py`
a `t7.py` medem). Podem sumir com o `/tmp`. O método da seção 8 não depende deles.
