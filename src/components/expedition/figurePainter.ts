/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/figurePainter.ts
 * O que faz: pinta uma figura no mapa: encantado, visagem, pegada ou labareda. Pega o
 * desenho em creatureShapes.ts, põe o contorno, vira para o lado certo, balança e
 * aplica a cor do estado (lenta, golpe levado, sumindo). Também pinta as coisas de
 * thingShapes.ts (toco, prêmio, pote, golpe), que não andam nem têm estado: drawIcon.
 *
 * Por que é barato: girar uma figura a cada quadro custa caro. Então a passada inteira
 * vira CYCLE_FRAMES quadros já virados e inclinados, cada um desenhado uma vez só, numa
 * camada de fora, no tamanho exato da tela. No mapa eles só são carimbados, retos e em
 * pixel inteiro. Com 32 visagens, o quadro todo leva menos de 4 ms.
 *
 * Imagem de verdade (sprites.ts, LOAD_SPRITE_IMAGES): quando existe, entra no lugar do
 * desenho e ganha o mesmo movimento e as mesmas cores de estado.
 *
 * Sem Path2D (testes automáticos, navegador muito antigo): a vaga vira o bloco colorido.
 *
 * Mapa:
 *   1. Tipos e medidas
 *   2. Pintar uma figura
 *   3. Pintar uma coisa
 *   4. Movimento: os quadros da passada
 *   5. Carimbos
 *   6. Partes e cores de estado
 */

import { FLAME_SHAPE, SHAPE_BOARD } from './creatureShapes';
import type { CreatureShape, ShapeMotion, ShapePart } from './creatureShapes';
import { getSharpness, PAPER_COLOR, snap } from './drawingTools';
import type { FigurePose } from './figureMotion';
import { createLayer, drawSlot, getSpriteImage } from './spriteImages';
import type { SpriteSlot } from './sprites';
import type { ThingShape } from './thingShapes';

// =============================================================================
// =============================================================================
// T I P O S   E   M E D I D A S

// Cor do estado por cima da figura:
//   slow: azul do Assobio; hit: clarão de quem levou golpe; hurt: vermelho de quem está em
//   campo e levou uma encostada; ghost: só o contorno claro, de quem está sumindo
export type FigureTint = 'none' | 'slow' | 'hit' | 'hurt' | 'ghost';

export interface FigureLook {
  slot: SpriteSlot; // vaga de imagem: o arquivo dá nome ao carimbo
  shape: CreatureShape;
  x: number; // centro da figura, em pixels
  y: number;
  size: number; // lado da prancha, em pixels
  pose: FigurePose;
  seconds: number; // tempo de partida, para quem flutua
  tint?: FigureTint; // padrão: nenhuma
  isWounded?: boolean; // quase caindo: abre os talhos da forma (shape.wounds). Padrão: não
  lean?: number; // inclinação para a frente, em graus (investida). Padrão: 0
  margin?: number; // folga em volta da prancha, para figura muito inclinada. Padrão: MARGIN
}

const MARGIN = 26; // folga em volta da prancha: contorno, lança e a figura inclinada
const ICON_MARGIN = 34; // a coisa gira inteira: a ponta da prancha precisa caber
const CYCLE_FRAMES = 12; // quadros guardados de uma passada (um passo para cada lado)
const OUTLINE_WIDTH = 5; // contorno escuro de fora, em unidades da prancha
const OUTLINE_COLOR = '#1b1612';
const PAPER_EDGE_WIDTH = 4; // beira de papel por fora do contorno: separa quem está colado
const WOUND_COLOR = '#a9d3a0'; // o papel do chão, que aparece onde a madeira saiu
const WOUND_EDGE_WIDTH = 5.2; // fio de tinta em volta: sem ele, some na Neblina, que é clara
const GHOST_COLOR = '#d6e4ff'; // a mesma cor da marca de onde a Neblina volta
const SHADOW_COLOR = 'rgba(27, 22, 18, 0.28)';
const FLOAT_STEPS_PER_SECOND = 1.6;
const FLAME_POSES_PER_SECOND = 7;

const TINT_COLORS: Record<Exclude<FigureTint, 'none' | 'ghost'>, string> = {
  slow: 'rgba(110, 195, 255, 0.55)',
  hit: 'rgba(255, 250, 235, 0.75)',
  hurt: 'rgba(255, 70, 45, 0.65)',
};

// Pose de quem está parado, para o que não anda (pegada, labareda, a marca da Neblina)
export const STILL_POSE: FigurePose = { facing: 1, isMoving: false, steps: 0, isHit: false };


// =============================================================================
// =============================================================================
// P I N T A R   U M A   F I G U R A

/**
 * Pinta uma figura com sombra, lado, balanço e cor de estado.
 *
 * @param context Contexto 2D do mapa.
 * @param look O que pintar, onde e como.
 */
export function drawFigure(context: CanvasRenderingContext2D, look: FigureLook): void {
  const hasImage = getSpriteImage(look.slot.file) !== null;

  if (!canDrawShapes() && !hasImage) {
    drawSlot(context, look.slot, look.x - look.size / 2, look.y - look.size / 2, look.size);
    return;
  }

  const tint = look.tint ?? 'none';
  const lean = look.lean ?? 0;
  const { facing } = look.pose;
  const frame = getCycleFrame(look.shape.motion, look.pose, look.seconds);
  const footY = look.y + look.size / 2;

  if (tint !== 'ghost') {
    drawShadow(context, look.x, footY, look.size);
  }

  const move = getMove(look.shape.motion, frame);
  const hop = (move.hop * look.size) / SHAPE_BOARD;
  const wounds = look.isWounded === true && tint !== 'ghost' ? (look.shape.wounds ?? []) : [];
  const mark = wounds.length > 0 ? 'ferida' : '';
  const key = `${look.slot.file}|${hasImage}|${tint}|${facing}|${frame}|${lean}|${mark}`;
  const { size, margin = MARGIN } = look;
  const place = { footX: look.x, footY: footY - hop, size, margin };
  stamp(context, key, place, (target) => {
    target.rotate(((move.tilt + lean) * facing * Math.PI) / 180);
    target.scale(facing * (1 + move.squash), 1 - move.squash);
    target.translate(-SHAPE_BOARD / 2, -SHAPE_BOARD);
    paintFigure(target, look, move.pose, tint);
    paintWounds(target, wounds);
  });
}

// Labaredas no pé de quem está queimando, por cima da figura
export function drawFlames(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seconds: number,
): void {
  if (!canDrawShapes()) {
    return;
  }

  const pose = getCyclePart(seconds * FLAME_POSES_PER_SECOND, FLAME_SHAPE.poses.length);
  const place = { footX: x, footY: y + size / 2 + 2, size, margin: MARGIN };
  stamp(context, `labareda|${pose}`, place, (target) => {
    target.scale(0.85, 0.6);
    target.translate(-SHAPE_BOARD / 2, -SHAPE_BOARD);
    paintParts(target, FLAME_SHAPE.poses[pose] ?? [], 'none');
  });
}

// Se este navegador sabe ler os caminhos dos desenhos
export function canDrawShapes(): boolean {
  return typeof Path2D === 'function';
}

function drawShadow(context: CanvasRenderingContext2D, x: number, footY: number, size: number) {
  context.fillStyle = SHADOW_COLOR;
  context.beginPath();
  context.ellipse(x, footY - 1, size * 0.36, size * 0.11, 0, 0, 2 * Math.PI);
  context.fill();
}


// =============================================================================
// =============================================================================
// P I N T A R   U M A   C O I S A

export interface IconLook {
  shape: ThingShape;
  x: number; // centro, em pixels
  y: number;
  size: number; // lado da prancha, em pixels
  angle?: number; // giro, em graus. Cada giro diferente é um carimbo: use poucos. Padrão: 0
  facing?: 1 | -1; // -1 vira o desenho para a esquerda. Padrão: 1
  outline?: number; // contorno escuro, em unidades da prancha. Padrão: OUTLINE_WIDTH
}

/**
 * Pinta uma coisa centrada no ponto, sem sombra nem balanço. Sem Path2D, vira uma bola da cor
 * dela. A transparência é a do contexto (globalAlpha).
 *
 * @param context Contexto 2D do mapa.
 * @param look O que pintar, onde e de que tamanho.
 */
export function drawIcon(context: CanvasRenderingContext2D, look: IconLook): void {
  const { shape, x, y, size, angle = 0, facing = 1, outline = OUTLINE_WIDTH } = look;

  if (!canDrawShapes()) {
    context.fillStyle = shape.color;
    context.beginPath();
    context.arc(x, y, size / 2, 0, 2 * Math.PI);
    context.fill();
    return;
  }

  const place = { footX: x, footY: y + size / 2, size, margin: ICON_MARGIN };
  stamp(context, `${shape.name}|${facing}|${angle}|${outline}`, place, (target) => {
    target.translate(0, -SHAPE_BOARD / 2);
    target.rotate((angle * Math.PI) / 180);
    target.scale(facing, 1);
    target.translate(-SHAPE_BOARD / 2, -SHAPE_BOARD / 2);
    paintParts(target, shape.parts, 'none', outline);
  });
}


// =============================================================================
// =============================================================================
// M O V I M E N T O

interface FigureMove {
  hop: number; // em unidades da prancha
  tilt: number; // em graus, para o lado em que a figura olha
  squash: number;
  pose: number; // 0 no primeiro passo, 1 no segundo
}

const REST_FRAME = -1; // quem está parado e não flutua
const AT_REST: FigureMove = { hop: 0, tilt: 0, squash: 0, pose: 0 };

// Quadro da passada em que a figura está, de 0 a CYCLE_FRAMES - 1, ou REST_FRAME
function getCycleFrame(motion: ShapeMotion, pose: FigurePose, seconds: number): number {
  if (!pose.isMoving && !motion.isFloating) {
    return REST_FRAME;
  }

  const steps = pose.steps + (motion.isFloating ? seconds * FLOAT_STEPS_PER_SECOND : 0);
  return getCyclePart((steps / 2) * CYCLE_FRAMES, CYCLE_FRAMES);
}

// Número inteiro de 0 a count - 1 que dá voltas. Aceita valor negativo.
function getCyclePart(value: number, count: number): number {
  return ((Math.floor(value) % count) + count) % count;
}

// Onde a figura está naquele quadro: a altura do pulo, a inclinação e o achatado
function getMove(motion: ShapeMotion, frame: number): FigureMove {
  if (frame === REST_FRAME) {
    return AT_REST;
  }

  const steps = (2 * frame) / CYCLE_FRAMES;
  const wave = Math.sin(steps * Math.PI);
  return {
    hop: Math.abs(wave) * motion.hop,
    tilt: wave * motion.sway,
    squash: Math.cos(steps * 2 * Math.PI) * motion.squash,
    pose: Math.floor(steps),
  };
}


// =============================================================================
// =============================================================================
// C A R I M B O S

// Quadros já desenhados, por tamanho e por figura, cor de estado, lado, quadro e inclinação
const stamps = new Map<string, HTMLCanvasElement>();
let stampSharpness = 1;

// Onde e de que tamanho carimbar
interface StampPlace {
  footX: number; // meio do pé, em pixels
  footY: number; // chão, em pixels
  size: number; // lado da prancha, em pixels. Cada tamanho inteiro tem o próprio carimbo.
  margin: number; // folga em volta, em unidades da prancha
}

/**
 * Carimba um desenho com o pé no ponto pedido. Na primeira vez, desenha e guarda.
 *
 * @param context Contexto 2D do mapa.
 * @param key Nome do desenho. Desenhos diferentes precisam de nomes diferentes.
 * @param place Onde, de que tamanho e com quanta folga.
 * @param paint Desenha com o pé no zero, em unidades da prancha.
 */
function stamp(
  context: CanvasRenderingContext2D,
  key: string,
  place: StampPlace,
  paint: (target: CanvasRenderingContext2D) => void,
): void {
  const { footX, footY } = place;
  const pixels = Math.round(place.size);

  if (pixels < 1) {
    return;
  }

  const unit = pixels / SHAPE_BOARD;
  const stampKey = `${key}|${pixels}|${getSharpness()}`;
  const margin = Math.ceil(place.margin * unit);
  const canvas = stamps.get(stampKey) ?? createStamp(stampKey, unit, margin, paint);

  if (canvas !== null) {
    const left = snap(footX - pixels / 2 - margin);
    const side = canvas.width / getSharpness();
    context.drawImage(canvas, left, snap(footY - pixels - margin), side, side);
    return;
  }

  // Sem camada de fora, pinta direto no mapa
  context.save();
  context.translate(footX, footY);
  context.scale(unit, unit);
  paint(context);
  context.restore();
}

// Desenha um carimbo novo e guarda. Null sem camada de fora.
function createStamp(
  stampKey: string,
  unit: number,
  margin: number, // em pixels
  paint: (target: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  const pixels = Math.round(SHAPE_BOARD * unit);
  const side = pixels + 2 * margin;
  const layer = createLayer(side, side);

  if (layer === null) {
    return null;
  }

  layer.context.translate(margin + pixels / 2, margin + pixels);
  layer.context.scale(unit, unit);
  paint(layer.context);
  // Janela de outro tamanho: os carimbos do tamanho antigo não servem mais
  if (stampSharpness !== getSharpness()) {
    stamps.clear();
    stampSharpness = getSharpness();
  }
  stamps.set(stampKey, layer.canvas);
  return layer.canvas;
}


// =============================================================================
// =============================================================================
// P A R T E S   E   C O R E S   D E   E S T A D O

// A imagem de verdade, se houver, ou as partes da pose, na prancha
function paintFigure(
  target: CanvasRenderingContext2D,
  look: FigureLook,
  poseIndex: number,
  tint: FigureTint,
): void {
  const image = getSpriteImage(look.slot.file);

  if (image !== null) {
    target.drawImage(image, 0, 0, SHAPE_BOARD, SHAPE_BOARD);
    applyTint(target, tint);
    return;
  }
  const { poses } = look.shape;
  paintParts(target, poses[poseIndex % poses.length] ?? [], tint, OUTLINE_WIDTH, PAPER_EDGE_WIDTH);
}

// Talhos abertos por golpe: a madeira que saiu deixa ver o papel
function paintWounds(target: CanvasRenderingContext2D, wounds: readonly string[]): void {
  target.lineJoin = 'miter';
  for (const wound of wounds) {
    const path = new Path2D(wound);
    target.strokeStyle = OUTLINE_COLOR;
    target.lineWidth = WOUND_EDGE_WIDTH;
    target.stroke(path);
    target.fillStyle = WOUND_COLOR;
    target.fill(path);
  }
}

// Cada parte, a cor do estado e, por baixo, o contorno e a beira de papel: assim a cor do
// estado não apaga a borda
function paintParts(
  target: CanvasRenderingContext2D,
  parts: readonly ShapePart[],
  tint: FigureTint,
  outline = OUTLINE_WIDTH,
  paperEdge = 0,
): void {
  target.lineJoin = 'round';
  target.lineCap = 'round';

  if (tint === 'ghost') {
    paintGhost(target, parts);
    return;
  }

  for (const part of parts) {
    paintPart(target, part);
  }
  applyTint(target, tint);

  target.globalCompositeOperation = 'destination-over';
  paintOutline(target, parts, OUTLINE_COLOR, outline);
  if (paperEdge > 0) {
    paintOutline(target, parts, PAPER_COLOR, outline + paperEdge);
  }
  target.globalCompositeOperation = 'source-over';
}

function paintPart(target: CanvasRenderingContext2D, part: ShapePart): void {
  const path = new Path2D(part.path);

  if (part.fill !== undefined) {
    target.fillStyle = part.fill;
    target.fill(path);
  }
  if (part.line !== undefined) {
    target.strokeStyle = part.line.color;
    target.lineWidth = part.line.width;
    target.stroke(path);
  }
}

// Risca e enche o corpo inteiro de uma cor, com "width" de sobra para fora
function paintOutline(
  target: CanvasRenderingContext2D,
  parts: readonly ShapePart[],
  color: string,
  width: number,
): void {
  target.strokeStyle = color;
  target.fillStyle = color;

  for (const part of parts) {
    if (part.isDetail) {
      continue;
    }
    const path = new Path2D(part.path);
    target.lineWidth = (part.line?.width ?? 0) + 2 * width;
    target.stroke(path);
    if (part.fill !== undefined) {
      target.fill(path);
    }
  }
}

// Quem está sumindo: o contorno claro, com um véu bem fraco por dentro
function paintGhost(target: CanvasRenderingContext2D, parts: readonly ShapePart[]): void {
  paintOutline(target, parts, OUTLINE_COLOR, OUTLINE_WIDTH + 2);
  paintOutline(target, parts, GHOST_COLOR, OUTLINE_WIDTH);
  target.globalCompositeOperation = 'destination-out';
  target.globalAlpha = 0.75;
  paintOutline(target, parts, OUTLINE_COLOR, 0);
  target.globalAlpha = 1;
  target.globalCompositeOperation = 'source-over';
}

// Cobre só o que já está pintado com a cor do estado
function applyTint(target: CanvasRenderingContext2D, tint: FigureTint): void {
  if (tint === 'none' || tint === 'ghost') {
    return;
  }

  const reach = 2 * MARGIN; // passa da prancha, para cobrir também a figura inclinada
  target.globalCompositeOperation = 'source-atop';
  target.fillStyle = TINT_COLORS[tint];
  target.fillRect(-reach, -reach, SHAPE_BOARD + 2 * reach, SHAPE_BOARD + 2 * reach);
  target.globalCompositeOperation = 'source-over';
}
