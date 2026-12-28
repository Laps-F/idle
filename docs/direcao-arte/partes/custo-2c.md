# Dá para fazer? Abertura, Duelo e investida

`interface-jogo`, 27/12/2026. Nada do jogo mudou. Conversa em `../dialogo/05-abertura.md` e `06-duelo-e-empurrao.md`.

**Como ler.** *Medido* saiu de script. *Conta* é estimativa. `C/` é `src/components/`, `S/` é `src/store/`, `D/` é
`src/domain/`. "Remendo" é `partes/empurrao.diff` e `partes/duelo.diff`. Apliquei os dois numa cópia: 811 testes
passam.

## Resposta

1. **Cabe tudo, e nada pede `saveVersion` 8.** O que pesa é trocar o painel único por quatro lugares.
2. **O CEO pode jogar empurrão, investida nova e Duelo em duas entregas,** sem a abertura e sem figura nova.
3. **O alívio mais barato da abertura vem antes do desenho:** as abas de hoje podem nascer uma a uma, com as mesmas
   regras da seção 6 de `01c`. O jogo já faz isso com o Juazeiro (`C/GameScreen.tsx:129`).
4. **Quatro pontos de `01c` não cabiam no código.** O `designer-jogo` aceitou os quatro (06-21). Estão na seção 1.

## 1. A abertura cabe no código?

| Peça | Hoje | O que pede | Tamanho | Risco |
|---|---|---|---|---|
| Capa de início | não existe | Mais um estado em `PlayScreen` (`src/App.tsx:48-53`). O laço já roda por baixo | médio | baixo |
| Escolha em tela cheia | `C/modals/StarterModal.tsx` | Muda a moldura, e não a ação `chooseStarter` | pequeno | baixo |
| Menu | os botões estão em dois cabeçalhos | Um componente nas duas telas. Exportar, importar e apagar já são janelas (`C/modals/SaveModals.tsx`) | pequeno | médio: pausa e `Esc` |
| Configurações | só o som | Uma preferência nova no navegador, no molde de `C/audio/soundEngine.ts:36-86` | médio | baixo |
| Clareira com portas | três colunas e abas | Refaz `C/GameScreen.tsx`. Os painéis de hoje entram quase inteiros nos lugares | **grande** | **médio a alto** |
| Uma porta por vez | só o Juazeiro | `S/onboardingSelectors.ts`, novo. Só lê | pequeno | médio: jogo antigo |
| Guia na clareira | não existe | Um papel e uma lista de passos, em `PlayScreen` | médio | médio |
| Guia na mata | não existe | O mesmo papel, mais duas pausas | médio | **alto** |
| Primeira saída mansa | não existe | Opção ao criar a cena. É do `motor-expedicao` | médio | médio |

### O que o código impede ou complica

1. **A rede de segurança fecha porta de quem já joga.** Ela pede edição 2, 30 minutos ou 3 saídas. Quem tem 20
   minutos, amuletos e nenhuma saída perde Amuletos, Almanaque e Juazeiro, que hoje estão abertos. **Conserto:** se há
   salvamento e não há a preferência do guia neste navegador, o jogo é antigo, e abre tudo. Não pede campo novo.
2. **A lição 9 não cabe na pausa.** "O relógio espera" enquanto a pessoa anda não existe: pausada, a cena inteira
   para, e a personagem junto (`S/expeditionSession.ts:259`). **Conserto:** o relógio corre. Andar 3 ladrilhos leva
   0,75 s. As lições 14 e 15 cabem, porque nelas ninguém anda até responder.
3. **"+38 Patacas" para quem saiu por pouco tempo não existe no jogo.** Abaixo de 2 minutos não há relatório de
   ausência (`src/data/balance.ts:36`). **Conserto:** nesse caso a capa mostra só a comitiva e "Continuar".
4. **`Esc` em tela cheia é do navegador.** Ele sai da tela cheia, e em geral a página nem recebe a tecla. O botão Menu
   e a tecla `P` têm de bastar. E a tela cheia só abre depois de um clique: guardada, ela volta em "Continuar", e não
   ao carregar.

**Armadilhas menores, todas com conserto simples**

| O que acontece | Onde | Conserto |
|---|---|---|
| Pausado, qualquer tecla continua, e `Esc` também | `C/hooks/useExpeditionKeyboard.ts:110` | A pausa ganha motivo: rápida, menu ou lição |
| A tecla que continua não anda. Na lição, "Ande" pediria duas batidas | o mesmo trecho | Na lição, a direção continua **e** anda |
| Cada lição contaria como pausa no Diário | `S/expeditionSession.ts:195` | Só conta a pausa da pessoa |
| O aviso "Pausado" cobriria a marca que a lição mostra | `C/expedition/ExpeditionCanvas.tsx:120` | Aparece só na pausa rápida |
| "O que aconteceu" mora na tela. Ao entrar na Venda, some | `C/arena/EventLog.tsx:46` | O último achado sobe para `PlayScreen` |
| Preparo e Promessa escolhidos somem ao sair da Porteira | `C/expedition/ExpeditionsPanel.tsx:49-52` | O mesmo. Hoje já acontece ao trocar de aba |
| "Apagar tudo" não apaga preferências, e o guia não voltaria | `S/useGameStore.ts:458` | O botão zera também as lições |

### Configurações, uma a uma

| Item | Situação | Custo | Contra o que o `designer-jogo` estimou |
|---|---|---|---|
| Som e volume | existe | mudar de lugar | igual |
| Movimento | clareira só obedece ao computador (`src/index.css:205`). No mapa, não existe | médio: 3 estados na clareira e seis arquivos de desenho | igual |
| Texto grande | os textos usam medida que cresce junto com a letra base | **baixo** fora do mapa. No mapa são sete letras em três arquivos | menor |
| Avisos fortes | o desenho já existe (`CHAO`, jeito "espinha") | **baixo** | menor |
| Tela cheia | não existe | baixo, com o cuidado do `Esc` | igual |
| Dicas e todos os lugares | não existem | baixo, junto com as portas | igual |

**Trocar teclas de ação: confirmo o médio, com três correções.**
- **São quatro arquivos de tela e um de visão,** e não cinco de tela: `ExpeditionsPanel.tsx:57-90`,
  `ExpeditionSidePanel.tsx:73-203`, `BlessingChoice.tsx:50-66`, `mapRenderer.ts:692`, e
  `S/expeditionSelectors.ts:449`, `:670` e `:740`, que escrevem o número da tecla.
- **O jogo lê a posição da tecla, e não a letra.** Num teclado de outro país, "Q" pode ser "A". Guarde os dois na hora
  da troca: a posição para jogar e a letra para mostrar.
- **1, 2 e 3 trocam de pessoa e escolhem bênção.** Trocar uma troca as duas. Escreva isso na tela.
- São cinco ações: especial, três pessoas e pausa. Proibidas: setas, W, A, S, D, `Esc`, `Tab`, `Enter` e as F.

### Salvamento

| O quê | Onde | `saveVersion` |
|---|---|---|
| Configurações, lições vistas, guia ligado | navegador, fora do salvamento | não muda |
| Portas abertas | nada: sai dos dados | não muda |
| Saída guiada, na linha do Diário | campo opcional, como `prizes` (`D/types.ts:1139`, `S/saveExpedition.ts:268`) | **não muda** |
| Empurrão e Duelo | nada: a cena não é salva | não muda |

O campo opcional pede três coisas: uma coluna no fim do CSV (`D/expeditionLog.ts`), ficar fora da comparação como
`tuned` (regra 12) e um teste que abre um jogo da versão 7 sem ele. **`CLAUDE.md` muda** onde diz que o `App` mostra a
clareira **ou** a expedição.

**Testes:** `tests/GameScreen.test.tsx` tem 28, e quase todos abrem uma aba. As portas quebram boa parte (*conta*). Os
do som (`gameSounds.test.tsx`) e os 25 da expedição mudam pouco.

## 2. O Duelo na tela

**Conferi: a regra entra, e a tela não a mostra.** Nada em `C/` nem em `S/` lê `scene.duel`, fora o painel de ajustes.

| Falta | Onde | Sem isso |
|---|---|---|
| **Mínimo para jogar** | | |
| Visão pronta do Duelo | `S/duelSelectors.ts`, novo | nada chega ao desenho |
| Roda da varrida, com as raízes de fora | `C/expedition/`, arquivo novo | golpe invisível: **injusto** |
| Raízes soltas | o mesmo | golpe invisível |
| Linha que trava e muda de forma | o da investida | perde-se o sinal mais importante |
| Tonto | `creatureShapes.ts`, uma pose, e a palavra | ninguém sabe que é hora de bater |
| Vida dele e 60 segundos | faixa de cima, `mapRenderer.ts:682` | não se sabe se dá tempo |
| Defeito do painel | abaixo | texto errado |
| **Bonito, depois** | | |
| Segundo chão, folha de sombra, cartaz, nome no chão, terra rachada | arquivo novo | funciona, sem a solenidade |
| Foice, garras, sombra comprida, broto, varal, carimbos | o mesmo | igual |
| Lições e som próprio | guia, `soundCues.ts` | usa o galo e o som do chefe de hoje |

**Os dois defeitos**
- **"Corpo-Seco chega em 0s": reproduzi.** O remendo cria o estado `gone`, e `describeBoss`
  (`C/expedition/ExpeditionSidePanel.tsx:130`) só conhece "vencido" e "no mapa". Todo o resto cai em "chega em".
  Conserto: uma linha, e um teste.
- **A linha dele usa o tempo da fila do Estouro** (`S/threatSelectors.ts:147-151`): **é defeito dormindo, e não à
  vista.** Os dois tempos são 1,1 s hoje (`src/data/forestTurns.ts:65`, `src/data/enemyBehaviors.ts:66`), então ela
  enche certo por coincidência. Se alguém mexer em um, erra. Vale o conserto de uma linha junto, e não trava nada.

**Custo por quadro, medido na página `duelo.html`** (mediana de 7, duas voltas, Chrome sem placa de vídeo):

| Momento | ms por quadro | Momento | ms por quadro |
|---|---|---|---|
| Mata cheia, 24 visagens | 1,2 | Raízes soltas | 3,9 |
| Cartaz | 2,8 | Foice e garras | 4,4 a 5,1 |
| Folha de sombra, com os dois chãos | 4,8 a 5,0 | Tonto | 3,4 a 3,8 |
| Mapa vazio | 3,0 | Varal | 2,1 |
| Investida | 3,9 a 4,0 | Mata voltando | 0,9 |
| Varrida com três raízes | 4,7 a 4,8 | **Teto** | **16,7** |

- **Cabe com folga.** E **1,5 ms** disso é a cabeça dele na faixa de cima, desenhada do zero a cada quadro (medido).
  Vira um carimbo.
- **O perigo é o segundo chão, e não a folha.** O jogo guarda **um** mapa pintado só
  (`C/expedition/mapGround.ts:153`). Com dois na mesma tela, repintaria os dois a cada quadro. Ele precisa guardar
  dois: mais 6 MB.
- **A primeira pintura do segundo chão leva 82 ms** (medido): cinco quadros parados, na hora do galo. Pinte durante os
  10 s do anúncio.

## 3. Investida e marcas no chão

Mesmo método, 120 quadros. A coluna "sem linha" é o quadro com tudo, menos as marcas.

| Cena | Desenhados | Hoje | Sem linha | Seta recusada | **Leve** | Avisos fortes |
|---|---|---|---|---|---|---|
| 25 avisos com o bando colado | 2 | 1,6 | 1,3 | 3,9 | **1,8** | 2,1 a 2,2 |
| 25 avisos bem abertos, montada por mim | 25 | 1,7 | 1,6 | 4,3 | **5,4** | 8,8 a 9,3 |
| 10 avisos, com o empurrão | 8 | 1,4 | 1,6 | 2,7 | **2,8** | 3,7 |
| Corpo-Seco e 4 avisos | 4 | 1,3 | 2,1 | 3,1 | **3,4** | 4,3 a 4,9 |

- **Cada aviso custa 0,15 ms.** Avisos quase iguais viram um só, e por isso 25 colados saem quase de graça.
- **25 abertos é pior do que o jogo faz.** *Medido* no robô, com empurrão e Duelo, 16 partidas: metade do tempo há 1
  aviso na tela, em 1% do tempo há 8 ou mais, e o máximo foi 15.
- **Contesto a seta como referência de custo:** a de hoje é de graça porque é um traço só. A leve custa mais que hoje
  e cabe.
- **Ela não funciona no chão de hoje.** *Medido:* na grama atual (`#7f9f56`) o urucum dá contraste de 2,1, e a tinta,
  6. No papel verde são 3,7 e 10,7. Na grama, a terra funda viraria quase preto. **A marca pede o chão de papel
     junto.** É um arquivo, `mapGround.ts`, e nenhum teste quebrou quando medi a troca de cores.
- **Ordem das camadas:** as linhas já saem antes das visagens (`mapRenderer.ts:240-241`). A marca da Neblina, não: ela
  sai por cima (`:253`), e um teste prende isso (`tests/threats.test.ts:208-245`). Descer a marca muda esse teste, de
  propósito.
- **Preço do bando aberto,** achado pelo `testador-gameplay`: a marca da Neblina, por baixo, vai de 99% para 69% à
  vista.

## 4. Ordem de entrega

Cada linha vai ao ar sozinha. **Revisor em todas.** "Risco" é o de estragar o jogo de hoje.

| Nº | Entrega | O que o CEO vê | Depende de | Quem faz | Risco |
|---|---|---|---|---|---|
| **1** | **Bando que se empurra e risco no chão.** `empurrao.diff`, chão de papel, linha e marca leves, sem barra nas visagens | O bando abre, e o aviso fica no chão, por baixo de todo mundo | consertos da 1b | `motor-expedicao`, `interface-jogo` | médio |
| **2** | **Duelo jogável.** `duelo.diff` e o mínimo da seção 2 | O galo canta, a mata esvazia, e é ele e você por 60 s | 1. D1 a D5 | `motor-expedicao`, `interface-jogo` | médio |
| | **Partida do CEO.** Ele escolhe a D7 | | 2 | CEO, `testador-gameplay` | |
| 3 | **Abas que nascem uma a uma,** no painel de hoje, com a regra do jogo antigo | Jogo novo abre com uma aba, e não seis | A5 | `interface-jogo` | baixo |
| 4 | **Menu e Configurações:** som, tela cheia, avisos fortes, texto grande | Um botão no lugar de cinco | A7 | `interface-jogo` | baixo |
| 5 | **Capa e escolha em tela cheia** | O jogo abre numa capa, com Começar ou Continuar | 4. A2 | `interface-jogo`, `diretor-arte` | baixo |
| 6 | **Duelo bonito:** segundo chão, folha, cartaz, varal, broto, lições | A cena de `duelo.html` | 2 e a D7 | `interface-jogo` | baixo |
| 7 | **Primeira saída mansa e volta que explica** | Quem começa dura mais, e cair ensina | A4 | `motor-expedicao`, `calibragem-robo`, `interface-jogo` | médio |
| 8 | **Guia na clareira e na mata** | O jogo ensina fazendo | 3, 5, 7. A3 | `interface-jogo`, `motor-expedicao` | alto |
| 9 | **Clareira com quatro portas** | Some o painel único | 3 e 4. **A1, muda o GDD** | `interface-jogo`, `diretor-arte` | alto |
| 10 | Trocar teclas de ação e movimento no mapa | Configurações completas | 4. A8 | `interface-jogo` | baixo |
| 11 | Visagens novas com talho, depois encantados, cartas e volta | A assinatura inteira | rostos aprovados | `diretor-arte`, `interface-jogo` | médio |

- **Esta ordem troca a seção 7 de `custo-propostas.md`.** A Fusão saiu do plano. A folha de ida e volta entra com a 5.
- **1 e 3 podem andar juntas:** uma mexe no mapa, e a outra, na clareira.
- **Porta antes de lugar.** A 3 testa a ideia que mais importa, a ordem, sem esperar o desenho. Se ela já resolver a
  queixa do CEO, a 9 fica menos urgente.
- **Sem barra e sem talho na 1:** ninguém saberia quem está quase caindo. Pinto cinco talhos por cima das três figuras
  de hoje, num carimbo a mais. É provisório, e a 11 joga fora.

### A primeira versão que ele pode jogar

**É a 2, com a 1 dentro.** Nela o bando abre, a investida é risco no chão e o Corpo-Seco vem para o duelo. As figuras,
a clareira e o começo do jogo continuam os de hoje. **O que ele tem de saber antes:** o chefe ainda é a figura antiga,
não há folha de sombra nem varal, e a abertura segue cheia de texto.

- **Dá para jogar antes de publicar.** `npm run preview` numa cópia basta para a partida que a D7 pede. Só vai para o
  `main` com o sim dele.
- **Contador de golpes que acertam:** `scene.duel.blows` já conta. Mostro no `?ajustes`, como o `designer-jogo` pediu.

## 5. O que contestei

| Ponto | Onde | Situação às 23:49 |
|---|---|---|
| Jogo antigo com menos de 30 minutos perde portas | 05-09 | aceito (06-21). O `01c` mudou |
| Lição 9 com o relógio parado | 05-09 | aceito (06-21) |
| "+38 Patacas", e `Esc` em tela cheia | 05-09 | aceito pelo `designer-jogo` (06-21). Falta trocar em `abertura.html` |
| Risco leve sem o chão de papel | 06-20 | espera o `diretor-arte` |
| Cabeça do chefe refeita a cada quadro, e a amostra com corrida de 8 | 06-20 | espera o `diretor-arte`. `duelo.html` das 23:33 ainda corre 8 |

## 6. Limites

- As páginas são desenho que clica. Não montei nenhuma tela nova no jogo. Só o defeito do painel foi visto no código
  de verdade.
- Os 25 avisos abertos foram colocados à mão. O tamanho das entregas é conta minha.
- `Esc` em tela cheia: é o que sei dos navegadores, e não testei aqui.
