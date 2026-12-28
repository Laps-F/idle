# Como o jogo abre

Rodada 6, 27/12/2026. `designer-jogo` escreve, `diretor-arte` desenha e contesta em `dialogo/05-abertura.md`. É
**proposta**: vale depois do sim do CEO. Nada do jogo mudou.

**Em uma frase:** o jogo abre numa capa com um botão, ensina fazendo, e a clareira vira um lugar que ganha uma porta
de cada vez.

**Como ler.** `C/` é `src/components/`, `S/` é `src/store/`, `D/` é `src/domain/`. Número entre parênteses é captura.

## 1. O problema, medido

Medi no jogo de hoje, num navegador, com 1366 x 768 e jogo novo. Só conta o que está à vista, sem rolar.

| O que está à vista | Janela da escolha (01) | Clareira, 0,3 s depois (02) | O que serve naquela hora |
|---|---|---|---|
| Palavras | 406 na tela, 125 delas na janela | **274** | Umas 10 |
| Números | 35 | **31** | 1: as Patacas |
| Botões, com o volume | 13 | **9**, sendo 4 apagados | Nenhum: a luta anda sozinha |
| Abas | 6 | **6** | Nenhuma |
| Nomes que a pessoa nunca viu | uns 20 | **uns 20** | 3: Saci, visagem, Patacas |

- **Fato:** os nomes à vista são Patacas (só no ícone), Mel silvestre, Cipó trançado, Brasa viva, Visagem da Neblina,
  Saci, Vento, Redemoinho, Expedições, Comitiva, Almanaque, Preparo, Oferendas, Melhorias, Estágios, Amuletos, Reza
  forte, Passo ligeiro, Bolsa de couro, Olho de mateiro e Rastro.
- **Fato:** o texto da aba Expedições explica bênção, passagem, garantia e nível médio **antes** de a pessoa ver um
  mapa.
- **Fato, o ritmo do começo:** joguei sete começos no navegador, três com Saci, dois com Curupira e dois com Iara. A
  primeira melhoria cabe no bolso entre 11 e 18 segundos. O primeiro chefe chega entre 27 e 38 e cai entre 43 e 55. O
  primeiro amuleto cai entre 43 e 137. O primeiro Rastro, em quatro de seis começos, entre 21 e 157. Ninguém perdeu o
  primeiro chefe.
- **Conclusão:** o jogo já solta uma novidade a cada 15 a 30 segundos. O defeito é mostrar todas no segundo zero. Não
  falta conteúdo nem texto menor: falta **ordem**.

## 2. Tela de início

É a capa do folheto. Uma figura grande, o nome do jogo e um botão cheio. O resto é menor.

| Peça | Quem nunca jogou | Quem volta |
|---|---|---|
| Nome | "Encantados" | "Encantados", com o carimbo da edição, da 2 em diante |
| Frase | "A mata está secando, e as lendas, sumindo." | "Enquanto você esteve fora: +4,35M Patacas." e "Ver tudo" |
| Botão cheio, já com o foco | **Começar** | **Continuar** |
| Botões menores | Trazer um jogo, Configurações | Como jogar, Configurações, Guardar o jogo |
| Figura | A mata seca, com o broto do juazeiro | Quem está na comitiva |

- **"Trazer um jogo", sem jogo nenhum,** abre só "Trazer uma cópia". Exportar e apagar não aparecem para quem não tem
  o que guardar (06-11 do `testador-gameplay`).
- **O teclado segue:** depois da capa, o foco vai para a primeira pessoa da escolha, e `Esc` volta.
- **`Enter` basta.** Quem volta gasta uma tecla para estar na clareira.
- **Fora por menos de 2 minutos,** a capa não fala em Patacas: mostra a comitiva e "Continuar". O jogo só conta
  ausência acima disso (`src/data/balance.ts:36`).
- **Trazer uma cópia:** o campo diz "Cole aqui a cópia que você guardou."
- **Guardar o jogo** junta "Exportar cópia", "Trazer uma cópia" e, embaixo de um filete, "Apagar tudo".
- **A clareira rende com o Menu aberto,** e isso é escrito uma vez: "A clareira segue rendendo." O laço já roda desde
  que a página abre (`src/App.tsx`, `startGameLoop`), e o jogo é de render com ele aberto ou fechado. Jogo novo não
  rende nada antes da escolha, porque não há comitiva.
- **"Que bom que você voltou" deixa de ser janela.** A capa já é a boa-volta. "Ver tudo" abre a lista de hoje
  (`C/modals/OfflineModal.tsx`). Uma janela a menos no caminho.
- **Expedição interrompida:** a tela da volta aparece depois de Continuar, porque ela é o fim de uma partida.

**O mesmo Menu abre de dentro do jogo,** por um botão "Menu", sempre à vista, também na mata, ou por `Esc`:

| De onde | O que acontece | Botões |
|---|---|---|
| Clareira ou um lugar | A luta segue atrás | Continuar, Como jogar, Configurações, Guardar o jogo, Capa |
| Mata | **A partida pausa** (`pauseExpedition`, `S/expeditionSession.ts:186`) | Continuar, Como jogar, Configurações, Voltar com a bolsa |

- `P` continua como pausa rápida. Hoje qualquer tecla tira da pausa. Com o Menu aberto, só "Continuar" ou `Esc`.
- **Em tela cheia, `Esc` é do navegador:** ele sai da tela cheia, e o jogo pode nem receber a tecla. Por isso o botão
  "Menu" fica sempre à vista, e nada depende só do `Esc`.
- Guardar e apagar não aparecem na mata, para ninguém apagar o jogo no meio da luta. O jogo grava sozinho.

## 3. Configurações

A lista é fechada. "Custo" é palpite meu, para a `interface-jogo` conferir.

| Configuração | Para que serve | Padrão | Existe? | Custo |
|---|---|---|---|---|
| Som | Ligar e desligar | Ligado | Sim, `C/audio/soundEngine.ts:35-38` | Só mudar de lugar |
| Volume | De 0 a 100 | 50 | Sim, no mesmo lugar | Só mudar de lugar |
| Movimento | Igual ao computador, reduzido ou normal | Igual ao computador | Na clareira, `src/index.css:205`. No mapa, não | Médio |
| Tamanho do texto | Normal ou grande | Normal | Não. Falta o texto do mapa, que é desenhado | Médio |
| Avisos fortes | Marca do chão mais escura e som do aviso mais alto | Desligado | Não | Médio, e pede medida |
| Tela cheia | Tirar o navegador da frente | Desligada | Não | Baixo |
| Dicas do guia | Ligar, desligar ou começar de novo | Ligadas | Não | Baixo |
| Abrir todos os lugares | Para quem já conhece | Desligado | Não | Baixo |

**Avisos fortes** existe por causa da linha de investida. O CEO pediu a linha mais leve. Quem enxerga pouco precisa
dela forte. As duas coisas cabem, desde que o padrão leve passe na medida do `testador-gameplay`.

**O que cortei, e por quê**

- **Setas ou WASD:** os dois já funcionam juntos (`C/hooks/useExpeditionKeyboard.ts:64-73`). Escolher só criaria erro.
- **Trocar tecla não entrou na lista, mas é escolha do CEO (A8).** Ele pediu "configurações personalizáveis", então
  vai o custo sem enfeite logo abaixo.
- **Tremor da tela:** a tela não treme. O que treme é a visagem que avisa, 1,5 px (`C/expedition/mapRenderer.ts:135`).
  Entra em "Movimento".
- **Volume separado de golpe, aviso e música:** não há música. Um volume basta por enquanto.
- **Pausar ao trocar de janela:** é sempre. Desligar só faria alguém cair sem estar olhando.
- **Língua e qualidade do desenho:** não há segunda língua, e ninguém mediu lentidão que peça isso.

**Trocar teclas: o que custa de verdade**

- **O que é fácil:** as teclas já moram num arquivo só, em três tabelas (`C/hooks/useExpeditionKeyboard.ts`). Trocar o
  valor delas não mexe na regra do jogo, no salvamento nem no robô.
- **O que dá trabalho:** a tela que escuta a tecla nova; o aviso de tecla repetida; as proibidas (`Esc`, `Tab`, `F5`);
  o botão de voltar ao padrão; e trocar o nome da tecla em todo texto que a cita. Hoje são cinco arquivos de tela,
  mais as frases do guia e o "Como jogar".
- **Três tamanhos:** nada, custo zero. **Só as de ação** (especial, trocas e pausa), custo médio. Todas, com andar,
  custo médio para alto: setas e WASD viram um caso especial, e a lição "Ande com as setas" precisa ler a escolha.
- **Quem ganha:** quem tem teclado compacto, joga com uma mão ou não alcança o espaço. São poucas pessoas, e para elas
  decide se dá para jogar.

**Onde fica guardado:** no navegador, fora do salvamento, como o som já faz. Assim o jogo copiado para outro
computador não leva o volume de um para o outro.

## 4. O tutorial, fazendo

### Treino separado ou a primeira de verdade?

| | Expedição de treino | A primeira de verdade, com guia |
|---|---|---|
| Ganho | Controle total. Ninguém cai | Vale desde o primeiro passo: a bolsa é real |
| Perda | Uma partida que não conta, antes da que conta | A primeira partida fica mais mansa que as outras |
| Regra | Pede exceção à regra 1 ou 2: bolsa sem valor | Todas as 12 ficam de pé |
| Trabalho | Mapa, fim e bolsa próprios | Ordem de entrada diferente, só na primeira |

**Recomendo a primeira de verdade, na Beira da Mata, com Promessa 0.** Quem chega quer jogar, e não provar que sabe.

**A primeira saída é mansa (regra nova, medida, espera o CEO).**

**A regra, em uma frase: até os 2 minutos, no máximo 4 visagens e encostada pela metade. Depois, no máximo 8 e a
encostada de sempre.**

| Jogadores sem jeito nenhum | Caem antes de 60 s | Passam de 2 min | Metade dura |
|---|---|---|---|
| Hoje | 79% | 1% | 48 s |
| Teto de 4 | 33% | 15% | 64 s |
| Teto de 3 | 14% | 26% | 78 s |
| **Teto de 4 e encostada pela metade** | **3%** | **41%** | **103 s** |

- **Fonte:** `partes/primeira-saida.md`, 180 partidas por linha. São três robôs sem jeito, e não gente.
- **Mudei de ideia sobre o dano.** Eu tinha escrito que ele não mudava, para o que se aprende valer depois. A medida
  mostra o preço: com o teto de 3, cai cedo quatro vezes mais gente, e a tela fica mais vazia. Prefiro ensinar com a
  tela viva e avisar quando a regra muda. É a lição 17.
- **A meta de metade passar dos 2 minutos não foi alcançada.** Falta o guia, que o robô não simula.
- **Quem joga bem não ganha a mais:** a bolsa fica igual ou um pouco menor que hoje.
- A Botija primeiro e o começo vazio foram medidos antes e não seguravam ninguém (`partes/duelo-medidas.md`, seção 7).
- **Vale até a pessoa passar de 2 minutos numa saída, e no máximo nas três primeiras.** O Diário já guarda quanto durou.
- **As viradas:** a Botija vem primeiro, pela lição, e não pela proteção. O Estouro e a Mula, que põem fila e fogo,
  esperam os 2 minutos.
- **Vida, avisos, golpes avisados e nível não mudam.** Só a encostada, e só até os 2 minutos.
- **As 12 regras ficam de pé:** com menos visagens a bolsa rende menos, e a garantia da regra 2 completa. O nível
  segue a regra 5. O bônus de quem chega ao fim vale. A linha do Diário leva a marca de guiada e fica fora da
  comparação, como na regra 12.
- **Falta:** a segunda e a terceira saída, o guia e gente.

**E se cair logo na primeira? A volta precisa contar uma história boa.** A pessoa lê, nesta ordem:

| Lugar | Texto |
|---|---|
| Título | "Saci caiu, e voltou com a bolsa." |
| Frase | "Cair faz parte. Aqui ninguém perde o que juntou." |
| Ganho | "+19 Patacas" e "+34 XP", grandes, com o que a clareira daria |
| O que aprender | "Visagem encostada tira vida. Ande sem parar." |
| O que fazer | "Gaste na Venda e saia de novo." |

- "A comitiva te trouxe de volta" só faz sentido com duas pessoas ou mais. Sozinha, vale o título acima, com o nome de
  quem saiu.
- A lição é a do guia que faltou. Quem já passou por todas lê só "Cair faz parte".
- Depois da queda, a Venda chama. A pessoa volta à mata mais forte, e sabe por quê. É a primeira vez que a clareira
  faz sentido.

### Passo a passo

A frase aparece num papel pequeno, no pé da tela, sempre no mesmo lugar. "Pular guia" fica ao lado, do começo ao fim.

| Nº | A tela mostra | A frase | A pessoa faz | Libera o próximo | Se não fizer |
|---|---|---|---|---|---|
| 1 | Capa de início | "A mata está secando, e as lendas, sumindo." | Começar | O botão | Espera |
| 2 | Três figuras | "Quem começa com você?" | Escolhe | A escolha | Espera |
| 3 | Só a luta e as Patacas | "Saci já está lutando. Visagem que cai deixa Patacas." | Olha | 10 Patacas, uns 15 s | Anda sozinho |
| 4 | A Venda nasce | "Já dá para comprar. Abra a Venda." | Abre | A porta aberta | A luta segue, a porta chama de novo aos 20 s |
| 5 | Venda com um item só | "Reza forte: Saci bate mais." | Compra | A compra | Pode voltar. Nada trava: a Porteira abre pelo chefe, e não pela compra |
| 5b | Venda, depois da compra | "Boa! Volte e veja a luta." | Volta | A volta | Espera |
| 6 | Clareira, chefe em campo | "É o Corpo-Seco. Vença antes que ele escape." | Torce | Vencer ou perder | Anda sozinho. Dentro da Venda, a frase espera a volta |
| 7 | A Porteira nasce | "A porteira abriu. A mata espera por você." | Abre | A porta aberta | A clareira rende, e o convite fica |
| 8 | Um mapa e Partir | "Leve a bolsa. Ela sempre volta inteira." | Parte | O botão | Pode voltar |
| 9 | Mata vazia | "Ande com as setas ou W, A, S, D." | Anda 3 ladrilhos | O passo | O relógio corre, e nenhuma visagem vem até ela andar |
| 10 | Uma Neblina | "Chegue perto. O golpe sai sozinho." | Derrota | A queda | Ela vem até a pessoa |
| 11 | Três visagens | "Encostou, tira vida. Não pare de andar." | Desvia | Duas quedas | Segue a partida |
| 12 | Três cartas | "Escolha uma bênção. Ela vale até você voltar." | Escolhe | A escolha | A partida já fica parada, como hoje |
| 13 | Especial pronto, visagem perto | "Aperte espaço: Redemoinho." | Aperta | O golpe | Some em 10 s, volta na próxima vez |
| 14 | Primeira marca da Neblina, **mundo parado** | "Ela volta em cima da marca. Saia daí." | Anda | O passo | Espera |
| 15 | Primeiro Vulto que mira, **mundo parado** | "Risco no chão: ele vem por ali. Ande de lado sem parar." | Anda | O passo | Espera |
| 16 | O galo, e a Botija | "O galo avisa que vem coisa. Corra atrás da luz." | Corre | Pega ou some | Segue a partida |
| 17 | A mata aos 2 min | "A mata acordou. Agora encostar dói mais." | Segue | 10 s | Segue a partida |
| 17b | Seta da porteira | "Volte quando quiser, ou aguente até o fim." | Decide | Sair, cair ou acabar | Segue a partida |
| 18 | Tela da volta | "Gaste na Venda e saia de novo." | Volta e compra | Fim do guia. Só então entra a frase do amuleto | Espera |

- **O mundo para** só nas lições 14 e 15. Nas duas de perigo, a pessoa vê a ameaça, lê oito palavras e responde
  andando. É a pausa que a bênção já usa. O tempo parado não conta nos 5 minutos nem na comparação com a clareira.
- **Se cair antes do fim:** a tela da volta é a de sempre, com a bolsa inteira. As lições que faltaram aparecem na
  próxima saída.
- **Lições que ficam para depois,** cada uma na primeira vez em que a coisa acontece: toco ("Fique na roda até
  encher."), lama ("A lama prende. Dê a volta."), faixa ("Risco no chão machuca. Saia da faixa."), troca, com duas
  pessoas ("Aperte 2 e troque de lugar."), pegada ("Siga a pegada. Alguém passou por aqui."). O Duelo tem as lições
  dele, em `partes/duelo.md`, seção 8.
- **Pular guia** pergunta uma vez: "Já sabe jogar?" Com "Sim", somem as lições, e a primeira saída é a de sempre, com
  visagens desde o começo. As portas continuam a abrir uma a uma. Quem quer tudo usa "Abrir todos os lugares".
- **Rever depois:** Menu, "Como jogar". Uma página por lição, com figura e a mesma frase. No pé: "Repetir o guia na
  próxima saída".

## 5. A nova divisão das telas

**Mudança do GDD a aprovar.** O projeto pede "Single-Screen": painel único, com esquerda, centro e direita ao mesmo
tempo. O jogo segue isso em `C/GameScreen.tsx:78-85`. As duas propostas abaixo saem dessa regra.

### Estrutura A: a clareira é um lugar, com portas

A clareira ocupa a tela toda. A luta fica no centro. Em volta, no próprio desenho, ficam quatro lugares. Cada um é uma
tela inteira, com "Voltar" no mesmo canto.

```
+----------------------------------------------------------+
| 48,2K Patacas                              Noite   Menu  |
|                                                          |
|   [Fogueira]          VISAGEM DA NEBLINA     [Juazeiro]  |
|    quem anda             (figura)             a árvore   |
|    com você            vida  =======          que fica   |
|                        o o o o . . . . . .               |
|   [Venda]                                    [Porteira]  |
|    gastar             Saci  Caipora  Boitatá  sair para  |
|                        ===    ==      ====    a mata     |
|                                                          |
|  Amuleto raro: Figa de guiné                             |
+----------------------------------------------------------+
```

Dentro de um lugar, a luta não some. Ela vira uma faixa fina no pé, que continua batendo:

```
+----------------------------------------------------------+
| < Voltar      A VENDA                    48,2K Patacas   |
|                                                          |
|   Reza forte        Passo ligeiro      Bolsa de couro    |
|   +10% de dano      +2% de velocidade  +10% de Patacas   |
|   [ 18 Patacas ]    [ 150 Patacas ]    [ 210 Patacas ]   |
|                                                          |
|                                                          |
|                                                          |
| Saci == Caipora = Boitatá ===  contra  Neblina  =====    |
+----------------------------------------------------------+
```

### Estrutura B: a luta no centro e uma gaveta por vez

A luta nunca sai do lugar. Embaixo há uma fileira de até cinco puxadores. Um puxador abre **uma** gaveta, por cima do
lado direito. Abrir outra fecha a primeira. Fechada, a tela só tem a luta.

```
+----------------------------------------------------------+
| 48,2K Patacas                              Noite   Menu  |
|                                  +-----------------------+
|        VISAGEM DA NEBLINA        | VENDA             [x] |
|            (figura)              | Reza forte   nível 4  |
|         vida  =======            | +10% de dano          |
|         o o o o . . . . .        | [ 18 Patacas ]        |
|                                  | Passo ligeiro         |
|     Saci  Caipora  Boitatá       | ...                   |
|                                  +-----------------------+
| [Partir]  [Venda]  [Gente]  [Amuletos]  [Juazeiro]       |
+----------------------------------------------------------+
```

### O que cada uma ganha e perde

| | A, lugares | B, gavetas |
|---|---|---|
| Quem abre a primeira vez | Vê um lugar com uma porta. Cada porta nova é um acontecimento | Vê uma luta e um botão |
| Espaço por assunto | Tela inteira: figura grande, quadra, comparação | Uns 420 px: volta a apertar com o tempo |
| Quem compra rápido | Um clique a mais para ir e um para voltar | **Melhor:** compra olhando a luta |
| Sentido de lugar | **Melhor:** a clareira que o Estio seca passa a existir | Continua parecendo programa |
| Risco | Passeio: andar por telas para achar uma coisa | O mesmo de hoje, só que dobrado |
| Trabalho | Maior: desenho da clareira e quatro telas | Menor: os painéis de hoje entram quase inteiros |
| Tela estreita | Lugares viram lista com figura | A gaveta cobre a luta |

**Recomendo a A,** com três travas contra o passeio:

1. **No máximo um clique** da clareira a qualquer lugar, e um para voltar (ou `Esc`). Lugar dentro de lugar não existe.
2. **A faixa da luta acompanha** a Venda, a Fogueira e o Juazeiro. Comprar Reza forte precisa ser sentido na hora.
3. **A porta só chama quando há algo a fazer lá.** Um carimbo, e não um número que vive aceso.

**O que me faria trocar para a B:** alguém passar mais tempo indo e voltando do que na clareira ou na mata. Dá para
contar os cliques numa sessão.

### Onde cada informação de hoje passa a morar

**Feito em 28/12/2026** (entrega 9, capturas 40 a 71 em `capturas/jogo/`). Os três parágrafos estão em "Como é a saída",
na Porteira, e não no Menu.

| Hoje | Passa a morar |
|---|---|
| Patacas | Clareira e Venda, no alto. Na Porteira e na mata, não |
| Raízes | Juazeiro |
| Cavacos | Fogueira, no baú dos amuletos |
| Mel, cipó e brasa | Porteira, no preparo, e Fogueira, no pacto. Somem do alto |
| Bioma e estágio | Clareira, em cima da figura, uma vez só |
| Dia ou noite | Clareira, no alto. E no pacto que pede noite |
| Edição | Capa de início e Juazeiro |
| Som e volume, Exportar, Importar, Apagar | Menu |
| Inimigo, vida, marcas, tempo do chefe | Clareira, centro |
| Barras de ataque | Clareira. Nos outros lugares, a faixa do pé |
| O que aconteceu | Clareira: só o último achado. Derrota comum some |
| Aba Expedições | Porteira |
| Os três parágrafos da aba | Viram lição na hora certa (seção 4) e "Como jogar" no Menu |
| Quem entra primeiro | Porteira |
| Preparo e Promessa | Porteira, uma linha cada, com "Mudar". Abertos, mostram tudo |
| Diário de Expedições, CSV e JSON | Porteira, no fim, em "Últimas saídas" |
| Aba Comitiva | Fogueira, "Quem vai" |
| Aba Almanaque e laços | Fogueira, na página de cada encantado: quadra, pacto e laço juntos |
| Aba Melhorias | Venda |
| Aba Amuletos | Fogueira, no baú: vestir é cuidar de alguém (05-04) |
| Aba Estágios | Clareira: "Voltar um estágio", "Chamar o chefe" e a chave do avanço, embaixo das marcas |
| Aba Juazeiro, Rebrota, compra automática | Juazeiro |
| Escolha inicial | Tela inteira, logo depois da capa de início |
| Que bom que você voltou | Capa de início, uma linha. "Ver tudo" abre a lista |
| Volta da expedição | Tela inteira, a porteira (`01b`, grupo 5) |
| Outra aba aberta | Continua janela: é aviso |
| `?ajustes` e `?debug` | Continuam só pelo endereço. "Ajustes" fica no Menu |

## 6. Quando cada coisa aparece

**Regra que eu segui:** o gatilho só usa dado que **nunca volta atrás**, nem na Rebrota. As Oferendas, o estágio e as
melhorias zeram, então sozinhos não servem: a porta abriria e fecharia. As estatísticas, o Diário, os Rastros, os
amuletos e o recorde atravessam (`D/rebrota.ts:150-196`).

| O que abre | Gatilho, com dado que já existe | A frase que apresenta | Antes disso |
|---|---|---|---|
| Venda, com Reza forte | `stats.totalGoldEarned` de 10 ou mais | "Já dá para comprar. Abra a Venda." | Nada: não há porta |
| As outras três melhorias | `totalGoldEarned` chega ao preço de cada uma: 25, 40 e 60 | "Chegou coisa nova na Venda." | Não aparecem |
| Porteira, com a Beira da Mata | `bossesDefeated` + `bossesFailed` de 1 ou mais | "A porteira abriu. A mata espera por você." | A porteira está desenhada, fechada |
| Baú dos amuletos, na Fogueira | `stats.amuletsFound` de 1 ou mais, **depois da 1ª volta** | "Um amuleto! Vista em alguém, na Fogueira." | Não aparece. O amuleto está guardado |
| Fogueira: comitiva e almanaque | Algum amuleto, algum Rastro em `trails` ou 2 encantados em `roster`, **depois da 1ª volta** | "Tem Rastro de alguém. Veja quem é." | Lenha apagada |
| Preparo | `expeditionLog` com 2 saídas ou mais | "Leve algo no bornal. É opcional." | Não aparece |
| Brejo Escuro | 2 saídas ou mais, ou recorde de Promessa no mapa | "Achou outro caminho: Brejo Escuro." | Não aparece |
| Promessas | 3 saídas, ou `bossReached` em alguma, ou algum recorde | "Prometa mais e a bolsa rende mais." | Sai sempre com a 0, sem dizer |
| Laços | Algum `bond` acima de 0 | "Saci lembra de você. O laço apertou." | Não aparece |
| Estágios: voltar e avanço | Maior entre `maxStage` e `recordStage` de 5 ou mais, ou `bossesFailed` | "Travou? Volte um estágio e junte força." | Avança sozinho, como hoje |
| Juazeiro | A regra de hoje, `isJuazeiroRevealed` (`D/rebrota.ts:141`), **depois da 1ª volta** | "O juazeiro acordou. Ele guarda o que fica." | Broto pequeno, sem porta |
| Rebrota, dentro do Juazeiro | `canRebrota`, ou edição 2 ou mais | "Dá para recomeçar, com raiz mais funda." | "No estágio 35 ele rebrota." |
| Compra automática | O nó "Mão ligeira", como hoje | A descrição do nó | Não aparece |

- **Uma novidade por vez.** Se dois gatilhos batem juntos, a segunda espera a pessoa entrar na primeira, ou 60 segundos.
- **"Depois da 1ª volta"** quer dizer `expeditionLog` com 1 saída ou mais. Com Iara, o primeiro Rastro caiu aos 21 e
  aos 35 segundos, antes do chefe. Sem a espera, três portas abririam em um minuto. O que caiu antes fica guardado, e
  a porta abre na volta.
- **Conferi na conta:** o primeiro chefe perdido abriria o Juazeiro aos poucos minutos, muito antes do estágio 35. Por
  isso a espera da 1ª volta.

**O que mudou depois do teste jogado, em 28/12/2026** (`partes/teste-abertura.md`: eram cinco frases em 30 segundos):

- **Depois da 1ª volta, abrir uma novidade não solta a próxima.** Ela espera um minuto, ou a volta da expedição seguinte.
  Antes da 1ª expedição nada muda: são só a Venda e a Porteira.
- **Estágios:** a aba nasce igual, mas "Travou?" só aparece para quem já viu um chefe escapar. Quem só avançou vê o carimbo.
- **"Chegou coisa nova na Venda"** cede o lugar à frase de qualquer porta.
- **Com uma janela aberta, nada nasce.**
- **Ainda sem Fogueira:** a frase do amuleto é "Um amuleto! Vista em alguém." Sem Rastro, Comitiva e Almanaque nascem só
  com o carimbo.
- Os números moram em `src/data/doors.ts`.

**Quem já tem jogo salvo não perde nada:**

1. Todo gatilho sai do salvamento. Quem jogou já bateu neles, então abre com todas as portas, sem frase e sem carimbo.
2. **Jogo antigo abre tudo.** Se há salvamento e este navegador não tem a preferência do guia, o jogo é de antes:
   todas as portas abertas, sem lição. A preferência é gravada em "Começar". Vale também para jogo trazido de outro
   computador. A regra que eu tinha escrito, com 30 minutos ou 3 saídas, fechava Amuletos, Almanaque e Juazeiro de
   quem jogou 20 minutos (`partes/custo-2c.md`, seção 1).
3. No Menu há **"Abrir todos os lugares"**, para quem já conhece e apagou o jogo, e para teste.
4. Teste que precisa existir: um salvamento avançado de cada versão, de 1 a 7, abre com as quatro portas.

## 7. O que precisa no salvamento e no código

Lista para o `motor-expedicao` e a `interface-jogo`. Os nomes são sugestão.

| O quê | Onde | Salvamento |
|---|---|---|
| Que portas estão abertas | Seletor novo, `S/onboardingSelectors.ts` (já previsto na tarefa 10) | Nenhum campo: sai dos dados de hoje |
| Lições vistas, guia ligado, portas novas ainda não visitadas | Preferência no navegador, como `encantados-som` | Fora do salvamento |
| Configurações | O mesmo lugar | Fora do salvamento |
| Em que tela a pessoa está | Estado da tela, sem gravar | Nenhum |
| Marca "guiada" na linha do Diário | `ExpeditionLogEntry` | **Campo novo.** O motor decide se basta valor padrão no `sanitize` ou se pede `saveVersion` 8 e migração (regra 9) |
| Primeira saída mansa, com teto de visagens e ordem das viradas | Opção ao criar a cena. Desligada por padrão | Nenhum. A cena não é salva (regra 10) |
| Mundo parado na lição | A pausa que já existe, com outro motivo | Nenhum |
| Menu e `Esc` | `C/hooks/useExpeditionKeyboard.ts`: hoje qualquer tecla continua | Nenhum |
| Capa, clareira, quatro lugares, Menu | `src/App.tsx` e `C/GameScreen.tsx` | Nenhum |

- **Jogo trazido de outro computador:** abre com todas as portas e sem guia. Quem quiser as lições liga em
  Configurações.
- **Robô:** com a opção desligada, as tabelas têm de sair iguais (regra 11).
- **Regra do CLAUDE.md que muda:** "`src/App.tsx` mostra a clareira **ou** a expedição". Passa a haver a capa.

**O que muda na tarefa 10 do plano:** o cartão "Próximo passo" vira a frase do guia. Continua sem campo novo para os
primeiros passos. As abas do começo viram portas. Preparo e Promessas, que entravam na 1ª volta, entram na 2ª e na 3ª.
A tarefa cresce, e pede divisão: capa e configurações, lugares, portas que abrem, guia na clareira, guia na mata.

## A prova: hoje contra a proposta

O de hoje foi medido no navegador. O novo foi contado na amostra `abertura.html` pelo `diretor-arte`. A amostra é
desenho que clica, e não o jogo.

| Tela | Palavras | Números | Botões e abas |
|---|---|---|---|
| Hoje, janela da escolha | 406 (125 na janela) | 35 | 19 |
| Hoje, clareira no segundo zero | **274** | **31** | **15** |
| Nova, capa de início | 14 | 0 | 3 |
| Nova, escolha, com a quadra de quem está em foco | 48 | 0 | 4 |
| Nova, clareira no segundo zero | **17** | **1** | **2** |
| Nova, clareira aos 15 s, com a Venda | 17 | 1 | 3 |
| Nova, clareira com tudo aberto | 21 | 2 | 6 |

**Mudança no que eu tinha pedido (`01b`, grupo 6):** a quadra inteira das três, juntas, são umas 70 palavras na
primeira escolha do jogo. Agora aparece só a de quem está em foco. As três figuras continuam do mesmo tamanho.

## 8. Fatos, opiniões, dúvidas e decisões

**Fatos**

- As medidas da seção 1, com o ritmo do começo tirado de sete começos de 3 a 4 minutos.
- Pausa, preferências fora do salvamento e todos os gatilhos já existem no código.
- Ninguém jogou nem viu esta proposta. As contagens novas são de texto.

**Opiniões**

- O que mais ajuda quem chega não é o tutorial. É a clareira não mostrar o que ainda não serve.
- Uma porta que abre é motivo para querer mais uma. Hoje tudo já nasce aberto, então nada é descoberto.
- **Inspirações, do que lembro desses jogos, sem copiar:** *A Dark Room*, pela tela que nasce quase vazia e cresce.
  *Hades*, pela casa entre uma partida e outra, onde se escolhe para onde ir. *Plants vs. Zombies*, por ensinar uma
  coisa por vez, jogando. *Vampire Survivors*, pela primeira partida que começa sem explicação longa. O que é nosso: o
  folheto, as portas da clareira e o cordel nas frases.

**Dúvidas**

1. Partir pela primeira vez com perto de um minuto de jogo é cedo ou tarde? Só gente responde.
2. A primeira saída segura gente, e não só robô? E a lição 17 basta para a pessoa notar que a encostada mudou?
3. A luta em faixa fina basta para sentir a compra? Pergunta para uma sessão.
4. Venda, Fogueira e Porteira são nomes novos. "Venda" pode ser lida como "vender"?

**O que achei percorrendo a amostra `abertura.html`, como quem nunca jogou (05-05)**

- Quem saía da Venda sem comprar ficava sem guia e sem Porteira. Regra que nasceu disso: **nenhuma porta depende de
  compra.**
- Depois de comprar, nada mandava voltar. Nasceu a frase 5b.
- "Luta sozinho" não servia à Iara. A frase nova serve às três pessoas.

**Decisões do CEO**

| Nº | Decisão | A | B | Recomendo |
|---|---|---|---|---|
| A1 | Divisão das telas. Muda o GDD, que pede painel único | Clareira com quatro portas | Luta no centro, uma gaveta por vez | A |
| A2 | Capa de início | Sempre, com `Enter` para continuar | Só no jogo novo e depois de muito tempo fora | A |
| A3 | Tutorial | A primeira saída de verdade, com guia | Expedição de treino separada | A |
| A4 | Primeira saída mais mansa. Regra nova, medida | Até os 2 minutos, 4 visagens e encostada pela metade: 3% caem cedo. **C:** teto de 3, sem mexer na encostada: 14% | A mesma dificuldade de sempre: 79% | A |
| A5 | O jogo cresce aos poucos | Uma porta por vez, como na seção 6 | Tudo aberto, com guia por cima | A |
| A6 | Clareira com o Menu aberto | Segue rendendo | Para junto | A |
| A7 | Configurações da primeira entrega | A lista da seção 3 | Só som, volume e tela cheia | A |
| A8 | Trocar teclas | Só as de ação, numa entrega logo depois do Menu. **C:** nada por enquanto | Todas, já na primeira entrega | A |
| A9 | Nomes Venda, Porteira e Fogueira | Usar | Melhorias, Expedições e Comitiva, como hoje | A |

**O que me faria mudar de ideia:** alguém que nunca jogou não achar a Venda em 10 segundos, ou procurar uma coisa e
abrir três portas até encontrar.

**Critério de aceite, para outra pessoa conferir**

1. Jogo novo, 1366 x 768: a clareira mostra até 25 palavras, 1 número e 3 botões antes da primeira porta.
2. Quem nunca jogou parte para a mata em até 3 minutos, sem ajuda de ninguém.
3. Um salvamento avançado de cada versão abre com todas as portas e nenhuma lição.
4. Com o guia desligado, o robô dá as mesmas tabelas de antes.

