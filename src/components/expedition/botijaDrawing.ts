/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/botijaDrawing.ts
 * O que faz: pinta a Botija (docs/expedicao-variada.md, parte 3), o tesouro que foge: o pote de
 * barro dentro de uma luz dourada, os raios que giram, o rastro de faíscas por onde passou e a
 * seta na borda quando ela sai da tela. A luz fica no chão, por baixo das visagens: ela é grande,
 * e nunca pode esconder um perigo. O brilho de quando a pessoa a pega está em
 * mapEffects.ts, e a forma do pote, em thingShapes.ts.
 *
 * Tempo: tudo conta pelo relógio da partida (o que falta dela), então a pausa para tudo.
 *
 * Mapa:
 *   1. Medidas, cores e memória
 *   2. A Botija
 *   3. Luz e rastro
 */

import type { SceneBotijaFrame } from '../../store/forestSelectors';
import { getGrain, TILE_PX, toScreen } from './drawingTools';
import { drawPrizeArrow } from './edgeArrows';
import type { ScreenPoint } from './edgeArrows';
import { drawIcon } from './figurePainter';
import type { Camera } from './mapGround';
import { getPaintedLayer } from './spriteImages';
import { POT_SHAPE, SPARK_SHAPE } from './thingShapes';

// =============================================================================
// =============================================================================
// M E D I D A S ,   C O R E S   E   M E M Ó R I A

export const TREASURE_COLOR = '#ffd84d';
const TREASURE_RGB = '255, 216, 77';

const POT_PX = 46;
const HOP_PX = 9; // ela foge aos pulinhos
const HOPS_PER_SECOND = 3.2;
const LIGHT_RADIUS_PX = 84;
const RAYS = 10;
const RAY_TURN_PER_SECOND = 0.7; // em radianos
const TRAIL_SECONDS = 1.3;
const TRAIL_STEP_TILES = 0.28; // distância entre duas faíscas do rastro
const FADE_SECONDS = 0.7;

// Por onde ela passou, e quando
interface TrailPoint {
  x: number; // em ladrilhos
  y: number;
  at: number; // o que faltava da partida
}

export interface BotijaMemory {
  trail: TrailPoint[];
  last: TrailPoint | null; // onde ela estava no último quadro em que apareceu
}

export function createBotijaMemory(): BotijaMemory {
  return { trail: [], last: null };
}

// Anda com a memória até este quadro: rastro novo, rastro velho fora e partida nova esquecida
function advanceMemory(
  memory: BotijaMemory,
  botija: SceneBotijaFrame | null,
  secondsLeft: number,
): void {
  if (memory.last !== null && secondsLeft > memory.last.at) {
    Object.assign(memory, createBotijaMemory());
  }
  memory.trail = memory.trail.filter(({ at }) => at - secondsLeft < TRAIL_SECONDS);

  if (botija === null) {
    return;
  }
  const point = { x: botija.x, y: botija.y, at: secondsLeft };
  const tail = memory.trail.at(-1);
  if (tail === undefined || Math.hypot(tail.x - point.x, tail.y - point.y) >= TRAIL_STEP_TILES) {
    memory.trail.push(point);
  }
  memory.last = point;
}


// =============================================================================
// =============================================================================
// A   B O T I J A

/**
 * A luz no chão, por baixo das visagens. Chame antes de drawBotija, uma vez por quadro.
 *
 * @param botija Onde ela está, ou null fora da virada.
 * @param memory O que lembrar dos quadros de antes (é alterada).
 * @param secondsLeft O que falta da partida.
 */
export function drawBotijaLight(
  context: CanvasRenderingContext2D,
  botija: SceneBotijaFrame | null,
  memory: BotijaMemory,
  camera: Camera,
  secondsLeft: number,
): void {
  advanceMemory(memory, botija, secondsLeft);
  const strength = getStrength(botija, memory, secondsLeft);

  if (memory.last !== null && strength > 0) {
    const x = toScreen(memory.last.x, camera.left);
    drawLight(context, x, toScreen(memory.last.y, camera.top), strength, secondsLeft);
  }
}

// O rastro e o pote, por cima das visagens. Pega ou perdida, tudo se apaga aos poucos.
export function drawBotija(
  context: CanvasRenderingContext2D,
  botija: SceneBotijaFrame | null,
  memory: BotijaMemory,
  camera: Camera,
  secondsLeft: number,
): void {
  drawTrail(context, memory.trail, camera, secondsLeft);
  const strength = getStrength(botija, memory, secondsLeft);

  if (memory.last !== null && strength > 0) {
    const hop = Math.abs(Math.sin(secondsLeft * HOPS_PER_SECOND * Math.PI)) * HOP_PX;
    context.globalAlpha = strength;
    drawIcon(context, {
      shape: POT_SHAPE,
      x: toScreen(memory.last.x, camera.left),
      y: toScreen(memory.last.y, camera.top) - 6 - hop,
      size: POT_PX,
    });
    context.globalAlpha = 1;
  }
}

// Quanto ela ainda aparece: 1 enquanto foge, e daí até 0 depois de pega ou perdida
function getStrength(
  botija: SceneBotijaFrame | null,
  { last }: BotijaMemory,
  secondsLeft: number,
): number {
  return botija !== null || last === null ? 1 : 1 - (last.at - secondsLeft) / FADE_SECONDS;
}

// A seta da Botija fora da tela
export function drawBotijaArrow(
  context: CanvasRenderingContext2D,
  botija: SceneBotijaFrame | null,
  camera: Camera,
  player: ScreenPoint,
): void {
  if (botija !== null) {
    const target = { x: toScreen(botija.x, camera.left), y: toScreen(botija.y, camera.top) };
    drawPrizeArrow(context, player, target, POT_SHAPE, TREASURE_COLOR);
  }
}


// =============================================================================
// =============================================================================
// L U Z   E   R A S T R O

// A luz pulsa e os raios giram devagar. Apagando, ela encolhe.
function drawLight(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  strength: number,
  secondsLeft: number,
): void {
  const pulse = 0.86 + 0.14 * Math.sin(secondsLeft * 7);
  const size = 2 * LIGHT_RADIUS_PX;
  const light = getPaintedLayer('luz-botija', size, size, paintLight);

  context.globalAlpha = strength * pulse;
  if (light === null) {
    context.fillStyle = `rgba(${TREASURE_RGB}, 0.5)`;
    context.beginPath();
    context.arc(x, y, LIGHT_RADIUS_PX * 0.6 * strength, 0, 2 * Math.PI);
    context.fill();
  } else {
    context.save();
    context.translate(x, y);
    context.rotate(secondsLeft * RAY_TURN_PER_SECOND);
    const shown = LIGHT_RADIUS_PX * (0.4 + 0.6 * strength);
    context.drawImage(light, -shown, -shown, 2 * shown, 2 * shown);
    context.restore();
  }
  context.globalAlpha = 1;
}

// Um clarão dourado com raios
function paintLight(target: CanvasRenderingContext2D): void {
  const middle = LIGHT_RADIUS_PX;
  const light = target.createRadialGradient(middle, middle, 0, middle, middle, middle);
  light.addColorStop(0, 'rgba(255, 250, 215, 0.95)');
  light.addColorStop(0.35, `rgba(${TREASURE_RGB}, 0.62)`);
  light.addColorStop(1, `rgba(${TREASURE_RGB}, 0)`);
  target.fillStyle = light;
  target.fillRect(0, 0, 2 * middle, 2 * middle);

  target.beginPath();
  for (let index = 0; index < RAYS; index += 1) {
    const angle = (index / RAYS) * 2 * Math.PI;
    const length = middle * (index % 2 === 0 ? 1 : 0.8);
    target.moveTo(middle, middle);
    for (const side of [angle - 0.09, angle + 0.09]) {
      target.lineTo(middle + Math.cos(side) * length, middle + Math.sin(side) * length);
    }
  }
  target.fill();
}

// Faíscas por onde ela passou, menores e mais fracas quanto mais velhas
function drawTrail(
  context: CanvasRenderingContext2D,
  trail: readonly TrailPoint[],
  camera: Camera,
  secondsLeft: number,
): void {
  for (const { x, y, at } of trail) {
    const age = (at - secondsLeft) / TRAIL_SECONDS;
    const seed = Math.round(at * 100);
    context.globalAlpha = Math.max(0, 1 - age);
    drawIcon(context, {
      shape: SPARK_SHAPE,
      x: toScreen(x, camera.left) + (getGrain(seed, 41) - 0.5) * 0.6 * TILE_PX,
      y: toScreen(y, camera.top) + (getGrain(seed, 42) - 0.5) * 0.6 * TILE_PX,
      size: 8 + 4 * Math.round(4 * (1 - age)),
    });
  }
  context.globalAlpha = 1;
}
