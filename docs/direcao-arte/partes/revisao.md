# Revisão da Etapa 2B

Segunda e última passada, 27/12/2026, escrita pelo `revisor`. A conversa está em `../dialogo/04-revisao.md`.

> **Nota do líder, 27/12/2026, depois desta passada:** a T8, a frase da noite, as decisões 8 a 11 e o `RESUMO.md` foram corrigidos
> pelo líder. O `diretor-arte` respondeu o resto na 04-19. O `revisor` não conferiu estes últimos consertos.

## Veredito: aprovado com pendências

A proposta pode ir ao CEO **depois que o líder corrigir a T8** em `../decisoes.md`. O resto pode ir como está, se for dito.
O jogo não mudou. `02-guia-visual.md` e `prototipo.html` não existem.

**Resumo da primeira passada:** "precisa mudar", com 17 pendências, 6 delas graves. Hoje, 12 estão resolvidas, 5 em parte e
nenhuma ficou sem resposta. Das 6 graves, 4 estão resolvidas e 2 em parte.

## As 17 pendências

| Nº | O quê | Situação | Prova |
|---|---|---|---|
| 1 | Medidor aprovava neon, 3D e brilho | Em parte | 6 dos 7 truques reprovam, e o sétimo é peça boa. Três truques novos passam |
| 2 | Boitatá e Corpo-Seco na R10 | Em parte | 46 de 46 com a família. Fora delas, reprovam: Vulto com 5 talhos no mapa, Vulto com 3 e com 5 na capa, e Iara em campo |
| 3 | Marca e linha sem 45 graus | Resolvida | Redesenhadas. A linha foi de 5% para 47% à noite, na medida do `testador-gameplay` |
| 4 | Corpo-Seco genérico, gestos iguais | Resolvida | Olhei: corpo comprido, galho nas costas, cinco gestos |
| 5 | Escolha inicial e Rebrota | Resolvida em texto | Grupo 6 de `01b`. Não há desenho |
| 6 | Mudanças do GDD | Resolvida | Seção 8 da `assinatura.md`, T1, T11 e T12 |
| 7 | Duas "decisão 8" | Resolvida | T1 a T12. A T8 recomenda B nos dois lugares |
| 8 | Limites estourados | Em parte | O limite mudou, com motivo. A tabela da parte B ainda dá o antigo para a pessoa |
| 9 | Clareira com 781 px, sem dia e noite | Resolvida | 757 px, e "Dia" no canto da capa |
| 10 | "Vez 1 de 2" | Resolvida | "Tenho 1 de 2". As duas marcas estão coladas |
| 11 | Cinco ícones | Em parte | Juazeiro, cipó e cavaco melhoraram. Camisa e gorro, não (opinião) |
| 12 | Roupa | Resolvida | Vestidos. Não era escolha, e sim sobra do desenho |
| 13 | Textos fora da lista, duas Promessas | Resolvida | T9 e lista completa. A frase da T3 tem duas versões |
| 14 | Aviso de menos de 1 s | Resolvida | T10 |
| 15 | Custo vencido e cor velha | Resolvida | `medir-cores.py` refaz 38 e 13 |
| 16 | Duas cores sem dono | Resolvida | Erro em tinta com filete. Cerrado em lilás, sem medida na cena |
| 17 | Números repetidos | Em parte | O `RESUMO.md` lista sete. São nove, com 02-18 e 04-12 |

## Item por item do pedido

| Pedido | Veredito |
|---|---|
| Não mudar o jogo, e parar antes do guia e do protótipo | Atende |
| Fechar as outras telas | Atende em parte: todas decididas em texto. A página avisa as que não têm desenho, mas esquece a pausa, o respiro, o carimbo "Vencido" e as janelas de guardar e apagar |
| Fato, opinião e dúvida separados | Atende |
| Rostos respeitosos | Atende, na leitura dos agentes. Ninguém que vive ou estuda essas histórias viu |
| Assinatura verificável | Atende em parte: o medidor barra o descuido, e o olho barra o genérico |
| Enxame, uma ou duas propostas | Atende: acalma a tela, e não ajuda a ler cada visagem |
| Três planos, destaque sem o ouro | Atende. Em cinza a Iara ainda é fraca, em 17º |
| Transições de folheto | Atende |
| Passagem para o Corpo-Seco, sem Duelo | Atende |
| Custo e leitura nas outras telas | Atende em parte: leitura só nas que têm desenho |
| Cor separada por sentido | Atende |
| Conversa direta entre agentes | Atende |
| Decisões 1 a 7 | Atende |
| Mudança do GDD declarada | Atende |

## O que segue aberto

| Gravidade | O quê | Quem |
|---|---|---|
| **Grave** | T8: o quadro não diz que a B também perde para a barra de hoje, 25% contra 34%. Falta a saída C, a barra em todas | líder |
| Média | "Tudo já foi medido também à noite": o bando não foi | líder |
| Média | Decisões 8 a 11 "também aceitas": confirmar com o CEO | líder |
| Média | Quatro estados que a página mostra e o medidor reprova. O "46 de 46" não conta isso | `diretor-arte` |
| Média | Promessas fortes demais: "cabe em 1366 x 768", "só este jogo tem", "a massa mais escura da tela" | `diretor-arte` |
| Leve | Textos vencidos: "tanga" em `assinatura.md:59`, tabela da parte B, Fechamentos 01 a 03 | `diretor-arte`, líder |
| Leve | Etapa 4: visagem lenta, camisa, gorro, retrato do Boitatá, 800 e 390 px, estados de botão | `diretor-arte` |

## O que testei

- **Jogo:** `git status` com os mesmos três caminhos, e o `git diff` só na linha 4 do líder. Na primeira passada, em cópia igual ao
  repositório, 768 de 768 testes, e `typecheck`, `lint` e `build` sem erro.
- **Página por `file://`:** 1366 x 768, 390 x 844 e movimento reduzido. Nenhum erro, nenhum pedido de rede, 40 botões clicados, foco
  sempre à vista.
- **Medidor:** 46 peças com a família, 6 contraexemplos, 24 estados a mais, os 7 truques e 3 novos.
- **Citações:** 14 na primeira passada, com 1 errada, já corrigida. Mais 8 agora: 7 certas. A figura da escolha inicial fica na
  linha 59 de `StarterModal.tsx`, e `01b` diz 64.

## O que não testei

- As 23 cenas e os tempos por quadro: li, e não refiz.
- Firefox, Safari, celular de verdade e leitor de tela.
- Nenhuma pessoa viu nada disto. O respeito aos rostos só se resolve com quem vive ou estuda essas histórias.
