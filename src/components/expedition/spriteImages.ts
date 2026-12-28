/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/spriteImages.ts
 * O que faz: as peças que todo desenho do mapa usa para lidar com imagem:
 *   - a imagem pronta de uma vaga (sprites.ts), quando ela existe;
 *   - a vaga desenhada sem forma própria: a imagem ou o bloco colorido;
 *   - uma tela de fora (camada), para desenhar uma vez e carimbar em todo quadro, e as que já
 *     foram pintadas, pelo nome.
 *
 * Mapa:
 *   1. Imagens
 *   2. Vaga
 *   3. Camada
 */

import { getSharpness } from './drawingTools';
import { LOAD_SPRITE_IMAGES, SPRITE_FOLDER } from './sprites';
import type { SpriteSlot } from './sprites';

// =============================================================================
// =============================================================================
// I M A G E N S

// Imagens já pedidas: a imagem carregada, ou null enquanto carrega ou se não existe
const spriteImages = new Map<string, HTMLImageElement | null>();
let loadedCount = 0;

// Imagem pronta de um arquivo, ou null. O primeiro pedido começa o carregamento.
export function getSpriteImage(file: string): HTMLImageElement | null {
  if (!LOAD_SPRITE_IMAGES) {
    return null;
  }
  if (spriteImages.has(file)) {
    return spriteImages.get(file) ?? null;
  }

  const image = new Image();
  spriteImages.set(file, null);
  image.onload = () => {
    spriteImages.set(file, image);
    loadedCount += 1;
  };
  image.src = `${import.meta.env.BASE_URL}${SPRITE_FOLDER}${file}`;
  return null;
}

// Quantas imagens já chegaram. Quem guarda desenho pronto refaz quando este número muda.
export function getLoadedImageCount(): number {
  return loadedCount;
}


// =============================================================================
// =============================================================================
// V A G A

/**
 * Desenha uma vaga de imagem: a imagem, se existir, ou o bloco colorido.
 *
 * @param context Contexto 2D onde desenhar.
 * @param slot Arquivo e cor da vaga (sprites.ts).
 * @param left Canto esquerdo, em pixels.
 * @param top Canto de cima, em pixels.
 * @param size Lado do quadrado, em pixels.
 */
export function drawSlot(
  context: CanvasRenderingContext2D,
  slot: SpriteSlot,
  left: number,
  top: number,
  size: number,
): void {
  const image = getSpriteImage(slot.file);

  if (image !== null) {
    context.drawImage(image, left, top, size, size);
    return;
  }

  context.fillStyle = slot.color;
  context.fillRect(left, top, size, size);
  context.strokeStyle = 'rgba(27, 22, 18, 0.35)';
  context.lineWidth = 1;
  context.strokeRect(left + 0.5, top + 0.5, size - 1, size - 1);
}


// =============================================================================
// =============================================================================
// C A M A D A

// Uma tela que não aparece na página
export interface DrawingLayer {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  width: number; // em pixels do mapa
  height: number;
}

// Camada nova, em pixels do mapa e já na nitidez de agora (drawingTools.ts): carimbe com a largura
// e a altura dela, e não no tamanho natural. "isSoft": luz e névoa, que não ganham com isso, ficam
// no tamanho do mapa. Null sem página ou sem canvas (testes, navegador muito antigo). Nunca menor
// que 1 por 1: o navegador dá erro ao carimbar uma tela de tamanho zero.
export function createLayer(width: number, height: number, isSoft = false): DrawingLayer | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const canvas = document.createElement('canvas');
  const scale = isSoft ? 1 : getSharpness();
  canvas.width = Math.max(1, Math.ceil(width * scale));
  canvas.height = Math.max(1, Math.ceil(height * scale));
  const context = canvas.getContext('2d');
  if (context === null) {
    return null;
  }
  if (scale !== 1) {
    context.scale(scale, scale);
  }
  return { canvas, context, width: canvas.width / scale, height: canvas.height / scale };
}

// Camadas já pintadas, pelo nome
const paintedLayers = new Map<string, HTMLCanvasElement>();

/**
 * Uma camada pintada uma vez só e depois carimbada em todo quadro (brilho, luz, chão marcado).
 *
 * @param name Nome da camada. Pinturas ou tamanhos diferentes precisam de nomes diferentes.
 * @param paint Pinta, com o zero no canto de cima e à esquerda.
 * @returns A camada, ou null sem página ou sem canvas.
 */
export function getPaintedLayer(
  name: string,
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  const key = `${name}|${getSharpness()}`;
  const known = paintedLayers.get(key);

  if (known !== undefined) {
    return known;
  }

  const layer = createLayer(width, height);

  if (layer === null) {
    return null;
  }
  paint(layer.context);
  paintedLayers.set(key, layer.canvas);
  return layer.canvas;
}
