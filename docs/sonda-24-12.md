# Sonda do CEO, 24/12/2026

Três partidas na Beira da Mata, Promessa 0, com som e sem nenhuma melhoria comprada, na versão `ec99d08`. O
Diário foi lido com `npm run robo -- --diario <arquivo>`. As medidas do robô são do `testador-gameplay`: 20
partidas por comitiva, perfil agressivo, reação de 0,3 s.

## O que o CEO disse

As três partidas terminaram em queda por falta de paciência, e não por dificuldade. Daria para terminar todas,
mas demoraria, porque as visagens demoravam a morrer. Só o chefe seria um desafio maior, e dá para chegar nele
com certeza.

## O que o Diário mostra

| Partida | Comitiva | Durou | Visagens | Nível | Golpes levados | Especiais | Trocas |
|---|---|---|---|---|---|---|---|
| 1 | Iara | 74 s | 10 | 3 | 34 | 2 | 0 |
| 2 | Iara e Caipora | 78 s | 21 | 8 | 46 | 8 | 3 |
| 3 | Iara, Caipora e Boitatá | 85 s | 36 | 12 | 41 | 8 | 1 |

- A bolsa rendeu 3,7 vezes o que a clareira renderia no mesmo tempo (mediana).
- O Corpo-Seco nunca chegou, porque ele aparece aos 4 minutos.
- As quedas **não medem dificuldade**: o CEO desistiu de lutar.
- Entre as partidas 1 e 2 passaram 4 min 36 s de relógio, mas o tempo de jogo subiu cerca de 4 horas. Bate com
  o botão "Simular 12 horas fora" do `?debug`. Se foi isso, as partidas 2 e 3 não são de começo de jogo, e é
  por isso que o nível subiu de 3 para 8 e 12. O Diário não marca esse atalho nem guarda as melhorias.

## Por que as visagens demoram a morrer

**Fatos medidos**

1. Na Promessa 0, o nível das visagens sobe junto com o dano de quem sai. Mais dano não acelera quase nada:
   em 60 s, a Iara derruba 9,4 visagens sem melhoria e 9,8 com quatro vezes o dano. O que acelera é a
   velocidade do ataque: 14,8 com Passo ligeiro no nível 30.
2. O nível sai da **média** do dano do grupo. Quem bate menos que a média sofre: no trio, a Iara precisa de 7,5
   golpes por visagem, e o Boitatá, de 1,5. **Juntar alguém forte deixa o inicial mais lento.**
3. Aos 60 s, a visagem nova já está 2 níveis acima, e a Neblina passa de 3 para 5 golpes da Iara.
4. O golpe vai sempre na visagem mais perto, então o dano se espalha entre várias.
5. Derrubar não esvazia o mapa: há cerca de 9, 12 e 15 visagens nos três primeiros blocos de 30 s.

| Quem está na frente, sem melhorias | Segundos por visagem no 1º minuto | Primeira derrota |
|---|---|---|
| Saci | 3,6 | 3 s |
| Iara | 6,3 | 7 s |
| Curupira | 12,4 | 11 s |
| Iara, com Caipora | 13,2 | 23 s |
| Saci, com Caipora e Boitatá | 17 | 20 s |
| Iara, com Caipora e Boitatá | 44 | 44 s |
| Boitatá, no trio da Iara | 2,8 | 1 s |

**Inferência**

- O ritmo das partidas do CEO bate com o do jogo (8, 16 e 25 visagens por minuto). Na terceira, o Boitatá
  provavelmente ficou quase sempre na frente, porque o Diário não guarda quem estava em campo.

**Dúvida**

- A terceira partida já foi rápida (uma visagem a cada 2,4 s), e o CEO saiu no mesmo ponto. A demora por visagem
  pode não explicar tudo. Outras causas possíveis: o mapa nunca esvaziar, ou faltarem 3 minutos e meio.

## O que falta decidir: duas opções

Medidas do `designer-jogo`, com as regras novas de 24/12: Beira, reação de 0,3 s, 20 partidas por célula. São
simulações por script. Nenhuma das duas está no jogo. A coluna "Hoje" não é igual à tabela de cima, porque aqui
valem as regras novas e quem está na frente nunca troca.

**Opção 1: ninguém bate abaixo da média do time.** Em campo, o dano é o maior entre o próprio e a média de quem
saiu. Quem sai só não sente diferença.

**Opção 2: a opção 1, e na Promessa 0 as visagens têm 2/3 da vida.** O chefe mantém a vida inteira, e as
encostadas não mudam.

| Segundos por visagem no 1º minuto, sem melhorias | Hoje | Opção 1 | Opção 2 |
|---|---|---|---|
| Saci só | 3,8 | 3,8 | 2,4 |
| Iara só | 6,5 | 6,5 | 4,1 |
| Curupira só | 12,8 | 12,8 | 8,1 |
| Trio, com o Saci na frente | 26 | 3,4 | 2,5 |
| Trio, com a Iara na frente | 57 | 6,7 | 4,5 |
| Trio, com o Curupira na frente | 63 | 10,7 | 5,6 |

| Duplas e trios, partida inteira | Hoje | Opção 1 | Opção 2 |
|---|---|---|---|
| Visagens por partida | 33 | 52 | 85 |
| Chegam ao fim | 20 de 180 | 28 de 180 | 58 de 180 |
| Vencem o chefe | 0 | 2 | 8 |
| Bolsa ÷ clareira | 1,2 a 3,0 | 1,6 a 3,4 | 2,1 a 5,2 |

- **Recomendação:** a 2, porque a partida mais lenta do CEO foi a da Iara sozinha, e a 1 não mexe nela.
- **Preço da 2:** a bolsa passa da meta (até 7,6 vezes a clareira num caso) até a calibragem completa.
- **Nas duas:** as Promessas 2 e 3 ficam mais fáceis para grupos, e treinar um encantado fraco acelera menos.
- **Nas duas:** comprar dano continua sem acelerar a Promessa 0. Só aumenta a bolsa. Quem acelera é o Passo
  ligeiro, e a tela precisa dizer isso.
- **Descartadas:** visagens com 2 golpes de vida para todo mundo (a Iara no trio ainda leva 17 s, e as Promessas
  ficam mais duras), nível pelo mais fraco (derruba as Patacas) e todos com o dano da média (só enfraquece o
  Boitatá).

## Roteiro da próxima sessão

Com a opção escolhida já no jogo. Uns 30 minutos, com som, num salvamento novo.

1. Escolher a Iara, comprar as melhorias que quiser por uns 5 minutos na clareira e partir para a Beira na
   Promessa 0. **Tentar ir até o fim.**
2. Repetir com a Iara e a Caipora, e depois com o trio. Se der, uma partida na Promessa 1.
3. Se der vontade de parar no meio, parar mesmo, e anotar na hora o que cansou.
4. Baixar o Diário no fim.

Perguntas, nesta ordem:

1. O que aconteceu na partida de que você mais lembra?
2. Teve um momento em que quis sair? O que estava acontecendo?
3. Quem ficou mais tempo na frente, e por quê?
4. A marca da Neblina deu tempo de reagir?
5. Alguma queda pareceu injusta?
6. Jogaria mais uma agora?

**Leitura:** se a resposta da 6 for "não" mesmo com as visagens caindo rápido, o problema não é o ritmo. Aí a
conversa é sobre mudar o jogo (`claude/debate-de-prioridades.md`, no Projeto).
