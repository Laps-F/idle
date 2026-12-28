# Manter, ajustar e refazer

Parte da Etapa 2, escrita pelo `diretor-arte` em 26/12/2026, sobre o commit `0893e3f`. Nada do jogo mudou. O Duelo
com o Corpo-Seco ficou fora.

**Como ler.** O número entre parênteses é a captura em `docs/direcao-arte/capturas/`. Arquivo sem pasta fica em
`src/components/expedition/`. `C/` é `src/components/`. "Conta" é contraste pela fórmula da WCAG, só com as duas cores,
sem ver na tela. Referência: 4,5 para texto e 3 para figura. O veredito é **opinião** minha. O motivo é fato, com
captura, linha ou medida.

| Veredito | Quer dizer |
|---|---|
| Manter | Fica como está. A arte nova não pode piorar |
| Ajustar | A ideia fica. Muda cor, tamanho, forma ou lugar |
| Refazer | O desenho novo entra no lugar do atual |
| Criar | Não existe hoje e faz falta |

| Prioridade | Quer dizer |
|---|---|
| 1 | A pessoa pode errar ou perder vida por não ver |
| 2 | É o que faz as duas telas parecerem do mesmo jogo |
| 3 | Acabamento |

**Revisto na Etapa 3:** os rostos da clareira passam de manter para ajustar, com prioridade 1, e o gorro do Saci vai
para carmim. Vale o que está em `01-diagnostico.md` e em `partes/recomendacao.md`.

## 1. O GDD, regra por regra

| Regra do GDD | Clareira | Mapa | Veredito |
|---|---|---|---|
| Página parda, painel jornal, arena de capa | Segue (03, 07) | Só a moldura segue (45) | Refazer o chão |
| Uma cor de papel por bioma | Segue. Só o verde está em uso | Não segue: grama | Ajustar |
| Papel escurece à noite, para o anil | Segue (07) | Não segue. 70 a 84 são de noite e parecem dia | Decisão do CEO |
| Urucum só para vida, perigo e crítico | 4 usos fora (14, 90, 03, 24b) | Crítico em ouro e 4 vermelhos | Ajustar |
| Ouro só para lendário | Segue (14) | Aro no pé, ataque, troca e crítico | Refazer no mapa |
| Bowlby One e Bitter | Segue, menos 2 frases e o itálico | Só o nome da virada segue | Ajustar |
| Figura SVG com borda entalhada | Segue (05, 07) | Contorno liso, volume e brilho (89) | Refazer o tratamento |
| Xilogravura em tinta preta | Segue | Não segue | Não levar ao pé da letra |
| Acolhedor, bem-humorado, assombração leve | Segue (05, 03) | Segue: olhos do Assombro (83b) | Manter |
| Quadra de cordel por encantado | Segue (01, 11) | Não se aplica | Manter |
| Nomes próprios (Patacas, Rastros, Cavacos) | Segue | Segue | Manter |

Os 4 usos de urucum fora da regra: `C/theme.ts:87`, `src/index.css:67`, `C/ui/Tabs.tsx:96` e
`C/rebrota/RebrotaCeremony.tsx:24`. O ouro no mapa: `mapRenderer.ts:148` e `mapEffects.ts:66`.

## 2. Clareira, abas e janelas

A clareira é a referência do estilo. Quase nada precisa ser refeito.

| Tela | Veredito | O que e por quê | Captura | P |
|---|---|---|---|---|
| Capa com o inimigo | Manter | Silhueta grande, papel chapado, borda gasta: é o cordel do GDD | 03, 05, 07 | |
| Número de dano na capa | Ajustar | Tinta sobre figura de tinta. Só a beira de papel segura | 05, 07 | 2 |
| Capa do chefe | Ajustar | O tempo tem barra fina e preta, abaixo da vida. É o que decide a luta | 05 | 2 |
| Cabeçalho | Ajustar | Salvar e apagar pesam mais que as Oferendas, que não têm ícone | 03 | 2 |
| Barras de ataque | Manter | Silhueta e barra se leem a 40 px | 03 | |
| O que aconteceu | Ajustar | Cabem 2 linhas e meia. Subir de nível e estágio têm o mesmo ícone | 03, 11 | 3 |
| Aba Expedições | Refazer a ordem | Três parágrafos antes do primeiro botão. 3.265 px de altura | 03, 16 | 2 |
| Diário | Ajustar | Só texto. O desfecho não tem carimbo | 16 | 3 |
| Aba Comitiva | Ajustar | Figura a 56 px, ao lado de sete linhas de 12 px | 10 | 3 |
| Aba Almanaque | Ajustar | A quadra é o melhor texto, e a figura tem só 56 px | 11 | 2 |
| Laços | Ajustar | Só texto e barra. Falta um sinal desenhado por marco | 11 | 3 |
| Aba Juazeiro | Manter | A árvore que escurece mostra o progresso sem ler | 12 | |
| Galhos do Juazeiro | Ajustar | Só texto. "Fincar" sem Raiz fica com contraste 2,5 | 12 | 3 |
| Aba Melhorias | Ajustar | Clara. Falta um ícone por melhoria | 03 | 3 |
| Aba Estágios | Ajustar | Caixa de marcar do navegador, fora do tema | 13 | 3 |
| Aba Amuletos | Manter | Silhueta, carimbo e bônus em ordem | 14 | |
| Lista "Desmanchar sozinho" | Refazer | Fundo branco puro, do navegador | 14 | 3 |
| Carimbo de raridade | Ajustar | Épico em urucum. A forma é igual nas quatro | 14 | 2 |
| Quem começa com você? | Manter | A melhor tela: figura, nome, quadra e botão | 01 | |
| Volta da expedição | Refazer a ordem | Patacas vêm depois de Bênçãos, Visagens e Promessa. Sem figura | 20 | 2 |
| Que bom que você voltou | Ajustar | Tabela sem desenho | 21 | 3 |
| Confirmar Rebrota | Manter | É para ler tudo | 23 | |
| Cerimônia da Rebrota | Manter | Página que vira e carimbo: o melhor momento do cordel | 24b | |
| Cor do carimbo da edição | Ajustar | Urucum num momento bom | 24b | 3 |
| Exportar, importar, apagar | Ajustar | Caixa de texto branca, fora do tema. O resto está claro | 25 a 27 | 3 |
| Jogo em outra aba | Manter | Aviso curto e claro | 28 | |
| Clareira em 1024 px | Ajustar | "Caipo..." e "Boita..." cortados | 91a | 3 |

**Fato que vale para o mapa:** a figura da clareira a 40 px se lê pela silhueta. Os cortes de 2,6 unidades viram 0,9 px
e quase somem (03). Olhei o recorte ampliado: a coroa de folhas da Caipora parece coroa de rainha.

## 3. Mapa

### Lugar

| Parte | Veredito | O que e por quê | Captura | P |
|---|---|---|---|---|
| Chão | Refazer | Grama em xadrez de dois verdes. É a maior diferença entre as telas | 45, 59b | 2 |
| Trilha | Ajustar | Não muda a regra: é enfeite. Pode ser só papel mais claro | 45 | 2 |
| Árvore | Refazer | Copa com brilho. Tem de continuar enchendo o quadrado que barra | 45 | 2 |
| Água | Refazer | Azul de brinquedo. Manter a beira clara, que mostra onde ela barra | 45, 83b | 2 |
| Passagem de volta | Refazer | Quadrado roxo liso, da família de cor do Vulto | 98, 64 | 2 |
| Os dois mapas | Ajustar | Beira e Brejo têm o mesmo chão. Só a água e a lama mudam | 45, 83b | 3 |

### Figuras

| Parte | Veredito | O que e por quê | Captura | P |
|---|---|---|---|---|
| Pose e silhueta dos cinco encantados | Manter | São as mesmas ideias da clareira, e se separam entre si | 89 | |
| Tratamento dos encantados | Refazer | Volume, brilho e muitas cores. Clareira é tinta e corte | 89 | 2 |
| Neblina, Vulto e Assombro | Refazer o tratamento | Manter a forma: lençol, corcunda e monte | 45, 83b | 2 |
| Bando junto | Ajustar | Vira um bloco. Falta beira clara e ordem de altura | 45, 59b, 83b | 1 |
| Corpo-Seco | Ajustar | Fica por baixo das visagens comuns | 83b, 64 | 1 |
| Mula | Ajustar | Forma e tamanho ótimos. Trocar só o tratamento | 59b | 2 |
| Aro no pé | Ajustar | É de ouro. O "este sou eu" precisa ser igual e só dele | 89 | 2 |
| Nome embaixo da figura | Ajustar | Letra do sistema, 11 px | 45 | 2 |

### Perigo e prêmio

| Parte | Veredito | O que e por quê | Captura | P |
|---|---|---|---|---|
| Linha de investida | Refazer | Contraste 1,1 a 1,2 com a grama. É a única sem contorno | 45, 64 | 1 |
| "!" | Ajustar | 2,9 na grama e 2,0 na água. No bando, vira um feixe de riscos | 59b | 1 |
| Aro vermelho onde a Neblina sumiu | Refazer | Vermelho num lugar que já é seguro | 89 | 1 |
| Marca da Neblina | Manter | Alvo, aro que fecha e linha: a melhor forma do mapa | 52 | |
| Faixas do Estouro e da Mula | Ajustar | Forma e setas ótimas. Falta trama, para valer sem cor | 41, 59b | 1 |
| Lama | Ajustar | O Assombro some nela: 1,1 entre as duas cores | 83b | 2 |
| Roda do toco | Refazer | 22 vezes a área da marca da Neblina. São duas | 41, 59b | 2 |
| Coração, estrela e toco | Manter | Beira clara de figurinha: prêmio se conhece pela forma | 41 | |
| Botija | Ajustar | A luz tem o mesmo amarelo da beira do perigo | 56 | 2 |
| Pegadas | Ajustar | Pacto e laço têm o mesmo pé. Só a cor muda | 41, 99 | 2 |
| Seta do Corpo-Seco | Ajustar | Pequena para o perigo que anuncia | 65 | 2 |
| Medalha da borda | Manter | Redonda, com símbolo: não se confunde com a seta | 52 | |

### Golpes e estados

| Parte | Veredito | O que e por quê | Captura | P |
|---|---|---|---|---|
| Um golpe por encantado | Manter | Cinco formas diferentes, com sentido | 89 | |
| Cor do golpe do Curupira e do Boitatá | Ajustar | Diferença de 8 e 9 para a faixa de perigo cheia | 89 | 1 |
| Especial do Boitatá | Refazer | O texto diz labareda, e a tela mostra bola azul | 89, 89b | 2 |
| Aro dos especiais | Refazer | Igual nos cinco e na troca | 89 | 2 |
| Cura da Iara | Ajustar | Número verde nasce em cima do dano vermelho | 89b | 2 |
| Saci invisível | Ajustar | A 40% parece fraco, e não protegido | 89 | 2 |
| Visagem lenta | Refazer | O azul apaga o contorno: de 6 para 1,6 | 89 | 1 |
| Golpe levado, sumindo, queimando | Manter | Rápidos e com forma própria | 89 | |
| Preso na lama | Criar | Nada na figura mostra | 83b | 2 |

### Textos, barras e faixas

| Parte | Veredito | O que e por quê | Captura | P |
|---|---|---|---|---|
| Vida perto da figura e vida baixa | Criar | Só muda a barra de 8 px no canto | 45 | 1 |
| Barra de vida de cada visagem | Refazer | 30 riscos na cor do perigo, até com vida cheia | 59b | 1 |
| Números de dano | Ajustar | Somem no bando e passam por cima do perigo | 45, 59b | 2 |
| Faixa de cima | Refazer o tratamento | Letra do sistema, véu escuro, barra sem borda | 45 | 2 |
| Faixa da comitiva | Refazer o tratamento | Sem figura: "2 Caipora" é só texto | 45 | 2 |
| Fundo escuro das faixas | Manter a ideia | Separa o texto do mapa. Pode virar tinta cheia | 45 | |
| Nome da virada | Manter | Única letra do jogo no mapa, e funciona | 40 | |
| Escolha de bênção | Ajustar | Cartão certo, sem desenho. Não cabe em 390 px | 34, 93d | 2 |
| Pausa | Ajustar | O botão foi feito à parte | 32 | 3 |
| Painel ao lado | Ajustar | "Vermelho no chão", "bloco roxo": ensina pela cor | 45, 32 | 2 |

## 4. Botões, painéis, barras e ícones

| Parte | Veredito | O que e por quê | Captura | P |
|---|---|---|---|---|
| Botão cheio e de contorno | Manter | Tinta e papel, contraste 15. Já é tipografia de folheto | 90 | |
| Foco do teclado | Ajustar | Forma ótima, 3 px. A cor é a do perigo | 90 | 2 |
| Mouse em cima e pressionado | Ajustar | Quase iguais entre si | 90 | 3 |
| Desativado | Ajustar | Contraste 2,5, e é ali que está o preço | 90 | 2 |
| Escolhido | Criar | Hoje usa o botão cheio, igual ao de agir | 16 | 2 |
| Abas | Manter | A aberta se junta ao painel | 03 | |
| Aviso com número nas abas | Ajustar | Coisa boa em cor de perigo | 03 | 2 |
| Barra de volume, caixa e lista | Refazer | Peças do navegador | 13, 14, 90 | 3 |
| Painéis e cartões | Manter | Borda de tinta de 2 px. Falta só um cartão comum no código | 03 | |
| Barras de vida e de ataque da clareira | Manter | Têm borda de tinta. O mapa deve copiar | 03 | |
| 25 ícones de biblioteca | Refazer | Traço fino de ponta redonda, ao lado de madeira entalhada | 03 | 2 |
| Bênção, preparo, Oferenda, Promessa | Criar | Não têm ícone nenhum | 34, 16 | 2 |
| Ícone da página | Refazer | Raio roxo, sem relação com o jogo | (arquivo) | 3 |

## 5. Efeitos e animações

| Movimento | Veredito | Por quê | P |
|---|---|---|---|
| Carimbo que bate (inimigo novo, edição) | Manter | É o gesto do cordel. Serve para prêmio e fim de partida | |
| Página que vira (Rebrota) | Manter | Só ali. Se repetir, perde a força | |
| Balanço ao andar, inclinar ao investir | Manter | Mostra quem anda e para onde. Mudar só o ritmo, se preciso | |
| Tremor de quem avisa | Manter com par | Com movimento reduzido, pose e "!" precisam bastar | 1 |
| Faixa que enche, marca que fecha | Manter | O movimento é o relógio do perigo | |
| Luz e brilho em degradê (toco, Botija) | Refazer | Degradê não existe em impressão. Raios de tinta fazem o papel | 2 |
| Névoa | Ajustar | Hoje é fumaça lisa. Nunca pode cobrir perigo | 2 |
| Redemoinho a 900 graus por segundo | Ajustar | Rápido demais para ver a forma | 3 |
| Visagem derrotada | Criar | Some de uma vez. Um rasgo curto bastaria | 3 |
| Encantado que cai | Criar | Só o texto "Caiu!" | 2 |
| Troca de tela | Criar | Corte seco entre clareira e mapa. Página virando ajuda a unir | 3 |
| Movimento reduzido no mapa | Criar | Não existe. A clareira já obedece (94a) | 1 |

## 6. O que faz as duas telas parecerem de jogos diferentes

Em ordem de peso. A ordem é **opinião**. As medidas são minhas, feitas nas capturas 03, 59b, 83b e 41b.

| Nº | Diferença | Clareira | Mapa |
|---|---|---|---|
| 1 | Cor | 3 famílias de cor, saturação média 0,21 | 6 a 7 famílias, 0,47 a 0,51 |
| 2 | Tratamento da figura | Uma tinta, com cortes | Várias cores, sombra, brilho, contorno liso |
| 3 | Sinais | Tinta chapada e carimbo | Verde, vermelho e azul acesos, com transparência |
| 4 | Cenário | Papel, sem objeto | Copa brilhante, água de quadradinhos, xadrez |
| 5 | Letras e barras | Bowlby One, Bitter, barra com borda | Letra do sistema, barra sem borda |
| 6 | Hora | O papel escurece | Sempre dia |

"Família de cor" é uma de 12 fatias do círculo de cores, com pelo menos 0,5% da imagem.

**O que já une:** moldura, painéis, botões, cartões de bênção e a pose das figuras. Por isso o item 1 rende tanto:
trocar o chão muda a maior área da tela sem tocar em figura nenhuma.

## 7. O que o mapa de hoje faz melhor que o cordel faria

É a lista do que **não se pode perder**.

1. **O tom do meio serve a claro e a escuro.** Sobre a grama, a Neblina clara dá 2,5 e o Vulto escuro dá 3,8. Sobre o
   papel verde de dia, a Neblina cai para 1,4 e o osso do Corpo-Seco para 1,05. Só o contorno os salva (conta).
2. **A cor separa as visagens de longe.** Vulto e Assombro têm diferença 34 com cor e 9 em cinza (medida do
   `testador-gameplay`). Em tinta preta pura, eles viram a mesma mancha.
3. **O contorno escuro em volta de tudo.** Sozinha na grama ou na trilha, toda figura se lê: de 5,7 a 7,8.
4. **Obstáculo se entende sem pensar.** Verde-escuro é mato, azul é água. Tudo em tinta sobre papel perde isso.
5. **O perigo grande grita.** Faixa e marca se leem até em cinza, pela forma (41, 52, 59b).
6. **Prêmio tem beira clara de figurinha, e perigo não tem** (`thingShapes.ts:57-60`).
7. **As figuras têm rosto e olham para o lado em que andam.** Um corte de 1 px perde o olho, e o humor vai junto.
8. **Cada encantado tem o seu tom de pele,** desenhado com cuidado (`creatureShapes.ts:111`, `:133`, `:158`, `:186`).
9. **Tamanho certo.** A Mula tem 130 px, o Corpo-Seco 86 e o resto 53. O tamanho já diz quem é mais perigoso.

## 8. Regras do GDD que atrapalham, com a medida

São propostas. Quem decide é o CEO, e o GDD não foi mudado.

**1. Urucum para vida, perigo e crítico, os três.**

- Conta do urucum `#b3301a`: papel de dia, de 2,9 a 4,1. Papel de noite, de 1,7 a 2,2. Grama, 2,1. Papel jornal, 5,2.
- Com 30 visagens, a regra põe 30 barras da cor do perigo na tela (`mapRenderer.ts:420`).
- **Proposta:** no mapa, urucum vivo só para o perigo que acerta e para a minha vida. Sempre com beira de tinta e, à
  noite, com calço de papel jornal. A vida das visagens vira tinta e só aparece depois do primeiro golpe. O crítico se
  conhece pela forma (maior, com "!"), igual nas duas telas. Épico, foco e aviso das abas saem do urucum.

**2. Xilogravura em tinta preta por cima do papel.**

- A tinta passa em todo papel: de 8,4 a 11,8 de dia e de 4,9 a 6,3 à noite. O problema não é o contraste com o chão.
- O problema é tinta contra tinta. O Vulto dá 1,6 e a copa da árvore dá 2,2 contra o contorno (conta). Com 20 visagens
  ou mais, de 69% a 81% têm outra a menos de meio corpo (medida da `interface-jogo`).
- **Proposta:** no mapa, tinta é contorno e corte, e cada criatura tem **uma** cor chapada. Tinta cheia fica para quem
  se mexe. Árvore e água usam menos preto que as figuras.

**3. À noite, o papel escurece em direção ao anil.**

- À noite caem todos: tinta para 4,9 a 6,3, urucum para 1,7 a 2,2 e papel jornal para 2,4 a 3,1 (conta).
- O jogo já usa luz baixa e azulada como aviso, no canto do galo (`forestDrawing.ts:48-49`).
- **Proposta:** a primeira entrega do mapa é sempre de dia. A noite entra depois, se a comparação da Etapa 3 mostrar que
  ela se lê. A hora seria a da saída, sem trocar no meio da partida.

**4. Figuras em SVG com borda irregular, e o mapa com imagens.**

- A borda da clareira é um filtro. No mapa, custa 21 ms por quadro, ou some, porque anda 1 px (medida da
  `interface-jogo`). O corte de 2,6 unidades vira 1,1 px numa figura de 53 px.
- O mapa já se desenha por código. Ligar as imagens quebra 58 testes e impede a publicação (medida da `interface-jogo`).
- **Proposta:** trocar o texto para "no mapa, as figuras são desenhadas pelo jogo, com a borda quebrada no próprio
  desenho e 2 a 5 cortes de pelo menos 2 px".

**5. Uma cor de papel por bioma.**

- Na Mata Atlântica o papel é verde, e o prêmio também é: 1,4 entre os dois (conta).
- Os dois mapas são do mesmo bioma. Pela regra, Beira e Brejo teriam o mesmo papel.
- **Proposta:** a regra fica. Muda o prêmio, que passa a se conhecer pela forma. O que separa Beira e Brejo é o desenho
  do cenário, e não o papel.

**A regra do ouro não atrapalha: o mapa é que a quebra.** O ouro `#e8b93a` dá de 1,0 a 1,2 sobre os papéis de dia e 9,8
sobre tinta. No papel, o aro e as barras de hoje sumiriam. Vale tirar o ouro do mapa e manter a regra.

## 9. Fatos, opiniões e dúvidas

**Fatos novos desta parte**

- As medidas de cor da seção 6 e as contas de contraste das seções 7 e 8.
- Em 1366 x 768, sobram perto de 70 px de papel vazio embaixo do mapa, enquanto o painel ao lado passa da tela (45).
- A mensagem de erro ao importar também usa urucum (`C/modals/SaveModals.tsx:129`). Cabe na regra: é problema.

**Opiniões**

- O item que mais une as telas é o chão. O que mais ajuda a jogar é tirar a barra vermelha das visagens e dar contorno à
  linha de investida. Nenhum dos três depende de redesenhar criatura.
- A hipótese do pedido é boa, com duas correções: a cor chapada não é enfeite, é o que separa o bando. E perigo precisa
  de trama e beira, não só de vermelho.
- Árvore e água "discretas" não podem virar "difíceis de ver": são parede e abrigo.

**Dúvidas**

1. **CEO:** o gorro do Saci continua vermelho? Eu manteria, com o perigo definido pela forma no chão.
2. **CEO:** a noite entra no mapa ou ele é sempre dia?
3. **CEO:** a passagem de volta pode mudar de desenho e de nome no texto?
4. **Etapa 3:** a figura de uma cor só, a 53 px, ainda tem rosto? Se não tiver, o humor do jogo vai junto.
5. **Etapa 3:** o contorno claro separa o bando sem ficar parecido com a beira do prêmio?

**Não testei:** nenhuma proposta. Esta parte só olha capturas e código. Não abri o jogo nem mostrei nada a ninguém.
