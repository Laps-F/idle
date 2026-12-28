# Quanto custa cada caminho

Etapa 3 da direção de arte. Escrito pela `interface-jogo` em 26/12/2026, sobre o commit `0893e3f`. Nada do jogo mudou.
Aqui só entra **custo**. Leitura é do `testador-gameplay`, e beleza é do `diretor-arte`.

**Como ler.** Arquivo sem pasta fica em `src/components/expedition/`. `motor.js` e `estilo-N.js` ficam em
`docs/direcao-arte/comparacao-fonte/`. *Medido* saiu de script. *Conta* é estimativa minha.

| Caminho | O que é |
|---|---|
| 1b | o mapa de hoje, só com os consertos de leitura (`versao-1b-consertado.js`, `versao-1b.diff`) |
| 2 | cordel fiel, uma tinta só |
| 3 | cordel com uma cor chapada por criatura |
| 4 | cordel leve |
| 3+4 | as figuras, os perigos e o painel da 3 no cenário da 4 (`versao-34-combinada.js`) |

## A combinação 3+4, recomendada pelo `diretor-arte`

**Custa o mesmo que a 3.** Troca só chão, trilha, mata e água, e fica mais fácil de entregar aos poucos.

| | 3+4 |
|---|---|
| Por quadro, medido | 4,1 a 4,2 ms. A 3, nas voltas mais calmas dela, de 3,7 a 4,2 ms: empate |
| Primeira pintura, medida | 215 a 268 ms. Perto de 140 ms são o entalhe |
| Trocar para a noite, medido | 36 a 42 ms |
| Esforço | grande: 17 arquivos, perto de 700 linhas (conta) |
| Risco | médio |
| Desenhos | os mesmos 36: 31 na amostra e 5 a fazer |
| Testes que quebram | de 12 a 15, como na 3 |

- **O risco muda de lugar.** O cenário sem tinta preta briga menos com as figuras. Em troca, a parede fica discreta, e
  quem joga precisa ver onde não passa.
- **O que ela não barateia:** as figuras são as da 3, com 258 peças, contra 107 da 4. É ali que está o trabalho.
- **Primeira entrega pequena:** a 1b. Depois, só o chão, a trilha, a mata e a água da 4: um arquivo principal
  (`mapGround.ts`), nenhuma figura nova e nenhum teste quebrado (medi só a troca das cores do chão).
- **A ordem da seção 4 continua valendo, e melhor que na 3.** No meio do caminho, as figuras de hoje ficam sobre um
  chão calmo, sem tinta. Só o passo 9 muda: primeiro o mapa só de dia, e depois a noite, fixa na hora da saída.
- **Dúvida:** ninguém viu ainda as figuras de hoje sobre o cenário da 4. Vale desenhar essa mistura antes do passo 3.

**As versões 2, 3 e 4 mudaram depois da primeira medida.** Medi de novo: o tempo por quadro e a primeira pintura não
mudaram além do ruído. Só a 3 melhorou num ponto: pintar o mapa caiu de 65 para 31 ms, e trocar para a noite, de 75
para perto de 40 ms. Esperei a máquina ficar livre, mas ela oscilou. Das sete voltas da 3+4, usei as três mais calmas.
As outras foram de 4,5 a 6,2 ms.

**Momentos que faltavam nas amostras**

| Já aparecem | Ainda faltam |
|---|---|
| luz do respiro, com o galo | nome da virada |
| "Corpo-Seco chega em N s" | clarão da visagem que leva golpe |
| personagem ferida | inclinação de quem investe |
| Redemoinho, em todas | pulo do caititu, brasa no chão e rastro do golpe |
| | estouro do prêmio e rastro da Botija |
| | fogo e brasas atrás da Mula |
| | segunda pose de Caipora, Boitatá, Mula e labareda |

Os que faltam entram nos passos 6, 7 e 8. Nenhum impede a escolha do caminho.

## Resumo dos quatro caminhos

| | 1b | 2 | 3 | 4 |
|---|---|---|---|---|
| Esforço | pequeno | grande | grande | grande, o menor dos três |
| Risco | baixo | alto | médio | médio |
| Arquivos do jogo | 4, **feito** | 17 | 17 | 17 |
| Linhas novas | 123, **feito** | perto de 600 (conta) | perto de 700 (conta) | perto de 550 (conta) |
| Desenhos | 1, **feito** | 36: 31 na amostra e 5 a fazer | igual | igual |
| Testes que quebram | **nenhum**, medido | de 12 a 15, e 1 contradiz a ideia | de 12 a 15 | de 12 a 15 |
| Tempo por quadro, medido | 2,7 a 2,9 ms | 3,9 a 4,0 ms | 4,0 a 4,1 ms | 3,8 a 4,2 ms |

## 1. O que medi

Mesma cena de `cena-base.json`, 120 quadros com o bando andando, mediana de 7, Chrome sem placa de vídeo. As cinco
versões passam pelo mesmo contrato do método de leitura, com a figura parada. Os números de hoje saem um pouco maiores
que os 2,2 ms da seção 6 de `interface.md`, porque o contrato recria a tela a cada quadro. Fiz duas voltas, e a mesma
versão variou até 0,4 ms de uma para a outra: diferença menor que essa é ruído.

| | 1, hoje | 1b | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Por quadro | 2,6 a 3,0 ms | 2,7 a 2,9 ms | 3,9 a 4,0 ms | 4,0 a 4,1 ms | 3,8 a 4,2 ms |
| Primeira pintura | 48 a 68 ms | 61 a 63 ms | 277 a 321 ms | 229 a 284 ms | 277 a 293 ms |
| Mapa inteiro, já aquecido | dentro da linha de cima | igual | 59 a 73 ms | 31 ms | 26 a 34 ms |
| Trocar para a noite | não existe | não existe | 64 a 103 ms | 38 a 40 ms | 37 a 53 ms |
| Cada carimbo de figura | 0,5 ms | igual | 0,6 ms | 0,7 ms | 0,5 ms |
| Camadas do mapa | 5,9 MB | 5,9 MB | 11,8 MB | 11,8 MB | 11,8 MB |
| Carimbos da cena, figura parada | 1,3 MB | 1,3 MB | 0,8 MB | 0,9 MB | 0,9 MB |

- **A 1b foi medida de novo** depois dos três consertos finais, ao lado da de hoje. A diferença entre as duas é ruído.
  Com a máquina ocupada, as duas passaram de 4 ms em algumas voltas: usei as duas voltas mais calmas.
- **Nenhum caminho ameaça os 60 quadros por segundo.** O pior gasta 4,2 dos 16,7 ms.
- **O que pesa é a primeira pintura.** De 165 a 193 ms dela são o entalhe: ele mede cada caminho com um SVG da página
  (`motor.js:47`). A borda anda menos de meio pixel no mapa. Nas versões 2 e 3, só 8% dos pixels da figura mudam, e a
  olho nu quase não se vê. **Sem o entalhe nas figuras, a primeira pintura cai para algo entre 65 e 145 ms** (conta).
- **Com a passada do jogo, há mais carimbos.** Hoje são 204 na cena-base, com 4,7 MB. Nos novos, a folga em volta da
  figura é maior: perto de 6 MB (conta).

## 2. Dá para fazer no canvas do jogo?

**Sim, nos quatro.** As amostras usam só canvas 2D, caminhos na prancha de 120 e carimbos, como o jogo. A lista de
camadas da amostra (`d`, `c`, `w`, `dentro`) vira quase direto a do jogo (`path`, `fill`, `line`, `isDetail`, em
`creatureShapes.ts:44-49`). Copiar as figuras é trabalho mecânico.

**O que não dá como está, em 2, 3 e 4:**

1. **Entalhe na hora de desenhar.** Lento na primeira vez e não roda nos testes, que não têm SVG. Nas figuras, tirar.
   Na beira da mata e da água, fica: ali a conta é própria e barata.
2. **Só há uma pose por figura.** O jogo alterna duas em Caipora, Boitatá, Mula e labareda. São 4 desenhos a fazer.
3. **Faltam estados e momentos que o jogo tem.** A lista atual está na seção do alto. Cada um precisa do estilo novo,
   ou vai parecer de outro jogo.
4. **O nome de cada carimbo é montado com `JSON.stringify` a cada figura e a cada quadro** (`motor.js:118`). No jogo,
   nome fixo.
5. **Duas camadas do mapa inteiro.** No jogo, basta uma: `drawSolidTiles` já repõe a árvore por cima da lama. Volta a
   6 MB.

**Só na 2:** o corte claro tem a cor do papel (`estilo-2.js:117`). Todo carimbo depende do bioma e da hora. Com a paleta
fixa na partida, não pesa.

**Para comparar a 1b com as outras.** A primeira 1b não tinha três consertos que as versões 2, 3 e 4 já traziam. Agora
tem:

- na pilha, só quem está na frente mostra a barra de vida, e o Corpo-Seco mostra sempre;
- vários "!" colados viram um, e o mesmo vale para o "?";
- sai o aro vermelho onde a Neblina sumiu.

A nota da 1b em `nota-leitura.md` é da **versão anterior** e precisa ser medida de novo.

## 3. Cada caminho

### 1b, consertado

- **O que mudou, medido no diff:** `mapRenderer.ts` (95 linhas a mais, 31 a menos), `figurePainter.ts` (13 e 3),
  `thingShapes.ts` (14, o coração partido) e `mapEffects.ts` (1 e 2). São nove consertos: 123 linhas a mais e 36 a
  menos. Compila, passa no lint e no build.
- **Testes:** os 768 passam sem mudar nenhum. Faltam uns 9 novos, um por conserto.
- **O aro sai também do Vulto.** O aviso do motor não diz quem avisou (`src/domain/types.ts:1019`). O Vulto continua
  com "!", tremor e linha. Nas cenas de medida, que já trazem o aro gravado, um trecho no fim de
  `versao-1b-consertado.js` o tira.
- **Uma decisão minha:** a cor de estado agora fica por dentro do contorno em **todos** os estados, e não só na
  lentidão. É o mesmo trecho de código. O clarão do golpe levado e o vermelho de quem se fere cobrem um pouco menos.
- **Noite:** 11 cores novas de chão. Figura não muda, porque a beira de papel já a separa.
- **Outros biomas:** 11 cores por bioma, à mão. É o caminho em que bioma sai mais caro, porque nada deriva do papel.
- **Criatura nova:** como hoje. Um desenho de 10 a 20 linhas. O teste já cobra.
- **Risco baixo.** O que se perde: as duas telas continuam parecendo de jogos diferentes.

### 2, cordel fiel

- **Arquivos:** os do quadro abaixo. Figuras com 7 a 31 camadas cada.
- **Testes:** os 12 de cor, mais até 3 se "← Clareira" perder a seta no texto. **Um teste contradiz a ideia:**
  `tests/creatures.test.ts:124` diz que "as cores também separam". Numa tinta só, ele passa por acaso ou perde o
  sentido. Mudar pede decisão.
- **Noite e biomas:** quase de graça. Tudo sai do papel.
- **Criatura nova: a mais cara.** As visagens se separam por valor: vazada, listrada e cheia. Os três lugares já têm
  dono. A próxima pede um meio-tom novo e uma rodada de leitura contra todas as outras.
- **Risco alto:** muita tinta no mesmo tom, e qualquer erro de leitura só se resolve redesenhando.

### 3, cordel com cor chapada

- **Arquivos:** os do quadro abaixo. Figuras com 8 a 55 camadas. A Caipora sozinha tem 55.
- **Testes:** os 12 de cor, mais até 3 da seta. A regra "cores também separam" continua valendo.
- **Noite e biomas:** a paleta já deriva do papel (`estilo-3.js`, `paleta`). A figura não muda, fora o recorte de quem
  está em campo.
- **Criatura nova:** um desenho e **uma cor livre**. Já há 10 em uso, e a nova precisa se separar delas e dos 12 papéis.
  Daqui a umas 5 criaturas, a cor acaba (opinião), e a forma decide sozinha.
- **Risco médio:** o detalhe é o maior dos três, e detalhe em 53 pixels custa revisão.

### 4, cordel leve

- **Arquivos:** os do quadro abaixo. Figuras com 4 a 22 camadas, as mais simples.
- **Testes:** iguais aos da 3.
- **Noite e biomas:** igual à 3. A água da noite tem cor fixa: falta derivar por bioma.
- **Criatura nova: a mais barata dos cordéis.** Poucas peças e uma cor livre, com o mesmo limite de cores da 3.
- **Risco médio:** é a mais longe da xilogravura da clareira. Se a pergunta for "parece o mesmo jogo?", pode ter
  retrabalho.

### Arquivos e testes comuns a 2, 3 e 4

| Parte | Arquivo |
|---|---|
| Paleta por bioma e hora | um novo, mais `src/store/expeditionSelectors.ts` (bioma do mapa) |
| Chão, trilha, mata e água | `mapGround.ts` |
| Figuras e estados | `creatureShapes.ts`, `figurePainter.ts` |
| Toco, prêmios, golpes, ícones | `thingShapes.ts`, `stumpDrawing.ts`, `attackDrawing.ts`, `botijaDrawing.ts` |
| Perigos | `dangerLanes.ts`, `muleDrawing.ts`, `mudDrawing.ts`, `mapRenderer.ts` |
| Névoa, respiro, efeitos | `forestDrawing.ts`, `mapEffects.ts` |
| Painel, letras e setas | `mapRenderer.ts`, `edgeArrows.ts` |
| Textos que citam cor | `ExpeditionSidePanel.tsx:188-201`, com aprovação |

*Medido:* troquei todas as cores de uma vez numa cópia. Quebram 12 testes: 11 em `tests/prizeScreen.test.ts` e 1 em
`tests/forestScreen.test.ts`. Todos comparam o código da cor. O conserto é ler a cor do código em vez de repeti-la,
uma vez só, e serve para qualquer caminho.

**Os 36 desenhos:** 10 figuras, 4 segundas poses, 6 golpes, 11 coisas (toco, cura, bênção, pote, pegada, laço, porteira,
vida, coração partido, brasa e faísca) e 5 terrenos (chão, trilha, água, mata e lama). Faltam as 4 poses e a faísca.

## 4. Entrega aos poucos, com o jogo em pé

Cada passo pode ir ao ar sozinho. A ordem serve para 2, 3 e 4, e os dois primeiros não dependem da escolha.

| Passo | O que entra | Por que nesta ordem |
|---|---|---|
| 1 | A 1b inteira | já feita em cópia, sem quebrar teste |
| 2 | Paleta num arquivo só, e os 12 testes lendo dela | tira o custo de todos os passos seguintes |
| 3 | Chão, trilha, mata e água | é o que mais une as duas telas, e a beira de papel já protege as figuras |
| 4 | Perigos: faixa, marca e linha | mudam juntos, para o vermelho ter um sentido só |
| 5 | Letras e painel | sem risco para a leitura do mapa |
| 6 | Visagens e chefe, todos juntos | bando com dois estilos misturados é o pior momento de leitura |
| 7 | Encantados, um por vez, com o golpe de cada um | só um está em campo |
| 8 | Prêmios, Botija, Mula, névoa e efeitos | aparecem pouco |
| 9 | Noite e biomas | só trocam a paleta |

**Meio do caminho estranho:** entre os passos 3 e 6, as visagens de hoje ficam sobre o papel. Na 4 incomoda menos,
porque as figuras dela são as mais próximas das atuais. Na 2, mais: juntaria o passo 6 ao 3.

**A primeira entrega pequena de cada um**

| Caminho | Primeira entrega |
|---|---|
| 1b | os nove consertos e os testes deles |
| 2 | a 1b e, depois, chão **e** visagens juntos. Não dá para começar menor sem misturar estilos |
| 3 | a 1b e, depois, só o chão de papel com mata e água |
| 4 | a 1b e, depois, só o chão no tom do papel. É a menor: não tem tinta preta no cenário |

## 5. Minha ordem, só pelo custo

1. **1b.** Está pronta, mexe em 4 arquivos e não quebra teste. É também o primeiro passo dos outros três, então não se
   perde nada ao fazer antes.
2. **4.** Figuras com menos peças, cenário mais rápido de pintar e criatura nova mais barata.
3. **3.** Mesmos arquivos e testes da 4, com mais que o dobro de peças nas figuras (258 contra 107). O custo a mais é
   desenho e revisão, e não código.
4. **2.** O código custa o mesmo, mas a primeira entrega é grande, a criatura nova é cara e um teste contradiz a ideia.

Entre 3 e 4 a diferença é pequena: só o desenho das figuras. **O custo não deve decidir entre as duas.**

## 6. Recomendação sobre o entalhe

As figuras podem perder o entalhe no jogo. Em 53 pixels ele quase não se vê e custa mais da metade da primeira
pintura. Se o CEO quiser mantê-lo, os caminhos precisam ser gerados antes, fora do jogo. As amostras ficam como estão.

## 7. Dúvidas

1. O teste "as cores também separam" muda, se a escolha for a 2?
2. Não medi em computador com placa de vídeo, em Firefox nem em Safari. As linhas (só do que a amostra já desenha), a
   memória com a passada e a primeira pintura sem entalhe são contas, e não medidas.
3. As amostras podem mudar depois da leitura. Os números valem para os arquivos de 26/12/2026, 14:18.
