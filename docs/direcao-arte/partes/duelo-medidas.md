# O Duelo, medido

**O Duelo não tem perigo para o robô.** Nem com 0,6 s de atraso: caiu 1 em 257 Duelos, e nenhum na diferença 0. Quanto uma pessoa
apanha, só a sessão do CEO responde.

Segunda e última rodada do `motor-expedicao`, em 27/12/2026, numa **cópia**. O jogo não mudou. A regra é a seção 11 de `duelo.md`. O
remendo é `duelo.diff`, e se aplica **depois** de `empurrao.diff` (conferido em cima do 0893e3f).

**Não aplique sem a tela.** A roda, as raízes, a linha travada nova e o tonto ainda não têm desenho.

## 1. As três mudanças e o prêmio

| Mudança | Ficou? | O que a medida disse |
|---|---|---|
| 1. Investida mira à frente, trava, corre a 9 | Sim, com 11 ladrilhos | Pega quem dá voltas: 100% dos bonecos. O tonto caiu de 3 para 1,4 por Duelo. Quem anda reto de lado: 0% com 8 ladrilhos, 75% com 11 |
| 2. Varrida com raízes por fora | Sim | Pega 100% de quem foge reto reagindo entre 0,1 e 0,4 s. O robô nunca apanhou delas |
| 3. Vida por pessoas (1,4, 1,25 e 1,1) | **Voltou para 1,3** | Na diferença 0, o trio cauteloso passou 32 pontos do sozinho (70% contra 38%). O limite era 20 |
| Prêmio de +12% | Sim | Quem vence leva 1,01 vez a bolsa do mesmo jogo sem Duelo. Era 0,94. Vale na Promessa 0 e em qualquer desfecho |

## 2. Contra as metas da seção 11

As mesmas 288 partidas da primeira rodada, 48 por casa (balança uns 7 pontos). "Atraso" é o robô ver o Corpo-Seco e os avisos dele
como estavam 0,6 s antes. É mais duro que a opção `--reacao 0.6`, que só decide a cada 0,6 s e na média reage em 0,3. Medi os três.

| Medida | Meta | Reação 0,3 | Reação 0,6 | Atraso 0,6 | |
|---|---|---|---|---|---|
| **Todas caem, diferença 0** | 5% a 20% | 0% | 0% | **0%** | **Reprova** |
| Todas caem, todos os Duelos | | 0 de 257 | 1 de 256 | 1 de 257 | |
| Vida que os golpes tiram por Duelo, de uma pessoa | | 2% | 3% | 14% | |
| Vencem, 0, cauteloso | 30% a 55% | 57% | 41% | 48% | Na meta, ou perto |
| Vencem, 0, agressivo | até 85% | 94% | 94% | 96% | **Fora** |
| Vencem, +2, agressivo | até 60% | 70% | 70% | 65% | **Fora, perto** |
| Tempo até vencer, 0 e +2 | 25 a 45 s | 26 a 40 | 25 a 45 | 25 a 45 | Na meta |
| O mesmo, Promessa 0 | até 55 s | 33 e 51 | 37 e 56 | 35 e 47 | Na meta, por 1 s |
| Concluem a Promessa 0 (sem o Duelo, 72%) | de -10 a +5 | 83% | 68% | 84% | **Fora**, menos com reação 0,6 |
| Bolsa sem vencer | | 0,91 | 0,89 | 0,90 | |

- **Golpes que acertam, com atraso 0,6:** investida 16%, varrida 1%, raízes de fora 0%, raízes de longe 3%. Com reação 0,3: 0%, 1%, 0%
  e 2%.
- **Sozinho contra trio, +2, agressivo:** 96% e 31%. A distância continua grande. A vida por pessoas a cortava para 96% e 50%, mas
  estragava a diferença 0.
- **Raízes por hora (D5):** agressivo de 7,5 para 9,4. Cauteloso de 0,1 para 4,1. É um teto: o robô trata toda Promessa como primeira vez.

## 3. Os bonecos e a saída

Chão aberto, golpe por golpe.

| Boneco | Meta | Medido |
|---|---|---|
| Parado | 90% | 100% nos três golpes |
| Anda reto | 70% | Raízes 100%. **Investida: 40%** com 11 ladrilhos (16% com 8). Quem foge para longe nunca é pega |
| Sai da roda e segue reto | 70% | 100% reagindo de 0,1 a 0,4 s. 0% com 0 ou 0,5 s |
| Dá voltas a 3,5 | 40% | 100%, se o boneco não percebe que ele saiu correndo |

| Sobra de tempo | Investida (conta da trava) | Varrida com raízes | Raízes |
|---|---|---|---|
| Piores 10%, reagindo em 0,3 (meta 0,15) | 0,25 s | 0,55 s | 0,65 s |
| Metade, reagindo em 0,5 (meta 0 ou mais) | 0,65 s | 0,65 s | 0,65 s |

**Existe saída sempre, com 0,4 s?** Quase. Nos dois mapas de verdade:
- **Varrida:** faltou em 6 de 1.108 casos. São dois becos do Brejo, (1,5; 16,5) e (23,5; 18,5). Ali as raízes já não acendem, e sobra
  a roda sozinha, como a sua regra pede.
- **Investida:** faltou em 5 de 712. Todos são de quem anda **para cima dele** durante o aviso. Encostada nele, não há corrida para ver.

## 4. A conta da corrida a 9

**A conta de `duelo.md` vale para quem está a 3,5 ladrilhos na hora da trava.** Mas quem anda de lado já andou 3 ladrilhos antes dela. Na
hora da corrida está mais longe, e o encontro fica a uns 9 ladrilhos. A corrida para em 8. Por isso, 0%.

- **Fechado em 11 ladrilhos, com mira até 7 à frente** (06-18). Já está no remendo. O boneco que anda de lado passa a 75%, e quem anda reto,
  contando todos os rumos, de 16% a 40%. A sobra de tempo é a mesma.
- **Os números finais, com 11:** as mesmas 288 partidas. As tabelas das seções 2 e 5 são de antes, com 8. **Onde diferirem, vale esta:**

| Com a corrida de 11 | Reação 0,3 | Atraso 0,6 |
|---|---|---|
| Vencem, diferença 0, cauteloso e agressivo | 48% e 94% | 48% e 94% |
| Vencem, +2, cauteloso e agressivo | 15% e 72% | 17% e 70% |
| Todas caem no Duelo | 0 de 257 | 1 de 257 |
| Concluem a Promessa 0 (sem o Duelo, 72%) | 85% | 86% |
| Raízes por hora, cauteloso e agressivo (sem o Duelo, 0,1 e 7,5) | 3,6 e 9,5 | 3,7 e 9,4 |
| Investida acerta | 0% | 18% |
| Curupira sozinho, no ataque, antes do conserto: diferença 0 e Promessa 0 | 75% em 56 s, e 7% (1 de 14) | 58% e 7% |
| Curupira nos outros quatro casos | 0% | 0% |

- **Quem foge reto para longe** nunca é alcançada em chão aberto. É a jogada que as raízes cobrem.

## 5. O Curupira

16 partidas por casa, sozinho. **A falta de perigo é igual, e a vitória some:** ninguém cai, e ele só vence jogando no ataque: 75% na
diferença 0, em 55 s, e 14% na Promessa 0. Nas outras quatro casas, 0%, e sobra de 18% a 70% da vida do chefe. Não medi quanto disso é o golpe lento e quanto é o Pés virados, que
atrasa os dois. Na diferença 0, no ataque, o Saci sozinho vence 100%.

### Os dois consertos, medidos em 28/12

Um de cada vez, Curupira sozinho, reação 0,3. Na diferença 0 são 48 partidas por perfil. Nas outras, só 16. Os números abaixo trocam os
75% e 7% de cima, que vinham de 16 partidas.

| Vitórias, de quem chega ao Duelo | Meta | Sem conserto | Só o 1, golpe que volta | Só o 2, de costas | Os dois |
|---|---|---|---|---|---|
| Diferença 0, ataque | 60% a 95% | 67%, em 52 s | **93%, em 38 s** | 88%, em 45 s | 93%, em 33 s |
| Diferença 0, cautela | 25% a 55% | 0% | **2%** | 0% | 2% |
| Vida que sobra nele, na cautela | | 60% | 40% | 53% | 30% |
| Promessa 0, ataque | | 7% | 79% | não medi | 100% |
| Diferença +2, ataque | | 0% | 57% (4 de 7) | não medi | 86% (6 de 7) |

- **Fica só o 1.** Ele põe o ataque na meta, perto do teto. O 2 não muda nenhuma das duas metas, e seria mais uma regra para ensinar.
- **A meta da cautela falhou com os dois.** O Curupira cauteloso ainda sobra com 30% da vida do chefe. O Saci cauteloso, sozinho, vence 38%.
- **Remendo:** `curupira-duelo.diff`. Aplica na branch `direcao-de-arte-e-duelo` (bc4d31b) e depois dos outros dois sobre o 0893e3f. São 816 testes,
  com tipos e lint. O `HISTORICO.md` ficou de fora, porque está mudando na branch: o texto para colar está logo abaixo.
- **Tela:** o golpe de trás já é desenhado, e agora faz a curva. Falta alguém ver.
- O item 2 está guardado na cópia, no ramo local `curupira-item2`.

Para o topo do `docs/HISTORICO.md`:

```markdown
## 28/12/2026: o golpe de trás do Curupira volta, no Duelo

No Duelo não há ninguém atrás, e o segundo golpe do Curupira ia embora sem acertar. Agora ele dá a volta e vai no
Corpo-Seco, com a mesma força de antes (0,6 de um golpe). Fora do Duelo nada muda. `saveVersion` continua 7.

- **Números:** `DUEL.backShot`, em `src/data/duel.ts`: quanto ele vira e até onde voa.
- **Medido com o robô,** Curupira sozinho, 48 partidas por perfil, diferença de nível 0: no agressivo, de 67% para 93% de
  vitórias. No cauteloso, de 0% para 2%.

Arquivos alterados: `src/domain/expeditionAttacks.ts`, `expeditionProjectiles.ts`, `types.ts`; `src/data/duel.ts`;
`src/store/tuning.ts`; `tests/duel.test.ts`; `docs/GUIA_DE_MANUTENCAO.md`.
```

## 6. O que eu acho (opinião)

- **Pare nos números, como você escreveu.** Com saída garantida em todo golpe, um inimigo só e 60 segundos, quem lê o chão não cai. Para dar
  queda com atraso de 0,6 s, os golpes teriam de tirar várias vezes mais, e isso castiga gente.
- **A luta melhorou mesmo assim.** Dar voltas e fugir reto deixaram de resolver tudo. Os bonecos mostram, o robô não.
- **Antes da escolha do CEO, vale uma partida dele.** O robô com atraso já leva 16% das investidas. Gente também erra o chão, e erra mais.

## 6b. O trio ficou mais fraco com o empurrão?

**Sim, e o Duelo devolve.** Pedido do `testador-gameplay` (06-12). Trio do Saci, Promessa 0, reação 0,1, três perfis, dois mapas, 204 partidas por
casa, com as mesmas seeds.

| Chegam ao fim | Sem empurrão | Com empurrão | Partida por partida |
|---|---|---|---|
| Sem o Duelo | 81% | **68%** | 44 só chegaram antes, 17 só depois. Não é acaso (p 0,001) |
| Com o Duelo | 92% | **87%** | 22 e 13. Pode ser acaso (p 0,18) |

- **Eu tinha dito "cabe no erro". Não cabia:** a queda de 77% para 67% era de verdade.
- **Do jogo de antes para o da branch, o trio sobe de 81% para 87%.** O minuto do Duelo é mais calmo que o do bando, e paga a diferença.
- **Onde pesa:** o agressivo no Brejo vai de 79% para 65%, com o Duelo. São 34 partidas, e isso balança uns 8 pontos.
- **Não mexi em nada.** *Opinião:* não pede conserto agora. Se a D7 trouxer a mata de volta no meio do Duelo, meça de novo.

## 7. A primeira saída mansa (01c, decisão A4)

Foi para `primeira-saida.md`, com a regra nova do teto. A versão antiga caiu: de cada 100 jogadores sem jeito, caíam antes de 60 s 82 hoje, 81
só com a Botija primeiro, 70 só com o começo vazio e 69 com os dois (720 partidas).

## 8. O que o Duelo pede antes de ir para o jogo

- **Salvamento:** nada. Tudo mora em `scene.duel`, que nunca é salvo. `saveVersion` continua 7.
- **Tela (`interface-jogo`):** desenhar `scene.duel`: `sweep`, `roots` (as de fora têm `isArc`), `isChargeLocked`, `stunnedSeconds`, `side`. A
  linha da investida já sai em `fixedDash`. **Dois defeitos certos sem ela:** o painel ao lado diria "chega em 0 s" depois que ele vai embora
  (`describeBoss`), e a linha dele usaria o tempo de aviso da fila do Estouro (`threatSelectors.ts`, `readCharge`).
- **Regras do CLAUDE.md:** o +12% é um bônus novo na bolsa. Pede uma linha ao lado da regra 4, com o sim do CEO à D3.
- **Documentos:** `HISTORICO.md`, `GUIA_DE_MANUTENCAO.md` e `README.md` já vão no remendo. Faltam `DIRECAO.md` (líder), `ROBO_DE_TESTES.md` e
  a escada das Promessas em `calibragem-v8.md`, que deixa de valer.
- **Testes:** 29 em `tests/duel.test.ts`. No total, 814 passam, com tipos, lint e versão final. Nenhum teste antigo mudou por causa do Duelo.

## 9. A primeira rodada, em resumo

Vitórias na diferença 0, de quem chega ao Duelo:

| Versão | Cauteloso | Agressivo |
|---|---|---|
| Hoje | 0% | 87% |
| Com o empurrão | 2% | 81% |
| Passo 1: mata vazia, só a investida antiga | 86% | 98% |
| Passo 2: varrida e tonto | 89% | 98% |
| Passo 3: raízes secas (64 partidas) | 93% | 100% |
| Vida dele de 0,6 para 1,3 | 50% | 94% |

- **A mira era a causa.** Só esvaziar a mata resolveu a vitória.
- **Encurtar o descanso** de 1,8 para 1,2 s não mudou nada, e voltou.
- **Quem fugiu** valia de 3% a 4% da bolsa. Virou o +12%.
- **O lado** sorteado no galo vale em 97% das vezes. O ponto só sai na chegada.

## 10. Certeza de cada parte

- **Medido:** as seções 1 a 5 e a 7. **Opinião:** a 6. O robô desta rodada somou perto de 8 minutos.
- **Eu decidi, e a regra não dizia:** para as raízes de fora, quem está parada demora 0,25 s para sair. Sem isso, quem reage em 0,3 s
  nunca chegava nelas a tempo.
- **Dúvida:** nada foi visto na tela. O robô trava mais "por perigo" no Duelo, e não investiguei.
