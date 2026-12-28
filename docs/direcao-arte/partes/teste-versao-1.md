# Teste da versão 1 no navegador

**Dá para o CEO jogar? Sim.** Nada travou, nenhum progresso se perdeu e o console ficou sem erro do jogo.
Há um defeito que ele deve ver logo: às vezes o Corpo-Seco chega escondido atrás da faixa de cima.

Testado em 28/12/2026 pelo `testador-jogo`, no commit 805d933, no Chrome, e também no arquivo único por `file://`.
Capturas em `docs/direcao-arte/capturas/teste-1/`.

**Como joguei.** Um programa apertou as teclas de verdade (setas, espaço, 1, 2, 3, P), lendo a posição de cada um na
memória do jogo, com 0,22 segundo de atraso. Ele desvia melhor do que gente. **Por isso, "ninguém acertou" aqui não diz
se o jogo está fácil.** Onde usei `?ajustes`, está escrito.

O único aviso no console foi um 404, só nos testes em que abri `/idle/favicon.svg` sozinho para trocar o salvamento.

## O que quebra

### 1. O Corpo-Seco chega escondido (média, desta versão)

- **Passos:** jogar até ele chegar, longe da beira de cima do mapa. Repetir algumas vezes.
- **Esperado:** ele aparece inteiro na tela, com "Corpo-Seco chegou!".
- **Aconteceu:** em 5 de 16 chegadas, a faixa de cima cobriu a cabeça, ou quase o corpo todo, e o aviso sumiu junto.
  Uma chegada embaixo ficou com as pernas atrás da faixa da comitiva. Também vi na partida normal, sem ajuste.
- As 16 chegadas foram com `?ajustes` (chefe aos 12 s). Captura `04`.
- **Causa provável, lida no código:** a conta de "dentro da tela" não desconta as duas faixas.

### 2. Um pedaço de lago fica com a cor antiga (baixa, desta versão)

- **Passos:** Brejo Escuro, com uma poça de lama encostada na água quando o galo do Duelo canta.
- **Esperado:** o lago inteiro perde a cor junto com o chão.
- **Aconteceu:** o ladrilho ao lado da lama ficou azul vivo. Some quando ele chega, porque a lama some. Captura `05`.

### 3. Em janela de 800 de largura, a partida começa sem o mapa na tela (média, antigo)

- **Passos:** janela de 800 x 768, rolar até "Partir para Beira da Mata" e clicar.
- **Esperado:** o mapa na tela.
- **Aconteceu:** a página continua rolada, e o mapa fica uns 500 pontos acima. As visagens já batem. Captura `09`.
- O `main` faz igual. Em 1024 e em 1366 não acontece.

### 4. Não dá para importar antes de escolher um encantado (baixa, antigo)

- **Passos:** abrir um jogo novo e clicar em "Importar".
- **Aconteceu:** a janela "Quem começa com você?" cobre o botão.
- **Contorno:** escolher qualquer um e importar depois. Funciona. **O CEO vai passar por isso** se quiser levar o jogo do
  site para o arquivo único. Não conferi este no `main`.

## O que incomoda

- **O Duelo de perto é um golpe só.** Nas quatro partidas longas, ficando a uns 3 ladrilhos dele, contei **84 varridas e
  1 investida**. Quem ataca quase não vê a linha travada, o tonto nem as raízes soltas. Para ver, fique entre 3 e 6
  ladrilhos (investida) ou a mais de 6 (raízes, da Promessa 1 em diante).
- **Fugir não tem perigo para o programa.** Fugindo os 60 segundos na Promessa 1: 8 investidas e 21 raízes, nenhuma
  acertou. Na Promessa 0, de longe, ele quase não ataca: 6 golpes em 60 segundos.
- **Parado, a pessoa aguenta bem.** Na Promessa 0, o Saci sozinho levou 9 investidas de 11 e só caiu aos 42 segundos.
- **"Ele vai embora em 10 s." tapa o Corpo-Seco** quando ele está logo acima de quem joga. Ficou na frente bem quando
  uma varrida acendeu. Captura `06`.
- **O prêmio de 12% não aparece escrito.** A volta diz "Chefe vencido" e o bônus da Promessa, mas não o do Duelo.
- **Na Promessa 0, ninguém vê ele ir embora.** Os 60 segundos e os 5 minutos acabam juntos, e abre "Expedição completa".
- **A bênção pode cobrir a vitória.** Se a barra enche com ele, a escolha abre por cima de "Corpo-Seco vencido!".
  Provoquei com `?ajustes`. Sem ajuste, basta faltar uma visagem.
- **"Corpo-Seco chegou!" escreve por cima do nome dele.**
- **Clareira:** o número de dano some em cima da figura escura, porque os dois são de tinta.
- **Com o Vulto colado em você,** as figuras cobrem quase todos os riscos, e sobra o "!". É o preço de ficar por baixo.

## O que funciona

| O que o CEO pediu | O que vi |
|---|---|
| Seta vira marca no chão, por baixo | Passou. Talhos leves, por baixo das figuras. Aos 0,4 s o par perto da pessoa fica vermelho. Captura `08` |
| Visagens se empurram | Passou. Com 32 no mapa elas se espalham, e no `main` viram um monte. Captura `07`. Em 15 minutos, só 7 pares ficaram juntos por mais de 0,25 s, e nenhum passou de 0,37 s |
| Sem barra de vida em visagem comum | Passou. Só os cinco talhos no corpo de quem está fraca |
| Duelo único com o Corpo-Seco | Passou, com os defeitos acima |

**Partidas sem ajuste:** jogo novo com o Saci, melhorias e a primeira expedição até o fim (148 visagens, venceu o
Duelo em 53 s, bolsa de 577 Patacas). Curupira parado no Brejo cai em 13 segundos, com a bolsa inteira.

**O Duelo, caso a caso.** Com `?ajustes` para ele chegar cedo, menos onde digo:

| Caso | Resultado |
|---|---|
| Galo, mata vazia, um contra um | Passou, com e sem ajuste |
| Varrida, varrida com raízes, vitória | Passou, com e sem ajuste. Capturas `01` |
| Investida travada, raízes soltas, tonto | Passou. Capturas `02` e `03` |
| Um cai e entra o próximo; todas caem | Passou. Um segundo sem levar golpe na entrada. Bolsa inteira e garantia paga. Aumentei o dano dele |
| Os 60 segundos acabam | Passou, com e sem ajuste. "Ele voltou para a terra", 3 s de silêncio, e a mata volta |
| Pausa no galo e no meio de um golpe | Passou. Nada anda, nenhum som, e o espaço que continua não gasta o especial |
| Troca no meio da varrida | Passou. O golpe continua, e a troca espera os 3 segundos |
| Bênção aberta | Passou no galo. No meio da luta não há como abrir, porque só o chefe cai |
| Volta pela passagem no Duelo | Passou. Bolsa inteira, Promessa não cumprida |
| Recarregar no Duelo | Passou. "Expedição interrompida", com a bolsa |
| Aba perdida por 9 s e por 130 s | Passou. Pausa na hora, volta de onde parou, e as Patacas não andam |
| Painel "Ajustes" | A conta dos golpes que acertaram aparece e continua lá depois da volta |

**Arquivo único (`file://`):** abre sem pedir nada à rede, com as letras certas. Fechei o Chrome e abri de novo, e voltou
igual. Exportar, copiar, apagar tudo, importar e baixar o diário (CSV e JSON) funcionam. Código errado mostra aviso e não
muda nada. Com duas abas, a primeira para e avisa.

**Jogo salvo do `main` (0893e3f):** nada se perdeu em três casos: jogo novo, jogo avançado com recordes, Raízes e diário,
e fechado no meio da expedição. O código exportado do `main` também entra no arquivo único.

**Tela:** 1366 x 768 e 1024 x 768, de dia e de noite, sem rolagem lateral. A noite só muda a clareira. O mapa é igual,
como o histórico já avisa.

**Desempenho:** 60 quadros por segundo com 33 visagens, igual ao `main`. Joguei 15 minutos seguidos, três partidas: entre 59
e 60, sem cair, e a memória ficou entre 15 e 20 MB. Medi neste computador, e não no do CEO.

**Som:** os sons são tocados (1.558 na primeira partida). Com "Som" desligado, zero.

## O que não deu para testar

- **Se o Duelo é difícil ou divertido para gente.** Precisa da partida do CEO.
- **Como o som soa.** Contei os toques, mas não ouço.
- **Outros navegadores,** Windows, celular e tela sensível ao toque.
- **As outras viradas.** Só olhei as capturas do Estouro. Não conferi a Mula, a Cerração, a Botija nem o Atoleiro.
- **Dois cliques de verdade.** Abri o arquivo pelo endereço, com o Chrome já escolhido.
