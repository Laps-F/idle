/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/forestDrawing.ts
 * O que faz: o que cobre a tela nas viradas da mata (docs/expedicao-variada.md, parte 2): a luz
 * que baixa no respiro, o nome da virada com a figura de quem vem e a névoa da Cerração. Só
 * pinta o que recebe em frame.forest (src/store/forestSelectors.ts). A ordem das camadas é de
 * mapRenderer.ts.
 *
 * O resto das viradas: as faixas do Estouro e da Mula em dangerLanes.ts, a Mula em
 * muleDrawing.ts, a lama do Atoleiro em mudDrawing.ts, os tocos em stumpDrawing.ts e a Botija em
 * botijaDrawing.ts.
 *
 * Tempo: tudo conta pelo relógio da partida (o que falta dela), então a pausa para tudo.
 *
 * Mapa:
 *   1. Medidas, cores e memória
 *   2. Respiro: luz e nome
 *   3. Névoa da Cerração
 */

import type { SceneForestFrame } from '../../store/forestSelectors';
import { getCreatureShape, MULE_SHAPE } from './creatureShapes';
import type { CreatureShape } from './creatureShapes';
import {
  drawCenteredText,
  getGrain,
  HUD_HEIGHT,
  PAPER_COLOR,
  TILE_PX,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from './drawingTools';
import { drawFigure, drawIcon, STILL_POSE } from './figurePainter';
import { createLayer } from './spriteImages';
import type { DrawingLayer } from './spriteImages';
import { getEnemySprite, MULE_SPRITE } from './sprites';
import type { SpriteSlot } from './sprites';
import { POT_SHAPE } from './thingShapes';
import type { ThingShape } from './thingShapes';

// =============================================================================
// =============================================================================
// M E D I D A S ,   C O R E S   E   M E M Ó R I A

type TurnId = NonNullable<SceneForestFrame['turnId']>;

// Respiro: a luz baixa e volta em LIGHT_SECONDS. O nome fica TITLE_SECONDS e some.
const BREATH_COLOR = '#18204e';
const BREATH_ALPHA = 0.36;
const LIGHT_SECONDS = 0.8;
const TITLE_SECONDS = 2.2;
const TITLE_FADE_SECONDS = 0.35;
const TITLE_FONT = '40px "Bowlby One", "Arial Black", sans-serif'; // --font-display do tema
const TITLE_FIGURE_PX = 74;
const TITLE_CLEAR_PX = 210; // com a personagem acima disto, o nome vai para baixo
const TITLE_LOW_GAP_PX = 84; // e fica a esta distância do fim da tela, livre de quem saiu

// Névoa: limpa até FOG_CLEAR_TILES da personagem (o golpe alcança 4), fechada em
// FOG_CLOSED_TILES. Esticar o véu para ele fechar aos poucos custava 1 ms a mais por quadro.
const FOG_COLOR = '205, 217, 236';
export const FOG_CLEAR_TILES = 3.8;
const FOG_CLOSED_TILES = 8.5;
const FOG_CLOSED_ALPHA = 0.9;
const FOG_WISPS = 44; // em volta da personagem; na tela aparece perto de um terço
const FOG_DRIFT_PX = 38; // quanto os fiapos vão e voltam
const WISP_WIDTH_PX = 170;
const WISP_HEIGHT_PX = 46;

// Quem aparece ao lado do nome de cada virada. Sem figura aqui, fica só o nome.
type TurnFigure = { slot: SpriteSlot; shape: CreatureShape } | ThingShape;
const TURN_FIGURES: Partial<Record<TurnId, TurnFigure>> = {
  estouro: getEnemyFigure('vulto-da-capoeira'),
  cerracao: getEnemyFigure('visagem-da-neblina'),
  atoleiro: getEnemyFigure('assombro-do-brejo'),
  mula: { slot: MULE_SPRITE, shape: MULE_SHAPE },
  botija: POT_SHAPE,
};

function getEnemyFigure(enemyId: string): TurnFigure {
  return { slot: getEnemySprite(enemyId), shape: getCreatureShape(enemyId) };
}

// Quando a fase atual começou, para o nome e a luz saberem há quanto tempo estão na tela
export interface ForestMemory {
  phase: SceneForestFrame['phase'];
  startedAt: number; // o que faltava da partida
  isTitleLow: boolean; // o nome fica embaixo, porque em cima cobriria a personagem
}

export function createForestMemory(): ForestMemory {
  return { phase: 'none', startedAt: 0, isTitleLow: false };
}

// Há quantos segundos a fase atual começou. Altera a memória quando a fase muda.
function readPhaseAge(memory: ForestMemory, forest: SceneForestFrame, secondsLeft: number): number {
  if (memory.phase !== forest.phase || secondsLeft > memory.startedAt) {
    memory.phase = forest.phase;
    memory.startedAt = secondsLeft;
  }
  return memory.startedAt - secondsLeft;
}


// =============================================================================
// =============================================================================
// R E S P I R O :   L U Z   E   N O M E

/**
 * Baixa a luz do mapa enquanto a mata está calada. Vai por cima das visagens e por baixo de
 * quem está em campo, que continua claro.
 *
 * @param secondsLeft O que falta da partida.
 */
export function drawBreathLight(
  context: CanvasRenderingContext2D,
  forest: SceneForestFrame,
  memory: ForestMemory,
  secondsLeft: number,
): void {
  const age = readPhaseAge(memory, forest, secondsLeft);

  if (forest.phase !== 'breath') {
    return;
  }

  context.globalAlpha = BREATH_ALPHA * getFade(age, forest.secondsLeft, LIGHT_SECONDS);
  context.fillStyle = BREATH_COLOR;
  context.fillRect(0, 0, VIEW_WIDTH_PX, VIEW_HEIGHT_PX);
  context.globalAlpha = 1;
}

/**
 * O nome da virada que vem, com a figura de quem ela traz.
 *
 * Fica no alto do mapa. Com a personagem lá em cima quando o galo canta, fica embaixo, e não
 * troca de lugar no meio.
 *
 * @param secondsLeft O que falta da partida.
 * @param playerY Altura da personagem na tela, em pixels.
 */
export function drawTurnTitle(
  context: CanvasRenderingContext2D,
  forest: SceneForestFrame,
  memory: ForestMemory,
  secondsLeft: number,
  playerY: number,
): void {
  const age = readPhaseAge(memory, forest, secondsLeft);
  if (age === 0) {
    memory.isTitleLow = playerY < TITLE_CLEAR_PX;
  }

  if (forest.phase !== 'breath' || forest.turnId === null || age >= TITLE_SECONDS) {
    return;
  }

  const name = forest.turnName ?? '';
  const figure = TURN_FIGURES[forest.turnId];
  const centerX = VIEW_WIDTH_PX / 2;
  const bottom = memory.isTitleLow ? VIEW_HEIGHT_PX - TITLE_LOW_GAP_PX : HUD_HEIGHT + 82;
  context.globalAlpha = getFade(age, TITLE_SECONDS - age, TITLE_FADE_SECONDS);
  context.font = TITLE_FONT; // para medir a largura do nome
  const width = context.measureText(name).width;
  if (figure !== undefined) {
    const x = centerX - width / 2 - TITLE_FIGURE_PX * 0.2;
    const place = { x, y: bottom - TITLE_FIGURE_PX * 0.48, size: TITLE_FIGURE_PX };
    if ('parts' in figure) {
      drawIcon(context, { ...place, shape: figure });
    } else {
      drawFigure(context, { ...place, ...figure, pose: STILL_POSE, seconds: 0 });
    }
  }
  const nameX = centerX + (figure === undefined ? 0 : TITLE_FIGURE_PX * 0.45);
  drawCenteredText(context, name, nameX, bottom, TITLE_FONT, PAPER_COLOR, 9);
  context.globalAlpha = 1;
}

// De 0 a 1: aparece em "fade" segundos e some nos últimos "fade"
function getFade(age: number, remaining: number, fade: number): number {
  return Math.max(0, Math.min(1, age / fade, remaining / fade));
}


// =============================================================================
// =============================================================================
// N É V O A   D A   C E R R A Ç Ã O

// A névoa pintada uma vez: o véu, que fecha a vista, e um fiapo, carimbado várias vezes
let fogLayers: { veil: DrawingLayer; wisp: DrawingLayer } | null = null;

/**
 * Fecha a vista pelas bordas, em volta da personagem.
 *
 * O véu tem o dobro do tamanho da tela e o claro no meio. Cada quadro só o põe no lugar, com os
 * fiapos por cima. Quem chama desenha as marcas do chão, o Corpo-Seco e o painel depois dela.
 *
 * @param fog De 0 (nenhuma) a 1 (fechada). As beiras são mais densas, então fecham primeiro.
 * @param player Onde a personagem está, em pixels do canvas.
 * @param secondsLeft O que falta da partida, para os fiapos andarem.
 */
export function drawFog(
  context: CanvasRenderingContext2D,
  fog: number,
  player: { x: number; y: number },
  secondsLeft: number,
): void {
  if (fog <= 0) {
    return;
  }

  fogLayers ??= createFogLayers();
  if (fogLayers === null) {
    return;
  }

  const left = Math.round(player.x) - VIEW_WIDTH_PX;
  const top = Math.round(player.y) - VIEW_HEIGHT_PX;
  context.globalAlpha = Math.min(1, fog);
  context.drawImage(fogLayers.veil.canvas, left, top);
  drawWisps(context, fogLayers.wisp, player, secondsLeft);
  context.globalAlpha = 1;
}

// Os fiapos que aparecem na tela, indo e voltando devagar, cada um no próprio tempo
function drawWisps(
  context: CanvasRenderingContext2D,
  { canvas }: DrawingLayer,
  player: { x: number; y: number },
  secondsLeft: number,
): void {
  for (let index = 0; index < FOG_WISPS; index += 1) {
    const angle = getGrain(index, 1) * 2 * Math.PI;
    const distance = FOG_CLOSED_TILES * TILE_PX * (0.78 + getGrain(index, 2) * 1.1);
    const drift = FOG_DRIFT_PX * Math.sin(secondsLeft * 0.5 + index);
    const x = player.x + Math.cos(angle) * distance * 1.2 + drift - canvas.width / 2;
    const y = player.y + Math.sin(angle) * distance - canvas.height / 2;
    const isOnScreen =
      x > -canvas.width && x < VIEW_WIDTH_PX && y > -canvas.height && y < VIEW_HEIGHT_PX;

    if (isOnScreen) {
      context.drawImage(canvas, Math.round(x), Math.round(y));
    }
  }
}

function createFogLayers(): typeof fogLayers {
  const veil = createLayer(2 * VIEW_WIDTH_PX, 2 * VIEW_HEIGHT_PX, true);
  const wisp = createLayer(WISP_WIDTH_PX, WISP_HEIGHT_PX, true);

  if (veil === null || wisp === null) {
    return null;
  }

  paintVeil(veil.context);
  paintWisp(wisp.context);
  return { veil, wisp };
}

function paintVeil(context: CanvasRenderingContext2D): void {
  const gradient = context.createRadialGradient(
    VIEW_WIDTH_PX, VIEW_HEIGHT_PX, FOG_CLEAR_TILES * TILE_PX,
    VIEW_WIDTH_PX, VIEW_HEIGHT_PX, FOG_CLOSED_TILES * TILE_PX,
  );
  gradient.addColorStop(0, `rgba(${FOG_COLOR}, 0)`);
  gradient.addColorStop(0.45, `rgba(${FOG_COLOR}, 0.6)`);
  gradient.addColorStop(1, `rgba(${FOG_COLOR}, ${FOG_CLOSED_ALPHA})`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 2 * VIEW_WIDTH_PX, 2 * VIEW_HEIGHT_PX);
}

// Um fiapo de névoa mais claro: três nuvens deitadas, uma por cima da outra
function paintWisp(context: CanvasRenderingContext2D): void {
  const clouds = [
    { x: 0.5, y: 0.5, width: 0.5, height: 0.34 },
    { x: 0.36, y: 0.4, width: 0.28, height: 0.36 },
    { x: 0.66, y: 0.58, width: 0.3, height: 0.36 },
  ];
  context.fillStyle = 'rgba(245, 249, 255, 0.16)';

  for (const { x, y, width, height } of clouds) {
    context.beginPath();
    context.ellipse(
      x * WISP_WIDTH_PX,
      y * WISP_HEIGHT_PX,
      width * WISP_WIDTH_PX,
      height * WISP_HEIGHT_PX,
      0,
      0,
      2 * Math.PI,
    );
    context.fill();
  }
}
