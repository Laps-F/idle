/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/groundMarks.ts
 * O que faz: risca no chão os avisos de perigo das visagens: o caminho de cada investida (Vulto e
 * Corpo-Seco) e a cova de onde cada Neblina que some vai sair. Decisão do CEO de 27/12/2026: o
 * aviso é marcado no chão, leve, por baixo de todas as figuras.
 *
 * Como se lê, igual em todos: aberto ainda mira, fechado já vem. No meio do aviso os talhos curtos
 * das beiras viram compridos e se encontram, e a Neblina abre os olhos. É a forma que avisa, e não
 * a cor: vale em cinza e com daltonismo. O único vermelho é o último par de talhos da investida
 * antes de quem joga. Ele fica sempre no trecho que aparece na tela, mesmo com a linha passando
 * dela, e para antes dos pés.
 *
 * A largura do caminho é a de verdade: a distância em que a visagem encosta.
 *
 * Mapa:
 *   1. Tipos e medidas
 *   2. Caminho de uma investida
 *   3. Investidas do quadro
 *   4. Cova da Neblina
 */

import type { SceneFrame } from '../../store/expeditionSelectors';
import { COMING_SHARE } from '../../store/threatSelectors';
import type { SceneChargeFrame, SceneReappearMark } from '../../store/threatSelectors';
import {
  getGrain,
  HUD_HEIGHT,
  PAPER_COLOR,
  strokeOutlined,
  TEAM_STRIP_HEIGHT,
  TILE_PX,
  toScreen,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from './drawingTools';
import { fillCuts } from './groundCuts';
import type { GroundCut, Point } from './groundCuts';
import type { Camera } from './mapGround';
import type { DangerInks } from './mapPalette';

// =============================================================================
// =============================================================================
// T I P O S   E   M E D I D A S

// Os talhos de um ou de vários avisos, separados por cor
export interface MarkCuts {
  shallow: GroundCut[];
  deep: GroundCut[];
  ember: GroundCut[];
}

// O caminho de um perigo que corre, em pixels da tela
export interface DangerPath {
  from: Point;
  angle: number; // para onde corre, em radianos
  length: number;
  half: number; // meia largura
  progress: number; // quanto do aviso já passou, de 0 a 1
  isComing: boolean;
  strength: number; // 1 na visagem, um pouco mais no chefe
  target: Point | null; // quem joga: o vermelho fica perto dela. Null: sem vermelho.
}

const REACH_PX = 0.6 * TILE_PX; // enemyContactRange, em src/data/balance.ts
const DIAGONAL = Math.PI / 4; // só o perigo risca em 45 graus

// Aberto: talhos curtos e muitos. Fechado: metade deles, do dobro do tamanho.
const OPEN_CUT = { gap: 28, length: 25, width: 5.6, start: 10 };
const CLOSED_CUT = { gap: 56, length: 45, width: 6.4, start: 14 };
const END_GAP_PX = 14; // o último par para antes do fim do caminho
const FEET_GAP_PX = 50; // e o vermelho, antes dos pés de quem joga

const BOSS_STRENGTH = 1.25;
const FIGURE_EDGE_PX = 24; // o caminho sai da beira da figura, e não do meio dela
const BOSS_EDGE_PX = 38;

// Investidas quase iguais viram um caminho só
const SAME_START_PX = 0.75 * TILE_PX;
const SAME_ANGLE = 0.24;
const SAME_LENGTH_PX = 0.6 * TILE_PX;

// A cova da Neblina
const PIT_RADIUS_PX = 0.55 * TILE_PX;
const PIT_FLATNESS = 0.68; // deitada no chão
const PIT_CORNERS = 20;
const PIT_FIRST_FILL = 0.3;

export function createMarkCuts(): MarkCuts {
  return { shallow: [], deep: [], ember: [] };
}

export function fillMarkCuts(
  context: CanvasRenderingContext2D,
  cuts: MarkCuts,
  inks: DangerInks,
): void {
  const weigh = (list: readonly GroundCut[]) =>
    inks.weight === 1 ? list : list.map((cut) => ({ ...cut, width: cut.width * inks.weight }));

  fillCuts(context, weigh(cuts.shallow), inks.shallow);
  fillCuts(context, weigh(cuts.deep), inks.deep);
  fillCuts(context, weigh(cuts.ember), inks.ember);
}


// =============================================================================
// =============================================================================
// C A M I N H O   D E   U M A   I N V E S T I D A

/**
 * Os talhos de um caminho: pares que saem das duas beiras e apontam para onde o perigo corre.
 *
 * @param path O caminho, em pixels da tela.
 * @param cuts Onde somar os talhos. É alterado.
 */
export function addPathCuts(path: DangerPath, cuts: MarkCuts): void {
  const { angle, length, half, isComing, strength } = path;
  const look = isComing ? CLOSED_CUT : OPEN_CUT;
  const pairs = Math.max(2, Math.round((length - 8) / look.gap));
  const at = (index: number): number =>
    length - END_GAP_PX - (pairs - index) * look.gap + look.start;
  const growth = isComing ? Math.sqrt(strength) : strength;
  const emberPair = isComing ? findEmberPair(path, pairs, at) : -1;

  for (let index = 0; index < pairs; index += 1) {
    const place = getPathPoint(path, at(index), 0);
    if (at(index) < 0 || !isNearView(place)) {
      continue;
    }

    for (const side of [-1, 1] as const) {
      const along = at(index) + 4 * getGrain(index, side + 9);
      const foot = getPathPoint(path, along, side * (half - 1 - 3 * getGrain(index, side + 5)));
      const cut: GroundCut = {
        ...foot,
        angle: angle - side * DIAGONAL,
        length: look.length * growth + 4 * getGrain(index, side),
        width: look.width * strength,
        bend: 2 * (getGrain(index, 3) - 0.5),
      };
      const isDeep = isComing || at(index) < length * path.progress;
      cuts[index === emberPair ? 'ember' : isDeep ? 'deep' : 'shallow'].push(cut);
    }
  }
}

// Um ponto do caminho: "along" para a frente e "across" para o lado
function getPathPoint({ from, angle }: DangerPath, along: number, across: number): Point {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return { x: from.x + along * cos - across * sin, y: from.y + along * sin + across * cos };
}

// O par vermelho: à vista, e o mais perto possível de quem joga sem chegar aos pés dela. A linha do
// Corpo-Seco pode acabar fora da tela, então o fim dela não serve. -1: nenhum está à vista.
function findEmberPair(path: DangerPath, pairs: number, at: (index: number) => number): number {
  if (path.target === null) {
    return -1;
  }

  const [toX, toY] = [path.target.x - path.from.x, path.target.y - path.from.y];
  const wanted = toX * Math.cos(path.angle) + toY * Math.sin(path.angle) - FEET_GAP_PX;
  let best = -1;

  for (let index = 0; index < pairs; index += 1) {
    const isCandidate = at(index) >= 0 && isInView(getPathPoint(path, at(index), 0));
    if (isCandidate && (best < 0 || at(index) <= wanted)) {
      best = index;
    }
  }
  return best;
}

// Se o ponto está na parte do mapa que nem o painel de cima nem a faixa de baixo cobrem
function isInView({ x, y }: Point): boolean {
  const margin = 20;
  return (
    x > margin &&
    x < VIEW_WIDTH_PX - margin &&
    y > HUD_HEIGHT + margin &&
    y < VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT - margin
  );
}

// Se vale a pena pintar: na tela, com folga para um talho que entra por ela
function isNearView({ x, y }: Point): boolean {
  const margin = 60;
  return x > -margin && x < VIEW_WIDTH_PX + margin && y > -margin && y < VIEW_HEIGHT_PX + margin;
}


// =============================================================================
// =============================================================================
// I N V E S T I D A S   D O   Q U A D R O

/**
 * Risca no chão o caminho de cada investida.
 *
 * @param charges As investidas. As da fila do Estouro têm a faixa (dangerLanes.ts): não as passe.
 * @param camera Canto da janela, em pixels do mapa.
 * @param target Quem está em campo, em pixels da tela.
 */
export function drawChargePaths(
  context: CanvasRenderingContext2D,
  charges: readonly SceneChargeFrame[],
  camera: Camera,
  target: Point,
  inks: DangerInks,
): void {
  const cuts = createMarkCuts();
  const paths = charges.map((charge) => toPath(charge, camera, target));
  mergeSamePaths(paths).forEach((path) => addPathCuts(path, cuts));
  fillMarkCuts(context, cuts, inks);
}

function toPath(charge: SceneChargeFrame, camera: Camera, target: Point): DangerPath {
  const from = { x: toScreen(charge.fromX, camera.left), y: toScreen(charge.fromY, camera.top) };
  const to = { x: toScreen(charge.toX, camera.left), y: toScreen(charge.toY, camera.top) };
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const full = Math.hypot(to.x - from.x, to.y - from.y);
  const edge = Math.min(charge.isBoss ? BOSS_EDGE_PX : FIGURE_EDGE_PX, full / 2);

  return {
    from: { x: from.x + Math.cos(angle) * edge, y: from.y + Math.sin(angle) * edge },
    angle,
    length: full - edge,
    half: REACH_PX,
    progress: charge.progress,
    isComing: charge.isComing,
    strength: charge.isBoss ? BOSS_STRENGTH : 1,
    target,
  };
}

// Vinte riscos no mesmo lugar são lama, e não aviso. Fica o que está mais perto de sair.
function mergeSamePaths(paths: readonly DangerPath[]): DangerPath[] {
  const kept: DangerPath[] = [];

  for (const path of [...paths].sort((one, other) => other.progress - one.progress)) {
    const isRepeated = kept.some((other) => {
      const turn = other.angle - path.angle;
      return (
        Math.hypot(other.from.x - path.from.x, other.from.y - path.from.y) < SAME_START_PX &&
        Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < SAME_ANGLE &&
        other.length >= path.length - SAME_LENGTH_PX
      );
    });
    if (!isRepeated) {
      kept.push(path);
    }
  }
  return kept;
}


// =============================================================================
// =============================================================================
// C O V A   D A   N E B L I N A

/**
 * A cova de onde cada Neblina que some vai sair, no ponto exato: uma roda de terra que enche, com
 * talhos em volta que chegam junto com ela e dois olhos fechados. Quando ela já vem, os talhos
 * encostam e dobram de tamanho, e os olhos abrem. Sem vermelho nenhum.
 */
export function drawReappearPits(
  context: CanvasRenderingContext2D,
  marks: readonly SceneReappearMark[],
  camera: Camera,
  inks: DangerInks,
): void {
  for (const mark of marks) {
    drawPit(context, toMarkPoint(mark, camera), mark.progress, mark.uid, inks);
  }
}

function toMarkPoint(mark: SceneReappearMark, camera: Camera): Point {
  return { x: toScreen(mark.x, camera.left), y: toScreen(mark.y, camera.top) };
}

function drawPit(
  context: CanvasRenderingContext2D,
  center: Point,
  progress: number,
  seed: number,
  inks: DangerInks,
): void {
  const isComing = progress >= COMING_SHARE;
  const count = isComing ? 8 : 11;
  const outer = PIT_RADIUS_PX + (isComing ? 27 : 19 + 20 * (1 - progress));
  const rays = Array.from({ length: count }, (_, index): GroundCut => {
    const angle = (index * 2 * Math.PI) / count + 0.1;
    const x = center.x + Math.cos(angle) * outer;
    const y = center.y + Math.sin(angle) * outer * PIT_FLATNESS;
    const inward = Math.atan2(center.y - y, center.x - x);
    const width = (isComing ? 5 : 4) * inks.weight;
    return { x, y, angle: inward, length: isComing ? 24 : 15, width };
  });
  fillCuts(context, rays, isComing ? inks.deep : inks.shallow);

  fillPit(context, center, PIT_RADIUS_PX + 1.4, seed, inks.deep);
  fillPit(context, center, PIT_RADIUS_PX - 1.2, seed, inks.tint);
  const filled = isComing ? 0.72 : PIT_FIRST_FILL + 0.8 * progress;
  fillPit(context, center, PIT_RADIUS_PX * filled, seed, inks.deep);

  context.fillStyle = PAPER_COLOR;
  for (const side of [-8, 7]) {
    context.beginPath();
    context.ellipse(center.x + side, center.y - 1, 4.6, isComing ? 6.4 : 1.5, 0, 0, 2 * Math.PI);
    context.fill();
  }
}

// Uma roda torta, deitada no chão
function fillPit(
  context: CanvasRenderingContext2D,
  center: Point,
  radius: number,
  seed: number,
  color: string,
): void {
  context.beginPath();
  for (let index = 0; index < PIT_CORNERS; index += 1) {
    const angle = (index * 2 * Math.PI) / PIT_CORNERS;
    const reach = radius * (0.95 + 0.1 * getGrain(index, seed % 7));
    const x = center.x + reach * Math.cos(angle);
    const y = center.y + reach * Math.sin(angle) * PIT_FLATNESS;
    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

/**
 * O fio de cada Neblina que some até a beira da cova dela, para saber quem sai de onde.
 */
export function drawReappearThreads(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  camera: Camera,
): void {
  for (const mark of frame.threats.reappearMarks) {
    const from = { x: toScreen(mark.fromX, camera.left), y: toScreen(mark.fromY, camera.top) };
    const to = toMarkPoint(mark, camera);
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const share = distance > 0 ? Math.max(0, 1 - PIT_RADIUS_PX / distance) : 0;

    context.setLineDash([5, 6]);
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(from.x + (to.x - from.x) * share, from.y + (to.y - from.y) * share);
    strokeOutlined(context, PAPER_COLOR, 1.5);
    context.setLineDash([]);
  }
}
