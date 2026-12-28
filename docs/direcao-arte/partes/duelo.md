# O Duelo com o Corpo-Seco

Regra proposta pelo `designer-jogo` em 27/12/2026. O CEO decidiu "fazer já e com o Duelo único". O jogo **não mudou**:
o `motor-expedicao` testa numa cópia, e as medidas estão em `duelo-medidas.md`. **A seção 12 é a palavra final.** A 11
é a revisão feita depois da primeira medida. As duas valem sobre o que estiver antes delas.

**Em uma frase:** o galo canta, a mata se esvazia, e sobram você e ele por até 60 segundos.

## 1. O problema, com fatos

- O Corpo-Seco chegou três vezes para o CEO e nunca caiu. O robô **cauteloso**, que não vai atrás dele, venceu 0 de
  60, e sobravam 80% da vida (`docs/leitura-26-12.md:27-29`). O **agressivo**, que caça, já vence 87% hoje na
  diferença 0 (`duelo-medidas.md`, seção 2).
- **A causa é a mira. Medido:** só esvaziar a mata leva o cauteloso de 2% para 86% de vitórias.
- **Conta minha, que serviu de partida:** uns 54 golpes sem bênção e uns 30 com, na vida de hoje. O teste subiu a vida
  dele de 0,6 para 1,3, para o tempo caber entre 25 e 45 segundos.
- Ele anda a 1,54, e a pessoa, a 4. Com um golpe só, a investida, andar em volta dele de longe não teria perigo
  nenhum. Por isso o Duelo precisa de golpes novos.

## 2. O que "único" quer dizer

Eu li assim: **um por partida, e um contra um.** Outras leituras possíveis:

- Um Duelo diferente em cada mapa. É conteúdo novo, e cabe depois.
- Só vale na primeira vez que ele cai. Eu não faria: tira o fim de todas as outras partidas.

## 3. A passagem

| Tempo | O que acontece | Peça que já existe |
|---|---|---|
| 10 s antes | A cabeça e o nome dele batem por 1,5 s, e a contagem vai para a faixa de cima | `01b`, grupo 5 |
| 6 s antes | O galo canta, e a luz baixa. As visagens perdem a pista e vão embora. Nenhuma nasce | O respiro das viradas, `retreatUnseen` |
| 0 s | Quem ainda está à vista se desfaz em névoa. Ele nasce entre 6 e 9 ladrilhos, **dentro da tela** | `updateBoss` |
| 1,5 s depois | Ele dá o primeiro golpe. Antes disso, só anda | |

- As visagens que foram embora **não contam como vencidas**. O jogo guarda quantas eram.
- Lama, marcas e projéteis somem no zero. Tocos e Botija já não existem: nenhuma virada começa nos 30 segundos antes
  dele.
- Pegadas ficam no chão.
- **Durante o Duelo não nasce ninguém.** Um contra um é um contra um.

## 4. A luta

O golpe comum não ganha regra nova: com uma visagem só no mapa, a mais perto é ele. A pessoa tem de entrar nos 4
ladrilhos para bater, e é isso que faz a caça.

| Golpe dele | O aviso no chão | Aviso | O que a pessoa faz | Se acerta |
|---|---|---|---|---|
| **Investida** (a de hoje) | Linha que segue a pessoa e trava no fim | 1,1 s | Anda de lado sem parar. Se ele bate em árvore ou água, fica **tonto 2,5 s**. Mudou na seção 11 | 12% da vida |
| **Varrida** | Roda em volta dele, 2,2 ladrilhos | 1,1 s | Sai de perto. Do centro à beira são 0,55 s andando | 12% da vida |
| **Raízes secas** | 3 marcas, uma a cada 0,35 s: na pessoa e para onde ela anda. Raio 0,9 | 1,2 s cada | Muda de rumo. Reto e parada, acerta | 10% cada, no máximo 2 |

- **Entre um golpe e outro, 1,8 s.** É a hora de bater.
- **Como ele escolhe:** perto, até 2,5 ladrilhos, varrida. De 2,5 a 6, investida. Longe, ou depois de duas investidas
  seguidas, raízes. Sem sorteio: quem presta atenção aprende.
- **Tonto:** não anda, não bate, e leva **1,5 vez** o dano. É a única jogada que rende mais, e pede risco: chamar a
  investida com uma árvore atrás. A árvore, que era só abrigo, vira arma.
- **Abaixo de metade da vida:** o intervalo cai de 1,8 para 1,3 s. Uma fase só. Nada de golpe surpresa.
- **Encostar nele** continua custando o de hoje.
- O tempo de reação que uso é o do robô, 0,3 s. Todos os avisos deixam sobra de 0,2 s ou mais.

**Os especiais continuam valendo**

| Especial | No Duelo |
|---|---|
| Redemoinho | Nada acerta por 1 s: atravessa um golpe. Não empurra o chefe para longe do golpe |
| Pés virados | Ele perde a pista por 1,5 s, metade do normal, e atrasa o próximo golpe |
| Canto | Cura, como hoje |
| Assobio | Ele fica lento por 2 s, metade do normal |
| Rastro de fogo | Bate e queima, como hoje |

**Efeito colateral a aceitar:** bênção por visagem vencida (Água benta e a barra de bênção) não funciona por 60
segundos.

## 5. Os casos

| Se | Acontece |
|---|---|
| **A pessoa foge** | Pode. Ele segue de qualquer distância. A mais de 6 ladrilhos, usa as raízes. O tempo corre contra ela |
| **Sai pela passagem** | Volta com a bolsa inteira, como sempre. A Promessa não é cumprida |
| **Troca de encantado** | Como hoje, a cada 3 s. O golpe que já estava avisado continua no mesmo lugar |
| **Alguém cai** | Entra quem está de pé, e o intervalo dele recomeça do zero |
| **Todas as pessoas caem** | "A comitiva te trouxe de volta." Bolsa inteira |
| **Ele cai** | Vencido. A Promessa é cumprida na hora. A mata volta |
| **Passam 60 s** | Ele volta para a terra. Não há segunda chance na partida. A mata volta |
| **Acabam os 5 minutos** | A partida termina completa, com o bônus de quem chegou ao fim. A Promessa, só com ele vencido |

Na Promessa 0, ele chega aos 4:00, e os 60 segundos acabam junto com a partida. O relógio dos 5 minutos não muda.

**Como a mata volta:** 3 segundos de silêncio, e as visagens entram pela beira, no ritmo de sempre e com o mínimo na
tela. As viradas que faltavam seguem na hora delas. A que caiu durante o Duelo não volta.

## 6. O prêmio

- **O de hoje fica:** ele rende como chefe da clareira, com amuleto garantido, e cumpre a Promessa.
- **As visagens que fugiram caem com ele.** Na primeira versão, entravam uma a uma na bolsa. Medido: são 18, e valem
  de 3% a 4%, e não os 8% da minha conta. Quem vence ficava em 0,94 do que teria sem Duelo. **Mudou na seção 11
  (D3).**
- **Quem não vence** fica sem essas visagens, e com toda a bolsa que já tinha.
- **O atalho de chegar com muitas visagens vivas não existe:** o robô mediu, e com a D3 nova ele some de vez.

| Regra do CLAUDE.md | Como fica |
|---|---|
| 1, a bolsa nunca se perde | De pé nos oito casos |
| 2, a volta rende o da clareira | De pé. O tempo do Duelo conta como tempo de expedição |
| 4, bônus da Promessa só com ele vencido | De pé |
| 5 a 7, Promessas e Raízes | Não mudam. **Mas ele vai cair mais vezes, e as Raízes vão entrar mais.** O robô mede |
| 10, a cena nunca é salva | De pé |
| 11, mesma seed, mesmo resultado | Os golpes não usam sorteio |

## 7. O que muda por Promessa

| Promessa | O que muda |
|---|---|
| 0 | Só investida e varrida. É onde se aprende |
| 1 em diante | Entram as raízes secas |
| 2 em diante | Ele chega mais cedo, como hoje. O Duelo continua com até 60 s, e sobra partida depois |
| Com "Jeito apressado" | O intervalo entre golpes encurta 25%, como o agravo já faz com investida, sumiço e lama |
| Com "Corpo aberto" | Os golpes dele tiram mais, como as encostadas |
| Com "Cerco" e "Ondas ligeiras" | Nada durante o Duelo. Valem antes e depois |

## 8. A primeira vez e os textos

A lição aparece no primeiro Duelo da pessoa, quando nenhuma saída do Diário tem `bossReached`.

| Quando | Texto |
|---|---|
| Galo | "O Corpo-Seco vem aí." |
| Lição 1, 2 s depois do galo | "A mata fugiu. Agora é você quem caça." |
| Lição 2, na primeira investida, mundo parado | "Ele mira à sua frente. Mude de rumo." |
| Lição 3, na segunda investida com árvore atrás | "Faça ele bater numa árvore: ele fica tonto." |
| Lição 4, na primeira varrida, mundo parado | "Risco em volta dele. Saia de perto." |
| Lição 5, nas primeiras raízes | "As raízes vão atrás de você. Mude de rumo." |
| Painel "O que vem" | "Só você e ele. Vencer cumpre a Promessa." |
| Metade da vida dele | Sem texto: a casca racha e a barra ganha um talho |
| Faltam 10 s, uma vez, em cima da pessoa, por 1,5 s | "Ele vai embora em 10 s." |
| Tonto | "Tonto!", em cima dele |
| Vencido | "Vencido" e "Promessa cumprida" |
| Bolsa | "As que fugiram caíram junto: +12% na bolsa" |
| Ele vai embora | "Ele voltou para a terra. Fica para a próxima." |

## 9. O que o robô mede, e a meta

Contra a versão de hoje, com as mesmas seeds: Beira e Brejo, uma pessoa e trio, perfis `cauteloso` e `agressivo`,
reação de 0,3 s, na diferença de nível 0 e na +2.

**As metas valem as da seção 11.** Esta é a tabela da primeira rodada, corrigida no que estava errado:

| Medida | Hoje | Meta da 1ª rodada | Medido na 1ª rodada |
|---|---|---|---|
| Vencem, diferença 0, agressivo | 87%, e não 0% | 50% a 65% | 94% |
| Vencem, diferença 0, cauteloso | 0% | 30% a 50% | 50% |
| Vencem, +2, agressivo | 48%, e não 0% | 20% a 35% | 70% |
| Todas caem no Duelo | 15% caem nesse minuto | Até 20% | **0%** |
| Golpes dele que acertam | não existe | 15% a 35% | **de 0% a 1%** |
| Bolsa vencendo, sem o bônus da Promessa | 1 | 1 a 1,15 | 0,94 |

**Alavancas, na ordem de mexer:** vida dele, intervalo entre golpes, dano por golpe, tempo tonto. O **aviso é a
última**: encurtar aviso castiga gente antes de castigar o robô.

**O limite do robô:** ele não sabe caçar com árvore. Se ele vencer dentro da meta sem usar o tonto, para gente vai ser
mais fácil.

## 10. Decisões do CEO

| Nº | Decisão | A | B | Recomendo |
|---|---|---|---|---|
| D1 | O que é "único" | Um por partida, um contra um | Um diferente em cada mapa | A agora, B depois |
| D2 | Se ele não cai em 60 s | Vai embora | Fica, e as visagens voltam, como hoje | A |
| D3 | Quem vence leva as que fugiram | Valem **+12% na bolsa**, sempre igual. A bolsa vai a 1,01 (medido) | Uma a uma, como no teste: 0,94, quase o mesmo de quem não vence | A |
| D4 | Golpes na Promessa 0 | Dois. O terceiro entra na 1 | Os três desde o começo | A |
| D5 | Raízes chegam mais cedo: o cauteloso vai de 0,1 para 3,6 por hora, e o agressivo, de 7,5 para 9,5 (medido com a corrida de 11) | Aceitar. Cada Promessa paga uma vez só por mapa, então o total não muda | Baixar a Raiz por Promessa | A |
| D6 | Quando ele cai, nasce um broto onde ele estava (ideia do `diretor-arte`, 06-04) | Sim: é a história da capa. Só desenho, sem prêmio | Só o carimbo | A |
| D7 | O que fazer com o perigo que falta (seção 12) | Jogar uma partida de verdade, e escolher depois. **B:** Duelo de espetáculo, curto | **C:** a mata volta aos poucos no meio | A |
| D8 | O Corpo-Seco em osso também na clareira | Não: na clareira ele fica em tinta | Sim, cor de osso nas duas telas | A |

**O que me faria mudar de ideia:** quem joga parar de andar para ler o chão, ou vencer só rodando em volta dele de
longe. Aí os golpes estão errados, e não os números.

## 11. Depois da primeira medida

**O que aprendi.** A mira era a causa, e esvaziar a mata resolve a vitória. Mas os golpes acertam de 0% a 1%, ninguém
cai, e o Duelo virou o minuto mais calmo da partida. O registro da fala do CEO de 24/12 diz: "O desafio de
verdade seria talvez só o chefe, e dá para chegar nele com certeza" (`docs/DIRECAO.md:46`).

**Por que não pegam:** os três têm a mesma resposta, que é andar sem parar. Quem anda de lado nunca precisa ler o
chão. Mais dano ou menos descanso não mudam isso, e o aviso eu não encurto. **O que falta é uma pergunta que
"continuar andando" não responda.**

### As três mudanças

**1. A investida mira à frente de quem anda, e trava antes de correr.**

| | Antes | Agora |
|---|---|---|
| Aviso inteiro | 1,1 s | 1,1 s, igual |
| Mira | Onde a pessoa está, até o fim | **Onde ela vai estar** quando ele chegar, se seguir no mesmo rumo e passo. Até **7** ladrilhos à frente (era 5) |
| Corrida | 6 por segundo, até 6 ladrilhos | **9 por segundo, até 11 ladrilhos** (era 8) |
| Trava | No fim do aviso | Aos 0,75 s. A linha fica parada e muda de forma nos **0,35 s** finais |
| Tonto | Qualquer árvore, água ou beira | Só **árvore de dentro do mapa**, depois de correr 2 ladrilhos ou mais. Continua 2,5 s e 1,5 vez o dano |

- **Por que mexer na corrida:** fiz a conta. A 6 por segundo, quem anda de lado a 3,5 ladrilhos dele não é alcançada
  nem com a mira à frente. A 9, é: ele chega em 0,56 s, junto com ela. Quem dá voltas também é pega.
- **Resposta justa:** a linha aparece à sua frente. Quando ela trava, mude de rumo. No pior caso, parada a 2,5
  ladrilhos, são 0,35 s da trava mais 0,28 da corrida: 0,63. Reagir em 0,3 e sair 0,6 ladrilho pede 0,45. Sobra **0,18
  s**. Andando, sobra o dobro.
- **O que deve mover:** acaba com a volta sem fim em torno dele. O tonto deixa de sair de graça, então o agressivo
  demora mais.
- **O Vulto não muda.** A lição da abertura, "Ande de lado sem parar", vale para ele. O chefe pede o contrário, e por
  isso tem a lição própria.

**2. A varrida ganha raízes por fora, da Promessa 1 em diante.**

- Junto com a roda de 2,2, acendem **3 raízes** num arco em volta dele, a 45 graus uma da outra. O arco fica **onde a
  pessoa estaria se fugisse reto**: entre 3,5 e 7 ladrilhos dele. Parada conta como quem foge para longe dele. A roda
  bate aos 1,1 s, e as raízes, aos **1,3 s**.
- **Resposta justa:** saia da roda, e **não siga reto**. Entre a roda e o arco sobra uma faixa livre, e os outros 5 de
  8 lados estão abertos. Correr para longe sem olhar, que hoje resolve tudo, apanha.
- **Garantia escrita na regra:** antes de acender, o jogo confere se existe uma saída em linha reta, com reação de 0,4
  s, sem parede no caminho. Se não existir, tira a raiz do meio. Se ainda não existir, bate só a varrida.
- As raízes soltas, de longe, ficam como estão. Na Promessa 0 a varrida continua sozinha.
- **O que deve mover:** quem fica colado nele para bater mais (o agressivo) passa a escolher por onde sai.

**3. A vida dele depende de quantas pessoas saíram.** *Caiu na segunda medida: fica 1,3 para todo mundo (seção 12).*

| Saíram | Vida, no lugar do 1,3 |
|---|---|
| 1 | 1,4 |
| 2 | 1,25 |
| 3 | 1,1 |

- **O que deve mover:** a distância entre sozinho e trio na diferença +2, que hoje é de 75 pontos no agressivo. Se na
  diferença 0 o trio passar do sozinho em mais de 20 pontos, volte para um número só e me diga.

**O prêmio não é a quarta mudança da luta. É a D3.** Quem vence leva +12% na bolsa, no lugar de contar as 18 visagens
uma a uma. Pela conta, 0,91 x 1,12 dá 1,02. É um multiplicador, então não pede rodada de robô: basta um teste.

### O que o robô mede, e o que fica para gente

A meta de 15% a 35% de acertos **sai do robô**. Ele desvia por conta, e não por olho. No lugar dela:

| O robô responde | Meta |
|---|---|
| Existe saída, em cada golpe e em cada par? Reação de 0,4 s, andando a 4 | Sempre. Uma falha já reprova |
| Quanto tempo sobra para quem reage em 0,3 s? | 0,15 s ou mais nos piores 10% |
| E para quem reage em 0,5 s? | Zero ou mais, na metade dos casos |
| Boneco **parado** apanha? | 90% ou mais de cada golpe |
| Boneco que **anda reto** apanha? | Investida e raízes, 70% ou mais |
| Boneco que **sai da roda e segue reto** apanha das raízes de fora? | 70% ou mais |
| Boneco que **dá voltas** nele a 3,5 ladrilhos apanha? | Investida, 40% ou mais. É a jogada que matava o Duelo |
| Todas caem no Duelo, diferença 0, com reação de 0,6 s | De 5% a 20%. **Zero reprova** |
| Vencem, diferença 0 | Cauteloso de 30% a 55%. Agressivo até 85% |
| Vencem, +2, agressivo | Até 60% |
| Tempo até vencer | De 25 a 45 s. Na Promessa 0, até 55 |
| Partidas concluídas na Promessa 0, contra hoje | De 10 pontos a menos a 5 a mais |

Aceito que os dois perfis não caibam na mesma meta: caçar tem de valer mais que fugir.

| A sessão do CEO responde | Como |
|---|---|
| Quantos golpes acertam gente | Contador por tipo, só na versão de teste. Espero de 15% a 35% |
| Foi o momento mais difícil da partida? | Perguntar o que aconteceu no fim, antes de perguntar se foi difícil |
| A pessoa leu o chão ou só correu? | "O que você fez quando a linha travou?" |
| Alguém usou a árvore de propósito? | Contar os tontos, e perguntar |

**Se a segunda rodada ainda der zero queda** com reação de 0,6 s, paro de mexer em número. Levo ao CEO a escolha entre
um Duelo de espetáculo, curto e vistoso, e um com a mata voltando aos poucos no meio dele.

## 12. Depois da segunda medida

A segunda rodada foi a última. Os números estão em `duelo-medidas.md`.

**O que fica e o que volta**

- **Investida:** fica, com a corrida até **11** ladrilhos e a mira até **7** à frente. A minha conta valia para quem
  está a 3,5 ladrilhos na trava, e quem anda de lado já se afastou antes dela. Com 8, ele pegava 0% de quem anda de
  lado. Com 11, 75%, e o tempo de resposta não muda. O preço é uma linha maior no chão.
- **Varrida com raízes por fora:** fica. Pega quem foge reto.
- **Vida por pessoas que saíram:** **sai.** O trio passou o sozinho em 32 pontos, e o meu limite era 20. Volta o 1,3
  para todo mundo.
- **+12% para quem vence:** fica. A bolsa foi de 0,94 para 1,01.
- **Zero queda na diferença 0, até com 0,6 s de atraso.** Pela regra que eu escrevi, paro de mexer em número.

### D7: três saídas para o CEO

| | A. Jogar antes de escolher | B. Duelo de espetáculo | C. A mata volta no meio |
|---|---|---|---|
| Como é | A regra de hoje, desenhada, numa versão de teste. O CEO joga uma ou duas partidas na Promessa 1 | A vida dele volta para 0,6. Cai em uns 12 s (medido na 1ª rodada, no agressivo) | Com ele em metade da vida, o galo canta de novo. Entram 3 visagens a cada 10 s, até 5 no mapa |
| O que a pessoa sente | Ainda não se sabe. O robô não erra o chão como gente | Alívio e festa. Ele é o prêmio de quem chegou, e não a prova | Aperto. Olhar para ele e para as costas ao mesmo tempo |
| Custo | A tela do Duelo, que B e C também pedem | O menor: um número | O maior: regra, medida nova e uma mira que escolha o chefe. Sem ela, volta o defeito que matava a luta |
| Risco | Mais uma rodada antes de fechar | Contraria a fala de 24/12: "o desafio de verdade seria talvez só o chefe" | Sujar o melhor momento de leitura do jogo |

**A volta da mata respeita o "único"?** Pela metade. Continua um Duelo só por partida. Mas deixa de ser um contra um,
que é a outra parte de como eu li a palavra. Se para o CEO "único" era ele e você, sozinhos, a C está fora.

**Recomendo a A.** Medimos tudo o que o robô sabe responder. Falta saber se gente lê a linha que trava. Depois da
partida:

- **Ele apanhou duas vezes ou mais, ou caiu:** fica como está.
- **Quase não apanhou, e achou parado:** C.
- **Quase não apanhou, e gostou do momento:** fica como está. A calma era boa.
- **Achou comprido:** B.

### O Curupira sozinho

- **Fato:** 16 partidas por caso. Sozinho, ele só vence no ataque: 75% na diferença 0, em 56 s, e 7% na Promessa 0
  (1 de 14). Nos outros quatro casos, 0%. O Saci vence 100% onde ele vence 75%. Quem escolhe o Curupira no começo encontra um chefe que quase não
  cai.
- **Fato:** o jeito dele é o golpe que sai também para trás (`src/data/attacks.ts:44-47`). No Duelo não há ninguém
  atrás. E os Pés virados adiam o golpe do chefe, mas o relógio de 60 s não espera.
- **Conserto que proponho, só para ele e só no Duelo, sem medida:**
  1. **O golpe de trás dá a volta e acerta o Corpo-Seco,** com a mesma força menor que já tem. É a cara dele: o que
     parece ir embora, volta.
  2. **Com os Pés virados, o chefe fica de costas,** e leva 1,5 vez o dano por 1,5 s, como no tonto. O especial que
     hoje só atrasa vira a hora de bater.
- **Meta:** vencer na diferença 0 entre 60% e 95% no ataque, e entre 25% e 55% na cautela, sozinho. Se passar, tire o
  item 2 primeiro.
- **O que não faço:** dar mais vida, ou mudar a mata dele. O defeito está no Duelo.
- **Dúvida:** ninguém separou quanto é o golpe lento e quanto é o especial. O motor mede um conserto de cada vez,
  quando voltar a isto.

