# Expedição variada

Decidido em 24/12/2026 pelos agentes, com autorização do CEO, depois de um debate em duas rodadas. O pedido:
"não senti tanta necessidade de acelerar a luta, mas sim de diversificar (é mais do mesmo sempre durante os 5
minutos)". A inspiração vem de jogos de sucesso, adaptada e nunca copiada.

Os números abaixo são o ponto de partida. O que vale é o que está em `src/data`. As medidas e o que mudou depois
estão em `docs/calibragem-v8.md`.

## O que foi medido antes

- Na dupla do CEO, quase tudo que é novo aparece até **0:24**. Depois, só o Corpo-Seco, aos 4:00.
- Os minutos 2 e 3 têm 98% dos mesmos acontecimentos. Duas partidas seguidas se parecem de 86% a 97%.
- De 35% a 48% do tempo é recuando, e de 25% a 42% é rodando no mesmo lugar.
- Todas as visagens eram o mesmo quadrado vermelho, e todos os encantados, o mesmo amarelo.

## As quatro partes

### 1. Cara própria

Cada visagem e cada encantado tem forma e cor próprias, desenhadas no canvas. Só o Corpo-Seco leva nome no
mapa. Sem isso, nenhuma formação se lê.

### 2. Viradas da mata

Aos **0:40, 1:30, 2:20 e 3:10** a mata muda. São quatro viradas, sorteadas sem repetir entre cinco.
Nas Promessas altas o Corpo-Seco chega antes, e cabem menos: três na 4, e duas da 5 em diante.

1. **O galo canta.** Por 6 segundos nada nasce. As visagens perdem a pista por 3 segundos. As que estão fora da
   tela se recolhem, com a vida que tinham. Nenhuma visagem que a pessoa está vendo some.
2. **A virada chega** e dura uns 20 segundos. Quem se recolheu volta em formação, com a mesma parte da vida.
3. As ondas de sempre recomeçam.

Se a tela esvaziar durante a virada, chegam mais visagens dela por uma beira da tela (desde 26/12/2026). No respiro
do galo, não.

| Virada | O que vem | O que a pessoa faz |
|---|---|---|
| **Estouro** | uma fila de 5 Vultos ou mais avisa e investe junta, atravessando a tela | sai da linha ou se protege atrás de uma árvore |
| **Cerração** | só Neblinas, que somem juntas, e a vista encurta | lê as marcas no chão |
| **Atoleiro** | Assombros enchem o chão de lama | escolhe o caminho |
| **Mula sem cabeça** | uma faixa acende no chão, e a Mula atravessa queimando tudo, até as visagens | atrai o bando para a faixa e sai a tempo |
| **Botija** | uma luz foge com um prêmio | persegue, em vez de fugir |

- Virada que ainda estaria no mapa quando o Corpo-Seco chega é pulada (a menos de 30 segundos dele).
- Quem se recolhe não foi derrotado, então nunca entrou na bolsa: a regra 1 continua valendo.
- O que a Mula derruba conta como visagem derrotada.

**De onde vem:** Vampire Survivors tem ondas com formação própria, e Brotato tem respiro entre elas. Aqui quem
corta a luta é o galo, que na tradição espanta assombração. A Botija é o tesouro que uma alma mostra.

### 3. Tocos

Em toda virada, menos na Botija, acendem **dois tocos** no mapa: um com cura de 25%, outro com uma bênção. Ficar 3
segundos somados no círculo de um deles paga o prêmio e apaga o outro. No fim da virada, os dois se apagam.

O círculo tem **2,6 ladrilhos** de raio, com chão livre. A pessoa roda dentro dele e desvia enquanto enche. Eram 1,3
até 26/12/2026: o CEO achou pequeno demais, porque encher era ficar parado apanhando. Com 2,2, cada toco custava 5,5% da
vida. Com 2,6, custa 3,7%, contra 7,0% do antigo.

O prêmio depende dos pés, e nunca do dano: quem está fraco também consegue. Aqui os golpes que afastam
visagens (Pés virados, Assobio, Redemoinho) ganham hora certa.

**De onde vem:** os altares opcionais de Risk of Rain 2 e as portas de Hades, que mostram o prêmio antes. Aqui é o
toco onde se deixa oferenda.

### 4. Cada encantado bate do seu jeito

O golpe continua automático. O alvo principal leva o golpe inteiro. O extra vale 0,6 de um golpe
(era 0,4 até a calibragem v8).

| Quem | O golpe | Convida a |
|---|---|---|
| Saci | atravessa e acerta mais uma atrás | alinhar as visagens |
| Curupira | sai também um para trás | fugir puxando a fila |
| Iara | espirra em quem está perto do alvo e deixa lento | bater no meio do bando |
| Caipora | pula para mais uma visagem | juntar o bando |
| Boitatá | deixa queimando | bater e trocar de alvo |

Contra a bola de neve, Mão benta e Vento a favor param em 3 vezes, e Dois caminhos e Pés bem virados, em 1.

**De onde vem:** em Vampire Survivors cada personagem começa com outra arma. Aqui a arma troca no meio da luta,
com as teclas 1, 2 e 3.

## O que ficou de fora, e por quê

| Ideia | Motivo |
|---|---|
| Roda que cerca a pessoa | só 4% dos lugares da Beira cabem a roda inteira |
| Galo que apaga todas as visagens | jogaria fora o dano de umas 45 visagens por partida |
| Visagem guia com o prêmio, Vulto velho | o golpe vai na mais perto: a guia caiu em menos de 10% das vezes |
| Olé, investida que bate na árvore e deixa tonta | quase não acontece hoje. É a primeira da fila para depois |
| Bênção que muda o golpe da comitiva toda | não dá motivo para trocar de encantado |
| Golpe emprestado de quem não saiu | prometeria pacto com iniciais que nunca entram |

## O que foi medido depois

Seis comitivas, dois mapas, 12 partidas por caso, com o dano das visagens reduzido para a partida durar os 5 minutos:

| | Antes | Depois |
|---|---|---|
| Tipos de acontecimento por partida | 12 | 18 a 21 |
| Maior tempo sem nada novo | 107 a 200 s | 66 a 107 s |
| Minutos 2 e 3 com os mesmos tipos | 77% a 100% | 73% a 82% |
| Visagens da dupla do CEO (Curupira e Caipora) | 12 a 23 | 43 a 53 |
| Duas partidas seguidas iguais | 86% a 97% | 81% a 86% |

**Meta que não bateu:** duas partidas seguidas ainda são parecidas em mais de 60%. Essa conta soma tudo o que acontece, e
golpe, encostada e visagem comum são a maior parte. Além disso, o jeito de jogar usado nela não vai aos tocos nem corre
atrás da Botija. Se a sensação de repetição continuar com gente jogando, a próxima ideia da fila é o Olé.

## Regras que não mudam

As 12 regras do `CLAUDE.md`. A cena nunca é salva, e `saveVersion` continua 7. Todo sorteio vem de quem chama, então a
mesma seed dá a mesma partida. As metas de equilíbrio são as de antes: na Promessa 0, de 50% a 75% chegam ao fim,
e o cauteloso rende de 1,5 a 2,5 vezes a clareira.
