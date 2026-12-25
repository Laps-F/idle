# Imagens do mapa (sprites)

O mapa da expedição não usa arquivo de imagem: o próprio jogo desenha as figuras
(`src/components/expedition/creatureShapes.ts`) e o chão (`mapGround.ts`). Imagem de verdade é
opcional, e entra no lugar do desenho. Com `?ajustes` no endereço, o mapa escreve em cada coisa o
nome do arquivo que entra ali, e o painel ao lado mostra a legenda "Imagens que faltam". Quem joga não
vê nenhum dos dois. Esta lista diz quais arquivos cabem e onde eles entram.

## Onde colocar

1. Salve os arquivos em `public/sprites/`, com os nomes exatos da lista.
2. Em `src/components/expedition/sprites.ts`, troque `LOAD_SPRITE_IMAGES` para `true`.

Imagem que faltar continua com o desenho do jogo, então dá para entregar aos poucos. A imagem ganha o
mesmo movimento e as mesmas cores de estado (lenta, golpe levado, sumindo) do desenho.

## Tamanho

- Ladrilhos: quadrados, desenhados em 48 por 48 pixels na tela (`TILE_PX`, em
  `src/components/expedition/mapRenderer.ts`). Vale desenhar em 48, 96 ou outro múltiplo.
- Personagem e visagens: quadrados, desenhados com 1,1 ladrilho (`FIGURE_SIZE`), ou 1,8 no Corpo-Seco
  (`BOSS_FIGURE_SIZE`). Olhando para a direita: o jogo vira a imagem quando ela anda para a esquerda. O
  pé encosta na borda de baixo.
- Pegadas: quadrados, com 60% de um ladrilho (`FOOTPRINT_SIZE`).
- Projéteis: quadrados pequenos, com 30% de um ladrilho (o dobro de `projectileRadius`).
- Fundo transparente (PNG) para personagem, visagens, projéteis e passagem.

## Lista

| Arquivo | O que é | Desenho de hoje |
|---|---|---|
| `grass.png` | Ladrilho de grama (chão) | dois verdes alternados, com tufos |
| `path.png` | Ladrilho de trilha (chão) | terra bege com pedrinhas |
| `tree.png` | Árvore (não dá para passar) | copa verde sobre um chão escuro |
| `water.png` | Água (não dá para passar) | azul, com brilho e espuma na beira |
| `portal.png` | Passagem de volta para a clareira | bloco roxo |
| `pegada.png` | Pegada de Rastro no chão (a mesma para todos os encantados, com o nome do encantado em cima) | pé laranja |
| `pegada-laco.png` | Pegada de laço no chão (vai para quem está em campo; escrito "Laço" por cima) | pé rosa |
| `projectile.png` | Projétil comum, o mesmo para todos | o golpe de cada encantado: redemoinho, meia-lua, gota, caititu ou bola de fogo (`thingShapes.ts`) |
| `special-projectile.png` | Projétil especial | bola azul-clara, maior |
| `saci.png` | Personagem: Saci | gorro vermelho, uma perna só, redemoinho no pé |
| `curupira.png` | Personagem: Curupira | cabelo de fogo, pés para trás |
| `iara.png` | Personagem: Iara | cabelo comprido com flor, cauda verde-água |
| `caipora.png` | Personagem: Caipora | montada no caititu, com lança e folhas na cabeça |
| `boitata.png` | Personagem: Boitatá | cobra de fogo, olhos acesos |
| `visagem-da-neblina.png` | Visagem da Neblina (também cresce na marca de onde ela reaparece) | lençol claro, olhos vazios |
| `vulto-da-capoeira.png` | Vulto da Capoeira | sombra roxa curvada, olhos amarelos |
| `assombro-do-brejo.png` | Assombro do Brejo | monte de lama com taboas |
| `corpo-seco.png` | Corpo-Seco, o chefe do fim da expedição (desenhado maior) | osso e couro, garras para a frente |

A personagem usa o arquivo de quem está em campo. O toco, os prêmios e a Botija ainda não têm vaga de imagem: são sempre o desenho do jogo
(`thingShapes.ts`). Encantado ou visagem novos seguem
a mesma regra: o id dele, de `src/data`, com `.png` no fim.

## Ladrilho novo

Ao criar um tipo de ladrilho em `src/data/world.ts`, acrescente a vaga dele em `TILE_SPRITES`,
em `src/components/expedition/sprites.ts`, e uma linha nesta lista. Ladrilho sem vaga aparece em rosa
forte, com o nome `faltando.png` (o nome, só com `?ajustes`).
