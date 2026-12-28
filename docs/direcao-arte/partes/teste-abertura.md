# Teste da abertura nova no navegador

**Dá para o CEO jogar? Sim.** Quem nunca jogou chega à primeira partida em um minuto, sem ajuda. Nada travou, nenhum
progresso se perdeu, e o console ficou sem erro do jogo. Deixe o texto em "Normal": em "Grande", a tela tem dois defeitos.

Testado em 28/12/2026 pelo `testador-jogo`, no commit b272e5a. Itens 1, 2 e 4 no arquivo único, por `file://`. Parte dos
outros foi no servidor local. Capturas em `docs/direcao-arte/capturas/teste-abertura/`.

**Como joguei.** Um programa clicou e apertou as teclas de verdade, esperando 3 segundos para "ler" cada frase. Ele não se
confunde como gente. Onde usei `?ajustes` ou mexi num número para chegar antes, está escrito.

## 1. A primeira vez

Tempo desde "Começar com Saci":

| O que nasce | Quem segue as frases | Quem não faz nada (Curupira) |
|---|---|---|
| Só a luta, com a frase do Saci | 0 s | 0 s |
| Venda | 18 s | 18 s |
| Porteira | 50 s | 79 s |
| Primeira partida | 56 s | não partiu |
| Amuletos | na volta da 1ª partida (6min07s) | não |
| Comitiva e Almanaque | 8 s depois | não |
| Brejo Escuro, Promessas e laço | 15, 22 e 29 s depois | não |
| Preparo | na volta da 2ª partida (7min36s) | não |
| Estágios | 8min15s, no estágio 5 | 4min22s, no estágio 5 |

- **A pessoa fica sem saber o que fazer?** Até a primeira partida, não achei esse momento. Há sempre uma frase ou um botão só.
- **A frase chega na hora?** As quatro primeiras, sim. Depois da primeira partida, não: veja os defeitos 3 a 5.

## 2. O que quebra

### 1. Texto grande em 1024 esmaga a clareira (média, novo)

- **Passos:** janela de 1024 x 768, Configurações, "Grande", Continuar.
- **Aconteceu:** a coluna do meio fica com 164 pontos. "Mata Atlântica" e "Visagem da Neblina" saem cortadas. Captura `02`.
- Em 1366 cabe (506 pontos).

### 2. Janela comprida corta o próprio título (média, antigo e mais fácil de ver agora)

- **Passos:** texto grande em 1366 x 768, vencer o Duelo e voltar. Ou uma janela baixa.
- **Aconteceu:** o título fica acima da tela, e rolar até o alto não chega nele. O botão sai cortado, mas rolando ele
  aparece. Captura `03`. Medido numa janela de 420 de altura: título 24 pontos acima do alto, com a rolagem no zero.
- Com texto normal em 1366 x 768, a volta de uma partida completa ainda coube, no limite.

### 3. As frases passam depressa demais na volta da primeira partida (média, novo)

- **Aconteceu:** cinco frases em 30 segundos: amuleto, Rastro, Brejo, Promessa e laço. Cada aba aberta já solta a próxima.
  Quem abre o Almanaque lê "Achou outro caminho: Brejo Escuro" em cima dele. Captura `04`.
- É o "muita informação" de que o CEO falou, agora depois da primeira partida.

### 4. A frase do preparo não apareceu (baixa, novo)

- **Passos:** jogo novo, fazer a segunda partida e voltar com a Porteira aberta.
- **Esperado:** "Leve algo no bornal. É opcional."
- **Aconteceu:** os três preparos nasceram calados. O programa olha a cada meio segundo e não viu a frase.

### 5. "Travou? Volte um estágio" aparece para quem não travou (baixa, novo)

- Ela nasce no estágio 5, mesmo sem nenhum chefe ter escapado. Vi nas duas partidas.

### 6. Só com teclado, o Tab sai do Menu (média, novo na mata)

- **Passos:** na mata, Esc e Tab quatro vezes. O foco vai para "Voltar para a clareira agora", atrás do Menu.
- **Aconteceu:** Enter ali encerra a partida. A bolsa volta inteira.

### 7. A janela da volta não fecha com Enter (baixa)

- O foco começa na janela, e não no botão. Esc fecha, ou Tab e Enter.

## 3. O que incomoda

- **Quem não abre a Porteira perde a frase dela.** Depois de 60 segundos, "Chegou coisa nova na Venda" toma o lugar. O
  carimbo "Novo" continua.
- **"Um amuleto!"** aparece quando a bolsa trouxe 20, e a mochila já está cheia.
- **Trazer um jogo tem dois finais.** Num jogo novo, continua na capa. Logo depois de "Apagar tudo", vai direto à clareira.
- **Trazer uma cópia do próprio jogo novo abre tudo de uma vez.** É a regra, mas a pessoa perde as lições.

## 4. O que funciona

| Item | Resultado |
|---|---|
| Não comprar nada, voltar na hora, recarregar na capa, na escolha, no segundo zero, com a Venda aberta e na mata | Passou. Volta sempre à capa, com "Continuar" e os lugares que já tinham nascido |
| Trazer um jogo com texto ruim | Passou. Vazio não deixa clicar. Texto errado avisa e não muda nada |
| Trazer o jogo do `main` pela capa | Passou. Mesmas Patacas e mesma edição, sem frase |
| Apagar tudo | Passou. São três cliques, e leva à capa |
| Menu, Capa e Continuar | Passou. A clareira rende enquanto a capa está aberta |
| Som, volume, texto, movimento, avisos fortes, abrir todos os lugares | Todos mudam. Som, volume, texto, movimento e avisos fortes continuam ao fechar e abrir o Chrome |
| Avisos fortes no mapa | Passou. O risco fica mais grosso e escuro. Captura `05` |
| Tela cheia | Passou. Abre, continua na mata, e volta em "Continuar" depois de reabrir |
| Esc na mata, no meio do Duelo e com bênção aberta | Passou. Tudo para, a bênção espera, e 1, 2 e 3 não escolhem com o Menu aberto |
| Só teclado, da capa até a volta | Passou, com os defeitos 6 e 7. No Duelo as teclas foram as mesmas, mas entrei com o mouse |

### Os consertos da versão 1

| Conserto | Resultado |
|---|---|
| Corpo-Seco à vista | Passou. 18 de 18 chegadas dentro da tela e fora das faixas. Com `?ajustes` |
| Lago com lama | Passou. Muda de cor junto |
| "Ele vai embora em 10 s." | Quase. Não tapa mais o corpo dele, mas vi a frase cobrir o nome quando ele estava ao lado |
| Os 12% na volta | Passou: "As que fugiram caíram junto: +12% na bolsa" |
| 800 de largura | Passou. O mapa aparece ao partir |
| Diário fechado | Passou |

**Jogo avançado do `main` (0893e3f):** tudo à mão, com as sete abas, Brejo, Promessas e preparo. Nenhuma frase de lição, e
"Abrir todos os lugares" não aparece. Nada se perdeu. Duas horas fora: a capa diz quanto rendeu, e "Ver tudo" abre a conta.

## 5. O que não deu para testar

- **Se gente de verdade se perde.** Só uma pessoa que nunca jogou responde.
- **Esc em tela cheia no Chrome do CEO.** O navegador costuma usar o Esc para sair da tela cheia, antes do jogo. No meu
  teste a tecla foi direto para o jogo, e o Menu abriu.
- **Como o som soa,** outros navegadores, celular e leitor de tela.
