/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/sceneGeometry.ts
 * O que faz: a geometria do mapa da expedição: pontos, distâncias, centro de
 * ladrilho, se um corpo cabe num lugar ou anda em linha reta sem encostar em árvore ou
 * água, quais ladrilhos estão livres, quais dá para alcançar andando e o pedaço do mapa
 * que a tela mostra.
 *
 * Quem usa: src/domain/expeditionScene.ts (personagem e visagens),
 * src/domain/expeditionProjectiles.ts (voo dos projéteis), src/domain/expeditionPaths.ts
 * (caminho das visagens) e as viradas da mata (src/domain/expeditionForest.ts e vizinhos).
 *
 * Coordenadas em ladrilhos: x conta da esquerda para a direita e y de cima para
 * baixo. O ladrilho (coluna, linha) vai de (coluna, linha) até (coluna + 1,
 * linha + 1), e o centro dele fica em (coluna + 0,5, linha + 0,5).
 *
 * Funções puras, sem estado.
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Ladrilhos livres
 *   3. Pontos e distâncias
 *   4. O que a tela mostra
 */

import { BALANCE } from '../data/balance';
import { FOREST_TURNS } from '../data/forestTurns';
import { getMapSize, getTileAt } from './catalog';
import type { ExpeditionMapDef, ExpeditionScene } from './types';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

// Folga para erro de arredondamento ao comparar tempos, distâncias e progressos
export const SCENE_EPSILON = 1e-9;

// Um ponto do mapa, em ladrilhos
export interface Point {
  x: number;
  y: number;
}


// =============================================================================
// =============================================================================
// L A D R I L H O S   L I V R E S

/**
 * Diz se um corpo redondo cabe num ponto do mapa sem encostar em árvore ou água.
 *
 * A conta é feita pelo quadrado em volta do corpo: os quatro cantos precisam
 * cair em ladrilhos que dá para pisar.
 *
 * @param map Mapa consultado.
 * @param x Centro do corpo, em ladrilhos.
 * @param y Centro do corpo, em ladrilhos.
 * @param radius Metade da largura do corpo. Padrão: bodyRadius de src/data/balance.ts.
 * @returns true se o ponto está livre. False fora do mapa ou com valor que não é número.
 */
export function isWalkablePosition(
  map: ExpeditionMapDef,
  x: number,
  y: number,
  radius: number = BALANCE.bodyRadius,
): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return false;
  }

  const corners: Point[] = [
    { x: x - radius, y: y - radius },
    { x: x + radius, y: y - radius },
    { x: x - radius, y: y + radius },
    { x: x + radius, y: y + radius },
  ];

  return corners.every((corner) => {
    const tile = getTileAt(map, Math.floor(corner.x), Math.floor(corner.y));
    return tile !== null && !tile.isSolid;
  });
}

/**
 * Diz se um corpo anda em linha reta de um ponto a outro sem encostar em árvore ou água. É a conta
 * exata do corpo inteiro (o quadrado de isWalkablePosition), e não só do centro.
 *
 * Para cada coluna que o corpo cruza, acha o trecho da reta em que ele está nela e confere as
 * linhas que ele ocupa nesse trecho.
 *
 * @param map Mapa consultado.
 * @param from Centro do corpo na partida.
 * @param to Centro do corpo na chegada.
 * @param radius Metade da largura do corpo. Padrão: bodyRadius de src/data/balance.ts.
 * @returns true se o caminho reto está livre, com as pontas.
 */
export function hasClearWalk(
  map: ExpeditionMapDef,
  from: Point,
  to: Point,
  radius: number = BALANCE.bodyRadius,
): boolean {
  const deltaX = to.x - from.x;
  const deltaY = to.y - from.y;
  const half = radius - SCENE_EPSILON; // encostar na beira do ladrilho não é entrar nele
  const firstColumn = Math.floor(Math.min(from.x, to.x) - half);
  const lastColumn = Math.floor(Math.max(from.x, to.x) + half);

  for (let column = firstColumn; column <= lastColumn; column += 1) {
    const enter = deltaX === 0 ? 0 : (column - half - from.x) / deltaX;
    const leave = deltaX === 0 ? 1 : (column + 1 + half - from.x) / deltaX;
    const start = from.y + deltaY * Math.max(0, Math.min(enter, leave));
    const end = from.y + deltaY * Math.min(1, Math.max(enter, leave));
    const lastRow = Math.floor(Math.max(start, end) + half);

    for (let row = Math.floor(Math.min(start, end) - half); row <= lastRow; row += 1) {
      if (getTileAt(map, column, row)?.isSolid !== false) {
        return false;
      }
    }
  }
  return true;
}

// Centro de todo ladrilho onde algo pode nascer: livre e fora da passagem de volta
export function listFreeTileCenters(map: ExpeditionMapDef): Point[] {
  const { width, height } = getMapSize(map);
  const spots: Point[] = [];

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const center = toTileCenter(column, row);
      const isExit = column === map.exit.x && row === map.exit.y;

      if (!isExit && isWalkablePosition(map, center.x, center.y)) {
        spots.push(center);
      }
    }
  }

  return spots;
}

// Vizinhos retos de um ladrilho
export const SIDES: readonly Point[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/**
 * Espalha a partir de um ladrilho, pelos quatro lados, contornando árvore e água (busca em
 * largura).
 *
 * @param map Mapa consultado.
 * @param from De onde se anda.
 * @param maxSteps Quantos ladrilhos dá para andar, no máximo. Infinity: até acabar o mapa.
 * @param canEnter Ladrilho livre em que também não se pisa responde false. Padrão: pisa em todos.
 * @returns Os centros por distância: na posição 0, o ladrilho do começo; na 1, os que ficam a um
 *          passo; e assim por diante. A última lista nunca vem vazia.
 */
export function spreadTiles(
  map: ExpeditionMapDef,
  from: Point,
  maxSteps: number,
  canEnter: (center: Point) => boolean = () => true,
): Point[][] {
  const start = toTileCenter(Math.floor(from.x), Math.floor(from.y));
  const seen = new Set([`${start.x},${start.y}`]);
  const rings: Point[][] = [[start]];

  for (let step = 0; step < maxSteps; step += 1) {
    const next: Point[] = [];

    for (const tile of rings[step] ?? []) {
      for (const side of SIDES) {
        const center = { x: tile.x + side.x, y: tile.y + side.y };
        const key = `${center.x},${center.y}`;

        if (!seen.has(key) && canEnter(center) && isWalkablePosition(map, center.x, center.y)) {
          seen.add(key);
          next.push(center);
        }
      }
    }
    if (next.length === 0) {
      break;
    }
    rings.push(next);
  }

  return rings;
}

/**
 * Ladrilhos livres a que dá para chegar andando, contornando árvore e água.
 *
 * A passagem de volta não conta nem serve de caminho: pisar nela acaba a expedição.
 *
 * @param map Mapa consultado.
 * @param from De onde se anda.
 * @param maxSteps Quantos ladrilhos dá para andar, no máximo.
 * @returns O centro de cada ladrilho, do mais perto para o mais longe, sem o do começo.
 */
export function listTilesInReach(map: ExpeditionMapDef, from: Point, maxSteps: number): Point[] {
  const isInside = (center: Point) => getExitDistance(map, center) >= 1;
  return spreadTiles(map, from, maxSteps, isInside).slice(1).flat();
}


// =============================================================================
// =============================================================================
// P O N T O S   E   D I S T Â N C I A S

// Posição da personagem como ponto
export function getPlayerPoint(scene: ExpeditionScene): Point {
  return { x: scene.playerX, y: scene.playerY };
}

// Centro de um ladrilho
export function toTileCenter(column: number, row: number): Point {
  return { x: column + 0.5, y: row + 0.5 };
}

// Distância em linha reta entre dois pontos
export function getDistance(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

// Distância de um ponto até o meio da passagem de volta para a clareira
export function getExitDistance(map: ExpeditionMapDef, point: Point): number {
  return getDistance(point, toTileCenter(map.exit.x, map.exit.y));
}

// Distância de um ponto até o trecho de reta entre "start" e "end"
export function getDistanceToSegment(point: Point, start: Point, end: Point): number {
  const segmentX = end.x - start.x;
  const segmentY = end.y - start.y;
  const lengthSquared = segmentX * segmentX + segmentY * segmentY;

  if (lengthSquared <= SCENE_EPSILON) {
    return getDistance(point, start);
  }

  const along = ((point.x - start.x) * segmentX + (point.y - start.y) * segmentY) / lengthSquared;
  const clamped = Math.max(0, Math.min(1, along));
  return getDistance(point, { x: start.x + clamped * segmentX, y: start.y + clamped * segmentY });
}


// =============================================================================
// =============================================================================
// O   Q U E   A   T E L A   M O S T R A

// Um retângulo do mapa, em ladrilhos
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * O pedaço do mapa que a tela mostra com a personagem num ponto: viewWidth por viewHeight
 * ladrilhos em volta dela, sem passar das bordas do mapa. É a mesma conta da câmera do canvas
 * (getCamera, em src/components/expedition/mapRenderer.ts).
 *
 * @param map Mapa da cena.
 * @param player Onde a personagem está.
 * @returns O retângulo. Mapa menor que a tela: o retângulo passa por igual dos dois lados.
 */
export function getViewRect(map: ExpeditionMapDef, player: Point): Rect {
  const { width, height } = getMapSize(map);
  const { viewWidth, viewHeight } = FOREST_TURNS;
  const left = clampView(player.x - viewWidth / 2, width, viewWidth);
  const top = clampView(player.y - viewHeight / 2, height, viewHeight);
  return { left, top, right: left + viewWidth, bottom: top + viewHeight };
}

// Um eixo da câmera, preso ao mapa
function clampView(wanted: number, mapSize: number, viewSize: number): number {
  return mapSize <= viewSize
    ? (mapSize - viewSize) / 2
    : Math.max(0, Math.min(wanted, mapSize - viewSize));
}

// O ponto está no retângulo, contando uma folga para fora dele
export function isInRect(point: Point, rect: Rect, margin = 0): boolean {
  return (
    point.x >= rect.left - margin &&
    point.x <= rect.right + margin &&
    point.y >= rect.top - margin &&
    point.y <= rect.bottom + margin
  );
}
