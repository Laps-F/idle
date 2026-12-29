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
 *   2. Nitidez
 *   3. Peças
 *   4. Contas
 */

// =============================================================================
// =============================================================================
// M E D I D A S   E   C O R E S

// Tamanho de um ladrilho na tela, em pixels
export const TILE_PX = 48;

// Tamanho da janela do canvas, em pixels. O mapa maior que isso anda com a câmera.
export const VIEW_WIDTH_PX = 960;
export const VIEW_HEIGHT_PX = 576;

// O que os sinais da tela cobrem em cima e embaixo (src/components/forest). As setas e as frases do
// mapa ficam fora dessas duas beiras.
export const HUD_HEIGHT = 44; // o cordel do tempo ou a vida do Corpo-Seco
export const TEAM_STRIP_HEIGHT = 44; // o pé da tela

export const INK_COLOR = '#1b1612';
export const PAPER_COLOR = '#f1ead8';


// =============================================================================
// =============================================================================
// N I T I D E Z

// Quantos pontos do canvas valem um pixel do mapa agora. O mapa é desenhado sempre em 960 por 576,
// e o contexto aumenta. As camadas guardadas (chão, carimbos) nascem já no tamanho certo: aumentar
// uma camada pronta embaça.
let sharpness = 1;

const layerCaches: Map<string, unknown>[] = [];

// Um guardado de camadas prontas, que se esvazia quando a nitidez muda: as do tamanho antigo não
// servem mais, e quem arrasta o canto da janela passa por dezenas de tamanhos
export function createLayerCache<Layer>(): Map<string, Layer> {
  const cache = new Map<string, Layer>();
  layerCaches.push(cache);
  return cache;
}

/**
 * Prepara o contexto para desenhar o mapa neste aumento. Chame antes de cada quadro: a vista da
 * Porteira e a mata usam o mesmo desenho, cada uma no seu tamanho.
 */
export function setSharpness(context: CanvasRenderingContext2D, next: number): void {
  if (next !== sharpness) {
    sharpness = next;
    layerCaches.forEach((cache) => cache.clear());
  }
  context.setTransform(next, 0, 0, next, 0, 0);
}

export function getSharpness(): number {
  return sharpness;
}

// O pixel do mapa mais perto que cai num ponto inteiro do canvas: camada fora do ponto embaça
export function snap(value: number): number {
  return Math.round(value * sharpness) / sharpness;
}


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
