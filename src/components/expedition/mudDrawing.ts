/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/mudDrawing.ts
 * O que faz: pinta as poças de lama do Assombro do Brejo no chão da expedição. No Atoleiro são
 * até 14 ao mesmo tempo, então a lama precisa se separar da grama, da trilha, da água e do
 * próprio Assombro: é escura e acinzentada, com a beira torta e água suja empoçada em cima.
 *
 * Poças que se encostam viram um lamaçal só: primeiro todas as beiras, depois todos os meios. A
 * árvore e a água encostadas na lama são copiadas de novo por cima (drawSolidTiles, em
 * mapGround.ts), porque a lama fica no chão, e a árvore continua sendo abrigo.
 *
 * Cada desenho de poça é pintado uma vez, numa camada de fora, e depois só carimbado. Sem
 * camada de fora (testes, navegador muito antigo), a poça é um círculo liso.
 *
 * Mapa:
 *   1. Medidas e cores
 *   2. Todas as poças
 *   3. Desenho de uma poça
 */

import type { SceneMudFrame } from '../../store/expeditionSelectors';
import { getGrain, getSharpness, snap, TILE_PX, toScreen } from './drawingTools';
import type { Camera } from './mapGround';
import { createLayer } from './spriteImages';

// =============================================================================
// =============================================================================
// M E D I D A S   E   C O R E S

const MUD_EDGE_COLOR = '#2a2112';
const MUD_COLOR = '#51432a';
const MUD_WET_COLOR = '#3d321f';
const MUD_SHINE_COLOR = '#b9b48f';
const MUD_EDGE_PX = 4;

const VARIANTS = 4; // desenhos diferentes de poça, sorteados pelo uid
const CORNERS = 9; // pontos da beira torta
const ROUGHNESS = 0.17; // quanto a beira entra, no máximo. Nunca passa do raio de verdade.

type MudPart = 'edge' | 'body';


// =============================================================================
// =============================================================================
// T O D A S   A S   P O Ç A S

/**
 * Pinta as poças do quadro, direto no chão.
 *
 * @param context Contexto 2D do mapa.
 * @param pools As poças, em ladrilhos.
 * @param camera Canto da janela, em pixels do mapa.
 */
export function drawMudPools(
  context: CanvasRenderingContext2D,
  pools: readonly SceneMudFrame[],
  camera: Camera,
): void {
  const parts: MudPart[] = ['edge', 'body'];

  for (const part of parts) {
    for (const pool of pools) {
      const x = toScreen(pool.x, camera.left);
      const y = toScreen(pool.y, camera.top);
      drawPool(context, part, x, y, pool.radius * TILE_PX, pool.uid % VARIANTS);
    }
  }
}


// =============================================================================
// =============================================================================
// D E S E N H O   D E   U M A   P O Ç A

// Desenhos já pintados, por parte, variante e raio
const stamps = new Map<string, HTMLCanvasElement>();

function drawPool(
  context: CanvasRenderingContext2D,
  part: MudPart,
  x: number,
  y: number,
  radius: number,
  variant: number,
): void {
  const reach = Math.ceil(radius);
  const key = `${part}|${variant}|${reach}|${getSharpness()}`;
  const canvas = stamps.get(key) ?? createStamp(key, part, reach, variant);

  if (canvas !== null) {
    context.drawImage(canvas, snap(x) - reach, snap(y) - reach, 2 * reach, 2 * reach);
    return;
  }

  context.fillStyle = part === 'edge' ? MUD_EDGE_COLOR : MUD_COLOR;
  context.beginPath();
  context.arc(x, y, part === 'edge' ? radius : radius - MUD_EDGE_PX, 0, 2 * Math.PI);
  context.fill();
}

// Pinta uma parte da poça numa camada nova e guarda. Null sem camada.
function createStamp(
  key: string,
  part: MudPart,
  radius: number,
  variant: number,
): HTMLCanvasElement | null {
  const layer = createLayer(2 * radius, 2 * radius);

  if (layer === null) {
    return null;
  }

  const { context, canvas } = layer;
  context.translate(radius, radius);
  if (part === 'edge') {
    fillBlob(context, radius, variant, MUD_EDGE_COLOR);
  } else {
    fillBlob(context, radius - MUD_EDGE_PX, variant, MUD_COLOR);
    fillBlob(context, radius * 0.7, variant + VARIANTS, MUD_WET_COLOR);
    paintShine(context, radius, variant);
    paintBubbles(context, radius, variant);
  }
  stamps.set(key, canvas);
  return canvas;
}

// Uma mancha de beira torta, com cantos macios, que nunca passa do raio
function fillBlob(
  context: CanvasRenderingContext2D,
  radius: number,
  variant: number,
  color: string,
): void {
  const corners = Array.from({ length: CORNERS }, (_, index) => {
    const angle = (index / CORNERS) * 2 * Math.PI;
    const reach = radius * (1 - ROUGHNESS * getGrain(index, variant + 1));
    return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
  });
  const getMiddle = (index: number) => {
    const one = corners[index % CORNERS] ?? { x: 0, y: 0 };
    const other = corners[(index + 1) % CORNERS] ?? { x: 0, y: 0 };
    return { x: (one.x + other.x) / 2, y: (one.y + other.y) / 2 };
  };
  const start = getMiddle(CORNERS - 1);

  context.fillStyle = color;
  context.beginPath();
  context.moveTo(start.x, start.y);
  corners.forEach((corner, index) => {
    const end = getMiddle(index);
    context.quadraticCurveTo(corner.x, corner.y, end.x, end.y);
  });
  context.fill();
}

// O brilho molhado: dois riscos de luz deitados, um comprido em cima e um curto embaixo
function paintShine(context: CanvasRenderingContext2D, radius: number, variant: number): void {
  const streaks = [
    { x: -0.12, y: -0.34, width: 0.3 },
    { x: 0.2, y: -0.2, width: 0.12 },
    { x: 0.14, y: 0.36, width: 0.2 },
  ];

  context.fillStyle = MUD_SHINE_COLOR;
  streaks.forEach(({ x, y, width }, index) => {
    const shift = 0.16 * (getGrain(index, variant + 11) - 0.5);
    context.beginPath();
    context.ellipse((x + shift) * radius, y * radius, width * radius, 2.2, 0, 0, 2 * Math.PI);
    context.fill();
  });
}

// Bolhas: um aro claro com um ponto de luz
function paintBubbles(context: CanvasRenderingContext2D, radius: number, variant: number): void {
  context.strokeStyle = MUD_SHINE_COLOR;
  context.lineWidth = 1.5;

  for (let index = 0; index < 3; index += 1) {
    const angle = getGrain(index, variant + 21) * 2 * Math.PI;
    const distance = radius * (0.35 + 0.3 * getGrain(index, variant + 22));
    context.beginPath();
    context.arc(
      Math.cos(angle) * distance,
      Math.sin(angle) * distance,
      2.5 + 2.5 * getGrain(index, variant + 23),
      0,
      2 * Math.PI,
    );
    context.stroke();
  }
}
