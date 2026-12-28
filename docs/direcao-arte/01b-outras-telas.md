# As outras telas

Etapa 2B, 26/12/2026, a quatro mãos: `designer-jogo` escreve **Intenção**, `diretor-arte` escreve **Composição**. A
conversa inteira está em `dialogo/01-telas.md`. Nada do jogo mudou.

**Como ler.** Número entre parênteses é captura, em `capturas/`. Caminho sem pasta fica em `src/components/`. **Fato**
tem linha ou captura. **Opinião** e **dúvida** estão marcadas. O inventário completo está em `01-diagnostico.md`.

## Grupo 1. Clareira

### Intenção (designer-jogo)

| Tela | Quer saber | 1º | 2º | 3º |
|---|---|---|---|---|
| Capa | Quem está ali? | Figura e nome | Vida | Marcas até o chefe |
| Capa do chefe | Dá tempo? | Tempo que falta | Vida dele | Nome, "Chefe" |
| Barras de ataque | Minha comitiva bate? | Figura | Barra | Nome |
| O que aconteceu | Veio algo raro? | Amuleto, Rastro, Oferenda | Estágio, nível | Derrotas |

| Tela | Ação | Tom | Emoção | Veredito |
|---|---|---|---|---|
| Capa | Olhar | Assombro com graça | Inimigo novo carimba | MANTER (03, 07) |
| Capa do chefe | Torcer | Aperto sem susto | Vencer no fim do tempo | AJUSTAR (05) |
| Barras de ataque | Olhar | Trabalho em mutirão | Crítico | MANTER (03) |
| O que aconteceu | Ler | Notícia de feira | Achado raro | AJUSTAR (03) |

- **Fato:** no chefe, a barra do tempo tem 8 px e a da vida 16 (`arena/EnemyCover.tsx:155` e `:137`, classes `h-2` e
  `h-4`). O tempo decide a luta e pesa metade.
- **Fato:** com o chefe em campo, as dez marcas ficam cheias e a frase diz "10 de 10 visagens até o chefe" (27). Não
  informa nada. O "6 de 10" da captura 05 vem de um jogo salvo montado para a foto, e não acontece jogando: o chefe só
  entra com a conta fechada (`src/domain/simulation.ts:302` e `src/domain/actions.ts:170`).
- **Fato:** se o chefe escapa, a conta volta a zero (`src/domain/simulation.ts:342`), e a capa não diz isso.
- **Fato:** o registro mostra duas linhas e meia, e linhas de derrota ocupam o lugar do achado (03, 14).
- **Fato:** o juazeiro não aparece na clareira. Ele só existe dentro da aba Juazeiro (12).
- **Opinião:** a capa é para ver de longe, com a aba aberta ao lado. Quem olha por 1 segundo precisa de duas
  respostas: "está andando" e "travou no chefe".
- **O que não pode sumir:** nome do inimigo, vida em barra, quanto falta para o chefe.
- **O que pode recuar:** "Vida: 82 de 82" por extenso, a origem (Vento, Mata, Fogo) e cada derrota comum.

### Composição (diretor-arte):

| Tela | Como a ordem vira desenho | Manter | Ajustar | Refazer |
|---|---|---|---|---|
| Capa | Figura de 160 px no centro. Nome logo abaixo, em Bowlby 30. Vida em barra de 16 px. Marcas de 10 px no pé | Papel do bioma, tinta, borda de 4 px, carimbo do inimigo novo | Número de dano sai de cima do rosto: nasce ao lado, no papel vazio. "Vida: 82 de 82" cai para 12 px | A figura perde madeira junto com a vida: 0, 1, 3 e 5 talhos, nunca no rosto. Inteira, a barra é lisa. No mapa são só dois estados: inteira e quase caindo (01-23) |
| Capa do chefe | "16 s para o chefe escapar" no alto da capa: o 16 em Bowlby 32, o resto em 14. Barra de 16 px, larga como a da vida (384 px) | Altura da capa, figura no centro | "Chefe do estágio" sai do urucum e vira carimbo de tinta no lugar das marcas | |
| Barras de ataque | Retrato de 40 px, nome em cima da barra, sem a origem escrita | Três colunas, barra com borda de tinta | A origem vira o corte: arco, onda, folha partida ou língua de fogo | Figura inteira por retrato |
| O que aconteceu | Linha 1: só amuleto, Rastro e pacto, com figura de 24 px e letra 16. Linha 2: Oferenda, estágio e nível, 14. Linha 3: derrotas somadas | Altura do painel | A linha 1 só troca por outro amuleto, Rastro ou pacto | Lista que empurra |

- **Papel, tinta e corte:** papel do bioma na capa e jornal nos outros. A maior mancha preta é sempre a figura.
- **O juazeiro não vai para a capa.** Entra com 32 px no cabeçalho, como ícone de Raízes. A edição fica ao lado do nome
  do jogo (01-07).
- **Chefe que escapa:** no lugar do carimbo, até cair a primeira visagem, "O chefe escapou. Junte mais 10 visagens."
- **A barra do chefe fica,** mesmo com os talhos: é a luta que se mede (01-06).
- **Chefe:** o tempo perde o fundo cheio da direita para a esquerda, em dez pedaços. Dá para contar sem ler.
- **Onde briga com a leitura:** número de dano de tinta sobre figura de tinta some (05, 07). Por isso ele sai de cima.

## Grupo 2. Menus, abas e janelas

### Intenção (designer-jogo)

| Tela | Quer saber | 1º | 2º | 3º |
|---|---|---|---|---|
| Expedições | Para onde vou? | Mapa e Partir | Perigo e prêmio | Quem entra primeiro |
| Diário | Como foram as últimas? | Desfecho | Bolsa | Mapa e tempo |
| Comitiva | Quem levo? | Figura e nome | O que faz | Nível e XP |
| Almanaque | Quem falta? | Figura | O que falta | Quadra |
| Laços | Quem está perto? | Título do laço | Quanto falta | Bônus |
| Juazeiro | Vale rebrotar? | Raízes de agora | Árvore | Galhos |
| Estágios | Avanço ou volto? | Estágio | Posso desafiar? | Avanço automático |
| Amuletos | É melhor que o meu? | Bônus principal | Raridade | Quem veste |
| Botões do topo | Está salvo? | Som | Exportar, importar | Apagar |
| Exportar, importar | Vou perder algo? | O que acontece | O código | Botão |
| Apagar tudo | Tem volta? | Que não tem volta | O que some | Como guardar |
| Volta da ausência | O que ganhei? | Patacas | O raro | Níveis |
| Outra aba | Por que parou? | Esta aba parou | Nada se perdeu |  |

| Tela | Ação | Tom | Emoção | Veredito |
|---|---|---|---|---|
| Expedições | Partir | Chamado para a mata | Partir | REFAZER a ordem (16) |
| Diário | Reler | Caderno de viagem | Promessa cumprida | AJUSTAR (16) |
| Comitiva | Chamar, tirar | Apresentação | Gente nova | AJUSTAR (10) |
| Almanaque | Fechar pacto | Encanto | Pacto fechado | AJUSTAR (11) |
| Laços | Ler a quadra | Amizade | Quadra nova | AJUSTAR (11) |
| Juazeiro | Rebrotar, fincar | Paciência | Galho que escurece | AJUSTAR (12, 19) |
| Estágios | Desafiar | Seco | Chamar o chefe | AJUSTAR (13) |
| Amuletos | Vestir | Achado | Lendário | MANTER (14) |
| Botões do topo | Quase nunca | Discreto | Nenhum | AJUSTAR (03) |
| Exportar, importar | Copiar, colar | Claro | Nenhum | AJUSTAR (25, 26) |
| Apagar tudo | Cancelar | Sério | Nenhum | AJUSTAR (27) |
| Volta da ausência | Continuar | Carinho | "Que bom que você voltou" | AJUSTAR (21) |
| Outra aba | Recarregar | Calmo | Nenhum | MANTER (28) |

- **Fato:** a aba Expedições abre com três parágrafos, uns 140 palavras. Até o botão Partir são **386**, ou 352 no
  jogo novo (medida da `interface-jogo`, `partes/custo-propostas.md`). "Partir" só aparece depois de três
  parágrafos, quatro linhas de comitiva e três cartões de preparo (16; `expedition/ExpeditionsPanel.tsx:54-140`).
- **Fato:** é a primeira aba do jogo novo, então isso é a primeira coisa que se lê (02). "Muito texto" foi queixa da
  sessão de 08/12.
- **Fato:** a janela de apagar só diz que não há volta no segundo passo, e a lista do primeiro esquece Raízes, laços e
  amuletos (27; `modals/SaveModals.tsx:159-160` e `:174`). A de importar avisa logo (26).
- **Fato:** a volta da ausência já põe Patacas na primeira linha. A da expedição, não (21 contra 29b).
- **Ordem que eu proponho para Expedições:** uma frase, os mapas com Partir, quem entra primeiro, preparo, e o resto
  num "Como funciona" fechado. O texto cortado não some: "Como jogar" já fica ao lado do mapa.
- **Texto proposto para o alto (umas 20 palavras, no lugar das 140 dos três parágrafos):** "A comitiva sai junta, e a
  bolsa sempre volta inteira.
  Enquanto isso, a clareira para. Escolha um mapa e quem entra primeiro."
- **O que não pode sumir antes de partir:** nível das visagens perto do meu, o que a Promessa cobra e paga, e a
  escolha de quem entra primeiro.

### Composição (diretor-arte):

| Tela | Como a ordem vira desenho | Veredito |
|---|---|---|
| Expedições | Frase (2 linhas), um mapa por vez com duas abas, quem entra, preparo fechado, "Como funciona" e Diário numa linha. A `interface-jogo` mediu 499 a 524 px, e a aba tem 543 (02-10 e 02-15) | REFAZER |
| Diário | Uma linha por partida: carimbo do desfecho, 28 px, bolsa em Bowlby 18, mapa e tempo em 12. Abre para ver o resto | AJUSTAR |
| Comitiva | Retrato de 48 px, nome em Bowlby 18, o golpe e o dom em uma linha cada. XP só em barra | AJUSTAR |
| Almanaque | Cartão que parece capa: figura inteira de 112 px, o que falta para o pacto, e a quadra. Quem falta é só o contorno da tinta | AJUSTAR |
| Laços | Fita com um nó por marco, 20 px cada. Nó cheio é marco feito. Título do laço em Bowlby 16 | AJUSTAR |
| Juazeiro | As Raízes que a Rebrota rende agora, em Bowlby 32, ao lado da árvore. O corte do galho fecha um pouco por nível, da ponta para a entrada | AJUSTAR |
| Estágios | Número do estágio em Bowlby 32, Desafiar logo abaixo. A caixa do navegador vira quadrado de tinta de 20 px | AJUSTAR |
| Amuletos | Figura de 40 px, bônus em Bowlby 16, carimbo com palavra e filetes: 1, 2, 3 ou 4 | MANTER |
| Botões do topo | Som e "Guardar o jogo". Só dois, com a palavra escrita | AJUSTAR |
| Guardar o jogo | Exportar cópia, importar cópia, filete, Apagar tudo no pé, em contorno | AJUSTAR |
| Apagar tudo | "Não tem volta" em Bowlby 22 no alto. Cancelar é o botão cheio. Apagar é o de contorno | AJUSTAR |
| Volta da ausência | Patacas em Bowlby 40, achados com figura de 32 px, resto em 14 | AJUSTAR |
| Outra aba | Igual | MANTER |

- **Um mapa por vez:** duas abas pequenas com os nomes, um cartão aberto e **um** Partir, que é o único botão cheio da
  aba.
  O cartão diz o nível, o traço do mapa, o que a Promessa cobra e o que paga. Meu cartão duplo de 174 px não cabia: ela
  mediu 223 a 241 (02-07). O topo da página não pode passar de 96 px.
- **Seletor da Promessa:** "Treino (0)" num botão próprio, de um toque, e "menos, 8, mais". Abre na de abertura do
  jogo, e não na maior (`src/domain/expeditionPromises.ts:262-271`). O nome "Treino" é novo: decisão do CEO.
- **Escolhido não é botão cheio.** Quem entra primeiro ganha um entalhe no canto e a palavra "Entra".
- **Os 25 ícones de biblioteca saem.** Entram ícones de talho, de 20 px, com ponta seca e sem traço redondo.
- **Cinco usos de urucum saem (02-09):** épico vira tinta com três filetes, foco vira anil com 3 px de jornal entre
  ele e o botão, crítico
  da clareira vira tinta no estouro de papel, e vida do inimigo e carimbo da Rebrota viram tinta. Apagar vira contorno.
- **Onde briga com a leitura:** a aba tem 276 px de miolo. Figura grande e quadra lado a lado não cabem com letra de
  14 px. Por
  isso a quadra fica embaixo.

## Grupo 3. Telas que pedem uma escolha

### Intenção (designer-jogo)

| Tela | Quer saber | 1º | 2º | 3º |
|---|---|---|---|---|
| Melhorias | O que cabe no bolso? | Preço que dá | O que muda | Nível |
| Nós do Juazeiro | Onde finco a Raiz? | Raízes livres | Efeito do nó | Nível, galho |
| Preparo | Vale gastar? | O que muda na partida | Custo e quanto tenho | Escolhido ou não |
| Bênção | Qual ajuda agora? | O que faz | Para quem | Tecla |

| Tela | Ação | Tom | Emoção | Veredito |
|---|---|---|---|---|
| Melhorias | Comprar | Feira | Compra que muda o ritmo | AJUSTAR (03) |
| Nós do Juazeiro | Fincar | Reza e paciência | Galho que escurece | AJUSTAR (19) |
| Preparo | Marcar | Aprontar o bornal | Sair com a brasa | REFAZER o cartão (16) |
| Bênção | Escolher | Reza curta | Bênção de quem está comigo | AJUSTAR (34) |

**O que as quatro têm de comum (fato):** nome, efeito em uma frase, quantas vezes já tenho e um botão. Cada uma repete
isso com uma caixa própria (`progress/UpgradesPanel.tsx:39-55`, `rebrota/JuazeiroPanel.tsx:222-242`,
`expedition/ExpeditionsPanel.tsx:203-216`, `expedition/BlessingChoice.tsx:64-76`).

**O que muda, e a pessoa precisa sentir a diferença:**

| Tela | Pago com | Quando paga | Dura | Quantas escolho | Tempo para decidir |
|---|---|---|---|---|---|
| Melhorias | Patacas | Na hora | Até a Rebrota | Quantas der | Sem pressa, muitas vezes |
| Juazeiro | Raízes | Na hora | Para sempre | Quantas der | Sem pressa, raro |
| Preparo | Oferendas | Só ao partir | Uma partida | Uma ou nenhuma | Sem pressa |
| Bênção | Nada | Não paga | Esta partida | Uma de três, obrigatória | Partida parada, umas 14 vezes |

**Resposta: podem ter a mesma gramática, e não a mesma carta (opinião).** Quatro lugares fixos, nesta ordem de leitura:

1. **Figura** do gesto ou do objeto, sempre à esquerda ou em cima.
2. **Nome** em Bowlby One e o **efeito** em uma frase, embaixo.
3. **Quantas eu já tenho**, em marcas e em número ("2 de 3").
4. **Pé da carta**, que diz o tipo de escolha: preço com ícone (compra), custo e caixa de marcar (preparo), tecla
   grande (bênção).

- **Fato:** 120 visagens rendem 14 bênçãos (a conta é 2, 3, 4... em `src/data/balance.ts:218-219`; captura 29b). São
  umas
  14 paradas por partida cheia. Enfeite que atrasa a carta cansa 14 vezes.
- **Fato:** o botão cheio quer dizer "compre" em Melhorias e "já escolhido" no Preparo e na Promessa
  (`expedition/ExpeditionsPanel.tsx:206` e `:270`). São dois sentidos no mesmo desenho.
- **Fato:** "Para a comitiva toda" ocupa a linha 2 de quase toda bênção (34). O que importa é a exceção: "Só para:
  Iara".
- **Fato:** 14 das 18 bênçãos de duas partidas foram iguais (`docs/leitura-26-12.md:35`). **Opinião:** desenho ajuda a
  reconhecer. Ele não conserta escolha repetida, que é regra.
- **Exceções:** a Promessa não é carta, é um seletor de número, sem teto. Quem entra primeiro também não: é a figura
  da pessoa.
- **O que não pode sumir:** o número do efeito ("20%"), o preço mesmo sem dinheiro para pagar e "vez 2 de 3".

### Composição (diretor-arte):

| Peça | Desenho | Medida |
|---|---|---|
| A mesma gramática | Figura, nome com efeito, marcas, pé. O pé diz o tipo de escolha | Folga de 12 px em tudo |
| Pé de Melhorias e Juazeiro | Botão cheio com preço e ícone | 36 px de altura, letra 16 |
| Sem dinheiro para pagar | Preço em tinta cheia, sem caixa de botão (03-10). "Faltam 2" só em Raízes e Oferendas: Patacas sobem sozinhas | Contraste 15 no papel jornal (hoje 2,5) |
| Pé do Preparo | Caixa de 20 px, custo e "tenho 12" | Marcado: canto cortado e "Vai junto" |
| Tecla da Bênção | Bowlby 16, papel sobre tinta, no alto à direita | 24 x 24 px |
| Escolhido | Um canto do cartão sai, cortado em 18 px, a borda vai de 2 para 4 px, e há uma palavra | Nunca botão cheio |

- **Carta da bênção:** 224 x 252 px, as três iguais (02-10). Figura de 56 px no alto à esquerda, tecla no alto à
  direita, nome em
  Bowlby 18 e o efeito em Bitter 16, com o número que importa em Bowlby 30. Um número grande por carta (03-10). "Vez 2
  de
  3" vira três marcas mais o número.
- **"Para a comitiva toda" sai.** Só a exceção se escreve, com retrato de 28 px: "Só para: Iara".
- **Entrada:** as três batem juntas, em 2 quadros de 60 ms. A tecla e o clique valem desde o primeiro quadro.
- **Melhorias não ganha figura grande:** é compra de rotina. Ícone de 28 px e a mudança em número.
- **Galho do Juazeiro:** o nó de cada galho é um corte aberto. Fincar a Raiz fecha o corte em tinta. É a única escolha
  que aumenta a tinta, porque é a única para sempre.
- **Dez níveis num galho:** o corte fecha um décimo por nível, da ponta para a entrada, com "2 de 10" ao lado.
- **Promessa:** a do grupo 2 vale: "Treino (0)" e "menos, 8, mais". **A régua de cinco riscos saiu** (04-07): dizia o
  mesmo duas vezes. O recorde fica em texto, dentro de "Como funciona".
- **Onde briga com a leitura:** a carta só aguenta figura de 56 px se o efeito tiver até 14 palavras. Três das cinco
  bênçãos de encantado passam disso. O `designer-jogo` já cortou os textos (01-12). Esperam o CEO.
- **Corte de origem só nas cinco de encantado.** As nove da comitiva usam corte reto, sem curva. "Vento a favor" em arco
  diria que é do Saci (01-10).

| Bênção | Ideia em poucas palavras | Bênção | Ideia em poucas palavras |
|---|---|---|---|
| Mão benta | Mão aberta com ramo de arruda | Paciência de santo | Tamborete com um chapéu em cima |
| Vento a favor | Fita puxada pelo vento | Chamado do rastro | Mão que chama a pegada |
| Olho comprido | Olho com cílio que vira trilha | Gorro encantado | Gorro com redemoinho dentro |
| Dois caminhos | Forquilha de galho | Pés bem virados | Dois pés, calcanhar na frente |
| Corpo fechado | Camisa com nó no peito | Voz do rio | Flor d'água com três ondas |
| Água benta | Cuia com três gotas | Montada no caititu | Caititu com manta |
| Pé ligeiro | Sandália com poeira atrás | Olhos de brasa | Dois olhos em fogo que sobe |

## Grupo 4. HUD fora do combate

### Intenção (designer-jogo)

| Tela | Quer saber | 1º | 2º | 3º |
|---|---|---|---|---|
| Recursos | Quanto tenho? | Patacas | Raízes, Cavacos | Oferendas |
| Estágio e relógio | Onde estou? É noite? | Estágio | Dia ou noite | Bioma |
| Edição N | Quantas vezes recomecei? | O número |  |  |
| Avisos das abas | Tem algo para mim? | Que tem | Quantos |  |
| Topo na expedição | A clareira parou? | Que parou | Som | O resto |
| Respiro do galo | O que vem? | Nome e figura | O que fazer | Quanto falta |
| Painel ao lado | O que já tenho? | Bênçãos | Promessa e bolsa | Golpes, teclas |
| Pausa | Parou mesmo? | Pausado | Como continuar | Minhas bênçãos |

| Tela | Ação | Tom | Emoção | Veredito |
|---|---|---|---|---|
| Recursos | Ler | Bolso cheio | Patacas subindo | AJUSTAR (03) |
| Estágio e relógio | Ler | Hora do sertão | Noite que cai | AJUSTAR (03) |
| Edição N | Nenhuma | Orgulho | Só na Rebrota | AJUSTAR (03) |
| Avisos das abas | Abrir a aba | Convite | Pacto pronto | AJUSTAR (03) |
| Topo na expedição | Nenhuma | Quieto | Nenhum | AJUSTAR (62) |
| Respiro do galo | Se colocar | A mata cala | O galo canta | AJUSTAR (40, 58) |
| Painel ao lado | Consultar | Bornal | Bênção nova | AJUSTAR (62) |
| Pausa | Continuar | Sombra de árvore | Nenhum | AJUSTAR (32) |

- **Fato:** Oferendas são nome e número, sem figura, em cinza. A brasa viva, a rara, tem o mesmo peso do mel (03;
  `header/ResourceBar.tsx:54-59`).
- **Fato:** o estágio aparece duas vezes na mesma tela: no topo e na capa (03). Dia e noite só aparecem no topo e na
  cor da capa, e a noite é condição do pacto do Boitatá (`src/data/encantados.ts:109`).
- **Fato:** todo aviso de aba é igual, em urucum. "4 melhorias" fica aceso quase sempre. "Pacto pronto" é raro
  (03, 15). O raro tem o mesmo desenho do comum.
- **Fato:** na expedição, o topo mostra Patacas, Oferendas e "Apagar tudo", e nada disso muda ou serve durante a partida
  (62). São 86 px de altura, e em janela baixa a faixa da comitiva sai da tela (`01-diagnostico.md`, item 41).
- **Fato:** o painel ao lado escreve **"Mata: calma" com "Corpo-Seco chega em 6s" logo embaixo** (62). A linha só fala
  das viradas (`expedition/ExpeditionSidePanel.tsx:94-109`).
- **Fato:** durante a escolha, o painel diz "Próxima bênção: 2 de 2 visagens" e "Nenhuma ainda" (34).
- **Opinião:** o respiro é o melhor momento para dizer o que vem, porque ninguém persegue. São 6 segundos. Cabe **uma**
  frase de ação embaixo do nome: "Saia da faixa." Hoje só há o nome.
- **Opinião:** o painel é para a pausa e a escolha, não para a luta. Bênçãos e bolsa em cima. "Como jogar" fecha depois
  da primeira partida.
- **O que não pode sumir:** tecla de cada pessoa, bolsa, Promessa, e "Voltar para a clareira agora".

### Composição (diretor-arte):

| Tela | Como a ordem vira desenho | Medida |
|---|---|---|
| Recursos | Patacas em Bowlby 24. Raízes e Cavacos em 18. Oferendas com figura e número, em tinta cheia | Figura 18 px |
| Estágio e relógio | "Estágio 14" em Bowlby 18, bioma ao lado em 14. Sol ou lua de talho, com a palavra | Sinal 18 px |
| Raízes | Juazeiro como ícone, com o número ao lado | 32 px |
| Edição N | Carimbo pequeno ao lado do nome do jogo | 20 px |
| Aviso de rotina nas abas | Só o número, em contorno de tinta | 18 px, borda 2 |
| Aviso raro nas abas | Carimbo cheio de tinta, 4 graus torto, com palavra: "Pacto" | 20 px de altura |
| Topo na expedição | Nome do jogo, "a clareira está parada" e Som. Nada mais | De 86 para 44 px |
| Respiro do galo | Figura de 56, nome em Bowlby 36, ação em Bitter 20 e negrito: "Saia da faixa.", "Fuja das marcas.", "Desvie da lama.", "Corra atrás dela." | y de 52 a 146 |
| Painel ao lado | "O que vem" no alto, uma linha, com o que chegar primeiro (textos na 01-13). Bênçãos em figuras de 28 px | |
| Pausa | "Pausado" em Bowlby 36, tecla de continuar, bênçãos em figuras | |

- **Mel, cipó e brasa:** três favos juntos; um laço de cipó com duas pontas; uma ponta de fogo cheia de tinta com um só
  corte. A brasa é a mais pesada porque tem 80% de tinta, contra 45% das outras duas. Nada de urucum.
- **Linha de ação no respiro:** a faixa vai de 52 a 146 px de altura. A figura de quem joga começa em 262. Sobram 116 px
  livres. Fica com calço de papel jornal de 2 px, porque o chão muda embaixo dela.
- **Hora:** sol ou lua no canto da capa, 24 px, com a palavra "Noite". No topo ela sai, para não dizer duas vezes.
- **Som:** ícone com palavra. O controle de volume abre dentro do botão. Hoje ele é uma peça do navegador.
- **Onde briga com a leitura:** as faixas de papel no alto e no pé do mapa já cobrem 88 dos 576 px. Por isso o respiro
  não ganha uma terceira faixa: o nome fica solto sobre o mapa.

## Grupo 5. Chegada do Corpo-Seco e fim de partida

### Intenção (designer-jogo)

**Em 27/12 o CEO aprovou o Duelo: vale `partes/duelo.md`, e o galo entra.** O texto abaixo é de antes. Aqui está só o que uma passagem para o Corpo-Seco precisa dizer.

| Tela | Quer saber | 1º | 2º | 3º |
|---|---|---|---|---|
| Aviso, 10 s | O que vem, e quando? | Quem vem | Segundos | O que está em jogo |
| Chegada | De onde ele vem? | Onde ele está | Quem é | Como escapar |
| Vencido | Venci? O que ganhei? | Vencido | Promessa cumprida | Amuleto |
| Volta, completa | Valeu? | Patacas e XP | O raro | Quanto mais que a clareira |
| Volta, caiu | Perdi tudo? | A bolsa veio | Patacas | Até onde fui |
| Volta, voltou | Deu certo? | A bolsa veio | Patacas | O raro |
| Volta, interrompida | Perdi algo? | Nada se perdeu | Patacas | Por quê |

| Tela | Ação | Tom | Emoção | Veredito |
|---|---|---|---|---|
| Aviso, 10 s | Se preparar | Frio na espinha | A mata muda | REFAZER (62) |
| Chegada | Achar e decidir | Assombro | Ver a figura entrar | REFAZER (63) |
| Vencido | Comemorar | Alívio, orgulho | O melhor da partida | REFAZER |
| Volta, completa | Voltar | Festa | Laço, amuleto | REFAZER a ordem (29b) |
| Volta, caiu | Voltar | Cuidado | "A comitiva te trouxe" | REFAZER a ordem (29) |
| Volta, voltou | Voltar | Descanso | Pouco | REFAZER a ordem (20) |
| Volta, interrompida | Voltar | Calmo | Nenhum | REFAZER a ordem (22) |

**O que existe hoje (fato)**

- Aviso: faixa vermelha de 340 por 30 px, com a letra do sistema e sem figura, nos últimos 10 s
  (`expedition/mapRenderer.ts:639-651`, captura 62).
- Chegada: ele nasce longe, muitas vezes fora da tela. Um texto pequeno sobe **em cima dele**, junto com um aro e um som
  grave (`expedition/mapEffects.ts:136-140`). Se ele nasce fora da tela, o texto também nasce fora.
- **Uma virada comum tem mais cerimônia que o chefe:** o Estouro ganha figura, nome em Bowlby One, luz e galo (40).
- Vitória: um texto e um aro do mesmo tamanho dos da chegada. Nada diz "Promessa cumprida" na hora. Só na volta.
- Com ele perto, nenhuma virada começa: a mata segura a partir de 30 s antes (`src/data/forestTurns.ts:45`).
- Fim: não há passagem. A janela da volta abre por cima da clareira, e a bolsa é a mesma tabela nos quatro desfechos.
- Em 29b, o título diz "Expedição completa", e a terceira linha diz "Promessa 2: não cumprida".
- Em 20, quem volta depois de 11 segundos lê "Promessa 0: não cumprida. Recorde: nenhum". Parece bronca.
- A janela sabe quantos amuletos vieram, mas não quais nem a raridade (`src/store/expeditionSelectors.ts:318`).

**O que a passagem para o Corpo-Seco precisa comunicar, com ou sem Duelo**

1. **Quem vem:** a figura dele e o nome, com a mesma cerimônia de uma virada, e um grau acima.
2. **Quando:** a contagem. Ela é o único aviso que é relógio, e não dano. Não precisa ser vermelha.
3. **De onde:** o lado da tela. Só dá para dizer na hora em que ele nasce, porque o lugar é sorteado ali.
4. **O que está em jogo:** "Vencer cumpre a Promessa." Não prometa que rende muito.
5. **Que acabou:** vencido, com Promessa cumprida, ali mesmo.

**O que ela não pode dizer:** que as visagens recuam, que é um contra um ou que o golpe mira nele. Isso é o Duelo. O
galo e
a luz baixa também ficam fora: hoje querem dizer "vem uma virada", e a ideia do Duelo usa o galo
(`docs/leitura-26-12.md:44`). Se ele for aprovado, o galo entra antes da mesma peça, e nada se perde.

**Ordem proposta para a volta, igual nos quatro desfechos:** título e uma frase; Patacas e XP grandes; quanto isso é
perto
da clareira; o raro, com figura (amuleto, laço que subiu, Raiz, Promessa cumprida); botão; e "Ver tudo" fechado, com
bênçãos, preparo, visagens, garantia, Oferendas e níveis. A Promessa só sobe para o raro se foi cumprida. Se não foi,
fica em "Ver tudo", dita assim: "O Corpo-Seco ficou para a próxima."

### Composição (diretor-arte):

| Momento | Desenho | Onde e quanto tempo |
|---|---|---|
| Aviso, 10 s antes | Peça de 300 x 72: só a cabeça dele, 64 px, e o nome em Bowlby 30 | y de 50 a 122, por 1,5 s |
| Aviso, o resto | Encolhe para dentro da faixa de cima, no lugar da bolsa e dos Rastros (02-15): cabeça de 28 px e "Corpo-Seco em 7" | 8,5 s, sem tapar o mapa |
| Chegada | Fora da tela: medalha de 56 px na beira, do lado dele. Dentro: a figura bate no lugar em 2 quadros, com o nome embaixo | 3 s. Depois, a seta de hoje |
| Ele em campo | Osso claro, tinta grossa atrás e a barra de vida dele | O tempo todo |
| Vencido | A madeira dele acaba: a figura vira papel em 3 quadros. Carimbo "Vencido", 320 x 84, 6 graus torto | 1,6 s, y de 50 a 134 |
| Promessa cumprida | Segunda linha do mesmo carimbo, com dois filetes em volta | Junto |

- **Quanto tapa:** 300 x 72 px são 3,9% do mapa, no alto, por 1,5 s. A barra de vida e o tempo do especial não somem.
- **Sem vermelho no aviso.** Contagem é relógio. Tinta sobre papel jornal, contraste 15.
- **Sem galo, sem luz baixa, sem "recuam".** Se o Duelo for aprovado, o galo entra antes. A peça é a
  mesma.
- **"Vencer cumpre a Promessa"** fica no painel, em "O que vem", e volta no carimbo da vitória (01-11).
- **Candidata, e não regra:** tinta batida duas vezes no Corpo-Seco. Só entra se o `testador-gameplay` medir ganho no
  Brejo.

**A volta é uma cena só, a porteira, com as figuras que já existem.** Muda o arranjo. O Boitatá não tem braço, a Iara
não tem pé, e ninguém precisa carregar ninguém (01-11).

| Volta | Arranjo da comitiva | Carimbo |
|---|---|---|
| Completa | Juntas, de frente, do lado de dentro | "Completa", o único |
| Voltou | Em fila, entrando | Nenhum |
| Caiu | Encostadas umas nas outras, já do lado de dentro | Nenhum |
| Interrompida | Do lado de dentro, porteira fechada atrás | Nenhum |
| Sozinha, em qualquer uma | Encostada na porteira | O mesmo da linha acima |

- **Igual nos quatro:** Patacas em Bowlby 40, XP em 24, uma frase com a comparação, até 3 achados de 40 px, botão de
  44 px e "Ver tudo" fechado.
- **Amuleto:** o relatório de hoje só sabe quantos vieram. Sem dado novo, desenho um saco com o número. Se o
  `motor-expedicao` entregar o dado, entra a figura do mais raro com o carimbo dele.
- **O que dá o tom é a figura e a frase, nunca a cor.** Só a completa tem carimbo. Assim, a falta dele não acusa
  ninguém.
- **Cabe em 768 px sem rolar:** título 34, figura 96, frase 22, Patacas e XP 56, comparação 22, três achados 144, "Ver
  tudo" 32, botão 44 e folgas de 110. Dá 560. Com mais de três achados, o quarto vira "e mais 2".
- **Onde briga com a leitura:** na chegada, a medalha e a seta de prêmio são as duas redondas. A do Corpo-Seco tem borda
  serrada de perigo, e a do prêmio é lisa.
## Grupo 6. Começo e recomeço

Entrou em 27/12/2026, porque o `revisor` viu que faltava (04-03).

### Intenção (designer-jogo)

| Tela | Quer saber | 1º | 2º | 3º |
|---|---|---|---|---|
| Quem começa com você? | Com quem me identifico? | As três figuras e nomes | Como cada uma joga | A quadra |
| Rebrotar a clareira? | O que eu perco? | O que volta ao começo | O que fica | Raízes que ganho |
| A clareira rebrotou | O que mudou? | O número da edição | Raízes novas | O que elas dão |

| Tela | Ação | Tom | Emoção | Veredito |
|---|---|---|---|---|
| Quem começa com você? | Escolher uma | Apresentação de gente | A primeira companhia | AJUSTAR (01) |
| Rebrotar a clareira? | Decidir com calma | Sério, sem medo | A coragem de recomeçar | AJUSTAR o texto (23) |
| A clareira rebrotou | Começar | Festa de capa nova | A página vira e carimba | MANTER, menos a cor (24b) |

- **Fato:** a escolha inicial é a primeira tela do jogo, e o Saci aparece a 112 px (`modals/StarterModal.tsx:64`). É o
  lugar em que os rostos novos mais pesam.
- **Fato:** ela diz "3,0 de ataque a cada 1,0 s", e não o que muda no mapa: atravessar, bater fugindo ou curar.
- **Texto proposto no lugar da conta:** Saci, "Rápido. O golpe atravessa." Curupira, "Forte. Bate também para trás."
  Iara, "Cura e segura o bando." (`src/data/attacks.ts:35-67`, `src/data/specials.ts:29-71`).
- **Fato:** a janela da Rebrota não diz que os laços ficam, e eles ficam (`src/domain/rebrota.ts:230`). A lista está em
  `rebrota/RebrotaConfirmModal.tsx`. Quem tem laço alto pode achar que perde.
- **Texto proposto:** "Encantados, laços, Almanaque e Rastros" na coluna Fica. E, embaixo: "Não tem volta."
- **Fato:** a cerimônia conta as Raízes novas, mas não o que elas dão (24b). **Texto proposto:** "Cada Raiz dá mais 5%
  de
  dano e de Patacas, para sempre." A frase já existe na aba Juazeiro.
- **O que não pode sumir:** as três figuras do mesmo tamanho, a quadra inteira, as duas listas lado a lado e a página
  que
  vira. Nenhuma das três janelas ganha enfeite que dispute com a lista.

### Composição (diretor-arte):

| Tela | Como a ordem vira desenho | Veredito |
|---|---|---|
| Quem começa com você? | Três capas iguais, lado a lado, no papel do bioma: figura inteira de 160 px, nome em Bowlby 24, como joga em 16, quadra em 14 | AJUSTAR |
| Rebrotar a clareira? | Duas colunas de texto do mesmo tamanho, 16 px, com título em Bowlby 18. "Não tem volta." em Bowlby 18, acima dos botões | AJUSTAR o texto |
| A clareira rebrotou | A página vira, e o carimbo da edição bate em tinta, com dois filetes. Raízes novas em Bowlby 40 e a frase do que dão em 16 | MANTER, menos a cor |

- **Escolha inicial:** mesma altura, mesma sobra de papel, mesmo botão de contorno nas três. O cheio só aparece em quem está
  com o foco ou o mouse. O gesto separa: o Saci gira, o Curupira barra o caminho, a Iara entrega água. A figura vai de
  112 para 160 px, porque é aqui que o rosto mais conta. Em 390 px, uma embaixo da outra, com a figura à esquerda.
- **Rebrota:** nenhuma figura. "Agora não" cheio e "Rebrotar" em contorno, como em Apagar. Na coluna que some, o título leva um
  corte reto por cima. Na que fica, não. Vale sem cor.
- **Cerimônia:** o carimbo sai do urucum, porque nada ali machuca. Bate em 2 quadros. Com movimento reduzido, já aparece.
- **Não desenhadas.** Isto é composição escrita, e não amostra vista. Ficam para a Etapa 4.

## Estados e telas estreitas

| O quê | Decisão | Condição |
|---|---|---|
| Mouse em cima e pressionado, no botão | Fica para a Etapa 4 | Nenhum dos dois pode parecer "escolhido" (canto cortado e palavra) |
| Aba pressionada | Fica para a Etapa 4 | Não pode parecer a aba aberta |
| 1024 px (91a, 91c) | Entra na primeira entrega | Nome inteiro: "Caipora", e não "Caipo..." |
| 800 px (92a a 92d) | Fica para a Etapa 4 | Capa primeiro, Partir logo depois |
| 390 px (93a a 93d) | Fica para a Etapa 4, sem esquecer | As três bênçãos têm de caber, nem que role. Hoje são cortadas |

O mapa se joga com teclado. Tela de 390 px serve à clareira. Jogar a expedição ali é outra decisão, e não de arte.

## Tabela única: o veredito dos dois

"Mudou por causa da conversa" diz o que cada um tinha proposto e largou. O número é da mensagem em
`dialogo/01-telas.md`.

| Grupo | Tela | `designer-jogo` | `diretor-arte` | Mudou por causa da conversa |
|---|---|---|---|---|
| 1 | Capa | MANTER | Manter, e refazer a vida como talhos | Talho nunca no rosto nem em encantado (01-06) |
| 1 | Capa do chefe | AJUSTAR | AJUSTAR | O tempo sobe para o lugar do bioma, com a frase inteira (01-07) |
| 1 | Barras de ataque | MANTER | Trocar figura por retrato | Cedi: a 40 px o corpo inteiro não tem rosto (01-08) |
| 1 | O que aconteceu | AJUSTAR | AJUSTAR | Oferenda não empurra amuleto (01-13) |
| 2 | Expedições | REFAZER | REFAZER | O que a Promessa cobra entrou. Um mapa por vez, em duas abas (01-26) |
| 2 | Diário | AJUSTAR | AJUSTAR | |
| 2 | Comitiva | AJUSTAR | AJUSTAR | Retrato de 48 px, para decidir |
| 2 | Almanaque | AJUSTAR | AJUSTAR | O que falta para o pacto entra antes da quadra (01-13) |
| 2 | Laços | AJUSTAR | AJUSTAR | |
| 2 | Juazeiro | AJUSTAR | AJUSTAR | O número grande é o que a Rebrota rende agora (01-13) |
| 2 | Estágios | AJUSTAR | AJUSTAR | |
| 2 | Amuletos | MANTER | MANTER | Raridade com palavra e filetes |
| 2 | Botões do topo | AJUSTAR | AJUSTAR | "Guardar o jogo" junta os três |
| 2 | Exportar, importar, apagar | AJUSTAR | AJUSTAR | "Não tem volta" no primeiro passo |
| 2 | Volta da ausência | AJUSTAR | AJUSTAR | |
| 2 | Jogo em outra aba | MANTER | MANTER | |
| 3 | Melhorias | AJUSTAR | AJUSTAR | "Faltam 23" saiu de Patacas (01-12) |
| 3 | Nós do Juazeiro | AJUSTAR | AJUSTAR | O corte fecha um pouco por nível (01-16) |
| 3 | Preparo | REFAZER o cartão | REFAZER o pé | Escolhido deixa de ser botão cheio |
| 3 | Bênção | AJUSTAR | AJUSTAR | Três desenhos trocados, corte neutro nas da comitiva (01-10 e 01-12) |
| 4 | Recursos e Edição | AJUSTAR | AJUSTAR | A edição saiu de dentro do juazeiro (01-13) |
| 4 | Estágio e relógio | AJUSTAR | AJUSTAR | A hora vai para a capa, com a palavra |
| 4 | Avisos das abas | AJUSTAR | AJUSTAR | Dois pesos: rotina e raro |
| 4 | Topo na expedição | AJUSTAR | AJUSTAR | Fica só o som. De 86 para 44 px |
| 4 | Respiro do galo | AJUSTAR | AJUSTAR | Ganha uma ação de até 4 palavras |
| 4 | Painel ao lado | AJUSTAR | AJUSTAR | "O que vem" troca a linha "Mata: calma" |
| 4 | Pausa | AJUSTAR | AJUSTAR | |
| 5 | Aviso do Corpo-Seco | REFAZER | REFAZER | Só cabeça e nome. A frase foi para o painel (01-11) |
| 5 | Chegada | REFAZER | REFAZER | Dois casos: dentro e fora da tela (01-11) |
| 5 | Vencido | REFAZER | REFAZER | "Promessa cumprida" na hora |
| 5 | Volta, 4 desfechos | REFAZER a ordem | REFAZER | Porteira com arranjos, e não uma cena por desfecho (01-11) |
| 6 | Quem começa com você? | AJUSTAR | AJUSTAR | Três capas iguais. Não desenhada |
| 6 | Rebrotar a clareira? | AJUSTAR o texto | AJUSTAR o texto | Sem figura. Não desenhada |
| 6 | A clareira rebrotou | MANTER, menos a cor | MANTER, menos a cor | Carimbo em tinta. Não desenhada |

## Contradições achadas

1. **"Mata: calma" com o Corpo-Seco a 6 segundos** (62; `expedition/ExpeditionSidePanel.tsx:94-109`).
2. **"Expedição completa" e "não cumprida" na mesma janela** (29b). As duas estão certas pela regra, e soam como erro.
3. **A janela de apagar não lista tudo o que apaga:** faltam Raízes, laços e amuletos (27;
   `modals/SaveModals.tsx:159-160`).
4. **"Vencer rende muito"** (`expedition/ExpeditionSidePanel.tsx:135` e `:196`), e a leitura de 26/12 mediu uns 4% a
   mais.
5. **O CEO pediu a "transição para o Duelo".** O Duelo não existe no código. É ideia (`docs/leitura-26-12.md:44`).
6. **GDD, tinta preta:** a proposta dos rostos usa uma segunda madeira, com cor, em todo encantado.
7. **GDD, ouro só para lendário:** o amarelo do Boitatá fica a 6 do ouro, e o corte é 10 (conta, 01-21). Por isso o
   corpo dele passou para tinta no mapa. O amarelo ficou só no olho e na chama.
8. **A captura 05 mostra um caso que não acontece:** chefe em campo com "6 de 10". Veio de um jogo salvo montado.

## Fatos, opiniões e dúvidas

**Fatos que mais pesam**

- Uma virada comum tem figura, nome, luz e galo. O chefe tem uma faixa de 340 por 30 px (40 contra 62).
- Uma partida cheia para umas 14 vezes para escolher bênção (`src/data/balance.ts:218-219`, captura 29b).
- O botão cheio quer dizer "compre" numa tela e "já escolhido" em outra.
- O relatório da volta não sabe quais amuletos vieram (`src/store/expeditionSelectors.ts:318`).

**Opiniões**

- O que mais mexe com a vontade de jogar mais uma, aqui, é a volta: Patacas primeiro, o achado com figura e nenhuma
  bronca em quem caiu. Depois, a aba Expedições com Partir à vista.
- Desenho na bênção ajuda a reconhecer. Não conserta a escolha repetida (14 de 18 iguais). Isso é regra.
- Chegada mais solene sem Duelo pode prometer mais do que a luta entrega. Vale medir com gente.

**Dúvidas sem resposta**

1. **Respondida:** "quase caindo" só se lê fora da pilha. No bando aparecem 25% das feridas, contra 34% com a barra de
   hoje
   (03-12). Virou a T8.
2. **Respondida:** a tinta dobrada no Corpo-Seco caiu, porque come os ossos (03-09).
3. **Respondida:** o recorte mudou e foi medido de novo (03-01).
4. **Respondida:** o urucum serrado caiu, e o papel amarelo rasga. Os 30% foram medidos com o robô. **Aberto:** ninguém
   sabe se gente nota o papel rasgado.
5. Todas as medidas em px são de desenho no papel. Nenhuma tela foi montada nem vista por gente.

## O que depende do CEO

| Nº | Decisão | A | B | Recomendo |
|---|---|---|---|---|
| T1 | Pele e olho aceso em cor chapada na clareira. Muda o GDD | Segunda madeira em todo encantado | Só tinta preta | A |
| T2 | Mostrar rostos e roupas a quem conhece essas histórias | Antes da versão para terceiros | Depois | A |
| T3 | Texto do alto da aba Expedições | Curto, e o resto num "Como funciona" | Como está | A |
| T4 | Textos mais curtos das cinco bênçãos de encantado | Trocar | Manter, e a figura diminui | A |
| T5 | Nome "Treino (0)" para a Promessa 0 | Usar | Só "0" | A |
| T6 | Amuleto mais raro na volta, com figura. Pede dado novo | Pedir ao motor | Saco com o número | A |
| T7 | Anúncio novo do Corpo-Seco | Fazer já, sem Duelo | Esperar a decisão do Duelo | A |
| T8 | Vida das visagens comuns no mapa | Só talho, sem barra | Talho e barra em tinta | B: a medida não passou |
| T9 | Os outros textos da lista abaixo | Aprovar a lista | Marcar os que voltam | A |

Eram 1 a 8 até 27/12/2026. O "T" evita confundir com as decisões de `partes/recomendacao.md`.

### Lista completa de textos novos

Nenhum está no jogo. Os da T3, T4 e T5 estão aqui para a lista ficar inteira.

| Onde | Texto |
|---|---|
| Aba Expedições, alto (T3) | "A comitiva sai junta. A bolsa sempre volta inteira." |
| Aba Expedições, cartão | "O seu nível é 30. O delas, 28." "Pegadas mais rápidas. Bom para pacto e laço." |
| Aba Expedições, Promessa | "Treino (0)" (T5). "Cobra: cerco, mais pressa, corpo aberto." "Paga: +120% e 2 Raízes, se vencer." |
| Aba Expedições, resto | "Quem entra primeiro", "Saci: entra", "Preparo: nenhum", "Vai junto", "Como funciona" |
| Gorro encantado (T4) | "Redemoinho 40% mais largo, longo e forte. Recarrega 15% mais rápido." |
| Pés bem virados (T4) | "Pés virados 40% mais longe e por mais tempo. Recarrega 15% mais rápido." |
| Voz do rio (T4) | "O Canto cura 40% a mais. Recarrega 15% mais rápido." |
| Montada no caititu (T4) | "Assobio 40% mais longe e por mais tempo. Recarrega 15% mais rápido." |
| Olhos de brasa (T4) | "Rastro de fogo bate e queima 40% mais. Recarrega 15% mais rápido." |
| Carta de bênção | "Tenho 1 de 3", no lugar de "Vez 2 de 3" |
| Capa do chefe | "16 s para o chefe escapar" "O chefe escapou. Junte mais 10 visagens." |
| Topo | "Guardar o jogo", "Exportar cópia", "Importar cópia" |
| Apagar tudo | "Não tem volta." E a lista com Raízes, laços e amuletos |
| Avisos das abas | "Pacto" no Almanaque e "Vestir" em Amuletos |
| O que vem | "Mata calma. Corpo-Seco em 1min 49s." "Vem aí: Estouro." "Agora: Estouro." |
| O que vem, com o chefe | "Corpo-Seco em 6 s. Vencer cumpre a Promessa." "Corpo-Seco está na mata." |
| O que vem, depois dele | "Corpo-Seco vencido. Aguente até o fim." |
| Respiro do galo | "Saia da faixa." "Fuja das marcas." "Desvie da lama." "Corra atrás dela." |
| Carimbos | "Vencido", "Promessa cumprida", "Completa" |
| Volta, completa | "Vocês aguentaram até o fim. A bolsa veio com bônus." |
| Volta, voltou | "A bolsa veio inteira." |
| Volta, caiu | "Ninguém ficou para trás. A bolsa veio inteira." |
| Volta, interrompida | "O jogo fechou no meio, e nada se perdeu." |
| Volta, comparação | "Rendeu 1,4 vez o que a clareira daria." "Igual ao que a clareira daria." |
| Volta, em "Ver tudo" | "O Corpo-Seco ficou para a próxima." |
| Volta, resto | "19 amuletos novos", "Laço do Saci: subiu para 2", "Ver tudo", "e mais 2" |
| Escolha inicial | "Rápido. O golpe atravessa." "Forte. Bate também para trás." "Cura e segura o bando." |
| Rebrota | "Encantados, laços, Almanaque e Rastros" "Não tem volta." |
| Cerimônia | "Cada Raiz dá mais 5% de dano e de Patacas, para sempre." |

**O que faria eu mudar de ideia:** pessoas novas não acharem a cópia de segurança em "Guardar o jogo"; não entenderem
o que
a Promessa cobra pela linha curta; ou acharem que o anúncio do Corpo-Seco tapou a fuga.

**Como conferir depois:** em 1366 x 768, uma pessoa que nunca jogou acha "Partir" sem rolar. Na volta, ela diz quanto
ganhou sem ler a lista. No aviso, ela diz quem vem sem parar de andar.

**Nota do `diretor-arte`, 27/12/2026.** As conversas 02 e 03 mudaram dois pontos desta lista de dúvidas. O recorte da
pessoa agora é amarelo por dentro, com tinta larga por fora, e a medida foi refeita (03-01). O urucum serrado da vida
baixa caiu, porque era igual à marca da Neblina: o papel em volta rasga (02-16). A tinta dobrada no Corpo-Seco também
caiu: ganha 2 pontos de beira e come os ossos (03-09). "Quase caindo" serve só fora da pilha:
25% das feridas aparecem no bando, contra 34% com a barra de hoje. Pela condição da T8 antiga, "só se a medida
passar", o
talho **não passou no lugar da barra**. Passo a recomendar a B: talho e barra em tinta.
A barra deixa a ferida mais forte, e não a mostra mais vezes: isso não está resolvido (03-12).
