# Revisão da Etapa 2C

Escrita pelo `revisor` em 27/12/2026. Só aponto. Quem conserta é quem fez.

> **Nota do líder, 28/12/2026, depois desta revisão:** `diretor-arte` e `motor-expedicao` responderam pelas pendências 1 a 10, 12 a 16 e
> 18 a 21, e o líder corrigiu a 11 e a 17. A 22 segue aberta. O `revisor` **não** conferiu estes consertos.

## Veredito: aprovado com pendências

**Pode ir ao CEO depois de consertar as cinco graves.** São textos e uma amostra atrasada, e não regra quebrada. O pedido foi
atendido, os remendos funcionam e o jogo não mudou. `02-guia-visual.md` e `prototipo.html` não existem.

**Se os remendos forem para o jogo, a pendência 6 vem antes:** a garantia de saída do Duelo não tem teste.

## O pedido, item por item

| Pedido do CEO | Veredito | O que vi |
|---|---|---|
| Investida marcada no chão, leve | Atende em parte | Fica por baixo de todas as figuras, em cor de terra. No fim do aviso, a ponta vermelha abre em leque em volta da pessoa |
| Tela de início com configurações | Atende em parte | Capa, Começar, Continuar e Configurações. Falta "Abrir todos os lugares" |
| Tutorial e explicações | Atende em parte | Percorri da capa à mata, sem travar. Falta a lição 17 |
| Divisão nova das telas | Atende | Quatro lugares, 17 palavras no segundo zero. `propostas.html`, parte D, ainda mostra o painel antigo |
| T1, T11 e T12, em A | Atende | Cor só em encantado. Crítico e vida do inimigo em tinta |
| T7, já e com Duelo | Atende | Regra, remendo e desenho. O desenho está atrasado (pendência 1) |
| T8, sem barra | Atende | Só o Corpo-Seco tem barra. Isso está dito |
| Visagens que se empurram | Atende | Testado em cópia. No jogo, ainda não |

## Pendências

### Graves, antes de mostrar ao CEO

| Nº | O quê | Onde | De quem |
|---|---|---|---|
| 1 | **`duelo.html` mostra a regra antiga e cala o principal.** A corrida é de 8 e a mira de 5, e a regra fechou em 11 e 7. O alto diz que os números "ainda estão em medida". A página não diz que o robô quase nunca cai, nem cita a D7 | `duelo-fonte/roteiro.js:16-17`, `duelo-fonte/duelo.html:2` | `diretor-arte` |
| 2 | **A parte D mostra o painel único que o CEO recusou,** sem avisar que `abertura.html` o substitui | `propostas-fonte/secao-d.html` | `diretor-arte` |
| 3 | **A parte B contradiz a parte A sobre a T8.** A B diz que o talho mostra 25%. A A diz 90%, com o empurrão | `propostas-fonte/secao-b.html` | `diretor-arte` |
| 4 | **Faltam na amostra duas coisas que o texto promete:** a lição 17, "A mata acordou. Agora encostar dói mais.", da qual a A4 depende, e "Abrir todos os lugares" | `abertura-fonte/textos.js`, `01c-abertura.md`, seções 3 e 4 | `diretor-arte` |
| 5 | **Números velhos na mão do CEO.** D5 diz 3,6 Raízes por hora, e a medida final é 4,1. O Curupira aparece com 58% e 0% no resto, e a medida final é 75%, com 14% na Promessa 0 | `partes/duelo.md:172` e `:306` | `designer-jogo` |

### Antes de os remendos irem para o jogo

| Nº | Gravidade | O quê | De quem |
|---|---|---|---|
| 6 | Grave | **A regra "sempre há saída" não tem teste.** Troquei a conferência por acender sempre o arco, e os 811 testes passaram (`lightArc`, em `src/domain/expeditionDuel.ts`) | `motor-expedicao` |
| 7 | Média | A corrida de 11 também não tem teste: com 8, os 811 passam. E 8 é o valor em que quem anda de lado nunca é pego | `motor-expedicao` |
| 8 | Média | O `HISTORICO.md` do remendo dá 57%, 94% e 0 de 257. Isso é da corrida de 8. Com 11, que é o que está no código, são 50%, 92% e 1 em 129 com atraso | `motor-expedicao` |
| 9 | Média | O cabeçalho de `expeditionDuel.ts` diz que a regra foi "decidida pelo CEO". Ele decidiu ter o Duelo. A regra é a D1 a D8, sem resposta | `motor-expedicao` |
| 10 | Leve | A vida do chefe em 1,3 não tem teste. Com 0,6, tudo passa | `motor-expedicao` |

### Texto que promete demais, ou põe palavra na boca do CEO

| Nº | Gravidade | O quê | De quem |
|---|---|---|---|
| 11 | Média | "Vida sem barra: **resolvida**, 90% contra 34%". Não é a mesma conta: 34% é a barra na pilha de hoje, e 90% é o talho com o bando aberto, **de dia**. A barra com empurrão ninguém mediu | líder, `decisoes.md` |
| 12 | Média | "É a que vai para o jogo", na parte A. O CEO pediu o empurrão, mas ainda não aprovou esse remendo nem o 0,8 | `diretor-arte` |
| 13 | Média | "O mesmo segundo da mesma partida": no primeiro par, à esquerda está a Caipora, e à direita, o Curupira. A frase de baixo explica só em parte | `diretor-arte` |
| 14 | Média | "Contraria a fala do CEO de que o chefe seria o desafio de verdade". O registro diz "seria **talvez só** o chefe" (`docs/DIRECAO.md:46`), e é resumo do líder | `designer-jogo`, `partes/duelo.md:183` |
| 15 | Leve | "Resolveu a pilha": 73% de dia e 64% à noite. A página não dá o número da noite | `diretor-arte` |
| 16 | Leve | "O cartaz aprovado na T7": ele aprovou fazer o anúncio, e não viu este desenho | `diretor-arte` |
| 17 | Leve | Mais abaixo, `decisoes.md` ainda diz que T1 a T12 "esperam resposta" | líder |

### Desenho

| Nº | Gravidade | O quê | De quem |
|---|---|---|---|
| 18 | Média, opinião | A ponta vermelha em leque em volta da pessoa parece explosão ou brilho dela. É parecido com o sol vermelho que a equipe já derrubou. Testaria sem o leque | `diretor-arte` |
| 19 | Média, opinião | Os ícones do Juazeiro são genéricos e não dizem o que o galho faz: a mão da Mão benta virou "Cerne duro", e o pé do Passo ligeiro virou "Rede de dormir". Em tamanho grande, é cara de pacote pronto | `diretor-arte` |
| 20 | Média | Em 390 px, na primeira vez, o papel do guia fica no pé e tapa a porteira. A conversa 05 fechou que ele iria para o alto | `diretor-arte` |
| 21 | Leve | Em 390 px, a faixa da luta corta a barra da visagem, "Dia" ou "Noite" some, e a Caipora sai cortada da capa | `diretor-arte` |
| 22 | Leve | A conferência do "já vem" e do destaque da frase inicial ainda é só de quem desenhou. A página diz isso no primeiro caso | `testador-gameplay` |

## As regras do CLAUDE.md nos remendos

| Regra | Situação |
|---|---|
| 1 e 2, bolsa e garantia | De pé. O bônus entra antes da garantia da clareira |
| 4, bônus de conclusão e da Promessa | De pé. O +12% é bônus **novo**, em qualquer desfecho com ele vencido. Pede uma linha ao lado da regra 4, com o sim à D3 |
| 9 e 10, salvamento | De pé. `saveVersion` continua 7, e `scene.duel` nunca é salvo |
| 11, mesma seed | De pé. O empurrão e os golpes não usam sorteio. O lado e o lugar dele usam o da cena |
| Números em `src/data`, `domain` puro | De pé. Os números da regra estão em `duel.ts` e `balance.ts`. Sem relógio nem navegador |

## O que testei

- **Remendos,** em cópia nova do commit `0893e3f`: aplicam em ordem. 811 de 811 testes. `typecheck`, `lint` e `build` sem erro.
- **Regra desligada, uma de cada vez:**

| Desliguei | Testes que falham |
|---|---|
| Empurrão | 3 |
| +12% | 2 |
| Trava da linha | 2 |
| Mata vazia no Duelo | 6 |
| Tonto só em árvore de dentro | 1 |
| Chefe que não sai do lugar | 1 |
| Garantia de saída, corrida de 11, vida de 1,3 | **0 em cada uma** |

- **Páginas por `file://`,** em 1366 e 390: nenhum erro e nenhum pedido de rede. Cliquei em 75 botões de `propostas.html` e `duelo.html`,
  em 1366. Em `abertura.html`, abri os quatro lugares, o Menu e as Configurações nos dois tamanhos, e joguei o guia da capa até "Volte
  quando quiser", em 1366.
- **Citações:** 7 de `custo-2c.md` e 7 de `01c-abertura.md`. Todas certas.
- **Números:** contagens de palavras da abertura, A4 (79%, 14% e 3%), D3 (0,94 e 1,01), empurrão (19% e 73%) e Mula (12%) batem com a fonte.
  Os errados estão nas pendências 5 e 8.

## O que não testei

- As 23 cenas, as rodadas do robô e os tempos por quadro: li, e não refiz.
- A tela da volta em `abertura.html`: o meu percurso parou antes dela.
- Os remendos jogados na tela. O Duelo ainda não tem desenho no jogo.
- Firefox, celular de verdade, leitor de tela e gente.
