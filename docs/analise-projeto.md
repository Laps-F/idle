# Encantados: análise do projeto (24/12/2026)

Base: `main` em `de01fd7` (08/12/2026, PR #10). É o retrato daquele dia: o texto não muda, e o que foi
resolvido depois ganha a marca **Resolvido** no título do problema.
Cada afirmação importante traz a marca **[fato]** (vi no código ou medi), **[inferência]** (conclusão
minha) ou **[dúvida]** (falta verificar).

## 1. Resumo

1. O jogo está de pé: 485 testes passam, e typecheck, lint e build terminam sem erro.
2. São duas partes: a clareira (idle) e as expedições (ativas, em tempo real no mapa).
3. O código é bem organizado: regras, dados, estado e tela ficam separados, e um teste vigia isso.
4. Achei um defeito que ninguém tinha registrado: **a expedição está sem nenhum som**.
5. O trabalho parou em 08/12, com três regras decididas e ainda não feitas (Fatia 8b).
6. Uma dessas regras, liberar Promessa pelo nível, não resolve sozinha o excesso de Raízes.
7. Um salvamento de versão mais nova aberto numa versão antiga perde dados sem aviso.
8. Quem entra pela primeira vez vê 6 abas e cerca de 460 palavras na aba Expedições.
9. A maior dúvida é de diversão: na sessão real, a resposta foi "não jogaria mais uma".
10. Próxima entrega escolhida: a versão para terceiros. Prazo: não informado.

## 2. Mapa da arquitetura

React 19, TypeScript 7, Vite 8, Tailwind 4 e Zustand 5. Tudo roda no navegador, sem servidor.

| Pasta | Papel | Pode importar de |
|---|---|---|
| `src/data` | Números e tabelas, sem função | só tipos de `domain` |
| `src/domain` | Regras puras: não leem relógio, sorteio nem navegador | `data`, `utils` |
| `src/store` | Estado global, tempo, salvamento, visões prontas para a tela | `domain`, `data`, `utils` |
| `src/components` | Telas, que só mostram e chamam ações | `store`, `utils` |
| `src/utils` | Funções pequenas | nada |
| `tools/robo` | Robô que joga a expedição e mede o equilíbrio | `src` (o contrário é proibido) |
| `tests` | 24 arquivos de teste, incluindo `architecture.test.ts` | tudo |

**Entrada:** `src/main.tsx` abre `src/App.tsx`, que liga o laço (`src/store/gameLoop.ts`) e escolhe
entre clareira, expedição e o painel `?debug`.

**Fluxo de um passo:**

1. O laço chama `tick(Date.now())` a cada 100 ms, ou 16 ms na expedição.
2. A store mede o tempo real que passou (`src/store/useGameStore.ts:211`).
3. Até 2 minutos, roda `advanceSimulation` ou `advanceScene`. Acima disso, conta como ausência.
4. O estado novo é gravado no `localStorage`, no máximo a cada 5 segundos.
5. Os seletores montam os dados da tela. O mapa é desenhado num canvas, fora do React.

**Fim da expedição:** a store e o robô usam o mesmo caminho, `src/domain/expeditionClose.ts`.

## 3. Estado de cada funcionalidade

| Funcionalidade | Estado | Observação |
|---|---|---|
| Clareira, melhorias, chefe | pronta | Uma zona só, que se repete |
| Progresso com o jogo fechado | pronto | Teto de 8 h, 50% de rendimento |
| Pactos, laços, amuletos, dons | prontos | |
| Rebrota e juazeiro | prontos | Libera só pelo estágio da clareira |
| Expedição: mapa, revezamento, golpes, bênçãos, chefe | pronta | Blocos coloridos no lugar das imagens |
| Promessas | prontas, com regra a mudar | Fatia 8b decidida e não feita |
| Avisos de perigo no mapa | prontos em parte | O anel da Neblina confundiu na sessão real |
| Sons da clareira | prontos | |
| **Sons da expedição** | **quebrados** | Nunca tocam (P1) |
| Diário de Expedições | pronto | Versão 3, com CSV e JSON |
| Salvar, exportar, importar, apagar | pronto, com uma falha | Versão mais nova perde dados (P3) |
| Sinergias | em parte | Só 1 de 5 pode acender |
| Lua | sem efeito | Aparece no cabeçalho e não muda nada |
| Primeiros minutos | fracos | Só a escolha inicial (Fatia 9) |
| Pacote para terceiros | não feito | Fatia 10 |
| Robô `--carreira` | não feito | Fatia 12 |
| Celular e toque, imagens, Cerrado | adiados por decisão | |

## 4. Testes, build e lint

Rodado em 24/12/2026, Node 22.24, numa cópia limpa.

| Comando | Resultado real |
|---|---|
| `npm ci` | terminou, 0 vulnerabilidades conhecidas |
| `npm run typecheck` | sem erro |
| `npm run lint` | sem erro nem aviso |
| `npm test` | 24 arquivos, 485 testes, todos passaram (14 s) |
| `npm run build` | sem erro. JS com 466 kB (146 kB comprimido) |
| `npm run robo -- --minutos 20 --partidas 10 --sem-arquivos` | 60 partidas, 0 falha de IA, 55 s |

**No navegador** (Chrome, 1366 × 768, versão final do build): abri um jogo novo, joguei mais de um
minuto de expedição e recarreguei no meio. Nenhum erro no console. O desenho ficou em 60 quadros
por segundo (mediana 16,7 ms, máximo 16,8 ms). A bolsa voltou inteira depois da recarga.

**Não testei:** Firefox, Safari, celular, computador fraco, uma partida inteira até o Corpo-Seco e
qual versão está publicada no site.

## 5. Problemas, do mais grave para o menos grave

### P1. A expedição não tem som (alta). Resolvido em 24/12/2026, tarefa 1

- **Evidência [fato]:** `useGameSounds()` só é chamado em `src/components/GameScreen.tsx:100`. Na
  expedição, `src/App.tsx:45` tira essa tela e põe `ExpeditionScreen`, que não liga os sons. Medi no
  navegador: 4 sons em 20 s de clareira, **0** em 14 s de expedição com golpes e derrotas, e 0 na
  janela da volta. O código está assim desde que o som entrou (`c7bdedc`, 02/12).
- **Impacto:** golpe, encostada, aviso de investida, chegada do chefe e bênção ficam mudos.
  **[inferência]** Isso pode ter pesado na sensação de "pouco para fazer" da sessão real. O controle
  de som também some da tela da expedição.
- **Por que os testes não pegaram:** `tests/sound.test.ts` testa o motor de som, não a ligação com
  a tela.
- **Correção:** ligar os sons em `PlayScreen` (`src/App.tsx`), que vale para as duas telas, pôr
  `SoundControl` na expedição e criar um teste que falhe sem isso.

### P2. Liberar Promessa pelo nível não resolve as Raízes fáceis (alta, é de regra). Resolvido em 24/12/2026, tarefa 3

- **Evidência [fato]:** a decisão 1A supõe que os degraus pulados não rendem nada. Mas a pessoa não
  é obrigada a pular. `settlePromise` (`src/domain/expeditionPromises.ts:244`) paga toda Promessa
  acima do recorde, e o seletor mostra todas a partir da 0. No nível 32:

  | Mapa | Maior Promessa até 2 níveis abaixo | Raízes pulando direto | Raízes subindo de uma em uma |
  |---|---|---|---|
  | Beira | 9 | 3 | 15 |
  | Brejo | 7 | 2 | 10 |

- **Impacto:** pular vira a pior escolha: 5 Raízes contra 25. A fila de partidas fáceis continua
  sendo o melhor caminho.
- **Correção sugerida:** juntar com a antiga opção B. Promessa mais de 4 níveis abaixo de quem sai
  sobe o recorde, mas não rende Raiz. **Precisa da sua decisão.**
- **Efeito colateral [fato]:** `src/store/saveExpedition.ts:90` corta a Promessa salva para
  recorde + 1. Com a regra nova, recarregar a página no meio gravaria a Promessa errada no Diário.
  Esse arquivo não está na lista da decisão.

### P3. Salvamento de versão mais nova perde dados sem aviso (média)

- **Evidência [fato]:** importar um código mais novo é recusado (`src/store/saveManager.ts:283`),
  mas a leitura do `localStorage` não confere isso (`saveManager.ts:186-195`). Gravei um salvamento
  marcado como versão 8, com um campo novo, e abri o jogo. Ele regravou como versão 7, sem o campo
  e sem cópia de segurança.
- **Impacto:** só acontece ao voltar o site para uma versão antiga, ou com uma página antiga em
  cache. É raro, mas não tem volta.
- **Correção:** não gravar por cima. Guardar uma cópia e avisar na tela.

### P4. As visagens distantes também vão teleportar (média, ao fazer a Fatia 8b). Resolvido em 24/12/2026, tarefa 4

- **Evidência [fato]:** a Neblina some sempre que está perseguindo e longe
  (`src/domain/expeditionEnemies.ts:297`), sem limite máximo. Hoje o limite é o raio de perseguição,
  de 9 ladrilhos (linha 195). Num teste com o raio em 25 desde o começo e a personagem parada, 0,65
  de 1,55 teleportes por minuto vieram de mais de 9 ladrilhos.
- **Impacto:** com a decisão 2A, uma Neblina do outro lado do mapa aparece do lado da personagem. O
  aviso acontece fora da tela.
- **Correção:** o teleporte só começa a até 9 ladrilhos, mesmo com o raio maior. O robô também
  precisa mudar: `tools/robo/sceneReader.ts:206` usa o raio fixo.

### P5. O começo é confuso para quem chega (média, já previsto na Fatia 9). Resolvido na clareira em 28/12/2026, tarefas 24 e 25. Falta a tela da mata

- **Evidência [fato]:** num jogo novo aparecem 6 abas. A aba Expedições é a primeira, tem cerca de
  460 palavras e 1.747 px de altura numa janela de 611 px. O botão de partir fica no meio dela, fora
  da tela. O seletor abre na maior Promessa liberada
  (`src/components/expedition/ExpeditionsPanel.tsx:231`), mesmo depois de uma Rebrota.
- **Impacto:** confirma a queixa da sessão real ("confuso, com muito texto").

### P6. Textos de bastidor aparecem para quem joga (média para o teste com terceiros). Resolvido em 24/12/2026, tarefa 9

- **Evidência [fato]:** o painel da expedição tem a seção "Imagens que faltam"
  (`src/components/expedition/ExpeditionSidePanel.tsx:209`, arquivo apagado em 28/12/2026), e os blocos do mapa mostram nomes como
  `tree.png` (`src/components/expedition/sprites.ts:29`).
- **Correção:** esconder a lista e trocar o nome do arquivo pelo nome da coisa ou por nada.

### P7. Falha ao salvar não avisa quem joga (média)

- **Evidência [fato]:** `src/store/saveManager.ts:224-229` só escreve no console. Bloqueei a gravação
  no navegador e nada apareceu na tela.
- **Impacto:** em janela privada ou com o navegador cheio, a pessoa perde tudo ao fechar.

### P8. Nenhuma conferência automática antes de juntar ao `main` (média)

- **Evidência [fato]:** `.github/workflows/pages.yml` só roda em envio para o `main`. Um PR com
  teste quebrado só aparece depois de mesclado. O site fica protegido, porque a publicação para.
- **Correção:** um workflow que rode lint, testes e build em cada PR.

### P9. Telas que prometem o que não existe (baixa, já decidido na Fatia 9). Resolvido em 24/12/2026, tarefa 9

- **[fato]** `src/store/selectors.ts:632` lista as cinco sinergias, e só a Guarda da Mata tem dois
  encantados. A lua aparece em `src/components/header/StageBadge.tsx:33` e nenhum pacto a usa.

### P10. Documentação fora de lugar (baixa). Resolvido em 24/12/2026, com a equipe de agentes

- **[fato]** As decisões vivem nos documentos do Projeto do Claude, com caminhos `claude/...`, e o
  código cita esses arquivos. Eles não estão no repositório, então quem clona não os encontra. Os
  agentes também não.
- **[fato]** Não há `CLAUDE.md` nem `.claude/`.
- **[fato]** `README.md` fala em "esses três documentos" e lista cinco. A lista de arquivos dele não
  tem `promises.ts`, `expeditionPromises.ts` nem `expeditionClose.ts`, entre outros. O comentário
  de `src/data/world.ts:27` aponta para uma pasta que não existe mais.

### P11. Arquivos grandes (baixa)

- **[fato]** `src/store/tuning.ts` (1.063 linhas), `src/store/selectors.ts` (1.022) e
  `src/domain/types.ts` (904). A regra do projeto já é pôr visão nova em arquivo novo. Não vale
  dividir agora.

### Segurança e desempenho

- **[fato]** Não há servidor, chave, senha, arquivo `.env`, chamada de rede do jogo nem HTML montado
  com texto de fora. Importar um código passa por conferência campo a campo.
- **[fato]** Quem joga pode adulterar o próprio salvamento. Sem ranking, isso não prejudica ninguém.
- **[fato]** A cena inteira é copiada a cada passo da expedição
  (`src/domain/expeditionScene.ts:277`). Aqui não pesou. **[dúvida]** Falta medir em computador
  fraco.

## 6. Git, TODOs e trechos abandonados

- 57 commits, de novembro a 08/12. O `main` está parado há 16 dias.
- Nenhum TODO, FIXME ou HACK no código.
- Há 15 branches antigas no GitHub além do `main`. **[dúvida]** Os nomes batem com trabalho já
  mesclado, mas não conferi uma a uma. Não apaguei nada.
- `MIGRATIONS[3]` guarda a passagem pelo protótipo de mundo aberto. É proposital: salvamentos
  antigos precisam dela.

## 7. Comandos

```bash
npm install                 # instalar
npm run dev                 # jogar em http://localhost:5173 (?ajustes e ?debug para testes)
npm test                    # testes
npm run typecheck           # tipos
npm run lint                # lint
npm run build               # versão final em dist/
npm run preview             # abre a versão final em http://localhost:4173/idle/
npm run robo -- --ajuda     # robô de equilíbrio
```

Para conferir que uma mudança não alterou o equilíbrio, rode antes e depois e compare:

```bash
npm run robo -- --minutos 20 --partidas 10 --sem-arquivos
```

## 8. Dúvidas em aberto

1. Promessa bem abaixo do nível de quem sai deve render Raiz? (P2)
2. O jogo vai ficar mais divertido com as três regras da Fatia 8b? Só uma sessão nova responde.
3. Existe prazo para a versão de terceiros?
4. O som ligado muda a impressão da expedição? Vale perguntar na próxima sessão.
5. O jogo roda bem em computador fraco, no Firefox e no Safari?
