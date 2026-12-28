# Encantados

Jogo idle de navegador com folclore brasileiro. A clareira rende sozinha. A expedição é a parte ativa, no
mapa, com teclado. Tudo roda no navegador, sem servidor. O `main` publica sozinho em
https://laps-f.github.io/idle/.

## Leia primeiro

| Preciso saber | Arquivo |
|---|---|
| O que o CEO já decidiu | `docs/DIRECAO.md` |
| O que fazer agora | `docs/plano-desenvolvimento.md` |
| Onde mexer e como | `docs/GUIA_DE_MANUTENCAO.md` (seção 3: onde. Seção 4: receitas) |
| O que mudou em cada etapa | `docs/HISTORICO.md` |
| Problemas conhecidos | `docs/analise-projeto.md` |
| Visual, abertura e Duelo: processo e decisões | `docs/direcao-arte/README.md` |
| Testar na tela | `docs/COMO_TESTAR.md` |
| Medir equilíbrio | `docs/ROBO_DE_TESTES.md` |

O código cita arquivos `claude/...`. Eles ficam no Projeto do Claude, fora do repositório. O que vale
deles para programar está neste arquivo.

## Comandos

```bash
npm run dev         # jogar em http://localhost:5173 (?ajustes: números de teste, ?debug: painel)
npm test
npm run typecheck
npm run lint
npm run build
npm run preview     # versão final em http://localhost:4173/idle/
npm run robo -- --ajuda
```

Mudança que não deve mexer no equilíbrio: rode
`npm run robo -- --minutos 20 --partidas 10 --sem-arquivos` antes e depois. As tabelas têm de sair iguais.

## Arquitetura

| Pasta | Papel | Importa de |
|---|---|---|
| `src/data` | Números e tabelas, sem função | só tipos de `domain` |
| `src/domain` | Regras puras, sem relógio, sorteio próprio ou navegador | `data`, `utils` |
| `src/store` | Estado, tempo, salvamento e visões prontas para a tela | `domain`, `data`, `utils` |
| `src/components` | Telas que só mostram e chamam ações | `store`, `utils` |
| `src/utils` | Funções pequenas | nada |
| `tools/robo` | Robô que mede o equilíbrio. `src` nunca importa daqui | `src` |

`tests/architecture.test.ts` vigia essas regras. Não o afrouxe para um código passar.

`src/App.tsx` mostra a capa (`CoverScreen`, e `StarterScreen` em jogo novo), a clareira (`GameScreen`) **ou** a
expedição (`ExpeditionScreen`), uma por vez. A clareira tem quatro lugares, em `src/components/places`.

## Padrões

- Todo arquivo abre com um cabeçalho: o que faz e o mapa dos blocos.
- Cada bloco abre com duas réguas de `=` e um título espaçado.
- Nomes em inglês, comentários e textos de tela em português simples. Linhas de até 100 colunas.
- Sem `any`. Função curta. Número de regra mora em `src/data`.
- Toda mudança tem teste e uma entrada nova no topo de `docs/HISTORICO.md`.
- Nos textos: linguagem inclusiva, sem travessão e sem emoji.

## Regras do jogo já decididas

Só mudam com decisão do CEO.

**Bolsa**

1. A bolsa nunca se perde, em nenhum desfecho.
2. A volta entrega pelo menos as Patacas e o XP que a clareira renderia no mesmo tempo.
3. A clareira não rende durante a expedição. A expedição não rende com o jogo fechado.
4. O bônus de conclusão só vale para quem chega ao fim. O da Promessa, só com o Corpo-Seco vencido.
   Vencer o Duelo soma 12% à bolsa, em qualquer desfecho e também na Promessa 0.

**Promessas**

5. A Promessa 0 acompanha a força de quem sai. Da 1 em diante, o nível é fixo. Fica liberada a maior
   entre o recorde + 1 e a que está até 2 níveis abaixo de quem sai.
6. A Promessa 0 nunca rende Raízes. As outras rendem uma vez, ao passar do recorde do mapa. Mais de 4
   níveis abaixo de quem sai, a Promessa rende quase nada: 10% das Raízes dela.
7. O recorde nunca desce e atravessa a Rebrota. A Rebrota zera as Raízes guardadas da expedição, que não
   liberam a Rebrota sozinhas.

**Expedição** (pedidas pelo CEO em 27/12/2026. Os detalhes são da equipe, e ele aceitou o conjunto em 28/12)

- As visagens não dividem o mesmo ponto: elas se empurram. A pessoa nunca é empurrada.
- Aviso de perigo é marca no chão, por baixo de todas as figuras. A forma muda quando o golpe vem, e nunca só a cor.
- Visagem comum não tem barra de vida. Só o Corpo-Seco tem.
- O Duelo com o Corpo-Seco é um por partida, um contra um, por até 60 segundos.

**Salvamento**

8. Tudo que vem de fora passa por `sanitizeGameState`. Campo ruim vira valor padrão, nunca erro.
9. `saveVersion` só sobe com `MIGRATIONS` e um teste que abre a versão anterior sem perder nada.
10. Ids nunca mudam sem migração. A cena da partida nunca é salva.

**Medição**

11. Mesma seed, mesmo resultado no robô.
12. Linha do Diário com `tuned` não entra na comparação com o robô.

## Equipe de agentes

A pessoa dona do projeto é o CEO. Ela dá a direção. O líder organiza e presta contas.

| Agente | Quando chamar |
|---|---|
| `lider-projeto` | Agente principal: `claude --agent lider-projeto` |
| `designer-jogo` | Regra a desenhar, sessão com gente, textos do jogo |
| `motor-expedicao` | `src/domain`, estado, salvamento, robô, workflow |
| `interface-jogo` | `src/components`, mapa, teclado, som |
| `calibragem-robo` | Ajustar números até as metas |
| `testador-jogo` | Algo mudou para quem vê, ouve ou joga |
| `diretor-arte` | Estilo visual, amostra em SVG ou HTML, guia visual |
| `testador-gameplay` | Mudou o jeito de jogar: ritmo, pressão, escolhas. Diário para analisar |
| `revisor` | Sempre, antes de dar uma tarefa por pronta |

- Só o líder chama outros agentes.
- Quem faz não aprova o próprio trabalho.
- Agentes em paralelo só quando não mexem nos mesmos arquivos.
- Instalar dependência, apagar arquivo, commit, push, PR e publicar só com o sim do CEO, na conversa.
- Nunca diga que algo funciona sem ter testado. Se não deu para testar, diga o motivo.
- Não abra nem mostre valores de senhas, chaves ou arquivos `.env`.
