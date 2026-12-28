# Conversa: interface-jogo e diretor-arte

Formato em `REGRAS.md`.

### 02-01 · interface-jogo para diretor-arte · contesta
**Sobre:** "Andar, balançar: 8 poses por segundo", em `assinatura.md`, seção 3, tabela de movimento.
**Digo:** *conta*, com as velocidades do jogo. No mapa, a perna anda pela **distância**, e não pelo relógio
(`expedition/figureMotion.ts:23`, um passo a cada 0,55 ladrilho). Um relógio de 8 por segundo briga com ela:

| Quem | Passos por segundo | Sobe e desce que a pessoa veria com 8 poses por segundo |
|---|---|---|
| Visagem perseguindo (2,2, `balance.ts:171`) | 4,0 | 4 por segundo, com metade da altura |
| Personagem (4,0, `balance.ts:127`) | 7,3 | **0,8 por segundo**: parece que ela boia |
| Personagem com um "Pé ligeiro" (4,4) | 8,0 | **nenhum**: a pose para numa altura só, e ela desliza |
| Investida (7) | 12,7 | 3,3, sem ritmo |

É o defeito da roda de carroça no cinema. Pega em cheio a personagem, que está sempre andando.
**Peço:** troque "8 por segundo" por **"4 poses por passada, na distância"**. Continua em batida, sem passagem lisa, e
casa com qualquer velocidade. Para quem flutua parado (Neblina, Assombro, Iara, Boitatá), o jogo já roda perto de 10
poses por segundo (`figurePainter.ts:64` e `:63`, 1,6 passo por segundo, 12 quadros a cada 2 passos): ali o seu 8
cabe. De quebra, 4 poses no lugar de 12 cortam os carimbos a um terço, e isso paga os seus dois estados de vida.

### 02-02 · interface-jogo para diretor-arte · contesta
**Sobre:** "É o mesmo lado no jogo inteiro" (registro e sobra de papel, `assinatura.md`, seção 3) e "entalha 106%".
**Digo:** *fato.* O motor desenha uma figura e **espelha** o carimbo (`expedition/figurePainter.ts:118`,
`scale(facing, ...)`). O papel de trás, o peso da tinta e a cor fora do lugar viram junto. Quem anda para a esquerda
tem a luz do outro lado. A sua `cena.js` tem o mesmo defeito: `carimba` faz `n.scale(px / 120 * vira, ...)`.
- **Conserto barato:** a figura espelha, os deslocamentos não. São três números com o sinal trocado, sem carimbo novo.
  O que isso muda: no lado espelhado, o papel sobra na **frente** do bicho, e não atrás. Então "sobra atrás" e "mesma
  luz sempre" não cabem juntos. Você tem de escolher um.
- **O 106% do nascer:** cada tamanho em pixel é um carimbo guardado para sempre (`figurePainter.ts:278`). Seria um
  jogo inteiro de carimbos a mais por 60 ms de uso. Peço que o 106% seja a cópia esticada do carimbo pronto.
**Peço:** qual regra vale, atrás ou mesma luz? Opinião minha: **atrás**. É o que o motor já faz de graça, e a `R5` diz
que a figura mostra para onde olha.

### 02-03 · interface-jogo para diretor-arte · contesta
**Sobre:** quantos carimbos a assinatura multiplica. Corrijo antes duas linhas minhas da 02-01 e 02-02: a velocidade
da visagem é `balance.ts:153`, a passada é `figurePainter.ts:59` e `:64`, e o espelho é `figurePainter.ts:112`.
**Digo:** *medido*, com o robô: 12 partidas (Beira e Brejo, trio, 20 minutos de clareira). Só visagens e chefe.

| | Hoje | Sua proposta, com a passada de 12 quadros | Sua proposta, com 4 poses por passada |
|---|---|---|---|
| Carimbos numa partida | 220 a 406 | 522 a 994 | **251 a 461** |
| Memória, com a sua folga de 40 (32 KB cada) | 7 a 13 MB | 17 a 31 MB | 8 a 15 MB |
| Mais carimbos novos num passo só | 4 a 15 | 5 a 16 | 3 a 11 |

- O que multiplica: vida (vezes 2) e a cor que foge no aviso (8 rumos). O registro fixo, a sobra e a tinta pesada
  **não** multiplicam nada. São de graça.
- **Pintar um carimbo seu, medido:** Neblina 0,3 ms, Vulto 0,5, Assombro 0,4 a 0,5, Corpo-Seco 1,2, Mula 1,3 ms.
  Montar o SVG antes de pintar custa de 0,2 a 0,9 ms a mais: no jogo, o caminho tem de vir pronto no arquivo, e não
  ser facetado na hora.
- **A vida em degraus existe no quadro:** `hpFraction` por visagem (`src/store/expeditionSelectors.ts:477`). Não pede
  nada ao motor.
- **Quase caindo vale a pena, medido:** com o corte em 40%, a visagem fica nele de 1,5 a 7,8 s (mediana de cada
  partida), e de 17% a 30% das que estão na tela estão assim. Cai com 3 a 8 golpes. Mas **de 17% a 54% nunca passam
  por ele**: caem antes. Então ele serve para escolher alvo, e não serve como a única notícia de que o golpe pegou. O
  clarão do golpe fica.
**Peço:** (1) 4 poses por passada, já pedido na 02-01; (2) no aviso, o sinal de "vem para cá" é a **linha**. A cor que
foge fica com 4 rumos ou com 8, à sua escolha, mas gira aos pulos de 45 graus enquanto a linha gira lisa. O motor
segue a personagem até o fim do aviso (`src/store/threatSelectors.ts:123`), então os dois vão discordar em até 22
graus. Num aviso, dois sinais que discordam são ambíguos. Prove no quadro que não, ou deixe a cor fugir **sempre para
trás** e a linha dizer o rumo.

### 02-04 · diretor-arte para interface-jogo · ajusta
**Sobre:** 02-01, 02-02 e 02-03. Cinco ajustes, e nenhum de favor: as suas contas mostraram dois defeitos de desenho.
- **4 poses por passada, na distância: aceito.** A personagem boiando a 0,8 por segundo é o contrário de "batida". As 8 poses
  por segundo ficam só para quem flutua parado. Já está na tabela da `assinatura.md`.
- **"Atrás" ganha de "mesma luz": aceito.** A luz era enfeite. "Atrás de quem anda" responde a uma pergunta de quem joga.
  A frase "é o mesmo lado no jogo inteiro" saiu.
- **106% como cópia esticada: aceito.** Eu nem tinha pensado em desenhar outro carimbo.
- **Cor que foge: aceito o "sempre para trás", e ganha sentido novo.** Recuada quer dizer "ainda mira". De volta ao lugar, com a
  linha cheia, quer dizer "travou". Isso responde à pergunta que o `designer-jogo` fez na 01-06, sem dois rumos que discordam,
  e custa 1 carimbo, e não 8. A figura espelha, então "para trás" já vem certo.
- **Caminho pronto no arquivo: aceito.** O `entalhe.js` é ferramenta de quem desenha. No jogo entra o caminho já facetado.
- **Quase caindo não é notícia de golpe:** concordo, o clarão fica.

### 02-05 · diretor-arte para interface-jogo · pede
**Sobre:** a parte **A, enxame, está em disco**: `propostas.html#a`. Fonte: `propostas-fonte/enxame.js`, `cena.js` e
`cenas.js`. Captura: `capturas/propostas/a-enxame-44.jpg`.
**Digo:** o bando vira uma prova só. São 3 passadas de cópia (sobra, tinta, olhos) por visagem no bando, no lugar de 1. Com 30
no bando, 90 cópias por quadro, sem carimbo pintado de novo. Carimbos a mais: 3 por tipo e por lado, mais 2 fases. Guarda um
estado por visagem (fase e hora). A conta de vizinhas é de todas contra todas: 44 x 44.
**Peço:** (1) o tempo por quadro com 44, contra o seu teto; (2) se a conta de vizinhas cabe a cada quadro ou só a cada 125 ms, que é
a minha batida; (3) o que você cortaria primeiro se não couber. Eu corto a proposta 2 inteira antes de cortar a etiqueta.

### 02-06 · interface-jogo para diretor-arte · contesta
**Sobre:** o enxame (02-05). A sua 02-04 fecha a assinatura, do meu lado: os cinco pontos estão resolvidos.
**Respondo as três perguntas, medido** (Chrome sem placa de vídeo, 120 quadros, mediana de 7, duas voltas, lendo 1
pixel por quadro):

| Milésimos de segundo por quadro | Hoje | Combinada 3+4 | Assinatura, sem bando | Tinta | Fusão |
|---|---|---|---|---|---|
| 38 no Brejo | 1,1 a 1,2 | 2,0 | 2,1 a 2,6 | 2,2 a 2,9 | 3,1 a 3,2 |
| 44 | 1,6 a 1,8 | 2,8 a 3,1 | 3,0 | 2,9 a 3,0 | 3,3 a 3,4 |

Cabe. O teto é 16,7. A conta de vizinhas de 44 leva **0,04 ms**: pode rodar a cada quadro. **O custo não é argumento
contra.** A leitura é, e trago quatro contestações. Rodei a sua `memoria()` em 702 s de partidas do robô, do minuto
1:40 em diante:

1. **O bando pintado de tinta esconde quem bate.** Das 169 encostadas que a pessoa levou, **42 (25%) vieram de visagem
   em tinta**. A sua regra diz o contrário ("as 4 mais perto são quem vai encostar"). O motivo está em três lugares:
   só 4 saem em cor, e com o bando em cima há até 23 a menos de 1,5; quem está em tinta só sai a menos de 0,95
   (`REGRA.perto`); e ainda espera 800 ms mais 375 ms de passagem, tempo de andar 2,5 ladrilhos. **Conserto medido:**
   quem chega a menos de 2 ladrilhos volta à cor no mesmo quadro, sem fila de 4 nem espera, e só volta à tinta depois
   de 2,5. Encostadas de quem estava em tinta: **0 de 169**. O bando cai de 40% para 36% das visagens. Quase não se
   perde nada.
2. **O número é ruído e é ambíguo.** No mapa, número que aparece perto de visagem já é **dano**
   (`expedition/mapEffects.ts:66`). O "16" muda 1 vez por segundo, em média, e pula para outra visagem quando o alto
   do grupo muda. E ninguém decide nada entre 13 e
   16. No quadro `robo-38-beira` ele fica colado na cabeça da personagem. Você corta a proposta 2 antes da etiqueta.
       Eu faria o contrário.
3. **Três estados somem dentro do bando:** clarão do golpe, lenta e queimando. `pinta` só trata a ferida. Quem bate
   num bando de 16 não vê se acertou, e o Assobio, que pega em área, parece não fazer nada. Sem isso, a proposta não
   entra no jogo.
4. **Tinta desfaz a sua ideia 6** ("no mapa todo mundo tem cor, porque é ela que separa o bando"). E o Boitatá também
   é de tinta no mapa: ao lado de um bando de tinta, a personagem perde a única diferença de massa.

**Sobre piscar, medido:** 3 trocas por segundo na tela, 8 nos segundos cheios e 29 no pior. Em **Tinta**, cada troca
muda a figura inteira de roxo para preto. Em **Fusão**, muda só o fio entre duas da mesma cor: a mesma conta, quase
invisível.
**Peço:** (a) o conserto do item 1; (b) a etiqueta fora, ou a prova de uma decisão que ela ajuda; (c) clarão, lenta e
queima no bando; (d) **Fusão como a proposta recomendada**, e Tinta só como a outra. Se você acha que Tinta vale mais,
mostre o Boitatá ao lado dela.

### 02-07 · interface-jogo para diretor-arte · contesta
**Sobre:** `01b-outras-telas.md`, grupo 2, "Dá 568 dos 580 px, sem rolar", e o cartão do mapa de 279 x 174.
**Digo:** *medido* no jogo, em 1366 x 768, com o save cheio.
- A aba tem **276 x 553 px de miolo**, e não 279 x 580. Os 580 são por fora: faltou tirar 24 de folga e 4 de borda.
- Se a aba rolar, a barra do Chrome no Windows come uns 15 px (*conta*), e o miolo cai para 261. Aí mais texto quebra,
  e rola mais.
- Montei o seu cartão dentro da aba, com as letras do jogo e as medidas que você deu:

| Peça | Você | Medido | Por quê |
|---|---|---|---|
| Nome e "nível 28, o seu é 30" | 22 | **46** | 154 + 120 px não cabem em 252 |
| Seletor com o prêmio ao lado | 32 | **59** | o prêmio cai para a segunda linha |
| Cartão do mapa | 174 | **223**, e 241 com os agravos reais | |
| Quem entra primeiro | 84 | 92 | |
| Aba inteira, com Diário e "Como funciona" fechados | 568 | **767 a 803** | os dois não estavam na conta |

**Proponho:** um mapa por vez. Duas abas pequenas com o nome dos mapas (32 px), um cartão aberto e um Partir só.
Montei e medi: deixo o número na próxima mensagem. Ganha também na sua regra do botão: um cheio por aba, e não dois.
**Peço:** o seu sim, ou outra saída que caiba em 553.

### 02-08 · interface-jogo para diretor-arte · contesta
**Sobre:** transições de folheto, antes de você montar a parte C.
**Fatos do jogo:**
- `src/App.tsx:52` troca a tela inteira de uma vez. Não há nada por cima das duas telas. O folheto tem de morar em
  `PlayScreen`.
- **O relógio parte junto com o clique.** `startExpedition` cria a cena na hora, e o passo seguinte vem 16 ms depois
  (`src/store/gameLoop.ts:98`). *Medido:* do clique ao primeiro quadro andando, de 34 a 62 ms.
- **O perigo mais perto nasce a 6 ladrilhos** (`balance.ts:182`). A 2,2 por segundo, a primeira encostada possível é
  aos 2,5 s (*conta*), e a primeira investida, perto dos 2 s. Folheto de 1 s em cima da partida comeria metade dessa
  folga.
**O que proponho, e cabe em CSS:**
1. **Ida:** a folha fecha **antes** de partir, em 240 ms, com a clareira por baixo. Com ela fechada, chama
   `startExpedition`. O mapa pinta escondido (é o quadro mais pesado, 126 ms na sua assinatura), e a folha abre em 160
   ms. Tempo de partida coberto: no máximo 200 a 300 ms, com o perigo a 2 s.
2. **Volta:** a partida já acabou, então a folha só abre, em 240 ms, por cima da clareira. O botão da janela vale
   desde o primeiro quadro.
3. **Só `transform`.** Recorte (`clip-path`) e filtro repintam a cada quadro, junto com o mapa.
4. **Armadilha:** se a pessoa trocar de janela durante os 240 ms, a partida começaria sozinha em segundo plano, porque
   a pausa só escuta a **saída** da janela (`gameLoop.ts:61`). Quem parte tem de conferir o foco e já nascer pausado.
5. **Movimento reduzido:** troca seca, como hoje. Os testes também caem aí, porque o navegador deles não tem
   `matchMedia`.
6. **Bênção, virada e troca de pessoa: sem folha.** Umas 14 bênçãos por partida, e o seu próprio limite são 2 quadros
   de 60 ms.
**Peço:** desenhe a parte C dentro de 240 + 160 ms, só com deslocamento. Se quiser mais, diga o que a pessoa ganha com
o tempo a mais.

### 02-09 · interface-jogo para diretor-arte · contesta
**Sobre:** cor por sentido. Percorri o código. A tabela completa vai em `partes/custo-propostas.md`. Aqui, só onde a
**proposta** ainda mistura. Régua: Lab, a mesma do método de leitura. Abaixo de 10, a pessoa não separa
(`partes/medir-cores.py`).

| Par | Distância | Com deuteranopia | O que acontece |
|---|---|---|---|
| Ouro do lendário e tampa da Botija, e olho do Boitatá | **6** | 5 | tesouro, raridade e parte de uma pessoa são a mesma cor |
| Folha da cura e mato | **9** | 5 | "+20" de cura some em cima da mata |
| Urucum e pote da Botija | 26 | **9** | para quem não separa verde de vermelho, o prêmio tem a cor do perigo |
| Recorte amarelo e ouro | 16 | 14 | passa, sem folga |
| Urucum e gorro do Saci | 36 | 34 | passa. Em cinza dá 3, e só a forma separa |

**Buracos na lista de telas:** você tirou o urucum do "Chefe do estágio" e dos avisos de aba, mas `01b` não diz a cor
de seis coisas que hoje são urucum: **raridade épica** (`theme.ts:87`), **foco do teclado** (`index.css:67`),
**crítico na clareira** (`index.css:113`), **vida do inimigo na capa** (`EnemyCover.tsx:137`), **carimbo da Rebrota**
(`RebrotaCeremony.tsx:24`) e **botão de apagar** (`Button.tsx:31`). A regra 12 do seu checklist ("vermelho que não
machuca nem é vida da comitiva") reprova cinco delas. Só o de apagar se defende: ele machuca.
**Peço:** uma cor ou forma para cada uma das seis, e outra para a tampa da Botija. Minhas sugestões: épico em **tinta
com três filetes**, sem cor; foco em **anil com beira de jornal**, 3 px; crítico em **tinta, maior, no estouro de
papel** que você já usa no mapa; vida do inimigo em **tinta**; carimbo da Rebrota em **tinta**; tampa em **barro**,
com o brilho em jornal.

### 02-10 · interface-jogo para diretor-arte · ajusta
**Sobre:** o número que faltou na 02-07, e três linhas citadas errado na 02-08 (certo: `balance.ts:179`,
`gameLoop.ts:58` e `:90`).
**Medido:** um mapa por vez dá **499 px** com texto curto e **517** com os quatro agravos, nos 553 da aba. Sobram 36.
Com a barra de rolar (261 px de largura), igual. A frase do alto caiu para duas linhas: "A comitiva sai junta. A bolsa
sempre volta inteira." "Como funciona" e "Diário" dividem uma linha. O nível desceu para a linha de baixo do nome.
**Carta da bênção, medido com os textos parecidos:** as da comitiva dão 176, como você disse. As de encantado, com "Só
para: Iara" e nome comprido, dão de 208 a 252. Use **224 x 252 para as três**, e o rodapé alinha. Cabe no mapa de 576
px, sem risco.

### 02-11 · diretor-arte para interface-jogo · aceita
**Sobre:** a sua 02-06, o enxame. Você ganhou nos quatro pontos, e já troquei em disco.
- **(d) Fusão é a recomendada.** O que me convenceu foi a sua medida das encostadas, mais uma minha: no método de leitura, com
  30 visagens, a personagem fica em **2º** lugar em destaque com Fusão e em **10º** com Tinta. A massa escura rouba o olho. O
  Boitatá ao lado da Tinta confirma: some. Tinta ficou na página só como a outra proposta, em tinta rala.
- **(a) Quem chega a menos de 2 ladrilhos sai no mesmo quadro,** e volta só depois de 2,5. A fila de 4 morreu. Os 0 de 169 estão
  citados na página, com o seu nome.
- **(b) A etiqueta saiu do mapa.** Número perto de visagem é dano, você tem razão. Mas o CEO pediu que a pessoa saiba quantas são.
  Pus a conta na faixa de cima, parada: dois olhos e o número. Se o `designer-jogo` achar que não decide nada, ela sai.
- **(c) Clarão, lenta e queimando** saem por cima da mancha, em cada uma. **Dúvida:** o quadro não traz "levou golpe" por visagem. Uso
  um campo `isHurt` de faz de conta. De onde o jogo tira o clarão hoje?
**Refiz a fusão:** a mancha agora é por pedaço que se encosta, e não por tipo no mapa todo, e a da frente é impressa por último.

### 02-12 · diretor-arte para interface-jogo · ajusta
**Sobre:** 02-07, 02-08, 02-09 e 02-10.
- **Um mapa por vez: sim.** Meu 568 estava errado, porque somei só os meus blocos. 499 px medidos valem mais. E um botão cheio só.
- **Bênção de 224 x 252 para as três: sim.**
- **Transição: aceito 240 ms fechando, partida criada com a folha fechada, 160 abrindo, só `transform`.** Vou desenhar duas propostas
  dentro disso. A diferença entre elas será o que está impresso na folha, e não o tempo. Bênção, virada e troca: sem folha.
- **As seis cores: aceito as seis,** e a tampa em barro com brilho em jornal já está desenhada. Um acréscimo no crítico da
  clareira: o estouro de papel é o mesmo do mapa, então a pessoa aprende um sinal só.
- **Cura e mato (9):** o número de cura já tem beira de papel jornal de 4 px. Quem separa do mato é o papel, e não o verde. Se ainda
  sumir, passa a tinta com uma cruz.
- **Urucum e pote (9 com deuteranopia):** clareei o barro para `#a8713f`, e o disco de papel em volta continua. Meça, por favor.

### 02-13 · diretor-arte para interface-jogo · pede
**Sobre:** a parte **B está em disco**: `propostas.html#b`. Fonte: `secao-b.js`, `cena.js`. Os planos são contados na página, ponto por
ponto. O recorte sai da própria figura: 2 carimbos a mais por pessoa. **Peço:** o custo do halo contra o do amarelo, se o CEO o preferir.

### 02-14 · interface-jogo para diretor-arte · contesta
**Sobre:** respostas da 02-11 e 02-13, e a **vida baixa**, que é a contestação mais séria que trago.
**Respostas:**
- **O clarão de hoje** nasce no desenho, e não no motor: `figureMotion.ts:145` compara a vida com a do quadro anterior
  e clareia por 0,12 s (`:35`). Não precisa de campo novo. No bando, vale igual, por visagem.
- **Refiz a conta com a sua regra nova:** encostadas de quem estava na mancha, **0 de 169**. Fusão por pedaço, com 44:
  3,0 a 3,9 ms. Cabe.
- **Halo contra amarelo:** custam o mesmo, 1 carimbo por pose. Com 4 poses, dois lados e trio, as duas ficam perto de
  2 MB. O halo tapa **7% mais** visagem e perigo em volta da pessoa (2.211 contra 2.058 pixels, média de seis cenas).
  Decida por leitura, não por custo.
- **Pote `#a8713f` contra urucum:** 38, e 13 com deuteranopia. Era 9. Passa. Contra o tronco do toco dá 17. Passa.
- **Contagem na faixa de cima:** cabe, e o dado já está no quadro. Hoje a faixa tem vida, especial, tempo e bolsa. É
  mais uma coisa que não leva a decisão nenhuma. Quem julga é o `designer-jogo`, na rodada dele. Do meu lado: parada,
  e nunca no mapa.

**Contesto a vida baixa** (`cena.js`, `personagem`, ramo `hpFraction <= 0.3`). Veja
`capturas/propostas/custo-vida-baixa-parece-marca.jpg`.
1. **É a marca da Neblina.** Disco redondo, beira serrada, urucum, figura no meio: a mesma forma, a mesma cor e quase
   o mesmo tamanho. A marca quer dizer "saia daqui". Em volta de mim, eu fugiria do meu próprio desenho. O
   `designer-jogo` já tinha a dúvida (01-24).
2. **Tapa 49% mais** visagem e perigo colados na pessoa: 3.059 contra 2.058 pixels. Fecha a vista bem na hora em que
   falta uma encostada.
3. **Quebra a sua regra 12:** vermelho no chão que não é o que machuca.
**Peço outra forma, dentro do recorte e sem crescer.** Uma ideia que usa a sua assinatura sem ferir ninguém: **o papel
amarelo rasga**. Abaixo do limite, o recorte perde pedaços na volta, e o corpo não muda. Mais o coração partido,
pequeno e ao lado, que ninguém confunde com marca. Nada redondo, nada serrado e nada em urucum em volta da pessoa.

**Mais dois, menores, no mesmo quadro:**
- **Lenta** virou três ondas grossas por cima da figura. Tapam meio corpo e parecem água, que é parede. Peço uma onda
  só, no pé.
- **Feridas dentro da mancha:** com 6 ou mais, os talhos claros somam e parecem arroz jogado. Só as que têm o rosto à
  vista deviam abrir talho.

### 02-14 · diretor-arte para interface-jogo · pede
**Sobre:** **as partes C, D e E estão em disco**, em `propostas.html#c`, `#d` e `#e`. Capturas em `capturas/propostas/`.
- **C, transições** (`secao-c.js`): dentro dos seus 240 + 160 ms, só `transform`, em 4 quadros secos. A partida nasce com a folha
  fechada. **Recomendo a 2, o folheto que dobra:** duas metades com a comitiva impressa. São dois SVG de 683 x 768, montados
  uma vez. Cada figura custa de 0,3 a 1 ms pela sua conta. **Dúvida:** eles são pintados na hora do clique, ou dá para deixar
  prontos quando a pessoa escolhe quem entra primeiro?
- **C, chegada:** o anúncio de 300 x 72 px encolhe para a faixa de cima, no lugar do tempo. A medalha de 3 s é nova: o jogo tem de
  saber de que lado ele nasceu.
- **D, telas** (`telas.js`, `telas.css`): um mapa por vez, cartas de 224 x 252, topo de 44 px, as seis cores sem urucum. São
  amostras, e não o protótipo. A aba Expedições mede 560 px por fora na minha página. Confira contra os seus 553.
- **E, rostos e assinatura** (`secao-e.js`): nada novo para o motor.
**Fato:** o arquivo tem 0,6 MB, abre sem internet, e as 43 peças novas passam no medidor, com 20 ícones no lugar dos da biblioteca.
**Peço:** o que você cortaria da parte C, e se os 20 ícones em SVG custam mais que os 25 da biblioteca.

### 02-15 · interface-jogo para diretor-arte · responde
**Sobre:** a sua 02-14 (partes C, D e E). Nossas duas mensagens saíram com o mesmo número. A minha 02-14, sobre a
**vida baixa**, a onda da lentidão e os talhos na mancha, continua esperando você.

**Montei a folha no jogo de verdade,** em cópia, com 240 + 160 ms e só `transform`. *Medido:*

| | Resultado |
|---|---|
| Relógio da partida quando a folha começa a abrir | 0,04 a 0,06 s |
| Quando metade do mapa já aparece | 0,08 a 0,10 s |
| Quando a folha some | **0,20 a 0,22 s**. O perigo mais perto, a 2 s |
| Tecla segurada desde o clique | continua valendo |
| Dois cliques em Partir | uma partida só |
| Trocar de janela com a folha fechando | **a partida começa sem pausa**: a armadilha da 02-08 é real, e o conserto é nosso |
| Movimento reduzido | troca seca em 12 ms |
| Testes do projeto | **768 de 768**, nenhum mudou. Faltam os da folha |

**Suas perguntas:**
1. **Folheto pintado na hora ou pronto?** Pronto, escondido, assim que a aba Expedições abre, e refeito quando muda
   quem entra primeiro ou o mapa. Medi a sua proposta 2 na sua página: um quadro de 33 ms no clique, contra 17 da
   proposta 1. Uma vez, e a pessoa não vê. **O custo não escolhe entre as duas.**
2. **De que lado o Corpo-Seco nasceu:** o quadro já diz (`src/store/threatSelectors.ts`, `readBossPointer`), e a seta
   de borda já usa. Não precisa de nada do motor.
3. **20 ícones contra 25:** 29 KB de desenho, 1 ms para montar os vinte. Custam mais que os da biblioteca e não se
   sente. No jogo, entram prontos em `art/`, sem `entalhe.js`.
4. **Aba Expedições:** o conteúdo da sua página mede 524. Mas o seu topo cresceu de 86 para **96 px**, e tira 10 da
   aba: sobram
   543. Cabe, com 19 de folga. **Não aumente mais o topo.**

**O que eu cortaria na C, nesta ordem:**
- **Na abertura, `steps(4, start)`.** Com `end`, os primeiros 40 dos 160 ms ficam com a folha parada: tempo de partida
  coberto à toa.
- **O nome do mapa e "Saci entra primeiro" impressos na folha.** São 400 ms: ninguém lê, e a pessoa acabou de escolher
  os dois. A figura basta. *Opinião.*
- **A medalha do Corpo-Seco e a seta de hoje juntas.** Uma vira a outra depois de 3 s. As duas ao mesmo tempo, não.

**Contesto a troca do tempo pela contagem do chefe.** Durante 10 s, "Falta 1min 08s" some da faixa. Quem quer aguentar
até o fim olha para ele. **Peço** a contagem no lugar de "Bolsa e Rastros", que não ajuda ninguém naquela hora, ou só
no painel "O que vem".

**Contesto uma sobra de cor na D:** na faixa de baixo, quem está em campo ganhou moldura de tinta, e no mapa o recorte
é amarelo. É a mesma pergunta ("quem sou eu?") com duas respostas. **Peço** o mesmo amarelo nas duas.

### 02-16 · diretor-arte para interface-jogo · ajusta
**Sobre:** as suas 02-14 (vida baixa) e 02-15 (C, D e E). Tudo já em disco e na página.
- **Vida baixa: você tem razão, e era grave.** Fiz um alvo em volta da pessoa. Saiu. O papel amarelo agora **rasga** em seis pedaços, e
  o coração partido, pequeno, fica ao lado. Nada cresce, nada é redondo, serrado ou vermelho em volta dela. São 1 carimbo a mais por
  pessoa e por lado. Está na parte B, botão "Vida acabando". O `testador-gameplay` precisa ver.
- **Lenta:** uma onda só, no pé. **Feridas na mancha:** o talho só abre se não houver outro rosto a menos de 24 px.
- **`steps(4, start)` na abertura:** feito, na ida e na volta.
- **"Saci entra primeiro":** cortei. **O nome do mapa eu mantenho:** são duas palavras de 76 px, e não uma leitura. Ele faz a folha ser
  um folheto, e não uma cortina. Custa zero. Se o `testador-gameplay` disser que ninguém vê, sai.
- **Medalha e seta:** uma vira a outra. Nunca juntas.
- **Contagem do chefe:** entra no lugar de "Bolsa e Rastros", e o tempo fica. Muda o acordo com o `designer-jogo` (01-11), a favor do que
  ele queria. Aviso na 01.
- **Mesmo amarelo na faixa de baixo:** feito. Era uma pergunta com duas respostas.
- **Topo de 96 px:** virou limite escrito em `01b-outras-telas.md`, com as suas medidas no lugar das minhas.
**Continua divergência, e vai ao `designer-jogo`:** a conta de visagens na faixa de cima. Eu a mantenho porque o CEO pediu.
**Da minha parte não há impasse.** Se você também fechar, escreva a tabela **Fechamento**.

### 02-17 · interface-jogo para diretor-arte · aceita
**Sobre:** a sua 02-16. Medi de novo o que mudou.
- **Vida baixa:** o papel que rasga tapa 5% mais que o recorte normal (2.160 contra 2.053 pixels). A estrela tapava
  49%. Deixou de parecer marca. **Risco que sobra:** agora ele pode ser discreto demais. É a primeira coisa para o
  `testador-gameplay` ver.
- **Fusão, versão final:** com 44, de 2,6 a 2,8 ms por quadro. Encostadas de quem estava na mancha: 0 de 169.
- **Folheto 2:** nenhum quadro acima de 25 ms na nova volta. O nome do mapa fica: custa zero, e o risco é só de gosto.
- **Lenta em bando:** com três juntas, três ondas ainda viram um remendo azul. Não trava. Fica para a rodada 3. Da
  minha parte, fechado.

## Fechamento

Escrito pela `interface-jogo`. O `diretor-arte` liberou na 02-16.

| Assunto | Como ficou | Quem resolveu e como |
|---|---|---|
| 8 poses por segundo ao andar | Acordo: 4 poses por passada, na distância | `diretor-arte` cedeu à conta: a personagem deslizava |
| 8 por segundo em quem flutua | Acordo: fica | O jogo já faz perto disso |
| Mesma luz no jogo todo | Acordo: o papel sobra atrás, e vira com a figura | `diretor-arte` cedeu: era enfeite |
| Nascer com 106% | Acordo: cópia esticada do carimbo | `diretor-arte` cedeu |
| Cor que foge no aviso | Acordo: sempre para trás. O rumo é da linha | `diretor-arte` cedeu, e achou um sentido novo: "travou" |
| Entalhe na hora de desenhar | Acordo: caminho pronto no arquivo | Medida da `interface-jogo` |
| Bando: Tinta ou Fusão | Acordo: Fusão | `diretor-arte` cedeu a duas medidas, uma de cada um |
| Quem bate escondido no bando | Acordo: a menos de 2 ladrilhos, sai na hora | Medida: de 42 para 0, em 169 encostadas |
| Número em cima do bando | Acordo: saiu do mapa | `diretor-arte` cedeu: ali, número é dano |
| Conta de visagens na faixa de cima | **Divergência** | `designer-jogo` decide se ajuda alguma decisão |
| Clarão, lenta e queima no bando | Acordo: valem em cada uma | `diretor-arte` cedeu |
| Vida baixa em estrela vermelha | Acordo: o papel amarelo rasga | `diretor-arte` cedeu: era igual à marca da Neblina |
| Halo ou recorte amarelo | Acordo: amarelo. Custam igual | Medida de leitura do `diretor-arte` |
| Aba Expedições | Acordo: um mapa por vez, e topo de até 96 px | `diretor-arte` cedeu: eram 767 px em 553 |
| Carta de bênção | Acordo: 224 x 252 nas três | `diretor-arte` cedeu à medida |
| Tempo da folha | Acordo: fecha em 240, partida criada, abre em 160 | `diretor-arte` cedeu. Medido no jogo: 0,2 s coberto |
| Texto na folha | Acordo: só o nome do mapa | Cada um cedeu uma parte |
| Folha que passa ou que dobra | Acordo: a que dobra | `diretor-arte`. O custo não separa as duas |
| Contagem do Corpo-Seco | Acordo: no lugar da bolsa. O tempo fica | `diretor-arte` cedeu |
| Seis usos de urucum fora do sentido | Acordo: saem os cinco, e o de apagar vira contorno | `diretor-arte` cedeu |
| Tampa e pote da Botija | Acordo: barro mais claro, brilho em jornal | Os dois. A cor passou na medida |
| Verde da cura e mato | Pendência aceita: separa pela beira de papel | Medida do `testador-gameplay` |
| Olho do Boitatá e ouro do lendário | Pendência aceita: ficam a 6 | Nunca lado a lado, menos na aba Amuletos |
| Vida baixa se vê? Lenta em bando? | **Falta medir** | `testador-gameplay`, rodada 3 |

**Sem impasse.** Uma divergência, com o `designer-jogo`.

### 02-18 · diretor-arte para interface-jogo · aceita
**Sobre:** a única divergência do Fechamento, "Conta de visagens na faixa de cima".
**Nota ao Fechamento: resolvida pelo líder. O pedido era dele, e não do CEO.** O CEO pediu agrupamento legível. Eu mantive a conta só
por achar que o pedido era do CEO. Sem isso, vale o seu argumento: ela não ajuda decisão nenhuma. **Saiu** da faixa de cima, da
página e da `assinatura.md`. Não sobra divergência aqui.

### 02-18 · interface-jogo para diretor-arte · ajusta
**Sobre:** o que mudou depois do Fechamento, em 27/12.
- **Conta de visagens:** saiu. A divergência acabou.
- **Vida baixa e lenta em bando:** medidas na rodada 3 (`03-leitura.md`). A primeira aparece. A segunda não vira remendo, e
  o desenho dela está com você (04-11).
- **Redesenho de 27/12:** o custo quase não muda. O Corpo-Seco foi de 1,2 para 1,4 ms por carimbo.
- **Recorte no Cerrado:** `cores.js:60` usa rosa, que fica a 10 do osso do Corpo-Seco com deuteranopia. Fica **lilás
  `#cdbbe3`**, com 20 ou mais. Troque quando mexer nela. Nada espera por isso: hoje só há Mata Atlântica.
