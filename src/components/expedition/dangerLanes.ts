/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/dangerLanes.ts
 * O que faz: pinta as faixas de perigo no chão, por baixo das visagens: a da Mula sem cabeça e
 * a da fila do Estouro. As duas falam a língua dos outros riscos (groundMarks.ts), para a pessoa
 * aprender uma vez só:
 *   - chão pisado e riscado em 45 graus: saia daqui. Os talhos apontam para onde ele vai;
 *   - a terra escurece do lado de onde o perigo vem;
 *   - os talhos crescem e se fecham no meio: já vem.
 *
 * A da Mula é a única com beira e dentes, porque é a que mais machuca.
 *
 * Estouro: a fila inteira pisa um chão só, com um caminho riscado por Vulto. Onde uma árvore ou a
 * água para o Vulto, a faixa para também: o chão limpo atrás dela é o abrigo.
 *
 * Quem recebe o quadro e decide a ordem das camadas é mapRenderer.ts. A figura da Mula fica em
 * muleDrawing.ts.
 *
 * Mapa:
 *   1. Tipos e medidas
 *   2. Faixa da Mula
 *   3. Faixa do Estouro
 *   4. Pintura de uma faixa
 */

import type { SceneFrame } from '../../store/expeditionSelectors';
import type { SceneMuleFrame } from '../../store/forestSelectors';
import { COMING_SHARE } from '../../store/threatSelectors';
import type { SceneChargeFrame } from '../../store/threatSelectors';
import {
  getGrain,
  TILE_PX,
  toScreen,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from './drawingTools';
import type { GroundCut, Point } from './groundCuts';
import { addPathCuts, createMarkCuts, fillMarkCuts } from './groundMarks';
import type { MarkCuts } from './groundMarks';
import type { Camera } from './mapGround';
import type { DangerInks } from './mapPalette';

// =============================================================================
// =============================================================================
// T I P O S   E   M E D I D A S

// Um trecho da faixa, em pixels: "start" é de onde o perigo vem e "end", até onde ele vai, ao
// longo da corrida. "low" e "high" são os dois lados.
interface LaneStrip {
  start: number;
  end: number;
  low: number;
  high: number;
}

// Uma faixa inteira: um trecho (Mula) ou um por visagem da fila (Estouro), lado a lado
export interface DangerLane {
  isHorizontal: boolean;
  direction: 1 | -1; // 1: para a direita ou para baixo
  strips: LaneStrip[];
  progress: number; // quanto do aviso já passou, de 0 a 1
  isRunning: boolean; // o perigo já está correndo
  isWide: boolean; // a da Mula: larga, com beira e dentes
}

// Mula: talhos que saem das beiras, e dentes para fora delas
const WIDE_CUT = { gap: 58, length: 60, width: 13 };
const WIDE_COMING_CUT = { gap: 96, length: 96, width: 14 };
const TOOTH = { gap: 20, length: 23, width: 6 };
const TOOTH_COMING = { gap: 30, length: 38, width: 8 };
const TOOTH_ANGLE = (62 * Math.PI) / 180;
const OUTSIDE_PX = 24; // quanto a faixa passa da tela, para a beira de fora não aparecer

// Meia largura de cada Vulto da fila, em ladrilhos: mais perto que isto, ele encosta
// (enemyContactRange, em src/data/balance.ts)
const CHARGER_REACH = 0.6;
const STRAIGHT_TOLERANCE = 1e-6; // a fila corre reta; quem mira a personagem quase nunca


// =============================================================================
// =============================================================================
// F A I X A   D A   M U L A

/**
 * A faixa da Mula, já em pixels da tela. Vai de ponta a ponta do que aparece.
 *
 * @param mule A leitura da Mula no quadro.
 * @param camera Canto da janela, em pixels do mapa.
 */
export function getMuleLane(mule: SceneMuleFrame, camera: Camera): DangerLane {
  const { isHorizontal, direction, warnProgress, isCrossing } = mule;
  const left = toScreen(mule.laneX, camera.left);
  const top = toScreen(mule.laneY, camera.top);
  const right = toScreen(mule.laneX + mule.laneWidth, camera.left);
  const bottom = toScreen(mule.laneY + mule.laneHeight, camera.top);
  const [from, to] = isHorizontal
    ? [Math.max(-OUTSIDE_PX, left), Math.min(VIEW_WIDTH_PX + OUTSIDE_PX, right)]
    : [Math.max(-OUTSIDE_PX, top), Math.min(VIEW_HEIGHT_PX + OUTSIDE_PX, bottom)];

  return {
    isHorizontal,
    direction,
    strips: [
      {
        start: direction === 1 ? from : to,
        end: direction === 1 ? to : from,
        low: isHorizontal ? top : left,
        high: isHorizontal ? bottom : right,
      },
    ],
    progress: warnProgress,
    isRunning: isCrossing,
    isWide: true,
  };
}


// =============================================================================
// =============================================================================
// F A I X A   D O   E S T O U R O

/**
 * As investidas que são da fila do Estouro: retas e para o mesmo lado.
 *
 * @param frame O quadro. Fora do Estouro, ninguém é da fila.
 * @returns As investidas da fila, que pode ter um Vulto só (com o mapa cheio, poucos cabem). As
 *   outras continuam com a linha de sempre.
 */
export function listStampede(frame: SceneFrame): SceneChargeFrame[] {
  if (frame.forest.phase !== 'turn' || frame.forest.turnId !== 'estouro') {
    return [];
  }

  const rows = new Map<string, SceneChargeFrame[]>();
  for (const charge of frame.threats.charges) {
    const heading = getStraightHeading(charge);
    if (heading !== null && !charge.isBoss) {
      rows.set(heading, [...(rows.get(heading) ?? []), charge]);
    }
  }

  return [...rows.values()].reduce((best, row) => (row.length > best.length ? row : best), []);
}

// Para onde uma investida reta corre, ou null se ela vai de lado
function getStraightHeading(charge: SceneChargeFrame): string | null {
  const dx = charge.toX - charge.fromX;
  const dy = charge.toY - charge.fromY;

  if (Math.abs(dy) < STRAIGHT_TOLERANCE && dx !== 0) {
    return dx > 0 ? 'direita' : 'esquerda';
  }
  if (Math.abs(dx) < STRAIGHT_TOLERANCE && dy !== 0) {
    return dy > 0 ? 'baixo' : 'cima';
  }
  return null;
}

/**
 * A fila inteira como uma faixa só, em pixels da tela.
 *
 * @param row As investidas da fila (listStampede), ao menos uma.
 * @param camera Canto da janela, em pixels do mapa.
 */
export function getStampedeLane(row: readonly SceneChargeFrame[], camera: Camera): DangerLane {
  const heading = row.map(getStraightHeading)[0];
  const isHorizontal = heading === 'direita' || heading === 'esquerda';
  const strips = row
    .map((charge) => ({
      start: getAlong(charge.fromX, charge.fromY, isHorizontal, camera),
      end: getAlong(charge.toX, charge.toY, isHorizontal, camera),
      middle: getAlong(charge.fromX, charge.fromY, !isHorizontal, camera),
    }))
    .sort((one, other) => one.middle - other.middle);

  return {
    isHorizontal,
    direction: heading === 'direita' || heading === 'baixo' ? 1 : -1,
    strips: strips.map(({ start, end, middle }, index) => ({
      start,
      end,
      low: getSide(middle, strips[index - 1]?.middle, -1),
      high: getSide(middle, strips[index + 1]?.middle, 1),
    })),
    progress: Math.max(...row.map((charge) => charge.progress)),
    isRunning: row.some((charge) => charge.isDashing),
    isWide: false,
  };
}

// Um ponto do mapa em pixels da tela, só no eixo pedido
function getAlong(x: number, y: number, isHorizontal: boolean, camera: Camera): number {
  return isHorizontal ? toScreen(x, camera.left) : toScreen(y, camera.top);
}

// Um lado do trecho: no meio do caminho até o vizinho encostado, ou no alcance do Vulto
function getSide(middle: number, neighbor: number | undefined, side: 1 | -1): number {
  const reach = CHARGER_REACH * TILE_PX;
  const gap = neighbor === undefined ? Infinity : Math.abs(neighbor - middle);
  return middle + side * (gap <= 2 * reach ? gap / 2 : reach);
}


// =============================================================================
// =============================================================================
// P I N T U R A   D E   U M A   F A I X A

/**
 * Pinta uma faixa: o chão pisado, a parte que já encheu e os talhos por cima.
 *
 * @param context Contexto 2D do mapa.
 * @param lane A faixa, em pixels da tela.
 * @param inks As cores do risco (mapPalette.ts).
 */
export function drawDangerLane(
  context: CanvasRenderingContext2D,
  lane: DangerLane,
  inks: DangerInks,
): void {
  if (lane.strips.length === 0) {
    return;
  }

  traceLane(context, lane, lane.strips);
  context.fillStyle = lane.isRunning ? inks.filled : inks.tint;
  context.fill();

  if (!lane.isRunning) {
    traceLane(context, lane, getFilledStrips(lane));
    context.fillStyle = inks.filled;
    context.fill();
  }

  const cuts = createMarkCuts();
  for (const strip of lane.strips) {
    if (lane.isWide) {
      addWideCuts(lane, strip, cuts);
    } else {
      addStripCuts(lane, strip, cuts);
    }
  }
  fillMarkCuts(context, cuts, inks);
}

// O caminho em volta dos trechos. Os que se encostam viram um contorno só.
function traceLane(
  context: CanvasRenderingContext2D,
  lane: DangerLane,
  strips: readonly LaneStrip[],
): void {
  context.beginPath();

  for (const group of groupTouching(strips)) {
    const front = group.flatMap(({ end, low, high }) => [[end, low], [end, high]] as const);
    const back = group.flatMap(({ start, low, high }) => [[start, low], [start, high]] as const);
    [...front, ...back.reverse()].forEach(([along, across], index) => {
      const [x, y] = lane.isHorizontal ? [along, across] : [across, along];
      return index === 0 ? context.moveTo(x, y) : context.lineTo(x, y);
    });
    context.closePath();
  }
}

// Junta os trechos vizinhos que se encostam. Lugar vazio na fila separa a faixa em duas.
function groupTouching(strips: readonly LaneStrip[]): LaneStrip[][] {
  const groups: LaneStrip[][] = [];

  for (const strip of strips) {
    const group = groups.at(-1);
    const last = group?.at(-1);
    if (group !== undefined && last !== undefined && strip.low - last.high < 1) {
      group.push(strip);
    } else {
      groups.push([strip]);
    }
  }
  return groups;
}

// A parte já cheia: uma frente reta que anda pelo trecho mais longo e para onde cada um acaba
function getFilledStrips({ strips, direction, progress }: DangerLane): LaneStrip[] {
  const longest = Math.max(...strips.map(({ start, end }) => Math.abs(end - start)));
  return strips.map((strip) => {
    const length = Math.min(Math.abs(strip.end - strip.start), longest * progress);
    return { ...strip, end: strip.start + direction * length };
  });
}

// Um Vulto da fila: o mesmo caminho de uma investida, sem vermelho
function addStripCuts(lane: DangerLane, strip: LaneStrip, cuts: MarkCuts): void {
  addPathCuts(
    {
      from: toLanePoint(lane, strip.start, (strip.low + strip.high) / 2),
      angle: getHeading(lane),
      length: Math.abs(strip.end - strip.start),
      half: (strip.high - strip.low) / 2,
      progress: lane.progress,
      isComing: isLaneComing(lane),
      strength: 1,
      target: null,
    },
    cuts,
  );
}

// A Mula: talhos largos das duas beiras para o meio e, por fora, os dentes. Já vindo, os talhos
// atravessam meia faixa e se encontram, e os dentes crescem e avermelham.
function addWideCuts(lane: DangerLane, strip: LaneStrip, cuts: MarkCuts): void {
  const isComing = isLaneComing(lane);
  const length = Math.abs(strip.end - strip.start);
  const sides = [
    { edge: strip.low, inward: 1 },
    { edge: strip.high, inward: -1 },
  ] as const;

  for (const { edge, inward } of sides) {
    const cut = isComing ? WIDE_COMING_CUT : WIDE_CUT;
    for (let index = 0; index * cut.gap < length; index += 1) {
      const along = index * cut.gap + 6 * getGrain(index, inward + 2);
      const tone = isComing || along < length * lane.progress ? 'deep' : 'shallow';
      cuts[tone].push(createLaneCut(lane, strip, along, edge, inward * (Math.PI / 4), cut));
    }

    const tooth = isComing ? TOOTH_COMING : TOOTH;
    for (let index = 0; index * tooth.gap < length; index += 1) {
      const along = index * tooth.gap + 4 * getGrain(index, inward + 5);
      const tone = isComing ? 'ember' : along < length * lane.progress ? 'deep' : 'shallow';
      cuts[tone].push(createLaneCut(lane, strip, along, edge, -inward * TOOTH_ANGLE, tooth));
    }
  }
}

// Um talho da faixa: nasce na beira "across", a "along" pixels do começo, e abre "turn" radianos
// para o lado de "low" para "high" (negativo: para o outro)
function createLaneCut(
  lane: DangerLane,
  strip: LaneStrip,
  along: number,
  across: number,
  turn: number,
  { length, width }: { length: number; width: number },
): GroundCut {
  const ahead = Math.cos(turn) * lane.direction;
  const aside = Math.sin(turn);
  const angle = lane.isHorizontal ? Math.atan2(aside, ahead) : Math.atan2(ahead, aside);
  return {
    ...toLanePoint(lane, strip.start + lane.direction * along, across),
    angle,
    length,
    width,
  };
}

function toLanePoint({ isHorizontal }: DangerLane, along: number, across: number): Point {
  return isHorizontal ? { x: along, y: across } : { x: across, y: along };
}

// Para onde o perigo corre, em radianos
function getHeading({ isHorizontal, direction }: DangerLane): number {
  return isHorizontal ? (direction === 1 ? 0 : Math.PI) : (direction * Math.PI) / 2;
}

function isLaneComing({ isRunning, progress }: DangerLane): boolean {
  return isRunning || progress >= COMING_SHARE;
}
