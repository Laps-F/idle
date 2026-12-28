# Revisão da entrega 9: a clareira como lugar

Escrita pelo `revisor` em 28/12/2026, sobre `ac8d478..106e940`, na branch `direcao-de-arte-e-duelo`. Só aponto.

## Veredito

**Serve para o CEO jogar: sim.** É a estrutura A que ele aprovou, e não sobrou aba nem painel de três colunas. Não há pendência grave.
**Antes de juntar ao `main`:** as médias de 1 a 3, a partida dele e o sim dele.

## É a estrutura A?

| O que foi aprovado (01c, seção 5) | No jogo |
|---|---|
| Clareira em tela cheia, luta no centro, quatro lugares em volta | Sim. `ui/Tabs.tsx` e os painéis antigos foram apagados |
| Cada lugar é uma tela inteira, com "Voltar" no mesmo canto | Sim, nos quatro |
| Trava 1: um clique para ir, um para voltar, ou `Esc` | Sim. O foco volta à porta |
| Trava 2: a faixa da luta na Venda, na Fogueira e no Juazeiro | Sim. A luta seguiu com a pessoa dentro |
| Trava 3: a porta só chama com algo a fazer | Sim: carimbo com palavra, e não número |

**Diferenças para a amostra, todas pequenas:** o Juazeiro mostra todos os nós, e a amostra mostrava um por galho. O estágio fica em cima da
visagem, como o texto pede, e não num botão no alto. À noite, a vista do mapa na Porteira continua de dia, porque a noite no mapa ficou
para depois.

## A tabela "Onde cada informação passa a morar"

Conferi as 27 linhas no código. **Nenhum dado nem botão sumiu.** O que mudou de lugar ou de forma:

| Linha | Situação |
|---|---|
| Os três parágrafos da aba | Em "Como é a saída", na Porteira, e não no Menu. Está escrito no `01c` |
| `?ajustes` | O botão fica no alto da clareira. A tabela diz "no Menu". Dentro dos lugares ele não aparece |
| Aba Estágios | Os botões ficaram. Saiu a explicação do avanço, "chama o chefe sozinho depois de 10 visagens" |
| Volta da expedição | A comparação com a clareira foi para "Ver tudo" |
| As outras 23 | Como a tabela pede |

## Pendências

| Nº | Gravidade | O quê | Onde | Dono |
|---|---|---|---|---|
| 1 | Média | **O teclado perde o foco na Fogueira.** "Ver a comitiva", "Abrir" e "Vestir em" somem ao ser apertados, e o foco cai no nada. Quem joga sem mouse recomeça do "Voltar" | `src/components/places/FirePlace.tsx:49` e `:63`, `AmuletChest.tsx`, "Vestir em" | `interface-jogo` |
| 2 | Média | **Dentro da Porteira, a frase do guia nunca aparece.** Ela mora na faixa da luta, e a Porteira não tem faixa. Se o preparo, o Brejo ou a Promessa nascem com a pessoa ali, em 6 segundos contam como vistos, sem ela ler. Vi acontecer com o preparo, num jogo que montei. A novidade em si aparece na folha | `src/components/places/PlaceScreen.tsx:96`, `src/components/guide/useGuide.ts:62` | `interface-jogo` |
| 3 | Média | **O `CLAUDE.md` e o plano estão velhos.** O `App` ainda aparece sem a capa, e o plano ainda fala em "abas do começo" | `CLAUDE.md:50`, `docs/plano-desenvolvimento.md:153` | líder |
| 4 | Leve | **Três regras novas sem teste.** Desliguei, e nada caiu: dentro de um lugar só nasce o que é dele; o baú só abre sozinho se não há pacto pronto; antes de as Promessas nascerem, a saída é na 0, também para quem já é forte | `useGuide.ts:113`, `FirePlace.tsx:43`, `GatePlace.tsx:66` | `interface-jogo` |
| 5 | Leve | Na Venda, a moeda dos botões de contorno vira uma bola preta: o furo é pintado de tinta também ali | `src/components/places/ShopPlace.tsx:101` | `interface-jogo` |
| 6 | Leve | O número de dano, em tinta, quase some em cima da visagem, também em tinta. Já era assim, e o `01b` pedia para nascer ao lado | `src/components/clearing/FloatingTextLayer.tsx` | `interface-jogo` |
| 7 | Leve | Sobrou "aba" num comentário e num nome do painel de ajustes | `src/data/world.ts:52`, `src/store/tuning.ts:535` | `interface-jogo` |
| 8 | Leve | O último achado ainda usa ícones de biblioteca, no meio de desenhos nossos | `src/components/clearing/LastFind.tsx` | `diretor-arte` |

## Regras

- **Motor e números:** nenhum arquivo de `src/domain`, `src/data` ou `tools` mudou. As 12 regras ficam como estavam.
- **Salvamento:** `saveVersion` 7. Há teste para as versões de 1 a 7, e todas abrem com as quatro portas. O juazeiro continua dormindo até o
  primeiro muro, como antes.
- **A clareira rende igual dentro dos lugares:** há teste, e a faixa andou no navegador.
- **Arquitetura:** `architecture.test.ts` e `invariants.test.ts` não foram tocados.

## Testes

- 936 de 936. `typecheck`, `lint` e `build` sem erro.
- **Cobertura:** nenhum teste foi só apagado, menos o dos Cavacos no cabeçalho, que não existe mais. Eles aparecem no teste do baú. As
  conferências subiram em `GameScreen` (134 para 143), `ExpeditionScreen` (141 para 151) e `doors` (84 para 95), e há 28 novas em `clearing`.
- **Regra desligada, uma de cada vez,** só com os seis arquivos de teste de tela:

| Desliguei | Testes que falham |
|---|---|
| Juazeiro dormindo em jogo de antes | 4 |
| "Gastar" só depois de uma saída | 2 |
| Faixa da luta nos lugares | 2 |
| Derrota comum fora do último achado | 3 |
| `Esc` do lugar não chega ao Menu | 0. Pode não fazer falta: o Menu não está na tela ali |
| As três da pendência 4 | 0 em cada uma |

## O que testei e o que não testei

- **No navegador:** clareira e os quatro lugares em 1366 x 768, 1366 x 650, 1024 x 768, 390 x 844 e com texto grande. Nada saiu da tela na
  largura. O baú e o Juazeiro rolam por dentro, com a ação à vista. No meu clone as letras do jogo não carregaram, por causa de um atalho de
  pasta meu: olhei as letras certas nas capturas 40 a 71.
- **Não testei:** partida inteira, som, outros navegadores, celular e leitor de tela. O `testador-jogo` está jogando em `/tmp/v4`.
