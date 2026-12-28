/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/drawingTools.ts
 * O que faz: as medidas do canvas da expedição e as peças que mais de um desenho usa:
 * passar de ladrilho para pixel, traço com contorno e texto com contorno. Quem usa é
 * mapRenderer.ts (o quadro) e quem desenha as viradas da mata (forestDrawing.ts,
 * dangerLanes.ts, muleDrawing.ts e mudDrawing.ts).
 *
 * Mapa:
 *   1. Medidas e cores
 *   2. Peças
 *   3. Contas
 */

// =============================================================================
// =============================================================================
// M E D I D A S   E   C O R E S

// Tamanho de um ladrilho na tela, em pixels
export const TILE_PX = 48;

// Tamanho da janela do canvas, em pixels. O mapa maior que isso anda com a câmera.
export const VIEW_WIDTH_PX = 960;
export const VIEW_HEIGHT_PX = 576;

export const HUD_HEIGHT = 44; // faixa de cima (vida, golpe, tempo, bolsa)
export const TEAM_STRIP_HEIGHT = 44; // faixa de baixo com quem saiu

export const INK_COLOR = '#1b1612';
export const PAPER_COLOR = '#f1ead8';


// =============================================================================
// =============================================================================
// P E Ç A S

// Ponto do mapa (em ladrilhos) -> pixel no canvas
export function toScreen(value: number, cameraOffset: number): number {
  return value * TILE_PX - cameraOffset;
}

// Risca o caminho atual com contorno escuro, para aparecer em qualquer chão
export function strokeOutlined(
  context: CanvasRenderingContext2D,
  color: string,
  width: number,
): void {
  context.strokeStyle = INK_COLOR;
  context.lineWidth = width + 2;
  context.stroke();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

// Texto centrado num ponto, com contorno escuro para aparecer em qualquer fundo
export function drawCenteredText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string = PAPER_COLOR,
  outlineWidth = 3,
): void {
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'bottom';
  context.lineJoin = 'round'; // sem isto, o contorno de "V" e "w" vira espinho
  if (outlineWidth > 0) {
    context.lineWidth = outlineWidth;
    context.strokeStyle = INK_COLOR;
    context.strokeText(text, x, y);
  }
  context.fillStyle = color;
  context.fillText(text, x, y);
}


// =============================================================================
// =============================================================================
// C O N T A S

// Número de 0 a 1 sempre igual para o mesmo índice: varia o desenho sem sorteio
export function getGrain(index: number, salt: number): number {
  const mixed = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return mixed - Math.floor(mixed);
}

// Resto da divisão, sempre positivo
export function getRemainder(value: number, size: number): number {
  return ((value % size) + size) % size;
}
