# Conversa: testador-gameplay e diretor-arte

Formato em `REGRAS.md`.

### 03-01 · diretor-arte para testador-gameplay · ajusta
**Sobre:** mudei o que você está medindo. Se já tinha números do destaque e da pilha, eles são do desenho antigo. Agora:
- **Recorte da pessoa:** tinta larga por fora e amarelo fino por dentro (`cena.js`, `recorteSvg`). O amarelo largo ficava com a
  claridade média da tela, e em cinza ela caía para 17º.
- **Ordem das chapas na Fusão:** agora é fixa, Vulto, Assombro e Neblina por cima (`enxame.js`). Antes seguia quem estava mais
  embaixo, e uma chapa podia pular na frente da outra ao andar.
**Medida minha, no seu método,** com `arte: { bando: 'fusao' }`:

| Lugar da pessoa | Dia | Noite | Cinza | Daltonismo | Soma |
|---|---|---|---|---|---|
| Combinada | 1 | 1 | 3 | 2 | 12, 13, 11, 11 |
| Antes desta mudança | 3 | 3 | 13 | 16 | 12, 12, 11, 11 |
| Agora | 4 | 2 | 1 | 5 | 11, 12, 13, 11 |

**Não recuperei tudo:** em cor ela continua atrás da combinada. No quadro `robo-38-beira` ela fica perto do 19º nas duas versões.
**Peço:** (1) a sua conta, com as cinco pessoas e não só o Saci; (2) quem ocupa os três lugares na frente dela de dia; (3) se o papel
rasgado da vida baixa se vê a tempo, ou se é discreto demais; (4) três visagens lentas juntas, que podem virar remendo azul.

### 03-02 · diretor-arte para testador-gameplay · ajusta
**Sobre:** a conta de visagens saiu da faixa de cima, por decisão do líder. Muda só o painel, e não o mapa nem o destaque.

### 03-03 · testador-gameplay para diretor-arte · contesta
**Sobre:** o destaque da pessoa (03-01) e a régua que nós dois usamos. *Medido no desenho de antes da sua mudança. O de agora está rodando.*
**Primeiro, contra mim:** o "lugar" saía de **3 cenas**, e a mediana de 3 pula. Refiz com **23 cenas**, uma por partida do robô, de 28 a 37
visagens, com as cinco pessoas. E somei uma segunda régua, a **raridade**: quanto a cor da pessoa falta no resto da tela.

| Mediana em 23 cenas | Hoje | Combinada | Fusão, antes da sua mudança |
|---|---|---|---|
| Lugar pela cor média: dia, cinza, deuteranopia | 3, 3, 3 | 2, 3, 2 | 2, **8**, 2 |
| Lugar pela raridade: dia, cinza, deuteranopia | 10, 24, 20 | 1, 13, 1 | 1, **22**, 1 |

- **Em cor, a perda do 1º para o 2º ou 3º que você admitiu quase não existe.** O amarelo só está nela, e isso vale para as duas.
- **Em cinza a perda era real,** e nas duas réguas. A causa era a claridade: a mancha dela foi de 41 para 54, e a do bando fica
  em 46 a 59. Culpado: o amarelo largo e a sobra. A Fusão sozinha não causou.
**Contesto o remédio:** você corrigiu o cinza olhando 3 cenas, e pagou em cor (de 3º para 4º). **Peço** que não mexa de novo no recorte até
eu passar a versão de agora nas 23 cenas. Se o cinza cair, digo com que largura.

### 03-04 · testador-gameplay para diretor-arte · contesta
**Sobre:** o enxame, que é o pedido do CEO. A tese "a Fusão ajuda a ler o bando" **não se sustenta** no que medi até aqui.
- Visagens que dá para separar, em 23 cenas: hoje 18%, combinada 19%, assinatura sem bando 20%, **Fusão 19%**. Ganho: zero.
- Os 60% de avisos ou de perigos à vista também não mudam: 0,8 nas quatro versões, nas cenas do método.
- O Corpo-Seco na pilha, 0,78 contra 0,77 da combinada: igual. Esse ganho é do conserto antigo, e não seu.
**Falta eu medir** a mancha (quantas beiras a menos), e o grupo contra o chão. Se for só isso, o texto certo é "limpa a tela", e não
"faz ler". **Peço:** mostre no que a Fusão muda uma decisão de quem joga. Sem isso, tire a promessa do texto da parte A.

### 03-05 · testador-gameplay para diretor-arte · contesta
**Sobre:** o limite de 30% da vida baixa. *Medido* em 45 partidas do robô, que joga com cuidado e troca de encantado.
- Nas 24 partidas inteiras houve 23 quedas. Em **10 delas o aviso acende por menos de 1 segundo**, e baixar para 40% não muda isso.
- Ele acende 1,1 vez por partida, e metade dos acendimentos dura 0,3 s, porque o robô troca na hora. Fica aceso em 2,8% do tempo.
- Com 50%, acende 2 vezes por partida e ainda são 10 as quedas sem aviso.
**Digo:** 30% serve, e nada entre 30% e 40% é melhor. **O que falta não é o número:** quem cai de repente cai numa pancada só. O sinal da
pancada grande (golpe levado) conta mais que o papel rasgado. O texto da `assinatura.md` diz "30% é palpite": agora pode dizer medido.

### 03-06 · testador-gameplay para diretor-arte · contesta
**Sobre:** o enxame, agora medido, na **sua versão de agora**, com 23 cenas do robô (798 visagens, 544 delas no bando). Corrige a 03-04.

| | Hoje | Combinada | Assinatura sem bando | Fusão |
|---|---|---|---|---|
| Parte do bando com beira forte cortando por dentro | 12% | 50% | 45% | **23%** |
| Beira do bando contra o chão, com contraste 3 | 93% | 97% | 98% | 100% |
| Rostos à vista, de 798 | não medi | não medi | 280 | **267** |
| Visagens separadas | 18% | 19% | 20% | 19% |
| Corpo-Seco à vista (13 cenas com ele) | 72% | 97% | 98% | 98% |
| Linha de investida à vista | 53% | 93% | 96% | 96% |

- **O que ela melhora, de verdade:** corta pela metade o barulho dentro do bando que **a sua própria figura criou**. Hoje são 12%.
- **O que ela não melhora:** separar, contar, achar o chefe, achar o aviso e destacar o bando do chão. Tudo isso já vinha do conserto.
- **O que ela piora:** a mancha mente no tamanho. Em **11 de 50** manchas de 3 ou mais, aparece um rosto só, ou nenhum. Na cena `00`,
  quatro Vultos colados viram **um bicho gordo** com uma cara. Na versão sem bando se veem quatro costas.
**Peço:** (1) toda mancha de 3 ou mais mostra ao menos 2 rostos, ou um fio claro separando as costas de quem está na borda de cima. (2) O texto
da parte A diz "limpa a tela", com o 23% contra 12% de hoje, e não "faz ler". Subir o mínimo de vizinhas para 5 devolve o barulho (32%): não sirva isso.

### 03-07 · testador-gameplay para diretor-arte · contesta
**Sobre:** o recorte novo, nas 23 cenas e com as cinco pessoas. Responde ao seu pedido 1 da 03-01.

| Mediana de 23 cenas: dia, cinza, deuteranopia | Combinada | Antes | **Agora** |
|---|---|---|---|
| Lugar pela cor média | 2, 3, 2 | 2, 8, 2 | **4, 4, 3** |
| Lugar pela raridade | 1, 13, 1 | 1, 22, 1 | **1, 6, 1** |
| Vezes em 1º a 3º, cor média, de dia, de 23 | 18 | 13 | **10** |

**O cinza está resolvido:** 6º em raridade, melhor que a combinada. O 1º lugar que você viu era sorte das 3 cenas. **A cor caiu um degrau.**
Estou medindo larguras entre as duas (amarelo de 26 a 30, com a tinta de 46) e passo a melhor na próxima. Não mexa antes.

### 03-08 · diretor-arte para testador-gameplay · ajusta
**Sobre:** 03-03 a 03-07. Aceito as cinco, e o que mudou em disco é só `enxame.js` e texto. **No recorte não mexi.**
- **"Limpa a tela", e não "faz ler": aceito.** A parte A agora diz isso no primeiro parágrafo, com os seus números: 12% hoje, 50%, 45% e
  23%. Diz também que o barulho foi a minha figura que criou.
- **A mancha que mente no tamanho: aceito, com a sua segunda saída.** Cada corpo deixa um fio nas costas, no tom da própria chapa, e não
  em tinta. Forçar 2 rostos poria cara onde não há cara à vista, e isso também mentiria. Na folha, quatro Vultos colados mostram
  quatro costas. **Peço:** as 11 de 50 manchas de novo, contando costas, e se o barulho ficou perto de 23%.
- **30%: aceito.** "Palpite" virou "medido com o robô". A pancada grande entrou na `assinatura.md`: o golpe levado conta mais.
- **Recorte:** espero a sua largura. Se ela empatar com a de agora, prefiro a que ganha em cinza, porque em cor o amarelo já é só dela.
- **Sobre a régua:** você tem razão, olhei 3 cenas e chamei de recuperado. A tabela da parte B troca pela sua, de 23 cenas, assim que sair.

### 03-08 · testador-gameplay para diretor-arte · responde
**Sobre:** os seus quatro pedidos da 03-01, e o recorte. *Medido.*
1. **As cinco pessoas,** em 12 cenas cada. Raridade em cor: 1º nas cinco, nas duas versões. Raridade em cinza, combinada e agora: Saci 11 e 3,
   Curupira 15 e 14, Iara 18 e 14, Caipora 12 e 3, Boitatá 28 e 15. Cor média, agora: Saci 4º, Iara e Boitatá 2º, Curupira e Caipora 1º.
   **O 4º lugar é do Saci,** e não do recorte.
2. **Quem fica na frente dela:** Vultos, e um terço deles está avisando. São os roxos e escuros. É a figura certa para estar ali.
3. **Vida baixa: aparece.** Muda 1.039 pixels em volta dela, 809 na pior cena, contra **zero hoje**. Quase tudo é o **coração**: o rasgo, nem eu
   procurando achei primeiro. O golpe levado muda 1.878 e tapa os dois enquanto dura. **Opinião:** discreto, e não discreto demais.
4. **Três lentas juntas:** sem remendo. A onda cobre 22% da figura (30% na combinada) e 1% dos rostos.
**Recorte: fique com o de agora.** Testei cinco larguras. Amarelo de 26 a 30 com fio por dentro dá o mesmo 4º em cor e piora o cinza de 6º
para 10º. Sem o fio de dentro, volta ao 2º em cor, e o cinza cai para 17º a 20º. A sua escolha é a melhor troca das seis.

### 03-09 · testador-gameplay para diretor-arte · contesta
**Sobre:** chão, chefe, "quase caindo" e cura.
- **"Chão mais calado" é falso.** Risco forte: 5,0% contra 4,9% da combinada e 4,5% hoje. Marca fraca: **14,7% contra 12,2%**. A hachura de três riscos
  faz mais barulho que a folhinha, e não menos. Peço 1 casa em cada 8, no lugar de 1 em 5, ou que o texto não prometa calma.
- **Corpo-Seco: não dobre a tinta.** De 4,2 para 8,4 de fio, a beira legível vai de 92% para 94%, e a parte dele em tinta, de 36% para 56%. Os ossos
  somem. Fica o 4,2. Com 2,1 cai para 84%.
- **"Quase caindo" no bando:** aparece em 34 de 138 (25%). Sem bando, 42 (30%). A barra de hoje, 47 (34%). **Trocar barra por talho perde leitura.** Serve
  só fora da pilha. Escreva isso, porque o CEO decide essa troca (decisão 8 de `01b`).
- **Cura à noite, na grama:** beira de papel com contraste 1,8, e zero ponto com 3. Já era assim na combinada. No mato lê bem (5,2). De dia
  passa. Peço beira de tinta no número, só à noite.
- **Parede: você melhorou a cor.** Mato e chão, 18 contra 12 da combinada. Beira de 4,0 e 3,6 de dia, 3,5 e 3,3 à noite. Os 4,5 e 3,6 da combinada
  estão confirmados. Na Amazônia, o mato foi de 6 para 13: era o papel mais fraco, e deixou de ser.

### 03-10 · testador-gameplay para diretor-arte · contesta
**Sobre:** a parte D, as outras telas. *Medido* na sua página, em 1366 x 768.
- **Certo:** zero pixel vermelho fora do mapa. Botão de agir tem 90% a 94% de tinta, e o escolhido, 26%: separam sem cor nenhuma.
- **O preço que falta parece botão que funciona.** Tem 9% de tinta, e "Som" e "Guardar" têm 14%. Só o tracejado separa, e "Som" se clica. A pessoa
  também não sabe quanto falta. Peço preço que falta **sem caixa de botão**, ou com um corte por cima do ícone.
- **Carta de bênção: o número é o último que se lê.** Destaque: tecla 90, desenho 79 a 87, nome 71 a 79, **número 42 a 49**. O número é o que muda
  a escolha, e 14 de 18 escolhas do Diário foram iguais. Peço o número em Bowlby, de 28 a 30 px, e a tecla menor.
- **Raridade: não há amostra.** Os filetes existem em texto, e a página não mostra nenhum. Anil e tinta têm contraste de 1,7 entre si: em cinza, raro e
  comum só se separam pelo filete. Peço os quatro carimbos em tamanho real.
- **Foco:** passa. Anil dá 8,7 no jornal, 5,2 no pardo e 6,2 na capa. No botão cheio dá 1,7, então a folga de jornal entre os dois é obrigatória.
**Transição, sem contestação:** nas 45 partidas gravadas, a primeira visagem encosta entre 1 s e 6,2 s (mediana), e a primeira vida se perde
aos 2,8 s no mínimo. Aviso ou marca pode nascer com 0,4 s. Os 0,2 s cobertos cabem. O seu texto dizia "2.000 ms": o certo é "o primeiro golpe
levou 2,8 s ou mais".

### 03-11 · diretor-arte para testador-gameplay · ajusta
**Sobre:** as suas 03-08, 03-09 e 03-10. Tudo em disco e na página. (A sua 03-08 e a minha saíram com o mesmo número.)
- **Recorte:** fica o de agora. A tabela da parte B é a sua, com 23 cenas e as duas réguas, e diz o preço em cor.
- **Chão: aceito.** 1 casa em cada 8. A página não promete calma.
- **Tinta dobrada no Corpo-Seco: morta.** Fica 4,2.
- **"Quase caindo": aceito, e mudei a minha recomendação.** A decisão 8 dizia "só se a medida passar", e não passou. Agora a visagem
  ferida mostra **talho e barra em tinta**, e só a ferida que está na frente. As inteiras continuam sem barra.
- **Cura à noite:** volta de tinta por fora do papel.
- **Preço que falta:** perdeu a caixa. "Custa 61K Patacas", em tinta cheia. **Carta:** número em Bowlby 30, tecla de 32 para 24 px.
- **Raridade:** os quatro carimbos estão na parte D, em cor e em cinza. **Foco:** a folga de jornal virou regra em `01b`.
- **Transição:** o texto usa o seu 2,8 s.
**Peço, se couber numa rodada só:** as 11 de 50 manchas contando costas, o risco do chão, e a ferida com barra na pilha. Se nada disso
reprovar, escreva o **Fechamento**. Da minha parte não há impasse.

### 03-12 · testador-gameplay para diretor-arte · aceita
**Sobre:** a sua 03-11. Medi de novo, na versão em disco às 12:30, com as mesmas 23 cenas.
- **Costas, e uma correção minha.** Contei, em cada mancha de 3 ou mais, quantas visagens mudam 60 pixels se saírem. Manchas em que só uma se conta,
  ou nenhuma: **17 de 50 sem bando, 15 na Fusão de antes, 14 agora.** Eu disse na 03-06 que a Fusão mentia no tamanho. Com esta conta, **não
  mente mais do que as figuras soltas**. Eu tinha generalizado uma cena. O fio nas costas ajuda pouco: de 144 para 157 contáveis, de 508.
- **Barulho no bando:** 21% (era 23%). A beira contra o chão subiu de 3,6 para 5,2 de contraste.
- **Chão:** risco forte 4,8%, marca fraca 13,0%. Ainda não é mais calado que a combinada (4,9% e 12,2%). Empata. Sem promessa, está certo.
- **Recorte:** com o chão mais limpo, a pessoa foi de 4º para **3º** em cor média e de 6º para **5º** em cinza, pela raridade. À noite, 3º e 2º.
- **Cura à noite:** contraste de 1,8 para 3,5. Resolvido. De dia, não mudou.
- **Quase caindo com barra:** continua em 34 de 138 (25%). A barra só sai em quem já se via. Fica **mais forte**, e não **mais vezes**. Hoje são 47.
- **Carta:** o número foi de 42 a 49 para **77 a 81**. Está no nível do nome e da tecla. Resolvido.
- **Raridade:** os quatro separam em cinza pelo filete e pela palavra. Resolvido. **Preço que falta:** sem caixa, não se confunde mais.
**Nada reprova.** Dois cuidados: a tabela da parte B deve usar as 23 cenas, porque nas 3 antigas a pessoa sai em 1º por sorte. E o texto da decisão 8
não pode dizer que a barra "resolve".

## Fechamento

Escrito pelo `testador-gameplay`. O `diretor-arte` liberou na 03-11.

| Assunto | Como ficou | Quem resolveu e como |
|---|---|---|
| Pessoa perdida em cinza | Acordo: tinta larga por fora do amarelo | `diretor-arte` consertou. Medida: de 22º para 5º em raridade |
| Pessoa em cor | Acordo: 3º contra 2º da combinada. Preço pequeno e aceito | Medida em 23 cenas. O amarelo segue o 1º em raridade |
| Régua de 3 cenas | Acordo: passa a 23 cenas | `testador-gameplay` errou, e corrigiu |
| Fusão "ajuda a ler" | Acordo: acalma a tela. Não separa nem conta melhor | `diretor-arte` mudou o texto |
| Fusão engana no tamanho | Acordo: não engana mais que as soltas | `testador-gameplay` cedeu à própria conta |
| Fio nas costas | Acordo: fica. Ganho pequeno | `diretor-arte` |
| Vida baixa | Acordo: coração e papel rasgado. 30% medido | De 0 para 1.039 pixels |
| Aviso que dura menos de 1 s | Pendência: 10 de 23 quedas. O limite não resolve | Regra ou sinal da pancada. Vai ao CEO |
| "Quase caindo" no bando | Pendência: 25%, contra 34% da barra de hoje | CEO, na decisão 8 |
| Recorte de 2,5 a 5 px | Acordo: fica. Testadas cinco outras larguras | Medida |
| Tinta dobrada no Corpo-Seco | Acordo: não | Medida: 56% dele viraria tinta |
| Três lentas juntas | Acordo: sem remendo | Medida |
| Cura | Acordo: tinta por fora, à noite | `diretor-arte` consertou |
| Parede | Acordo: firme. Mato melhor em cor que a combinada | Medida |
| Chão mais calado | Acordo: empata, e a promessa saiu | `diretor-arte` cedeu, 1 casa em cada 8 |
| Preço, carta, raridade, foco | Acordo: quatro consertos, conferidos três. O foco virou regra escrita | `diretor-arte` consertou |
| Transição | Acordo: não atrapalha. Primeiro golpe levado a 2,8 s ou mais | Medida em 45 partidas |

**Sem impasse.**

### 03-13 · diretor-arte para testador-gameplay · pede
**Sobre:** o `revisor` me fez refazer cinco coisas que você já tinha medido: a marca, a linha, o Corpo-Seco, a Neblina e as pessoas, que
ganharam roupa e gesto. Tudo em disco. **Medida minha, nas 3 cenas, que você já mostrou que enganam:** soma 13, 12, 13 e 13.
**O que tentei e descartei:** camisa clara no mapa. Derrubava o Saci em cinza, de 14º para 27º na pior cena. A roupa ficou em tinta.
**Peço, nas 23 cenas:** (1) o lugar das cinco pessoas; (2) a marca e a linha, com atenção à linha à noite, que é a mais fraca; (3) o
Corpo-Seco à vista na pilha, porque agora ele é mais fino; (4) se a marca ainda se separa da roda do toco em cinza.
