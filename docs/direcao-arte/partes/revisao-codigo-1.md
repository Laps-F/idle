# Revisão do código, versão 1

Escrita pelo `revisor` em 28/12/2026, sobre `0893e3f..b272e5a`, na branch `direcao-de-arte-e-duelo`. São as entregas 1 a 5 de
`custo-2c.md`. Só aponto. Quem conserta é quem fez.

## Conferência do commit 56a9d63, 28/12/2026

**Pode ir para o CEO jogar.** 928 de 928 testes, `typecheck`, `lint` e `build` sem erro. Das sete médias, cinco estão resolvidas, uma em
parte e uma aberta. O que vem depois desta seção é da revisão anterior.

| Nº | Situação | Prova |
|---|---|---|
| 1, dois Sacis | Resolvida | Rostos aprovados nas barras, na Comitiva e no Almanaque. **Sobrou um defeito novo, leve:** o quadro do Boitatá corta o focinho e parte do olho (`src/components/art/coverFigures.ts`, `FACE_FRAMES`). Dono: `interface-jogo` |
| 2, "Partir" abaixo da dobra | Resolvida | Em 1366 x 768, o primeiro botão acaba em 616 px. O do Brejo fica em 970, e pede rolar |
| 3, decisão 4 | Resolvida | Abas, épico e Rebrota em tinta |
| 4, números na store | Resolvida | `src/data/doors.ts` |
| 5, "Apagar tudo" | Resolvida | Cita laços, Raízes e amuletos, e diz que não tem volta |
| 6, documentos | Em parte | O guia foi corrigido. O `CLAUDE.md:50` ainda diz que o `App` mostra a clareira ou a expedição, sem a capa. Dono: líder |
| 7, 39 MB no Git | Aberta | Decidir antes de juntar ao `main`. Dono: líder, com o CEO |

- **Novidade por volta:** ninguém perde acesso. O que já nasceu fica guardado, e jogo sem a marca do guia abre com tudo. O preço: quem está
  com o guia espera mais, uma novidade por minuto na clareira ou por volta.
- **Tab e Enter:** testei no navegador sete janelas, e o foco não saiu de nenhuma. Na volta da expedição, o espaço segurado não fecha, o Enter
  fecha, e nada é apertado por trás.
- **Leves que também saíram:** 8 (só o texto), 9, 10, 12, 13 e 14. Continuam a 11 e a 15.

## Veredito da revisão, em b272e5a

- **Serve para o CEO jogar? Sim.** Não achei nada que trave, perca bolsa ou estrague salvamento.
- **Serve para juntar ao `main`? Ainda não.** Não há pendência grave, mas faltam a partida do CEO (D7), o sim dele e as pendências médias
  de 1 a 6.

**Diga ao CEO antes de ele jogar:**
- O jogo salvo dele abre com todas as abas, de propósito. Para ver os lugares nascendo um a um, ele precisa começar um jogo novo. É bom
  exportar uma cópia antes.
- Ainda não entraram: guia na mata, primeira saída mansa, as quatro portas desenhadas e as figuras novas fora da capa.

## Pendências

| Nº | Gravidade | O quê | Onde | De quem |
|---|---|---|---|---|
| 1 | Média | **Há dois Sacis no mesmo jogo.** A capa e a escolha usam o rosto aprovado. As barras de ataque ainda mostram o antigo, preto chapado com olho e boca claros, que a equipe chamou de perto da caricatura. Já é assim no `main`, e agora os dois aparecem um depois do outro | `src/components/arena/AttackBars.tsx`, `src/components/art/figures.tsx` | `interface-jogo`, `diretor-arte` |
| 2 | Média | **"Partir" continua abaixo da dobra** para quem abre com tudo, em 1366 x 768. Os três preparos vêm antes dos mapas. O acordo era mapas primeiro e preparo depois. É a queixa do CEO de muita informação | `src/components/expedition/ExpeditionsPanel.tsx:74-81` | `interface-jogo` |
| 3 | Média | **A decisão 4 só foi cumprida em parte, e o resto não tem dono.** Saiu do vermelho o foco. Continuam em urucum o número das abas, o amuleto épico e o carimbo da Rebrota. Nenhuma das 11 entregas cita os três | `src/components/ui/Tabs.tsx:119`, `src/components/theme.ts:94`, `src/components/rebrota/RebrotaCeremony.tsx:24` | líder, para marcar a entrega. `interface-jogo` |
| 4 | Média | **Números de regra fora de `src/data`.** Quantas saídas abrem o preparo, o segundo mapa e as Promessas, o estágio que abre a escolha e os 60 segundos de espera estão na store | `src/store/onboardingSelectors.ts:63-66` e `:193` | `interface-jogo` |
| 5 | Média | **"Apagar tudo" não diz tudo o que apaga.** Faltam Raízes, laços e amuletos. Já era assim, e o texto novo foi aceito na T9 | `src/components/modals/SaveModals.tsx`, `ResetModal` | `interface-jogo` |
| 6 | Média | **Documentos que mandam para o lugar errado.** O `CLAUDE.md` diz que o `App` mostra a clareira ou a expedição, e agora há capa e escolha. O guia ainda descreve o chefe por `updateBoss`, que não existe mais | `CLAUDE.md`, seção Arquitetura. `docs/GUIA_DE_MANUTENCAO.md:260` | líder, `motor-expedicao` |
| 7 | Média | **39 MB de arte e capturas entram no Git,** em 396 arquivos. Depois de juntar ao `main`, o peso fica no histórico para sempre. Vale decidir antes o que fica | `docs/direcao-arte/` | líder, com o sim do CEO |
| 8 | Leve | **"Trazer uma cópia" troca o jogo com uma confirmação só.** O aviso está escrito na janela. Já era assim. Apagar pede duas. Na capa sem jogo, o texto fala em "jogo atual", que não existe | `SaveModals.tsx`, `ImportModal` | `interface-jogo` |
| 9 | Leve | **O silêncio dos golpes na capa não tem teste.** Desliguei, e os 919 passaram | `src/App.tsx`, `useGameSounds(isOnCover)` | `interface-jogo` |
| 10 | Leve | **O `Tab` sai da janela do Menu** e chega aos botões de trás. Na mata, a pausa continua. A janela já era assim | `src/components/modals/Modal.tsx` | `interface-jogo` |
| 11 | Leve | **O Duelo não ensina nada na hora.** "Como jogar" diz "Ande de lado sem parar", e o Corpo-Seco pede mudar de rumo. A `interface-jogo` tinha proposto uma frase por golpe | `src/components/menu/HowToPlayPage.tsx` | `designer-jogo`, `interface-jogo` |
| 12 | Leve | **"Movimento: Reduzido" não muda o mapa,** e a tela não avisa. Está dito só nos documentos | `src/components/settings/SettingsPage.tsx` | `interface-jogo` |
| 13 | Leve | Em 390 px com texto grande, o nome "Encantados" sai um pouco da tela, na capa. Em 1024, "Vento" é cortado na barra de ataque | `CoverScreen.tsx`, `AttackBars.tsx` | `interface-jogo` |
| 14 | Leve | "Aba Expedições" ainda aparece no `README.md:299`, em `ROBO_DE_TESTES.md:57`, no guia (`:362` e `:947`) e em comentários de `src/data/world.ts` | os citados | `interface-jogo` |
| 15 | Leve | A passagem de volta ainda é um quadrado roxo no mapa de papel. Já era assim | `src/components/expedition/sprites.ts` | `diretor-arte` |

## O que se atribui ao CEO

| Frase | Situação |
|---|---|
| "Sigo com o recomendado e aprovo os rostos" | Citada igual ao que recebi. As decisões A e D seguem a tabela que ele leu |
| "Rostos aprovados: Saci, Curupira e Iara" | **Ele disse "os rostos".** O estudo tem quatro, com a Caipora, que está na capa. Escreva os quatro, ou pergunte |
| T2 a T6, T9 e T10 | Certo: está escrito que é leitura do líder |
| `CLAUDE.md`, "Expedição (decididas em 27 e 28/12)" | Em parte. São do CEO: empurrar, marca no chão, sem barra e Duelo único. "A forma muda quando o golpe vem" e "a pessoa nunca é empurrada" são da equipe, e ele aceitou no conjunto. Do jeito que está, parecem fala dele |

## Regra por regra

| Regra | Situação |
|---|---|
| 1 a 4, bolsa | De pé. O +12% só entra com ele vencido no Duelo, e antes da garantia da clareira. Voltar pelo Menu entrega a bolsa e a garantia |
| 5 a 7, Promessas | Não mudaram. Quem começa sai na Promessa 0 até a porta abrir |
| 8 a 10, salvamento | De pé. `saveVersion` 7. O Duelo e a conta dos golpes não são salvos. Há teste com salvamento das versões anteriores, e passam |
| 11, mesma seed | De pé. Rodei o robô duas vezes, 24 partidas cada, e as tabelas saíram iguais |
| 12, `tuned` | Não mudou |
| Arquitetura | `architecture.test.ts` e `invariants.test.ts` não foram tocados. Sem relógio nem sorteio próprio em `src/domain` |
| Visagem comum sem barra, empurrão, marca por baixo, Duelo único | De pé, com teste |
| Textos | Sem travessão e sem emoji em `src` |

## O que testei

- **Comandos,** em clone limpo: 919 de 919 testes, `typecheck`, `lint` e `build` sem erro.
- **Regra desligada, uma de cada vez:**

| Desliguei | Testes que falham |
|---|---|
| Saída garantida na varrida | 3 |
| Corrida de 11 | 1 |
| Vida de 1,3 | 2 |
| Pausa do Menu | 3 |
| Teclas mudas com o Menu aberto | 2 |
| Esquecer o guia ao trazer um jogo | 1 |
| Lugar em que o Corpo-Seco nasce, fora das faixas da tela | 2 |
| Silêncio na capa | **0** |

  As três primeiras não tinham teste na revisão passada. Agora têm.
- **No navegador,** com o jogo de verdade:
  - A clareira rende por baixo da capa: 8 segundos parados deram 8 segundos de jogo, 2 visagens e 5 Patacas.
  - O Menu para a partida. Com troca de janela e quatro teclas do jogo, o relógio não andou. "Continuar" e `Esc` voltam. Tecla solta
    com o Menu aberto não deixa a pessoa andando sozinha.
  - Configurações com cinco valores ruins, e navegador sem armazenamento: o jogo abre, dá para começar e não há erro.
  - Jogo sem a marca do guia abre com todas as abas.
  - Capa, escolha, clareira, Configurações e mata em 1366, 1024 e 390, com texto normal e grande.
- **Testes antigos mudados:** li os oito. Mudaram com a regra, e três avisam isso no próprio arquivo. Não achei nenhum
  afrouxado. O do vermelho na marca virou um que proíbe o vermelho.

## O que não testei

- Um Duelo inteiro jogado na tela: isso é do `testador-jogo`, em `teste-versao-1.md`.
- Tela cheia de verdade, som ouvido, Firefox, Safari, celular e leitor de tela.
- Equilíbrio: 24 partidas não medem nada além da repetição.
