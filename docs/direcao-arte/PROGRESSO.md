# Progresso da direção de arte

O resumo do processo está em `README.md`. Este arquivo tem o passo a passo de cada etapa: leia ao retomar, confira os arquivos citados
e não refaça o que está pronto. Só o líder escreve aqui. O pedido de 26/12/2026 era só análise e proposta. Desde 28/12, com o sim do CEO,
o que foi aprovado entra no jogo.

## Situação

| Etapa | Status |
|---|---|
| 1. Criar o agente de arte | pronta |
| 2. Analisar o que existe | pronta |
| 3. Comparar caminhos | pronta. O CEO aceitou a recomendação |
| 2B. Outras telas, assinatura e propostas | pronta. O CEO respondeu em 27/12, 17:37 |
| 2C. Abertura do jogo, investida, Duelo e empurrão | pronta. Tudo aprovado pelo CEO em 28/12, 00:21 |
| 3A. Primeira versão para jogar, na branch `direcao-de-arte-e-duelo` | entregas 1 a 5 de `partes/custo-2c.md` prontas, testadas e revisadas (`partes/teste-versao-1.md`, `partes/teste-abertura.md`, `partes/revisao-codigo-1.md`). **Esperando a partida do CEO (D7)** |
| 3B. A clareira com quatro lugares (A1), entrega 9 | pronta, testada e revisada (`partes/teste-lugares.md`, `partes/revisao-lugares.md`). O CEO cobrou em 28/12, 10:30: a primeira versão ainda tinha abas |
| 3C. PR para o `main` | juntado pelo CEO em 28/12, 16:05 (PR #15) |
| 3D. A mata sozinha na tela e as portas de papel (tarefa 26) | pronta na branch `mata-limpa`, testada e revisada (`partes/teste-mata-limpa.md`, `partes/revisao-mata-limpa.md`). Juntada ao `main` com o sim do CEO em 28/12 |
| 3E. O que falta | tarefas 27 a 32 de `docs/plano-desenvolvimento.md` |
| 4. Proposta completa (`02-guia-visual.md` e `prototipo.html`) | não foi feita: o CEO preferiu ir direto para o jogo. O papel dela hoje é de `assinatura.md`, `abertura.html` e `duelo.html` |
| 5. Conferir e planejar | virou as tarefas 22 a 32 do plano |

## Etapa 1: criar o agente de arte

- **Feito:** agente `diretor-arte` criado e chamado com sucesso num teste só de leitura.
- **Arquivos:** `.claude/agents/diretor-arte.md`, `docs/direcao-arte/00-base-gdd.md` (cópia da seção visual do
  GDD, porque os agentes não enxergam o Projeto do Claude).
- **Decisões do líder:** o agente escreve só em `docs/direcao-arte/`. Nesta tarefa, `testador-jogo`,
  `testador-gameplay` e `revisor` podem salvar o próprio relatório nessa pasta, porque o CEO pediu que cada
  agente salve o resultado em arquivo. Fora dela, a regra deles continua: não mudam nada.
- **Próximo passo:** Etapa 2.

## Etapa 2: analisar o que existe

- **Autorização do CEO (26/12/2026):** `npm ci` só numa cópia temporária, `/tmp/encantados/jogo`. No repositório, nada
  foi instalado. Em outra máquina, refaça a cópia antes de abrir o jogo.

| Parte | Quem | Arquivo | Status |
|---|---|---|---|
| O que cada coisa precisa comunicar | `designer-jogo` | `partes/designer.md` | pronta |
| Como é desenhado, limites e custo | `interface-jogo` | `partes/interface.md`, `partes/cena-base.json` | pronta |
| Capturas | `testador-jogo` | `capturas/`, `partes/testador-jogo.md` | pronta: 121 capturas |
| Leitura | `testador-gameplay` | `partes/testador-gameplay.md`, `partes/metodo-leitura/`, `capturas/leitura/` | pronta |
| Manter, ajustar e refazer | `diretor-arte` | `partes/diretor-arte.md` | pronta |
| Juntar tudo | `diretor-arte` monta, líder confere | `01-diagnostico.md` | pronta |

- **Interrupção:** a sessão bateu no limite de uso às 11:40 e voltou às 12:41. Nada se perdeu. Os agentes continuam de onde
  pararam.

- **Nota de leitura do mapa de hoje** (método do `testador-gameplay`): 7 de 14 de dia, 1 em cinza, 1 com daltonismo.
- **Próximo passo:** Etapa 3.

## Etapa 3: comparar caminhos

| Parte | Quem | Arquivo | Status |
|---|---|---|---|
| Página com as quatro versões | `diretor-arte` | `comparacao.html`, `comparacao-fonte/` | pronta |
| Nota de leitura | `testador-gameplay` | `partes/nota-leitura.md` | pronta, em duas rodadas |
| Custo | `interface-jogo` | `partes/custo-caminhos.md`, `comparacao-fonte/versao-1b-consertado.js`, `versao-1b.diff` | pronta |
| Correção dos problemas graves e recomendação | `diretor-arte` | `comparacao.html`, `partes/recomendacao.md` | pronta |

- **Decisões do líder:** o Saci das versões 2 e 3 foi refeito, porque rosto preto chapado com boca clara lembra
  caricatura. Entrou uma quinta amostra, o mapa de hoje só com os consertos de leitura (1b), para separar o ganho do
  conserto do ganho do estilo.
- **Nota final, de 14 (dia e cinza):** hoje 7 e 1, hoje consertado 10 e 5, fiel 11 e 10, chapada 13 e 12, leve 12 e 11,
  combinada (figuras da chapada no cenário da leve) 12 e 11.
- **Recomendação do `diretor-arte`:** figuras, perigos e painel do caminho 3 no cenário do 4 (tecla 5 na página).
- **Mudou depois da nota, a conferir na Etapa 5:** a beira de mato e água e a lama da combinada. Só quem desenhou mediu.
- **Próximo passo:** o CEO escolhe o caminho e responde às decisões 1 a 7 de `partes/recomendacao.md`. Só então começa a
  Etapa 4. Antes dela, registrar as respostas aqui.

## Etapa 2B: outras telas, assinatura e propostas

**O CEO decidiu em 26/12/2026, às 17:32:**

- Vale a recomendação nas decisões abertas de `partes/recomendacao.md`, inclusive o caminho: o 3 no cenário do 4.
- Ressalva: os rostos da clareira passam por estudo respeitoso antes de fechar o guia.
- Toda arte precisa de assinatura própria, verificável, e o que parecer genérico é reprovado.
- Os agentes conversam entre si, com acordos e divergências registrados em `dialogo/`.
- `lider-projeto.md:4` pode chamar o `diretor-arte` (feito).
- Parar antes de escrever `02-guia-visual.md` e `prototipo.html`.

**Leitura do líder:** o Duelo com o Corpo-Seco continua sem regra aprovada. Aqui entra só a chegada do Corpo-Seco como
existe hoje, desenhada para servir também ao Duelo, se ele for aprovado.

| Rodada | Quem | Arquivos | Status |
|---|---|---|---|
| 1 | `designer-jogo` e `diretor-arte` | `01b-outras-telas.md`, `assinatura.md`, `partes/medir-assinatura.py`, `capturas/estudos/`, `dialogo/01-telas.md` | pronta |
| 2 | `interface-jogo` e `diretor-arte` | `propostas.html`, `partes/custo-propostas.md`, `dialogo/02-custo.md`, `propostas-fonte/`, `capturas/propostas/` | pronta |
| 3 | `testador-gameplay` e `diretor-arte` | `partes/leitura-propostas.md`, `dialogo/03-leitura.md` | pronta |
| 4 | `revisor` com todos | `partes/revisao.md`, `dialogo/04-revisao.md` | pronta: aprovado com pendências |
| 5 | líder | `decisoes.md`, `dialogo/RESUMO.md` | pronta |

- **Fontes de estudo:** `partes/fontes-de-estudo.md`, pesquisa do líder, porque os agentes não têm internet.
- **Reinício às 18:02:** a sessão parou os dois agentes no meio da rodada 1. Nada se perdeu, e eles continuaram.
- **Limite semanal em 26/12, perto das 19:00:** parou a rodada 3. Retomada em 27/12, às 12:01. As medidas já feitas pelo
  `testador-gameplay` estavam em `/tmp/l3`.
- **Resultado:** `propostas.html` (enxame, planos, transições, outras telas, rostos), `assinatura.md` com checklist e medidor,
  `01b-outras-telas.md`, `decisoes.md` e as quatro conversas em `dialogo/`.
- **Fica para a Etapa 4:** desenho de escolha inicial, Rebrota, Comitiva, Almanaque, Laços, Juazeiro, Estágios e Amuletos,
  visagem lenta, larguras de 800 e 390 px, botão com o mouse em cima e pressionado, e a medida da T8 na saída C.
- **Próximo passo:** respostas do CEO em `decisoes.md`. Só então `02-guia-visual.md` e `prototipo.html`.
- **Divergência resolvida pelo líder:** a conta de visagens saiu da faixa de cima. O pedido era do líder, e não do CEO.

## Etapa 2C: o que o CEO pediu em 27/12, 17:37

As respostas estão no alto de `decisoes.md`. Nada muda no jogo: regra nova é testada na cópia `/tmp/encantados/`.

| Rodada | Quem | Arquivos | Status |
|---|---|---|---|
| 6 | `designer-jogo` e `diretor-arte` | `01c-abertura.md`, `abertura.html`, investida em `propostas.html`, `dialogo/05-abertura.md` | pronta |
| 7 | `motor-expedicao` e `designer-jogo` | `partes/empurrao.md`, `partes/duelo.md`, `partes/duelo-medidas.md`, `partes/primeira-saida.md`, os dois remendos e `dialogo/06-duelo-e-empurrao.md` | pronta |
| 8 | `diretor-arte`, `testador-gameplay` e `interface-jogo` | `duelo.html`, `partes/leitura-2c.md`, `partes/custo-2c.md` | pronta |
| 9 | `revisor` | `partes/revisao-2c.md` | pronta: aprovado com pendências, consertadas depois |

- **Reinício em 27/12, perto das 18:00:** nada se perdeu. A cópia onde o motor testa é `/tmp/encantados/regras`. Os remendos ficam em
  `partes/empurrao.diff` e `partes/duelo.diff`, e nenhum foi aplicado no jogo.

- **Limite de uso em 27/12, perto das 19:35:** `motor-expedicao` e `diretor-arte` pararam no meio e foram retomados às 23:15.

- **Fica aberto na 2C:** gente jogando, o conserto do Curupira no Duelo, o trio com 200 partidas, e a conferência do sinal "já vem" pelo
  `testador-gameplay`.
- **Próximo passo:** entregas 1 e 2 de `partes/custo-2c.md`, na branch `direcao-de-arte-e-duelo`. Depois, a partida do CEO.

## O que contradiz o pedido ou os documentos

1. **Resolvido em 26/12, com o sim do CEO.** O líder não podia chamar o agente novo quando roda com `claude --agent lider-projeto`: a lista de
   `.claude/agents/lider-projeto.md:4` não tem `diretor-arte`. A lista
   agora tem.
2. **O GDD está atrasado sobre o mapa.** Ele diz que o mapa "vai usar imagens" e que cada coisa é um bloco colorido. No
   código, o próprio jogo já desenha figuras e chão (`docs/SPRITES.md:3`, `creatureShapes.ts`, `mapGround.ts`).
3. **Urucum já aparece fora de vida, perigo e crítico:** raridade épica (`src/components/theme.ts:87`), foco do teclado
   (`src/index.css:67`), número nas abas (`src/components/ui/Tabs.tsx:96`) e carimbo da Rebrota
   (`src/components/rebrota/RebrotaCeremony.tsx:24`).
4. **Ouro velho já aparece fora do lendário:** crítico (`src/components/expedition/mapEffects.ts:66`) e ataque
   (`src/components/expedition/mapRenderer.ts:148`) no mapa.
5. **Os Diários originais não estão no repositório.** Só há a leitura deles, em `docs/leitura-26-12.md` e
   `docs/sonda-24-12.md`.
