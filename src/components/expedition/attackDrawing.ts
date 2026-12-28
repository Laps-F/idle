/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/attackDrawing.ts
 * O que faz: pinta o golpe de cada encantado (docs/expedicao-variada.md, parte 4): o que voa e o
 * que acontece quando acerta. Cada um tem forma e cor próprias, e continua com elas mesmo
 * depois da troca de quem está em campo:
 *   - Saci: redemoinho que gira e atravessa a fila;
 *   - Curupira: meia-lua para a frente e outra, menor, para trás;
 *   - Iara: gota que espirra em volta do alvo;
 *   - Caipora: o caititu, que depois pula para a segunda visagem;
 *   - Boitatá: bola de fogo que deixa brasa no chão.
 * O extra é sempre menor que o golpe principal. As formas estão em thingShapes.ts, e a hora de
 * cada efeito, em mapEffects.ts.
 *
 * Mapa:
 *   1. Medidas, cores e memória
 *   2. O que voa
 *   3. O que fica quando acerta
 */

import type { SceneFrame, SceneProjectileFrame } from '../../store/expeditionSelectors';
import { getGrain, INK_COLOR, PAPER_COLOR, TILE_PX, toScreen } from './drawingTools';
import type { ScreenPoint } from './edgeArrows';
import { canDrawShapes, drawIcon } from './figurePainter';
import type { Camera } from './mapGround';
import { drawSlot, getPaintedLayer, getSpriteImage } from './spriteImages';
import { getProjectileSprite } from './sprites';
import { CAITITU_SHAPE, getShotShape } from './thingShapes';
import type { ThingShape } from './thingShapes';

// =============================================================================
// =============================================================================
// M E D I D A S ,   C O R E S   E   M E M Ó R I A

const SHOT_PX = 32;
const EXTRA_SHOT_PX = 20; // o golpe a mais, mais fraco
const SHOT_OUTLINE = 8; // em unidades da prancha: em desenho pequeno, o contorno engrossa
const SPECIAL_GROWTH = 1.5; // o projétil especial é uma bola maior que o comum

// O golpe gira de TURN_STEP em TURN_STEP graus: cada giro é um carimbo guardado
const TURN_STEP = 22.5;
const SPIN_STEP = 15; // o redemoinho tem três braços iguais: 120 graus dão a volta
const SPIN_PER_SECOND = 900;

// O rastro: cópias fracas do golpe, atrás dele
const TAIL = [
  { gap: 0.32, alpha: 0.4, size: 0.8 },
  { gap: 0.62, alpha: 0.2, size: 0.6 },
] as const;

const SPLASH_COLOR = '#c8fff8';
const SPLASH_DROPS = 8;
const JUMP_DOTS = 6;
const JUMP_HEIGHT_PX = 22;
const EMBER_WIDTH_PX = 46;
const EMBER_HEIGHT_PX = 26;

// O lado de cada projétil, descoberto pelo caminho dele. O quadro só diz onde ele está.
interface ShotState {
  x: number; // em ladrilhos
  y: number;
  angle: number; // em graus, 0 para a direita
  traveled: number; // para o rastro não sair de trás da personagem
}

export type ShotMemory = Map<number, ShotState>;

export function createShotMemory(): ShotMemory {
  return new Map();
}

// Atualiza a memória com os projéteis deste quadro. Quem saiu do mapa é esquecido.
function readShots(memory: ShotMemory, frame: SceneFrame): void {
  const alive = new Set(frame.projectiles.map(({ uid }) => uid));
  for (const uid of memory.keys()) {
    if (!alive.has(uid)) {
      memory.delete(uid);
    }
  }

  for (const { uid, x, y } of frame.projectiles) {
    const known = memory.get(uid);
    // No primeiro quadro, vem da personagem
    const from = known ?? { x: frame.playerX, y: frame.playerY, angle: 0, traveled: 0 };
    const [stepX, stepY] = [x - from.x, y - from.y];
    const length = Math.hypot(stepX, stepY);
    const angle = length > 1e-6 ? (Math.atan2(stepY, stepX) * 180) / Math.PI : from.angle;
    memory.set(uid, { x, y, angle, traveled: from.traveled + length });
  }
}


// =============================================================================
// =============================================================================
// O   Q U E   V O A

/**
 * Os projéteis do quadro, cada um com a cara de quem atirou. O especial é a bola azul-clara de
 * sempre, e golpe sem desenho próprio também vira bola, da cor de quem bateu.
 *
 * @param memory O lado de cada projétil (é alterada).
 */
export function drawProjectiles(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  memory: ShotMemory,
  camera: Camera,
): void {
  readShots(memory, frame);

  for (const projectile of frame.projectiles) {
    const place = { x: toScreen(projectile.x, camera.left), y: toScreen(projectile.y, camera.top) };
    const shape = projectile.isSpecial ? null : getShotShape(projectile.ownerId);
    const slot = getProjectileSprite(projectile.ownerId, projectile.isSpecial);
    const hasImage = getSpriteImage(slot.file) !== null;
    const state = memory.get(projectile.uid);

    if (shape !== null && state !== undefined && !hasImage && canDrawShapes()) {
      drawShot(context, projectile, shape, state, place, frame.secondsLeft);
    } else {
      drawPlainShot(context, projectile, place, frame.projectileRadius * TILE_PX);
    }
  }
}

// A imagem de arquivo, se houver, ou a bola com o miolo claro
function drawPlainShot(
  context: CanvasRenderingContext2D,
  { ownerId, isSpecial, isExtra }: SceneProjectileFrame,
  { x, y }: ScreenPoint,
  radius: number,
): void {
  const slot = getProjectileSprite(ownerId, isSpecial);
  const shown = radius * (isSpecial ? SPECIAL_GROWTH : isExtra ? EXTRA_SHOT_PX / SHOT_PX : 1);

  if (getSpriteImage(slot.file) !== null) {
    drawSlot(context, slot, x - radius, y - radius, 2 * radius);
    return;
  }

  const rings = [[shown + 2, INK_COLOR], [shown, slot.color], [shown * 0.4, PAPER_COLOR]] as const;
  for (const [ringRadius, color] of rings) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, ringRadius, 0, 2 * Math.PI);
    context.fill();
  }
}

// O golpe com a forma dele e o rastro atrás
function drawShot(
  context: CanvasRenderingContext2D,
  { isExtra, ownerId }: SceneProjectileFrame,
  shape: ThingShape,
  state: ShotState,
  { x, y }: ScreenPoint,
  secondsLeft: number,
): void {
  const size = isExtra ? EXTRA_SHOT_PX : SHOT_PX;
  const turn = getTurn(ownerId, state, secondsLeft);
  const direction = (state.angle * Math.PI) / 180;

  for (const { gap, alpha, size: part } of TAIL) {
    if (state.traveled > gap) {
      context.globalAlpha = alpha;
      drawIcon(context, {
        shape,
        ...turn,
        x: x - Math.cos(direction) * gap * TILE_PX,
        y: y - Math.sin(direction) * gap * TILE_PX,
        size: Math.round(size * part),
        outline: 0,
      });
    }
  }
  context.globalAlpha = 1;
  drawIcon(context, { shape, ...turn, x, y, size, outline: SHOT_OUTLINE });
}

// Para que lado o desenho fica: o redemoinho gira, o caititu só vira, o resto aponta para o voo
function getTurn(ownerId: string, state: ShotState, secondsLeft: number) {
  if (ownerId === 'saci') {
    return { angle: roundTo((-secondsLeft * SPIN_PER_SECOND) % 120, SPIN_STEP) };
  }
  if (ownerId === 'caipora') {
    return { facing: Math.abs(state.angle) > 90 ? (-1 as const) : (1 as const) };
  }
  return { angle: roundTo(state.angle, TURN_STEP) };
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step + 0; // o "+ 0" troca -0 por 0, que é outro nome
}


// =============================================================================
// =============================================================================
// O   Q U E   F I C A   Q U A N D O   A C E R T A

/**
 * A água da Iara: uma onda que abre até o alcance do respingo, com gotas em volta.
 *
 * @param x Centro do alvo, em pixels.
 * @param radius Alcance do respingo, em pixels.
 * @param progress De 0 (acabou de acertar) a 1 (sumiu).
 */
export function drawSplash(
  context: CanvasRenderingContext2D,
  { x, y }: ScreenPoint,
  radius: number,
  progress: number,
): void {
  const reach = radius * (1 - (1 - progress) ** 2);
  const shape = getShotShape('iara');

  context.globalAlpha = 0.9 * (1 - progress);
  context.strokeStyle = SPLASH_COLOR;
  context.lineWidth = 4;
  context.beginPath();
  context.arc(x, y, Math.max(1, reach), 0, 2 * Math.PI);
  context.stroke();

  for (let index = 0; shape !== null && index < SPLASH_DROPS; index += 1) {
    const angle = (index / SPLASH_DROPS) * 360;
    const direction = (angle * Math.PI) / 180;
    drawIcon(context, {
      shape,
      x: x + Math.cos(direction) * reach,
      y: y + Math.sin(direction) * reach,
      size: 14,
      angle,
      outline: SHOT_OUTLINE,
    });
  }
  context.globalAlpha = 1;
}

/**
 * O caititu da Caipora pulando do alvo para a segunda visagem, com pontos no caminho.
 *
 * @param from De onde ele pula, em pixels.
 * @param to Onde ele cai.
 * @param progress De 0 (saiu) a 1 (caiu).
 */
export function drawJump(
  context: CanvasRenderingContext2D,
  from: ScreenPoint,
  to: ScreenPoint,
  progress: number,
): void {
  const getPlace = (part: number) => ({
    x: from.x + (to.x - from.x) * part,
    y: from.y + (to.y - from.y) * part - Math.sin(part * Math.PI) * JUMP_HEIGHT_PX,
  });

  context.fillStyle = CAITITU_SHAPE.color;
  for (let index = 0; index < JUMP_DOTS; index += 1) {
    const part = index / JUMP_DOTS;
    if (part < progress) {
      const { x, y } = getPlace(part);
      context.globalAlpha = Math.max(0, 1 - (progress - part) * 1.4);
      context.beginPath();
      context.arc(x, y, 3.5, 0, 2 * Math.PI);
      context.fill();
    }
  }
  context.globalAlpha = 1;
  drawIcon(context, {
    shape: CAITITU_SHAPE,
    ...getPlace(progress),
    size: EXTRA_SHOT_PX + 5,
    facing: to.x < from.x ? -1 : 1,
    outline: SHOT_OUTLINE,
  });
}

/**
 * A brasa do Boitatá no chão, onde o golpe acertou. Vai se apagando, por baixo das visagens.
 *
 * @param progress De 0 (acabou de cair) a 1 (apagou).
 */
export function drawEmber(
  context: CanvasRenderingContext2D,
  { x, y }: ScreenPoint,
  progress: number,
): void {
  const layer = getPaintedLayer('brasa', EMBER_WIDTH_PX, EMBER_HEIGHT_PX, paintEmber);

  context.globalAlpha = 1 - progress ** 2;
  if (layer === null) {
    context.fillStyle = '#ff7a1a';
    context.beginPath();
    context.arc(x, y, EMBER_HEIGHT_PX / 2, 0, 2 * Math.PI);
    context.fill();
  } else {
    const left = Math.round(x - EMBER_WIDTH_PX / 2);
    const top = Math.round(y - EMBER_HEIGHT_PX / 2);
    context.drawImage(layer, left, top, EMBER_WIDTH_PX, EMBER_HEIGHT_PX);
  }
  context.globalAlpha = 1;
}

// Carvões acesos num chão queimado
function paintEmber(target: CanvasRenderingContext2D): void {
  const [middleX, middleY] = [EMBER_WIDTH_PX / 2, EMBER_HEIGHT_PX / 2];
  target.fillStyle = 'rgba(60, 24, 10, 0.6)';
  target.beginPath();
  target.ellipse(middleX, middleY, middleX - 1, middleY - 1, 0, 0, 2 * Math.PI);
  target.fill();

  for (let index = 0; index < 9; index += 1) {
    const angle = (index / 9) * 2 * Math.PI;
    const reach = 0.25 + 0.5 * getGrain(index, 51);
    const x = middleX * (1 + Math.cos(angle) * reach);
    const y = middleY * (1 + Math.sin(angle) * reach);
    const size = 2.5 + 2 * getGrain(index, 52);
    for (const [color, radius] of [['#ff5a1f', size + 1.5], ['#ffd84d', size * 0.55]] as const) {
      target.fillStyle = color;
      target.beginPath();
      target.arc(x, y, radius, 0, 2 * Math.PI);
      target.fill();
    }
  }
}
