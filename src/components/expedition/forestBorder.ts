/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/forestBorder.ts
 * O que faz: o tamanho do mapa na janela e o mato de papel que enche a sobra. O pedaço de mundo à
 * vista é sempre o mesmo, 20 por 12 ladrilhos: janela maior só aumenta o desenho. O que sobra dos
 * lados, ou em cima e embaixo, vira camadas de folha cada vez mais escuras, em pé e viradas para o
 * mapa: lê-se como a moldura da folha, e não como mato que barra. Desenho do diretor-arte
 * (docs/direcao-arte/mata.html).
 *
 * Mapa:
 *   1. Tamanho do mapa na janela
 *   2. Mato da sobra
 */

import { getGrain, TILE_PX, VIEW_HEIGHT_PX, VIEW_WIDTH_PX } from './drawingTools';
import { fillCuts } from './groundCuts';
import type { GroundCut } from './groundCuts';
import type { MapPalette } from './mapPalette';

// =============================================================================
// =============================================================================
// T A M A N H O   D O   M A P A   N A   J A N E L A

const COLUMNS = VIEW_WIDTH_PX / TILE_PX;
const ROWS = VIEW_HEIGHT_PX / TILE_PX;

// Teto da nitidez, em pontos do canvas por pixel do mapa. Acima disso o quadro só pesa: a tela
// aumenta o resto, e quase não se vê.
const MAX_SHARPNESS = 2;

export interface ForestView {
  left: number; // canto do mapa na janela, em pixels da página
  top: number;
  width: number; // tamanho do mapa na página
  height: number;
  scale: number; // pixels da página por pixel do mapa
  sharpness: number; // pontos do canvas por pixel do mapa
}

/**
 * Onde o mapa fica e com que nitidez é desenhado. Cada ladrilho ocupa um número inteiro de pontos
 * da tela: fração de ponto embaça e abre risco entre as casas.
 *
 * @param width Largura da janela, em pixels da página.
 * @param height Altura da janela.
 * @param pixelRatio Pontos da tela por pixel da página (devicePixelRatio).
 */
export function getForestView(width: number, height: number, pixelRatio: number): ForestView {
  const ratio = pixelRatio > 0 ? pixelRatio : 1;
  const room = Math.min((width * ratio) / COLUMNS, (height * ratio) / ROWS);
  const tile = Math.max(1, Math.floor(room)); // lado de um ladrilho, em pontos da tela
  const scale = tile / ratio / TILE_PX;
  const size = { width: VIEW_WIDTH_PX * scale, height: VIEW_HEIGHT_PX * scale };

  return {
    left: Math.round(((width - size.width) / 2) * ratio) / ratio,
    top: Math.round(((height - size.height) / 2) * ratio) / ratio,
    ...size,
    scale,
    sharpness: Math.min(MAX_SHARPNESS, tile / TILE_PX),
  };
}


// =============================================================================
// =============================================================================
// M A T O   D A   S O B R A

const LAYERS = 4;
const LAYER_STEP_PX = 21; // quanto cada camada recua da de baixo
const LEAF_PX = 34; // altura de uma folha da primeira camada
const LEAF_GROWTH_PX = 6;
const FAR_PX = 900; // bem além da beira da janela
const INK_SHARES = [0, 0.22, 0.4, 0.54]; // quanto de tinta há em cada camada, da beira para fora

const OVERLAP_PX = 12; // o que as pontas da primeira camada entram no mapa

// Uma faixa da sobra: onde fica na janela, em pixels do mapa, e para que lado as folhas olham
export interface BorderStrip {
  side: 'left' | 'right' | 'top' | 'bottom';
  x: number;
  y: number;
  width: number;
  height: number;
  gap: number; // da beira da janela até o mapa
}

/**
 * As faixas da sobra. São pedaços soltos, e não uma tela do tamanho da janela: uma tela parada por
 * cima do mapa obriga o navegador a juntar as duas em todo quadro, e o jogo engasga.
 *
 * @param width Largura da janela, em pixels do mapa.
 * @param height Altura da janela, em pixels do mapa.
 * @returns Só os lados em que sobra janela.
 */
export function listBorderStrips(width: number, height: number): BorderStrip[] {
  const side = (width - VIEW_WIDTH_PX) / 2;
  const roof = (height - VIEW_HEIGHT_PX) / 2;
  const [across, down] = [side + OVERLAP_PX, roof + OVERLAP_PX];
  const strips: BorderStrip[] = [
    { side: 'left', x: 0, y: 0, width: across, height, gap: side },
    { side: 'right', x: width - across, y: 0, width: across, height, gap: side },
    { side: 'top', x: 0, y: 0, width, height: down, gap: roof },
    { side: 'bottom', x: 0, y: height - down, width, height: down, gap: roof },
  ];
  return strips.filter(({ gap }) => gap > 0.5);
}

/**
 * Pinta uma faixa da sobra. A beira de dentro cobre um dedo do mapa.
 *
 * @param context Contexto do canvas da faixa, limpo e em pixels do mapa.
 * @param palette As cores do chão de agora: no Duelo, o mato também muda.
 */
export function drawBorderStrip(
  context: CanvasRenderingContext2D,
  { side, width, height, gap }: BorderStrip,
  palette: MapPalette,
): void {
  // As folhas são desenhadas como as da esquerda, e o canvas gira
  const turns = {
    left: { x: 0, y: 0, angle: 0, length: height },
    right: { x: width, y: height, angle: Math.PI, length: height },
    top: { x: width, y: 0, angle: Math.PI / 2, length: width },
    bottom: { x: 0, y: height, angle: -Math.PI / 2, length: width },
  };
  const { x, y, angle, length } = turns[side];
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  for (let layer = 0; layer < LAYERS; layer += 1) {
    drawLeafRow(context, { layer, length, edge: gap - layer * LAYER_STEP_PX }, palette);
  }
  context.restore();
}

interface LeafRow {
  layer: number; // 0 é a que encosta no mapa
  length: number; // comprimento da beira
  edge: number; // onde a camada acaba, a partir da beira da janela
}

// Uma fileira de folhas em pé, com os cortes da camada de baixo
function drawLeafRow(
  context: CanvasRenderingContext2D,
  { layer, length, edge }: LeafRow,
  palette: MapPalette,
): void {
  const leaf = LEAF_PX + LEAF_GROWTH_PX * layer;
  const rows = Math.ceil((length + 80) / (leaf * 0.75));
  const cuts: GroundCut[] = [];

  context.fillStyle = palette.tree;
  context.beginPath();
  context.moveTo(edge - FAR_PX, -40);
  let y = -40;
  for (let row = 0; row < rows && y < length + 40; row += 1) {
    const height = leaf * (0.75 + 0.5 * getGrain(row, layer));
    const reach = leaf * (0.55 + 0.5 * getGrain(row, layer + 10));
    // A primeira encosta no mapa com pontas curtas, e quase não o cobre
    const [root, tip, back] =
      layer === 0 ? [1, 8, 1] : [-0.75 * reach, 0.42 * reach, -0.35 * reach];
    context.lineTo(edge + root, y);
    context.lineTo(edge + tip, y + height * 0.42);
    context.lineTo(edge + back, y + height * 0.64);
    cuts.push({
      x: edge - leaf * 0.1,
      y: y + height * 0.42,
      angle: Math.PI + 0.35 * (getGrain(row, layer + 20) - 0.3),
      length: leaf * (0.8 + 0.3 * getGrain(row, layer + 30)),
      width: leaf * 0.13,
    });
    y += height;
  }
  context.lineTo(edge - FAR_PX, length + 40);
  context.closePath();
  context.fill();

  // Mais longe do mapa, mais tinta por cima
  const ink = INK_SHARES[layer] ?? 0;
  context.fillStyle = `rgba(27, 22, 18, ${ink})`;
  context.fill();
  context.globalAlpha = 1 - ink;
  fillCuts(context, cuts, palette.leaf);
  context.globalAlpha = 1;
}
