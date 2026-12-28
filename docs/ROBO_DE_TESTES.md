# Robô de testes da expedição

Um robô que joga a expedição de verdade, direto no motor (sem tela), para medir o equilíbrio. Ele
fica em `tools/robo/`, fora do código do jogo: o jogo (`src`) nunca importa nada dele, e o teste de
arquitetura confere isso.

Cada partida do robô vira uma linha do **Diário de Expedições**, o mesmo formato que o jogo grava
quando a pessoa volta de uma expedição. Assim dá para comparar partidas do robô com partidas de
gente usando a mesma planilha.

> **Atenção aos números antigos.** Tudo o que foi medido antes de 24/12/2026 com o `trio` usou Saci,
> Iara e Curupira, três encantados iniciais. O jogo só deixa escolher um inicial, então ninguém
> consegue montar essa comitiva. Não compare esses números (calibragens até a v7, a tabela da
> navegação abaixo) com medidas do `trio` de hoje.

## 1. Como rodar

Na pasta do projeto:

```bash
npm run robo                       # 20 partidas por combinação: 20 min de clareira, trio, 2 mapas, 3 perfis
npm run robo -- --ajuda            # todas as opções
npm run robo -- --partidas 50 --mapas brejo-escuro --perfis agressivo
npm run robo -- --minutos 5,20,60 --comitiva solo,dupla,trio
npm run robo -- --preparos todos   # sem preparo e com cada um dos preparos
npm run robo -- --reacao 0.3       # decide a cada 0,3 s, perto do tempo de reação de uma pessoa
npm run robo -- --comitiva saci+caipora+boitata
npm run robo -- --promessa 0,1,2,3 # cada mapa em cada Promessa (padrão: só a 0)
```

Comitivas de nome curto (`setup.ts`, `NAMED_PARTIES`):

| Nome | Quem sai |
|---|---|
| `solo` | Saci |
| `dupla` | Saci e Caipora |
| `trio` (padrão) | Saci, Caipora e Boitatá |

Qualquer outra vai por ids com `+` (`iara+caipora`). Comitiva com dois iniciais (Saci, Iara,
Curupira), com encantado repetido ou com mais gente que o máximo do jogo (`maxPartySize`, 3) é
recusada antes de começar, porque não existe no jogo (`checkParty`).

Com `--promessa`, da Promessa 1 em diante o robô força o recorde do mapa para a Promessa de baixo
(`setup.ts`, `withPromiseRecord`). Assim a Promessa pedida fica liberada e, se for cumprida, rende
as Raízes da primeira vez, como para quem acabou de subir a escada: inteiras, ou 10% quando a Promessa
está mais de 4 níveis abaixo de quem sai. O modo `--carreira` (sair,
gastar a bolsa e repetir) ainda não existe: fica para depois das Etapas 0 a 3 da calibragem.

Cada partida leva perto de 1 segundo. A combinação padrão (6 grupos × 20 partidas) leva uns 2
minutos. Roda no terminal, pelo `tsx`, sem abrir o navegador, e funciona igual no Windows.

Com a mesma seed (`--seed`, padrão 100; a partida `i` usa `seed + i`), o resultado é sempre o
mesmo: o robô não sorteia nada, e o motor sorteia com a seed.

### Resumir partidas de gente

No jogo, na Porteira, "Últimas saídas" tem o botão **Baixar JSON**. Para ver o mesmo resumo do robô com
as partidas reais:

```bash
npm run robo -- --diario caminho/do/diario-de-expedicoes-2026-12-02.json
npm run robo -- --diario julia.json,ana.json
```

Com vários arquivos (separados por vírgula), cada arquivo vira um grupo à parte: o nome do
arquivo, sem a pasta, abre o nome do grupo. Linhas das versões 1 e 2 do Diário entram com os
campos novos como `-`. Linha de partida com ajuste de teste ativo (`tuned`) sai num grupo à parte,
terminado em "com ajuste", e não entra na comparação com o robô.

## 2. O que sai

No terminal sai o resumo. Os arquivos ficam em `tools/robo/saida/<data-hora>/` (essa pasta não vai
para o Git), ou na pasta de `--saida`:

| Arquivo | O que tem |
|---|---|
| `resumo.md` | O resumo do terminal: quatro tabelas e os lugares onde o robô mais travou |
| `diario.json` | As partidas no formato do Diário de Expedições (o mesmo do botão "Baixar JSON") |
| `diario.csv` | As mesmas partidas para abrir numa planilha |
| `diagnostico.json` | O diagnóstico do robô em cada partida: veredito, travamentos com lugar e causa, tempo empurrando parede, tempo em cada modo, golpes e trocas |

## 3. Como ler o resumo

Os grupos são `cenário · mapa · Promessa · preparo · perfil`. O cenário diz quantos minutos de
clareira o jogo teve antes de sair e quem saiu (`20 min trio`). No `--diario`, o cenário é a
edição do folheto (`edição 1`) e o perfil é `jogo`; com vários arquivos, o nome do arquivo vem na
frente.

**Desfecho.** Quantas partidas aguentaram até o fim (concluída), caíram em combate ou saíram pela
passagem, quantas viram o Corpo-Seco chegar e quantas o venceram, e o tempo médio.

**Bolsa perto da clareira.** É a medida do custo de oportunidade de sair, já que a clareira para
durante a expedição:

- `bolsa ÷ clareira`: mediana das Patacas da bolsa, sem a garantia, dividida pelo que a clareira
  teria rendido no mesmo tempo. Acima de 1x, sair valeu mais que ficar.
- `entregue ÷ clareira`: o mesmo, já com a garantia.
- `garantia pagou`: em quantas partidas a garantia precisou completar a bolsa.
- `quedas por partida`: quantas vezes cada encantado caiu, em média.

**Promessa e chefe.**

- `nível visagens − seu`: mediana da diferença entre o nível das visagens no começo do mapa e o
  nível de partida de quem saiu. É o eixo da tabela "chance de cumprir" da Etapa 3. No robô, sai
  do diagnóstico; nas partidas de gente, da linha da versão 3 do Diário (`startLevel` e
  `enemyLevel`).
- `Promessa cumprida`: partidas com o Corpo-Seco vencido.
- `Raízes por partida`: Raízes guardadas, em média (só na primeira vez acima do recorde).
- `recorde do mapa`: o maior recorde gravado nas linhas do grupo.
- `Patacas do chefe`: parte das Patacas da bolsa, sem a garantia, que veio do Corpo-Seco.

Diário exportado antes destes campos mostra `-` onde falta o dado.

**Robô.** Serve para separar defeito do robô de dificuldade do jogo:

- `travamentos/partida`: quantas vezes um alvo parado (pegada, passagem) não chegou mais perto em 4
  segundos. A causa é `parede` (empurrou obstáculo boa parte do tempo, sinal de defeito de
  navegação) ou `perigo` (recuou das visagens, o que é escolha, não defeito).
- `tempo empurrando parede`: parte do tempo em que quis andar e quase não saiu do lugar.
- `prêmios da mata pegos`: tocos pagos e Botijas pegas, divididos pelas viradas que chegaram. A meta é de 40% a
  80%. Abaixo disso, o prêmio é enfeite; acima, não há escolha.
- `falhas de IA`: partidas que ficam **fora** das contas de desfecho e de bolsa.
- `encostadas/min`: golpes levados por minuto. Vem dos contadores da própria cena
  (`scene.stats.hitsTaken`, Fatia 6), a mesma conta que a linha do Diário de gente guarda.

**Medidas da partida (Diário, versão 3).** O que a linha do Diário mede, igual no jogo e no robô
(Fatia 6):

- `nível de partida`: mediana do nível de quem saiu.
- `trocas/min` e `especiais/min`: trocas feitas e golpes especiais soltos, contados pela cena (o
  pedido recusado não conta; quem entra quando alguém cai não conta como troca).
- `prêmios por partida`: a média do campo `prizes` do Diário. `-` nas linhas gravadas antes dele.
- `pausas por partida`: o robô não pausa (0). Na pessoa, aba escondida, outra janela ou tecla P.
- `com ajuste`: partidas com ajuste de teste ativo. No robô, sempre 0.
- `versão`: versões do jogo das linhas (`versão do package.json+commit`).

A linha do Diário (CSV e JSON, versão 3) também guarda o tempo de jogo na volta (`playSeconds`:
o tempo da clareira, com a ausência; o tempo de cada expedição fica em `seconds`).

### Vereditos

| Veredito | Quer dizer | Conta no equilíbrio? |
|---|---|---|
| `concluida` | Aguentou até o fim do tempo | sim |
| `caiu_em_combate` | Todos caíram | sim (dificuldade do jogo, ou robô fraco em luta) |
| `saiu` | O perfil decidiu sair pela passagem | sim |
| `preso` | Ficou 30 s sem sair de um quadrado de 1 ladrilho querendo andar | não: falha de IA |
| `saida_acidental` | Pisou na passagem de volta sem querer sair | não: falha de IA |
| `sem_progresso` | Chegou ao fim empurrando parede em mais de 25% do tempo | não: falha de IA |

## 4. Como o robô joga

A cada 0,1 segundo (ou a cada `--reacao`), na ordem:

1. **Lê a partida** (`sceneReader.ts`): vida, recargas e golpe especial de quem está em campo e de
   quem espera, visagens com distância e o que cada uma está fazendo (perseguindo, avisando que vai
   investir, investindo, sumindo e onde vai reaparecer), pegadas, poças de lama, chefe, passagem de volta, os
   perigos no chão das viradas da mata e os prêmios delas (tocos e Botija). Lê a cena
   tipada do motor, sem depender da tela. Quem persegue sai da mesma conta do motor (`hasTrail`), e por onde cada
   uma contorna árvore e água, também (`getChasePoint`, no campo `detour`).
2. **Escolhe o modo e o alvo** (`brain.ts`): sair do perigo marcado no chão, sair pela passagem (só o
   cauteloso, quando sobra um de pé quase caindo), ir ao prêmio da virada da mata, buscar pegada (se a vida e
   o caminho permitem), caçar visagens ou só se proteger. No prêmio, vai ao toco de cura com a vida baixa e ao
   de bênção com ela alta, ou atrás da Botija. No círculo do toco, anda à vontade e só é puxado de volta perto da beira. Larga se o lugar encheu, se a vida está no fim ou se não dá tempo.
   Os limites de cada perfil são `prizeWeight`, `prizeMaxCrowd`, `prizeMinHp` e `stumpHealHp` (`profiles.ts`).
3. **Escolhe a direção** (`steering.ts`): testa 16 direções e ficar parado. Para cada uma prevê os
   próximos 0,5 s, da personagem (com a mesma colisão do motor) e das visagens, e dá uma nota:
   avanço até o alvo menos perigo, lama, parede e canto apertado. É isso que faz o robô sair da
   linha da investida e recuar do cerco.
4. **Golpe especial**: decidido pelos efeitos do golpe (`src/data/specials.ts`), não pelo nome.
   Some no vento com golpe para pegar, empurra ou tira a pista com o cerco, cura com a vida baixa,
   mira o projétil no chefe ou no grupo (nunca por cima da passagem de volta), chama pegada quando falta.
5. **Troca**: vida baixa, golpe de defesa pronto em quem espera, golpe que tira vida pronto com o
   Corpo-Seco perto, ou (perfil de objetivos) quem tem menos laço antes de pegar pegada de laço.
6. **Bênçãos**: pela lista de preferência do perfil.

### Navegação sem travar

O robô antigo (`tests/calibration.test.ts`, removido em 07/12/2026) andava em linha reta até a
pegada. Medido em 20
partidas com o trio antigo, em 02/12/2026:

- havia pegada no chão em 91% a 96% do tempo, mas ele só ia atrás em 8% a 13% (só buscava sem
  visagem a menos de 3,5 ladrilhos);
- quando ia, ficava sem sair do lugar em 59% a 79% do tempo, empurrando árvore ou água;
- trocava de ideia 34 a 82 vezes por minuto (fugir, buscar, aproximar).

O robô novo usa um **mapa de distâncias** (`navigation.ts`): para cada alvo, a distância andando
(contornando árvore e água) de cada ladrilho até ele. Descer esse mapa leva sempre ao alvo. A
passagem de volta conta como parede, e a previsão confere cada passo de 0,05 s para não cortar a
quina dela. A **vigia de travamento** (`stuckDetector.ts`) deixa de lado por 10 s o alvo que não
chega perto em 4 s, em vez de insistir.

### Perfis

| Perfil | Jeito |
|---|---|
| `cauteloso` | Fica longe (3,4 ladrilhos), troca abaixo de 50% de vida, só busca pegada com o caminho limpo, sai pela passagem quando sobra um de pé com menos de 25% |
| `agressivo` | Fica perto (2,3 ladrilhos), solta golpe que tira vida sempre que há alvo, vai atrás do chefe em qualquer Promessa, troca abaixo de 30%, nunca sai |
| `objetivos` | Prioriza pegadas, aceita até 3 visagens perto delas, troca para quem tem menos laço antes da pegada de laço. Da Promessa 1 em diante, com o Corpo-Seco no mapa, larga as pegadas, vai atrás dele (a 2,3 ladrilhos) e gasta nele os golpes que tiram vida; nessas Promessas prefere bênçãos de dano (`bossChase` em `profiles.ts`) |

Quem caça o chefe, e a partir de qual Promessa, fica em `bossChase`, no perfil (`profiles.ts`).

## 5. Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Pesos e limites de um perfil, ordem das bênçãos | `tools/robo/profiles.ts` |
| Acrescentar um perfil | `tools/robo/profiles.ts`: novo id em `ProfileId` e entrada em `BOT_PROFILES` |
| Regras de modo, alvo, golpe especial e troca | `tools/robo/brain.ts` |
| Nota de cada direção (perigo, lama, parede, inércia) | `tools/robo/steering.ts` |
| Mapa de distâncias, ladrilhos abertos | `tools/robo/navigation.ts` |
| Quando conta travamento, quando é "preso" | `tools/robo/stuckDetector.ts` |
| O que o robô lê da cena | `tools/robo/sceneReader.ts` |
| Jogo de partida (minutos de clareira, comitiva, Oferendas do preparo) | `tools/robo/setup.ts` |
| Uma partida inteira e o veredito | `tools/robo/runExpedition.ts` (a bolsa e a volta passam por `applySceneStep` e `closeExpedition`, de `src/domain/expeditionClose.ts`, o mesmo caminho da store) |
| Colunas e tabelas do resumo | `tools/robo/report.ts` |
| Opções da linha de comando e arquivos gravados | `tools/robo/cli.ts` |
| Formato da linha do diário, CSV e JSON | `src/domain/expeditionLog.ts` (vale para o jogo e para o robô) |

Os testes rápidos do robô (navegação, esquiva, travamento, veredito, resumo e repetição com a
mesma seed) ficam em `tests/robo.test.ts` e rodam no `npm test`.

## 6. Limites conhecidos

- O robô decide a cada 0,1 s e vê tudo ao mesmo tempo. Joga melhor que uma pessoa atenta em
  esquiva. Use `--reacao 0.25` ou `0.3` para chegar mais perto de uma pessoa, e compare com o
  diário de partidas reais (`--diario`).
- A previsão das visagens ignora paredes e dura 0,5 s. Visagem que some (Visagem da Neblina)
  reaparece num ponto marcado no começo do sumiço. O robô já lê esse ponto (`reappearAt`, em
  `sceneReader.ts`), mas ainda não desvia dele: uma pessoa que vê a marca pode se sair melhor.
- Sinergias entram nos números de quem sai (o motor já conta), mas o robô não escolhe a comitiva
  por elas: a comitiva é a do cenário.
