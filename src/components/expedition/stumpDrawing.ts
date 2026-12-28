/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/stumpDrawing.ts
 * O que faz: pinta os tocos da mata (docs/expedicao-variada.md, parte 3): o toco com o prêmio à
 * vista, a roda no chão onde a personagem precisa ficar e o aro que enche. A língua é o
 * contrário da do perigo (dangerLanes.ts):
 *   - verde-claro no chão: chegue perto;
 *   - o aro verde enche em volta. Cheio, o toco paga;
 *   - o prêmio flutua em cima: coração com cruz (cura) ou estrela com fita (bênção).
 *
 * Camadas: a roda e o toco ficam por baixo das visagens. O aro e o prêmio ficam por cima delas
 * e da névoa. A ordem é de mapRenderer.ts. O brilho de quando paga está em mapEffects.ts, e as
 * formas, em thingShapes.ts.
 *
 * Tempo: tudo conta pelo relógio da partida (o que falta dela), então a pausa para tudo.
 *
 * Mapa:
 *   1. Medidas, cores e memória
 *   2. Chão e toco
 *   3. Aro e prêmio
 *   4. Setas na borda
 */

import type { SceneStumpFrame } from '../../store/forestSelectors';
import {
  getGrain,
  getRemainder,
  HUD_HEIGHT,
  INK_COLOR,
  TILE_PX,
  toScreen,
} from './drawingTools';
import { drawPrizeArrow, isInView } from './edgeArrows';
import type { ScreenPoint } from './edgeArrows';
import { drawIcon } from './figurePainter';
import type { Camera } from './mapGround';
import { getPaintedLayer } from './spriteImages';
import { BLESSING_SHAPE, HEART_SHAPE, SPARK_SHAPE, STUMP_SHAPE } from './thingShapes';
import type { ThingShape } from './thingShapes';

// =============================================================================
// =============================================================================
// M E D I D A S ,   C O R E S   E   M E M Ó R I A

export const PRIZE_COLOR = '#8dffb0'; // a cor de "chegue perto". Nenhum perigo usa verde-claro.
const PRIZE_RGB = '141, 255, 176';

const STUMP_PX = 62;
const PRIZE_PX = 36;
const PRIZE_FULL_GROWTH = 0.4; // quanto o prêmio cresce até o toco pagar
const PRIZE_RISE_PX = 32; // altura do prêmio sobre o meio do toco
const PRIZE_LIFT_PX = 34; // quanto ele sobe a mais ao encher: a personagem o cobriria
const PRIZE_LIFT_PROGRESS = 0.2; // com este tanto do aro cheio, já subiu tudo
const PRIZE_TOP_PX = HUD_HEIGHT + 26; // nunca passa daqui para cima: o painel o esconderia
const FLOAT_PX = 3;
const RING_WIDTH_PX = 7;
const RING_START = -Math.PI / 2; // o aro enche a partir do alto, como um relógio
const FOG_NEAR_TILES = 4.5; // até aqui da personagem, a névoa mal cobre o chão (forestDrawing.ts)
const FADE_SECONDS = 0.6;
const SPARK_COUNT = 7; // faíscas subindo da roda enquanto o toco enche

// Um toco que apagou agora há pouco
interface FadingStump {
  stump: SceneStumpFrame;
  goneAt: number; // o que faltava da partida quando ele saiu
}

// O que lembrar de um quadro para o outro: assim o toco some aos poucos, pago ou não
export interface StumpMemory {
  lit: SceneStumpFrame[];
  fading: FadingStump[];
  secondsLeft: number;
}

export function createStumpMemory(): StumpMemory {
  return { lit: [], fading: [], secondsLeft: 0 };
}

// Os tocos que estão apagando, com quanto ainda aparecem (de 1 a 0). Altera a memória.
function readFading(
  memory: StumpMemory,
  stumps: readonly SceneStumpFrame[],
  secondsLeft: number,
): { stump: SceneStumpFrame; alpha: number }[] {
  if (secondsLeft > memory.secondsLeft) {
    Object.assign(memory, createStumpMemory()); // partida nova
  }

  const isLit = ({ x, y }: SceneStumpFrame) =>
    stumps.some((stump) => stump.x === x && stump.y === y);
  const gone = memory.lit
    .filter((stump) => !isLit(stump))
    .map((stump) => ({ stump, goneAt: secondsLeft }));
  memory.fading = [...memory.fading, ...gone].filter(
    ({ goneAt }) => goneAt - secondsLeft < FADE_SECONDS,
  );
  memory.lit = [...stumps];
  memory.secondsLeft = secondsLeft;
  return memory.fading.map(({ stump, goneAt }) => ({
    stump,
    alpha: 1 - (goneAt - secondsLeft) / FADE_SECONDS,
  }));
}

// O símbolo do prêmio de um toco
export function getPrizeShape(prize: SceneStumpFrame['prize']): ThingShape {
  return prize === 'cura' ? HEART_SHAPE : BLESSING_SHAPE;
}


// =============================================================================
// =============================================================================
// C H Ã O   E   T O C O

/**
 * A roda no chão e o toco, por baixo das visagens. Quem apagou some aos poucos, só o toco.
 *
 * @param stumps Os tocos acesos.
 * @param memory O que lembrar dos quadros de antes (é alterada).
 * @param secondsLeft O que falta da partida.
 */
export function drawStumps(
  context: CanvasRenderingContext2D,
  stumps: readonly SceneStumpFrame[],
  memory: StumpMemory,
  camera: Camera,
  secondsLeft: number,
): void {
  for (const { stump, alpha } of readFading(memory, stumps, secondsLeft)) {
    context.globalAlpha = alpha;
    drawStump(context, stump, camera);
  }

  for (const stump of stumps) {
    const wave = 0.5 + 0.5 * Math.sin(secondsLeft * 3.4 + stump.x);
    context.globalAlpha = stump.isFilling ? 1 : 0.62 + 0.3 * wave;
    drawFloor(context, stump, camera);
    context.globalAlpha = 1;
    drawStump(context, stump, camera);
  }
  context.globalAlpha = 1;
}

function drawStump(context: CanvasRenderingContext2D, stump: SceneStumpFrame, camera: Camera) {
  drawIcon(context, { shape: STUMP_SHAPE, ...toPlace(stump, camera), size: STUMP_PX });
}

function toPlace(point: { x: number; y: number }, camera: Camera): ScreenPoint {
  return { x: toScreen(point.x, camera.left), y: toScreen(point.y, camera.top) };
}

// A roda de luz do tamanho exato do alcance: dentro dela, o toco enche
function drawFloor(context: CanvasRenderingContext2D, stump: SceneStumpFrame, camera: Camera) {
  const radius = Math.round(stump.reach * TILE_PX);
  const { x, y } = toPlace(stump, camera);
  const layer = getPaintedLayer(`roda-toco|${radius}`, 2 * radius, 2 * radius, (target) => {
    const light = target.createRadialGradient(radius, radius, 0, radius, radius, radius);
    light.addColorStop(0, `rgba(${PRIZE_RGB}, 0.75)`);
    light.addColorStop(0.55, `rgba(${PRIZE_RGB}, 0.3)`);
    light.addColorStop(1, `rgba(${PRIZE_RGB}, 0.5)`);
    target.fillStyle = light;
    target.beginPath();
    target.arc(radius, radius, radius, 0, 2 * Math.PI);
    target.fill();
  });

  if (layer !== null) {
    const [left, top] = [Math.round(x) - radius, Math.round(y) - radius];
    context.drawImage(layer, left, top, 2 * radius, 2 * radius);
    return;
  }
  context.fillStyle = `rgba(${PRIZE_RGB}, 0.4)`;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
}


// =============================================================================
// =============================================================================
// A R O   E   P R Ê M I O

/**
 * O aro que enche e o prêmio que flutua, por cima das visagens e da névoa.
 *
 * @param view A névoa da Cerração, de 0 a 1, e a personagem, em ladrilhos. Longe dela, a névoa
 *   cobriria a roda, que volta por cima. Perto não: ela tingiria as visagens.
 * @param secondsLeft O que falta da partida, para o prêmio flutuar.
 */
export function drawStumpPrizes(
  context: CanvasRenderingContext2D,
  stumps: readonly SceneStumpFrame[],
  camera: Camera,
  view: { fog: number; playerX: number; playerY: number },
  secondsLeft: number,
): void {
  for (const stump of stumps) {
    const place = toPlace(stump, camera);
    const distance = Math.hypot(stump.x - view.playerX, stump.y - view.playerY);
    const covered = view.fog * Math.max(0, Math.min(1, (distance - FOG_NEAR_TILES) / 3));
    if (covered > 0) {
      context.globalAlpha = 0.6 * covered;
      drawFloor(context, stump, camera);
      context.globalAlpha = 1;
    }
    drawRing(context, stump, place);
    if (stump.isFilling) {
      drawRisingSparks(context, stump, place, secondsLeft);
    }
    if (!isInView(place)) {
      continue; // fora da tela, o símbolo já está na medalha da borda
    }
    const float = FLOAT_PX * Math.sin(secondsLeft * 4 + stump.x);
    const lift = PRIZE_LIFT_PX * Math.min(1, stump.progress / PRIZE_LIFT_PROGRESS);
    drawIcon(context, {
      shape: getPrizeShape(stump.prize),
      x: place.x,
      y: Math.max(PRIZE_TOP_PX, place.y - PRIZE_RISE_PX - lift + float),
      size: Math.round(PRIZE_PX * (1 + PRIZE_FULL_GROWTH * stump.progress)),
    });
  }
}

// O trilho escuro do aro e a parte cheia, na beira da roda
function drawRing(
  context: CanvasRenderingContext2D,
  stump: SceneStumpFrame,
  { x, y }: ScreenPoint,
): void {
  const radius = stump.reach * TILE_PX;
  const traceArc = (part: number) => {
    context.beginPath();
    context.arc(x, y, radius, RING_START, RING_START + part * 2 * Math.PI);
  };

  traceArc(1);
  context.globalAlpha = 0.55;
  context.strokeStyle = INK_COLOR;
  context.lineWidth = RING_WIDTH_PX + 3;
  context.stroke();
  context.globalAlpha = 1;
  context.strokeStyle = PRIZE_COLOR;
  context.lineWidth = 1.5;
  context.stroke();

  if (stump.progress > 0) {
    traceArc(stump.progress);
    context.strokeStyle = PRIZE_COLOR;
    context.lineWidth = RING_WIDTH_PX;
    context.stroke();
  }
}

// Faíscas que sobem da roda enquanto o toco enche
function drawRisingSparks(
  context: CanvasRenderingContext2D,
  stump: SceneStumpFrame,
  { x, y }: ScreenPoint,
  secondsLeft: number,
): void {
  for (let index = 0; index < SPARK_COUNT; index += 1) {
    const age = getRemainder(-secondsLeft * 0.9 + getGrain(index, 31), 1);
    const angle = getGrain(index, 32) * 2 * Math.PI;
    const distance = stump.reach * TILE_PX * (0.45 + 0.5 * getGrain(index, 33));
    context.globalAlpha = Math.min(1, 2 - 2 * age);
    drawIcon(context, {
      shape: SPARK_SHAPE,
      x: x + Math.cos(angle) * distance,
      y: y + Math.sin(angle) * distance * 0.7 - age * 46,
      size: index % 2 === 0 ? 16 : 11,
    });
  }
  context.globalAlpha = 1;
}


// =============================================================================
// =============================================================================
// S E T A S   N A   B O R D A

// Uma seta por toco fora da tela, com o prêmio dele
export function drawStumpArrows(
  context: CanvasRenderingContext2D,
  stumps: readonly SceneStumpFrame[],
  camera: Camera,
  player: ScreenPoint,
): void {
  for (const stump of stumps) {
    const { x, y } = toPlace(stump, camera);
    drawPrizeArrow(context, player, { x, y }, getPrizeShape(stump.prize), PRIZE_COLOR);
  }
}
