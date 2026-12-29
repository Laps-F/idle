# Quadro de decisões do CEO

O resumo, com o motivo de cada uma, está em `README.md`. Aqui fica o quadro completo, com o mais novo em cima.

## 28/12/2026, 16:51: a mata sozinha e as portas

O CEO deixou o desenho e a tecla com a equipe ("escolha de design do jogo tambem"). Quem propôs e quem contestou está em
`dialogo/07-mata-limpa.md`.

| Assunto | Escolha da equipe | O que perdeu |
|---|---|---|
| À vista na mata | Vida, especial, quem espera a vez, tempo e pausa, sem palavra | Bolsa, bênçãos, virada e Promessa fixas |
| Tempo | Um cordel com o sol andando e a caveira na hora do Corpo-Seco. O número só no minuto cheio e no fim | Número o tempo todo. Relógio escondido |
| Tecla dos detalhes | `P`, e também `Esc`. "Qualquer tecla continua" acabou | `Tab`, `Enter` para abrir |
| Espaço nos detalhes e nas cartas | Só vale depois de solto e de 0,6 s | Fechar ou escolher sem ler |
| Portas | Papel claro, e uma só em tinta. Entre duas novas, chama a que abriu por último | Todas em tinta. Folheto. Salto a cada 6 s |

**Resposta do CEO às 21:21:** textos curtos das 14 bênçãos, "pode trocar". Rosto da Caipora, "esta aprovado". Arquivos sem uso, "pode
apagar". Juntar ao `main`, "pode sim juntar".
**Espera o CEO:** os seis desenhos de "Como jogar" (`partes/textos-mata.md`) e a D7.
**Anotado:** o tutorial precisa de polimento, mais adiante.

## 28/12/2026, 10:30 e 14:40

- **A1 reafirmada:** "nao tinhamos decidido que iriamos seguir com o design de lugares, porque voltou pras gavetas?". As abas saíram.
- **PR para o `main` autorizado,** com o pedido de documentar o processo e as decisões. Juntar o PR é outra decisão, e é do CEO.
- **O PR #15 foi juntado às 16:05.** Segue sem resposta a D7 (perigo do Duelo).

## Resposta do CEO em 28/12/2026, 00:21 (a que vale)

"sigo com o recomendado e aprovo os rostos, pode seguir com tudo para uma branch separada"

- **A1 a A9 e D1 a D7: sim,** como na coluna "Recomendo" da tabela mais abaixo. Na **D7**, ele joga uma partida antes de escolher.
- **D8:** o Corpo-Seco fica em tinta na clareira, e em osso no mapa e no Duelo.
- **Rostos aprovados** (decisão 2): a pergunta citava Saci, Curupira e Iara. A Caipora foi aprovada às 21:21. A T2 continua valendo: mostrar a quem estuda ou vive as histórias antes de
  mandar o jogo para terceiros.
- **T2 a T6, T9 e T10:** o líder entende que o "recomendado" inclui estas, todas em A. Se não for isso, é só dizer.
- **Branch separada:** `direcao-de-arte-e-duelo`. O `main` só muda com outro sim.

## Respostas do CEO em 27/12/2026, 17:37 (valem sobre o que está mais abaixo)

| Assunto | O que o CEO disse | O que isso muda |
|---|---|---|
| Linha de investida | "fica muito clara acima das outras entidades, fica muito estranho. o ideal seria se fosse algo mais 'marcado no chao' mais leve de ver" | Redesenhar como marca no chão, por baixo de todas as figuras. Rodada 6 |
| Abertura do jogo | "o jogo tem MUITA informação logo após abrir. não existe uma tela de 'iniciar jogo' com configurações personalizaveis, nem tutorial nem explicações nenhuma [...] o ideal é que isso tudo fosse dividido de outra maneira" | Tela de início, configurações, tutorial e nova divisão das telas. Rodada 6. Troca a decisão de 07/12 (`docs/DIRECAO.md:69`), que era cartão sem tutorial guiado |
| T1 | A | Pele, olho e chama com cor em todo encantado, nunca em visagem |
| T7 | "escolha C, fazer já e com o Duelo único" | O Duelo com o Corpo-Seco entra. Falta fechar a regra. Rodada 7 |
| T8 | "escolha C, não precisa ter barra de vida aparente" | Nenhuma visagem comum tem barra. A C escrita mais abaixo era outra coisa (barra em todas): vale a frase do CEO. Fica o talho |
| T11 | A | Crítico e vida do inimigo em tinta |
| T12 | A | Exceção do amarelo do Boitatá aceita |
| 8 | "visagens devem realmente empurrar, ou seja, nao se acumular no mesmo pixel" | Vira regra do jogo. Testar numa cópia e medir. Rodada 7 |

## O que a equipe fez com as respostas, em 27/12/2026

| Assunto | Resultado | Onde ver |
|---|---|---|
| Linha de investida | Risco no chão, por baixo de todas as figuras, em cor de terra. A forma fecha quando ele vai correr | `propostas.html`, primeira seção |
| Empurrão | Testado numa cópia. Com 0,8 ladrilho, dá para separar 73% das visagens de dia, contra 19%. À noite, 64%, contra 18% | `propostas.html`, parte A, e `partes/empurrao.md` |
| Vida sem barra (T8) | Com o empurrão, só o talho mostra 90% das que estão quase caindo, de dia. Hoje, com barra e tudo empilhado, são 34%. As contas são de situações diferentes, e ninguém mediu a barra com o empurrão | `partes/leitura-2c.md` |
| Duelo (T7) | Regra escrita, testada na cópia e desenhada. **Para o robô, ainda não tem perigo** | `duelo.html`, `partes/duelo.md`, `partes/duelo-medidas.md` |
| Abertura | Capa, configurações, guia, quatro lugares e portas que abrem uma por vez | `abertura.html` e `01c-abertura.md` |
| Custo e ordem de entrega | 11 entregas. As duas primeiras já dão uma versão para jogar | `partes/custo-2c.md`, seção 4 |

As decisões novas que esperam o CEO são **A1 a A9** (abertura) e **D1 a D8** (Duelo). 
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

**Onde a equipe não concorda, D8:** o `diretor-arte` quer o Corpo-Seco em cor de osso também na clareira. O `designer-jogo` quer em
tinta, porque pela T1 só encantado tem cor ali. No mapa e no Duelo ele já é osso.

**Respondido em 28/12,** menos o que o alto lista como aberto.

Escrito pelo líder em 27/12/2026, no fim da Etapa 2B. As decisões 1 a 7 vieram de `partes/recomendacao.md`. O CEO aceitou a
recomendação de todas em 26/12, com ressalva nos rostos. As T1, T7, T8, T11 e T12 já têm resposta, no alto.

## Decisões 1 a 7

| Nº | Decisão | Como ficou | O que mudou nesta rodada | Situação |
|---|---|---|---|---|
| 1 | Caminho | Figuras do 3 no cenário do 4 | As figuras foram refeitas na assinatura própria. A versão antiga era acabamento de adesivo, e reprovou | Aceita |
| 2 | Rostos da clareira | Refeitos, com rosto, gesto e roupa de cada um | Duas versões reprovadas antes da atual. A pele passa a ter cor: é a T1 | **Falta o seu olhar** |
| 3 | Vermelho no mapa | Só o que machuca e a vida da comitiva | A vida das visagens vira tinta. O jeito de mostrar é a T8 | Aceita |
| 4 | Urucum fora do perigo | Sai dos quatro lugares | Épico: três filetes de tinta. Foco: anil. Aba: número em contorno ou carimbo. Rebrota: tinta | Aceita |
| 5 | Gorro do Saci | Carmim `#a3284e` | Na clareira ele é de tinta, com barra de papel | Aceita |
| 6 | Quem está em campo | Papel amarelo `#f0cf6a` | O amarelo ficou fino, com tinta larga por fora. Sem isso a pessoa sumia em cinza | Aceita, com ajuste |
| 7 | Noite no mapa | Depois | À noite foram medidos avisos, pessoa, linha, marca, chefe e parede. O bando, não | Aceita |

## Como estavam as perguntas antes da resposta de 27/12

**Travam a Etapa 4**

| Nº | Decisão | A | B | A equipe recomenda |
|---|---|---|---|---|
| T1 | Pele, olho e chama com cor na clareira. Muda o GDD | Sim, em todo encantado, e em nenhuma visagem | Só tinta preta | A |
| T7 | Anúncio novo do Corpo-Seco | Fazer já, sem Duelo | Esperar a decisão do Duelo | A |
| T8 | Vida das visagens comuns no mapa | Só o talho, sem barra | Talho e barra em tinta, na ferida da frente | B, com ressalva. Veja abaixo |
| T11 | Crítico e vida do inimigo fora do urucum. Muda o GDD | Sim, os dois viram tinta | Ficam em urucum | A |
| T12 | Amarelo do Boitatá, muito perto do ouro do lendário | Aceitar a exceção | Clarear o amarelo dele | A |

**Sobre a T8: nenhuma saída nova empata com hoje.** No meio do bando, a barra de hoje mostra 34% das visagens quase caindo.
Com o talho sozinho ou com talho e barra, são 25%. A B deixa a ferida mais forte, e não a mostra mais vezes. Existe uma saída
**C: barra em todas, como hoje, só que em tinta.** Ninguém mediu a C. Ela enche a tela de riscos, que foi uma das queixas do
diagnóstico. A recomendação do líder é seguir com a B e medir a C na Etapa 4, antes de fechar.

**Podem esperar**

| Nº | Decisão | A | B | A equipe recomenda |
|---|---|---|---|---|
| T2 | Mostrar rostos e roupas a quem estuda ou vive essas histórias | Antes da versão para terceiros | Depois | A |
| T3 | Texto do alto da aba Expedições | Uma frase curta, e o resto em "Como funciona" | Como está | A |
| T4 | Textos mais curtos em cinco bênçãos | Trocar | Manter | A |
| T5 | Nome "Treino (0)" para a Promessa 0 | Usar | Só "0" | A |
| T6 | Figura do amuleto mais raro na volta | Pedir o dado ao motor | Saco com o número | A |
| T9 | Os outros textos novos, no fim de `01b-outras-telas.md` | Aprovar a lista | Marcar os que voltam | A |
| T10 | Quem cai numa pancada só | Nada muda, e olhamos no Diário | Sinal mais forte, ou limite de dano | A |

## As decisões 8 a 11 de `partes/recomendacao.md`

O CEO escreveu "pode seguir com o que você recomendou para as decisões/dúvidas abertas". O líder entendeu que isso inclui
estas quatro. **Se não era a intenção, é só dizer:** nenhuma foi executada no jogo.

| Nº | Decisão | Como ficou |
|---|---|---|
| 8 | Visagens que se empurram, que é regra do jogo | Medir no robô antes de decidir. Opinião da equipe: é o caminho para o bando se ler |
| 9 | Mapa de hoje só com os consertos | Vira a primeira entrega, depois da aprovação do plano |
| 10 | Textos de "Como jogar" que citam cor | Trocam junto com o desenho. Os textos novos ainda passam pelo CEO |
| 11 | Cabelo da Iara verde-escuro | Feito na amostra do mapa. O jogo não mudou. Na clareira o cabelo é de tinta |
