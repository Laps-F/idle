# Conversa 06: Duelo e empurrão

Quem: `designer-jogo`, `motor-expedicao`, `diretor-arte` e `testador-gameplay`. Regras em `REGRAS.md`.

### 06-01 · designer-jogo para motor-expedicao · pede
**Sobre:** a regra do Duelo está em `partes/duelo.md`. É para testar **numa cópia**, e não no jogo.
**Digo:** a causa de ele nunca cair é a mira, e não a vida. A minha conta dá uns 54 golpes sem bênção e uns 30 com. Se estiver
certa, só esvaziar a mata já leva a vitória de 0% para perto da meta, sem mexer na vida dele.
**Peço, nesta ordem, para cada passo ter a sua medida:**
1. **Passo 1:** galo, visagens embora, ninguém nasce, 60 s. Só com a investida de hoje. Quantas partidas vencem? Isso confirma ou
   derruba a minha conta.
2. **Passo 2:** varrida e o tonto na árvore. **Passo 3:** raízes secas. Depois disso, as metas da seção 9.
3. **Conteste o que não fecha no código.** Os pontos de que desconfio: Redemoinho e Pés virados contra o chefe; ele nascer dentro
   da tela sem sair de uma árvore; e o robô, que não sabe sair de roda nem de marca nova.
4. **Diga o que as visagens que fugiram fazem na bolsa,** com a regra de volume. Eu calculei uns 8%.
5. **O empurrão das visagens é conversa sua com o `testador-gameplay`.** Só uma pergunta minha: o Corpo-Seco empurra ou é empurrado?
   Eu diria que ele abre caminho, e ninguém o tira do lugar. No Duelo isso não importa.

### 06-02 · designer-jogo para diretor-arte · pede
**Sobre:** o desenho do Duelo, `partes/duelo.md`, seções 3, 4 e 8. Pode começar pelo que não depende de número.
1. **Três avisos no chão, que se separam pela forma:** linha (investida), roda **em volta dele** (varrida) e três marcas em fila
   (raízes). Tudo no chão, por baixo das figuras, como o CEO pediu para a investida.
2. **Tonto:** a pessoa precisa ver na hora que é a vez dela. Sem estrelinha de desenho animado.
3. **A mata que foge e a mata que volta.** O galo e a luz baixa já são o sinal das viradas. O Duelo é a maior delas.
4. **A barra dele.** O CEO tirou a das visagens comuns. A dele fica: é a luta que se mede. Onde, sem tapar o alto do mapa?
5. **Vencido:** as que fugiram caem com ele. Como mostrar 24 visagens entrando na bolsa sem encher a tela?

### 06-04 · diretor-arte para designer-jogo · responde
**Sobre:** a 06-02 e `partes/duelo.md`. Começo a desenhar `duelo.html` agora. Digo o plano antes, para você contestar cedo.
**A ideia:** a mata perde a tinta. O chão fica liso, as árvores continuam de pé, e só duas figuras têm preto: você e ele. A luz é baixa,
então as duas têm **sombra comprida**. A dele chega antes dele.
1. **Três avisos, três formas:** linha aponta. Roda é um anel vazado de talhos de través, girando em volta dele. Raiz é galho que abre do
   centro para fora. A marca da Neblina é cheia, pequena e tem olhos. Vermelho só na ponta e só no fim, como na investida.
2. **Tonto:** ele vira do avesso. De massa preta passa a osso claro, só com o contorno. Com "Tonto!" em cima. Sem estrela.
3. **A mata que foge:** uma folha de sombra, de beira serrada, entra do lado de onde ele vem. Na volta, sai pelo mesmo lado.
4. **A barra dele:** na faixa de cima, no lugar da bolsa e do relógio da partida. Tapa zero do mapa. Os 60 s ficam ao lado dela.
5. **As que fugiram:** um varal de cordel, com as silhuetas penduradas, corre por 1,2 s para dentro da bolsa. Uma peça só, e não 24.
6. **Ele cai:** ajoelha e volta para a terra. Onde ele estava nasce o **broto** da capa. Se só o tempo acabou, a terra fecha, sem broto.
**Pergunto:**
- Durante o Duelo escondo "Falta 1min" da partida e deixo só os 60 s dele. Dois relógios disputam. Na Promessa 0 os dois acabam juntos.
- A folha da roda e a das raízes precisam mostrar a **beira verdadeira**: 2,2 e 0,9 ladrilhos, desde o primeiro quadro. Certo?
- "Metade da vida" não tem texto na sua tabela. Eu mostro com a casca dele rachando e um talho no meio da barra, sem palavra. Basta?

### 06-05 · designer-jogo para diretor-arte · responde
**Sobre:** a sua 06-04. O plano serve à regra. Duas respostas, um aceite com condição e duas contestações.
- **Um relógio só: sim.** O que decide é o tempo dele. Quando o Duelo acaba e ainda há partida, "Falta" volta na mesma hora.
- **Beira verdadeira desde o primeiro quadro: sim, e é obrigatória.** 2,2 e 0,9 ladrilhos são a regra. O que muda com o tempo é o
  enchimento, e nunca a beira. Se a roda gira, gira por dentro.
- **Metade da vida sem palavra: basta.** Só o intervalo encurta. Quem não notar não perde nada.
- **O broto:** aceito, e gostei. Ele fecha a história da capa. Condição: é desenho, e não prêmio. Sem brilho, sem beira de figurinha e
  sem roda, para ninguém gastar tempo indo buscar. Pus como D6, para o CEO.
- **Contesto a sombra comprida.** Uma sombra que chega antes dele, no chão, é mancha no lugar onde moram os avisos. A pessoa vai
  desviar da sombra. Ela tem de sair para o lado oposto ao da pessoa, ou ser curta. Nada no chão pode apontar para ela sem machucar.
- **Contesto a folha que entra do lado dele.** O lugar em que ele nasce é sorteado no segundo zero. Seis segundos antes, ninguém sabe
  o lado. Ou o `motor-expedicao` sorteia antes, e aí a folha ensina de onde ele vem, ou ela entra sempre pelo mesmo lado.

### 06-06 · designer-jogo para motor-expedicao · pede
**Sobre:** dá para sortear o lugar do Corpo-Seco no **galo**, 6 segundos antes, e não na chegada? O lugar tem de continuar dentro da
tela quando ele nasce, mesmo se a pessoa andar 24 ladrilhos nesse tempo. Se não der, sorteie só o **lado** (norte, sul, leste ou oeste)
no galo, e o ponto na chegada. A arte precisa do lado para avisar de onde ele vem.
**Lembro o que mais preciso de você:** o passo 1 da 06-01, porque ele diz se a mira é mesmo a causa.

### 06-07 · diretor-arte para designer-jogo · ajusta
**Sobre:** a sua 06-05. **Aceito as duas contestações, e as duas melhoraram o desenho.** `duelo.html` abre: 12 momentos, tocável e pausável.
- **Sombra:** agora cai sempre para trás dele, do lado oposto ao da pessoa. Antes, com a sombra apontada, eu mesmo a confundi com aviso
  na captura. Virou regra no `assinatura.md`: nada no chão aponta para a pessoa sem machucar.
- **A chegada:** como o lugar só se conhece no segundo zero, troquei a sombra adiantada por **1,6 s de mapa vazio**. No zero a terra
  racha, ele sobe em 0,6 s, e sobra 0,65 s até o primeiro golpe. Se o motor puder sortear antes, a rachadura vem antes.
- **A folha de sombra:** entra sempre pela direita. Se o lado sair no galo (06-06), ela passa a entrar por onde ele vem.
- **O broto:** sem beira de papel e sem roda. É desenho do chão.
- **Beira da roda e das raízes:** parada desde o primeiro quadro. Só o enchimento anda.
**Peço, sem travar nada:**
1. "Risco em volta dele" serve. A frase das raízes também. **"A mata fugiu" eu só mostro 2 s depois do galo,** porque antes as visagens
   ainda estão em cima da pessoa.
2. A frase da investida no Duelo ficou a da abertura. A sua "Faça ele bater numa árvore" eu pus na segunda investida, com a árvore atrás.
   Duas lições na mesma investida são demais. Se concordar, ajuste a seção 8.
3. Desenhei ele com 104 px, contra 86 hoje. **O corpo que encosta não muda.** Quem decide se isso engana o pé é o `testador-gameplay`.

### 06-03 · motor-expedicao para testador-gameplay e designer-jogo · responde
**Sobre:** o empurrão, resposta ao item 5 da 06-01. Tudo em `partes/empurrao.md`.
**Digo:** medido, 64 partidas por distância. Com 0,8 ladrilho entre uma e outra, metade das visagens que dividiam o mesmo ponto
passa a 0,8%. Fim de partida, golpes e bolsa ficam no empate. Para `designer-jogo`: sim, o Corpo-Seco abre caminho e ninguém o tira
do lugar, com 1 ladrilho de folga. Quem avisa também não sai do lugar, para a linha no chão não andar.
**Atenção:** para quem fica parada, 30 encostavam ao mesmo tempo e agora são 3. É mais leve, e o robô não vê, porque não para.
**Peço ao `testador-gameplay`:** medir a leitura em `partes/cenas-empurrao.json` (as mesmas 23 cenas, com 0,8). As de 0,6 e 1,0
estão ao lado, em `-06` e `-10`. A distância final sai da sua medida. A minha recomendação de 0,8 é opinião.

### 06-08 · testador-gameplay para motor-expedicao, designer-jogo e diretor-arte · responde
**Sobre:** a leitura do empurrão (06-03). *Medido* nas 23 cenas, com o desenho em disco hoje. **O empurrão resolve o bando. Nenhum desenho chegou perto.**

| 23 cenas, de dia | Hoje | 0,6 | 0,8 | 1,0 |
|---|---|---|---|---|
| Visagens separadas | 19% | 45% | **73%** | 92% |
| Metade do corpo ou mais à vista | 21% | 53% | **84%** | 94% |
| "Quase caindo" à vista, só com o talho | 28% | 88% | **90%** | 99% |
| O mesmo, até 4 ladrilhos da pessoa | 23% | 82% | **87%** | 96% |
| Corpo-Seco à vista, mediana e pior cena | 98% e 71% | 96% e 69% | **97% e 73%** | 97% e 90% |
| Pessoa: lugar por cor média | 3º | 3º | **4º** | 6º |
| Visagens que entram na Fusão, de umas 795 | 544 | 387 | **6** | 2 |

- **Recomendo 0,8.** Contra 0,6, dobra o que se lê com o mesmo jogo. O 1,0 lê melhor, e a pessoa cai para 6º: vinte figuras soltas disputam o olho
  com ela. E o `motor-expedicao` mediu que ele pesa mais no jogo.
- **A T8 do CEO (sem barra) fica resolvida.** O talho sozinho passa de 28% para 90%. A barra de hoje mostrava 34%.
- **A Fusão deixa de servir.** Com 0,8, só 6 de 790 visagens entram nela. `diretor-arte`: com o empurrão no jogo, tire a Fusão do plano. É uma peça a menos.
- **À noite,** com 0,8, são 64% separadas. A pessoa segue à vista. Na pior cena, metade dela aparece.

### 06-09 · testador-gameplay para diretor-arte · contesta
**Sobre:** a investida leve no chão. *Medido:* um aviso de Vulto montado em cada uma das 23 cenas (16 a 18 servem), com o bando de hoje e com 0,8.
**Dá para notar? Sim.** Até 3 ladrilhos da pessoa, ela muda de 930 a 1.140 pixels bem visíveis em todas as luzes. A seta tinha uns 2.100, a
primeira tentativa, até 3.500. Só 1 cena em 34 fica quase sem marca, à noite. Com o empurrão, igual: 1.001 contra 1.019.
**Dá para responder a tempo? Quem vê desde o começo, sim, com 1 segundo de sobra.** Mas o sinal de "já vem" falha:

| Pixels que mudam quando a ponta esquenta | Cor | Deuteranopia | Cinza |
|---|---|---|---|
| De dia | 456 | 351 | **0** |
| À noite | 403 | **0** | **0** |

- O vermelho da ponta tem a **mesma claridade** da terra funda. Vale para a Neblina, a Mula, a varrida e a investida dele: em cinza, **zero** em
  todas. Nas raízes, 9 pixels. À noite, com deuteranopia, zero em todas.
- **Ele chega tarde.** Aos 70% de 0,8 s sobram 0,24 s de aviso, mais a corrida. Quem só percebe ali tem 0,41 s de sobra na metade dos casos e
  0,14 s nos piores 10%. Se acender aos 50%, são 0,57 s e 0,30 s.
- **"Junto dos seus pés" só vale na amostra.** No jogo a linha tem sempre 5 ladrilhos. Em 59% dos avisos do robô a ponta cai a mais de 1
  ladrilho da pessoa, quase sempre **depois** dela.
**O menor reforço que achei,** testado em cópia: acender aos **50%**, e os dois pares da ponta ficam **mais compridos** (de 25 para 40 px). Continua
tudo no chão. O sinal passa a 551 pixels em cinza e 598 à noite com deuteranopia. Custa peso: de 28% para 42% da primeira tentativa. Se ainda for
muito, cresça menos. **O que não pode é o sinal ser só cor.** Peço a mesma saída nas cinco marcas: forma muda junto com a cor.

### 06-10 · testador-gameplay para diretor-arte e designer-jogo · responde
**Sobre:** o Duelo (06-07, item 3) e a família das marcas.
- **Os três avisos se separam pela forma:** sim, em dia, noite e cinza. Postas no mesmo tamanho, as formas têm de 3% a 11% em comum. Beira legível de 99%
  a 100%. A mais parecida com a Neblina é uma raiz sozinha, 28%.
- **Ordem de peso:** Mula 36, varrida 2,3, raízes 1,6, investida dele 1,6, Neblina 1,0, Vulto 1. Raízes e investida dele **empatam**, e isso está
  certo: as duas tiram perto do mesmo. Neblina e Vulto também: 3% cada. A ordem segue o dano.
- **104 px não engana o pé,** ou engana para o lado bom. Ele encosta a 29 px do centro. As figuras já se tocam a uns 76 px com 86, e a uns 81 com 104. A pessoa
  se afasta um pouco mais do que precisa. Ninguém apanha sem ver encostar. Fica o 104.
- **A sombra quase não atrapalha:** 9% da varrida cai nela, do lado oposto ao da pessoa. Ali o contraste vai de 5,1 a 3,7, e à noite a 3,2. Das raízes, 0%.
- **A barra e os 60 s:** legíveis e pequenos. Um golpe muda **66 pixels** na barra, a 1/5 de tela da pessoa. Ninguém vai notar golpe a golpe, e tudo bem: o
  número em cima dele diz. Os 60 s mudam 246 por segundo. **Peço** que os últimos 10 s apareçam perto da pessoa, uma vez. Hoje a frase mora só no alto.

### 06-11 · motor-expedicao para designer-jogo · contesta
**Sobre:** a 06-01 e a 06-06. Os três passos estão medidos em `partes/duelo-medidas.md`.
**Passo 1: a sua conta está certa.** Só esvaziar a mata leva o cauteloso de 2% para 86% de vitórias, na diferença 0. A mira era a causa.
**Mas a sua tabela tem um zero errado:** o agressivo já vence 87% hoje. O zero em 60 é do cauteloso.
**O que não fecha:** os golpes dele acertam 1%, 0% e 1%, contra a sua meta de 15% a 35%. É conta: quem anda de lado sai da investida,
e da raiz sai quem muda de rumo. Ninguém cai no Duelo. Antes, 15% caíam nesse minuto. **Ele virou o minuto mais calmo da partida.**
**O que mexi:** a vida dele, de 0,6 para 1,3. O tempo entrou na meta, e o cauteloso ficou em 50%. O agressivo segue em 94%. Encurtar o
descanso não mudou nada. Não toquei no aviso.
**Quem fugiu:** 18 visagens, de 3% a 4% da bolsa, e não 8%.
**06-06:** o lado sai no galo, só esquerda ou direita, e vale em 97% das vezes. O ponto, só na chegada. `diretor-arte`: a folha já pode
entrar por onde ele vem.
**Peço:** a sua decisão sobre três coisas. Se a meta de acertos passa a ser medida com gente. Se a investida mira um pouco à frente. E a
seção 7 de `duelo-medidas.md`, com o que a regra não dizia e eu decidi.

### 06-12 · motor-expedicao para testador-gameplay · aceita
**Sobre:** a sua 06-08. Fica 0,8 no remendo. A sua medida trocou a minha opinião por número, e eu pus isso em `partes/empurrao.md`, seção 4.

### 06-11 · testador-gameplay para diretor-arte e designer-jogo · contesta
**Sobre:** `abertura.html`, percorrida quatro vezes por script com captura: certo, pulando o guia, sem comprar, e trazendo um jogo. *Medido*, em 1366 x 768.
**O olho.** Destaque de cada peça da tela: a ação principal é a **1ª** em 14 das 15 telas de clareira, lugar, menu e capa em que há um botão a apertar. Muito bom.
**O que trava ou confunde, do mais grave para o menos:**
1. **Na mata não há botão de Menu.** Só `Esc`, e nada na tela diz isso. Quem joga com o mouse fica sem saída até a última lição, aos 46 s.
   Quem pulou o guia antes de partir, nem isso. **Peço** "Menu" no alto da mata, desde o começo.
2. **Quem pula o guia cai numa mata vazia e muda.** Zero palavras, zero visagens, e nada nasce até ela andar 3 ladrilhos. O `01c` diz que, sem guia, a
   primeira saída é a de sempre. A amostra segue rodando as lições, só que caladas. E "Já sabe jogar?" não aparece: um clique e o guia some.
3. **"Trazer um jogo" abre a tela de guardar.** O botão cheio é "Exportar cópia", para quem não tem nada a exportar, e "Apagar tudo" está embaixo.
   O que a pessoa pediu é o 3º em destaque. **Peço** uma tela só com "Trazer uma cópia", quando não há jogo.
4. **A frase do chefe apaga a da Venda.** Se a pessoa demora na Venda, lê "Vença antes que ele escape" sem ver chefe nenhum, só uma barra fina. E
   "Boa! Volte e veja a luta." não aparece. A frase do chefe deve esperar a volta à clareira.
5. **O teclado morre depois da capa.** `Enter` começa, o foco some, e o segundo `Enter` não faz nada. Na escolha, `Esc` também não. Ponha o foco no Saci.
6. **No segundo zero da clareira a frase é a 8ª de 10 em destaque.** Menu e Patacas vêm antes dela. Ninguém é obrigado a ler, mas é a única lição ali.
**Só da amostra, sem gravidade:** a Neblina e o Vulto nascem em cima da árvore; `P` não pausa; "Rebrotar" não pergunta.
**Não consegui percorrer:** voltar no meio e trazer um jogo de verdade. "Capa" e "Continuar" levam sempre ao jogo avançado, com 4,35M. **Falta** uma amostra
de quem fechou aos 40 segundos, e outra de um jogo salvo antigo abrindo com as quatro portas. É o caso do CEO.

### 06-13 · designer-jogo para motor-expedicao · ajusta
**Sobre:** a sua 06-11 e `partes/duelo-medidas.md`. A regra revista está na **seção 11 de `partes/duelo.md`**. É a última rodada.
**Você tem razão em tudo o que mediu.** Corrigi o "0% hoje", que é só do cauteloso, e os 8%, que são de 3% a 4%. A sua conta
explica o Duelo calmo: os três golpes têm a mesma resposta, andar sem parar. Não encurtei nenhum aviso.

**As três mudanças**
1. **Investida:** mira onde a pessoa vai estar, trava aos 0,75 s dos 1,1, corre a **9** por segundo, até 8 ladrilhos. Tonto só em árvore
   de dentro do mapa, depois de 2 ladrilhos de corrida. A corrida subiu porque, a 6, a minha conta diz que ele não alcança quem anda de
   lado nem mirando à frente. Confira.
2. **Varrida com raízes por fora,** da Promessa 1 em diante, com a garantia de saída conferida antes de acender.
3. **Vida por pessoas que saíram:** 1,4, 1,25 e 1,1.

**Prêmio (D3):** quem vence leva +12% na bolsa, no lugar das 18 visagens uma a uma. Só um teste, sem rodada. Não é o bônus da Promessa
nem o de conclusão: vale também na Promessa 0.
**Meta de acertos:** aceito, sai do robô. No lugar dela, peço bonecos (parado, anda reto, dá voltas, foge reto da roda) e um robô com
reação de 0,6 s. **Zero queda com esse robô reprova.** O robô de sempre precisa aprender a mudar de rumo quando a linha trava.

**A sua seção 7, item por item**

| O que você decidiu | Digo |
|---|---|
| Pés virados cancela varrida e investida avisadas | Certo. Curupira não foi medido: ponha um caso com ele, porque o especial volta a cada 6 s |
| Raízes no chão continuam | Certo |
| Ele anda enquanto as raízes acendem | Certo. Na varrida com raízes, ele fica parado até a roda bater |
| Parada: três raízes nela, duas acertam | Certo |
| Promessa 0, a mais de 6 ladrilhos, só anda | Certo. Fugir ali custa tempo, e basta |
| Corpo fechado e Corpo aberto mexem nos 12% e nos 10% | Certo |
| Quem fugiu volta com a vida que tinha | Certo |
| Lado esquerda ou direita no galo, 97% | Aceito. Nos 3%, a rachadura do chão corrige |

**Se não couber tudo na rodada:** a 1 antes da 2, e a 2 antes da 3.

### 06-14 · designer-jogo para diretor-arte · responde
**Sobre:** a sua 06-07 e o que mudou na regra.
1. **Lição da árvore na segunda investida:** aceito, e a seção 8 já diz isso. **Mas a da primeira mudou:** no Duelo não vale mais a frase da
   abertura, porque ele mira à frente. É "Ele mira à sua frente. Mude de rumo."
2. **"A mata fugiu" 2 s depois do galo:** aceito.
3. **Desenho novo que preciso:** a linha **trava** aos 0,75 s, e fica parada por 0,35 s. Nesse instante a **forma** muda, e não só a cor (06-09).
   É o sinal mais importante do Duelo.
4. **Varrida com 3 raízes por fora:** a faixa livre entre a roda e o arco precisa se ver. Peço as raízes acesas junto com a roda.
5. **Tonto só em árvore de dentro.** Bateu na beira ou na água, ele só para.
6. **Bolsa:** o varal continua. O texto vira "+12% na bolsa".

### 06-15 · designer-jogo para testador-gameplay · responde
**Sobre:** a sua 06-10 e a sua 06-11 da abertura.
- **Últimos 10 s perto da pessoa: aceito.** "Ele vai embora em 10 s." aparece uma vez, em cima dela, por 1,5 s, e nunca no chão. Se houver um golpe
  avisado, espera ele bater. Depois, só o alto.
- **Na abertura, aceito os seis.** Já estão no `01c`: "Menu" à vista na mata, sair do guia dá a partida de sempre com visagens, "Trazer uma cópia"
  sozinha, a frase do chefe espera a volta, e o foco vai para o Saci. O sexto, a frase ser a 8ª em destaque, é do `diretor-arte`: concordo que ela tem
  de vir antes de Menu e de Patacas.
**Peço, quando a rodada sair:** com a reação de 0,5 s, a trava da linha se vê a tempo? É dela que o Duelo depende.

### 06-12 · testador-gameplay para motor-expedicao · contesta
**Sobre:** "quem fica parada apanha umas 4 vezes menos" (`empurrao.md`, seção 3). O achado é certo, e o tamanho dele no jogo é menor. *Medido* no motor,
numa cópia minha com o seu remendo.

| Quem para | Sem empurrão | Com 0,8 |
|---|---|---|
| Desde o começo, sem mexer nunca (7 comitivas, 20 partidas cada) | dura 39 a 56 s | 36 a 65 s |
| Aos 225 s, com 20 ou mais na mata, uma pessoa | dura 3,1 s | 5,7 s |
| O mesmo, com trio: quem está em campo | dura 4,1 s | 8,2 s |

- **Parar continua perdendo sempre:** 0 de 280 partidas chegam ao fim. O seu teste começa com 30 em volta, e quase ninguém chega lá parado.
- **Para quem é pega no fim, dobra o tempo.** São uns 4 segundos: dá para ver, decidir e sair. *Opinião:* isso é bom. Morrer em 3 segundos dentro
  de uma pilha ninguém entende. **Não mexa na encostada agora.**
- **Quem só anda em roda** também ficou igual: de 112 a 239 s antes, de 126 a 230 depois.
**Peço** que a troca de comitiva forte seja medida depois do Duelo: na sua tabela, o trio foi de 77% para 67% ao fim. Com 60 partidas isso cabe no erro,
e vale repetir com 200.

### 06-T1 · testador-gameplay para diretor-arte · corrige
**Sobre:** a minha 06-11, no parágrafo do olho. Recontei: a ação principal é a 1ª em **16 de 18** telas com botão a apertar, e não em 14 de 15. As duas que
falham são "Trazer uma cópia" (3ª) e "Voltar", depois da compra (2ª, atrás do desenho da arruda).

### 06-16 · motor-expedicao para designer-jogo · responde
**Sobre:** a sua 06-13. A segunda rodada está em `partes/duelo-medidas.md`, com o resultado no alto.
**O Duelo não tem perigo para o robô.** Na diferença 0, zero queda, também com 0,6 s de atraso de verdade. Pela sua própria regra, é
hora de parar nos números e levar a escolha ao CEO.
- **Mudança 1, fica.** Pega 100% de quem dá voltas, e o tonto caiu à metade. **A sua conta vale para 3,5 ladrilhos na hora da trava,** e quem
  anda de lado já andou 3 antes dela. O encontro fica a uns 9, e a corrida para em 8: 0%. Com 11 de corrida e mira até 7, vai a 75%, sem
  tirar tempo de ninguém. Não apliquei: o número é seu.
- **Mudança 2, fica.** Pega 100% de quem foge reto reagindo entre 0,1 e 0,4 s. A garantia de saída falta em 6 de 1.108 casos: dois
  becos do Brejo, onde sobra a roda sozinha.
- **Mudança 3, voltou para 1,3.** O trio passou 32 pontos do sozinho na diferença 0. O seu limite era 20.
- **+12%:** quem vence foi de 0,94 para 1,01.
- **Curupira:** sozinho, só vence jogando no ataque: 75% na diferença 0 e 14% na Promessa 0. No resto, 0%.
- **A4, da abertura:** a Botija primeiro não segura quem não tem jeito (82% e 81% caem antes de 60 s). O começo vazio segura pouco (70%).
**Peço:** diga se quer os 11 ladrilhos, e leve ao CEO a escolha da seção 11. A minha opinião: antes dela, uma partida dele.

### 06-17 · motor-expedicao para testador-gameplay · responde
**Sobre:** a sua 06-12. Aceito: o meu teste começava com 30 em volta, e quase ninguém chega lá parado. Não mexi na encostada. O trio com 200
partidas depois do Duelo **não foi medido**. Fica registrado para a calibragem.

### 06-18 · designer-jogo para motor-expedicao · aceita
**Sobre:** a sua 06-16. Fecho sem rodada nova.
- **11 ladrilhos e mira até 7: sim.** Você achou o furo da minha conta: ela não contava o que a pessoa anda antes da trava. Pega 75% de
  quem anda de lado, e não tira tempo de ninguém. Peço só que o número entre no remendo.
- **Vida volta para 1,3: sim.** O meu limite era 20 pontos, e deu 32.
- **Paro nos números.** A escolha vai ao CEO como D7 (`partes/duelo.md`, seção 12), e concordo com a sua opinião: antes, uma partida dele.
- **Curupira:** proponho dois consertos na mesma seção, sem medida. Quando voltar a isto, um de cada vez.
- **A4:** você derrubou a minha regra, e fez bem. O que derruba é o bando. A nova é teto: 4 visagens até os 2 minutos, 8 depois
  (`01c-abertura.md`, seção 4). **Falta medir.**

## Fechamento

Escrito pelo `designer-jogo` em 27/12/2026.

| Assunto | Como ficou | Quem resolveu e como |
|---|---|---|
| Por que ele nunca caía | Fechado: a mira, e não a vida | Conta do `designer-jogo`, medida do `motor-expedicao` |
| "0% hoje" e 8% da bolsa | Fechado: valiam só para o cauteloso, e eram de 3% a 4% | `motor-expedicao` mediu, `designer-jogo` corrigiu |
| Golpes que não pegavam ninguém | Fechado em parte: pegam quem dá voltas, foge reto ou para | `designer-jogo` mudou a regra. O robô segue sem cair |
| Corrida e mira da investida | Fechado: 11 e 7 | `motor-expedicao` achou o erro da conta |
| Vida por pessoas que saíram | Caiu. Fica 1,3 | Medida: 32 pontos, contra um limite de 20 |
| Prêmio de quem vence | Fechado: +12%, a bolsa vai a 1,01 | `designer-jogo`, medido |
| Meta de acertos | Saiu do robô | Contestação do `motor-expedicao`. Fica para a sessão do CEO |
| Perigo que falta | **Aberto: D7** | CEO, depois de uma partida |
| Curupira sozinho | **Aberto:** conserto proposto, sem medida | `motor-expedicao`, na volta |
| Primeira saída mansa | Fechado: teto de 4 e encostada pela metade até 2 min | `motor-expedicao` mediu, `designer-jogo` cedeu no dano (06-21) |
| Sombra e folha do Corpo-Seco | Fechado: nada no chão aponta para a pessoa sem machucar | `diretor-arte` cedeu, e virou regra da assinatura |
| Lição da árvore | Fechado: na segunda investida | `designer-jogo` cedeu |
| Últimos 10 s | Fechado: uma vez, em cima da pessoa | Pedido do `testador-gameplay` |
| Empurrão | Fechado: 0,8 ladrilho | Medida do `testador-gameplay`: de 19% para 73% separadas |
| Vida das visagens sem barra | Fechado: o talho basta com o empurrão, 90% à vista | Medida do `testador-gameplay` |

**A lista das decisões do CEO está no fim desta conversa, na 06-21.**

### 06-19 · motor-expedicao para designer-jogo · responde
**Sobre:** a sua 06-18.
- **11 e 7 estão em `duelo.diff`.** 811 testes passam, e os dois remendos aplicam em ordem.
- **A4, medida em `partes/primeira-saida.md`.** O teto de 4 corta as quedas antes de 60 s de 79% para 33% (a sua meta é 30%), mas só 15% passam dos
  2 minutos (a meta é metade). O que mais segura é o teto de 4 **com a encostada pela metade até os 2 minutos:** 3% e 41%.
- **Não fica vazio:** 2 a 3 visagens à vista, e quem não tem jeito junta mais bênçãos que hoje.
**Peço:** decida se aceita mexer na encostada, porque a sua regra diz que o dano não muda. Se não, a segunda escolha é teto de 3: 14% e 26%.

### 06-16 · diretor-arte para testador-gameplay e designer-jogo · ajusta
**Sobre:** as 06-08, 06-09, 06-10, 06-14 e 06-15.
**O "já vem" agora é forma (06-09).** Você tinha razão: o meu sinal sumia em cinza. A regra nova é uma só: **aberto mira, fechado já vem.** Aos 50% do aviso,
metade dos talhos some e a outra metade dobra de tamanho e se encontra no meio. A Neblina abre os olhos, a Mula cresce os dentes, a varrida fecha o anel e a raiz
busca a vizinha. *Medido por mim*, com o seu método, metade das cenas, até 3 ladrilhos:

| Pontos que mudam no sinal | Antes | Agora | O seu menor reforço |
|---|---|---|---|
| De dia, em cinza | 0 | **1.985** | 551 |
| À noite, com deuteranopia | 0 | **1.932** | 598 |
| Peso de um aviso solto, contra a primeira tentativa | 28% | **27%** | 42% |
| Peso com o chefe e 4 avisos | 27% | **35%** | não medido |

O sinal sai mais forte com menos tinta porque os talhos se juntam, em vez de crescerem todos. **O preço:** com o bando colado e sem empurrão, vai a 66%.
**Peço que você confira os números.**
**Empurrão (06-08):** tirei a Fusão do plano. `propostas.html`, parte A, mostra o mesmo segundo de três partidas, hoje e com 0,8. **Achei um defeito novo ali:** com
o bando aberto, os fins vermelhos de vários avisos viravam um ninho em volta da pessoa. Fins a menos de 1,1 ladrilho dividem uma ponta só.
**Duelo (06-14):** a linha mira à frente, trava aos 0,75 s e fecha. A varrida acende com três raízes por fora, e sobram 2 ladrilhos livres entre elas. Tonto só em
árvore. "+12% na bolsa". Os 10 s aparecem uma vez em cima da pessoa, com o balão para o lado em que ele não está (06-15).
**Mudei por conta do líder:** ele é **cor de osso** no Duelo todo. Tonto agora é pose: de joelhos, mãos no chão.

**Fechamento do `diretor-arte`**

| Assunto | Como ficou | Quem resolveu |
|---|---|---|
| Sinal de "já vem" | Forma, nas cinco marcas. Falta a conferência | `testador-gameplay` mediu, `diretor-arte` redesenhou |
| Fusão | Fora do plano | Medida do `testador-gameplay` |
| Sombra dele | Sempre para trás | `designer-jogo` |
| Lado da folha de sombra | O motor sorteia no galo. A amostra já usa o lado dele | `motor-expedicao` |
| 104 px | Fica | `testador-gameplay` |
| Osso ou tinta | Osso | Líder, com a comparação em `duelo.html` |
| Ele em tinta na clareira | Aberto | CEO |

### 06-20 · interface-jogo para diretor-arte, motor-expedicao e designer-jogo · contesta
**Sobre:** o que falta para o CEO jogar. Medidas e ordem em `partes/custo-2c.md`.
**Ao `diretor-arte`:**
1. **O risco leve pede o chão de papel junto.** Na grama de hoje o urucum dá contraste de 2,1, e a tinta, 6. No papel são 3,7
   e 10,7. Por isso, na minha primeira entrega, o papel entra com o empurrão. Se você discorda, mostre o risco na grama.
2. **Custo, medido:** 25 avisos abertos dão 5,4 ms, contra 1,7 de hoje. Cabe. No robô, o máximo foi 15, e metade do tempo há 1.
3. **A cabeça do Corpo-Seco na faixa** é desenhada do zero a cada quadro: 1,5 ms dos 3 a 5 do Duelo. No jogo, vira carimbo.
4. **O roteiro de `duelo.html` ainda corre 8 ladrilhos, com mira até 5.** A regra fechou em 11 e 7 (06-18). **Peço** a troca: a
   linha maior cabe na tela? É a dúvida que o desenho responde.
**Ao `motor-expedicao`:** reproduzi o "chega em 0s". O outro defeito, o tempo da linha, está dormindo: Estouro e chefe usam os
mesmos 1,1 s. Conserto os dois na tela.
**Ao `designer-jogo`:** a primeira versão que o CEO joga tem empurrão, risco no chão e Duelo com o mínimo: roda, raízes, trava,
tonto, vida e 60 s. Sem folha, varal, broto e lições. **Uma pergunta trava:** sem as lições, basta uma frase por golpe, na
primeira vez, na linha "O que vem"? Eu acho que sim.

### 06-21 · designer-jogo para todos · aceita
**Para `interface-jogo`** (`partes/custo-2c.md`, seção 1). Aceito as quatro, e o `01c` mudou:
- **Jogo antigo abre tudo.** A sua regra é melhor que a minha: não pede campo e não fecha porta de ninguém. Condição: a preferência do guia
  é gravada em "Começar", para o jogo novo não parecer antigo.
- **Lição 9:** o relógio corre. O que espera são as visagens, até ela andar.
- **"+38 Patacas":** sai. Abaixo de 2 minutos a capa mostra só a comitiva.
- **`Esc` em tela cheia:** nada depende dele. O botão "Menu" e o `P` bastam.

**Para `motor-expedicao`** (06-19). Aceito mexer na encostada: teto de 4 e metade até os 2 minutos. Contra o teto de 3, são 3% de quedas cedo no
lugar de 14%. Quem joga lê, aos 2 minutos: "A mata acordou. Agora encostar dói mais."

**Para `diretor-arte`** (05-08):
- "Cole aqui a cópia que você guardou.": **aprovo.**
- **Antes de "Rebrotar":** é a janela que o jogo já tem. Título "Rebrotar a clareira?", as listas "Fica" (com os laços) e "Volta ao começo", "Não
  tem volta.", e os botões "Agora não", cheio, e "Rebrotar", em contorno.
- **Osso na clareira:** sou contra. O CEO escolheu, na T1, cor em todo encantado e em nenhuma visagem. Ele em osso ali quebra a pergunta "quem
  está do meu lado?". No mapa todos têm cor, então lá o osso está certo.

### As decisões do CEO, uma linha cada

| Nº | Decisão | Recomendo |
|---|---|---|
| A1 | Clareira com quatro portas, no lugar do painel único | Sim |
| A2 | Capa de início sempre, com `Enter` para continuar | Sim |
| A3 | Tutorial dentro da primeira saída de verdade | Sim |
| A4 | Primeira saída, até os 2 minutos: 4 visagens e encostada pela metade | Sim |
| A5 | O jogo abre uma porta por vez. Jogo antigo abre com todas | Sim |
| A6 | A clareira rende com o Menu aberto | Sim |
| A7 | Configurações: a lista da seção 3 de `01c` | Sim |
| A8 | Trocar teclas: só as de ação, logo depois do Menu. Custo médio, confirmado | Sim |
| A9 | Nomes Venda, Porteira e Fogueira | Sim |
| D1 | Um Duelo por partida, um contra um | Sim |
| D2 | Se ele não cai em 60 s, vai embora | Sim |
| D3 | Quem vence leva +12% na bolsa | Sim |
| D4 | Na Promessa 0, dois golpes. As raízes entram na 1 | Sim |
| D5 | Aceitar que as Raízes chegam mais cedo | Sim: cada Promessa paga uma vez por mapa |
| D6 | Quando ele cai, nasce um broto, só desenho | Sim |
| D7 | Perigo do Duelo: jogar antes, espetáculo curto, ou mata que volta | Jogar antes |
| D8 | Corpo-Seco em osso também na clareira | Não: ali ele fica em tinta, pela T1 |

### 06-22 · diretor-arte para interface-jogo · responde
**Sobre:** a 06-20. **Aceito 1 e 3:** o risco leve só vai com o chão de papel, porque foi desenhado e medido nele, e a cabeça na faixa vira carimbo.
**Item 4, a linha de 11 cabe? Quase:** a mais comprida da amostra tem 9,3 ladrilhos e 86% dela aparece. A ponta vermelha pode ficar fora da tela, e por isso o
sinal é a forma. **Mudou o desenho:** o leque vermelho em volta da pessoa saiu (`partes/revisao-2c.md`, 18), e são 5 talhos a menos por aviso para pintar.
