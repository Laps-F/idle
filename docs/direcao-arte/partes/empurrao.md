# As visagens se empurram

Teste do `motor-expedicao` em 27/12/2026, numa **cópia** do jogo. O jogo não mudou. O remendo pronto está em
`empurrao.diff`. A frase do CEO: "visagens devem realmente empurrar, ou seja, nao se acumular no mesmo pixel".

**Em uma frase:** com 0,8 ladrilho entre uma e outra, ninguém mais divide o mesmo ponto (era metade do bando), e a
partida fica quase igual para o robô. Para quem fica parada, fica bem mais leve.

## 1. A regra

Depois que todas andam, quem está perto demais de outra se afasta. Sem sorteio.

| Quem | O que faz | Por quê |
|---|---|---|
| Visagem comum | Recua até ficar a 0,8 da outra, no máximo a 4 ladrilhos por segundo | Abre em um instante, sem dar pulo |
| Quem está mais perto da pessoa | Tem a vez: recua 30%, e quem vem atrás, 70% | Meio a meio, a fila de trás esmagava a da frente: 13 encostavam ao mesmo tempo |
| Corpo-Seco | Abre caminho, com 1 ladrilho. Nada o tira do lugar, nem investindo | Pedido do designer-jogo na 06-01, item 5 |
| Avisando a investida, e a fila do Estouro | Não sai do lugar. As outras recuam por ela | A linha no chão não pode andar depois de avisar |
| Correndo na investida | Atravessa: não empurra nem é empurrada | O golpe vai para onde o aviso mostrou |
| Sumida (Neblina) | Não ocupa lugar. Volta exatamente na marca, e aí abre espaço | A marca é uma promessa do jogo |
| Mula | Fica de fora | Ela é fogo, e já atravessa árvore |
| A pessoa | Não é empurrada e não empurra. Ninguém é jogado para cima dela | Nada prende a pessoa: ela atravessa o bando, e apanha |
| Quem passeia e acha o lugar ocupado | Fica por ali e escolhe outro | Senão duas brigariam pelo mesmo ponto |

Duas no mesmo ponto se separam numa direção tirada do número de cada uma. Árvore e água valem: elas deslizam.

**Números novos** em `src/data/balance.ts`, com campo no painel `?ajustes`: `enemyPushGap` 0,8, `enemyPushBossGap` 1 e
`enemyPushSpeed` 4. Com `enemyPushGap` em zero, a regra desliga e o jogo é o de hoje.

## 2. O que foi medido

64 partidas do robô por coluna: dois mapas, quatro comitivas, reação 0,3, seeds 500 a 507. As linhas do bando contam só
os momentos com 20 visagens ou mais no mapa.

| Medida | Hoje | 0,6 | **0,8** | 1,0 |
|---|---|---|---|---|
| Distância até a vizinha, metade | 0,14 | 0,60 | **0,80** | 1,00 |
| O mesmo, pior 10% | 0 | 0,59 | **0,77** | 0,94 |
| Dividem o ponto: menos de 0,1 (partida toda) | 35% | 0,1% | **0,1%** | 0,1% |
| Menos de 0,3 (partida toda) | 50% | 1,0% | **0,8%** | 0,7% |
| A menos de 1 ladrilho da pessoa, em média | 0,35 | 0,33 | **0,30** | 0,30 |
| Pessoa cercada (nenhuma saída de 120 graus) | 0,6% | 1,4% | **1,6%** | 1,9% |
| Perseguição presa | 0,1% | 0,2% | **0,4%** | 0,7% |
| Golpes levados por minuto | 10,4 | 10,5 | **10,1** | 10,5 |
| Chegam ao fim | 66% | 64% | **63%** | 59% |
| Todas caem | 27% | 31% | **30%** | 34% |
| Bolsa dividida pela clareira | 3,07 | 2,94 | **2,90** | 2,95 |
| Visagens na bolsa | 103 | 92 | **92** | 97 |
| Vencem o Corpo-Seco, de quem o viu | 11 de 57 | 6 de 54 | **4 de 57** | 5 de 59 |
| Em árvore ou água | 0 | 0 | **0** | 0 |
| Tempo de um passo com 44 visagens | 0,11 ms | 0,23 ms | **0,25 ms** | 0,24 ms |

- **Presa** é a conta de 26/12 refeita por mim: perseguindo a mais de 3 ladrilhos e com menos de 0,3 de saldo em 1,5 s. De
  0,4%, 0,3 são visagens esperando atrás de outra, e não atrás de árvore.
- **Dos 0,8% que ainda dividem, 87% são quem corre na investida** por dentro do bando. O resto está no meio da abertura.
- **Desfecho:** partida por partida, 14 só chegaram ao fim antes e 12 só depois. É empate. Com 64 partidas, a medida
  balança uns 6 pontos.
- **Conferência no comando de sempre** (`--partidas 10`, só trio, reação 0,1): as tabelas mudam, como tinham de mudar.
  Chegada ao fim de 77% para 67%, com 60 partidas de cada lado. Também cabe no erro, mas o trio pode ter ficado um pouco
  mais fraco.
- **Menos visagens caem** (103 para 92), porque o golpe que atravessa ou respinga pega menos gente junta.

## 3. Cerca a pessoa?

**Para quem anda, quase não.** Vai de 0,6% para 1,6% do tempo com o mapa cheio.

**Para quem fica parada, sim, mas dói menos.** Teste com 30 visagens vindo de um lado só:

| | Hoje | 0,6 | 0,8 | 1,0 |
|---|---|---|---|---|
| Encostam ao mesmo tempo, depois de 10 s | 30 | 5 | 3 | 2 |
| Golpes por segundo | 15 | 4,2 | 3,5 | 2,8 |
| Maior saída entre elas | 248 graus | 33 | 41 | 69 |

Hoje as 30 viram uma pilha de um lado, e todas batem. Com o empurrão, formam um anel, e só a primeira fila bate. **É a
maior mudança de equilíbrio, e o robô não a vê, porque ele nunca para.** O `testador-gameplay`
refez a conta dentro da partida (06-12): quem para aos 225 s dura 5,7 s, e não 3,1. É o dobro, e não 4 vezes, e parar
continua perdendo sempre. Ele pede para não mexer na encostada agora, e concordo.

## 4. Recomendo 0,8

- **0,6** é só corpo com corpo: as figuras têm perto de 1 ladrilho, e quase metade de cada uma fica coberta.
- **1,0** é o que mais separa, e o que mais atrapalha: mais espera em fila e a pior chegada ao fim.
- **0,8** separa quase tanto e fica no empate em todas as contas de jogo.

**A leitura confirmou.** O `testador-gameplay` mediu as 23 cenas (`dialogo/06-duelo-e-empurrao.md`, 06-08) e também recomenda 0,8:
visagens separadas de 19% para 73%, e metade do corpo à vista de 21% para 84%. Com 1,0 seriam 92%, mas a pessoa cai de 3º para 6º
lugar no olhar. Trocar é mudar um número.

## 5. As cenas para medir a leitura

`cenas-empurrao.json` tem as **mesmas 23 cenas** de `cenas-23.json`, no mesmo formato. Refiz as 24 partidas, e saíram iguais às
de vocês, número por número (23 de 23). Depois rodei de novo, ligando o empurrão só 5 segundos antes de cada foto (2 segundos em
uma cena, em que a partida acabaria antes: veja o campo `origem`). Assim o momento e o tamanho do bando quase não mudam: 798 visagens
antes e 790 depois. Dividem menos de 0,3 ladrilho: 607 antes e 6 depois.

`cenas-empurrao-06.json` e `cenas-empurrao-10.json` são as mesmas com 0,6 e 1,0.

## 6. O que a regra pede

- **Salvamento:** nada. O lugar das visagens nunca é salvo, e não há campo novo na cena. `saveVersion` continua 7.
- **Robô:** nada a ensinar. As partidas deixam de ser as de antes, então nenhuma medida velha serve de comparação.
- **Documentos:** no remendo já vão o `HISTORICO.md`, o `GUIA_DE_MANUTENCAO.md` e o `README.md`. Falta uma linha em
  `docs/DIRECAO.md`, que é do líder.
- **Teste antigo que mudou:** um. Em `tests/attacks.test.ts`, duas visagens estavam a 0,5 uma da outra, e agora se
  empurrariam. A segunda foi para 1 ladrilho. O que o teste confere não mudou.
- **Testes:** 17 novos em `tests/crowd.test.ts`. Desliguei cada parte da regra, e os testes acusaram.

## 7. Dúvidas

- **Quem encosta e é empurrada no mesmo passo pode bater a até 0,2 ladrilho além do alcance de hoje.** São 0,05 s. Não vi
  na conta de golpes, e não olhei na tela.
- **Não vi em movimento.** Medi o tremor em número: o bando parado em volta da pessoa anda, em média, menos de 0,02
  ladrilho por passo. Falta um olho humano.
- **O Corpo-Seco cai menos** (11 para 4): com o bando espalhado, há mais visagens mais perto que ele. O Duelo resolve isso.
