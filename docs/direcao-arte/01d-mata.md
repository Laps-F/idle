# A mata sozinha na tela

Pedido do CEO em 28/12/2026, 16:51 (`docs/DIRECAO.md`). `designer-jogo` escreve, `diretor-arte` desenha e contesta em
`dialogo/07-mata-limpa.md`. É **proposta**, e o jogo não mudou. A dificuldade não muda: a pessoa vê o mesmo pedaço de
mata.

**Em uma frase:** na mata só fica o que serve para não cair. O resto mora numa tela, a um `P` de distância.

**O problema, medido** (versão de 28/12, 1366 x 768, primeira saída com Saci): 239 palavras na página, fora as que estão
desenhadas no mapa. O mapa ocupa 52% da tela. A referência do CEO, o jogo Portal, tem quatro linhas num canto.

## 1. Triagem: onde cada coisa vai morar

**Sempre à vista (5 coisas, zero palavra).** As três primeiras num canto só, embaixo à esquerda.

| Coisa | Como fica |
|---|---|
| Vida de quem está em campo | Retrato, coração e barra. O número só aparece com 30% ou menos |
| Golpe especial | Um sinal ao lado, que enche. Cheio e aceso é pronto |
| Quem espera a vez, com 2 ou 3 pessoas | Retrato pequeno, com a tecla e a vida. Apagado enquanto a troca recarrega |
| Tempo e chefe | Um cordel esticado no alto: o sol anda até a porteira, e a caveira está na hora do Corpo-Seco (ideia do `diretor-arte`, 07-A1) |
| Botão de pausa | Só o sinal, em cima à direita. É a saída de quem usa o mouse |

**Só quando muda.** Aparece, diz e vai embora.

| Coisa | Quando | Por quanto tempo |
|---|---|---|
| Número do tempo, embaixo do cordel | A cada minuto cheio, e nos últimos 30 s | 3 s. No fim, fica |
| Bolsa | A cada 10 visagens, e em todo Rastro, laço ou prêmio | 1,5 s |
| Corpo-Seco chegando | Faltam 10 s | Até ele chegar: a cabeça e o número |
| Vida dele e tempo do Duelo | No Duelo | O Duelo inteiro |
| Nome da virada e o que fazer | O galo canta | O respiro, como hoje |
| Quem entrou em campo (nome embaixo da figura) | Na troca | 1,5 s |
| "Clareira" em cima da porteira | No começo, e a até 4 ladrilhos dela | 5 s no começo |
| "Pegada: Caipora", "Laço" | A até 3 ladrilhos | Enquanto está perto |
| Medalha e seta da borda | Há prêmio ou Corpo-Seco fora da tela | Como hoje |
| Coração partido perto da figura | Vida em 30% ou menos | Como hoje |
| Número de dano, "+1 Rastro", "Caiu!" | Na hora | Como hoje |

**Só nos detalhes:** nome do mapa, golpe comum e especial por extenso, visagens e Rastros na bolsa, preparo, Promessa,
recorde, Raízes
guardadas, hora do Corpo-Seco, bênçãos, quanto falta para a próxima, como jogar, voltar para a clareira e o Menu.

**Sai da mata:** "Encantados", "a clareira está parada", Patacas, Raízes, Cavacos, Mel, Cipó, Brasa, a palavra "Vida",
"Mata: calma" e a
barrinha de ataque no pé da figura. O golpe comum sai sozinho: aquela barra não pede nada de ninguém.
**Fica no chão, porque não é informação:** o círculo do alcance e o aro de quem está em campo. Os riscos de perigo não
mudam em nada.

## 2. Controles na primeira vez

Uma caixinha translúcida no canto de baixo, à direita. Ação à esquerda, tecla à direita. **Cada linha some quando a
pessoa usa.** Quem
já sabe limpa a caixa em segundos, sem clicar em nada.

| Ação | Tecla | Aparece | Some | Está aprendida quando |
|---|---|---|---|---|
| Andar | Setas ou W A S D | Ao entrar na mata | Depois de andar 1,5 s, somando | Sumiu por uso em 1 partida |
| Golpe especial | Espaço | Com o especial pronto e uma visagem a até 4 ladrilhos | No golpe, ou depois de 20 s | Foi usado em 2 partidas |
| Detalhes | P | Quando a linha de andar some | Ao abrir, ou depois de 10 s | Foi aberto 1 vez, ou apareceu em 3 partidas |
| Trocar | 1 2, ou 1 2 3 | Só com 2 ou 3 pessoas. A 1ª vez, ao entrar. Depois, com a vida em 30% ou menos e a troca pronta | Na troca, ou depois de 15 s | Foi usada em 2 partidas |

- **Teto:** nada disso aparece depois de 5 partidas na mata, aprendido ou não. A caixa nunca tem mais de 3 linhas.
- **Escolher bênção** não entra: a tecla já está na carta.
- **Vale para todo mundo na primeira vez,** também para quem tem jogo antigo. O `P` mudou de função para eles.
- **A caixa não pausa, não pede clique e não tapa aviso.** Com o Duelo ou uma bênção na tela, ela some.
- **Rever:** Configurações, "Teclas na mata": **Só no começo** (padrão), Sempre ou Nunca. E sempre no pé dos detalhes.
- **Onde fica guardado:** no navegador, junto das preferências (`src/components/settings/preferences.ts`). Nenhum
  campo no salvamento.

## 3. Detalhes: uma tela só

**Pausa, detalhes e o Menu da mata viram a mesma tela.** Hoje são três caminhos: o `P` mostra "Pausado" e uma frase, o
`Esc` abre o Menu, e o
painel ao lado conta o resto. Quem para quer uma destas coisas: respirar, conferir ou sair. Cabem juntas, e a pessoa
decora uma tecla.

| Tecla | O que faz | Por quê |
|---|---|---|
| **P** | Abre e fecha | Já é a da pausa. Fica |
| **Esc** | Abre e fecha a mesma tela | É a que todo mundo tenta primeiro. Em tela cheia o navegador fica com ela, então nada depende só dela |
| **Enter** | "Continuar", que já nasce com o foco | |
| **Tab** | Só anda entre os botões | É de quem não usa mouse. Não serve de atalho |
| Espaço | Aciona o botão em foco só depois de solto e passados 0,6 s | Quem vinha batendo com ele fechava a tela, ou escolhia a primeira carta sem ler (07-A2) |
| Setas, 1, 2, 3 e o resto | **Não fecham** | Agora há o que ler. Quem esbarrava voltava para o meio do bando |

- **Muda uma regra de tela:** "qualquer tecla continua" acaba. É a troca que eu aceito para a pessoa poder ler.
- **Trocar de aba ou de janela** abre a mesma tela. Quem volta vê onde estava. A captura do CEO mostra essa pausa (inferência: a janela perdeu o foco).
- As 1, 2 e 3 trocam **de quem** a tela fala, e não quem está em campo.

**O que ela traz, nesta ordem.** A mata fica atrás, apagada. Nenhuma frase passa de 12 palavras, e nada rola em 1366 x
768.

| Parte | O que mostra | Exemplo |
|---|---|---|
| Título | Mapa e tempo | "Beira da Mata" e "faltam 3min 12s" |
| **1. A partida agora** | Bolsa, em figuras com número | 12 visagens, 1 Rastro, 2 laços do Saci |
| | Bênçãos, em figuras com marcas. O texto só de quem está em foco | "Mão benta. O golpe comum bate 20% mais forte." |
| | A próxima bênção | "Faltam 3 visagens." |
| | Promessa e chefe, uma linha | "Promessa 2. Corpo-Seco em 1min 20s." |
| **2. Quem está em campo** | Figura grande, golpe e especial | "Pé de vento. Atravessa e acerta mais uma." "Redemoinho. Empurra quem está perto." |
| **3. Como jogar** | Só as teclas, como na caixinha, e no pé o botão "Como jogar": seis desenhos, até 5 palavras cada | |
| Botões | Continuar (cheio), Voltar com a bolsa, Configurações | |

- **Meta:** até 70 palavras, contra 239 hoje. A amostra `mata.html` tem 47 (contagem do `diretor-arte`).
- **"Preparo", recorde e Raízes guardadas** só aparecem se existirem, na linha da Promessa.
- **Não pode ser o painel de hoje por cima do mapa.** O teste: em 3 segundos, uma pessoa diz quanto juntou e que
  bênçãos tem.

## 4. O que a pessoa perde, e quem avisa na hora certa

| Deixa de ver | Quem avisa |
|---|---|
| Quanto falta para a bênção | Ninguém, de propósito. A bênção para a mata e se anuncia sozinha |
| "Mata: vem aí Estouro" | O galo, a luz baixa, o nome e a ação, como hoje. O painel só repetia |
| "Corpo-Seco chega em 3min" | A cabeça e o número nos 10 s finais, e a passagem do Duelo |
| O número da vida | A barra. Com 30% ou menos: o número, o coração perto da figura e a barra que pulsa |
| O tamanho da bolsa | A conta a cada 10 visagens, e em cada achado |
| O relógio em número | O sol no cordel, o minuto cheio e os 30 s finais |
| A bolsa volta inteira | A Porteira já diz antes de partir, e "Voltar com a bolsa" diz de novo |

**O que me preocupa:** o cordel é bonito, e alguém pode não entender que é tempo. Se na sessão o CEO abrir os detalhes
só para ver a hora,
o número fica fixo embaixo do sol.
**Não vale por cor sozinha:** vida baixa muda o número e o movimento, especial pronto muda a forma. Com movimento
reduzido, a barra não pulsa.

## 5. A clareira: porta com cara de porta

**Fato:** a porta sem novidade é desenhada em `--lugar`, um tom do papel, e a **fechada** também
(`src/components/clearing/Doors.tsx:139-141`).
Aberta e fechada têm o mesmo tratamento, e só a plaquinha separa. O CEO leu certo: verde ali é mato.

| Estado | Hoje | Proposta |
|---|---|---|
| Fechada | Tom do papel | Igual: faz parte do chão, sem placa |
| Está ali, sem pressa | Tom do papel e placa | **Recorte de papel claro com contorno de tinta.** Sai do chão, como uma peça posta em cima |
| Tem algo a fazer | Tinta cheia e carimbo | Igual: tinta cheia, carimbo e palavra |

- **A diferença continua por outro meio:** papel quer dizer "pode entrar". Tinta quer dizer "entre agora". Vale em
  cinza.
- **A placa vira botão antes do mouse:** a sombra dura de tinta, que hoje só aparece com o mouse em cima, fica sempre.
  Com o mouse, a peça inteira
  sobe. Apertada, afunda.
- **Uma só em tinta por vez.** Se três têm novidade, a mais importante fica em tinta, e as outras ficam em papel, com
  o carimbo. Ordem: Novo, Pacto,
  Vestir, Rebrotar, Fincar, Gastar.
- **Nada pisca sem parar.** A porta que chama dá dois saltos curtos quando a novidade nasce e quando a pessoa volta à
  clareira. Depois fica parada. Com movimento reduzido, nem isso.
- **O inimigo ganha de toda porta parada.** Só a que chama pode empatar com ele: de dia, 34 contra 33 em destaque
  (medida do
  `diretor-arte`). À noite uma porta parada ainda passa dele, 26,7 contra 24,7: o papel dela precisa escurecer.

## 6. Inspiração, opiniões e dúvidas

**De onde vem (do que lembro desses jogos, sem copiar):** *Portal*, a caixinha que ensina a tecla e some. *Hades*, a
tela limpa, com vida num
canto e o resto na pausa. *Vampire Survivors*, a pausa que mostra o que você já juntou. O que é nosso: folha de papel,
talho e retrato.

**Opinião:** o que mais limpa a tela não é a caixinha. É tirar o painel e deixar o mapa ocupar a janela.

**Textos curtos** das 14 bênçãos e das seis cenas de "Como jogar": `partes/textos-mata.md`. Esperam o CEO.

**Dúvidas**

1. O sol no cordel se lê como tempo? Só gente responde.
2. O CEO pode sentir falta de "qualquer tecla continua". Se sentir, as setas voltam a fechar.
3. Com letra grande e em 390 px, os detalhes vão rolar. Aceito.

**Como conferir**

- Em 1366 x 768, com uma pessoa e sem perigo: nenhuma palavra na mata depois de 30 segundos, e até 5 coisas fixas.
- Quem nunca jogou anda, usa o especial e abre os detalhes na primeira partida, sem ajuda.
- O robô dá as mesmas tabelas: nada aqui mexe na regra.

## 7. Anotado para depois

- **O tutorial precisa de polimento** (CEO, 28/12). Não mexi nas frases do guia. Quando voltar a ele: a caixinha da
  seção 2 já ensina andar,
  especial e troca, então as lições 9 e 13 de `01c-abertura.md` podem sair.
