# A primeira saída mansa, medida

Teste do `motor-expedicao` em 27/12/2026, numa cópia. O jogo não mudou, e **não há remendo**: medi a regra por fora, sem programá-la.
Regra em `01c-abertura.md`, seção 4, decisão A4.

**Em uma frase:** o teto de 4 visagens corta as quedas cedo de 79% para 33%, mas não chega às duas metas. **O que mais segura é o
teto de 4 com a encostada pela metade até os 2 minutos:** 3% caem cedo, e 41% passam dos 2 minutos.

## 1. Quanto segura

Três jogadores sem jeito nenhum (anda em quadrado, anda ao acaso, foge assustado), com Saci, Iara e Curupira sozinhos, na Beira, com 1
minuto de clareira. São 180 partidas por linha, com o empurrão ligado. A porcentagem balança uns 4 pontos.

| Versão | Caem antes de 60 s | Passam de 60 s | Passam de 120 s | Chegam ao fim | Metade dura |
|---|---|---|---|---|---|
| **Meta** | até 30% | | 50% | | 120 s |
| Hoje | 79% | 18% | 1% | 0% | 48 s |
| **A regra: teto de 4, e 8 depois** | 33% | 62% | 15% | 0% | 64 s |
| Variação 1: teto de 3, e 8 depois | **14%** | 80% | 26% | 0% | 78 s |
| Variação 2: teto de 4, encostada pela metade até 2 min | **3%** | 92% | 41% | 0% | 103 s |

A soma de "caem" e "passam" não dá 100%: o assustado às vezes foge pela passagem de volta.

- **A segunda meta não foi alcançada por nenhuma.** A variação 2 chega perto. Parei em duas variações, como pedido.
- **Por jogador, passando de 120 s na variação 2:** quadrado 98%, acaso 17%, assustado 7%. *Opinião:* os dois últimos não
  olham para onde vão, e teto nenhum ensina isso. É o que o guia tem de ensinar.
- **Ninguém sem jeito chega ao fim,** em versão nenhuma. Depois dos 2 minutos, 8 visagens derrubam.

## 2. Fica vazio?

Medido até os 2 minutos. Os dois últimos são o robô de sempre, com reação de 0,3 s.

| Quem joga | Medida | Hoje | Teto 4 | Teto 3 | Teto 4, metade |
|---|---|---|---|---|---|
| Sem jeito | Visagens por minuto | 14,0 | 10,9 | 9,9 | 12,5 |
| Sem jeito | Bênçãos | 2,8 | 3,3 | 3,4 | 4,4 |
| Sem jeito | Tela sem ninguém | 0% | 5% | 7% | 4% |
| Robô cauteloso | Visagens por minuto | 14,8 | 11,0 | 10,5 | 11,7 |
| Robô cauteloso | Bênçãos | 5,8 | 4,8 | 4,6 | 5,0 |
| Robô agressivo | Visagens por minuto | 29,5 | 21,8 | 18,5 | 22,9 |
| Robô agressivo | Bênçãos | 8,8 | 7,4 | 6,6 | 7,6 |

- **Não fica vazio.** Com teto 4 há de 2 a 3 visagens à vista, e a tela fica sem ninguém em 5% do tempo ou menos.
- **Quem não tem jeito ganha mais bênçãos do que hoje,** porque vive mais para juntar.
- **Quem tem jeito perde ritmo:** perto de um quarto das visagens, e uma bênção a menos. Teto 3 pesa mais. *Opinião:* para uma saída só, tudo bem.
- **"Achar graça" o robô não diz.** Só a sessão com gente.

## 3. A bolsa de quem joga bem

A regra pede que a primeira saída não renda mais que uma comum. Não rende. Patacas entregues, metade das partidas:

| | Hoje | Teto 4 | Teto 3 | Teto 4, metade |
|---|---|---|---|---|
| Cauteloso | 455 | 437 | 428 | 435 |
| Agressivo | 761 | 753 | 725 | 746 |

Eles chegam ao fim de 98% a 100% das vezes, contra 95% e 90% hoje.

## 4. Recomendo

**Teto de 4 com a encostada pela metade até os 2 minutos** (variação 2). Segura muito mais que o teto de 3, e a tela fica mais cheia.
**Mas muda a regra do designer-jogo:** ela diz que o dano não muda, para o que se aprende valer depois. O custo é esse: aos 2 minutos a encostada
volta ao normal, e a pessoa tem de saber. Se ele não aceitar, o teto de 3 é a segunda escolha. A meta de 50% aos 120 s pede o guia, e não outro
número.

## 5. O que a regra pede

- **Código:** uma opção ao criar a cena (teto até uma hora, teto depois, ordem das viradas), desligada por padrão. Os números em `src/data`.
- **Salvamento:** nada novo na cena. "Já passou de 2 minutos" sai do Diário. **A marca de saída guiada na linha do Diário é campo novo:** opcional,
  como `prizes`, não pede `saveVersion`.
- **O teto do Estouro:** a fila passa do teto por regra (`minLine`, 5). Por isso ele tem de esperar os 2 minutos, como o designer já escreveu.

## 6. O que faltou

- O guia, com o mundo parado nas lições. Nada aqui o simula.
- A segunda e a terceira saída, depois de gastar na Venda.
- Gente. E as viradas depois dos 2 minutos, que ficaram como no sorteio, com o teto de 8.
