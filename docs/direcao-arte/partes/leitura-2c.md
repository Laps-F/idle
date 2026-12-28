# Leitura da rodada 8: empurrão, investida, Duelo e abertura

`testador-gameplay`, 27/12/2026. Conversa em `../dialogo/06-duelo-e-empurrao.md`, mensagens 06-08 a 06-12. Nada do jogo
mudou. **Fato** é o que saiu de script. **Opinião** vem marcada. Não sou uma pessoa.

## Resposta

1. **O empurrão resolve o bando, e nenhum desenho chegou perto disso.** Recomendo 0,8 ladrilho.
2. **A investida leve se nota, e o "já vem" dela falha.** Em cinza, o sinal da ponta muda zero pixels. O conserto é
forma, e não
   mais tinta em tudo.
3. **O Duelo se lê.** O mesmo defeito do vermelho vale para os avisos dele.
4. **A abertura leva o olho para o lugar certo.** Faltam saída para quem usa o mouse na mata, e respeito a quem pula o
guia.

## 1. Empurrão, nas 23 cenas

| De dia | Hoje | 0,6 | **0,8** | 1,0 |
|---|---|---|---|---|
| Visagens separadas | 19% | 45% | **73%** | 92% |
| Metade do corpo ou mais à vista | 21% | 53% | **84%** | 94% |
| Quase caindo à vista, só com o talho | 28% | 88% | **90%** | 99% |
| O mesmo, até 4 ladrilhos | 23% | 82% | **87%** | 96% |
| Corpo-Seco à vista: mediana e pior cena | 98%, 71% | 96%, 69% | **97%, 73%** | 97%, 90% |
| Pessoa: lugar por cor média e por raridade | 3º, 1º | 3º, não medi | **4º, 1º** | 6º, 1º |
| Pessoa à vista na pior cena | 71% | 58% | **53%** | 59% |
| Sinal "!" à vista: mediana e pior cena | 94%, 21% | 88%, 49% | **93%, 81%** | 96%, 75% |
| Marca da Neblina à vista, 2 a 4 cenas | 99% | 80% | **69%** | 85% |
| Visagens dentro da Fusão | 544 | 387 | **6** | 2 |

- **À noite:** separadas 18% hoje, 64% com 0,8 e 86% com 1,0.
- **Por que 0,8, e não 1,0** (*opinião*): 1,0 lê melhor, mas a pessoa cai para 6º, e o `motor-expedicao` mediu a pior
  chegada ao fim nele.
  Se a sessão com gente pedir mais leitura, 0,9 é o próximo teste.
- **T8, sem barra: resolvida pelo empurrão.** O talho sozinho mostra 90%. A barra de hoje mostrava 34%.
- **A Fusão deixa de servir** com o empurrão. Uma peça a menos para fazer.
- **Preço:** com o bando aberto, mais corpos passam por cima das marcas no chão. A marca da Neblina, em 4 cenas só, foi
  de 99% para 69% à vista.

### Quem fica parada

| Quem para | Sem empurrão | Com 0,8 |
|---|---|---|
| Desde o começo, 7 comitivas, 20 partidas cada | 39 a 56 s | 36 a 65 s |
| Aos 225 s, com 20 ou mais na mata, uma pessoa | 3,1 s | 5,7 s |
| O mesmo, com trio | 4,1 s | 8,2 s |

**Fato:** parar perde em 280 de 280 partidas. **Opinião:** o "4 vezes menos" do motor é certo no teste dele, e no jogo
vira o dobro de tempo para
quem é pega no fim. Não vale mexer na encostada antes de gente jogar.

## 2. Investida leve no chão

Um aviso de Vulto montado em cada cena: 16 com o bando de hoje e 18 com 0,8. Conta até 3 ladrilhos da pessoa.

| Pixels bem visíveis, no fim do aviso | Seta antiga | Primeira tentativa | Leve |
|---|---|---|---|
| Dia, cor e cinza | 2.078 e 1.645 | 3.502 e 3.349 | 1.136 e 1.071 |
| Noite, cor e cinza | 2.005 e 1.877 | 3.353 e 3.132 | 1.072 e 989 |
| Dia, com o empurrão, cor e cinza | 2.239 e 1.646 | 3.281 e 3.073 | 1.109 e 993 |
| Noite, com o empurrão, cor e cinza | 2.125 e 1.764 | 3.139 e 2.785 | 1.040 e 836 |
| Parte da marca à vista, mediana | 66% | 70% | 71% |

- **Dá para notar: sim.** Daltonismo fica entre 885 e 1.090. Só 1 cena em 34 quase não tem marca (menos de 150 pixels),
  à noite.
- **Dá para responder: sim, para quem vê no começo.** Sobra 0,97 s na metade dos avisos do robô, com 0,3 s de reação.
- **O sinal de "já vem" falha.** Quando a ponta esquenta mudam 456 pixels em cor, e **0 em cinza**. À noite, com
  deuteranopia, também 0. O
  vermelho tem a claridade da terra funda.
- **E chega tarde.** Quem só percebe ali tem 0,41 s de sobra, e 0,14 s nos piores 10%.
- **A ponta quase nunca está nos pés.** Em 59% dos avisos ela cai a mais de 1 ladrilho da pessoa, porque a linha tem 5
  ladrilhos.
- **Menor reforço testado:** acender aos 50%, com os dois pares da ponta de 25 para 40 px. O sinal vai a 551 pixels em
  cinza. O peso vai de 28%
  para 42% da primeira tentativa. Tudo continua por baixo das figuras.

## 3. Neblina, Mula e a ordem de peso

| Marca | Peso no fim, de dia (Vulto = 1) | Beira com contraste 3 | Muda no fim: cor e cinza |
|---|---|---|---|
| Mula, faixa inteira | 36 | 100% | 15.207 e **0** |
| Varrida (no Duelo) | 2,3 | 100% | 1.418 e **0** |
| Raízes, as três | 1,6 | 100% | 540 e **9** |
| Investida dele, 6 ladrilhos | 1,6 | 100% | 929 e **0** |
| Neblina | 1,0 | 100% | 710 e **0** |
| Investida do Vulto | 1,0 | 99% | 706 e **0** |

- **Continuam se lendo.** De dia e à noite, beira legível de 97% ou mais.
- **A ordem faz sentido:** segue o dano. Raízes e investida dele empatam, e tiram quase o mesmo (10% e 12%).
- **O enchimento de terra rasa para funda se vê,** menos na investida e na Mula à noite, em cinza: 0 pixel.

## 4. Duelo

- **Os três avisos se separam pela forma,** nas três luzes. No mesmo tamanho, têm de 3% a 11% da forma em comum.
- **104 px não engana o pé.** Ele encosta a 29 px do centro. As figuras se tocam a uns 81 px, e se tocavam a 76 com 86
  px. O erro é para longe.
- **Sombra:** 9% da varrida cai nela, do lado oposto ao da pessoa. O contraste vai de 5,1 a 3,7, e à noite de 4,2 a 3,2.
  Nas raízes, nada.
- **Barra e 60 s:** legíveis, longe do olho. Um golpe muda 66 pixels da barra. Pedi que os últimos 10 s apareçam perto
  da pessoa.

## 5. Abertura

**O olho.** A ação principal é a 1ª em destaque em 16 de 18 telas com botão a apertar. As duas que falham: "Trazer uma
cópia" é a 3ª, e "Voltar", depois da compra, é a 2ª. No segundo zero da clareira não há botão, e a frase do guia é a 8ª de 10.

| Nº | O que trava ou confunde | Quem sofre |
|---|---|---|
| 1 | Na mata não há botão de Menu. Só `Esc`, sem aviso, até a última lição | Quem usa o mouse |
| 2 | Sem guia, a mata abre vazia, muda, e só anda se a pessoa andar. O "Já sabe jogar?" do `01c` não aparece | Quem pula |
| 3 | "Trazer um jogo" abre a tela de guardar, com "Exportar" cheio e "Apagar tudo" | Quem troca de computador |
| 4 | A frase do chefe aparece dentro da Venda e apaga "Boa! Volte e veja a luta." | Quem lê com calma |
| 5 | Depois do `Enter` da capa, o teclado perde o foco. `Esc` na escolha não faz nada | Quem usa o teclado |
| 6 | A frase do segundo zero compete com Menu e Patacas | Todo mundo |

**Funcionou:** sair da Venda sem comprar não trava mais. A Porteira abriu em 19 s sem compra. Parar, apertar tecla
errada e clicar no mapa não quebram nada.

## 6. O que não deu para medir

- **Gente e movimento.** Ninguém viu nada disto andando. "Notar" aqui é pixel que muda, e não olho.
- **Voltar no meio e trazer um jogo:** a amostra sempre abre no avançado.
- **O empurrão com a investida de verdade:** montei os avisos à mão. A fila do Estouro e a Mula, com 0,8, não medi.
- **Brejo no Duelo, e os outros quatro encantados nele.**

**Perguntas ao CEO**

1. Com o empurrão, o bando ainda parece um bando que assusta, ou virou uma fila?
2. No risco leve, você percebeu o momento em que ela ia sair?
3. No Duelo, você olhou para os 60 segundos alguma vez?

**Refazer:** em `metodo-leitura/`, `montar-proposta.sh`, `empurrao.py`, `investida.py` e `raridade.py`.
