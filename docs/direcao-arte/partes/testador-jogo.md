# Capturas do jogo: relatório do testador

Tarefa de 26/12/2026, sobre o commit 0893e3f, com o build de verdade aberto no Chrome 159 (`vite preview`).
As imagens estão em `docs/direcao-arte/capturas/`. Tela padrão: 1366 x 768. O jogo não foi mudado.

## Como as capturas foram feitas

| Sigla | O que quer dizer |
|---|---|
| Vivo | Jogado com relógio de verdade, a partir de um jogo novo, sem nada preparado |
| Save | Salvamento preparado no `localStorage`, no formato do jogo. O resto é o jogo andando sozinho |
| Robô | Save preparado e um jogador automático que aperta as teclas de verdade (setas, espaço, 1, 2, 3) |
| Ajuste | Igual a Robô, com um número mudado no painel de ajustes. O nome dos arquivos foi escondido do mapa |

- Nas capturas de Robô e Ajuste, o relógio da página foi parado para pegar o instante certo. A cena é a do jogo.
- Nessas partidas, parti de novo até o sorteio trazer as viradas que eu queria. A partida em si não foi mudada.
- O único número mudado foi "Encostada no nível de partida": de 0,03 para 0,004. Assim o robô chegava ao fim. A
  vida alta nas capturas 50 a 84, 29b e 29c vem disso e **não serve para julgar dificuldade**.

## 1. Tabela das capturas

### Clareira

| Captura | O que mostra | Como chegou |
|---|---|---|
| 01-inicio-escolha | Jogo novo, escolha do inicial | Vivo |
| 02-clareira-jogo-novo | Clareira segundos depois da escolha | Vivo |
| 03-clareira-dia-cheia | Clareira de dia, todos os recursos no cabeçalho | Save |
| 04a, 04b, 04c-visagem-...-dia | Capa com Neblina, Vulto e Assombro parados (recorte) | Save |
| 05-chefe-dia | Corpo-Seco na capa, com o tempo do chefe | Save |
| 06-numero-critico | Números de dano, crítico em vermelho e Patacas | Save |
| 07-clareira-noite, 08-chefe-noite | Capa de noite, tela inteira e recorte do chefe | Save, relógio da página à noite |
| 10 a 14 | Abas Comitiva, Almanaque com Laços, Juazeiro, Estágios e Amuletos | Save |
| 15-almanaque-pacto-pronto-noite | Pacto da Caipora pronto para fechar | Save |
| 16 a 19b | As mesmas abas inteiras, sem rolagem (recorte de uma janela bem alta) | Save |

### Janelas

| Captura | O que mostra | Como chegou |
|---|---|---|
| 20-volta-voltou-primeira | Volta pelo botão, primeira expedição | Vivo |
| 21-volta-da-ausencia | 3 horas fora | Save |
| 22-volta-interrompida | Jogo fechado no meio da expedição | Save |
| 23, 24, 24b | Confirmar a Rebrota e a cerimônia, no começo e no fim | Save, clicando |
| 25, 26, 27 | Exportar, importar com código errado, apagar tudo (cancelei) | Save |
| 28-jogo-em-outra-aba | Aviso com o jogo aberto em duas abas | Save, duas abas |
| 29-volta-caiu | Todos caíram | Robô |
| 29b, 29c-volta-concluida | Aguentou até o fim, na Beira e no Brejo | Ajuste |

### Expedição

| Captura | O que mostra | Como chegou |
|---|---|---|
| 30-expedicao-comeco-beira-solo | Primeiros segundos, sozinho | Vivo |
| 31-bencao-ao-vivo, 32-pausa | Escolha de bênção e pausa | Vivo |
| 33, 35 | Golpe comum e especial do Saci | Robô |
| 34-escolha-de-bencao | Três cartões, com trio | Robô |
| 36-neblina-marca | Marca da Neblina no chão | Robô |
| 37, 38 | Vulto avisando e correndo | Robô |
| 39-pegada-de-laco | Pegada rosa | Robô |
| 40, 41, 42 | Estouro: respiro do galo, aviso e corrida | Robô |
| 43, 44 | Toco enchendo e toco pago | Robô |
| 45, 46 | Vida baixa e alguém caído | Robô |
| 50 a 65 | Beira da Mata do começo ao fim: Cerração, Estouro, Botija, Mula, tela cheia, Corpo-Seco | Ajuste |
| 70 a 84 | Brejo Escuro do começo ao fim: Atoleiro, Cerração, Estouro, Mula, tela cheia, Corpo-Seco | Ajuste |
| terminadas em b-canvas | O mesmo instante, só o mapa, em 960 x 576 | Igual ao par |
| 89-encantados-golpe-e-especial | Folha: os cinco encantados andando, golpeando e soltando o especial | Robô |
| 89b-especial-iara-ferida-e-boitata | Canto da Iara com vida baixa e Rastro de fogo, em três instantes | Robô |
| 98-passagem-de-volta | Saci chegando ao bloco roxo | Robô |
| 99-pegada-de-pacto | Pegada laranja da Caipora, com o Curupira em campo | Robô |

### Controles, larguras e painéis de teste

| Captura | O que mostra | Como chegou |
|---|---|---|
| 90-controles-estados | Folha: oito controles em normal, mouse, foco, pressionado e desativado | Save |
| 91a, 91c | 1024 x 768: clareira e expedição | Save, Robô |
| 92a, 92c, 92d | 800 x 600: clareira, expedição e bênção | Save, Robô |
| 93a, 93b, 93c, 93d | 390 x 844: clareira, a página inteira, expedição e bênção | Save, Robô |
| 94a, 94b | Movimento reduzido ligado, na clareira e na expedição | Save, Robô |
| 95-painel-ajustes | `?ajustes`, com uma busca e um número mudado | Save |
| 96-expedicao-com-ajustes-nomes | Mapa com `?ajustes`: nomes de arquivo por cima dos desenhos | Robô |
| 97-painel-debug | `?debug` | Save |

Na folha 90, a barra de volume aparece no zero em "foco" porque o meu teste de "pressionado" a arrastou. Não é defeito.

## 2. O que não alcancei

| Estado | Motivo |
|---|---|
| Toco aceso fora da tela, em close | Só aparece de passagem, como medalha na borda (52) |
| Toco apagando sem ninguém encher | Não esperei esse instante. Em 44 há um toco apagado, porque o outro foi pago |
| Botija sendo pega | O robô não alcançou o pote. Há só a fuga (56) |
| Corpo-Seco vencido | Nas duas partidas longas ele chegou, e o tempo acabou antes |
| Estouro com o mapa já cheio | A virada caiu antes de a tela encher. A Mula com 32 visagens existe (59, 60) |
| Botija no Brejo e Atoleiro na Beira | Cada partida sorteia quatro das cinco viradas |
| Noite na expedição | Joguei o Brejo com o relógio à noite (70 a 84). A grama tem a cor da Beira de dia |
| Zoom do navegador, toque e outros navegadores | Fora do tempo. Só testei no Chrome sem tela, em computador |

## 3. Defeitos visuais

### Fatos, com captura

**Peso alto**

1. **Bênção não cabe em 390 px (93d).** Os três cartões medem 391 px e o mapa, 221. Eles cobrem o cabeçalho e o painel
   de baixo, e o título "Uma bênção" some, claro sobre claro. Passos: janela de 390 x 844, partir, derrubar 2 visagens.
2. **Bando vira um bloco só (45, 59b, 83b).** Muitas visagens no mesmo ponto se cobrem, com os "!", os aros e as barras
   de vida. Passos: ficar perto de 3 minutos com o bando atrás.
3. **Corpo-Seco escondido (83b).** Visagens comuns ficam por cima dele. Sobram o nome, um braço e parte do corpo.
   Passos: Brejo, depois da chegada dele, com o bando junto.

**Peso médio**

4. **Cura da Iara coberta (89b).** O número verde nasce no mesmo lugar dos números vermelhos de dano. Passos: Iara
   cercada e ferida, espaço.
5. **"Rastro de fogo" é azul (89, 89b).** O especial do Boitatá é uma bolinha azul-clara. A bola de fogo é o golpe
   comum. Passos: Boitatá em campo, espaço.
6. **Vida baixa sem aviso no mapa (45, 46).** Só mudam a barra e o número. Passos: apanhar até sobrar 20% da vida.
7. **Registro cortado (03, 05, 07).** "O que aconteceu" mostra duas linhas e meia, e a borda de baixo passa 4 px da área
   visível. Passos: abrir a clareira em 1366 x 768.
8. **Nomes cortados em 1024 px (91a).** A comitiva vira "Saci V...", "Caipo..." e "Boita...", e o registro só mostra o
   título. Passos: janela de 1024 x 768, com três na comitiva.
9. **Dano da cor da figura (05, 06, 07).** O número comum é escuro e passa por cima da figura, também escura. Vários
   números se cobrem. Passos: olhar a capa durante o combate.
10. **Texto do mapa encolhe em 390 px (93c).** As barras diminuem junto com o mapa, para perto de 0,38 do tamanho, e não
    se leem. Passos: janela de 390 x 844, partir.

**Peso baixo**

11. **Coisas por baixo das barras do mapa (35, 43, 56, 62).** Visagens, pegadas e a Botija passam por baixo das faixas
    escuras do alto e de baixo. Passos: andar perto da beira do mapa.
12. **Volta sem desenho (30, 98).** É um quadrado roxo liso. A seta de "Clareira" encosta na árvore e quase some.
    Passos: partir.
13. **Mapa passa da janela em 800 x 600 (92c).** A barra de baixo fica 5 px para fora. Passos: janela de 800 x 600,
    partir.

Outros fatos medidos:

- A aba Expedições tem perto de 3.250 px de altura, com 5 linhas no Diário. Cabem perto de 580 px na tela (16).
- Em 390 px, a clareira tem 4.461 px de altura. A tela que abre mostra só o cabeçalho e a capa (93a, 93b).
- Em 390 px não aparece nenhum controle de toque para andar. Não testei com toque de verdade.
- No teclado: com o foco no botão de som, o espaço soltou o especial e o som continuou ligado. Passou.

### Opinião minha

- A seta do Corpo-Seco fora da tela é pequena para o perigo que anuncia (65).
- O anel azul-claro é quase o mesmo no especial dos cinco. Quem olha rápido não sabe qual saiu (89).
- "Mouse em cima" e "pressionado" são quase iguais em todos os botões (90).
- As viradas são o que se lê melhor no mapa: Estouro, Mula e Cerração têm forma e cor próprias (41b, 52b, 60b).

## 4. Console e rede

- Nenhum erro do jogo no console e nenhum pedido do jogo que falhou, em todas as partidas.
- O único erro foi um 404 de `/favicon.ico`. Ele vem da página que uso para trocar o salvamento, e não do jogo.
- Passagem ao vivo: 33 sons depois de 7 segundos de luta, perto de 60 quadros por segundo, pausa parou o tempo, a volta
  entregou a bolsa e recarregar manteve o progresso.

## 5. Movimento reduzido

- **Clareira:** obedece. Medi uma vez, 1,5 segundo depois de abrir. Sem o ajuste havia três tipos de animação ligados
  (`transform`, `stamp-in` e `float-up`). Com ele, nenhum. Na 94a não há número de dano nem de Patacas: parecem sumir.
- **Mapa:** não obedece. Comparei a mesma partida em dois instantes, perto dos 4 segundos. O desenho saiu igual, ponto
  por ponto, com e sem o ajuste.
- Com o ajuste ligado, a personagem parada e a câmera fixa, em 0,3 segundo se mexeram as visagens.
- Não medi, mas é o que se espera: investidas, marcas, Mula e números do mapa também devem continuar.

## 6. As duas telas parecem do mesmo jogo?

Só o que se vê nas capturas 03, 07, 41, 59 e 89:

**Clareira**

- Cores: papel creme, tinta quase preta, um verde claro chapado na capa e vermelho nas barras.
- Figuras: silhueta de uma cor só, com cortes claros, como carimbo. Contorno irregular, de beira gasta.
- Fonte: Bowlby One nos títulos e Bitter nos textos.
- Textura: só a beira gasta das figuras. O papel é liso.

**Mapa da expedição**

- Cores: verdes de grama em xadrez, azul de água, bege, roxo, laranja, vermelho e amarelo.
- Figuras: coloridas, com sombra, brilho e olhos. Contorno grosso, liso e preto em volta de tudo.
- Fonte: sem serifa nas barras, nos nomes e nos números. Bowlby One no nome da virada.
- Textura: nenhuma. Cores chapadas, com brilho desenhado.

**As duas juntas**

- O que liga as duas é a moldura: cabeçalho, painel do lado, botões e cartões de bênção são iguais aos da clareira.
- O Saci, a Iara e as visagens têm a mesma ideia de corpo nas duas telas, mas o desenho é outro.
- No cabeçalho, "Edição 2" e "em expedição" usam a fonte sem serifa do sistema, diferente do resto (03, 30).
