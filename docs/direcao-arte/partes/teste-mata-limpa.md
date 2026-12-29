# Teste da mata limpa e das portas (tarefa 26)

**Dá para o CEO jogar? Sim.** Nada trava, nada se perde, e o pedido está na tela: mapa sozinho, teclas translúcidas só no
começo, o resto no `P`. Não achei defeito grave. Os dois pontos que o líder já achou nas portas não estão aqui.

Versão 213966a, em 28/12/2026. Jogo novo e um código do `main` no arquivo único (`file://`); o resto no servidor local.
Um programa apertou as teclas, sem mexer na vida. **Ele desvia melhor que gente e já sabe as teclas.** O Duelo nos cantos
usou `?ajustes` para o chefe chegar cedo.

## Defeitos

| Nº | Gravidade | O quê | Passos |
|---|---|---|---|
| 1 | Média | Os rostos tapam a porteira | Com três na comitiva, subir ao alto da Beira ou do Brejo. Os rostos 2 e 3 ficam em cima dela. Só apagam com a pessoa embaixo. Sozinho, o rosto fica ao lado, e ela aparece. Descendo, o mapa rola e ela volta. `01` |
| 2 | Média | Eles tapam também um toco de prêmio | Numa virada, com um toco no canto de baixo, à esquerda. Some o símbolo do prêmio. `02` |
| 3 | Média | Detalhes: não dá para dizer que bênçãos tem | Com 3 ou mais bênçãos, apertar `P`. São figuras sem nome, e só uma tem frase. `03` |
| 4 | Média | Texto grande em 844 x 390: a folha abre no pé | Apertar `P`. O nome do mapa e o tempo ficam 95 pontos acima da tela. Rolando, chega. `04` |
| 5 | Baixa | Com 6 bênçãos ou mais, a 2ª fila fica solta | Os cartões ficam fora do varal, e o último encosta na frase. `03` |
| 6 | Baixa | Fechar a volta deixa o foco em lugar nenhum | Voltar da mata e apertar Enter. O foco vai para a página. O Tab recomeça no alto: Menu, estágio, e só então as portas |

## As seis perguntas

**1. Primeira vez.** "Andar" ficou até andar. "Golpe especial" entrou perto da primeira visagem e saiu com o uso. "Detalhes"
ficou 10 segundos. Nenhuma linha tapou perigo na primeira partida.
- **Atenção:** "Detalhes" entra aos 4 segundos, com visagem perto. Quem estiver brigando não lê. Volta até a 3ª partida, e o
  botão de pausa fica sempre ali.
- "Trocar" reaparece com a vida baixa. Funcionou.

**2. Os sinais sem ajuda (opinião minha, não medida).**
- **Vida baixa:** nota-se. Coração partido na barra e perto da pessoa, número e pulsar.
- **Cordel:** o sol anda, e a caveira e a porteira ajudam. Mas o sol também é "dia" na clareira. O "4min" a cada minuto é o
  que explica. Vale perguntar ao CEO.
- **Medalha do golpe:** cheia com dentes é pronto. Só fica claro depois de usar uma vez.

**3. Detalhes.** Quanto juntou: sim, em número grande. Bênçãos: não (defeito 3).
- `P`, Esc, botão e troca de aba real abrem, e o jogo para. `P`, Esc e Enter fecham. Setas e números não fecham.
- Espaço segurado 1,25 s não fechou, e 1,5 s não escolheu bênção. Solto e apertado de novo, vale.
- Esc em Configurações volta aos detalhes, com o foco em "Continuar".
- "Como jogar" ainda é uma lista de palavras. A regra pede seis desenhos.

**4. Duelo e viradas.** Os quatro cantos dos dois mapas e seis Duelos.
- **A pessoa** nunca some: o sinal em cima dela fica quase transparente.
- **Golpes:** no alto, a barra do chefe cobre um pedaço da varrida e das raízes. No canto de baixo, os rostos cobrem um pedaço
  da varrida. Nos dois, o resto do aviso continua à vista. `05`
- **Risco no chão:** cobertura rápida, em poucos quadros.
- **Viradas vistas:** Mula, Atoleiro, Botija e Cerração. O nome não fica atrás de sinal nenhum.

**5. Clareira.** De dia, papel com sombra parece peça solta sem o mouse, e a fechada parece chão. Com três novidades, só uma
chama. `06`. O salvamento do `main` abre inteiro, com as quatro portas, e a caixa das teclas aparece uma vez para ele.

**6. Janelas.** 1366 x 768, 1920 x 1080, 1280 x 720, 390 x 844 e 844 x 390: mapa inteiro, sem barra de rolagem e sem corte.
- Em 844 x 390 a folha rola, como pedido (40 pontos; 128 com texto grande).
- As cartas de bênção cabem em 390, 844 e no texto grande de 1366.
- Em 390 o mapa ocupa só um quarto da altura. É o preço de ver o mesmo pedaço de mata.
- Movimento reduzido: nada anima nos sinais nem nas portas.

## Não testei

- Gente de verdade, que é quem responde às perguntas 1 e 2.
- Esc em tela cheia, toque na tela, outros navegadores, como o som soa.
- Partida inteira em 390 e 844: ali joguei só uns segundos.
- Estouro com a tela nova, e quadros por segundo.

As capturas citadas pelo número não estão no repositório.

---

# Segunda passada, depois dos consertos

**Dá para o CEO jogar? Sim.** Os 6 defeitos foram consertados, e o console ficou sem erro. Resta um, médio: com 10 bênçãos
diferentes, os botões dos detalhes somem embaixo da tela, **e isso acontece jogando**.

Versão 269d8b5, em 28/12/2026. Um programa apertou as teclas, sem mexer na vida.

## 1. Partida inteira no arquivo único

Jogo novo com o Saci, da capa à volta, em 1366 x 768 e por `file://`: 5 minutos, 180 visagens, Duelo e volta. O tempo acabou
antes de o Corpo-Seco cair. Nenhum erro. Joguei mais duas até o fim no servidor, na Beira e no Brejo, com três pessoas, e nas
duas ele caiu.

## 2. Os 6 defeitos

| Nº | Defeito | Agora |
|---|---|---|
| 1 | Rostos tapam a porteira | Consertado. Os rostos em cima dela ficam quase transparentes |
| 2 | Rostos tapam o toco | Consertado. O símbolo do prêmio se vê |
| 3 | Bênçãos sem nome | Consertado. Cada figura tem o nome, e nenhum saiu cortado |
| 4 | Texto grande em 844 x 390 abre no pé | Consertado. Abre no título. Os botões ficam embaixo, e a folha rola |
| 5 | Segunda fila fora do varal | Consertado. Cada fila tem o seu fio, e nada encosta na frase |
| 6 | Foco perdido ao fechar a volta | Consertado: cai numa porta. Veja a ressalva na seção 6 |

## 3. Quantas bênçãos uma partida junta

| Partida de 5 minutos | Visagens | Bênçãos escolhidas | Diferentes |
|---|---|---|---|
| Jogo novo, Saci sozinho, Beira | 180 | 17 | 9 |
| Três pessoas, Beira | 149 | 15 | **10, aos 2min25s** |
| Três pessoas, Brejo | 92 | 12 | **10, aos 3min54s** |

- **Média.** Em 1366 x 768, com 10, "Continuar" e "Voltar com a bolsa" ficam inteiros fora da tela. Nada avisa que rola.
  Captura `21`.
- Enter e `P` continuam a partida mesmo assim. Quem usa o mouse tem de descobrir que rola.
- Com 9, cabe em 1366, 1280 e 1920. Com 10, corta nos três (nos dois últimos pus as bênçãos direto na partida).
- **Com texto grande** em 1366, já corta com 8.
- O programa derruba mais que gente. São precisas pelo menos 65 visagens para ter 10 bênçãos (conta pela regra).

## 4. Clareira

- **À noite, as portas quietas parecem ligadas:** papel claro, contorno e sombra. A visagem continua a mais forte. `23`
- **Quando a Porteira abre, é ela que chama,** mesmo com a Venda ainda em "Novo", e a frase fala dela.

## 5. Botija

Apareceu. Embaixo dos rostos, ela se vê: o rosto em cima dela apaga em um instante. `22`

## 6. Ressalva do foco (baixa)

Na primeira volta do jogo novo, com a Venda ainda por abrir, o foco caiu na Venda. Logo depois a Fogueira nasceu, passou a
chamar, e a frase disse "na Fogueira". Quem aperta Enter de novo entra na Venda. Vi uma vez. `24`

## Não testei

Gente, outros navegadores, toque, som, e as outras janelas além das citadas.

## Depois desta passada

Os botões dos detalhes ficaram sempre à vista, e o foco segue o lugar que nasce (`5292240`). O líder conferiu no arquivo de
entrega: jogo novo, três bênçãos, detalhes, volta com a bolsa, nenhum erro no console. As medidas com 14 bênçãos são da
`interface-jogo`.
