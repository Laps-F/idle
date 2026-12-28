# Direção de arte, abertura e Duelo: o processo e as decisões

De 26 a 28/12/2026. Este é o ponto de entrada da pasta: conta como cada coisa foi decidida, onde está a prova e o que falta.
Quem escreve é o líder. As falas do CEO estão entre aspas.

## Em um minuto

- O CEO achou que a clareira e a mata pareciam de jogos diferentes e que "o jogo tem MUITA informação logo após abrir".
- A equipe analisou, comparou caminhos, propôs, testou regras numa cópia e só então programou, na branch
  `direcao-de-arte-e-duelo`.
- Entraram no jogo: capa, Menu e configurações, clareira com quatro lugares, risco leve no chão, visagens que se empurram e o
  Duelo com o Corpo-Seco.
- Faltam: o guia dentro da mata, a primeira saída mais fácil, a tela da mata mais limpa e as figuras novas no mapa.

## Linha do tempo

| Quando | O que aconteceu | Onde está |
|---|---|---|
| 26/12, 11:08 | O CEO pede a direção de arte em etapas, só proposta, com parada para ele escolher | `PROGRESSO.md` |
| 26/12 | Etapa 1: nasce o agente `diretor-arte`. Etapa 2: inventário, 121 capturas e nota de leitura | `01-diagnostico.md`, `partes/` |
| 26/12 | Etapa 3: quatro caminhos comparados na mesma cena | `comparacao.html`, `partes/recomendacao.md` |
| 26/12, 17:32 | O CEO aceita a recomendação e pede as outras telas, a assinatura contra "cara de IA" e conversa entre os agentes | `01b-outras-telas.md`, `assinatura.md`, `propostas.html` |
| 27/12, 17:37 | O CEO responde: a seta pesa, a abertura ainda não chegou lá, o Duelo entra e as visagens se empurram | `decisoes.md` |
| 27/12, à noite | Abertura e Duelo desenhados. Empurrão e Duelo testados numa cópia, com o robô | `abertura.html`, `duelo.html`, `partes/empurrao.md`, `partes/duelo-medidas.md` |
| 28/12, 00:21 | "sigo com o recomendado e aprovo os rostos, pode seguir com tudo para uma branch separada" | `decisoes.md` |
| 28/12, manhã | Entregas 1 a 5 no jogo de verdade, com teste e revisão | `partes/teste-versao-1.md`, `partes/revisao-codigo-1.md` |
| 28/12, 10:30 | O CEO abre a versão nova e cobra: "nao tinhamos decidido que iriamos seguir com o design de lugares, porque voltou pras gavetas?" | abaixo, em "O que deu errado" |
| 28/12, 14:00 | As abas saem, e a clareira vira lugar (entrega 9) | `partes/teste-lugares.md`, `partes/revisao-lugares.md` |
| 28/12, 14:40 | O CEO manda abrir o PR e documentar tudo | `docs/DIRECAO.md` |

## As decisões que valem hoje

O quadro completo, com as opções que perderam, está em `decisoes.md`. Aqui, o que mais pesa e por quê.

| Decisão | Por quê | O que foi deixado de lado |
|---|---|---|
| Figuras de recorte próprio no cenário de papel (caminho 3 no cenário do 4) | Foi o que melhor se leu sem perder o cordel | Só consertar o mapa de hoje, xilogravura pura |
| Perigo é risco no chão, por baixo de todas as figuras, e a forma muda quando o golpe vem | O CEO achou a seta "muito clara acima das outras entidades". E só cor não basta para quem tem daltonismo | Seta com contorno claro. Faixa de talhos escuros, ainda pesada |
| As visagens se empurram, a 0,8 ladrilho | Pedido do CEO. De dia, dá para separar 73% delas, contra 19% | 0,6 separava pouco. Com 1,0, a pessoa se perdia no meio |
| Visagem comum sem barra de vida | Pedido do CEO. Com o bando aberto, os cortes na figura bastam | Barra em todas, barra só na ferida da frente |
| Duelo único com o Corpo-Seco, até 60 s | Pedido do CEO. O chefe quase nunca caía, porque o golpe mirava nas outras | Chefe no meio do bando |
| Quem vence leva 12% a mais na bolsa | Sem isso, vencer rendia menos do que não ter o Duelo | Contar as visagens que fugiram: pagava pouco |
| Clareira com quatro lugares, uma tela para cada | Pedido do CEO: que "tudo fosse dividido de outra maneira" | Gavetas ao lado da luta. O painel de três colunas |
| Uma novidade por vez, e jogo salvo antigo abre com tudo | Ninguém lê cinco frases seguidas. E quem já joga não pode perder nada | Todas as portas na volta da primeira partida |
| Capa e configurações guardadas no navegador, fora do salvamento | Não mexe no progresso de ninguém: `saveVersion` continua 7 | Campo novo no salvamento |

## O que foi medido

Medidas com robô e em quadro parado. **Ninguém de fora do projeto jogou.**

| O quê | Antes | Agora |
|---|---|---|
| Primeira tela, palavras e botões | 406 e 19 | 14 e 3 |
| Clareira no jogo novo, palavras e botões | 274 e 15 | 25 e 1, antes de a Venda nascer |
| Visagens que dá para separar, de dia | 19% | 73% |
| Quando a Venda e a Porteira aparecem, sem ajuda | tudo de uma vez | 17 s e perto de 50 s |
| Testes automáticos | 768 | 951 |

## O que deu errado, e o que mudou por causa disso

- **As abas voltaram por engano.** O CEO já tinha escolhido os lugares, mas o líder seguiu a ordem das entregas, que deixava essa parte para
  o fim, e só avisou numa linha. **Regra que fica:** a decisão do CEO passa na frente da ordem técnica. Etapa provisória que
  contraria uma decisão é dita antes de começar.
- **A Venda cobria o Menu.** O teste jogado pegou, e os testes automáticos não. Hoje há um teste para isso.
- **Uma página dizia que o CEO aprovou "0,8 ladrilho".** Ele aprovou o empurrão, e o número é da equipe. O `revisor` passou a conferir o que
  os documentos atribuem a ele.
- **O primeiro Duelo não tinha perigo para o robô,** e a segunda versão também não. Os números pararam ali, à espera de uma partida de gente.
- **O rosto do Saci teve duas versões reprovadas** antes da atual, porque lembravam caricatura.

## O que está aberto

| O quê | Quem decide ou faz |
|---|---|
| D7: quanto perigo o Duelo precisa ter. De perto, ele quase só usa o golpe em roda | CEO, depois de jogar |
| Rosto da Caipora: a pergunta citava só Saci, Curupira e Iara | CEO |
| Mostrar rostos e roupas a quem vive ou estuda as histórias, antes de mandar o jogo para terceiros (T2) | CEO convida |
| Apagar `src/components/rebrota/JuazeiroTree.tsx`, que ninguém usa | CEO |
| Peso das capturas: as 311 imagens desta pasta somam perto de 34 MB, e o `main` tem 0,8 MB. Tirar antes de juntar o PR, ou deixar | CEO, antes de juntar |
| Tela da mata: o painel ao lado ainda tem texto demais | próxima tarefa |
| Guia na mata (A3), primeira saída mais fácil (A4), trocar teclas (A8), Duelo bonito, figuras novas no mapa, noite no mapa | tarefas 27 a 32 do plano |
| Curupira sozinho e cauteloso quase nunca vence o Duelo (2% no robô) | `designer-jogo` |

## O que quem já joga vai notar

O jogo salvo abre inteiro. Muda onde as coisas moram: o jogo abre numa capa, as abas viraram lugares, e som, exportar e importar ficam no
Menu. Oferendas, Raízes e Cavacos saíram do alto da tela. No mapa, visagem comum não tem mais barra de vida, e o Corpo-Seco virou um
Duelo.

## Mapa da pasta

| Preciso de | Arquivo |
|---|---|
| Todas as decisões, com as opções | `decisoes.md` |
| O passo a passo de cada etapa | `PROGRESSO.md` |
| O que havia de errado no visual | `01-diagnostico.md`, `01b-outras-telas.md` |
| A estrutura da abertura e dos lugares | `01c-abertura.md` e `abertura.html` |
| A assinatura e o que reprova um desenho | `assinatura.md` |
| O mapa, o bando e os rostos | `propostas.html` |
| A regra e a cena do Duelo | `partes/duelo.md` e `duelo.html` |
| O que os agentes discutiram | `dialogo/RESUMO.md` e as conversas 01 a 06 |
| Capturas do jogo de verdade | `capturas/jogo/` |
| Medidas, custos, testes e revisões | `partes/` |

As páginas `.html` abrem direto no navegador. Elas são amostra: quando a amostra e o jogo discordam, vale o jogo.
