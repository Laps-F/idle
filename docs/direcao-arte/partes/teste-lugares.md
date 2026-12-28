# Teste da clareira como lugar

**Dá para o CEO jogar? Ainda não. Falta um conserto pequeno.** Na clareira, a Venda e a Fogueira ficam desenhadas por cima
do Menu aberto, e o clique em "Configurações", "Guardar o jogo" ou "Capa" abre a Venda. Com isso consertado, sim: os quatro
lugares funcionam, nada sumiu e nenhum progresso se perdeu.

Testado em 28/12/2026 pelo `testador-jogo`, no commit 106e940, no arquivo único (`file://`) e no servidor local. Capturas em
`docs/direcao-arte/capturas/teste-lugares/`.

**Como joguei.** Um programa clicou e apertou as teclas de verdade, com 3 segundos para "ler" cada frase. Para chegar às
partes avançadas, usei salvamentos preparados. Não repeti o que a revisão já achou.

## 1. O que quebra

### 1. As portas cobrem o Menu (alta, novo)

- **Passos:** na clareira, em 1366 x 768, abrir o Menu e clicar no meio de "Configurações".
- **Esperado:** abrem as Configurações.
- **Aconteceu:** abre a Venda. O mesmo com "Guardar o jogo" e "Capa". Captura `01`.
- **Quanto:** 58% de cada um dos três botões está coberto, com o meio junto. Só a ponta direita ou o teclado funcionam.
- **Dentro das páginas também:** em "Guardar o jogo", ela cobre "Trazer uma cópia", "Apagar tudo" e "Voltar". Em
  "Configurações", cobre o "Normal" do Movimento inteiro.
- **Onde:** já no jogo novo, desde que a Venda nasce, e no arquivo único. Em 1920 cobre "Guardar o jogo" e "Capa". Em 1024
  cobre quase metade. Em 390 não acontece.
- **Causa, lida no código:** o Menu nasce dentro do cabeçalho (`clearing/TopBar.tsx:38`, `z-10`), e as portas têm o mesmo
  `z-10` e vêm depois. As janelas da volta, da ausência e da Rebrota ficam fora dele e não têm o defeito.

### 2. Dentro de um lugar, não dá para saber o tempo do chefe (média, novo)

- **Passos:** chamar o chefe, entrar na Venda e esperar.
- **Aconteceu:** a faixa do pé mostra "Corpo-Seco" e a vida, mas nunca o tempo. Faltando 3 segundos, está igual ao começo.
  Depois ele some e entra outra visagem. Captura `03`.
- Na Porteira não há faixa nenhuma. Na volta, a clareira diz "O tempo acabou e Corpo-Seco escapou". Ajuda, mas tarde.

### 3. Texto grande em 1024 (média, novo)

- A Fogueira e a Porteira ficam por cima das barras de ataque: 44 x 64 pontos cada.
- No Juazeiro, o terceiro galho sai da tela, com os quatro botões "Fincar" cortados. Dá para rolar de lado, mas nada avisa.
- Na Fogueira, "Saber mais" abre sem espaço: os números, o dom e o laço não aparecem. Nomes dos lugares cortados.
- Captura `04`. Em 1366 com texto grande cabe tudo, e só os detalhes do encantado pedem rolagem.

### 4. No celular, o Menu sai da tela (média, novo)

- Em 390 com texto normal, a partir de 500K Patacas, a beira do botão some. Com 48K cabe.
- Com texto grande, ele fica quase todo fora, e é nele que se desfaz o texto grande. Captura `05`.

## 2. O que incomoda

- **Vestir troca a pessoa sozinho.** Depois de "Vestir em Saci", a tela pula para a Caipora, e o amuleto do Saci some de
  vista. Três cliques seguidos vestem três pessoas diferentes.
- **O baú mostra dois amuletos por vez.** Com 20, são sete telas de rolagem num pedaço pequeno, e nada diz que há mais
  embaixo. Captura `06`. Não há ordem nem filtro para escolher.
- **"Fogueira: Pacto" ficou aceso** a partida toda para quem não fechou o pacto. É o que a regra pede, mas virou o carimbo
  que não apaga.
- **Dentro de um lugar não há Menu.** Esc volta à clareira, e só outro Esc abre o Menu.

## 3. Jogo novo, sem ajuda

| O que nasce | Quando | A pessoa sabe onde ir? |
|---|---|---|
| Só a luta, com os lugares fechados no desenho | 0 s | Sim: "Saci já está lutando" |
| Venda | 17 s | Sim, com frase e "Novo" |
| Porteira | 50 s | Sim |
| Primeira partida | 54 s | |
| Fogueira, pelo amuleto | na volta da 1ª | Sim, a frase diz "na Fogueira" |
| Pacto e comitiva | na volta da 2ª | Sim |
| Preparo e Brejo | 1 e 2 minutos depois | Sim |

O ritmo ficou bom: uma novidade por volta, e não cinco em 30 segundos. A primeira partida acabou em 2min26s, porque o
programa entrou na passagem de volta.

## 4. Nada sumiu

Fiz cada ação na tela e conferi no jogo que ela valeu.

| Lugar | Ações que funcionaram |
|---|---|
| Venda | As quatro melhorias |
| Clareira | Voltar um estágio, próximo, mais alto, chamar o chefe, avançar sozinho, dia e noite |
| Fogueira | Fechar pacto, chamar, deixar em casa, golpe, dom, laço e quadra |
| Baú | Vestir, guardar, entalhar, desmanchar um, desmanchar os comuns, desmanche automático |
| Porteira | Trocar de mapa, quem entra primeiro, Promessa, preparo, regras, últimas saídas, baixar CSV e JSON, partir |
| Juazeiro | Fincar, compra automática, Rebrota até o fim. Foi da edição 3 para a 4, com recorde e amuletos guardados |
| Menu | As cinco linhas existem, com o defeito 1 |

A partida saiu com o que escolhi: Brejo, Promessa 1, Trilha de cipó e Caipora na frente.

**Jogo avançado do `main` (0893e3f):** as quatro portas abertas, sem frase, nada perdido. O código exportado de lá também
entra no arquivo único.

## 5. Ir, voltar e desempenho

- **Um clique para ir, um para voltar.** Esc também volta, e o foco cai na porta de onde a pessoa saiu.
- **108 entradas e saídas em 15 segundos:** nenhum erro, nada travado.
- **Só teclado:** o Tab passa por tudo. Enter abre cada lugar.
- **A clareira continua rendendo** na Venda, na Porteira, na Fogueira e no Juazeiro.
- **60 quadros por segundo** na clareira, na Venda e no Juazeiro. Cada lugar abre em menos de 0,1 segundo.
- **1366 e 1024 com texto normal,** e 800 e 390 no geral: nada sobreposto. Dia e noite, certos.
- **Uma partida inteira no arquivo único:** 5 minutos, a 60 quadros por segundo, com o Corpo-Seco vencido. A volta ocupa a
  tela com o resumo, e "Ver tudo" abre as contas, com os +12% do Duelo. Esc fecha. Captura `07`.

## 6. O que não deu para testar

- **Se gente acha o caminho,** e se passeia demais entre os lugares.
- **Toque na tela** de verdade, outros navegadores e como o som soa.
