/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/muleDrawing.ts
 * O que faz: pinta a Mula sem cabeça numa das viradas da mata (docs/expedicao-variada.md): à
 * espera, tremendo na beira da tela, e a galope pela faixa, com fogo no lugar da cabeça, o chão
 * pegando fogo atrás e brasas. A forma dela está em creatureShapes.ts (MULE_SHAPE), e a faixa,
 * em dangerLanes.ts. Quem decide a ordem das camadas é mapRenderer.ts.
 *
 * Tempo: tudo conta pelo relógio da partida (o que falta dela), então a pausa para tudo.
 *
 * Mapa:
 *   1. Medidas e cores
 *   2. Fogo no chão
 *   3. A Mula
 *   4. Brasas
 */

import type { SceneMuleFrame } from '../../store/forestSelectors';
import { MULE_SHAPE } from './creatureShapes';
import {
  drawCenteredText,
  getGrain,
  getRemainder,
  HUD_HEIGHT,
  TEAM_STRIP_HEIGHT,
  TILE_PX,
  toScreen,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from './drawingTools';
import { drawFigure } from './figurePainter';
import type { Camera } from './mapGround';
import { MULE_SPRITE } from './sprites';

// =============================================================================
// =============================================================================
// M E D I D A S   E   C O R E S

const MULE_SIZE_TILES = 2.7;
const MULE_STEPS_PER_TILE = 0.42;
const MULE_WAITING_STEPS = 12; // passos no lugar durante o aviso, cada vez mais rápidos
const MULE_VERTICAL_LEAN = 38; // graus: correndo para baixo ou para cima, ela se inclina
const MULE_VERTICAL_SHIFT = 0.25; // e o corpo volta para o meio da faixa, em partes da figura
const MULE_MARGIN = 90; // inclinada, o rabo e o fogo passam bem da prancha
const WARNING_COLOR = '#ff5a3c';
const SIGN_FONT = 'bold 44px sans-serif';

const FIRE_COLOR = 'rgba(255, 112, 26, 0.24)'; // quatro trechos se somam perto dela
const TRAIL_TILES = 7; // até onde o chão pega fogo atrás dela
const TRAIL_LAYERS = 4;
const EMBER_COLORS = ['#ffd84d', '#ff9a1f', '#ff5a2a'] as const;
const EMBER_COUNT = 26;


// =============================================================================
// =============================================================================
// F O G O   N O   C H Ã O

/**
 * O chão pegando fogo atrás da Mula, mais fraco quanto mais longe. Por baixo das visagens.
 *
 * @param mule A leitura da Mula. Só há fogo com ela atravessando.
 */
export function drawFireTrail(
  context: CanvasRenderingContext2D,
  mule: SceneMuleFrame,
  camera: Camera,
): void {
  if (!mule.isCrossing) {
    return;
  }

  const left = toScreen(mule.laneX, camera.left);
  const top = toScreen(mule.laneY, camera.top);
  const head = getPosition(mule, camera);
  const step = (TRAIL_TILES * TILE_PX) / TRAIL_LAYERS;
  context.fillStyle = FIRE_COLOR;

  // Trechos por cima um do outro: perto dela, todos se somam
  for (let index = 1; index <= TRAIL_LAYERS; index += 1) {
    const from = mule.direction === 1 ? head - step * index : head;
    if (mule.isHorizontal) {
      context.fillRect(from, top, step * index, mule.laneHeight * TILE_PX);
    } else {
      context.fillRect(left, from, mule.laneWidth * TILE_PX, step * index);
    }
  }
}

// Onde ela está ao longo da faixa, em pixels da tela
function getPosition(mule: SceneMuleFrame, camera: Camera): number {
  return mule.isHorizontal ? toScreen(mule.x, camera.left) : toScreen(mule.y, camera.top);
}


// =============================================================================
// =============================================================================
// A   M U L A

/**
 * A Mula, por cima das visagens. No aviso, ela espera tremendo na beira da tela, com "!", do
 * lado de onde vem. Atravessando, corre com fogo no lugar da cabeça e solta brasa.
 *
 * @param secondsLeft O que falta da partida, para o tremor e as brasas.
 */
export function drawMule(
  context: CanvasRenderingContext2D,
  mule: SceneMuleFrame,
  camera: Camera,
  secondsLeft: number,
): void {
  const size = MULE_SIZE_TILES * TILE_PX;
  const place = mule.isCrossing
    ? { x: toScreen(mule.x, camera.left), y: toScreen(mule.y, camera.top) }
    : getWaitingPlace(mule, camera, size, secondsLeft);

  if (mule.isCrossing) {
    drawEmbers(context, mule, place);
  }

  const traveled = Math.abs(mule.isHorizontal ? mule.x : mule.y);
  drawFigure(context, {
    slot: MULE_SPRITE,
    shape: MULE_SHAPE,
    x: place.x - (mule.isHorizontal ? 0 : MULE_VERTICAL_SHIFT * size * mule.direction),
    y: place.y,
    size,
    pose: {
      facing: mule.isHorizontal ? mule.direction : 1,
      isMoving: true,
      steps: mule.isCrossing
        ? traveled * MULE_STEPS_PER_TILE
        : MULE_WAITING_STEPS * mule.warnProgress ** 2,
      isHit: false,
    },
    seconds: -secondsLeft,
    lean: mule.isHorizontal ? 0 : MULE_VERTICAL_LEAN * mule.direction,
    margin: MULE_MARGIN,
  });

  if (!mule.isCrossing) {
    drawCenteredText(context, '!', place.x, place.y - size * 0.5, SIGN_FONT, WARNING_COLOR, 6);
  }
}

// Onde ela espera durante o aviso: na beira da tela, dentro da faixa, tremendo cada vez mais
function getWaitingPlace(
  mule: SceneMuleFrame,
  camera: Camera,
  size: number,
  secondsLeft: number,
): { x: number; y: number } {
  const inset = size * 0.5;
  const shake = Math.sin(secondsLeft * 40) * (1 + 3 * mule.warnProgress);
  const alongX = mule.direction === 1 ? inset : VIEW_WIDTH_PX - inset;
  const bottom = VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT; // a faixa de quem saiu não cobre os cascos
  const alongY = mule.direction === 1 ? HUD_HEIGHT + size * 0.75 : bottom - inset;
  return mule.isHorizontal
    ? { x: alongX + shake, y: toScreen(mule.y, camera.top) }
    : { x: toScreen(mule.x, camera.left) + shake, y: alongY };
}


// =============================================================================
// =============================================================================
// B R A S A S

// Brasas que ficam para trás, subindo e apagando
function drawEmbers(
  context: CanvasRenderingContext2D,
  mule: SceneMuleFrame,
  place: { x: number; y: number },
): void {
  const position = mule.isHorizontal ? mule.x : mule.y;

  for (let index = 0; index < EMBER_COUNT; index += 1) {
    const age = getRemainder(Math.abs(position) * 0.35 + getGrain(index, 5), 1);
    const behind = (0.4 + age * TRAIL_TILES * 0.9) * TILE_PX * mule.direction;
    const side = (getGrain(index, 6) - 0.5) * 2.2 * TILE_PX;
    const rise = age * 26;
    const size = 3 + 7 * (1 - age);
    const x = mule.isHorizontal ? place.x - behind : place.x + side;
    const y = mule.isHorizontal ? place.y + side : place.y - behind;
    context.globalAlpha = 1 - age;
    context.fillStyle = EMBER_COLORS[index % EMBER_COLORS.length] ?? EMBER_COLORS[0];
    context.fillRect(x - size / 2, y - rise - size / 2, size, size);
  }
  context.globalAlpha = 1;
}
