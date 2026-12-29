# Como testar

Passo a passo para rodar o jogo no seu computador, conferir a clareira, as expedições e o motor
pelo painel de debug.

## 1. Preparar o computador (só na primeira vez)

1. Instale o [Node.js](https://nodejs.org) na versão LTS. O projeto pede a versão 20.19 ou
   mais nova (ou 22.12 ou mais nova).
2. Instale o [Git](https://git-scm.com), se ainda não tiver.
3. Abra o terminal (no Windows, o PowerShell) e confira:

```bash
node -v
git --version
```

## 2. Baixar e instalar

```bash
git clone https://github.com/Laps-F/idle.git
cd idle
npm install
```

Se você já tem a pasta, entre nela e atualize:

```bash
git pull
npm install
```

## 3. Rodar os testes automáticos

```bash
npm test
```

O esperado é terminar com todos os arquivos e testes como `passed` (o robô de testes da
expedição também tem testes rápidos aqui: navegação, esquiva e travamento). Esses testes conferem os
dados (incluindo os mapas), as fórmulas, o combate, as expedições (movimento, perseguição,
golpes, ondas, fim do tempo, bolsa e bônus), as ações, os pactos, os amuletos, a Rebrota e o
juazeiro, o progresso offline, o
salvamento (incluindo a abertura de salvamentos da versão anterior), a tela do jogo, o painel
de debug e as regras de arquitetura (pastas, importações, pureza do domínio e proibição de
`any`). `tests/invariants.test.ts` junta num lugar só as regras de economia e de Promessas que
nunca podem quebrar (bolsa nunca perdida, garantia, bônus, Raízes, recorde, Rebrota e clareira
parada durante a expedição). Se um teste dele falhar, alguma mudança quebrou uma regra do jogo.

Para conferir que uma arrumação não mudou o jogo, rode o robô com a mesma seed antes e depois e
compare o resumo, que tem que sair idêntico:

```bash
npm run robo -- --minutos 20 --partidas 10 --sem-arquivos
```

Dois comandos extras, que também devem terminar sem erro:

```bash
npm run typecheck
npm run lint
```

## 4. Abrir o jogo

```bash
npm run dev
```

O terminal mostra um endereço, normalmente `http://localhost:5173`. São duas telas, com o mesmo
salvamento:

- `http://localhost:5173/` abre o jogo: a clareira e, dela, as expedições.
- `http://localhost:5173/?debug` abre o painel de debug, com os números crus e os botões de teste.

Para jogar sem instalar nada, use o site: https://laps-f.github.io/idle/ (e
https://laps-f.github.io/idle/?debug). Ele é atualizado sozinho alguns minutos depois de cada
envio para o `main`. O salvamento do site é separado do salvamento do `localhost`.

Para ver a versão final, igual à do site, rode `npm run build` e depois `npm run preview` e
abra `http://localhost:4173/idle/`.

Para parar, volte ao terminal e aperte `Ctrl + C`.

## 5. Roteiro da expedição (protótipo)

Abra `http://localhost:5173/`, escolha um encantado e faça na ordem. Para começar do zero, use
"Apagar tudo".

O jogo desenha as próprias figuras no mapa, sem arquivo de imagem. Cada encantado e cada visagem tem
forma e cor próprias, pegada laranja é Rastro, pegada rosa é laço, e a porteirinha de papel é a volta para a
clareira. O nome das visagens e o do arquivo que pode entrar no lugar de cada desenho só aparecem com
`?ajustes` no endereço (lista em [SPRITES.md](SPRITES.md)).

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 1 | Clicar na Porteira, no canto da clareira | Abre uma tela inteira com a vista do mapa, "Beira da Mata" e "Brejo Escuro" para escolher, e "Partir". "Como é a saída" diz quem entra em campo primeiro, com quanta vida, e quem reveza com ele e com que tecla. |
| 2 | Escolher "Beira da Mata" e clicar em "Partir" | A clareira dá lugar ao mapa, que ocupa a janela. No alto, o sol num cordel, que anda até a porteira em 5 minutos. Embaixo à esquerda, a vida e o golpe especial. Quem está em campo aparece com a própria figura e um aro amarelo no chão, dentro de um círculo claro (o alcance do golpe). Nada no mapa tem nome de arquivo. |
| 2a | Trocar quem está em campo (teclas 1, 2 e 3) e comparar as figuras | Saci: gorro vermelho, uma perna só e o redemoinho no pé. Curupira: cabelo de fogo e pés para trás. Iara: cabelo comprido e cauda. Caipora: montada no caititu, com lança. Boitatá: cobra de fogo. O golpe comum sai na cor de quem bate. |
| 2b | Olhar as visagens sem ler nada | Neblina: lençol claro que flutua. Vulto: sombra roxa curvada, de olhos amarelos. Assombro (no Brejo): monte de lama com taboas. Elas não têm mais nome nem nível escrito. Todas olham para o lado em que andam e balançam ao andar. Pausado, tudo para. |
| 3 | Apertar as setas ou W, A, S e D | A personagem anda nas quatro direções e na diagonal. Para ao encostar em árvore ou água. A página não rola. |
| 4 | Chegar perto das visagens | Elas vêm atrás de você, mais devagar do que você anda, e se empurram: ninguém fica em cima de ninguém. Encostando, batem: sobe um número vermelho, a personagem fica vermelha por um instante e a vida cai. A visagem que leva golpe seu clareia por um instante. Nenhuma tem barra de vida: com 40% da vida ou menos, abrem cinco talhos no corpo dela. O golpe crítico sobe em tinta, num estouro de papel. |
| 5 | Deixar uma visagem dentro do círculo | De tempos em tempos sai um projétil na direção da visagem. Ao acertar, sobe o número do dano. A visagem derrotada some. A conta da bolsa aparece de 10 em 10. |
| 6 | Com o Saci, chegar perto de visagens e apertar espaço | Redemoinho: um anel azul abre em volta, as visagens perto são empurradas para longe (sobe o dano), e a personagem fica meio apagada por 1 segundo, sem levar golpe nesse tempo. A medalha do golpe esvazia e enche de novo em 6 segundos. |
| 6a | Na Porteira, abrir "Como é a saída" | Mostra o golpe especial de quem sai, o que ele faz e a recarga. Passando o mouse em cada rosto de "Entra primeiro" aparece o golpe daquele encantado. Na mata, os detalhes (P) mostram o golpe também. |
| 6b | Sair com o Curupira, deixar visagens se aproximarem e apertar espaço | Pés virados: as visagens perto ganham um "?" e passam 3 segundos passeando, sem perseguir nem bater. Recarga de 6 segundos. |
| 6c | Sair com a Iara, levar uns golpes e apertar espaço | Canto da Iara: sobe um número verde e a vida volta 25% da máxima, sem passar dela. Recarga de 10 segundos. |
| 6d | Sair com a Caipora, apertar espaço com visagens perto | Assobio: as visagens perto ficam azuladas e andam bem mais devagar por 4 segundos. Se alguém ainda precisa de Rastro, surge uma pegada no mapa. Recarga de 8 segundos. |
| 6e | Sair com o Boitatá, andar para um lado e apertar espaço | Rastro de fogo: sai o projétil azul para o lado em que você andou, atravessa as visagens, e as acertadas ficam alaranjadas embaixo e perdem vida por 3 segundos. Recarga de 6 segundos. |
| 7 | Voltar da expedição e olhar as Patacas | Durante a partida elas não subiram: a clareira fica parada enquanto a comitiva está fora. |
| 8 | Ficar 1 ou 2 minutos | Chegam mais visagens, mais rápido, e o nível delas sobe a cada 30 segundos (o número só aparece com `?ajustes`). Cada encostada tira uma parte maior da vida. |
| 8a | Voltar, comprar melhorias ou subir o nível do encantado e olhar a Porteira de novo | O nível em "Visagens nível N" sobe junto com a força média de quem sai (a comitiva inteira). O Brejo Escuro fica sempre 1 nível acima da Beira da Mata. Na expedição, uma visagem comum continua aguentando uns 3 golpes. |
| 8b | Com uma comitiva forte e sem recorde no mapa, olhar os botões "Promessa" (para subir o nível sem esperar, `?ajustes`, "Nível do primeiro da comitiva") | Aparecem todas as Promessas até 2 níveis abaixo de "seu nível", e o seletor abre na maior. Com nível 32: Beira até a 9, Brejo até a 7. Nas que ficam mais de 4 níveis abaixo, a linha diz "só 0,1 Raiz, por estar muito abaixo da sua força". Nas outras, "N Raízes guardadas para a próxima Rebrota". Do recorde para baixo, "Só rende Raízes acima do seu recorde." |
| 8c | Partir, ficar longe das visagens e reparar em quem vem atrás de você | No começo, só vem quem está a até 9 ladrilhos (quase a borda da tela). As mais longe passeiam. Essa distância cresce aos poucos: aos 2 minutos, 17 ladrilhos; aos 4, 25, quase o mapa todo. Parar num canto deixa de ser seguro. |
| 9 | Voltar pela porteira de papel, "← Clareira" (ou por P, "Voltar com a bolsa") | A clareira volta e abre a janela "De volta à clareira", com as visagens da bolsa, as Patacas, o XP e o que caiu. A janela compara com a clareira: numa expedição comum, a bolsa costuma render de 2 a 3 vezes o que a clareira renderia no mesmo tempo. |
| 9b | Na Porteira, escolher um mapa e ler "Pegadas", em "Como é a saída" | De dia aparece "Caipora (faltam 3)". À noite aparece também o Boitatá. Depois vem "depois, de laço, para quem estiver em campo ao pegar". Fechados os dois pactos, só "de laço". |
| 9c | Partir e esperar uns 10 segundos | Surge a marca de um pé, laranja, escrita "Pegada: Caipora", longe da personagem. A cada uns 20 segundos surge outra, no máximo 2 no chão. Às vezes uma visagem derrotada deixa uma pegada onde caiu. |
| 9d | Passar por cima da pegada | Sobe "+1 Rastro", a pegada some e "Rastros" no painel de cima e em "Rastros na bolsa" sobe 1. Na volta, a janela mostra os Rastros e a página do encantado, na Fogueira, soma, sem passar do que o pacto pede. |
| 9j | Com dois ou mais na comitiva, clicar num rosto em "Entra primeiro", na Porteira | O rosto fica cheio de tinta, e é ele que aparece no mapa ao partir. Com um só na comitiva, os rostos não aparecem. |
| 9k | Com três na comitiva, partir e olhar embaixo, à esquerda | Os três rostos, na ordem das teclas. Quem está em campo fica maior, em amarelo. Os outros dois mostram a vida, e uma estrela quando o golpe especial está pronto. Embaixo, o coração e a vida de quem está em campo; ao lado, a medalha do golpe, que enche de tinta e ganha dentes quando fica pronta. |
| 9l | Apertar 2 (ou 2 do teclado numérico) | Quem estava na posição 2 entra em campo: o nome aparece embaixo da figura por 1,5 segundo, a vida embaixo à esquerda passa a ser a dele, o golpe especial é o dele e um anel azul pequeno abre em volta. Os rostos de quem espera ficam apagados por 3 segundos. Apertar 1 logo depois não faz nada. |
| 9m | Usar o golpe especial, trocar e esperar | A estrela volta ao rosto de quem saiu de campo quando o golpe dele fica pronto. Logo depois da troca, os rostos de quem espera ficam apagados por 3 segundos. |
| 9n | Deixar quem está em campo cair | Sobe "Caiu!" em vermelho, o rosto dele fica apagado e riscado, e o próximo entra sozinho, meio apagado por 1 segundo (sem levar golpe). A tecla de quem caiu não faz mais nada. |
| 9o | Deixar todos caírem | Só quando o último cai abre "A comitiva te trouxe de volta", com "Todos caíram depois de...". |
| 9p | Voltar pela passagem depois que alguém caiu | A janela da volta mostra a linha "Caíram no caminho" com o nome. |
| 9q | Partir e derrotar 2 visagens | O mapa para e abre "Uma bênção", com três folhas penduradas num varal (tecla, desenho, nome, uma frase curta, o número grande e uma marca por vez já escolhida). O tempo que falta não anda enquanto a escolha está aberta. |
| 9r | Apertar 1, 2 ou 3 (ou clicar num cartão) | A escolha some e o jogo continua. A tecla não troca quem está em campo. Os detalhes (P) mostram a bênção no varal e "3" na vaga da próxima. Cada bênção seguinte pede uma visagem a mais (2, 3, 4, 5...). |
| 9s | Com a escolha aberta, apertar P | A escolha some e entram os detalhes. As teclas 1, 2 e 3 trocam de quem a folha fala, e não escolhem nada. P de novo, e a escolha volta. |
| 9t | Escolher "Olho comprido" | O círculo claro em volta da personagem (o alcance do golpe comum) fica maior. |
| 9u | Escolher "Dois caminhos" com duas visagens no círculo | O golpe comum sai em dois projéteis, um em cada visagem. |
| 9v | Sair com três na comitiva e esperar uma bênção de encantado (por exemplo, "Voz do rio", da Iara) | A carta tem o rosto dela e "Só para: Iara". As da comitiva não dizem para quem são. Escolhida, o Canto da Iara cura mais e recarrega mais rápido, mesmo que outro estivesse em campo na hora da escolha. Bênção de quem caiu não aparece mais. |
| 9w | Voltar depois de escolher bênçãos | A janela da volta mostra a linha "Bênçãos", com quantas vezes cada uma foi escolhida. |
| 9x | Partir depois que as pegadas de pacto acabarem (ou com os pactos fechados) | Surgem pegadas rosa escritas "Laço". Passar por cima mostra "+1 laço: Saci" (o nome de quem está em campo) e os detalhes contam "1 laço: Saci". |
| 9y | Trocar para outro encantado (tecla 2) e pegar uma pegada de laço | O Rastro de laço vai para quem entrou em campo, não para quem estava antes. |
| 9z | Voltar para a clareira | Em "Ver tudo", a volta mostra "Rastros de laço: Saci +N" e, se subiu, "(subiu para o nível 1, Conhecido)". Na Fogueira, a página do Saci tem "Saber mais", que mostra o nível, a barra até o próximo, os bônus e a quadra do marco. |
| 9aa | Chegar perto de uma Visagem da Neblina | Dela sobra só o contorno claro, e ela não bate. Na mesma hora surge no chão, a 2 ou 3 ladrilhos de você, uma cova de terra com dois olhos fechados, ligada a ela por um fio. A terra enche, e os talhos em volta chegam perto. Na metade do aviso, os talhos crescem e os olhos abrem: ela já vem. Andando, a cova fica onde nasceu. Com várias sumindo, cada uma tem a sua. A cova fica por baixo de todas as figuras, e não tem vermelho. |
| 9aa2 | Com `?ajustes`, juntar várias visagens num canto | De nomes que se cobririam, aparece um só, e ele não pisca nem fica trocando de visagem. Separadas, o nome que faltava volta depois de 1,5 segundo. O nome do Corpo-Seco aparece sempre, também sem `?ajustes`, e sem nível. |
| 9ab | Chegar perto de um Vulto da Capoeira | Ele para com um "!" em cima, e o chão ganha talhos em cor de terra na sua direção, até onde a investida vai parar (antes de árvore e água). O risco acompanha você, por baixo das figuras. Na metade do aviso os talhos crescem e se encontram no meio, e o par mais perto de você fica vermelho: ele já vem. Saindo do caminho durante o aviso, ele erra. |
| 9ac | Andar perto de um Assombro do Brejo | Ele deixa poças de lama escura no chão, com um brilho molhado. Dentro delas você anda bem mais devagar. A lama não cobre árvore nem água. As poças secam em uns 6 segundos. |
| 9ad | Aguentar até os 4 minutos | A caveira pendurada no cordel do alto marca a hora dele. Nos últimos 10 segundos ela cresce e embaixo aparece só o número. Faltando 6, as visagens fogem, sem "?" em cima, e o chão perde a cor aos poucos. Aos 4 minutos aparece "Corpo-Seco chegou!" e um esqueleto bem maior, com o nome em cima. No lugar do cordel ficam a cabeça e a vida dele, e seis blocos: cada um é 10 segundos até ele ir embora. O número só aparece nos últimos 10. |
| 9ad1 | No Duelo, chegar perto dele | Uma roda de lâminas aparece no chão em volta dele e escurece como ponteiro. Na metade do aviso ela fecha o anel, com vermelho nas pontas. Dentro dela o golpe pega. Da Promessa 1 em diante, três raízes acendem por fora, no caminho de quem foge reto. Tudo por baixo das figuras. |
| 9ad3 | No Duelo, ficar a 3 a 6 ladrilhos | Ele para com "!", e a linha no chão mira à sua frente. Quando trava, os talhos se cruzam, e o par vermelho aparece perto de você, sempre dentro da tela. |
| 9ad4 | Da Promessa 1 em diante, ficar longe dele | Três raízes nascem uma depois da outra, no seu caminho. São galhos que crescem do meio. Já vindo, eles se dobram e as pontas ficam vermelhas. |
| 9ad5 | Fazer a investida dele bater numa árvore de dentro do mapa, depois de 2 ladrilhos de corrida | Ele tomba para a frente, com "Tonto!" em cima e cinco marcas que se apagam em 2,5 segundos. Seus golpes tiram mais. |
| 9ad6 | Deixar o Duelo chegar aos últimos 10 segundos | "Ele vai embora em 10 s." aparece uma vez embaixo de você (em cima, se ele estiver embaixo), por 1,5 segundo. Com um golpe avisado, espera ele bater. No zero ele some, e o painel diz "Ele voltou para a terra. Fica para a próxima." |
| 9ad7 | Com `?ajustes`, abrir "Ajustes" depois do Duelo | "Golpes do Corpo-Seco que acertaram: N de M", e a conta de cada golpe. Continua lá depois da volta. |
| 9ad2 | Com o Corpo-Seco no mapa, fugir até ele sair da tela | Uma seta na borda da tela aponta para ele, com "Corpo-Seco" e a distância em ladrilhos. Quando ele volta para a tela, a seta some. |
| 9ae | Vencer o Corpo-Seco | Aparece "Corpo-Seco vencido!" no mapa e no painel. Na volta, a janela mostra "Chefe vencido: Corpo-Seco", "As que fugiram caíram junto: +12% na bolsa" e, entre os amuletos encontrados, pelo menos um. |
| 9e | Na Porteira, abrir "Preparo: nenhum" sem Oferendas | Os três preparos aparecem apagados, com o custo e quanto você tem ("Custa 3 Mel silvestre (você tem 0)"). |
| 9f | Juntar 3 de mel silvestre, clicar em "Favo no toco" e partir | A linha passa a dizer "Preparo: Favo no toco". Ao partir, o mel cai 3, chegam mais visagens e mais depressa, e os detalhes mostram "Preparo: Favo no toco". A volta também mostra o preparo, em "Ver tudo". |
| 9g | Partir com "Trilha de cipó" (3 de cipó) | As pegadas surgem duas vezes mais rápido (a primeira uns 5 segundos depois de partir). |
| 9h | Partir com "Brasa no bornal" (1 brasa viva, do Corpo-Seco ou do Brejo Escuro) | O golpe especial tira o dobro (no empurrão do Saci e na labareda do Boitatá) e a barra dele enche um terço mais rápido (com o Saci, em 4 segundos em vez de 6). |
| 9i | Escolher um preparo e clicar nele de novo | A escolha é desfeita e partir não gasta nada. |
| 9a | Fazer algumas expedições no Brejo Escuro | De vez em quando a bolsa traz brasa viva, que antes só o Corpo-Seco da clareira deixava. Os amuletos caem com mais frequência que na Beira da Mata. |
| 10 | Partir de novo e deixar a vida de todos zerar | Abre "A comitiva te trouxe de volta". A bolsa vem inteira, sem bônus. |
| 11 | Aguentar os 5 minutos | Abre "Expedição completa", com a linha "Visagens de bônus" (o mesmo número de visagens da bolsa, ou seja, o dobro). A comparação com a clareira costuma passar de 3 vezes. |
| 11a | Sair com três na comitiva e voltar | Cada visagem da bolsa rende 2,5 vezes o que renderia saindo sozinho (75% a mais por encantado a mais), porque na clareira os três batem juntos. |
| 12 | Recarregar a página no meio de uma expedição | A clareira abre com "Expedição interrompida" e a bolsa entregue. |
| 12a | Partir, trocar para outra aba por uns segundos e voltar | Os detalhes estão abertos por cima do mapa. O tempo, a vida, as visagens e as Patacas não mudaram enquanto você estava fora (a clareira também fica parada). |
| 12b | Com os detalhes abertos, apertar setas, W, A, S, D, espaço, 1, 2 e 3 | Nada continua. 1, 2 e 3 trocam de quem a folha fala. Só P, Esc e "Continuar" voltam à partida. |
| 12c | Clicar em outra janela do computador e voltar | Os mesmos detalhes, abertos. |
| 12d | Apertar P ou Esc, ou clicar no botão de pausa | Para na hora e abre os detalhes. P ou Esc de novo, e a partida continua. |
| 12e | Pausar, deixar a aba escondida por mais de 2 minutos e voltar | A expedição continua lá, pausada, com a bolsa. A ausência não rende nada na clareira, e não aparece janela de boas-vindas. |
| 12f | Partir, ficar uns 30 segundos sem fazer nada e voltar | Na janela da volta aparece "Na clareira, esse tempo renderia N Patacas" e a linha "Garantia da clareira", completando até esse valor. |
| 12g | Fazer uma expedição boa (muitas visagens) e voltar | A janela diz "A expedição rendeu 1,8 vez isso" (ou "2,5 vezes", "3 vezes"), sem linha de garantia. |
| 12h | Recarregar a página no meio de uma expedição | Além de "Expedição interrompida", a garantia vale pelo tempo que a expedição andou, e a ausência depois da recarga rende na clareira, como sempre. |

### Viradas da mata

Aos 0:40, 1:30, 2:20 e 3:10 o galo canta e, 6 segundos depois, chega uma virada, que dura 20 segundos. Elas saem
em ordem sorteada, sem repetir, então uma partida mostra quatro (três na Promessa 4, e duas da 5 em diante, porque o
Corpo-Seco chega antes). Para não esperar, abra com `?ajustes` e, no
grupo "Expedição: viradas da mata", mude "Hora do 1º galo (s)" para 5, a do 2º para 35, a do 3º para 65 e a do 4º
para 95 antes de partir. Saiu outra virada que não a que você quer ver? Volte e parta de novo.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| V1 | Esperar a primeira hora | O galo canta: três notas curtas e uma comprida. O mapa escurece de leve, as visagens ganham "?" e param de perseguir, e nada novo nasce. O nome da virada aparece grande por uns 2 segundos, com a figura de quem vem. Se você estiver no alto da tela, o nome aparece embaixo. |
| V2 | Esperar uma virada olhando o mapa | No respiro, o nome dela aparece no alto do mapa. Não há mais a linha "Mata: calma": sem virada, nada. |
| V3 | **Estouro**: esperar o fim do respiro | Uma fila de Vultos aparece numa beira da tela. O chão na frente deles fica pisado e riscado, e escurece em 1 segundo. Na metade, os talhos se fecham. Depois eles correm juntos. Atrás de árvore e de água a faixa tem um recorte: ali eles não passam. O som é o de muitos pés, cada vez mais rápido. Com o mapa já cheio de visagens, a fila vem menor, mas nunca com menos de 5. |
| V4 | **Cerração**: olhar em volta | A névoa fecha pelas beiras em 2 segundos, com som de sopro. Perto de você, até o alcance do golpe, tudo continua limpo. As Neblinas somem juntas, três vezes, e o chão mostra até 5 covas, que enchem de terra: saia delas. As covas, os riscos de investida, quem investe e o Corpo-Seco aparecem por cima da névoa. |
| V5 | **Atoleiro**: andar pelo mapa | Chegam Assombros, com som de lama borbulhando, e o chão se enche de poças, até 14. Elas se separam da grama, da trilha e da água só de olhar. |
| V6 | **Mula sem cabeça**: ficar onde está e olhar a faixa | Uma faixa de 3 ladrilhos de chão pisado, com dentes nas beiras, acende em cima de você. A Mula espera na beira da tela, com "!", batendo os cascos cada vez mais rápido. Os talhos apontam para onde ela vai, e a terra escurece. Na metade, os dentes crescem e ficam vermelhos. Depois ela sai. |
| V7 | Sair da faixa e deixar as visagens nela | A Mula atravessa correndo, com fogo no lugar da cabeça, e o chão queima atrás dela. As visagens da faixa perdem mais da metade da vida. São três passadas, e a faixa pode vir deitada ou em pé. |
| V7a | Olhar o chão logo que uma virada chega (menos na Botija) | Dois tocos acendem, com dois sininhos. Cada um tem uma roda verde-clara em volta e o prêmio flutuando em cima: um coração com cruz (vida) ou uma estrela com fita (bênção). Fora da tela, uma medalha na borda mostra o mesmo símbolo. |
| V7b | Ficar dentro da roda de um toco, sair e voltar | Um aro verde enche em volta, sobem faíscas e o prêmio cresce. A roda é larga, com uns 5 ladrilhos de ponta a ponta: ande em volta dentro dela para desviar, e o aro continua enchendo. Saindo, ele fica onde estava. São 3 segundos somados. Cheio, o toco brilha com uma escadinha de notas, paga o prêmio, e o outro some. Sem ninguém encher, os dois somem quietos no fim da virada. |
| V7c | Olhar um toco quando uma faixa vermelha ou uma marca de Neblina cai em cima dele | O vermelho aparece inteiro, por cima do verde. |
| V7d | **Botija**: correr atrás | Um pote numa luz dourada foge de você aos pulinhos, com um rastro de faíscas. Fora da tela, a medalha com o pote mostra para onde. Encostou: brilho, som de moeda e uma escolha de bênção. Sem pegar em 20 segundos, a luz se apaga. |
| V8 | Apertar P no meio de uma virada | A faixa, as setas, a névoa e a Mula param. Continuando, seguem de onde estavam. Só o som que já tinha começado vai até o fim. |

### Visagens que contornam e tela cheia

| # | O que fazer | O que deve acontecer |
|---|---|---|
| P1 | Pôr um bloco de árvores ou a lagoa entre você e as visagens, e esperar parado | Elas dão a volta pelo lado mais curto e chegam. Nenhuma fica parada na quina. Sem nada no meio, vêm em linha reta. |
| P2 | O mesmo com o Corpo-Seco, depois dos 4 minutos | Ele também dá a volta. |
| P3 | Ficar atrás de uma árvore quando um Vulto avisa com "!" | A investida continua reta e para na árvore. |
| P4 | Com uma comitiva forte, derrubar tudo o que aparecer nos primeiros minutos | A tela não fica vazia por mais de alguns segundos. As novas entram andando por uma beira, muitas vezes do lado para onde você vai. Nenhuma aparece do nada na sua frente por causa disso. |
| P5 | Derrubar tudo no meio de uma virada | Chegam mais visagens da virada: Neblinas na Cerração, Assombros no Atoleiro. No respiro do galo, ninguém chega. |

Dano contra chefes: com o Boitatá na comitiva, cada golpe no Corpo-Seco mostra 20% a mais que o mesmo golpe numa visagem
comum.

### Golpe de cada encantado

O Saci, o Curupira e a Iara são iniciais: escolha um em cada jogo novo. A Caipora e o Boitatá entram por pacto.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| G1 | Lutar com o Saci, com as visagens em fila | O redemoinho gira, atravessa a primeira e acerta mais uma atrás. |
| G2 | Fugir com o Curupira, com o bando atrás | A cada golpe saem duas meias-luas laranja: a grande no alvo e uma pequena para trás de quem anda. |
| G3 | Bater com a Iara no meio de um bando | A gota espirra: uma roda de água abre em volta do alvo, e quem está nela fica azul por um instante. |
| G4 | Bater com a Caipora com duas visagens próximas | O caititu corre até o alvo e depois pula, menor, para a outra. |
| G5 | Bater com o Boitatá | A bola de fogo deixa brasa no chão, e o alvo fica com labaredas por 2 segundos. |
| G6 | Trocar de encantado com um golpe no ar | O golpe continua com a forma de quem atirou. |
| G7 | Na Fogueira, abrir "Saber mais" de cada um e, na mata, os detalhes | Cada página tem uma linha "Na expedição: Pé de vento. ...". Os detalhes dizem o golpe comum e o especial de cada um: 1, 2 e 3 trocam de quem eles falam. |

### Diário de Expedições

| # | O que fazer | O que deve acontecer |
|---|---|---|
| D1 | Na Porteira de um jogo de antes, abrir "Últimas saídas" | O Diário abre no lugar do mapa e diz "Cada expedição que terminar aparece aqui." "Ver o mapa" fecha. Num jogo novo, a linha só aparece depois da primeira volta. |
| D2 | Partir, jogar um pouco e voltar pelo botão | Aparece "#1" com o mapa, a hora, "Voltou pela passagem em ...", quem saiu, visagens, bênçãos, se o chefe chegou, a bolsa, "A clareira teria rendido N", se a garantia pagou, os Rastros e quem caiu. |
| D3 | Fazer mais expedições (cair, aguentar até o fim, recarregar no meio) | Cada uma vira uma linha nova, a mais nova em cima, com "Todos caíram", "Aguentou até o fim" ou "Interrompida". Aparecem as 10 mais recentes. |
| D4 | Clicar em "Baixar CSV" e abrir numa planilha | Uma linha por expedição, com as colunas `mapId`, `team`, `outcome`, `gold`, `clearingGold`, `guaranteeGold` e as outras. |
| D5 | Clicar em "Baixar JSON" e rodar `npm run robo -- --diario caminho/do/arquivo.json` | O terminal mostra o resumo das suas expedições, nas mesmas tabelas do robô, com "nível visagens − seu" preenchido e a seção "Medidas da partida" (nível de partida, trocas e especiais por minuto, pausas, ajuste e versão). Com dois arquivos (`--diario a.json,b.json`), cada arquivo vira um grupo. |
| D5b | Jogar uma expedição com `?ajustes` e um número mudado, baixar o JSON | A linha dessa expedição tem `"tuned": true`, e no `--diario` ela sai num grupo "com ajuste". |
| D6 | Exportar o jogo, apagar tudo e importar de novo | O diário volta junto. |

### Robô de testes (terminal)

```bash
npm run robo -- --partidas 5
```

O terminal mostra uma linha por grupo enquanto joga e, no fim, as três tabelas (desfecho, bolsa
perto da clareira e diagnóstico do robô). Em "falhas de IA" o esperado é "nenhuma", e em "tempo
empurrando parede", perto de 0%. Os arquivos ficam em `tools/robo/saida/`. Como ler cada coluna:
[ROBO_DE_TESTES.md](ROBO_DE_TESTES.md).

### Som

Os sons não usam arquivo: cada um é montado na hora pelo navegador. O navegador só deixa tocar
depois do primeiro clique ou tecla na página.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| S1 | Procurar o som na clareira e na mata | Na clareira: "Menu", "Configurações". Na mata: P, "Configurações". |
| S2 | Partir para uma expedição e lutar | Cada golpe faz um toque curto e baixo, com um timbre por encantado (vento no Saci, madeira no Curupira, pingo na Iara, patada na Caipora, brasa no Boitatá), o crítico é mais agudo, e cada visagem que cai faz um som que desce. Quando muitas caem juntas, o som não vira metralhadora. |
| S3 | Pegar uma pegada, apanhar de uma visagem, usar o golpe especial | Pegada de pacto: duas notas que sobem. Pegada de laço: três notas. Apanhar: um baque grave. Golpe especial: um sopro que sobe. |
| S4 | Encher a barra de bênção e esperar o chefe | Abrir a escolha toca um brilho. Pausar com P e continuar com a escolha aberta não toca de novo. Antes de investir, o Vulto faz dois bips. O Corpo-Seco chega com um ronco grave; vencido, toca quatro notas que sobem. |
| S4a | Ouvir as viradas da mata (veja "Viradas da mata", acima) | O galo, e depois um som por virada: muitos pés no Estouro, sopro na Cerração, lama no Atoleiro, fogo pegando e cascos que aceleram na Mula, um brilho que passa duas vezes na Botija. Nenhum mais alto que o ronco do Corpo-Seco. Com uma virada no mapa, os dois bips do Vulto ficam mais baixos e mais raros. |
| S4b | Encher um toco, deixar outro apagar, pegar a Botija | Aceso: dois sininhos. Pago: escadinha que sobe até uma nota comprida. Apagado: um sopro que cai, quase nada. Botija pega: o pote abre, duas moedas e uma escadinha mais aguda. Perdida: três notas que descem. O som da cura e o da bênção não tocam por cima. |
| S5 | Voltar da expedição | A janela da volta abre com três notas. |
| S6 | Ficar na clareira | Golpes e quedas da clareira ficam em silêncio. Só tocam subir de nível, amuleto épico ou lendário que fica na mochila e a Rebrota. |
| S7 | Em Menu, "Configurações", clicar em "Desligado" e depois em "Ligado" | Desligado, a barra de volume fica apagada, no mesmo lugar, e nada mais toca. Ligado, volta. |
| S8 | Ligar de novo e baixar a barra até o fim | Nada toca. Subir a barra volta o som no volume escolhido. |
| S9 | Na expedição, abrir e fechar os detalhes e, sem clicar em mais nada, apertar setas, W, A, S, D, espaço, 1, 2, 3 e P | A personagem anda, o golpe especial sai, a troca acontece e a pausa funciona. Os detalhes não abrem de novo com o espaço. |
| S10 | Na expedição, arrastar a barra de volume e repetir as teclas do S9 | O mesmo. As setas andam com a personagem e o volume fica onde estava. |
| S11 | Na clareira, ir até o som com Tab, apertar espaço no botão e as setas na barra | O espaço liga e desliga o som e as setas mudam o volume. |

### Ajustes de teste

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 12z | Abrir o jogo sem nada no endereço | O cabeçalho não tem o botão "Ajustes". |
| 12zz | Partir numa expedição sem nada no endereço e, depois, com `?ajustes` | Sem `?ajustes`, o mapa não tem nome de visagem nem de arquivo, e não há nada além dos sinais. Com ele, cada desenho mostra o arquivo (`tree.png`, `saci.png`), as visagens mostram nome e nível, e no canto aparecem "Ajustes" e "Imagens que faltam". |
| 13 | Abrir com `?ajustes` no endereço e clicar em "Ajustes", no alto | Abre "Ajustes de teste", com os atalhos em cima, a busca e os grupos de números. |
| 14 | Buscar "vida", mudar "Vida base no nível 1" para 300 e apertar Enter | O nome fica em negrito, aparece "código: 100" e o botão "Voltar". O botão do cabeçalho vira "Ajustes (1)" e "Como é a saída", na Porteira, passa a dizer "com 300 de vida". Embaixo aparece "src/data/balance.ts, playerBaseHp: 100 -> 300". |
| 15 | Mudar "Nível do primeiro da comitiva" para 10 | O encantado passa ao nível 10 na hora (veja na página dele, na Fogueira). |
| 16 | Recarregar a página (ainda com `?ajustes`) | O botão continua "Ajustes (1)": a mudança ficou guardada no navegador. Sem `?ajustes`, o botão some e a vida volta ao valor do código. |
| 17 | Abrir "Ajustes" durante uma expedição e mudar "Encostada no nível de partida" das visagens | As visagens que nascem dali em diante batem com o dano novo. As setas e o W, A, S e D não movem a personagem enquanto você escreve no campo. |
| 18 | Clicar em "Desfazer tudo" | Todos os números voltam ao código e o botão volta a "Ajustes". |
| 19 | Clicar em "Fechar" (ou apertar Esc) | A janela fecha. |

## 6. Roteiro da clareira (combate por estágios)

Abra `http://localhost:5173/`. Faça na ordem. Cada linha diz o que fazer e o que deve acontecer.

Para começar do zero, use Menu, "Guardar o jogo", "Apagar tudo".

### Capa (tabela CA)

| # | O que fazer | O que deve acontecer |
|---|---|---|
| CA1 | Abrir a página sem jogo nenhum | A mata seca, o broto verde, "A mata está secando, e as lendas, sumindo." e três botões. Enter começa. |
| CA2 | Clicar em "Trazer um jogo" | Só o campo para colar a cópia. Exportar e apagar não aparecem. |
| CA3 | Escolher outra pessoa na tela seguinte | A quadra embaixo e o botão "Começar com" mudam. Só uma quadra por vez. |
| CA4 | Abrir a página com um jogo salvo | "Continuar", já em foco, com quem está na comitiva na frente. Da edição 2 em diante, "Edição N". |
| CA5 | Voltar depois de mais de 2 minutos fora | A capa diz "Enquanto você esteve fora: +N Patacas." "Ver tudo" abre a lista. Sem abrir, ela aparece depois de "Continuar". |
| CA6 | Ficar parado na capa por um minuto e continuar | As Patacas subiram como se a clareira estivesse aberta. Na capa os golpes não fazem som. |
| CA7 | Recarregar a página no meio de uma expedição | Primeiro a capa. "Expedição interrompida" aparece depois de "Continuar". |
| CA8 | Na clareira, Menu, "Capa" | Volta à capa, sem parar o jogo. |

### Jogo novo: os lugares nascem um a um (tabela AB)

Precisa de um jogo começado do zero nesta versão. Jogo de antes abre com tudo.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| AB1 | Começar um jogo novo | A clareira em tela cheia, com a luta no meio e, no pé, "Saci já está lutando. Visagem que cai deixa Patacas." Em volta, a lenha apagada, o broto e a porteira fechada. Nada se clica. |
| AB2 | Esperar 10 Patacas (uns 15 segundos) | À esquerda nasce a Venda, com o carimbo "Novo". A frase vira "Já dá para comprar. Abra a Venda." |
| AB3 | Clicar na Venda | Tela inteira, só com a Reza forte, grande. No pé, a luta continua batendo, com "Reza forte: Saci bate mais." As outras aparecem com 25, 40 e 60 Patacas ganhas ao todo. |
| AB4 | Esperar o primeiro chefe cair ou escapar | A porteira fechada abre, com o carimbo "Novo". Se a Venda ainda não foi aberta, ela espera até 60 segundos. |
| AB5 | Entrar na Porteira | O mapa da Beira, "Leve a bolsa. Ela sempre volta inteira." e "Partir". O resto está em "Como é a saída". |
| AB6 | Voltar da primeira expedição, com um amuleto | A volta em tela inteira. Depois, nasce uma coisa só: a Fogueira, com "Um amuleto! Vista em alguém, na Fogueira." Ela abre no baú. A próxima novidade espera um minuto na clareira, ou a volta seguinte. |
| AB7 | Voltar da segunda e da terceira | Uma novidade por volta, na ordem: a comitiva inteira na Fogueira, preparo, Brejo Escuro, Promessas. |
| AB8 | Recarregar a página | O que nasceu continua ali. |
| AB9 | Abrir um jogo salvo de antes desta versão, ou importar um | As quatro portas (o Juazeiro, só se já tinha acordado), sem frase e sem "Novo". |

### Lugares (LU)

| # | O que fazer | O que deve acontecer |
|---|---|---|
| LU1 | Num jogo adiantado, olhar a clareira | Tela cheia: a luta no meio e, em volta, Venda, Fogueira, Juazeiro e Porteira. No alto, só Patacas, dia ou noite e Menu. Nenhuma aba. |
| LU2 | Entrar em cada um e apertar Esc | A tela inteira é daquele lugar. Esc, ou "Voltar", leva à clareira, e o foco do teclado fica na porta dele. O Menu não abre junto. |
| LU3 | Entrar na Venda, na Fogueira e no Juazeiro e olhar o pé da tela | A faixa preta mostra as barras de ataque e a vida da visagem, andando. Na Porteira ela não existe. |
| LU4 | Andar só com Tab e Enter | A ordem é Menu, estágios, Venda, Juazeiro, Fogueira, Porteira. Dentro, o foco começa na ação principal. |
| LU5 | Olhar as portas de dia e à noite, sem passar o mouse | Aberta: papel claro com contorno e sombra dura, como peça solta. Fechada: da cor da mata, e não se clica. Com algo a fazer, carimbo: "Novo", "Pacto", "Vestir", "Rebrotar", "Fincar" ou "Gastar". Só uma por vez fica em tinta, num recorte amarelo, com dois saltos curtos. Entre dois "Novo", é o lugar de que a frase fala. À noite o papel escurece. |
| LU6 | Comprar tudo que dá, sair e juntar mais Patacas | A Venda não volta a chamar até a próxima expedição. |
| LU7 | Voltar de uma expedição | Tela inteira: quem saiu na frente entra pela porteira. Patacas e XP grandes, "Ver tudo" com o resto. Enter volta à clareira. |
| LU8 | Diminuir a janela para a largura de um celular | A luta em cima e as portas embaixo, de duas em duas. Dentro, uma lista com figura. Nada rola para o lado. |
| LU9 | Olhar a passagem de volta, no mapa e na Porteira | É a porteirinha de papel, e não um bloco colorido. |
| LU10 | Na clareira, abrir o Menu | Ele cobre as portas. |
| LU11 | Na Fogueira, só com o teclado, apertar "Abrir", "Vestir em" e "Ver a comitiva" | O foco azul passa sempre para outro botão da folha, e não some. |
| LU12 | Passar o mouse em "Avançar sozinho", ou abrir "Como jogar" | Uma frase diz o que muda ligado e desligado. |
| LU13 | Olhar a luta por uns segundos | O dano sobe à esquerda da visagem, e as Patacas à direita. |
| LU14 | Com o chefe em campo, entrar em cada lugar | A faixa diz "Escapa em N s". Na Porteira, o aviso fica embaixo do desenho. |
| LU15 | Em 1024 de largura, com texto grande, olhar a clareira, o Juazeiro e "Saber mais", na Fogueira | As portas não tocam as barras de ataque, nenhum "Fincar" sai cortado e os números do encantado aparecem inteiros, rolando a folha. |
| LU16 | Em 390 de largura, com muitas Patacas e texto grande, abrir o Menu | O botão está inteiro na tela. |
| LU17 | No meio de cada botão do Menu, clicar com o mouse, em 1366, 1024 e 390 | Abre a página dele, e nunca um lugar. |
| LU18 | No baú com muitos amuletos, clicar em "Vestir em Saci" | O Saci continua na tela, com o amuleto embaixo do nome. O baú diz quantos há, os melhores vêm primeiro e "Há mais embaixo" desce a lista. |
| LU19 | Com um pacto pronto, entrar na Fogueira e sair sem fechar | O carimbo "Pacto" some da porta, também depois de recarregar. |

### Mata limpa (tabela MA)

Em 1366 por 768 e em 1920 por 1080, com `npm run build` e `npm run preview`.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| MA1 | Num navegador sem nada guardado, partir | O mapa ocupa a janela, sem cabeçalho e sem coluna. O que sobra é folha de papel escura. Os sinais não têm palavra. |
| MA2 | Mudar o tamanho da janela, ou o zoom do navegador | O mapa cresce ou encolhe inteiro, sem cortar, sem barra de rolagem e sem embaçar. |
| MA3 | Na primeira partida, olhar embaixo à direita | "Andar" e, com mais de uma pessoa, "Trocar". Andando 1,5 segundo, "Andar" vira "Detalhes", que sai em 10. Perto de uma visagem entra "Golpe especial", que sai quando você usa, ou em 20 segundos. |
| MA4 | Jogar a segunda e a terceira partida | O que você já usou não volta. Depois de 5 partidas, nada aparece. |
| MA5 | Em Configurações, "Teclas na mata: Sempre" e depois "Nunca" | "Sempre" mostra as linhas em toda partida. "Nunca", em nenhuma. Exportar a cópia do jogo não leva essa escolha. |
| MA6 | Batendo com o espaço sem parar, deixar encher a bênção | A carta não é escolhida. Solte, espere um instante, e o espaço escolhe a que está em foco. Tab muda o foco. 1, 2, 3, Enter e clique valem na hora. |
| MA7 | O mesmo ao abrir os detalhes | O espaço não aperta "Continuar" até ser solto e passar 0,6 segundo. |
| MA8 | Juntar 10 visagens, pegar um Rastro ou um prêmio | Embaixo da pausa, a conta da bolsa aparece por 1,5 segundo. |
| MA9 | Ficar com pouca vida | O coração racha, balança e mostra quanto resta. |
| MA10 | Andar até o canto de baixo do mapa | O sinal que está em cima de você fica quase transparente, e volta quando você sai. |
| MA11 | Em Configurações, "Texto grande" e "Movimento: Reduzido" | Os sinais crescem. Nada balança nem salta, e os números continuam aparecendo. |
| MA12 | Com três na comitiva, subir até o alto da Beira | A porteira aparece inteira: os rostos 2 e 3, em cima dela, ficam quase transparentes. O mesmo com um toco no canto de baixo. |
| MA13 | Com 3 bênçãos ou mais, apertar P | Dá para ler o nome de cada uma. Com 5 ou mais há um segundo varal. Com 10 ou mais são três. Os botões do pé estão sempre à vista: em janela baixa, só o miolo rola, também com as setas, e uma sombra com uma seta avisa que há mais. |
| MA14 | Voltar da mata e apertar Enter, segurando um pouco | A janela fecha e o foco fica numa porta: a que chama ou a Porteira. A pessoa não entra nela. |
| MA15 | Segurar o 2 enquanto a barra de bênção enche | A escolha abre e nada é escolhido. Soltando e apertando de novo, escolhe. |
| MA16 | Com um leitor de tela, esperar uma virada | Ele diz "Mata: vem aí Cerração." e depois "Mata: agora, Cerração." |

### Menu e Configurações (tabela ME)

| # | O que fazer | O que deve acontecer |
|---|---|---|
| ME1 | Na clareira, clicar em "Menu" ou apertar Esc | Abre uma folha à esquerda, com "Continuar" em foco. A luta segue atrás. Esc fecha. |
| ME2 | Na mata, procurar o Menu | Não há. P ou Esc abre os detalhes, que têm Configurações, "Como jogar" e "Voltar com a bolsa". |
| ME3 | Configurações, "Tamanho do texto: Grande" | Tudo cresce, menos o texto desenhado dentro do mapa. |
| ME4 | Configurações, "Movimento: Reduzido" | Na clareira, números não sobem mais e a figura não dá tranco. O mapa ainda não muda. |
| ME5 | Configurações, "Avisos fortes: Sim", e entrar na mata | Os riscos no chão ficam quase pretos e mais grossos, e o aviso soa mais alto. |
| ME6 | Configurações, "Tela cheia: Abrir" | O navegador some. Esc sai da tela cheia, e é do navegador. |
| ME7 | Num jogo novo, "Abrir todos os lugares: Sim" | As quatro portas aparecem, sem frase. |
| ME9 | Só com o teclado, com o Menu ou uma janela aberta, apertar Tab várias vezes | O foco dá a volta dentro da janela. |
| ME10 | Na janela da volta, apertar espaço e depois Enter | O espaço não faz nada. O Enter fecha. |
| ME8 | Recarregar a página | As escolhas continuam. Exportar o jogo não leva nenhuma delas. |

### Começo e arena

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 1 | Abrir a página com o jogo zerado e clicar em "Começar" | Depois da capa vem "Quem começa com você?", em tela cheia, com Saci, Curupira e Iara. Esc volta à capa. |
| 2 | Clicar em "Começar com Saci" | Aparece a clareira. No centro, a capa verde com uma visagem, "Mata Atlântica" e "Estágio 1". |
| 3 | Olhar a barra do Saci, embaixo da capa | Ela enche de forma contínua, sem pulos, e recomeça a cada golpe. |
| 4 | Olhar a capa por uns 10 segundos | A cada golpe o inimigo dá um tranco, um número sobe e a barra de vida cai. Quando ele cai, sobe "+N Patacas", entra outro inimigo e aparece uma linha em "O que aconteceu". |
| 5 | Olhar o cabeçalho | As Patacas sobem a cada derrota. As Oferendas (mel, cipó, brasa) sobem de vez em quando. |
| 6 | Esperar a décima visagem (cerca de 40 segundos) | Os dez quadradinhos ficam cheios e entra o "Corpo-Seco", com a contagem "N s para o chefe escapar". Vencendo, a linha em cima da figura passa para o estágio 2. |

### Venda e estágios

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 7 | Entrar na Venda sem Patacas suficientes | Os botões de compra ficam apagados. |
| 8 | Juntar 10 Patacas, com a Venda aberta | O botão "Comprar por 10" acende, cheio de tinta: é a mais barata. |
| 9 | Clicar em "Comprar por 10" | A Reza forte vai para o nível 1, o botão passa a mostrar 12 e as Patacas embaixo do nome da Venda caem 10. Na faixa do pé, a visagem cai mais depressa. |
| 10 | Na clareira, embaixo dos quadradinhos, clicar em "Voltar um estágio" | O jogo volta um estágio. "Próximo" e "Mais alto" aparecem e levam de volta. No estágio 1 o botão não existe. |
| 11 | Desmarcar "Avançar sozinho" e esperar 10 visagens | O chefe não aparece sozinho e o botão "Chamar o chefe" acende. Clicando, o chefe entra. Depois, marque de novo. |

### Fogueira: comitiva, pactos e laços

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 12 | Na Fogueira, clicar em Caipora e em Boitatá, em "Ainda na mata" | A página de cada um tem a figura, como joga, a quadra e o que o pacto pede. O do Boitatá mostra "Só fecha de noite". |
| 13 | Juntar 3 Rastros e 5 de mel silvestre. O jeito rápido é uma expedição (pegadas no chão). Só na clareira leva uns 15 minutos. | A Fogueira ganha o carimbo "Pacto" e abre já na página da Caipora, com "Fechar pacto" aceso. |
| 14 | Clicar em "Fechar pacto" | A Caipora passa para "Quem vai", e na clareira surge uma segunda barra de ataque. |
| 14a | Na Fogueira, abrir "Saber mais" de cada um e ler "Dom" | Cada encantado tem um dom: Saci "Ligeireza" (+10% de velocidade de ataque), Curupira "Dono da mata" (+15% de chance de Oferenda), Iara "Brilho do rio" (+15% de Patacas), Caipora "Faro de caça" (+15% de chance de Rastro), Boitatá "Fogo que guarda" (+20% de dano contra chefes). Quem está na comitiva mostra "Valendo agora". Quem está fora diz "Vale quando está na comitiva". |
| 14b | Com o Saci na comitiva, tirar e chamar de volta outro encantado e olhar o "a cada X s" do Saci | Tirar o Saci da comitiva deixa os outros um pouco mais lentos (o "a cada X s" sobe cerca de 10%). |
| 15 | Na página de um dos dois, clicar em "Deixar em casa" | Ele passa para "Quem ficou" e a barra dele some. O botão do outro fica apagado, porque a comitiva não pode ficar vazia. "Chamar para a comitiva" traz de volta. |
| 15a | Olhar a linha embaixo da página, na Fogueira | Para quem começou com o Curupira, aparece só a "Guarda da Mata", que acende com a Caipora. Para quem começou com o Saci ou a Iara, nenhuma acende, e a linha não aparece. |

### Salvamento

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 16 | Recarregar a página (F5) | O jogo volta igual: Patacas, estágio, comitiva e melhorias. |
| 17 | Abrir Menu, "Guardar o jogo", "Exportar cópia" e clicar em "Copiar código" | Abre uma janela com um código comprido e aparece "Código copiado." |
| 18 | Em "Guardar o jogo", clicar em "Trazer uma cópia", escrever `abc` e confirmar | Aparece uma mensagem de erro em vermelho e o jogo não muda. |
| 19 | Na mesma janela, colar o código copiado e clicar em "Trazer uma cópia" | A janela fecha e o jogo fica como estava na hora da exportação. |
| 20 | Em "Guardar o jogo", clicar em "Apagar tudo" e depois em "Cancelar" | Nada é apagado. |
| 21 | Clicar em "Apagar tudo", "Quero apagar" e "Apagar tudo agora" | Só no terceiro clique o jogo zera e volta para a escolha do encantado inicial. |

### Ausência, relógio e abas

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 22 | Com a comitiva lutando, fechar a aba, esperar 3 minutos e abrir de novo | Abre sozinha a janela "Que bom que você voltou", com o tempo fora, o tempo que rendeu (metade) e os ganhos. "Continuar" fecha. |
| 23 | Trocar de aba do navegador por 1 minuto e voltar | Não abre janela nenhuma, e as Patacas subiram como se a aba estivesse aberta. |
| 24 | Acompanhar o relógio no cabeçalho | A cada 12 minutos ele troca entre "Dia" e "Noite". A lua não aparece. À noite a capa escurece. |
| 25 | Abrir o mesmo endereço em uma segunda aba | A primeira aba mostra "O jogo está aberto em outra aba", com o botão de recarregar. A segunda roda normalmente. |
| 26 | Estreitar a janela do navegador (ou abrir no celular) | Os painéis empilham: arena em cima, depois comitiva e progresso. Nada sai para o lado. |

Para testar a ausência sem esperar, use o painel de debug: o botão "Simular 1 hora fora" faz o
mesmo cálculo e mostra o relatório lá.

### Amuletos

Amuleto cai de chefe em 6 de cada 10 vitórias, e de visagem comum bem de vez em quando. Para
não depender da sorte, os passos 28 a 34 usam o botão "Ganhar um amuleto" do painel de debug
(`/?debug`), que entrega um amuleto sorteado do mesmo jeito que o combate.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 27 | Na Fogueira, clicar em "Abrir", em "Baú dos amuletos", antes de achar qualquer um | Aparece "0 Cavacos", "No baú: 0 de 20" e o aviso de baú vazio. |
| 28 | No painel de debug, clicar 6 vezes em "Ganhar um amuleto" e voltar para o jogo | A Fogueira ganha o carimbo "Vestir" e abre no baú. Os 6 pendem de um barbante, do mais raro para o mais comum, cada um com figura, carimbo de raridade e bônus. |
| 29 | Clicar em "Vestir em Saci" em um amuleto de dano (Figa de guiné) | O amuleto passa para baixo do Saci, o carimbo da porta some e o "de dano a cada", em "Saber mais" na página dele, aumenta. |
| 30 | Clicar em "Vestir em Saci" em outro amuleto | O novo entra no lugar e o antigo volta para o baú. |
| 31 | Clicar em "Desmanchar: +N Cavacos" em um amuleto do baú | Ele some e os Cavacos, no pé da folha, sobem N. |
| 32 | Com Cavacos suficientes, clicar em "Entalhar por N Cavacos" | Os Cavacos caem N, o entalhe sobe 1, os bônus aumentam 10% do valor original e o próximo entalhe fica mais caro. Sem Cavacos, o botão fica apagado. |
| 33 | Clicar em "Guardar no baú" no amuleto vestido | Ele volta para o baú e o dano do Saci cai para o que era. |
| 34 | Escolher "Só os comuns" em "Desmanchar sozinho o que cair" e ganhar mais amuletos pelo painel de debug | Os comuns não entram no baú: viram Cavacos na hora. Os outros entram. Depois, volte para "Nunca". |
| 35 | Jogar até vencer alguns chefes | De vez em quando o pé da clareira mostra "Amuleto encontrado: (nome) (raridade)" e o baú ganha o amuleto. |
| 36 | Recarregar a página (F5) | Amuletos, quem veste, Cavacos e a escolha do desmanche automático continuam iguais. |
| 37 | Fechar a aba por alguns minutos (ou usar "Simular 1 hora fora" no painel de debug) | O relatório de volta mostra "Amuletos encontrados" e, se o baú encheu, "Cavacos de N amuletos desmanchados". |

Para conferir que um jogo salvo antes dos amuletos continua abrindo, não é preciso fazer nada
à mão: o teste "abre um salvamento da versão 1 sem perder nada e já na versão atual", de
`tests/store.test.ts`, faz isso a cada `npm test`.

### Rebrota e juazeiro

Chegar ao estágio 35 leva uns 25 minutos. Para não esperar, os passos 39 a 41 usam o painel de
debug para adiantar o jogo.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 38 | Começar um jogo novo e olhar o canto direito da clareira | Só um broto, que não se clica. |
| 39 | No painel de debug, clicar em "+10,00K Patacas" algumas vezes, comprar melhorias e usar "Simular 1 hora fora" até "Estágio máximo" passar de 35 | De volta ao jogo, o broto virou o Juazeiro, que abre com um clique. |
| 40 | Entrar no Juazeiro | Três galhos, cada um com o desenho dele e os nós. Embaixo do nome do lugar, as Raízes livres e a edição. No pé da folha, "+N Raízes, se rebrotar agora", o estágio da próxima Raiz, as Raízes por hora e "Rebrotar". |
| 41 | Clicar em "Rebrotar" e depois em "Agora não" | A janela mostra o que fica e o que volta ao começo. "Agora não" fecha sem mudar nada. Com 2,1 Raízes guardadas pelas Promessas, o pé da folha diz que só Raiz inteira entra, e a janela mostra "Sobra das Promessas: 0,1 Raiz" no que volta ao começo. |
| 42 | Clicar em "Rebrotar" e, na janela, em "Rebrotar" | A página vira e é carimbada "Edição 2", com as Raízes ganhas. O pé da clareira mostra "Edição 2 começou". "Começar a edição 2" fecha a janela. |
| 43 | Olhar o resto do jogo | O Juazeiro mostra "Edição 2" e as Raízes. O estágio volta a 1, Patacas e melhorias zeram e o Saci volta ao nível 1. Amuletos, Cavacos, Rastros e encantados conquistados continuam. |
| 44 | No Juazeiro, clicar em "Fincar 1" no "Cerne duro" | O nó passa a "1 de 10", as Raízes livres caem 1, as fincadas continuam iguais e o desenho do galho da Força escurece. O dano do Saci, na página dele, sobe. |
| 45 | Olhar o pé da folha, em "Rebrotar" | O botão fica apagado, e a frase diz em que estágio a próxima Rebrota libera: só conta o que passar do recorde. |
| 46 | No painel de debug, clicar em "+10 Raízes" e, no juazeiro, fincar a "Mão ligeira" | Aparece, no pé da folha, a chave "Comprar melhorias sozinho", já marcada. As melhorias passam a ser compradas sozinhas. Desmarcar para a compra. |
| 47 | Recarregar a página (F5) | Edição, Raízes, nós do juazeiro e a chave da compra automática continuam iguais. |

Um jogo salvo antes da Rebrota (versão 2) abre na edição 1, com tudo o que já tinha. O teste
"abre um salvamento da versão 2 sem perder nada", de `tests/store.test.ts`, confere isso.

## 7. Roteiro do painel de debug

Abra `http://localhost:5173/?debug`. O painel usa o mesmo jogo salvo da tela principal. Faça na
ordem. Cada linha diz o que fazer e o que deve acontecer.

### Laço e combate

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 1 | Abrir a página | Aparece o painel de debug. Em "Laço do jogo", a situação passa de "Medindo..." para "Rodando" e "Ticks no último segundo" fica perto de 10. |
| 2 | Olhar "Ticks desde que a página abriu" por alguns segundos | O número sobe sem parar. |
| 3 | Em "Comitiva", clicar em Saci | Aparece "Saci, nível 1". A vida do inimigo começa a cair e a barra vermelha diminui. |
| 4 | Esperar uns 10 segundos | "Visagens derrotadas" e "Patacas" sobem. O XP do Saci sobe. |
| 5 | Clicar em "Golpe manual (25% da vida)" | A vida do inimigo cai um quarto na hora. |
| 6 | Clicar em "Derrotar inimigo" | "Visagens derrotadas" sobe 1 e entra outro inimigo com a vida cheia. |

### Recursos e melhorias

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 7 | Clicar em "+100 Patacas" | "Patacas" sobe 100. "Patacas ganhas no total" não muda. |
| 8 | Clicar em "Reza forte, nível 0: 10 Patacas" | O botão passa a mostrar "nível 1: 12 Patacas" e as Patacas caem 10. |
| 9 | Ficar sem Patacas para uma melhoria | O botão dela fica apagado e não aceita clique. |

Na seção "Recursos" também aparecem "Cavacos", "Amuletos na mochila", "Amuletos vestidos",
"Amuletos encontrados no total", "Edição do folheto", "Raízes livres", "Recorde de edições
passadas" e "Rebrotar agora rende". Em "Controles de teste", "+10 Raízes" finca Raízes sem
rebrotar e "Rebrotar" rebrota na hora (fica apagado até a Rebrota liberar). O botão "Ganhar um amuleto", em "Controles de teste", entrega
um amuleto sorteado para o estágio atual: "Amuletos encontrados no total" sobe 1 e o amuleto
vai para a mochila (ou vira Cavacos, se a mochila estiver cheia ou o desmanche automático
pegar a raridade dele).

### Chefe e estágios

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 10 | Clicar em "Derrotar inimigo" até "Visagens no estágio" chegar a 10 | O inimigo vira "Corpo-Seco (chefe)" e "Tempo do chefe" começa a contar a partir de 30 segundos. |
| 11 | Clicar em "Derrotar inimigo" com o chefe em campo | "Estágio" passa para 2 e "Chefes vencidos" sobe 1. |
| 12 | Clicar em "Desligar avanço automático" e derrotar 10 visagens | O chefe não aparece sozinho. "Visagens no estágio" para em 10 de 10. |
| 13 | Clicar em "Desafiar chefe" | O chefe entra em campo. Depois, clique em "Ligar avanço automático". |

### Salvamento

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 14 | Clicar em "Gravar agora" | Aparece "Gravado às (horário). O salvamento tem (número) caracteres no localStorage." |
| 15 | Recarregar a página (F5) | Patacas, estágio e nível do Saci continuam iguais. O contador de ticks recomeça do zero. |
| 16 | Anotar as Patacas e clicar em "Exportar" | A caixa de texto recebe um código comprido e aparece a mensagem de código exportado. |
| 17 | Clicar em "+10,00K Patacas" e depois em "Importar" | As Patacas voltam ao valor anotado e aparece "Jogo importado." |
| 18 | Apagar a caixa de texto, escrever `abc` e clicar em "Importar" | Aparece uma mensagem de erro e o jogo não muda. |

### Ausência

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 19 | Em "Ausência", clicar em "Simular 1 hora fora" | Aparece o relatório: "Tempo fora" perto de 1h e "Tempo que rendeu" de 30min, com Patacas e visagens ganhas. |
| 20 | Clicar em "Fechar relatório" e depois em "Simular 12 horas fora" | "Tempo que rendeu" mostra 4h 00min 00s, que é o teto de 8 horas com 50% de eficiência. |
| 21 | Fechar o relatório, trocar de aba do navegador por 1 minuto e voltar | Não aparece relatório. "Tempo de jogo" andou o minuto inteiro. |
| 22 | Opcional: fechar a aba do jogo, esperar 3 minutos e abrir de novo | O relatório aparece sozinho, com cerca de 3 minutos fora. |

Se você simular outra ausência com um relatório ainda aberto, os dois são somados. Por isso o
roteiro pede para fechar antes.

### Duas abas e apagar tudo

| # | O que fazer | O que deve acontecer |
|---|---|---|
| 23 | Abrir o mesmo endereço em uma segunda aba | Na primeira aba, a situação vira "Parado: jogo aberto em outra aba" e os números param. A segunda aba roda normalmente. |
| 24 | Na aba que está rodando, clicar uma vez em "Apagar tudo" e esperar 4 segundos | O botão muda para "Tem certeza? Clique de novo" e depois volta sozinho para "Apagar tudo". Nada é apagado. |
| 25 | Clicar três vezes seguidas no mesmo botão | O jogo volta para a escolha do encantado inicial e as Patacas zeram. |

### Pactos (só leitura no painel)

Com o jogo rodando, "Rastros: Caipora" sobe até 3 de 3 (devagar na clareira, que dá poucos
Rastros; nas expedições, pelas pegadas, bem mais rápido) e "Mel silvestre" aumenta. "Rastros:
Boitatá" só sobe quando o "Relógio do sertão" marca noite. O painel ainda
não tem botão para fechar pacto.

## 8. Se algo der errado

| Problema | O que fazer |
|---|---|
| `npm install` falha com erro de versão | Confira o `node -v`. Atualize o Node.js para a versão LTS. |
| A página abre em branco | Abra as ferramentas do navegador (F12), aba Console, e veja o erro em vermelho. |
| O jogo abriu com números estranhos de um teste antigo | Use "Apagar tudo" (três cliques). |
| A personagem não anda no mapa | Clique uma vez na página, fora de caixas de texto, para ela receber as teclas. |
| O jogo está fácil ou difícil demais de um jeito estranho | Abra com `?ajustes` e veja se o botão do cabeçalho mostra "Ajustes (N)". Se mostrar, há números de teste guardados (só valem com `?ajustes`): use "Desfazer tudo". |
| O espaço não solta o golpe especial | Confira a barra azul em cima do mapa: o golpe só sai quando ela está cheia. Cada encantado tem a própria recarga (de 6 a 10 segundos). |
| A personagem continua andando sozinha | Aperte e solte a tecla da direção. Trocar de janela também solta todas as teclas. |
| Aviso de jogo aberto em outra aba | Feche as outras abas do jogo e recarregue esta. O jogo e o painel de debug abertos ao mesmo tempo também contam como duas abas. |
| A porta 5173 está ocupada | O Vite escolhe outra porta e mostra o endereço novo no terminal. |
| O site do Pages abre em branco | Confira se `PAGES_BASE`, em `vite.config.ts`, tem o nome do repositório entre barras. |
| O site não mudou depois de um envio | Na aba Actions do GitHub, veja se "Publicar no GitHub Pages" terminou sem erro. Teste que falha impede a publicação. Depois, recarregue a página. |

Para ver o salvamento cru: F12, aba Application (ou Armazenamento), Local Storage, chave
`encantados-save`.
