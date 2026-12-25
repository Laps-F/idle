/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/mapGround.ts
 * O que faz: pinta o chão da expedição: grama com tufos, trilha com pedrinhas, água
 * com espuma na beira e brilho, e árvore com copa. Nada disso muda a colisão, que
 * continua sendo o ladrilho inteiro (src/data/world.ts).
 *
 * O mapa inteiro é pintado uma vez, numa camada de fora, e cada quadro copia o pedaço
 * que aparece. Mapa novo ou imagem que acabou de chegar: pinta de novo. Sem camada de
 * fora (testes, navegador muito antigo), cada ladrilho vira o bloco colorido da vaga.
 *
 * Imagem de verdade (sprites.ts, LOAD_SPRITE_IMAGES): ladrilho com imagem usa a imagem.
 * Ladrilho sem pintura própria usa o bloco da vaga dele.
 *
 * Mapa:
 *   1. Tipos e cores
 *   2. O chão de um quadro
 *   3. O mapa inteiro
 *   4. Pintura de cada ladrilho
 */

import type { MapView } from '../../store/expeditionSelectors';
import { createLayer, drawSlot, getLoadedImageCount, getSpriteImage } from './spriteImages';
import type { DrawingLayer } from './spriteImages';
import { getTileSprite, GROUND_TILE_IDS } from './sprites';

// =============================================================================
// =============================================================================
// T I P O S   E   C O R E S

// Canto de cima e à esquerda da parte do mapa que aparece, em pixels
export interface Camera {
  left: number;
  top: number;
}

// Um ladrilho a pintar: onde está no mapa e o canto dele, em pixels
interface TilePlace {
  map: MapView;
  column: number;
  row: number;
  x: number;
  y: number;
  size: number;
}

type TilePainter = (context: CanvasRenderingContext2D, place: TilePlace) => void;

const GRASS = '#7f9f56';
const GRASS_LIGHT = '#88a85e';
const GRASS_BLADE = '#68883f';
const TRAIL = '#c7a66d';
const TRAIL_PEBBLE = '#a98951';
const WATER = '#3d6f9e';
const WATER_GLINT = '#9fd0ea';
const TREE_SHADE = '#24471f';
const TREE_LEAF = '#356a30';
const TREE_LIGHT = '#558f43';
const INK = '#1b1612';


// =============================================================================
// =============================================================================
// O   C H Ã O   D E   U M   Q U A D R O

/**
 * Pinta a parte do mapa que aparece na janela.
 *
 * @param context Contexto 2D do mapa.
 * @param map Desenho do mapa (id do ladrilho de cada casa).
 * @param camera Canto da janela, em pixels do mapa.
 * @param tileSize Lado de um ladrilho, em pixels.
 */
export function drawGround(
  context: CanvasRenderingContext2D,
  map: MapView,
  camera: Camera,
  tileSize: number,
): void {
  const painted = getPaintedMap(map, tileSize);

  if (painted !== null) {
    context.drawImage(painted.canvas, -camera.left, -camera.top);
    return;
  }
  forEachTile(map, tileSize, (tileId, { x, y }) => {
    drawSlot(context, getTileSprite(tileId), x - camera.left, y - camera.top, tileSize);
  });
}

/**
 * Pinta de novo as árvores e as águas que um círculo do chão cobriria (uma poça de lama).
 *
 * @param context Contexto 2D do mapa.
 * @param map Desenho do mapa.
 * @param camera Canto da janela, em pixels do mapa.
 * @param tileSize Lado de um ladrilho, em pixels.
 * @param circles Os círculos, em ladrilhos.
 */
export function drawSolidTiles(
  context: CanvasRenderingContext2D,
  map: MapView,
  camera: Camera,
  tileSize: number,
  circles: readonly { x: number; y: number; radius: number }[],
): void {
  const painted = circles.length > 0 ? getPaintedMap(map, tileSize) : null;

  for (const { column, row, tileId } of listSolidTiles(map, circles)) {
    const x = column * tileSize;
    const y = row * tileSize;
    const [left, top] = [x - camera.left, y - camera.top];
    if (painted === null) {
      drawSlot(context, getTileSprite(tileId), left, top, tileSize);
    } else {
      context.drawImage(painted.canvas, x, y, tileSize, tileSize, left, top, tileSize, tileSize);
    }
  }
}

interface SolidTile {
  tileId: string;
  column: number;
  row: number;
}

// Os ladrilhos que não são chão e que algum círculo encosta, uma vez cada um
function listSolidTiles(
  map: MapView,
  circles: readonly { x: number; y: number; radius: number }[],
): SolidTile[] {
  const found = new Map<string, SolidTile>();

  for (const { x, y, radius } of circles) {
    for (let row = Math.floor(y - radius); row <= Math.floor(y + radius); row += 1) {
      for (let column = Math.floor(x - radius); column <= Math.floor(x + radius); column += 1) {
        const tileId = map.tiles[row]?.[column];
        if (tileId !== undefined && !GROUND_TILE_IDS.includes(tileId)) {
          found.set(`${column},${row}`, { tileId, column, row });
        }
      }
    }
  }
  return [...found.values()];
}


// =============================================================================
// =============================================================================
// O   M A P A   I N T E I R O

// O último mapa pintado, e de que mapa e de quantas imagens ele é
let painted: { layer: DrawingLayer; map: MapView; tileSize: number; images: number } | null = null;

// O mapa inteiro numa camada de fora, pintado na primeira vez. Null sem camada.
function getPaintedMap(map: MapView, tileSize: number): DrawingLayer | null {
  const images = getLoadedImageCount();

  if (painted?.map === map && painted.tileSize === tileSize && painted.images === images) {
    return painted.layer;
  }

  const layer = createLayer(map.width * tileSize, map.height * tileSize);
  if (layer === null) {
    return null;
  }

  paintMap(layer.context, map, tileSize);
  painted = { layer, map, tileSize, images };
  return layer;
}

// Primeiro o chão e a água, depois as copas, que passam um pouco da casa delas
function paintMap(context: CanvasRenderingContext2D, map: MapView, tileSize: number): void {
  forEachTile(map, tileSize, (tileId, place) => paintTile(context, tileId, place, GROUND_PAINTERS));
  forEachTile(map, tileSize, (tileId, place) => paintTile(context, tileId, place, TOP_PAINTERS));
}

function forEachTile(
  map: MapView,
  size: number,
  visit: (tileId: string, place: TilePlace) => void,
): void {
  for (let row = 0; row < map.height; row += 1) {
    for (let column = 0; column < map.width; column += 1) {
      const place = { map, column, row, x: column * size, y: row * size, size };
      visit(map.tiles[row]?.[column] ?? '', place);
    }
  }
}

// Imagem, se houver; senão a pintura do ladrilho; senão, no chão, o bloco da vaga
function paintTile(
  context: CanvasRenderingContext2D,
  tileId: string,
  place: TilePlace,
  painters: Record<string, TilePainter>,
): void {
  const slot = getTileSprite(tileId);
  const painter = getSpriteImage(slot.file) === null ? painters[tileId] : undefined;

  if (painter !== undefined) {
    painter(context, place);
  } else if (painters === GROUND_PAINTERS) {
    drawSlot(context, slot, place.x, place.y, place.size);
  }
}


// =============================================================================
// =============================================================================
// P I N T U R A   D E   C A D A   L A D R I L H O

const GROUND_PAINTERS: Record<string, TilePainter> = {
  grama: paintGrass,
  trilha: paintTrail,
  agua: paintWater,
  arvore: paintTreeShade,
};

const TOP_PAINTERS: Record<string, TilePainter> = { arvore: paintTreeTop };

// Número de 0 a 1 que é sempre o mesmo para a mesma casa: varia o desenho sem sorteio
function getGrain({ column, row }: TilePlace, salt: number): number {
  const mixed = Math.sin(column * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453;
  return mixed - Math.floor(mixed);
}

function fillTile(context: CanvasRenderingContext2D, place: TilePlace, color: string): void {
  context.fillStyle = color;
  context.fillRect(place.x, place.y, place.size, place.size);
}

function fillCircle(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
): void {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
}

// Grama: dois verdes alternados, bem parecidos, e às vezes um tufo
function paintGrass(context: CanvasRenderingContext2D, place: TilePlace): void {
  fillTile(context, place, (place.column + place.row) % 2 === 0 ? GRASS : GRASS_LIGHT);

  if (getGrain(place, 1) < 0.55) {
    return;
  }

  const x = place.x + place.size * (0.2 + 0.6 * getGrain(place, 2));
  const y = place.y + place.size * (0.35 + 0.5 * getGrain(place, 3));
  context.strokeStyle = GRASS_BLADE;
  context.lineWidth = 2;
  context.beginPath();
  for (const lean of [-4, 0, 4]) {
    context.moveTo(x + lean / 2, y);
    context.lineTo(x + lean, y - 7 + Math.abs(lean) / 2);
  }
  context.stroke();
}

// Trilha: terra batida com uma ou duas pedrinhas
function paintTrail(context: CanvasRenderingContext2D, place: TilePlace): void {
  fillTile(context, place, TRAIL);

  for (const salt of [4, 6]) {
    const x = place.x + place.size * (0.15 + 0.7 * getGrain(place, salt));
    const y = place.y + place.size * (0.15 + 0.7 * getGrain(place, salt + 1));
    fillCircle(context, x, y, 1.5 + 1.5 * getGrain(place, salt + 2), TRAIL_PEBBLE);
  }
}

// Água: espuma onde encosta no chão e um brilho em algumas casas
function paintWater(context: CanvasRenderingContext2D, place: TilePlace): void {
  const { x, y, size } = place;
  fillTile(context, place, WATER);
  context.fillStyle = WATER_GLINT;

  const foam = 3;
  if (!isSameTile(place, 0, -1)) context.fillRect(x, y, size, foam);
  if (!isSameTile(place, 0, 1)) context.fillRect(x, y + size - foam, size, foam);
  if (!isSameTile(place, -1, 0)) context.fillRect(x, y, foam, size);
  if (!isSameTile(place, 1, 0)) context.fillRect(x + size - foam, y, foam, size);

  if (getGrain(place, 9) > 0.4) {
    const left = x + size * (0.15 + 0.3 * getGrain(place, 10));
    const top = y + size * (0.3 + 0.4 * getGrain(place, 11));
    context.fillRect(left, top, size * 0.32, 2.5);
    context.fillRect(left + size * 0.12, top + 6, size * 0.2, 2.5);
  }
}

// Se a casa vizinha é do mesmo tipo. Fora do mapa também conta como igual.
function isSameTile({ map, column, row }: TilePlace, stepX: number, stepY: number): boolean {
  const neighbor = map.tiles[row + stepY]?.[column + stepX];
  return neighbor === undefined || neighbor === map.tiles[row]?.[column];
}

// O chão embaixo da árvore: a casa inteira escura, porque ela inteira não deixa passar
function paintTreeShade(context: CanvasRenderingContext2D, place: TilePlace): void {
  fillTile(context, place, TREE_SHADE);
}

// A copa: três bolas de folha com contorno e um lado claro
function paintTreeTop(context: CanvasRenderingContext2D, place: TilePlace): void {
  const { x, y, size } = place;
  const shift = (getGrain(place, 12) - 0.5) * 4;
  const balls = [
    [0.3, 0.62, 0.27],
    [0.7, 0.62, 0.27],
    [0.5, 0.36, 0.33],
  ] as const;
  const centers = balls.map(([ballX, ballY, radius]) => ({
    x: x + ballX * size + shift,
    y: y + ballY * size,
    radius: radius * size,
  }));

  centers.forEach((ball) => fillCircle(context, ball.x, ball.y, ball.radius + 2, INK));
  centers.forEach((ball) => fillCircle(context, ball.x, ball.y, ball.radius, TREE_LEAF));
  fillCircle(context, x + 0.42 * size + shift, y + 0.27 * size, 0.13 * size, TREE_LIGHT);
  fillCircle(context, x + 0.24 * size + shift, y + 0.56 * size, 0.08 * size, TREE_LIGHT);
}
