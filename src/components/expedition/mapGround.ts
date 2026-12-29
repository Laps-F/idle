/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/mapGround.ts
 * O que faz: pinta o chão da expedição como a folha de um folheto: papel com capim riscado, trilha
 * clara, água com ondas e mato fechado. A beira do que barra é a única linha forte do chão. Nada
 * disso muda a colisão, que continua sendo o ladrilho inteiro (src/data/world.ts).
 *
 * As cores vêm de uma folha (mapPalette.ts). O Duelo tem a dele, então o mapa pode estar pintado
 * duas vezes: cada folha fica guardada na própria camada, e cada quadro copia o pedaço que aparece.
 * Mapa novo ou imagem que acabou de chegar: pinta de novo. Sem camada de fora (testes, navegador
 * muito antigo), cada ladrilho vira o bloco colorido da vaga.
 *
 * Imagem de verdade (sprites.ts, LOAD_SPRITE_IMAGES): ladrilho com imagem usa a imagem.
 * Ladrilho sem pintura própria usa o bloco da vaga dele.
 *
 * Mapa:
 *   1. Tipos
 *   2. O chão de um quadro
 *   3. O mapa inteiro
 *   4. Pintura de cada ladrilho
 */

import type { MapView } from '../../store/expeditionSelectors';
import { getSharpness } from './drawingTools';
import { fillCuts } from './groundCuts';
import { FOREST_PALETTE } from './mapPalette';
import type { MapPalette } from './mapPalette';
import { createLayer, drawSlot, getLoadedImageCount, getSpriteImage } from './spriteImages';
import type { DrawingLayer } from './spriteImages';
import { getTileSprite, GROUND_TILE_IDS } from './sprites';

// =============================================================================
// =============================================================================
// T I P O S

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
  palette: MapPalette;
}

type TilePainter = (context: CanvasRenderingContext2D, place: TilePlace) => void;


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
 * @param palette As cores do chão. Padrão: a folha da mata.
 */
export function drawGround(
  context: CanvasRenderingContext2D,
  map: MapView,
  camera: Camera,
  tileSize: number,
  palette: MapPalette = FOREST_PALETTE,
): void {
  const painted = getPaintedMap(map, tileSize, palette);

  if (painted !== null) {
    const { canvas, width, height } = painted;
    context.drawImage(canvas, -camera.left, -camera.top, width, height);
    return;
  }
  forEachTile(map, tileSize, palette, (tileId, { x, y }) => {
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
 * @param palette As cores do chão. Padrão: a folha da mata.
 */
export function drawSolidTiles(
  context: CanvasRenderingContext2D,
  map: MapView,
  camera: Camera,
  tileSize: number,
  circles: readonly { x: number; y: number; radius: number }[],
  palette: MapPalette = FOREST_PALETTE,
): void {
  const painted = circles.length > 0 ? getPaintedMap(map, tileSize, palette) : null;

  for (const { column, row, tileId } of listSolidTiles(map, circles)) {
    const x = column * tileSize;
    const y = row * tileSize;
    const [left, top] = [x - camera.left, y - camera.top];
    if (painted === null) {
      drawSlot(context, getTileSprite(tileId), left, top, tileSize);
    } else {
      const [scale, size] = [getSharpness(), tileSize];
      const from = [x * scale, y * scale, size * scale, size * scale] as const;
      context.drawImage(painted.canvas, ...from, left, top, size, size);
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

// Um mapa pintado: de que mapa, de que tamanho e de quantas imagens ele é
interface PaintedMap {
  layer: DrawingLayer;
  map: MapView;
  tileSize: number;
  images: number;
  sharpness: number;
}

// O último mapa pintado em cada folha: no Duelo, as duas aparecem no mesmo quadro
const painted = new Map<MapPalette['id'], PaintedMap>();

/**
 * Pinta uma folha antes da hora de mostrar, para o quadro da troca não engasgar. Já pintada, não
 * faz nada.
 */
export function prepareGround(map: MapView, tileSize: number, palette: MapPalette): void {
  getPaintedMap(map, tileSize, palette);
}

// O mapa inteiro numa camada de fora, pintado na primeira vez. Null sem camada.
function getPaintedMap(
  map: MapView,
  tileSize: number,
  palette: MapPalette,
): DrawingLayer | null {
  const images = getLoadedImageCount();
  const last = painted.get(palette.id);

  const sharpness = getSharpness();
  const isSameSize = last?.tileSize === tileSize && last.sharpness === sharpness;
  if (last?.map === map && isSameSize && last.images === images) {
    return last.layer;
  }

  const layer = createLayer(map.width * tileSize, map.height * tileSize);
  if (layer === null) {
    return null;
  }

  paintMap(layer.context, map, tileSize, palette);
  painted.set(palette.id, { layer, map, tileSize, images, sharpness });
  return layer;
}

// Primeiro o chão, a água e o mato, depois as beiras, que passam um pouco da casa delas
function paintMap(
  context: CanvasRenderingContext2D,
  map: MapView,
  tileSize: number,
  palette: MapPalette,
): void {
  for (const painters of [GROUND_PAINTERS, TOP_PAINTERS]) {
    forEachTile(map, tileSize, palette, (tileId, place) =>
      paintTile(context, tileId, place, painters),
    );
  }
}

function forEachTile(
  map: MapView,
  size: number,
  palette: MapPalette,
  visit: (tileId: string, place: TilePlace) => void,
): void {
  for (let row = 0; row < map.height; row += 1) {
    for (let column = 0; column < map.width; column += 1) {
      const place = { map, column, row, x: column * size, y: row * size, size, palette };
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

const FIBERS = 3; // fios de papel em cada casa
const HATCH_CHANCE = 0.13; // uma moita de três riscos em cada oito casas de chão
const WAVES = 2;
const EDGE_STEPS = 6; // facetas em cada lado de um ladrilho que barra
const EDGE_ROUGHNESS = 5; // quanto a beira entorta, de ponta a ponta, em pixels
const LEAF_FANS = [
  { x: 0.29, y: 0.5, leaves: 5 },
  { x: 0.73, y: 0.46, leaves: 5 },
  { x: 0.5, y: 0.92, leaves: 7 },
] as const;

const GROUND_PAINTERS: Record<string, TilePainter> = {
  grama: paintGrass,
  trilha: (context, place) => paintPaper(context, place, place.palette.trail),
  agua: paintWater,
  arvore: paintTree,
};

const TOP_PAINTERS: Record<string, TilePainter> = {
  agua: (context, place) => paintEdges(context, place, place.palette.waterEdge),
  arvore: (context, place) => paintEdges(context, place, place.palette.treeEdge),
};

// Número de 0 a 1 que é sempre o mesmo para a mesma casa: varia o desenho sem sorteio
function getGrain({ column, row }: TilePlace, salt: number): number {
  const mixed = Math.sin(column * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453;
  return mixed - Math.floor(mixed);
}

// Uma casa de papel: a cor lisa e uns fios bem fracos, para não ficar com cara de tela
function paintPaper(context: CanvasRenderingContext2D, place: TilePlace, color: string): void {
  const { x, y, size, palette } = place;
  context.fillStyle = color;
  context.fillRect(x, y, size, size);

  context.fillStyle = palette.fiber;
  for (let index = 0; index < FIBERS; index += 1) {
    const left = x + Math.floor(getGrain(place, 20 + index) * (size - 6));
    const top = y + Math.floor(getGrain(place, 30 + index) * size);
    context.fillRect(left, top, 2 + Math.floor(getGrain(place, 40 + index) * 5), 1);
  }
}

// Chão de mata: papel e, em algumas casas, capim em três riscos deitados. Nunca em 45 graus: esse
// rumo é só do perigo.
function paintGrass(context: CanvasRenderingContext2D, place: TilePlace): void {
  const { x, y, size, palette } = place;
  paintPaper(context, place, palette.paper);

  if (palette.hatch === null || getGrain(place, 1) > HATCH_CHANCE) {
    return;
  }

  const left = x + size * (0.12 + 0.3 * getGrain(place, 2));
  const top = y + size * (0.25 + 0.4 * getGrain(place, 3));
  const cuts = [0, 1, 2].map((index) => ({
    x: left + index * 3,
    y: top + index * 6,
    angle: 0.03,
    length: 20 + 12 * getGrain(place, 4 + index),
    width: 2.6,
  }));
  fillCuts(context, cuts, palette.hatch);
}

// Água: duas ondas deitadas em cada casa
function paintWater(context: CanvasRenderingContext2D, place: TilePlace): void {
  const { x, y, size, palette } = place;
  context.fillStyle = palette.water;
  context.fillRect(x, y, size, size);

  const waves = Array.from({ length: WAVES }, (_, index) => {
    const left = x + size * (0.12 + 0.25 * getGrain(place, 9 + index));
    const top = y + size * (0.28 + 0.42 * index + 0.08 * getGrain(place, 12 + index));
    const length = size * 0.32;
    return [
      { x: left, y: top, angle: -0.12, length, width: 3.2, bend: -4 },
      { x: left + length * 0.8, y: top - 1, angle: 0.12, length, width: 3.2, bend: 4 },
    ];
  });
  fillCuts(context, waves.flat(), palette.wave);
}

// Mato: a casa inteira cheia, porque ela inteira não deixa passar, com folhas em leque
function paintTree(context: CanvasRenderingContext2D, place: TilePlace): void {
  const { x, y, size, palette } = place;
  context.fillStyle = palette.tree;
  context.fillRect(x, y, size, size);

  const leaves = LEAF_FANS.flatMap((fan) =>
    Array.from({ length: fan.leaves }, (_, index) => {
      const turn = 0.12 + (0.76 * index) / (fan.leaves - 1);
      const angle = -Math.PI * turn + 0.1 * (getGrain(place, 50 + index) - 0.5);
      const length = size * (0.29 + 0.1 * getGrain(place, 60 + index));
      const foot = { x: x + fan.x * size, y: y + fan.y * size };
      return {
        x: foot.x + Math.cos(angle) * length,
        y: foot.y + Math.sin(angle) * length,
        angle: angle + Math.PI,
        length,
        width: 4.6,
      };
    }),
  );
  fillCuts(context, leaves, palette.leaf);
}

// A beira do que barra: linha inteira, em facetas, mais grossa embaixo e à esquerda. As pontas de
// cada lado ficam no canto, para a beira da casa vizinha continuar dali.
function paintEdges(context: CanvasRenderingContext2D, place: TilePlace, color: string): void {
  const { x, y, size } = place;
  const sides = [
    { step: [0, -1], from: [0, 0], to: [1, 0], width: 2.6 },
    { step: [1, 0], from: [1, 0], to: [1, 1], width: 2.6 },
    { step: [0, 1], from: [0, 1], to: [1, 1], width: 4.6 },
    { step: [-1, 0], from: [0, 0], to: [0, 1], width: 4.6 },
  ] as const;

  context.strokeStyle = color;
  context.lineJoin = 'miter';
  context.lineCap = 'square';

  sides.forEach(({ step, from, to, width }, side) => {
    if (isSameTile(place, step[0], step[1])) {
      return;
    }
    context.lineWidth = width;
    context.beginPath();
    for (let index = 0; index <= EDGE_STEPS; index += 1) {
      const share = index / EDGE_STEPS;
      const isCorner = index === 0 || index === EDGE_STEPS;
      const shift = isCorner ? 0 : EDGE_ROUGHNESS * (getGrain(place, 70 + side * 10 + index) - 0.5);
      const pointX = x + size * (from[0] + (to[0] - from[0]) * share) + shift * Math.abs(step[0]);
      const pointY = y + size * (from[1] + (to[1] - from[1]) * share) + shift * Math.abs(step[1]);
      if (index === 0) {
        context.moveTo(pointX, pointY);
      } else {
        context.lineTo(pointX, pointY);
      }
    }
    context.stroke();
  });
}

// Se a casa vizinha é do mesmo tipo. Fora do mapa também conta como igual.
function isSameTile({ map, column, row }: TilePlace, stepX: number, stepY: number): boolean {
  const neighbor = map.tiles[row + stepY]?.[column + stepX];
  return neighbor === undefined || neighbor === map.tiles[row]?.[column];
}
