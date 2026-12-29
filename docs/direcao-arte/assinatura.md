# A assinatura do Encantados

Etapa 2B, 26/12/2026. Escrita pelo `diretor-arte`, contestada pelo `designer-jogo` em `dialogo/01-telas.md`. É
**proposta**: vale depois do sim do CEO. Nada do jogo mudou.

**Em uma frase: no Encantados, o corte conta o jogo.** Xilogravura qualquer jogo pode imitar. Aqui, o lugar, o rumo e a
quantidade de cortes dizem de quem é, se é gente ou assombração, quanta vida tem e se machuca.

| Veja | Arquivo |
|---|---|
| A assinatura em uso, de dia e à noite, no tamanho real | `capturas/estudos/assinatura-amostra.jpg` |
| Aprovadas e reprovadas lado a lado | `capturas/estudos/assinatura-reprovadas.jpg` |
| Os rostos | `capturas/estudos/rostos-escolhidos-todos-os-tamanhos.jpg` |
| O motor de corte e as peças | `propostas-fonte/` |
| O medidor | `partes/medir-assinatura.py` |

"Unidade" é a medida da prancha: o lado maior da figura vale 120. Numa figura de 53 px, 1 unidade é 0,44 px.

## 1. As seis ideias da assinatura

Ninguém comparou com outros jogos. O que se pode dizer é que cada uma responde a uma pergunta de quem joga este.

| Nº | Ideia | Pergunta que responde | Onde |
|---|---|---|---|
| 1 | **O corte diz a origem.** Cada origem tem o seu talho | De quem é isto? | Figura, golpe e bênção de encantado |
| 2 | **Bater é talhar.** A visagem perde madeira quando perde vida | Falta muito para esta cair? | Visagens e chefe |
| 3 | **Assombração está fora do lugar.** A cor dela escorrega da tinta. No aviso, recua para tomar impulso | É assombração? Ainda mira, ou já travou? | Só no mapa |
| 4 | **O papel sobra atrás.** A beira clara é resto de goiva, larga de um lado só | Quem está na frente de quem? | Toda figura |
| 5 | **Risco em 45 graus machuca.** Ninguém mais risca assim. Os talhos apontam de que lado vem | Isto me tira vida? De onde vem? | Faixa, marca e investida |
| 6 | **Encantado tem segunda madeira, assombração não.** | Quem está do meu lado? | Clareira |

**Na ideia 6,** a segunda madeira é a pele, em gente, e o olho e a chama, no Boitatá. Foi o `designer-jogo` quem achou
(01-17). No mapa todo mundo tem cor, porque é ela que separa o bando. Lá quem diz "sou eu" é o recorte.

### Três proibições que vêm antes da beleza

1. **Talho nunca se abre em encantado.** Abrir o corpo do Saci, um menino negro, ou o da Iara é imagem de castigo.
2. **Na pele não há corte solto.** Sombra é uma mancha só, presa na borda do rosto. Risco solto lê como cicatriz ou como
   pintura de corpo. Isso proíbe também a pele feita de listras.
3. **Na visagem, o talho nunca cai no rosto** e nunca é vermelho. Sai lasca, e não sangue.

## 2. O corte de cada família

| Família | Quem | Forma do talho | Rumo | Quantos por figura |
|---|---|---|---|---|
| Vento | Saci | Arco: a curva sobe 26% do comprimento | Qualquer um, girando | 3 a 5 |
| Água | Iara | Onda deitada, fina nas duas pontas | 0 a 25 graus do chão | 5 a 11 |
| Mata | Curupira, Caipora | Folha partida: dois cortes lado a lado, um mais curto, com a nervura no meio | Qualquer um, menos em V | 3 a 7 |
| Fogo | Boitatá | Língua que sobe e vira duas vezes | Em pé, até 40 graus | 3 a 5 |
| Visagem | Neblina, Vulto e Assombro. No Corpo-Seco o corte segue o osso | Reto, em pé. No ombro é família. Na barra é dano | Em pé, até 40 graus | 3, e até 5 de dano |
| Neutro | Bênção da comitiva, ícone, cenário | Reto, sem curva | Deitado | 1 a 3 |
| Perigo | Investida, Estouro, Mula e marca da Neblina | Risco no próprio chão, sem contorno claro, por baixo de toda figura | 45 graus, das beiras para o meio e para a frente | Um par a cada 18 px |

- **Por que a mata não é V:** V deitado é a seta da faixa de perigo (captura 41b). Contestação 01-06.
- **Por que a bênção da comitiva é neutra:** "Vento a favor" em arco diria que ela é do Saci. Contestação 01-10.
- **Gesto e roupa vêm da quadra.** Saci gira e segura o gorro, de camisa e calça com cordão de nó. Curupira barra o
  caminho, de frente e punho na cintura, de camisão reto com folha na estampa. No mapa, o olho dele vai para onde ele
  anda. Iara segura a ponta do cabelo e entrega água. Caipora fica de lança em pé. Ninguém calça sapato. No mapa a
  camisa é de tinta: clara, ela derrubava a pessoa em destaque.
- **O cabelo do Curupira leva talho curto,** que sobe da raiz e morre antes da ponta. De fora a fora, ele vira talo de
  pena, e o cabelo vira cocar. A folha partida dele fica na estampa do camisão e no golpe.

- **O Boitatá é preto no mapa também.** Assim a figura é a mesma nas duas telas. E o amarelo do corpo ficava a 6 do
  ouro do lendário, abaixo do corte de 10 (conta do `designer-jogo`, 01-21).

**Ritmo do talho, igual em todas:** entra com 62% da largura, chega ao máximo em 12% do caminho e sai em ponta de 0,3
unidade. Largura de 3 a 5 unidades na capa. No mapa, nunca menos de 4,4 unidades, que dão 2 px.

## 3. As regras que o medidor confere

| Regra | Limite | Como mede | Por que existe no jogo |
|---|---|---|---|
| R1 Arquivo limpo | Sem degradê, filtro, máscara, transparência nem ponta redonda | Lê o SVG, inclusive dentro de `style` | Impressão não tem brilho. E filtro no mapa custa 21 ms por quadro |
| R2 Cor chapada | 90% liso e até 5 cores, com tinta e papel | Junta cores vizinhas | Poucas cores deixam o vermelho livre para o perigo |
| R3 Sem ruído colado | Até 14 pontos soltos | Conta manchas menores que 1,5 unidade quadrada | A 53 px, sujeira parece dano ou item |
| R4 Contorno em faceta | 80% do contorno em reta | Compara cada trecho com a melhor reta dele. Um círculo dá 75% | Mão de quem corta anda em trechos |
| R5 Torta de propósito | 12% fora do espelho | Dobra no melhor eixo | A figura diz para onde olha |
| R6 Sobra desigual | Variação de 0,34 ou mais | Largura do papel em cada ponto da volta | Beira igual é adesivo |
| R7 Tinta pesa de um lado | Variação de 0,45 ou mais | Largura da tinta entre a cor e o lado de fora | A tinta pesa atrás de quem anda, e vira junto com a figura (02-02) |
| R8 Corte sai em ponta | 70% dos cortes | Largura no meio contra a das pontas | Traço de largura igual é caneta, e não goiva |
| R9 Risco do perigo | Menos de 4 em 45 graus. No perigo, 4 ou mais | Rumo das beiras | Quem vê o risco sabe que machuca, até em cinza |
| R10 Rumo da família | 60% dos cortes no rumo certo | Lê o corte no SVG | Só água, fogo e visagem. As outras se conhecem pela forma |
| R11 Cor da casa | Até 2% fora da paleta | Distância até a cor mais parecida da lista | Neon e tom de sombra não são cor do jogo. Pega o 3D feito com três tons |
| R12 Tem corte | 3 cortes ou mais. Não vale para ícone nem perigo | Conta talhos à vista | Figura lisa é desenho genérico, e escapava da R8 e da R10 |
| R13 Tinta na medida | De 15% a 85% | Pontos escuros sobre a área | Sem tinta é ilustração colorida. Com tudo é silhueta |
| R14 Sem brilho | Nenhuma mancha | Clara, redonda, cheia e sem tinta em volta | É o reflexo de plástico |

```
node docs/direcao-arte/propostas-fonte/gerar-pecas.mjs /tmp/pecas
python3 docs/direcao-arte/partes/medir-assinatura.py /tmp/pecas/nova/*boitata*.svg --familia fogo --curto
python3 docs/direcao-arte/partes/medir-assinatura.py /tmp/pecas/perigo/{faixa,linha}*.svg --familia perigo
python3 docs/direcao-arte/partes/medir-assinatura.py /tmp/pecas/perigo/marca*.svg --familia marca
```

**Ficam de olho humano, com número no guia:** quanto a cor sai do lugar, quantas cores por tela e o movimento.

- **Registro:** encantado sai 0,7 unidade para a frente e 0,6 para cima. Visagem, 2,6 e 2. A figura espelha inteira: a
  sobra e a tinta pesam sempre **atrás de quem anda**, e não do mesmo lado da tela (02-02).
- **Aviso:** a cor recua 9,5 unidades (4 px), sempre para trás, como quem toma impulso. O rumo quem diz é a linha.
  Quando a mira trava, a cor volta ao lugar. Cor recuada é "ainda mira", cor no lugar é "travou". Custa um carimbo, e
  não oito (02-03).
- **Tinta na figura:** na capa, encantado tem de 40% a 80% e assombração de 55% a 85%. No mapa, visagem tem de 20% a
  45%. Quem está em campo passa de 50%, de propósito: é uma das massas mais escuras da tela.
- **Cores por tela:** até 8 na clareira. No mapa, até 12 tons de cenário, tirados de três cores (papel, água e barro),
  e até 14 cores no que se mexe, no perigo e na interface. O limite antigo, 16 ao todo, eu escrevi sem contar: a minha
  cena tem 22, e o que confunde é cor nova em quem se mexe, e não tom de chão (04-01). Uma cor nova pede tirar outra.
- **Vida na madeira:** na capa, 0, 1, 3 e 5 talhos. No mapa, só dois estados: inteira e quase caindo, com 5. A 53 px,
  3 e 5 são iguais (contestação 01-22). O chefe mantém a barra. **Nenhuma visagem comum tem barra:** decisão T8 do
  CEO, de 27/12. O preço, medido: sem o empurrão, o talho
  mostra 28% das feridas. Com ele, 90%. A barra de hoje mostrava 34% (06-08).
- **Visagem inteira tem a barra lisa.** O corte de família fica no ombro, e o desfiado da barra só nasce do golpe.
  Assim, zero talho parece zero. No mapa, cada talho tem beira de tinta de 1 px, porque papel verde sobre a Neblina
  branca dá 1,4.
- **Perigo mora no chão (pedido do CEO, 27/12).** Pintado antes de qualquer figura, em talhos finos e afastados, na cor
  da terra escurecida. Terra rasa tem contraste 3, funda 5, ponta vermelha 5. Sem contorno claro e sem ponta de seta. A
  largura é a do encosto: 0,6 ladrilho de cada lado. Avisos quase no mesmo rumo viram um corredor só.
- **Aberto mira, fechado já vem.** O sinal é a forma. A cor só ajuda, porque o vermelho some em cinza (06-09). Ele sai
  aos 50% do aviso. Na investida do Corpo-Seco no Duelo, quando a mira trava: 0,75 de 1,1 s.

  | Marca | Ainda mira | Já vem |
  |---|---|---|
  | Investida e Estouro | Talhos de 25 px nas duas beiras | Metade dos talhos, com 45 px, que se encontram no meio |
  | Neblina | Olhos fechados, talhos soltos em volta | Olhos abertos, talhos encostados na cova |
  | Mula | Dentes de 23 px, talhos de 60 | Dentes de 38 px, talhos de 96 que se encontram |
  | Varrida | Anel de lâminas curtas, em duas voltas | Uma volta de lâminas compridas, que fecham o anel |
  | Raízes | Galho aberto | Cada galho dobra e busca o vizinho |

  A beira de fora nunca sai do lugar. Em cinza, o sinal passou de 0 para 1.256 pontos por cena, na metade das cenas.
- **Vermelho só dentro do corredor, no último par.** Leque em volta da pessoa parecia brilho dela, e caiu.
- **O corpo avisa junto:** 9 graus para trás no aviso, 8 para a frente na corrida, e o "!" por cima.
- **Pesa mais o que machuca mais.** Ordem, no fim do aviso, com a investida do Vulto valendo 1: Mula 49, varrida 3,4, três
  raízes 3,2, investida do Corpo-Seco 1,5, Vulto 1 e Neblina 0,9. Teto: 40% da primeira tentativa, com quatro avisos e o
  chefe. Hoje está em 21%. Aviso novo entra nesta conta antes de entrar no mapa.
- **Nada no chão aponta para a pessoa sem machucar.** Sombra, rachadura e enfeite ficam para o outro lado.
- **Minha vida acabando:** o papel amarelo em volta rasga em seis pedaços, com um coração partido pequeno ao lado. O
  corpo não muda, nada cresce e nada fica vermelho em volta. O urucum serrado que eu tinha proposto era igual à marca da
  Neblina, e tapava 49% mais (02-14). O limite de 30% foi medido com o robô: subir para 40% não ajuda (03-05). Em 10 de
  23 quedas ele acende por menos de 1 segundo, então o sinal de **golpe levado** é o que mais conta.
- **Visagem lenta: reprovada, fica para a Etapa 4.** A onda cruzava o corpo e parecia cinto (04-11). A poça atrás dos
  pés parece prato, e prato é o sinal de quem está em campo.
- **Quem está em campo:** três voltas em torno da figura. Tinta colada nela, papel amarelo `#f0cf6a` no meio e tinta
  larga por fora, com 5 px na frente e 7 atrás. O amarelo diz "sou eu" em cor. A tinta larga diz em cinza: ela é uma
  das massas mais escuras da tela (em cinza, 8º lugar na mediana, e a Iara 17º). Só amarelo, largo, caía para 17º
  lugar em cinza. A moldura da faixa de baixo usa o mesmo amarelo.

**Movimento: batida de prelo**

| Movimento | Como é | Com movimento reduzido |
|---|---|---|
| Andar | 4 poses por passada, pela distância andada, e não pelo relógio | Uma pose só |
| Flutuar parada | 8 poses por segundo | Uma pose só |
| Nascer, carimbar | 2 quadros de 60 ms: a cópia do carimbo esticada em 106%, depois 100% | Aparece pronto |
| Levar golpe | O talho abre num quadro. Uma lasca voa por 250 ms | O talho abre, sem lasca |
| Aviso | A pose muda no instante do aviso. Não espera a próxima batida | Pose, "!" e cor deslocada, parados |
| Cair | 3 quadros: a madeira acaba e fica o papel | Some de uma vez |
| **Nunca em quadros** | Lugar no mapa, enchimento do perigo e contagem | Igual |

Mola, quique e deslize suave ficam de fora. O que tem relógio fica liso, porque errar 125 ms ali custa vida.

## 4. O contorno de adesivo que eu mesmo usei

**Fato.** O contorno de papel da combinada variava 0,02 na Neblina e 0,13 no Vulto. É adesivo. O caminho 4, 0,02 e 0,04.

**O que troquei.** A beira agora é papel que sobrou: 1,8 unidade na frente, mais 8 atrás. A tinta também pesa atrás,
com 4,2 unidades de fio.

**O preço que quase paguei.** Na primeira versão a leitura caiu: na Neblina, só 64% da beira tinha contraste 3, contra
87% da combinada. Engrossei a tinta, e não o papel. Medida minha, a 53 px, com tudo desenhado:

| Beira com contraste 3 ou mais | Combinada, dia e noite | Agora, dia e noite |
|---|---|---|
| Neblina | 87% e 97% | 88% e 88% |
| Vulto | 82% e 97% | 99% e 99% |
| Assombro | 81% e 100% | 94% e 93% |
| Boitatá | 86% e 100% | 95% e 95% |
| Entre figuras, em pilha de 18 | 95% e 96% | 98% e 98% |

De dia, nada piorou. À noite, Neblina, Assombro e Boitatá perderam de 5 a 9 pontos, e a pilha ganhou 2. O
`testador-gameplay` conferiu na cena cheia: a beira do bando contra o chão tem contraste 3 em 100% dela (03-06). As
peças novas de 27/12 ele também mediu (04-11): nenhum aviso some, a linha à noite tem 47% da beira legível, e a do
Corpo-Seco, à noite, caiu de 86% para 82%.

### O bando

**Quem abre a pilha é o empurrão, e não o desenho.** O CEO pediu, e a equipe recomenda 0,8 ladrilho
entre uma visagem e outra. Separadas: de 19% para 73% de dia, e 64% à noite. Quase caindo à vista, só com o talho: de 28% para 90% (06-08).

- **A chapa única por tipo saiu do plano.** Só 6 de 790 visagens entrariam nela. O bando em tinta já tinha caído (02-06).
- **O preço:** as marcas do chão ficam mais cobertas. A da Neblina foi de 99% para 69% à vista, em 4 cenas. A pessoa vai do
  3º para o 4º lugar em cor média, e segue em 1º pelo recorte amarelo.

### A mata sozinha na tela (28/12, proposta em `mata.html`)

- **O mapa vai até a beira da janela.** O mundo à vista não muda: 960 por 576. A sobra vira mato de papel em quatro tons, do
  verde da mata para a tinta. As pontas de folha entram até 10 px no mapa, e nunca com linha de tinta: beira com tinta é parede.
- **Sinal é peça solta, sem faixa por trás.** Um fio de tinta e um fio de papel em volta de cada um. Num chão em que um some, o
  outro segura: na água à noite, a tinta dá 1,7 e o papel, 8,6. Os sinais fixos tapam até 2,9% do mapa.
- **Pronto é forma.** A medalha do especial enche de tinta e ganha dentes. Vida baixa parte o coração e mostra o número.
- **Rosto não troca de lugar.** A ordem é a das teclas 1, 2 e 3. Quem está em campo cresce ali mesmo.
- **Golpe levado clareia a figura** por um instante, e o recorte amarelo fica inteiro. Nunca estrela, serrado ou vermelho em volta.
- **O tempo é um cordel.** O sol anda até a porteira, e a caveira marca a hora do Corpo-Seco. Cada nó é um minuto.
- **Transparência, só nas teclas da primeira vez.** O CEO pediu. Tinta a 70%, letra de papel com contraste de 6,1 ou mais.
- **Informação que se junta fica no varal,** presa com pregador: bênçãos, cartas e as visagens do Duelo.

### As portas da clareira (28/12, proposta em `mata.html`)

- **Verde é mato. Papel é porta. Tinta com papel amarelo é "entre agora".** Fechada continua sendo desenho do chão.
- **Porta aberta:** recorte de papel claro, com contorno de tinta que nunca afina, porque o papel só dá 1,4 com a grama.
- **A placa tem sombra dura sempre.** Com o mouse a peça sobe, e apertada afunda.
- **Só uma chama por vez.** Ela dá dois saltos curtos quando a novidade nasce e quando a pessoa volta. Depois para. Com
  movimento reduzido, fica parada.
- **À noite o papel da porta parada escurece** para `#d6d3c1` (tinta em cima: 11,9), para não passar do inimigo.

### O Corpo-Seco é osso

- **Cor de osso `#ead9ab` com contorno de tinta, na mata e no Duelo.** Caveira que se lê antes do corpo. Em preto chapado,
  com olho e boca claros, ele repetia a imagem que tiramos do Saci antigo, e ao lado de um menino negro. Na capa da
  clareira ele continua em tinta, como toda assombração da capa. O `designer-jogo` recomenda manter: na clareira, cor é só de quem está do
  seu lado (T1). É a D8, do CEO.
- **Estado dele é silhueta, e não cor.** Tonto: de joelhos, mãos no chão, cabeça pendurada, cinco talhos abertos.
- **Carimbo por cima dele deixa um palmo de vazio** até a cabeça. Balão de fala abre para o lado em que ele não está.

## 5. O que o medidor respondeu

| Grupo | Passam | O que mais reprova |
|---|---|---|
| Contraexemplos, 6 | 0 | Cada um cai na regra que devia cair, e em mais uma ou duas |
| Truques do `revisor`, 10 | 4 | R11 e R12. Passam uma peça boa espelhada e os três truques novos: genérico, 3D e brilho na paleta |
| Clareira de hoje, 15 | 0 | R1, pelo filtro que treme a beira, e R8: até 50% dos cortes saem em ponta |
| Minha combinada, 10 | 1 | R7 e R6. A Caipora dela passa: o corpo é de tinta cheia |
| Peças novas, 46, **cada uma com a sua família** | 46 | Nenhuma, depois de refeitas |

As 46 são 23 figuras, 20 ícones, a faixa, a marca e a linha. **Elas não são tudo o que a página mostra (04-16).**
Estes estados **não passam**, e ficam para a Etapa 4:

- **Vulto com 5 talhos, no mapa:** R10, só 40% dos cortes no rumo.
- **Vulto com 3 e com 5 talhos, na capa:** R14. O talho aberto conta como mancha de brilho.
- **Iara em campo:** R2, com 6 cores para um limite de 5.
- **Marca completa,** com a figura e o aro de fora: **não medida**. A peça que passa é só o disco.

**Reprovadas pelo `revisor` e refeitas (04-01):** Corpo-Seco, camisa, gorro, juazeiro, cipó e cavaco. A marca e a
linha ainda eram do caminho 3, sem risco nenhum. O Boitatá caía na R10 com 57%: a faixa do corpo virou língua em pé.

**Mudei o medidor, e digo porque sou parte.** Duas contas estavam erradas: a beira do laranja do Curupira contava como
sujeira, e um retângulo de retas perfeitas dava 51% de faceta (hoje dá 100%, e um círculo dá 75%). Entraram quatro
regras novas, R11 a R14. Afrouxei em quatro lugares: a R12 não vale para ícone, que a 20 px é recorte de fora. A R7
não vale para corpo de tinta cheia, que não tem fio, nem para a marca, que fecha por igual e não tem "atrás". A R8 e a
R14 não valem para o perigo, porque a beira da peça corta a ponta do risco.

**Isto não quer dizer que a clareira de hoje é feia.** Ela tem a melhor pose e a melhor silhueta do jogo. O que falta
nela é corte: o traço tem largura igual e ponta redonda, e a beira treme por filtro.

**Limite da prova:** os limites foram escolhidos com estas peças na mesa. A R4 separa pouco: quase tudo passa. E a
paleta é uma lista: três cores permitidas também podem imitar 3D, e isso só o olho pega. Desenho genérico feito com a
paleta da casa e três riscos também passa, e brilho com cantos também (04-16). O medidor barra o descuido. Quem barra
o genérico é o olho, nos itens 25 a 30.

## 6. Checklist de reprovação

Para o `revisor` aplicar sem mim. Um "sim" na coluna "Reprova se" basta.

**Na peça, uma por uma**

| Nº | Confira | Reprova se | Aprovada | Reprovada |
|---|---|---|---|---|
| 1 | Rode o medidor na peça | Der REPROVA | `mapa-vulto-da-capoeira` | `contorno-de-adesivo` |
| 2 | Rode com a `--familia` dela, sempre | Qualquer regra falhar | `faixa-de-perigo` | `risco-de-perigo-fora-do-lugar` |
| 3 | Veja a 53 px, ou 40 px no retrato | Não der para dizer quem é em 1 segundo | `retrato-caipora` | Caipora de hoje, que parece rainha |
| 4 | Olhe a pele | Houver risco solto, listra ou papel vazio no lugar dela | `capa-saci` | Estudo A, em `rosto-saci.jpg` |
| 5 | Olhe o rosto | O olho for disco branco, a boca for clara, ou houver dente em gente | Os quatro do estudo B | Saci de hoje |
| 6 | Ponha os quatro rostos lado a lado | Nariz, boca e idade forem iguais | Segunda versão | A primeira, que tinha uma cara só |
| 7 | Olhe cabelo e adorno | Parecer cocar, coroa ou enfeite indígena sem povo | Cabelo do Curupira, agora | Coroa de pontas de hoje |
| 8 | Olhe o talho de vida | Estiver em encantado, no rosto ou em vermelho, ou a visagem inteira tiver corte na barra | Neblina inteira, de barra lisa | A primeira Neblina, desfiada sem ter apanhado |
| 9 | Tire o corte de origem | A figura contar a mesma coisa sem ele. Então era enfeite | Onda no cabelo da Iara | `engana-o-medidor` |
| 10 | Olhe a mata | O corte dela for um V | Folha partida | V, que é a seta do perigo |
| 11 | Espelhe a figura | A sobra e a tinta pesada não ficarem atrás dela | Vulto virado, na folha da amostra | Mesma luz para os dois lados |

**Contra a cara de pacote pronto**

| Nº | Confira | Reprova se | Reprovada |
|---|---|---|---|
| 25 | Olhe as cores | Houver neon, ou cor que não está na lista da R11 | Vulto rosa, do `revisor` |
| 26 | Olhe o volume | Três tons da mesma cor, luz ou sombra lisa derem volume de 3D | Fantasma em três tons |
| 27 | Olhe mão e rosto | A mão for lisa, de cinco dedos iguais, ou o rosto tiver acabamento de ilustração comercial | `degrade-plastico` |
| 28 | Ponha as cinco pessoas lado a lado | Duas fizerem o mesmo gesto, com o mesmo braço, para o mesmo lado | A minha segunda versão: três acenavam |
| 29 | Troque o nome da figura | Ela servir para qualquer jogo de terror ou de fadas. Nada nela for da quadra ou do golpe | O Corpo-Seco que acenava |
| 30 | Olhe a roupa | For tanga de folha, trapo ou remendo | A minha segunda versão |

**Na cena, com a tela cheia**

| Nº | Confira | Reprova se |
|---|---|---|
| 12 | Olhe a tela inteira | Houver vermelho que não machuca nem é vida da comitiva |
| 13 | Olhe a investida, a faixa e a marca | Alguma passar por cima de figura, tiver contorno claro ou ponta de seta, faltar o risco a 45 graus, ou o vermelho sair da ponta |
| 13b | Olhe quem avisa no meio do bando | Nem a pose, nem o "!", nem a terra em volta dos pés de quem joga aparecerem |
| 14 | Passe para cinza e espere o aviso chegar na metade | O "já vem" não se notar. A forma tem de mudar, e não só a cor |
| 15 | Ponha figura preta ao lado de encantado | Assombração em preto chapado, com olho e boca claros, perto do Saci |
| 16 | Procure número no mapa | Houver número que não é dano nem cura |
| 17 | Passe para cinza e ache a pessoa | Não der para achá-la em 1 segundo, ou dois bichos virarem a mesma mancha |
| 18 | Baixe a vida | O sinal crescer em volta dela, ou for redondo, serrado ou vermelho em volta. O certo é o papel rasgar |
| 19 | Olhe quem avisa | A cor não recuar para trás, ou apontar um rumo diferente da linha |

**Em movimento**

| Nº | Confira | Reprova se |
|---|---|---|
| 20 | Olhe quem anda | A pose trocar pelo relógio, e não a cada quarto de passada |
| 21 | Olhe as passagens de pose | Tiver mola, quique ou deslize suave |
| 22 | Olhe o que tem relógio | Perigo, contagem ou lugar no mapa andarem em quadros |
| 23 | Ligue o movimento reduzido | Sumir alguma informação que existia com movimento |
| 24 | Parta e volte | A folha cobrir mais de 200 a 300 ms de partida, ou o botão da volta não valer desde o primeiro quadro |

## 7. O que só uma pessoa decide

- **O medidor pode ser enganado.** `engana-o-medidor.svg` é uma pedra roxa sem sentido, feita por mim, e passa em
  tudo. Ele diz que a peça foi cortada do nosso jeito, e não que ela é boa.
- **Respeito.** Nenhuma conta diz se o Saci ficou caricato. Os rostos foram contestados pelo `designer-jogo` e
  refeitos. **Ninguém que estuda ou vive essas histórias viu.** Antes da versão para terceiros, alguém precisa ver.
- **Graça e assombração.** O Assombro é engraçado pelo olhar de lado, e isso não se mede.
- **Movimento.** O medidor vê uma imagem parada.
- **Semelhança com artista.** Estas peças saíram de formas nossas e de fatos sobre a técnica
  (`partes/fontes-de-estudo.md`). Quem conhece gravura precisa olhar.
- **O corte de verdade.** É desenho de computador que segue a mecânica do corte. Imagem de madeira cortada por alguém
  seria outra coisa, e diria mais.

## 8. O que muda no GDD

O CEO aprovou em 27/12/2026 os itens 1 (T1), 3 (T11) e 4 (T12). O 2 e o 5 ainda não têm resposta escrita.

1. "Xilogravura em tinta preta" vira "tinta preta, com uma segunda madeira só nos encantados".
2. "Borda irregular de madeira entalhada" vira "borda em facetas no próprio desenho, sem filtro".
3. "Urucum só para vida, perigo e crítico" vira "urucum só para o que machuca e para a vida da comitiva". O
   **crítico** sai: vira tinta, maior, num estouro de papel. A **vida do inimigo** sai: vira tinta. É a decisão T11.
4. "Ouro velho só para lendário" ganha **uma exceção, aprovada**. O olho e a chama do Boitatá ficam a 6 do ouro, abaixo
   do corte de 10, e os dois aparecem na aba Amuletos. O CEO aceitou a exceção (T12).
5. Entram as três proibições da seção 1, e a roupa: pano inteiro, sem tanga de folha. **Algodão é escolha nossa, sem
   fonte.**
