/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/edgeArrows.ts
 * O que faz: as setas na borda da tela, que apontam para o que está fora dela: o Corpo-Seco
 * (quem o desenha é mapRenderer.ts) e os prêmios da mata, tocos e Botija. A do prêmio é uma
 * medalha com o mesmo símbolo que está no mapa, para a pessoa saber o que vai achar lá.
 *
 * Mapa:
 *   1. Onde fica a seta
 *   2. Seta do prêmio
 */

import {
  HUD_HEIGHT,
  INK_COLOR,
  TEAM_STRIP_HEIGHT,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from './drawingTools';
import { drawIcon } from './figurePainter';
import type { ThingShape } from './thingShapes';

// Um ponto da tela, em pixels do canvas
export interface ScreenPoint {
  x: number;
  y: number;
}

const EDGE_ARROW_MARGIN = 28; // distância das bordas e dos sinais, em pixels

// Os cantos com sinais por cima do mapa (src/components/forest): a seta que cairia ali anda pela
// beira até ficar livre
const BODY_CORNER = { right: 330, top: VIEW_HEIGHT_PX - 150 };
const PAUSE_CORNER = { left: VIEW_WIDTH_PX - 90, bottom: 132 };

const BADGE_RADIUS = 19;
const BADGE_ICON_PX = 26;
const BADGE_TIP_PX = 15; // quanto a ponta passa da medalha


// =============================================================================
// =============================================================================
// O N D E   F I C A   A   S E T A

// O ponto aparece na tela? Atrás dos sinais do alto, não: ali quem aponta é a seta.
export function isInView(target: ScreenPoint): boolean {
  return (
    target.x >= 0 &&
    target.x <= VIEW_WIDTH_PX &&
    target.y >= HUD_HEIGHT &&
    target.y <= VIEW_HEIGHT_PX
  );
}

/**
 * Onde pôr a seta de uma coisa fora da tela: no ponto da borda (com folga dos
 * sinais de cima e de baixo) em que a linha da personagem até a coisa sai da tela.
 *
 * @param origin Personagem, em pixels do canvas.
 * @param target A coisa, em pixels do canvas.
 * @returns Ponto e ângulo da seta (radianos, 0 apontando para a direita), ou null se a
 *          coisa aparece na tela.
 */
export function getEdgeArrow(
  origin: ScreenPoint,
  target: ScreenPoint,
): (ScreenPoint & { angle: number }) | null {
  if (isInView(target)) {
    return null;
  }

  const box = {
    left: EDGE_ARROW_MARGIN,
    right: VIEW_WIDTH_PX - EDGE_ARROW_MARGIN,
    top: HUD_HEIGHT + EDGE_ARROW_MARGIN,
    bottom: VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT - EDGE_ARROW_MARGIN,
  };
  const start = {
    x: Math.max(box.left, Math.min(box.right, origin.x)),
    y: Math.max(box.top, Math.min(box.bottom, origin.y)),
  };
  const dx = target.x - start.x;
  const dy = target.y - start.y;
  const steps = [
    dx > 0 ? (box.right - start.x) / dx : dx < 0 ? (box.left - start.x) / dx : Infinity,
    dy > 0 ? (box.bottom - start.y) / dy : dy < 0 ? (box.top - start.y) / dy : Infinity,
  ];
  const step = Math.max(0, Math.min(1, ...steps));

  const place = avoidSigns({ x: start.x + dx * step, y: start.y + dy * step }, box);
  return { ...place, angle: Math.atan2(dy, dx) };
}

// Tira a seta de cima do retrato e da pausa, sem sair da beira em que ela está
function avoidSigns(
  { x, y }: ScreenPoint,
  box: { left: number; top: number },
): ScreenPoint {
  if (x < BODY_CORNER.right && y > BODY_CORNER.top) {
    return x <= box.left ? { x, y: BODY_CORNER.top } : { x: BODY_CORNER.right, y };
  }
  if (x > PAUSE_CORNER.left && y < PAUSE_CORNER.bottom) {
    return y <= box.top ? { x: PAUSE_CORNER.left, y } : { x, y: PAUSE_CORNER.bottom };
  }
  return { x, y };
}

// Ponta de seta cheia em (x, y), apontando no ângulo pedido
export function drawArrowHead(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
): void {
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x - size * Math.cos(angle - 0.45), y - size * Math.sin(angle - 0.45));
  context.lineTo(x - size * Math.cos(angle + 0.45), y - size * Math.sin(angle + 0.45));
  context.closePath();
  context.fill();
}


// =============================================================================
// =============================================================================
// S E T A   D O   P R Ê M I O

/**
 * A medalha de um prêmio fora da tela, com a ponta para o lado dele. Dentro da tela, nada.
 *
 * @param player Personagem, em pixels do canvas.
 * @param prize O prêmio, em pixels do canvas.
 * @param shape O símbolo dele, o mesmo do mapa.
 * @param color Cor do aro e da ponta.
 */
export function drawPrizeArrow(
  context: CanvasRenderingContext2D,
  player: ScreenPoint,
  prize: ScreenPoint,
  shape: ThingShape,
  color: string,
): void {
  const arrow = getEdgeArrow(player, prize);

  if (arrow === null) {
    return;
  }

  // A ponta e a medalha têm o mesmo contorno escuro
  const { x, y, angle } = arrow;
  const reach = BADGE_RADIUS + BADGE_TIP_PX;
  for (const [fill, extra] of [[INK_COLOR, 3], [color, 0]] as const) {
    context.fillStyle = fill;
    const tip = reach + extra * 1.6;
    drawArrowHead(context, x + Math.cos(angle) * tip, y + Math.sin(angle) * tip, angle, 28 + extra);
    context.beginPath();
    context.arc(x, y, BADGE_RADIUS + extra, 0, 2 * Math.PI);
    context.fill();
  }
  context.fillStyle = INK_COLOR;
  context.beginPath();
  context.arc(x, y, BADGE_RADIUS - 3, 0, 2 * Math.PI);
  context.fill();
  drawIcon(context, { shape, x, y, size: BADGE_ICON_PX });
}
