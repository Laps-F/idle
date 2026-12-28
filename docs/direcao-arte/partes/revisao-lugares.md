# Revisão da entrega 9: a clareira como lugar

Escrita pelo `revisor` em 28/12/2026, sobre `ac8d478..106e940`, na branch `direcao-de-arte-e-duelo`. Só aponto.

## Antes do PR

Última conferência, em 28/12/2026, sobre `106e940..f9b9396`, num clone meu. O resto deste arquivo é a revisão anterior, sem mudança.

**Serve para juntar ao `main`? Sim, no código.** Nada impede, e quem já joga não perde nada.
**Antes de apertar o botão, falta decidir o peso das capturas.** Depois de juntar, tirar esse peso do `main` exige reescrever o histórico.

### O que estava aberto

| Origem | Item | Situação | Como conferi |
|---|---|---|---|
| Revisão 1 | Foco perdido na Fogueira | Resolvido | Teclado no navegador: o foco foi sempre para a próxima ação |
| Revisão 2 | Frase do guia na Porteira | Resolvido | Teste novo |
| Revisão 3 | `CLAUDE.md` e plano velhos | **Não conferido** | O líder está escrevendo agora |
| Revisão 4 | Três regras sem teste | Resolvido | Desliguei uma de cada vez: um teste cai em cada |
| Revisão 5 | Moeda sem furo na Venda | Resolvido | Teste novo |
| Revisão 6 | Dano some em cima da visagem | Resolvido | 80 amostras no navegador: nenhuma em cima dela |
| Revisão 7 | Sobra de "aba" | Resolvido | Busca no código: só resta a aba do navegador |
| Revisão 8 | Ícones de biblioteca no último achado | Resolvido | Teste novo |
| Teste 1 | Portas por cima do Menu | Resolvido | Os cliques valem em toda a área dos botões, em sete tamanhos de tela |
| Teste 2 | Tempo do chefe dentro dos lugares | Resolvido | Teste novo, nos quatro lugares |
| Teste 3 | Texto grande em 1024 | Resolvido | Portas e barras não se tocam. Juazeiro em uma coluna. "Saber mais" abre e rola |
| Teste 4 | Menu fora da tela em 390 | Resolvido | Com 4,3M Patacas, cabe com texto normal e grande |
| Incômodo | Vestir troca a pessoa, "Pacto" sempre aceso | Resolvido | Testes novos |
| Incômodo | Baú mostra poucos por vez | Melhorou | Tem contagem, ordem e "Há mais embaixo". Sem filtro |
| Incômodo | Dentro de um lugar não há Menu | Continua | Pode ficar para depois |

**Um ponto novo, leve:** com texto grande em 1024, o baú mostra menos de um amuleto por vez, e "Vestir em" só aparece rolando.

### Algo quebrou?

- **951 de 951 testes.** `typecheck`, `lint` e `build` sem erro. O `build` só avisa do tamanho do arquivo: 1,05 MB, 313 KB comprimido.
- **As 12 regras:** desde a última passada, `src/domain` e `src/data` só mudaram em comentários e num texto do Juazeiro. Nenhum número mudou,
  e por isso não rodei o robô de novo. `architecture.test.ts` e `invariants.test.ts` não foram tocados.

### Quem joga hoje no site perde algo?

**Não.** Gravei jogos na versão do site (0893e3f) e abri na nova:

| O que fiz | O que aconteceu |
|---|---|
| Jogo avançado, mesma memória do navegador | Comitiva, amuletos, juazeiro, Raízes, Diário e recordes iguais. As quatro portas abertas, sem tutorial |
| Código exportado do site e trazido para a nova | Entrou igual |
| 8 horas fora | O ganho aparece na capa |
| Jogo fechado no meio de uma expedição, aberto na versão final | "Expedição interrompida", com a bolsa inteira |
| Jogo salvo na nova e aberto de novo na antiga | Abre sem perder nada. Dá para voltar atrás, se for preciso |

O código que grava e lê o salvamento não mudou nenhuma linha nesta branch.

**O que a pessoa vai estranhar:** o jogo abre numa capa. As abas sumiram, e cada coisa mora num lugar. Oferendas, Raízes e Cavacos saíram do
alto da tela. Som, exportar e importar estão no Menu. O registro virou só o último achado. No mapa, visagem comum não tem mais barra de vida,
elas não se amontoam, e o Corpo-Seco virou um Duelo. **Sugestão:** contar isso em poucas linhas no texto do PR. No jogo, nada avisa.

### O que vai para o site

- **Só a pasta `dist`:** a página, um arquivo de código, um de estilo, as fontes, o ícone e um `LEIA-ME` que já ia antes. Nenhuma captura e
  nenhum documento. A versão final não pede nada a outro endereço.
- Sobra inofensiva: alguns desenhos levam no código o comentário "gerado de docs/direcao-arte". Quem joga não vê.
- Não achei senha, chave nem e-mail nos arquivos. As capturas não têm dados escondidos de câmera.
- **O repositório é outra coisa:** quem pode ver o repositório vai ver também as conversas da equipe em `docs/direcao-arte`.

### O peso no Git

O `main` inteiro pesa **0,8 MB**. A branch soma **34 MB**. São 311 imagens em `capturas/`, que respondem por quase tudo.

| Como juntar | O que entra no `main` |
|---|---|
| Junção comum, do jeito que está | 34 MB |
| Apagar as capturas e fazer a junção comum | 34 MB: o histórico leva tudo |
| Um commit só ("squash"), com as capturas | 33,6 MB |
| **Um commit só, sem as capturas** | **2,1 MB** |

**Recomendo a última,** ficando com `capturas/estudos` e `capturas/leitura`, que os documentos citam pelo nome: cerca de 2,7 MB a mais. As
outras são citadas por pasta ou número. O documento precisa dizer em que commit elas estão, porque os links vão quebrar. O preço é perder no
`main` os 30 commits separados. Eles continuam na página do PR.

**Apagar as imagens e escolher o tipo de junção é decisão do CEO.** Manter os 34 MB não quebra o jogo: só deixa cada cópia nova do projeto
mais pesada, para sempre.

### O que não testei

Partida inteira nesta versão (o `testador-jogo` jogou uma em 106e940, e o motor não mudou depois), som, celular de verdade, outros
navegadores, leitor de tela e a publicação em si. Também não li o que o líder está escrevendo agora em `docs/` e no `CLAUDE.md`.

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
