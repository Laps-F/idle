# O que cada tela, criatura e item precisa comunicar

Análise do `designer-jogo`, 26/12/2026, para o `diretor-arte`. Nada do jogo mudou. O Duelo com o Corpo-Seco ficou
fora.

Os caminhos começam em `src/`, menos os de `docs/`. **Fato** tem arquivo e linha, ou medida. **Opinião** é minha.
**Dúvida** precisa de alguém para responder.

Atalhos: `mapa` é `components/expedition/mapRenderer.ts`, `formas` é `components/expedition/creatureShapes.ts` e
`figuras` é `components/art/figures.tsx`.

## 1. Telas, janelas e abas

As duas tabelas têm as mesmas linhas. "Nº 1" é o que se vê primeiro.

### O que a pessoa pergunta e o que ela vê primeiro

| Tela | Pergunta | Nº 1 | Nº 2 |
|---|---|---|---|
| Clareira, capa | Quem está ali e está caindo? | Inimigo e vida dele | Quanto falta para o chefe |
| Clareira, chefe | Dá tempo? | Tempo que falta | Vida do chefe |
| Clareira, cabeçalho | Quanto eu tenho? | Patacas | Estágio, dia ou noite |
| Barras de ataque | Minha comitiva está batendo? | Quem está nela | Barra do próximo golpe |
| O que aconteceu | Ganhei algo raro? | Amuleto, Rastro, Oferenda | Derrotas comuns |
| Aba Expedições | Para onde vou, e com quem? | Mapa e botão Partir | Perigo e prêmio da escolha |
| Diário (na mesma aba) | Como foram as últimas? | Desfecho e bolsa | Mapa, quem saiu, tempo |
| Aba Comitiva | Quem levo, e o que cada um faz? | Figura, nome, dentro ou fora | Jeito de bater e dom |
| Aba Almanaque | Quem falta conquistar? | Figura e o que falta | Quadra de cordel |
| Laços (no Almanaque) | Quem está mais perto de mim? | Nível e título do laço | Quanto falta e as quadras |
| Aba Juazeiro | Vale a pena rebrotar? | Raízes que rende agora | Galhos que já cresceram |
| Aba Melhorias | O que dá para comprar? | O que cabe no bolso | O que cada uma muda |
| Aba Estágios | Avanço ou volto? | Estágio de agora | Se o chefe pode ser chamado |
| Aba Amuletos | Este é melhor que o meu? | Raridade e bônus principal | Quem veste |
| Mapa | Onde estou e do que fujo? | Quem está em campo | Perigo que vai acertar já |
| Mapa, faixa de cima | Quanto aguento? | Minha vida | Especial pronto, tempo |
| Mapa, faixa da comitiva | Troco para quem? | Quem está de pé, e a tecla | Vida e especial de cada um |
| Mapa, painel ao lado | O que eu já tenho? | Bênçãos e quanto falta | Bolsa e quem está em campo |
| Nome da virada | O que vem aí? | Nome e figura da virada | O que fazer |
| Escolha de bênção | Qual me ajuda agora? | O efeito, num desenho | Para quem vale, e a tecla |
| Pausa | Parou mesmo? | Pausado | Como continuar |
| Volta da expedição | Valeu a pena? | Quanto a bolsa rendeu | O que veio de raro |
| Volta da ausência | O que ganhei dormindo? | Patacas | Tempo fora, níveis |
| Escolha do inicial | Com quem me identifico? | As três figuras | Como cada uma joga |
| Confirmar Rebrota | O que eu perco? | O que volta ao começo | O que fica e as Raízes |
| Cerimônia da Rebrota | O que mudou? | Número da edição | Raízes novas |
| Jogo em outra aba | Por que parou? | Esta aba parou | Botão de recarregar |
| Exportar, importar, apagar | Meu jogo está seguro? | O que o botão vai fazer | Se tem volta |

### O que a pessoa faz, o que pode recuar e o que emociona

| Tela | Ação principal | Pode sair de destaque | Momento de emoção |
|---|---|---|---|
| Clareira, capa | Olhar | "de N visagens", vida por extenso | Carimbo do inimigo novo |
| Clareira, chefe | Torcer | O resto da capa | Vencer no último segundo |
| Clareira, cabeçalho | Ler | Exportar, Importar, Apagar tudo | Patacas subindo |
| Barras de ataque | Olhar | Origem (Mata, Água) | Golpe crítico |
| O que aconteceu | Ler | Linhas de derrota | Amuleto lendário |
| Aba Expedições | Partir | Os três parágrafos do alto | Botão Partir |
| Diário | Reler | Números da garantia, CSV e JSON | Promessa cumprida |
| Aba Comitiva | Chamar ou tirar | XP por extenso | Encantado novo no elenco |
| Aba Almanaque | Fechar pacto | Itens já cumpridos | Pacto fechado |
| Laços | Ler a quadra nova | Conta dos Rastros | Quadra nova a cada marco |
| Aba Juazeiro | Rebrotar ou fincar | Raízes por hora, recorde | Galho que escurece |
| Aba Melhorias | Comprar | Nível | Compra que muda o ritmo |
| Aba Estágios | Desafiar o chefe | Explicação do avanço | Chamar o chefe |
| Aba Amuletos | Vestir | Entalhar e desmanchar | Lendário na mochila |
| Mapa | Andar | Chão, enfeite, número pequeno | Sair da faixa por pouco |
| Mapa, faixa de cima | Conferir | Contagem de Rastros | Especial que fica pronto |
| Mapa, faixa da comitiva | Trocar | Barra da troca já cheia | Alguém cai, outra pessoa entra |
| Mapa, painel ao lado | Consultar | "Como jogar", depois da 1ª partida | Bênção nova na lista |
| Nome da virada | Se preparar | Tudo que não é perigo | O galo canta |
| Escolha de bênção | Escolher | "Vez 1 de 3" | Bênção de quem está comigo |
| Pausa | Continuar | A frase da clareira | Nenhum: é descanso |
| Volta da expedição | Voltar | Garantia, linha da Promessa 0 | Amuleto, laço, recorde |
| Volta da ausência | Continuar | Conta dos 50% | "Que bom que você voltou" |
| Escolha do inicial | Escolher | "3 de ataque a cada 1 s" | Primeiro encantado |
| Confirmar Rebrota | Decidir | Nada: aqui se lê tudo | A coragem de recomeçar |
| Cerimônia da Rebrota | Começar a edição | Nada | A página vira e carimba |
| Jogo em outra aba | Recarregar | Nada | Nenhum: é aviso |
| Exportar, importar, apagar | Copiar, colar, confirmar | O código comprido | Nenhum: é segurança |

O `?debug` (`components/DebugView.tsx`) e o `?ajustes` (`components/debug/TuningPanel.tsx`) são de quem desenvolve.
Não precisam de arte.

### Onde a informação nº 1 não está em primeiro hoje

Fatos:

- **Vida no mapa:** é uma barra de 8 px de altura no canto de cima (`mapa:690`). Perto da figura só há a barra de
  ataque e o nome (`mapa:494-495`). Nenhum desenho muda quando a vida está acabando.
- **Especial:** a faixa diz "Espaço: golpe especial pronto" (`mapa:692`), sem o nome nem a cara do golpe. Na sessão de
  08/12, os especiais quase não foram usados (`.claude/agents/designer-jogo.md`).
- **Escolha de bênção:** o cartão é só texto (`components/expedition/BlessingChoice.tsx:63-76`). Em 18 escolhas do
  CEO, 14 foram iguais (`docs/leitura-26-12.md`).
- **Aba Expedições:** abre com três parágrafos, uns 140 palavras, antes do primeiro botão
  (`components/expedition/ExpeditionsPanel.tsx:56-72`). "Como jogar" tem mais uns 160
  (`components/expedition/ExpeditionSidePanel.tsx:179-203`).
- **Volta da expedição:** Preparo, Bênçãos, Visagens e Promessa vêm antes das Patacas. O amuleto vira só uma contagem,
  sem figura nem raridade (`components/modals/ExpeditionReportModal.tsx:129-175`).
- **Oferendas:** são texto no cabeçalho, sem ícone (`components/header/ResourceBar.tsx:54-59`). Rastros não aparecem
  ali.
- **"Apagar tudo"** fica no cabeçalho durante a luta (`components/expedition/ExpeditionScreen.tsx:68`).
- **Escolha do inicial:** mostra ataque e intervalo, mas não o jeito de bater nem o especial
  (`components/modals/StarterModal.tsx:43-47`), que é o que muda o jogo no mapa.

Opinião: se só três coisas mudarem, que sejam vida perto da figura, especial com a cara do dono e bênção com desenho.


## 2. Encantados

### Resumo

| Quem | Papel | Golpe comum | Especial (espaço) | Recarga |
|---|---|---|---|---|
| Saci | Rápido, escapa do aperto | Atravessa e pega mais 1 | Some 1 s e empurra em volta | 6 s |
| Curupira | Lento e forte, luta fugindo | Sai outro golpe para trás | 3 s sem pista para quem está perto | 6 s |
| Iara | Segura o bando e cura | Espirra em volta e deixa lento | Cura 25% da vida | 10 s |
| Caipora | Junta Rastros, controla | Pula para mais 1 visagem | Deixa lento por 4 s e traz pegada | 8 s |
| Boitatá | O golpe mais pesado | Queima o alvo por 2 s | Labareda que atravessa e queima 3 s | 6 s |

Fontes: `data/attacks.ts:35-67`, `data/specials.ts:29-71`. Ataque e intervalo: `data/encantados.ts` (Saci 3 a cada 1
s, Curupira 6 a cada 1,8, Iara 4,5 a cada 1,4, Caipora 9 a cada 1,6, Boitatá 22 a cada 2,4).

### Saci

- **A silhueta diz:** uma perna só, gorro de ponta caída, redemoinho no pé. É quem mais pula ao andar (`formas:114`).
- **Não confundir com:** aviso de perigo. O gorro, o calção e o golpe são vermelhos (`formas:112`,
  `components/expedition/thingShapes.ts:150`).
- **Estado que precisa aparecer:** durante o Redemoinho nada acerta. Hoje a figura fica a 40% (`mapa:481`), e isso
  parece fraqueza, não proteção.
- **Cuidados:** ver "Respeito", mais abaixo.

### Curupira

- **A silhueta diz:** cabelo em chamas e pés para trás. Os pés precisam se ler com 53 px.
- **Não confundir com:** a Caipora. Na capa, os dois têm coroa de pontas (`figuras:75` e `figuras:120`). Também não
  com o Boitatá nem com o fogo da Mula. O golpe dele é `#ff8a1c` (`thingShapes.ts:160`), quase a mesma cor do
  enchimento da faixa de perigo, `#ff8a1a` (`components/expedition/dangerLanes.ts:59`).
- **O golpe de trás importa:** ele é a graça de fugir com o Curupira. Tem 20 px, contra 32 do principal
  (`components/expedition/attackDrawing.ts:35-36`).

### Iara

- **A silhueta diz:** cabelo comprido e cauda de peixe com água embaixo. É a única sem pés entre as iniciais.
- **Não confundir com:** a Neblina, que também flutua e é clara e azulada. A cura dela não pode parecer prêmio de
  toco.
- **O especial é o socorro:** a cura precisa ser o efeito mais claro dos cinco. Hoje é um aro azul de 1 ladrilho,
  igual ao aro de troca, e um número verde (`components/expedition/mapEffects.ts:106-118`).

### Caipora

- **A silhueta diz:** alguém montado num porco-do-mato, com lança. É a mais larga e a única com quatro patas.
- **Não confundir com:** o Curupira (acima) nem com a Mula, que também é bicho de quatro patas a galope.
- **O golpe é o caititu** sozinho (`thingShapes.ts:177`). Ele não pode parecer uma visagem pequena correndo.

### Boitatá

- **A silhueta diz:** corpo em curva, sem pernas, e dois olhos acesos.
- **Não confundir com:** perigo de fogo. Corpo `#e2481a`, golpe `#f2541b`, brasa no chão e labareda no pé do alvo usam
  as cores da Mula e do chão queimado (`formas:231`, `thingShapes.ts:200`, `attackDrawing.ts:303-322`,
  `components/expedition/muleDrawing.ts:48-51`). A brasa dele não machuca ninguém. O fogo da Mula machuca.
- **O texto e o desenho discordam:** a descrição diz "uma labareda que atravessa" (`data/specials.ts:68`), e o mapa
  mostra uma bola azul-clara (`attackDrawing.ts:113`, `components/expedition/sprites.ts:91`).

### Os cinco juntos

- **Fato:** todo especial abre o mesmo aro azul (`mapEffects.ts:115-116`). Quem joga vê cinco golpes com a mesma cara.
- **Fato:** personagem e visagem comum têm o mesmo tamanho, 1,1 ladrilho (`mapa:125`), ou 53 px com o mapa em 960 px
  de largura. Em janela menor, o mapa encolhe junto (`components/expedition/ExpeditionCanvas.tsx:95`).
- **Opinião:** a pessoa precisa de duas respostas, nesta ordem: "este sou eu" e "sou a Iara". A primeira deve ser
  igual para os cinco (aro, contorno, luz). A segunda vem da silhueta.

### Respeito ao folclore

O que digo sobre origem e crença é conhecimento geral. O repositório não tem fonte sobre isso.

| Ponto | Fato no código | Opinião |
|---|---|---|
| Pele | Cada encantado tem um tom de pele (`formas:111`, `133`, `158`, `186`) | Manter. Não clarear |
| Capa em tinta preta | Toda figura da clareira é tinta (`figuras:6`) | Bom: o tratamento é igual para os cinco |
| Uma cor por criatura | É a hipótese do pedido | A cor sai do gorro, da água, da folha ou do fogo. Nunca da pele |
| Rosto do Saci | Olhos claros, sorriso fino (`formas:126-127`) | Manter. Sem boca grande nem olho saltado |
| Cachimbo do Saci | Aparece na quadra (`data/bonds.ts:85`), não no desenho | Pode ficar só no verso. Decisão do CEO |
| Fé e o Saci | O desenho não tem cruz, peneira nem rosário | Manter assim. Ele não é demônio nem presa |
| Iara | Pele morena, faixa no busto e flor (`formas:158-176`) | Manter. Sem sereia loira e sem pose sensual |
| Cabelo da Iara | Azul-escuro (`formas:165`), e a quadra diz verde (`data/bonds.ts:130`) | Escolher um |
| Curupira | Tanga de folha, sem pintura nem pena (`formas:149`) | Manter. Sem cocar nem "índio genérico" |
| Caipora | Coroa de folhas (`formas:208`), que na capa parece cocar (`figuras:120`) | Fazer ler como folha |
| Lança da Caipora | Ela sempre a carrega (`formas:192`) | Serve. Ela protege os bichos: pose firme, não de ataque |
| Boitatá | A quadra diz que ele guarda o campo da queimada (`data/bonds.ts:177`) | Desenhar como guardião |

- **Fato:** o jogo trata Iara e Caipora no feminino (`data/bonds.ts`, `BOND_FEMININE`).
- **Opinião:** as bênçãos misturam reza católica e crença de raiz africana (Água benta, Corpo fechado, e o Patuá do
  Juazeiro). O ícone deve mostrar o gesto ou o objeto (mão, água, fita, nó). Santo, altar e símbolo de terreiro, não.
- **Dúvida:** ninguém de fora da equipe olhou essas figuras. Antes da versão para terceiros, vale mostrar a quem
  conhece.


## 3. Ameaças: visagens, Corpo-Seco, Mula e Botija

### O que cada uma é e quanto tempo a pessoa tem

A personagem anda 4 ladrilhos por segundo (`data/balance.ts:127`). As visagens perseguem a 2,2 (`:153`).

| Ameaça | O que faz | Sinal antes do ataque | Tempo |
|---|---|---|---|
| Qualquer visagem | Encosta: 3% da vida, uma vez por segundo | Nenhum, só a distância | 0 s |
| Neblina | Some e volta a 1,8 a 3 ladrilhos de você | Marca no chão, no ponto certo | 0,6 s |
| Vulto | Investe reto, até 5 ladrilhos | "!", tremor e linha até você | 0,8 s |
| Assombro | Deixa poça que corta seu passo para 55% | Nenhum: a poça já nasce pronta | 0 s |
| Corpo-Seco, chegada | Persegue de qualquer distância | Faixa vermelha no alto | 10 s |
| Corpo-Seco, investida | Reto, até 6 ladrilhos, bate 1,5 vez | "!" e linha mais grossa | 1,1 s |
| Virada: Estouro | Fila de 5 a 10 Vultos, até 14 ladrilhos | Faixa que enche, com setas | 1,1 s |
| Virada: Cerração | Neblinas somem juntas, 3 vezes | Até 5 marcas, com névoa | 1 s |
| Virada: Atoleiro | Até 14 poças | Nome da virada | 6 s de respiro |
| Virada: Mula | 3 passadas: 12% da sua vida, 60% da delas | Faixa de 3 ladrilhos e "!" na beira | 2,5 s |
| Virada: Botija | Não machuca. Foge com um prêmio | Luz dourada | 20 s |

Fontes: `data/enemyBehaviors.ts:37-71`, `data/forestTurns.ts:43-134`, `data/balance.ts:165` e `:185`,
`store/threatSelectors.ts:41`. Toda virada ainda tem 6 s de respiro, com o galo, antes de chegar.

### O detalhe que a arte precisa saber de cada uma

**Vulto e Corpo-Seco: a linha mira, e só depois trava.**

- **Fato:** durante o aviso, a linha segue a pessoa (`store/threatSelectors.ts:104`). O rumo só trava no fim do aviso
  (`domain/expeditionEnemies.ts:494-505`). Sair da linha e parar não adianta. Andar de lado sem parar, sim.
- **Conta minha:** travada a linha, o Vulto chega em 0,63 s de 5 ladrilhos e em 0,34 s de 3. Com 0,3 s para reagir (a
  referência do robô, `docs/DIRECAO.md`), a menos de uns 3,8 ladrilhos não dá tempo. Quem salva é o "!", e não a linha
  cheia.
- **Precisa ser visto primeiro:** o corpo que muda de pose e o "!". Depois a linha. "Mirando" e "travou" precisam de
  desenhos diferentes, e não só de mais força. Hoje é tracejada e cheia (`mapa:624-628`), o que já é forma: manter.

**Neblina: a marca é o perigo, e não ela.**

- **Fato:** sumindo, ela não bate (`domain/expeditionEnemies.ts:324-336`). A marca nunca nasce a menos de 1,8 ladrilho
  de você, e não anda.
- **Fato:** ao sumir, abre um aro vermelho **onde ela estava**, que já é lugar seguro. O aviso dela usa o mesmo evento
  da investida (`mapEffects.ts:119-120`, `domain/expeditionEnemies.ts:403-407`). São dois vermelhos, e um mente.
- **Precisa ser visto primeiro:** a marca. A Neblina que some pode quase desaparecer.

**Assombro e lama: perigo que não machuca.**

- **Fato:** na lama, você anda a 2,2 (4 vezes 0,55), a mesma velocidade de quem persegue. Dentro dela não dá para
  abrir distância.
- **Fato:** nada na personagem mostra que ela está presa. O quadro do mapa nem traz essa informação
  (`store/expeditionSelectors.ts:276-300`). A poça também não tem som.
- **Fato:** o corpo do Assombro e a lama são quase o mesmo tom: contraste de 1,1 para 1, sem contar o contorno
  (`formas:317`, `components/expedition/mudDrawing.ts:31`).
- **Precisa ser visto primeiro:** a beira da poça. É "pise menos", e não "saia já": não deve usar o vermelho.

**Corpo-Seco: grande e lento.**

- **Fato:** tem 1,8 ladrilho (86 px), anda a 1,54 e é a única visagem com nome no mapa. O corpo é cor de osso, claro.
- **Precisa ser visto primeiro:** onde ele está, mesmo com 30 visagens em volta e mesmo fora da tela.
- **Opinião:** é um morto que a terra recusou, e não uma pessoa com fome. Como o jogo fala de seca (o Estio), a figura
  não pode lembrar gente flagelada. Osso, raiz e casca de árvore ajudam. Roupa rasgada e barriga vazia, não.

**Mula: o perigo é o chão.**

- **Fato:** a faixa passa por onde você está quando ela acende. Para sair em linha reta basta 0,4 s, de 2,5.
- **Precisa ser visto primeiro:** a faixa e de que lado ela vem. Depois, a Mula.
- **Opinião:** ela também é uma chance, porque queima o bando. Vale mostrar as visagens pegando fogo. Pescoço sem
  sangue nem corte: só fogo. A lenda fala de castigo a uma mulher (conhecimento geral), e o jogo não precisa contar
  essa parte.

**Botija: a única coisa que foge.** Precisa parecer prêmio à primeira vista. Hoje a luz dela é `#ffd84d`
(`components/expedition/botijaDrawing.ts:31`), **a mesma cor exata** da beira das faixas de perigo
(`dangerLanes.ts:60`).

**Cuidados com as outras figuras (opinião):** a Neblina é um lençol claro: manter o alto redondo, nunca em ponta. O
Vulto da Capoeira é sombra de mato baixo: não pode virar uma pessoa escura e curvada, nem alguém jogando capoeira.

### Quantas aparecem ao mesmo tempo

Medi com o robô, num script temporário fora do repositório: 120 partidas do começo ao fim, sem desenho, só contando o
que está na área da tela. Dois mapas, três comitivas (Saci; Curupira e Caipora; Iara, Caipora e Boitatá), 20 minutos
de clareira, cauteloso, reação de 0,3 s, Promessa 0.

| Minuto | Na tela, metade do tempo | Na tela, pior 5% | A 4 ladrilhos, pior 5% | Avisos juntos, pior 5% |
|---|---|---|---|---|
| 1º | 6 | 11 | 6 | 4 |
| 2º | 10 | 17 | 10 | 5 |
| 3º | 17 | 24 | 14 | 8 |
| 4º | 24 | 30 | 18 | 11 |
| 5º | 33 | 37 | 26 | 18 |

"Pior 5%" quer dizer que em 5% do tempo havia pelo menos isso. O pico passa de 30: metade das partidas chega a 38. Com
30 ou mais na tela, são 14% do tempo de jogo, a maior parte no último minuto. **O teste de leitura deve usar 30 e
também 38, com umas 20 amontoadas perto da pessoa e o Corpo-Seco junto.** Limite: é o robô, e não gente.


## 4. Itens e sinais do mapa

Três recados: **chegue** (vá até lá), **saia** (vá embora) e **ambiente** (está ali, sem pressa).

### No chão e no ar

| Coisa | Recado | Como é hoje | Compete com |
|---|---|---|---|
| Faixa da Mula e do Estouro | Saia já | Vermelha, beira amarela, setas | Roda do toco, luz da Botija |
| Marca da Neblina | Saia já | Disco vermelho de 53 px, aro que fecha | Aro falso onde ela sumiu |
| Linha da investida | Saia de lado | Tracejada, depois cheia | Outras linhas, visagens por cima |
| Poça de lama | Evite | Marrom, brilho molhado | O próprio Assombro, a trilha |
| Fogo atrás da Mula | Ambiente: já passou | Laranja no chão, não machuca | Faixa, brasa do Boitatá |
| Toco com cura | Chegue, com prazo | Roda verde de 250 px, coração e cruz | Tudo: é o maior desenho do chão |
| Toco com bênção | Chegue, com prazo | A mesma roda, estrela com fita | O outro toco |
| Botija | Corra atrás, 20 s | Luz dourada de 168 px, pote | Beira das faixas, da mesma cor |
| Pegada de Rastro | Chegue, sem pressa | Pé laranja de 29 px, "Pegada: Caipora" | Brasa, golpe do Curupira |
| Pegada de laço | Chegue com quem quer fortalecer | Pé rosa, "Laço" | A outra pegada: só cor e texto |
| Passagem de volta | Saída, só se quiser | Bloco roxo liso, "Clareira" | Vulto, também roxo |
| Árvore e água | Parede e abrigo | Copa verde, água azul | Nada: precisa ser óbvio |
| Seta de borda, prêmio | Chegue | Medalha com o símbolo | Seta do Corpo-Seco |
| Seta de borda, Corpo-Seco | Saiba onde ele está | Ponta vermelha, nome, distância | Medalhas dos prêmios |
| Círculo do alcance | Ambiente | Aro claro e fraco | Aros de aviso |
| Aro no pé da personagem | Este sou eu | Aro amarelo | Beira das faixas, Botija |

Fontes: `mapa:326-360`, `:459-496`, `:568-636`, `components/expedition/stumpDrawing.ts:45-60`,
`botijaDrawing.ts:31-37`, `components/expedition/sprites.ts:55-61`, `components/expedition/edgeArrows.ts`. A roda do
toco tem 2,6 ladrilhos de raio (`data/forestTurns.ts:119`). Só o corpo da Mula queima, e não o fogo que fica atrás
(`domain/expeditionMule.ts:190-202`).

### Projéteis, um por encantado

Nenhum projétil machuca a pessoa: no jogo, só a comitiva atira. **Regra que falta escrever: o que voa é meu.**

| De quem | Desenho | O que precisa dizer | Confunde com |
|---|---|---|---|
| Saci | Redemoinho que gira, vermelho e branco | Atravessa | Perigo, pela cor |
| Curupira | Meia-lua laranja, e uma menor atrás | Sai também para trás | Faixa de perigo, pela cor |
| Iara | Gota que espirra | Pega quem está perto e deixa lento | Nada grave |
| Caipora | Caititu correndo, que pula | Vai para a segunda | Uma visagem pequena |
| Boitatá | Bola de fogo, brasa e labareda | O alvo continua queimando | Fogo da Mula |
| Especial do Boitatá | Bola azul-clara | Deveria ser labareda | Golpe de água |

### Estados de uma visagem

| Estado | Hoje | Só cor? | Vale destacar? |
|---|---|---|---|
| Vai investir | "!", tremor, linha | Não | Muito |
| Perdeu a pista | "?" | Não | Pouco: é descanso |
| Lenta | Fica azulada (`figurePainter.ts:68`) | **Sim** | Médio |
| Queimando | Labareda no pé | Não | Pouco |
| Levou golpe | Clareia por um instante | Sim, mas passa logo | Pouco |
| Sumindo | Só o contorno | Não | Nada: olhe a marca |

### O que não está no chão

| Coisa | O que comunicar | Hoje |
|---|---|---|
| Bênçãos (14) | Um gesto ou objeto cada, para escolher em 2 s | Só texto |
| Bênção de encantado | A cara do dono | Texto "Só para: Iara" |
| Preparos (3) | O que muda: mais bando, mais pegadas, mais especial | Só texto |
| Oferendas (3) | Favo, cipó e brasa, reconhecíveis em 16 px | Só o nome |
| Amuletos (6) | Já têm xilogravura. O bônus vem da forma | Bom: manter |
| Raridade (4) | Carimbo **com o nome**. Falta diferença de forma | Cor e palavra |
| Patacas, Raízes, Cavacos | Recurso que é do jogo | Ícone de biblioteca, traço fino |

- **Fato:** são 9 bênçãos da comitiva e 5 de encantado (`data/blessings.ts`), 3 preparos, 3 Oferendas e 6 amuletos.
- **Fato:** no registro da clareira, subir de nível e avançar de estágio têm o mesmo ícone
  (`components/arena/EventLog.tsx:94` e `:97`).
- **Fato:** o carimbo épico usa urucum, a cor de perigo (`components/theme.ts:87`).
- **Fato:** o ícone da aba do navegador é um raio roxo, sem relação com o cordel (`public/favicon.svg`).
- **Opinião:** a brasa viva é a Oferenda rara. Precisa de mais destaque que mel e cipó, sem virar perigo.

### As cores que hoje dizem duas coisas

| Cor | Diz isto | E também isto |
|---|---|---|
| Vermelho | Faixa, marca, "!", dano levado | Gorro e golpe do Saci, coração da cura, vida das visagens |
| Laranja | Enchimento da faixa, fogo da Mula | Curupira, Boitatá, pegada de Rastro |
| Amarelo | Beira do perigo | Botija, bênção, aro no pé, crítico, olhos do Vulto |
| Azul-claro | Especial pronto, visagem lenta | Neblina e marca dela, golpe da Iara |
| Roxo | Passagem de volta | Vulto |
| Verde-claro | Prêmio | Número da cura, que também é bom: aqui não há conflito |

- **Fato:** cada visagem carrega uma barra de vida vermelha, sempre, até com a vida cheia (`mapa:414-421`). É a mesma
  cor da minha vida (`mapa:147`, `:690`). Com 30 visagens, são 30 riscos da cor do perigo na tela.
- **Fato:** o número vermelho muda de sentido. Na clareira é o meu crítico (`index.css:111-114`). No mapa é o dano que
  levei (`mapEffects.ts:105`), e o meu crítico é amarelo (`mapEffects.ts:66`).


## 5. Quem vence quando tudo acontece junto

Ordem proposta, do que nunca some ao que some primeiro. É **opinião**, montada com os tempos da seção 3.

| # | O quê | Por quê |
|---|---|---|
| 1 | Quem está em campo | Sem saber onde estou, nenhum aviso serve |
| 2 | Perigo que acerta em até 1 s: marca, linha, "!", faixa cheia | É o menor tempo, e custa vida |
| 3 | Minha vida, quando está baixa | Muda a decisão: fugir, curar, trocar |
| 4 | Faixa que ainda enche e Corpo-Seco | Há 1 a 2,5 s, mas o erro custa mais |
| 5 | Visagens perto, a até 4 ladrilhos | São as que encostam |
| 6 | Lama perto de mim | Não machuca, mas prende |
| 7 | Prêmio com prazo: toco e Botija | Some em 20 s. Perder não custa vida |
| 8 | Especial pronto e troca pronta | É a saída do aperto. Um sinal curto basta |
| 9 | Árvore e água | Parede e abrigo. Fixas, então cansam menos |
| 10 | Visagens longe | Bastam a silhueta e a direção |
| 11 | Pegada e passagem | Ficam esperando |
| 12 | Estado das visagens: lenta, sem pista, queimando | Confirma o meu golpe, não pede ação |
| 13 | O meu golpe voando e acertando | Sai sozinho. Dá prazer, não informação |
| 14 | Número de dano e vida das visagens | Pode sumir com a tela cheia |
| 15 | Enfeite do chão, sombra, poeira, fiapo de névoa | O primeiro a sumir |

### O que o jogo já acerta (fato)

- A roda do prêmio fica por baixo do perigo (`mapa:230`), e a névoa nunca cobre perigo (`mapa:245-248`).
- A personagem é desenhada por cima de todas as visagens (`mapa:259`).
- Só o golpe principal tem número (`mapEffects.ts:96-98`), e há teto de respingos (`mapEffects.ts:62`).
- Prêmio tem beira clara de figurinha, e perigo não tem (`thingShapes.ts:57-60`). É forma, e não cor: manter.

### O que hoje sai da ordem (fato)

- **Números por cima do perigo:** os efeitos são pintados depois das marcas, da personagem e da Mula (`mapa:268`).
- **Prêmio maior que perigo:** a roda do toco tem 22 vezes a área da marca da Neblina, e são duas rodas.
- **Toco por cima de perigo:** a roda fica embaixo, mas o aro e o ícone passam por cima da faixa e da linha de
  investida (`mapa:251`, contra `:233` e `:240`).
- **Vida baixa sem sinal:** o item 3 não existe.
- **Faixas tapadas:** com o bando junto, a faixa fica por baixo das visagens (`mapa:233` e `:241`).
- **Painel por cima do mapa:** as faixas de cima e de baixo cobrem 88 dos 576 px de altura
  (`components/expedition/drawingTools.ts:24-27`).

### O risco da hipótese: chão de papel claro

Contraste de cada sinal de hoje sobre o papel de cada bioma. É **só conta** (fórmula da WCAG), sem ver na tela. Para
figura e ícone, a referência é 3.

| Papel | Verde do prêmio | Amarelo da beira | Marca da Neblina | Urucum | Tinta |
|---|---|---|---|---|---|
| Grama de hoje `#7f9f56` | 2,4 | 2,2 | 2,3 | 2,1 | 6,0 |
| Mata Atlântica, dia | 1,4 | 1,2 | 1,3 | 3,7 | 10,7 |
| Caatinga, dia | 1,6 | 1,4 | 1,5 | 3,2 | 9,3 |
| Amazônia, dia | 1,8 | 1,6 | 1,7 | 2,9 | 8,4 |
| Mata Atlântica, noite | 2,5 | 2,2 | 2,4 | 2,0 | 5,8 |
| Amazônia, noite | 3,0 | 2,7 | 2,9 | 1,7 | 4,9 |

- **Conclusão:** no papel claro, os sinais claros quase somem. De dia, o urucum fica perto de 3 ou acima. À noite, cai
  para 2 ou menos. Só a tinta passa em todos.
- **Limite:** quase todo sinal de hoje tem contorno de tinta, que ajuda e não entra nesta conta.
- **Opinião:** o recado tem de estar na tinta (forma, hachura, beira) e a cor confirma. Prêmio e perigo precisam de
  desenhos de chão opostos: por exemplo, perigo com dentes para fora e prêmio com roda de raios.
- **Fato que ajuda:** o jogo só tem a Mata Atlântica (`data/zones.ts:15-30`), e os dois mapas são dela
  (`data/world.ts:57` e `:95`). Papel verde com prêmio verde é o primeiro caso a resolver.


## 6. Tom dos textos

### O que já está bom

1. "A comitiva te trouxe de volta" (`components/modals/ExpeditionReportModal.tsx:71`). Queda sem bronca: alguém cuidou
   de você.
2. "Quem começa com você?" (`components/modals/StarterModal.tsx:28`). Pergunta curta, inclusiva, já é jogo.
3. "Quando o galo canta, a mata cala, e depois vem uma virada." (`components/expedition/ExpeditionSidePanel.tsx:195`).
   Assombração em uma frase.
4. "O Estio levou a clareira, mas as raízes ficaram." (`components/rebrota/RebrotaCeremony.tsx:40`). Perda e consolo
   juntos.
5. "Pataca velha, com um furo no meio. Dinheiro chama dinheiro." (`data/amulets.ts:42`). Objeto primeiro, ditado
   depois.
6. "Sobra acesa do Corpo-Seco. Não apaga nem debaixo de chuva." (`data/items.ts:30`). Dá vontade de ver o desenho.
7. "Um canto que acalma: recupera 25% da vida." (`data/specials.ts:51`). Imagem e número, sem sobra.
8. "vem aí Estouro" (`components/expedition/ExpeditionSidePanel.tsx:106`). Fala como gente, e avisa a tempo.

### O que destoa

- "O bloco roxo leva de volta" (`ExpeditionSidePanel.tsx:201`). Descreve o rascunho, e não a passagem.
- "Pegada laranja... Pegada rosa..." (`ExpeditionSidePanel.tsx:198`). Ensina só pela cor.
- "Vermelho no chão é perigo", "Verde no chão é prêmio" (`ExpeditionSidePanel.tsx:188` e `:192`). Só cor, e as cores
  vão mudar.
- "O nível das visagens acompanha a força média de quem sai..." (`ExpeditionsPanel.tsx:69-71`). A regra inteira, antes
  da ação.
- "Vencer rende muito" (`ExpeditionSidePanel.tsx:135` e `:196`). A leitura de 26/12 mediu uns 4% a mais.
- "guardada(s)", "bênção(ões)" (`ExpeditionLogPanel.tsx:46` e `:89`). Formulário, e não folheto.
- "Revezam com ele", "mais duras para ele" (`ExpeditionsPanel.tsx:81` e `:71`). Masculino, mesmo com a Iara na frente.
- "Espaço: golpe especial pronto" (`mapa:692`). O nome do golpe é mais bonito: "Redemoinho".

Os arquivos sem pasta ficam em `components/expedition/`.

### Regras curtas

1. Uma ideia por frase. Primeiro o que fazer agora.
2. A imagem vem antes do número: "Um canto que acalma: recupera 25% da vida."
3. Se o desenho já diz, o texto não repete.
4. Nunca explicar só pela cor. Diga a coisa: "a faixa com setas", "a roda do toco", "a pegada com fita".
5. Cair não é fracasso. A comitiva cuida, e a bolsa volta.
6. Assombro com humor. Sem sangue, sem susto barato, sem zombar da crença de ninguém.
7. Título em Bowlby One só para nome próprio e momento. No resto, Bitter. Hoje o mapa usa `sans-serif`
   (`mapa:156-159`), fora do nome da virada (`components/expedition/forestDrawing.ts:53`).
8. Sem "ele" para quem ainda não se sabe quem é. Use o nome, "quem está em campo" ou "quem sai".


## 7. Fatos, opiniões e dúvidas

### Contradições com o GDD, com o pedido ou entre documentos

1. **"Vermelho só para o perigo" é mais duro que o GDD.** O GDD (`docs/direcao-arte/00-base-gdd.md:11`) dá o urucum a
   vida, perigo **e** crítico. As duas regras não cabem juntas no mapa: a vida de 30 visagens já gasta o vermelho.
2. **O gorro do Saci é vermelho.** É a marca mais conhecida dele. Com a regra nova, ele perde o gorro vermelho ou
   ganha uma exceção. O mesmo vale, mais fraco, para o fogo do Boitatá e do Curupira.
3. **"Uma cor chapada por criatura" não diz de onde sai a cor.** Se sair da pele, vira um problema de respeito.
4. **O mapa não tem dia nem noite.** Só a capa da clareira escurece (`components/GameScreen.tsx:194-200`). Nada em
   `components/expedition/` lê a hora. Mostrar o mapa à noite é proposta nova, e não ajuste.
5. **Só existe um bioma no jogo**, a Mata Atlântica. As outras cinco cores estão em `components/theme.ts:34-41`, sem
   uso.
6. **A cor do crítico muda entre as telas**: urucum na clareira, ouro no mapa (`index.css:113`, `mapEffects.ts:66`).
7. **O especial do Boitatá** é labareda no texto e bola azul no desenho. O `docs/COMO_TESTAR.md:109` já diz "projétil
   azul".
8. **O cabelo da Iara** é verde na quadra e azul-escuro no desenho.
9. **`docs/SPRITES.md` não lista a Mula**, que já tem vaga: `mula-sem-cabeca.png`
   (`components/expedition/sprites.ts:108`).
10. **`docs/COMO_TESTAR.md` tem três linhas velhas:** a 103 fala em "quadradinho claro" como golpe. A 138 diz que sair
    da linha no aviso basta, mas a linha segue a pessoa. A 151 diz 2,5 vezes para o trio, e o código dá 4
    (`data/balance.ts:108`).
11. **"30 visagens na tela" é pouco.** O pico medido é 38.

### Opiniões que mais pesam

- O maior ganho de leitura não é o traço. É tirar a barra vermelha de cada visagem e dar um recado só a cada cor.
- A língua do chão deve funcionar em tinta preta. Se a cena se lê em tons de cinza, a cor vira tempero.
- Manter as poses da clareira e do mapa iguais. Elas já são as mesmas (`formas:9-11`). Muda o tratamento, não a ideia.
- As figuras podem ficar mais simples que as da capa: com 53 px, cabem 2 ou 3 cortes, e não 8.

### Dúvidas

1. **CEO:** o Saci mantém o gorro vermelho? Eu manteria, com o perigo definido por forma no chão, e não por cor na
   figura.
2. **CEO:** a vida continua em urucum, ou o vermelho fica só para a minha vida baixa e o perigo?
3. **CEO:** o mapa também muda de papel à noite, ou é sempre dia?
4. **CEO:** o cachimbo do Saci pode aparecer no desenho? E o cabelo da Iara, verde ou escuro?
5. **Interface:** mostrar "presa na lama" e "vida baixa" pede só desenho ou um dado novo no quadro? O da vida já
   existe (`hpFraction`). O da lama, não.
6. **Gente:** ninguém mediu o que se lê de relance. Sugestão, com captura parada de 1 segundo e a tela cheia: "O que
   você viu primeiro?", "Onde você estava?" e "O que você faria agora?". Umas 5 pessoas que nunca jogaram já bastam
   para começar.
7. **CEO:** o cartão "Próximo passo" foi decidido em 07/12 (`docs/DIRECAO.md:69`), mas não existe no código. A arte
   deve prever um lugar para ele?

### Critério de aceite desta parte

- Cada tela do `GameScreen`, do `ExpeditionScreen` e das janelas tem uma linha nas duas tabelas da seção 1.
- Os cinco encantados, as três visagens, o Corpo-Seco, a Mula e a Botija têm "o que precisa ser visto" escrito.
- Cada número tem arquivo e linha, ou diz que foi medido e como.
- O `diretor-arte` consegue responder, para cada desenho: é "chegue", "saia" ou "ambiente"? Quem ele não pode tapar?
