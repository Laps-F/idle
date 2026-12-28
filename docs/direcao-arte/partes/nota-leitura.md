# Nota de leitura das versões do mapa

Etapa 3 da direção de arte. **Nota final** do `testador-gameplay`, 26/12/2026, segunda rodada. Quem desenhou foi o
`diretor-arte` (2, 3, 4 e combinada) e a `interface-jogo` (1b). Não consertei nada.

*Medida* saiu de script. *Olho* é o que vi nas imagens em tamanho real. *Opinião* e *dúvida* vêm marcadas. Não sou uma
pessoa: não digo o que é bonito nem o que diverte.

## 1. Resultado final

**Combinada** é a recomendação do `diretor-arte`: figuras da 3 no cenário da 4.

| Soma, de 14 | 1. Hoje | 1b. Consertado | 2. Fiel | 3. Chapada | 4. Leve | Combinada |
|---|---|---|---|---|---|---|
| Dia | 7 | 10 | 11 | 13 | 12 | 12 |
| Noite | não tem | não tem | 12 | 13 | 12 | 13 |
| Cinza | 1 | 5 | 10 | 12 | 11 | 11 |
| Daltonismo (pior de três) | 1 | 5 | 10 | 12 | 12 | 11 |

**A tabela que vale para decidir** é a de baixo. Ela tira "separar visagens entre si", em que cinco versões têm de 24% a
26%. É empate, mas o corte de 25% dava 1 para umas e 0 para outras.

| Soma, de 12, sem a pilha | 1. Hoje | 1b. Consertado | 2. Fiel | 3. Chapada | 4. Leve | Combinada |
|---|---|---|---|---|---|---|
| Dia | 7 | 9 | 11 | **12** | 11 | **12** |
| Noite | não tem | não tem | 12 | 12 | 11 | 12 |
| Cinza | 1 | 4 | 10 | **11** | 10 | **11** |
| Daltonismo (pior de três) | 1 | 4 | 10 | 11 | 11 | 11 |

- **A recomendação se sustenta pela leitura.** A combinada empata com a 3 em todas as condições, e nenhum aviso some.
- **Ela paga um preço: a parede.** Mato e água têm a beira igual à de hoje de dia, e mais fraca que a da 3 (seção 3).
- **Ninguém resolve a pilha.** Hoje, 18% separadas. Nas outras, de 24% a 26%.

**Critério por critério, de dia**

| Critério | 1 | 1b | 2 | 3 | 4 | Combinada |
|---|---|---|---|---|---|---|
| Achar a personagem | 0 (8º) | 0 (7º) | 1 (3º) | 2 (1º) | 1 (2º) | 2 (1º) |
| Ver o perigo | 1 | 2 | 2 | 2 | 2 | 2 |
| Separar visagem de cenário | 2 | 2 | 2 | 2 | 2 | 2 |
| Separar visagens entre si | 0 (18%) | 1 (25%) | 0 (24%) | 1 (25%) | 1 (25%) | 0 (24%) |
| Prêmio contra perigo | 2 | 2 | 2 | 2 | 2 | 2 |
| Ler vida | 1 | 2 | 2 | 2 | 2 | 2 |
| Ver o golpe próprio | 1 | 1 | 2 | 2 | 2 | 2 |

**Em cinza,** a personagem fica em 27º, 19º, 14º, 3º, 5º e 3º lugar, na mesma ordem de colunas. Os avisos que somem são
6, 3, 0, 0, 0 e 0, de 8.

## 2. Os problemas graves da primeira rodada

Os números vêm de `medir.py` e `conferir.py`, em `partes/metodo-leitura/`.

| Versão | Problema | Critério | Antes | Agora | Resolvido? |
|---|---|---|---|---|---|
| 2, 3 e 4 | Investida começa na cor do meu golpe | 15 ou mais | 0 | 50, 50 e 37 | **sim** |
| 2, 3 e 4 | Golpe levado não aparece | 500 px | 0 | 2.065 a 2.242 | **sim** |
| 2, 3 e 4 | Falta a chegada do Corpo-Seco | 500 px | 0 | 11.602 a 11.849 | **sim** |
| 2, 3 e 4 | Falta a luz do respiro | 500 px | 0 | tela toda | **sim** |
| 2 e 4 | Falta o Redemoinho | 500 px | 0 | 2.865 e 2.799 | **sim** |
| 2 | Vulto e Assombro na mesma tinta | 15 ou mais | 1 | 36 | **sim** |
| 2 | Golpe e Vulto na mesma tinta | 15 ou mais | 9 | 75 | **sim** |
| 2 | Neblina inteira e sumindo iguais | 15 ou mais | 6 | 46 | **sim** |
| 4 | Roda do toco some | borda de 50% | 0% | 88% e 66% (grama e trilha) | **sim, de dia** |
| 4 | Personagem se perde no Cerrado | até 3º lugar | 8º e 9º | 3º de dia, 2º à noite | **sim** |
| 1b | Três faixas somem em cinza | 0 de 8 | 3 | 3 | **não** |
| 1b | Corpo-Seco enterrado na pilha | 0,60 | 0,39 | 0,44 | **não** |

- **Combinada:** passa em todos os itens que valem para ela. Linha 50, golpe levado 2.272, chefe na pilha 0,77, roda do
  toco 78% e 77%.
- **Na 4, à noite,** a roda do toco cai para 42% e 46%. Na combinada, que usa a roda da 3, fica em 74% e 76%.
- **Os menos graves também saíram.** Barulho do cenário: a 2 foi de 0,18 para 0,09, e a 3, de 0,16 para 0,07. Vulto e
  Assombro em cinza, nas versões 3 e 4: de 1 para 18 e 19. A linha agora sai da beira do corpo. A Mula da 3 virou marrom
  e se lê como bicho.
- **Efeito colateral, sem gravidade:** com o Vulto mais escuro, a personagem da 3 caiu de 1º para 3º lugar em cinza.
- **Sobre a 1b:** os nove consertos são os mesmos das outras. Trama na faixa, golpe cor de papel e recorte amarelo não
  estão entre eles, e são o que ainda separa a 1b das demais.

## 3. Mato e água ainda se leem como parede?

*Medida* nos dois mapas, em 1.368 pontos de beira de mato e 1.512 de água. "Beira" é o contraste no contorno. "Cor" e
"cinza" são a diferença entre o miolo da parede e o chão.

| Versão | Hora | Mato: beira, cor, cinza | Água: beira, cor, cinza |
|---|---|---|---|
| 1. Hoje | dia | 2,8 · 21 · 20 | 1,8 · 46 · 16 |
| 3. Chapada | dia | **6,3** · 18 · 21 | **3,4** · 44 · 33 |
| **Combinada** | dia | 2,8 · **12** · 15 | 1,8 · 33 · 17 |
| 3. Chapada | noite | 2,8 · 23 · 23 | 2,7 · 35 · 26 |
| **Combinada** | noite | **2,0** · 18 · 18 | **2,1** · 31 · 19 |

- **De dia, a parede da combinada tem a mesma beira de hoje.** A água também se separa em cinza como hoje. O mato perde:
  a cor dele se afasta do chão pouco mais que a metade de hoje.
- **À noite, a beira cai para 2.** Não há com o que comparar hoje, porque o mapa não tem noite.
- **Contra a 3, perde sempre.** A beira de tinta da 3 dá mais que o dobro no mato, de dia.
- *Olho:* de dia, à noite e em cinza, mato e água continuam blocos inteiros, com folhas e ondas. Imagem:
  `capturas/leitura/09-parede-noite-em-cinza.jpg`. O que se perde é a pressa: a beira não salta mais.
- **Um detalhe troca os papéis.** A lama tem beira de tinta grossa (10,0), e a parede não (2,8). A lama deixa passar, e
  parece mais sólida que o mato. Hoje a diferença é menor: 4,3 contra 2,8. `combinada.js` diz que troca a lama pela da
  4, que tem 5,9, mas o código só troca chão e cenário.
- *Opinião:* não reprova. Uma beira um pouco mais escura no mato e na água, sem chegar à tinta, daria folga. Só gente
  responde se a parede se vê em 1 segundo.

## 4. Biomas da combinada

| Papel | Dia | Noite | Personagem, dia e noite | Mato e chão: cor, cinza (dia) |
|---|---|---|---|---|
| Mata Atlântica | 12 | 13 | 1º e 1º | 12 · 15 |
| Caatinga | 12 | 13 | 1º e 1º | 15 · 19 |
| Amazônia | 13 | 13 | 1º e 1º | **6 · 7** |
| Cerrado | 12 | 12 | 2º e 2º | 13 · 16 |
| Pantanal | 12 | 12 | 1º e 1º | não medi |
| Pampa | 12 | 13 | 1º e 1º | não medi |

- **Nenhum papel reprova, e nenhum aviso some em cor.**
- **A Amazônia é o papel mais fraco para a parede.** O mato quase tem a cor do chão. Sobra a beira de 2,7. Antes de usar
  esse papel, a beira precisa escurecer.
- **A Caatinga é a mais fraca para a linha de investida:** à noite, a cor fica em 26, e o corte é 25.
- **Noite em cinza,** nos quatro primeiros papéis: a linha fica em 2,9, e o corte é 3. A soma vai de 9 a 11. *Olho:* a
  beira dupla de tinta e papel ainda aparece, e o método não soma as duas.
- **O urucum sozinho não basta** à noite em nenhum papel (1,7 a 2,2), nem de dia na Amazônia (2,9). A beira de tinta e
  papel não pode sair de nenhum aviso.
- **A tinta passa em todos:** de 8,3 a 11,8 de dia e de 4,9 a 6,3 à noite.
- **Limite:** o jogo só tem mapas da Mata Atlântica. Os outros são o mesmo mapa com outra tinta.

## 5. Conserto contra estilo

| Falha | 1. Hoje | 1b. Conserto | Combinada | Quem resolveu |
|---|---|---|---|---|
| Linha de investida: borda legível | 0% | 86 a 100% | 100% | o conserto |
| Linha à vista na pilha do Brejo | 19% | 62% | 58% | o conserto |
| Visagem lenta: borda legível | 0% | 80% | 100% | o conserto |
| Vida baixa: sinal perto da figura | 0 px | 895 px | 1.294 px | o conserto |
| Pilha: silhuetas separadas | 18% | 25% | 24% | o conserto, um pouco. **O estilo, nada** |
| Avisos que somem em cinza | 6 de 8 | 3 de 8 | 0 | trama e beira de tinta na faixa |
| Golpe próprio perto do perigo | 2 de 6 | 2 de 6 | 0 | golpes cor de papel |
| Achar a personagem, lugar | 8º | 7º | 1º | recorte amarelo |

- **O conserto vale mais da metade do ganho de dia:** 3 dos 5 pontos. **Em cinza, não:** 4 dos 10.
- *Opinião, não testada:* trama, golpe em papel e recorte amarelo são regras, e caberiam no mapa de hoje.
- **Para o CEO:** a leitura não obriga a trocar de estilo, e também não impede. A 3 e a combinada se leem melhor que a
  1b.

## 6. Ordem, só pela leitura

1. **3, chapada.** Empata em pontos com a combinada, e a parede dela é a mais firme, de dia e à noite.
2. **Combinada.** Mesmas figuras e mesmos avisos. Cenário mais calmo (risco forte em 4% do chão, contra 7% na 3). Perde
   só na parede. **A distância para a 3 é pequena:** se o motivo da escolha for unir as telas, a leitura não atrapalha.
3. **4, leve.** Perde um ponto em achar a personagem, e a roda do toco enfraquece à noite.
4. **2, fiel.** Melhorou muito e não confunde mais as visagens. Em cinza, a personagem ainda cai para 14º.
5. **1b, hoje consertado.** Barata, resolve o pior, e ainda depende da cor para o perigo.
6. **1, hoje.**

*Mudou da primeira rodada:* a combinada entrou em 2º. A ordem das outras é a mesma. A distância entre a 2 e as de cima
diminuiu.

## 7. A recomendação usa números que batem?

Conferi `partes/recomendacao.md`.

| Número | Bate? |
|---|---|
| Risco forte em 4% do chão, 7% na 3 e 5% hoje | sim: 3,6%, 7,4% e 4,6% |
| Personagem em 1º em cinco papéis, dia e noite, e 2º no Cerrado | sim |
| Nenhum aviso some, nem em cinza | sim de dia. **À noite, em cinza, a linha fica em 2,9, e o corte é 3** |
| 1b leva de 7 para 10 pontos de dia | sim |
| Com papel jornal, a personagem cai do 1º para o 5º na cena de 30 | sim |
| De 23% a 25% separadas, contra 18% | **não: agora é de 24% a 26%.** O 23% era da primeira rodada |
| 17 arquivos, 36 desenhos, 12 testes, 107 e 249 peças | não conferi: não é medida minha |

Falta dizer nela que a lama ficou com beira mais forte que a parede.

## 8. O que o olho viu e a nota não pega

- **O recorte amarelo é mais forte do que a nota diz.** Ele não aparece em mais nada do mapa. A fila de destaque usa a
  cor média, e quase não o vê.
- **O recorte e o aro cobrem a ponta da seta.** Perto da personagem, a linha fica de 48% a 74% à vista na combinada, e
  de 55% a 88% na 1b.
- **Linha dentro da faixa:** é urucum sobre urucum. Só a beira de tinta e papel a separa.
- **Na 2,** o encantado em campo ainda é um cartão amarelo. Acha-se fácil, mas é difícil dizer qual é.
- **"!" em balão, um por grupo,** é bem mais claro que vários "!" soltos. Vale para a 2, a 3, a 4 e a combinada.

**Limites.** Medida em quadro parado: movimento não entra. O corte de cada nota é escolha minha, fora o contraste de 3.
Na janela de 1024, a combinada mantém 12 e 11, e nenhum aviso some. Não testei pessoas, celular nem tela 2x.

**Perguntas ao CEO**

1. Na combinada, você vê em 1 segundo por onde não dá para passar, de dia e à noite?
2. A lama parece um lugar por onde se passa?

## 9. Histórico: a primeira rodada

| Soma, de 14 | 1 | 1b | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Dia | 7 | 10 | 12 | 12 | 11 |
| Noite | não tem | não tem | 12 | 12 | 13 |
| Cinza | 1 | 5 | 11 | 12 | 11 |
| Daltonismo | 1 | 5 | 11 | 11 | 10 |

- **A soma quase não mudou, e a leitura mudou.** Os graves da primeira rodada eram justamente o que a nota não via: a
  linha na cor do golpe, os estados que faltavam e a tinta igual na 2. Por isso existe o `conferir.py`.
- **Contrato conferido nas duas rodadas:** esconder um nome que não existe muda zero pixels, as visagens estão no lugar,
  e a versão 1 é igual ao jogo, pixel por pixel.
- **Ajustes feitos no método na primeira rodada,** iguais para todas: a busca do contorno foi de 3 para 5 pixels, e o
  medidor espera as letras carregarem. Com 3 pixels, a 1b teria 8 de dia.
- **Imagens:** `capturas/leitura/05` a `07` são da primeira rodada. `08-final-seis-versoes.jpg` e
  `09-parede-noite-em-cinza.jpg` são desta.

**Refazer:** `python3 medir.py <versao>.js --nome X --saida <pasta>` (aceita `--bioma caatinga`) e
`python3 conferir.py <versao>.js`. A conta da parede é `python3 parede.py`, na mesma pasta.
