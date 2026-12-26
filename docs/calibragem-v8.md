# Calibragem v8: comitivas que existem e a expedição variada

Feita em 24 e 25/12/2026, com o robô, depois das quatro partes de `docs/expedicao-variada.md`. As calibragens de antes
usavam Saci, Iara e Curupira juntos, que o jogo não permite.

**Em uma frase:** na Beira os trios foram de 8% para 55% de chegada ao fim, a escada das Promessas ficou nas metas, e
sobraram quatro pontos que nenhum número permitido resolve (veja "O que não coube").

## Metas

**Propostas pelo líder em 24/12/2026. O CEO ainda não confirmou.** Promessa 0, reação 0,3, com as três iniciais
sozinhas, com a Caipora, e com a Caipora e o Boitatá, nos dois mapas, depois de 5 e de 20 minutos de clareira.

| Nº | Meta | Medido | Situação |
|---|---|---|---|
| 1 | Trio com 20 min chega ao fim em 50% a 75% (média de cauteloso e agressivo) | 55% na Beira, 43% no Brejo | Beira sim, Brejo não |
| 1 | Dupla, 30% a 75% | com 20 min, 70% e 53%; com 5 min, 51% e 43% | sim na média, 3 duplas fora |
| 1 | Sozinha, até 80% e nunca abaixo de 20% | com 20 min, de 23% a 93%; com 5 min, de 3% a 83% | não: Saci acima, Curupira e Iara abaixo |
| 2 | Bolsa do cauteloso, 1,5 a 2,5 vezes a clareira | 25 de 36 grupos | em parte |
| 2 | Agressivo até 2,2 vezes o cauteloso | 34 de 36 grupos | sim |
| 3 | Mediana de 60 s ou mais por partida | a menor é 174 s | sim |
| 4 | Escada: 70% ou mais na diferença -2, 30% a 50% na 0, 10% a 20% na +2, menos de 5% na +4 | 89%, 35%, 15% e 0% | sim |
| 5 | Mula e Estouro, até 35% da vida perdida | 11% nos 20 s das duas viradas; 0,5% da faixa da Mula | sim |
| 6 | Prêmios pagos, 40% a 80% | 63% no total; por grupo e perfil, de 25% a 100%, com 41 de 72 dentro | sim no total |
| 6 | Cura escolhida com a vida baixa | 61% das vezes abaixo de 50% de vida, 3% acima de 75% | sim |
| 7 | A inicial que mais derruba, até 2 vezes a que menos derruba | de 2,7 a 3,3 vezes (era de 3,2 a 5,3) | não |

## Números que mudaram

Os três da encostada mudaram de novo em 26/12 (veja o fim deste arquivo).

| Número | Antes | Depois | Por quê |
|---|---|---|---|
| `contactTeamBonus` da Beira (`world.ts`) | 0,5 | 0,05 | Foi calibrado com um trio impossível. Numa rodada só com ele em zero, os trios da Beira foram de 3% para 62% |
| `enemyContactTeamBonus` (`balance.ts`) | 0,05 | 0 | Vale só para o Brejo, onde trio e dupla também sofriam |
| `enemyContactHpFraction` (`balance.ts`) | 0,03 | 0,04 | O começo era leve demais, e a vida acabava quase toda no fim |
| `enemyContactGrowth` (`balance.ts`) | 1,18 | 1,12 | O par da linha de cima: a encostada pesa mais até 5 níveis acima e menos do sexto em diante |
| `extraShare` (`attacks.ts`) | 0,4 | 0,6 | Ajuda quem bate devagar. O líder pôs o teto em 0,6: acima disso deixa de ser extra |
| `extraTargets` do Saci (`attacks.ts`) | 2 | 1 | Ele já derrubava mais que todos. A frase na tela mudou junto |
| `goldMultiplier` e `xpMultiplier` da Beira (`expeditionLoot.ts`) | 3,25 | 2,7 | Mais gente chega ao fim e leva o dobro. Sem isso, só 16 dos 36 grupos ficavam na meta 2 |
| `goldMultiplier` e `xpMultiplier` do Brejo (`expeditionLoot.ts`) | 3,35 | 2,85 | O mesmo. O Brejo segue pagando mais por visagem |
| `stampede.minLine` (`forestTurns.ts`, novo) | não existia | 5 | De 22% a 31% das filas do Estouro saíam com 3 Vultos ou menos. Agora nenhuma sai com menos de 5 |

Mudou também uma regra, por decisão do líder: o segundo projétil do **Curupira** sai para trás de quem anda, e não para
o lado oposto ao do alvo. Quem foge tem o bando atrás, e antes o tiro saía para o vazio.

### Depois da calibragem: a recarga do Curupira

O líder aplicou por último a recarga dos Pés virados de 8 para 6 segundos (`src/data/specials.ts`), porque o Curupira
sozinho continuava longe da meta. A tabela de metas, lá em cima, e as tabelas mais abaixo são de
**antes** dessa troca. A escada foi refeita depois dela e continua nas metas: 81%, 35%, 15% e 0%. Medida dela, com 20 partidas por
grupo, contra o jogo que estava no ar (PR #12). Chega ao fim, cauteloso e agressivo:

| Comitiva | Mapa | Jogo no ar | v8 | v8 com a recarga |
|---|---|---|---|---|
| Curupira, 5 min | Beira | 0% e 0% | 5% e 0% | 15% e 5% |
| Curupira, 5 min | Brejo | 5% e 0% | 25% e 0% | 35% e 10% |
| Curupira, 20 min | Beira | 0% e 0% | 25% e 20% | 35% e 30% |
| Curupira, 20 min | Brejo | 0% e 0% | 25% e 20% | 45% e 40% |
| Curupira e Caipora, 5 min | Beira | 0% e 0% | 30% e 20% | 40% e 45% |
| Curupira e Caipora, 5 min | Brejo | 25% e 20% | 40% e 35% | 75% e 55% |
| Curupira e Caipora, 20 min | Beira | 0% e 0% | 35% e 50% | 35% e 40% |
| Curupira e Caipora, 20 min | Brejo | 20% e 10% | 45% e 45% | 65% e 40% |

O Curupira sozinho com 5 minutos na Beira ainda fica abaixo dos 20%.

### Últimos dois números, depois do teste no navegador

- **Tocos:** de 4 para 3 segundos perto. O teste que desviava muito não encheu nenhum em 28 viradas.
- **Pés bem virados:** de 2 vezes para 1. Com duas, o golpe durava mais que a recarga e o fim perdia a pressão.

Versão final, 20 partidas por grupo. Chega ao fim, cauteloso e agressivo:

| Comitiva | 5 min, Beira | 5 min, Brejo | 20 min, Beira | 20 min, Brejo |
|---|---|---|---|---|
| Curupira | 15% e 20% | 30% e 5% | 45% e 40% | 45% e 45% |
| Curupira e Caipora | 50% e 55% | 65% e 75% | 70% e 50% | 70% e 55% |
| Saci, Caipora e Boitatá | 20% e 5% | 45% e 10% | 70% e 35% | 65% e 40% |

O trio do Saci com 20 minutos fica em 52% nos dois mapas, dentro da meta. O robô agora paga de 43% a 91% dos prêmios:
nos perfis agressivos, passou dos 80%.

## Antes e depois

"Antes" é o jogo como chegou, já com as viradas, os tocos e os jeitos de bater. São 20 partidas por mapa, tempo e
perfil, com a mesma seed (1.440 antes e 1.440 depois). Nenhuma falha do robô. Uma média destas ainda balança uns 8
pontos.

**Chega ao fim**, na média dos dois perfis. Entre parênteses, cauteloso e agressivo depois. Em negrito, dentro da meta:

| Comitiva | 5 min, Beira | 5 min, Brejo | 20 min, Beira | 20 min, Brejo |
|---|---|---|---|---|
| Saci | 78% → 83% (75 e 90) | 55% → **43%** (45 e 40) | 95% → 93% (90 e 95) | 75% → **65%** (65 e 65) |
| Curupira | 3% → 3% (5 e 0) | 8% → 13% (25 e 0) | 15% → **23%** (25 e 20) | 18% → **23%** (25 e 20) |
| Iara | 70% → **75%** (85 e 65) | 18% → 13% (10 e 15) | 80% → **70%** (60 e 80) | 13% → **28%** (10 e 45) |
| Saci, Caipora | 10% → **53%** (50 e 55) | 38% → **53%** (45 e 60) | 38% → 88% (80 e 95) | 53% → **75%** (60 e 90) |
| Curupira, Caipora | 0% → 25% (30 e 20) | 33% → **38%** (40 e 35) | 8% → **43%** (35 e 50) | 45% → **45%** (45 e 45) |
| Iara, Caipora | 48% → **75%** (65 e 85) | 18% → **38%** (25 e 50) | 33% → 80% (75 e 85) | 13% → **38%** (25 e 50) |
| Saci, Caipora, Boitatá | 0% → 28% (50 e 5) | 23% → 30% (35 e 25) | 5% → **55%** (85 e 25) | 30% → 38% (55 e 20) |
| Curupira, Caipora, Boitatá | 0% → 33% (40 e 25) | 23% → 48% (60 e 35) | 3% → 33% (45 e 20) | 48% → 40% (55 e 25) |
| Iara, Caipora, Boitatá | 15% → **55%** (70 e 40) | 15% → 33% (30 e 35) | 15% → 78% (90 e 65) | 35% → **53%** (40 e 65) |

**Bolsa dividida pela clareira**, cauteloso e agressivo:

| Comitiva | 5 min, Beira | 5 min, Brejo | 20 min, Beira | 20 min, Brejo |
|---|---|---|---|---|
| Saci | 2,2 e 3,5 → 1,9 e 2,9 | 2,2 e 2,7 → 1,4 e 1,6 | 2,9 e 4,5 → 2,8 e 3,7 | 3,4 e 4,8 → 2,6 e 4,0 |
| Curupira | 1,4 e 2,2 → 1,2 e 2,1 | 1,4 e 2,4 → 1,6 e 2,2 | 2,0 e 3,0 → 1,6 e 2,5 | 2,2 e 3,1 → 2,0 e 2,9 |
| Iara | 2,4 e 4,2 → 2,2 e 3,7 | 1,7 e 2,5 → 1,6 e 2,1 | 2,9 e 4,9 → 2,5 e 4,3 | 2,1 e 2,8 → 1,9 e 2,6 |
| Saci, Caipora | 1,4 e 2,2 → 1,7 e 3,1 | 2,0 e 2,6 → 1,5 e 3,8 | 1,7 e 2,2 → 2,2 e 3,6 | 1,8 e 4,0 → 2,1 e 3,9 |
| Curupira, Caipora | 1,3 e 2,4 → 1,2 e 2,2 | 1,9 e 2,3 → 1,7 e 2,5 | 1,6 e 2,5 → 1,5 e 3,2 | 2,2 e 2,7 → 1,6 e 3,0 |
| Iara, Caipora | 1,5 e 3,3 → 2,1 e 4,0 | 1,6 e 2,8 → 1,7 e 3,2 | 1,7 e 2,5 → 2,2 e 4,0 | 1,8 e 2,8 → 1,5 e 3,5 |
| Saci, Caipora, Boitatá | 2,0 e 3,0 → 2,3 e 2,5 | 2,3 e 3,2 → 2,2 e 2,9 | 1,8 e 2,6 → 3,0 e 2,3 | 2,1 e 3,1 → 2,6 e 2,6 |
| Curupira, Caipora, Boitatá | 2,2 e 2,9 → 1,9 e 2,4 | 2,3 e 3,2 → 2,1 e 3,2 | 1,9 e 2,8 → 1,9 e 2,7 | 2,4 e 3,5 → 2,2 e 3,1 |
| Iara, Caipora, Boitatá | 2,3 e 3,1 → 2,9 e 3,0 | 1,8 e 3,6 → 2,2 e 3,4 | 1,8 e 3,0 → 2,8 e 4,5 | 2,6 e 3,7 → 2,4 e 5,0 |

**Visagens por partida das iniciais sozinhas** (Saci, Curupira e Iara):

| | 5 min, Beira | 5 min, Brejo | 20 min, Beira | 20 min, Brejo |
|---|---|---|---|---|
| Antes | 130, 32 e 86 (4,1x) | 119, 23 e 73 (5,3x) | 139, 43 e 95 (3,2x) | 134, 39 e 86 (3,5x) |
| Depois | 128, 45 e 96 (2,9x) | 113, 34 e 82 (3,3x) | 144, 53 e 104 (2,7x) | 123, 42 e 99 (3,0x) |

**Escada das Promessas**, objetivos e agressivo juntos, trios de Saci e de Curupira, com 20 e 60 minutos. São 64
partidas por diferença antes e 80 depois:

| Diferença (nível das visagens menos o de quem sai) | Meta | Antes | Depois |
|---|---|---|---|
| -2 | 70% ou mais | 67% | 89% |
| 0 | 30% a 50% | 27% | 35% |
| +2 | 10% a 20% | 8% | 15% |
| +4 | menos de 5% | 0% | 0% |

A escada não foi recalibrada: quem a segurava para baixo era a encostada do trio. O trio do Curupira continua mais
fraco nela: 15% e 20% na diferença 0, contra 35% e 70% do trio do Saci.

## O que não coube

1. **Saci forte e Curupira fraco (metas 1 e 7).** O Saci bate a cada 1 segundo e o Curupira a cada 1,8, e a vida das
   visagens acompanha o dano de um golpe. Quem bate mais vezes derruba mais, ganha mais bênçãos e se cura mais.
   Dano, velocidade e vida valem na clareira e não mudam. O Curupira sozinho com 5 minutos chega ao fim em 3% na
   Beira e 13% no Brejo.
2. **A Beira pede mais e o Brejo pede menos.** A encostada sobe ou desce os dois mapas juntos. Mais forte, os trios
   do Brejo caem; mais fraca, o Saci e as duplas da Beira passam ainda mais do teto. No Brejo não sobra nenhum
   número só do time: o bônus dele já é zero.
3. **Bolsa larga demais.** Entre a comitiva mais forte e a mais fraca, a bolsa varia 2,5 vezes, e a faixa da meta varia
   1,7. Com 20 minutos na Beira, o trio do Saci e o da Iara ficam perto de 3. O Curupira com 5 minutos fica em 1,2.
4. **Trio agressivo cai mais que o cauteloso** em 5 dos 6 casos com 20 minutos. No trio do Saci, na Beira, 25%
   contra 85% de chegada ao fim. A média esconde essa distância.

## Tentativas que não ficaram

| Tentativa | Resultado | Por que não ficou |
|---|---|---|
| `extraShare` 0,8 | iniciais entre 2,1x e 2,6x, a melhor marca | o líder pôs o teto em 0,6 |
| `waveLevelUpSeconds` 40 ou 45, com a encostada em 5% ou 6% | a melhor para o Brejo: 67%, 63% e 58% (sozinha, dupla e trio) com 45, extra de 0,8, lama mais leve e recargas mudadas | mexe na escada das Promessas |
| Recarga do especial: Saci de 6 para 8 s, Curupira de 8 para 6 s | Curupira sozinho com 5 min foi de 18% para 32% na Beira e de 8% para 30% no Brejo (só com a dele) | só a do Curupira ficou, depois (veja acima) |
| Lama do Assombro de 0,55 para 0,7 da velocidade | trio do Brejo de 35% para 46% numa rodada, nada na outra | efeito incerto, e o Brejo perde a cara |
| Teto de visagens de 6 para 4 por minuto, com encostada de 3,6% | duplas de 67% para 83% na Beira | esvazia o mapa |
| Água benta parando em 2 vezes | nada que se veja | sem efeito |
| Neblina sumindo a cada 3 s | sozinhas de 85% para 73%, trios de 63% para 52% na Beira | derruba quem já sofre |
| Encostada de 4% ou 4,4% com 10% por nível | igual a 4% com 12%, dentro do ruído | fica a mais perto de antes |

As tentativas têm de 8 a 12 partidas por grupo: servem para ver o lado, não o ponto exato.

## Decisões que faltam

- **Confirmar as metas novas** (CEO).
- **Beira e Brejo:** para acertar os dois, a encostada precisa ser diferente em cada mapa, também para quem sai sozinho.
  O campo `modifiers` do mapa (`world.ts`) já aceita `damageTaken`, mas isso é um traço novo do mapa, que a tela teria
  de contar. Não foi medido.
- **Perfil objetivos e preparos** não foram medidos na Promessa 0, nem comitivas com mais de 20 minutos de clareira.
- O robô joga pior que uma pessoa e não mede diversão. A sessão do CEO continua sendo a conferência que vale.

## Como repetir

```bash
npm run robo -- --minutos 5,20 --reacao 0.3 --perfis cauteloso,agressivo --partidas 20 --comitiva saci,curupira,iara,saci+caipora,curupira+caipora,iara+caipora,saci+caipora+boitata,curupira+caipora+boitata,iara+caipora+boitata
npm run robo -- --promessa 1,2,3,4 --minutos 20 --mapas brejo-escuro --comitiva saci+caipora+boitata --perfis objetivos,agressivo --partidas 10 --reacao 0.3
npm run robo -- --promessa 3,4,5,6 --minutos 20 --mapas beira-da-mata --comitiva curupira+caipora+boitata --perfis objetivos,agressivo --partidas 10 --reacao 0.3
npm run robo -- --promessa 3,4,5,6 --minutos 60 --mapas brejo-escuro --comitiva saci+caipora+boitata --perfis objetivos,agressivo --partidas 10 --reacao 0.3
npm run robo -- --promessa 5,6,7,8 --minutos 60 --mapas beira-da-mata --comitiva curupira+caipora+boitata --perfis objetivos,agressivo --partidas 10 --reacao 0.3
```

A vida perdida por fonte, o tamanho das filas e a escolha da cura saíram de um roteiro de medida que chama o mesmo
robô, fora do repositório. Nas partidas do trio do Saci, ele deu os mesmos números do resumo oficial.

## 26/12/2026: o ajuste depois dos consertos

As visagens passaram a contornar os blocos, os tocos ficaram maiores e a tela ganhou um mínimo de visagens. Depois disso,
o líder mexeu em três números para o começo pesar menos: `enemyContactHpFraction` de 0,04 para 0,03,
`enemyContactTeamBonus` de 0 para 0,15 e o `contactTeamBonus` da Beira de 0,05 para 0,2. As tabelas acima são de
**antes**. As novas estão em `docs/HISTORICO.md`.

Tentativas com 32 partidas por número. O erro é grande (uma repetição do Curupira deu 57% e depois 31%): servem para ver o
lado, não o ponto. Chega ao fim com 5 minutos, primeiro a Beira, depois o Brejo:

| Tentativa | Curupira sozinho | Curupira, Caipora e Boitatá | Saci sozinho |
|---|---|---|---|
| Como estava (4%) | 19% e 19% | 38% e 51% | 91% e 57% |
| 3,5% para todos | 28% e 16% | 69% e 57% | 94% e 60% |
| 3% para todos | 57% e 31% | 72% e 76% | 100% e 66% |
| **3%, com 0,2 na Beira e 0,15 no Brejo** | 57% e 31% | 60% e 57% | 100% e 66% |
| 3%, com 0,15 na Beira e 0,1 no Brejo | 57% e 31% | 76% e 51% | 100% e 66% |
| 4%, com o nível de partida contando a velocidade do golpe | 63% e 38% | 79% e 63% | 60% e 25% |

A escolhida foi medida de novo com 100 partidas por número, na versão final: o Curupira sozinho fica em 35% e 25%, e o
trio dele, em 62% e 51%.

A última linha é a que mais aproxima as três iniciais: hoje o nível de partida olha só o dano, e o Saci, que bate a cada
1 segundo, sai com visagens fracas para ele. É mudança de regra: "o nível acompanha a força de quem sai" passaria a
contar a velocidade. Fica como proposta ao CEO.
