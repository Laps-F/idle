/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/navigation.ts
 * O que faz: a navegação do robô pelo mapa da expedição. Monta a grade de
 * ladrilhos onde dá para andar e, para cada alvo, um "mapa de distâncias": a
 * distância andando (contornando árvore e água) de cada ladrilho até o alvo.
 * Descer esse mapa leva sempre ao alvo, sem ficar preso atrás de obstáculo,
 * que era o defeito do robô antigo (ele andava em linha reta até a pegada).
 *
 * A passagem de volta conta como parede, a não ser quando o robô quer sair:
 * pisar nela termina a expedição.
 *
 * Mapa:
 *   1. Tipos
 *   2. Grade
 *   3. Mapa de distâncias
 *   4. Distância de um ponto qualquer
 */

import { getMapSize, getTileAt } from '../../src/domain/catalog';
import type { ExpeditionMapDef } from '../../src/domain/types';

// =============================================================================
// =============================================================================
// T I P O S

export interface NavGrid {
  map: ExpeditionMapDef;
  width: number;
  height: number;
  open: boolean[]; // por ladrilho (linha × largura + coluna): dá para pisar e não é a saída
  fieldCache: Map<string, Float64Array>; // mapas de distâncias já montados, por alvo
}

const DIAGONAL_COST = Math.SQRT2;

// Vizinhos: 4 retos e 4 diagonais
const NEIGHBORS: readonly { dx: number; dy: number }[] = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
  { dx: 1, dy: 1 },
  { dx: 1, dy: -1 },
  { dx: -1, dy: 1 },
  { dx: -1, dy: -1 },
];


// =============================================================================
// =============================================================================
// G R A D E

/**
 * Monta a grade do mapa. A passagem de volta fica fechada.
 *
 * @param map Mapa da expedição.
 * @returns Grade com cache de mapas de distâncias vazio.
 */
export function createNavGrid(map: ExpeditionMapDef): NavGrid {
  const { width, height } = getMapSize(map);
  const open: boolean[] = [];

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const tile = getTileAt(map, column, row);
      const isExit = column === map.exit.x && row === map.exit.y;
      open.push(tile !== null && !tile.isSolid && !isExit);
    }
  }

  return { map, width, height, open, fieldCache: new Map() };
}

// Dá para pisar neste ladrilho (fora do mapa: não)
export function isOpenTile(grid: NavGrid, column: number, row: number): boolean {
  if (column < 0 || row < 0 || column >= grid.width || row >= grid.height) {
    return false;
  }
  return grid.open[row * grid.width + column] === true;
}

// Ladrilho de um ponto
export function toTile(x: number, y: number): { column: number; row: number } {
  return { column: Math.floor(x), row: Math.floor(y) };
}

// Lista os ladrilhos abertos (centros), para testes e para o robô escolher lugares
export function listOpenTiles(grid: NavGrid): { column: number; row: number }[] {
  const tiles: { column: number; row: number }[] = [];

  for (let row = 0; row < grid.height; row += 1) {
    for (let column = 0; column < grid.width; column += 1) {
      if (isOpenTile(grid, column, row)) {
        tiles.push({ column, row });
      }
    }
  }
  return tiles;
}


// =============================================================================
// =============================================================================
// M A P A   D E   D I S T Â N C I A S

/**
 * Mapa de distâncias até um ladrilho alvo (Dijkstra com 8 vizinhos).
 *
 * Diagonal só passa se os dois ladrilhos retos do lado também estiverem
 * abertos, para não "cortar a quina" de uma árvore. O resultado fica guardado
 * na grade: o mapa não muda durante a expedição.
 *
 * @param grid Grade do mapa.
 * @param goal Ladrilho alvo. Pode ser a passagem de volta (para sair).
 * @returns Distância em ladrilhos de cada ladrilho até o alvo. Infinity onde não dá para
 *          chegar.
 */
export function getDistanceField(
  grid: NavGrid,
  goal: { column: number; row: number },
): Float64Array {
  const key = `${goal.column},${goal.row}`;
  const cached = grid.fieldCache.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const field = buildDistanceField(grid, goal);
  grid.fieldCache.set(key, field);
  return field;
}

function buildDistanceField(grid: NavGrid, goal: { column: number; row: number }): Float64Array {
  const { width, height } = grid;
  const field = new Float64Array(width * height).fill(Infinity);
  const isGoalInside =
    goal.column >= 0 && goal.row >= 0 && goal.column < width && goal.row < height;

  if (!isGoalInside) {
    return field;
  }

  // O alvo pode ser a passagem de volta, que a grade deixa fechada
  const isPassable = (column: number, row: number) =>
    isOpenTile(grid, column, row) || (column === goal.column && row === goal.row);
  const heap = new MinHeap();
  const start = goal.row * width + goal.column;
  field[start] = 0;
  heap.push(start, 0);

  while (heap.size > 0) {
    const current = heap.pop();
    const index = current.index;

    if (current.cost > (field[index] ?? Infinity)) {
      continue;
    }

    const column = index % width;
    const row = Math.floor(index / width);

    for (const { dx, dy } of NEIGHBORS) {
      const nextColumn = column + dx;
      const nextRow = row + dy;
      const isDiagonal = dx !== 0 && dy !== 0;

      if (!isPassable(nextColumn, nextRow)) {
        continue;
      }
      if (isDiagonal && (!isPassable(column + dx, row) || !isPassable(column, row + dy))) {
        continue;
      }

      const nextIndex = nextRow * width + nextColumn;
      const cost = current.cost + (isDiagonal ? DIAGONAL_COST : 1);

      if (cost < (field[nextIndex] ?? Infinity)) {
        field[nextIndex] = cost;
        heap.push(nextIndex, cost);
      }
    }
  }

  return field;
}


// =============================================================================
// =============================================================================
// D I S T Â N C I A   D E   U M   P O N T O   Q U A L Q U E R

/**
 * Distância andando de um ponto qualquer (não só de centro de ladrilho) até o
 * alvo do mapa de distâncias.
 *
 * Conta: o menor valor entre o ladrilho do ponto e os vizinhos alcançáveis
 * dele, somando a distância reta do ponto ao centro de cada um. Assim o valor
 * muda de forma contínua enquanto a personagem anda, e descer o valor é andar
 * na direção certa.
 *
 * @returns Distância em ladrilhos. Infinity fora da grade ou sem caminho.
 */
export function getPathDistance(grid: NavGrid, field: Float64Array, x: number, y: number): number {
  const { column, row } = toTile(x, y);
  let best = Infinity;

  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const nextColumn = column + dx;
      const nextRow = row + dy;
      const isDiagonal = dx !== 0 && dy !== 0;
      const isInside =
        nextColumn >= 0 && nextRow >= 0 && nextColumn < grid.width && nextRow < grid.height;

      if (!isInside) {
        continue;
      }
      const cutsCorner = !isOpenTile(grid, column + dx, row) || !isOpenTile(grid, column, row + dy);
      if (isDiagonal && cutsCorner) {
        continue;
      }

      const value = field[nextRow * grid.width + nextColumn] ?? Infinity;
      const gap = Math.hypot(x - (nextColumn + 0.5), y - (nextRow + 0.5));
      best = Math.min(best, value + gap);
    }
  }

  return best;
}


// =============================================================================
// =============================================================================
// F I L A   D E   P R I O R I D A D E

// Fila de prioridade simples (heap binário) para o Dijkstra
class MinHeap {
  private readonly items: { index: number; cost: number }[] = [];

  get size(): number {
    return this.items.length;
  }

  push(index: number, cost: number): void {
    this.items.push({ index, cost });
    let position = this.items.length - 1;

    while (position > 0) {
      const parent = Math.floor((position - 1) / 2);
      if (this.costAt(parent) <= cost) {
        break;
      }
      this.swap(parent, position);
      position = parent;
    }
  }

  pop(): { index: number; cost: number } {
    const top = this.items[0] ?? { index: -1, cost: Infinity };
    const last = this.items.pop();

    if (last !== undefined && this.items.length > 0) {
      this.items[0] = last;
      this.sinkFromTop();
    }
    return top;
  }

  private sinkFromTop(): void {
    let position = 0;

    for (;;) {
      const left = position * 2 + 1;
      const right = left + 1;
      let smallest = position;

      if (left < this.items.length && this.costAt(left) < this.costAt(smallest)) {
        smallest = left;
      }
      if (right < this.items.length && this.costAt(right) < this.costAt(smallest)) {
        smallest = right;
      }
      if (smallest === position) {
        return;
      }
      this.swap(smallest, position);
      position = smallest;
    }
  }

  private costAt(position: number): number {
    return this.items[position]?.cost ?? Infinity;
  }

  private swap(first: number, second: number): void {
    const a = this.items[first];
    const b = this.items[second];
    if (a !== undefined && b !== undefined) {
      this.items[first] = b;
      this.items[second] = a;
    }
  }
}
