/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/forestScreen.test.ts
 * O que faz: testa o que o mapa mostra nas viradas da mata (docs/expedicao-variada.md, parte 2):
 * a luz e o nome no respiro, a fila do Estouro numa faixa só, a névoa da Cerração por baixo do
 * que importa, a lama que não cobre árvore nem água, e a faixa e a Mula sem cabeça. As regras
 * das viradas são testadas em tests/forest.test.ts, e os sons, em tests/forestSounds.test.ts.
 *
 * Mapa:
 *   1. Montagem
 *   2. Respiro
 *   3. Estouro
 *   4. Cerração
 *   5. Atoleiro
 *   6. Mula sem cabeça
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createDrawMemory,
  drawExpedition,
  TILE_PX,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from '../src/components/expedition/mapRenderer';
import { FOREST_PALETTE } from '../src/components/expedition/mapPalette';
import type { DrawMemory } from '../src/components/expedition/mapRenderer';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import { readSceneFrame, selectExpeditionMapView } from '../src/store/expeditionSelectors';
import type { SceneEnemyFrame, SceneFrame } from '../src/store/expeditionSelectors';
import type { SceneForestFrame, SceneMuleFrame } from '../src/store/forestSelectors';
import type { SceneChargeFrame } from '../src/store/threatSelectors';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';
import { createFakeCanvas, FakePath2D } from './fakeCanvas';
import type { CanvasRecord, DrawnPath } from './fakeCanvas';

// =============================================================================
// =============================================================================
// M O N T A G E M

const MAP_ID = 'beira-da-mata';

// Uma expedição de verdade na Beira
function createSnapshot(): GameSnapshot {
  const scene = createExpeditionScene(
    {
      mapId: MAP_ID,
      fighters: [{ encantadoId: 'saci', maxHp: 100, damage: 10 }],
      trailTargets: [],
      bondFootprints: false,
      trailChance: 1,
      modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    },
    createSeededRandom(1),
  );
  const expedition = { mapId: MAP_ID, encantadoId: 'saci', team: ['saci'], loot: [], trails: {} };
  return { expeditionScene: scene, expedition } as unknown as GameSnapshot;
}

// Um quadro sem visagens, com a personagem perto do canto: a câmera fica em 0 e 0
function createFrame(changes: Partial<SceneFrame> = {}): SceneFrame {
  const frame = readSceneFrame(createSnapshot());
  if (frame === null) {
    throw new Error('Deveria haver quadro.');
  }
  return { ...frame, playerX: 9.5, playerY: 5.5, enemies: [], footprints: [], ...changes };
}

function createForest(changes: Partial<SceneForestFrame>): SceneForestFrame {
  const calm = createFrame().forest;
  return { ...calm, ...changes };
}

// Desenha um quadro num canvas de mentira. A mesma memória liga quadros seguidos.
function draw(frame: SceneFrame, memory: DrawMemory = createDrawMemory()): CanvasRecord {
  const map = selectExpeditionMapView(createSnapshot());
  if (map === null) {
    throw new Error('Deveria haver mapa.');
  }
  const { context, record } = createFakeCanvas();
  drawExpedition(context, map, frame, [], false, memory);
  return record;
}

// O retângulo em volta de um caminho, em pixels
function getBox({ points }: DrawnPath) {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
}

// Página de mentira, para as camadas de fora (chão, névoa e carimbos) existirem
function stubPage(): void {
  const createElement = () => {
    const { context } = createFakeCanvas();
    return { width: 0, height: 0, getContext: () => context };
  };
  vi.stubGlobal('document', { createElement });
  vi.stubGlobal('Path2D', FakePath2D);
}

afterEach(() => {
  vi.unstubAllGlobals();
});


// =============================================================================
// =============================================================================
// R E S P I R O

describe('respiro', () => {
  const breath = createForest({
    phase: 'breath',
    turnId: 'estouro',
    turnName: 'Estouro',
    secondsLeft: 6,
  });

  // Os textos e os blocos do tamanho da tela em cada momento do respiro, em segundos
  function playBreath(moments: number[]) {
    const memory = createDrawMemory();
    return moments.map((seconds) => {
      const forest = { ...breath, secondsLeft: 6 - seconds };
      return draw(createFrame({ secondsLeft: 260 - seconds, forest }), memory);
    });
  }

  it('o nome da virada aparece por uns 2 segundos e some', () => {
    const shown = playBreath([0, 0.5, 1.5, 2.5, 4]).map(({ texts }) => texts.includes('Estouro'));
    expect(shown).toEqual([true, true, true, false, false]);
  });

  it('o nome não cobre quem está em campo, e não troca de lugar no meio', () => {
    const findTitle = (playerRows: number[]) => {
      const memory = createDrawMemory();
      return playerRows.map((playerY, index) => {
        const forest = { ...breath, secondsLeft: 6 - index * 0.4 };
        const { texts, steps } = draw(
          createFrame({ playerY, secondsLeft: 260 - index * 0.4, forest }),
          memory,
        );
        const written = steps.filter((step) => step.kind === 'text');
        return written[texts.indexOf('Estouro')]?.y ?? 0;
      });
    };
    const [top] = findTitle([5.5]);
    const low = findTitle([2, 3.5, 5.5]);

    expect(top).toBeLessThan(VIEW_HEIGHT_PX / 3);
    expect(low[0]).toBeGreaterThan(VIEW_HEIGHT_PX / 2);
    expect(new Set(low).size).toBe(1);
  });

  it('a luz do mapa baixa enquanto a mata está calada, e volta quando a virada chega', () => {
    // O primeiro bloco do quadro é o fundo do mapa. A luz é outro bloco do tamanho da tela.
    const countCovers = ({ steps }: CanvasRecord) =>
      steps.filter((step) => step.kind === 'rect' && step.x === 0 && step.y === 0).length;
    const calm = countCovers(draw(createFrame()));
    const [dark] = playBreath([3]);
    const turn = draw(createFrame({ forest: { ...breath, phase: 'turn', secondsLeft: 20 } }));

    expect(dark && countCovers(dark)).toBe(calm + 1);
    expect(countCovers(turn)).toBe(calm);
  });

  it('virada sem figura própria no título não quebra: fica só o nome', () => {
    const forest = { ...breath, turnId: 'virada-nova', turnName: 'Virada nova' } as never;
    expect(draw(createFrame({ forest })).texts).toContain('Virada nova');
  });
});


// =============================================================================
// =============================================================================
// E S T O U R O

// Uma investida da direita para a esquerda, na linha pedida, até a coluna "toX"
function createCharge(row: number, changes: Partial<SceneChargeFrame> = {}): SceneChargeFrame {
  return {
    uid: row,
    isBoss: false,
    fromX: 18.5,
    fromY: row + 0.5,
    toX: 4.5,
    toY: row + 0.5,
    isDashing: false,
    progress: 0.4,
    isComing: false,
    ...changes,
  };
}

function drawCharges(charges: SceneChargeFrame[], turnId: SceneForestFrame['turnId']) {
  const forest = createForest({ phase: 'turn', turnId, turnName: '', secondsLeft: 19 });
  const { threats } = createFrame();
  return draw(createFrame({ forest, threats: { ...threats, charges } }));
}

const INKS = FOREST_PALETTE.danger;

// As faixas são chão pisado. O caminho de uma investida é só risco, sem chão por baixo.
const isTrodden = ({ color }: DrawnPath) => color === INKS.tint || color === INKS.filled;

// Se há risco de perigo em volta do meio de uma linha do mapa, fora das faixas
function hasPathOnRow({ areas }: CanvasRecord, row: number): boolean {
  const cuts = areas.filter(({ color }) => color === INKS.shallow || color === INKS.deep);
  return cuts.some(({ points }) =>
    points.some(({ y }) => Math.abs(y / TILE_PX - (row + 0.5)) < 0.3),
  );
}

// As faixas de perigo no chão: a inteira e, no aviso, a parte que já encheu
function listLanes({ areas }: CanvasRecord): DrawnPath[] {
  return areas.filter(isTrodden);
}

describe('Estouro', () => {
  const rows = [2, 3, 4, 5, 6, 7, 8];

  it('a fila vira uma faixa só, do tamanho dela, e não uma linha por Vulto', () => {
    const record = drawCharges(rows.map((row) => createCharge(row)), 'estouro');
    const [lane] = listLanes(record);

    expect(listLanes(record).every(({ points }) => points.length >= 4)).toBe(true);
    expect(lane && getBox(lane)).toMatchObject({ left: 4.5 * TILE_PX, right: 18.5 * TILE_PX });
    expect(lane && getBox(lane).top).toBeCloseTo((2.5 - 0.6) * TILE_PX);
    expect(lane && getBox(lane).bottom).toBeCloseTo((8.5 + 0.6) * TILE_PX);
  });

  it('a faixa para na árvore: atrás dela, o chão fica livre', () => {
    const charges = rows.map((row) => createCharge(row, row === 5 ? { toX: 12.5 } : {}));
    const [lane] = listLanes(drawCharges(charges, 'estouro'));
    // Na linha da árvore, a beira da faixa é onde o Vulto para
    const corners = lane?.points.filter(({ x }) => Math.abs(x - 12.5 * TILE_PX) < 1e-6) ?? [];

    expect(corners.map(({ y }) => y / TILE_PX)).toEqual([5, 6]);
  });

  it('lugar vazio na fila separa a faixa em duas', () => {
    const charges = rows.filter((row) => row !== 5).map((row) => createCharge(row));
    const xs = listLanes(drawCharges(charges, 'estouro'))[0]?.points.map(({ y }) => y / TILE_PX);
    expect(xs?.some((y) => y > 5.2 && y < 5.8)).toBe(false);
  });

  it('com o mapa cheio, a fila de um Vulto só também ganha faixa', () => {
    expect(listLanes(drawCharges([createCharge(4)], 'estouro')).length).toBeGreaterThan(0);
  });

  it('investida fora do Estouro só risca o caminho dela, sem chão pisado', () => {
    const record = drawCharges([createCharge(3), createCharge(7)], 'mula');
    expect(listLanes(record)).toEqual([]);
    expect([3, 5, 7].map((row) => hasPathOnRow(record, row))).toEqual([true, false, true]);
  });

  it('no Estouro, quem mira a personagem não entra na faixa e tem o próprio caminho', () => {
    const aimed = createCharge(6, { toY: 9.2 }); // de lado
    const record = drawCharges([createCharge(2), createCharge(3), aimed], 'estouro');
    const [lane] = listLanes(record);

    expect(lane && getBox(lane).bottom).toBeLessThan(4.2 * TILE_PX);
    expect(hasPathOnRow(record, 7)).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// C E R R A Ç Ã O

describe('Cerração', () => {
  const spot = { x: 7.5, y: 7.5 };
  const mark = { uid: 1, enemyId: 'visagem-da-neblina', fromX: 13.5, fromY: 7.5, progress: 0.5 };
  const boss: SceneEnemyFrame = {
    uid: 9,
    enemyId: 'corpo-seco',
    name: 'Corpo-Seco',
    level: 9,
    x: 16.5,
    y: 9.5,
    hpFraction: 1,
    isSlowed: false,
    isConfused: false,
    isBurning: false,
    isBoss: true,
    isWarning: false,
    isFading: false,
  };

  function drawFoggy(fog: number, turnId: SceneForestFrame['turnId'] = 'cerracao') {
    const frame = createFrame();
    const forest = createForest({ phase: 'turn', turnId, turnName: '', secondsLeft: 10, fog });
    const threats = { ...frame.threats, reappearMarks: [{ ...mark, ...spot }] };
    return draw({ ...frame, enemies: [boss], forest, threats });
  }

  // Onde a névoa entra no quadro: ela é a única camada que passa das bordas da tela
  function findFog({ steps }: CanvasRecord): number {
    return steps.findIndex((step) => step.kind === 'image' && step.x < 0 && step.y < 0);
  }

  it('a névoa fica por baixo das marcas do chão, do Corpo-Seco e do painel', () => {
    stubPage();
    const record = drawFoggy(1);
    const fog = findFog(record);
    const markStep = record.steps.findLastIndex(
      (step) => step.kind === 'area' && Math.abs(step.x - spot.x * TILE_PX) < TILE_PX,
    );
    const nameStep = record.steps.findLastIndex((step) => step.kind === 'text');

    expect(fog).toBeGreaterThan(-1);
    expect(markStep).toBeGreaterThan(fog);
    expect(nameStep).toBeGreaterThan(fog);
    // O chefe é carimbado de novo por cima: a figura dele aparece depois da névoa
    const bossLeft = boss.x * TILE_PX;
    const isBoss = (step: { kind: string; x: number }) =>
      step.kind === 'image' && step.x > bossLeft - 2 * TILE_PX && step.x < bossLeft;
    expect(record.steps.findLastIndex(isBoss)).toBeGreaterThan(fog);
  });

  it('sem névoa, nada disso entra no quadro', () => {
    stubPage();
    expect(findFog(drawFoggy(0))).toBe(-1);
  });

  it('com todas sumindo juntas, ficam as marcas e saem as linhas até elas', () => {
    const isLink = ({ points }: DrawnPath) => points[0]?.x === mark.fromX * TILE_PX;
    expect(drawFoggy(1).lines.some(isLink)).toBe(false);
    expect(drawFoggy(0, 'atoleiro').lines.some(isLink)).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// A T O L E I R O

describe('Atoleiro', () => {
  it('a lama fica no chão: árvore e água encostadas nela aparecem por cima', () => {
    const map = selectExpeditionMapView(createSnapshot());
    const tree = { row: 0, column: 0 };
    map?.tiles.forEach((line, row) =>
      line.forEach((tileId, column) => {
        const hasGroundBelow = map.tiles[row + 1]?.[column] === 'grama';
        if (tileId === 'arvore' && row > 1 && column > 1 && row < 9 && hasGroundBelow) {
          Object.assign(tree, { row, column });
        }
      }),
    );
    expect(tree.row).toBeGreaterThan(0);

    const pool = { uid: 1, x: tree.column + 0.5, y: tree.row + 1.5, radius: 1.1 };
    const { steps } = draw(createFrame({ playerX: 5, playerY: 5, mudPools: [pool] }));
    const isAt = (step: { x: number; y: number }, column: number, row: number) =>
      Math.abs(step.x - column * TILE_PX) < 1e-6 && Math.abs(step.y - row * TILE_PX) < 1e-6;
    const mud = steps.findLastIndex((step) => step.kind === 'circle' && isAt(step, pool.x, pool.y));
    // O ladrilho é um bloco, ou a cópia do chão já pintado, quando há camada de fora
    const covered = (column: number, row: number) =>
      steps.findLastIndex((step) => /rect|image/.test(step.kind) && isAt(step, column, row));

    expect(mud).toBeGreaterThan(-1);
    expect(covered(tree.column, tree.row)).toBeGreaterThan(mud);
    expect(covered(tree.column, tree.row + 1)).toBeLessThan(mud); // o chão continua embaixo
  });
});


// =============================================================================
// =============================================================================
// M U L A   S E M   C A B E Ç A

describe('Mula sem cabeça', () => {
  const mule: SceneMuleFrame = {
    laneX: 0,
    laneY: 4,
    laneWidth: 32,
    laneHeight: 3,
    warnProgress: 0.25,
    isCrossing: false,
    isHorizontal: true,
    direction: 1,
    x: -1,
    y: 5.5,
    length: 2,
  };

  function drawLane(changes: Partial<SceneMuleFrame>): CanvasRecord {
    const forest = createForest({
      phase: 'turn',
      turnId: 'mula',
      turnName: 'Mula sem cabeça',
      secondsLeft: 15,
      mule: { ...mule, ...changes },
    });
    return draw(createFrame({ forest }));
  }

  // A parte cheia da faixa: a segunda área pintada
  const getFilled = (record: CanvasRecord) => {
    const filled = listLanes(record)[1];
    return filled && getBox(filled);
  };

  it('no aviso, a faixa atravessa a tela e enche do lado de onde ela vem', () => {
    const [lane] = listLanes(drawLane({}));
    const box = lane && getBox(lane);
    expect(box?.left).toBeLessThanOrEqual(0);
    expect(box?.right).toBeGreaterThanOrEqual(VIEW_WIDTH_PX);
    expect(box).toMatchObject({ top: 4 * TILE_PX, bottom: 7 * TILE_PX });

    const early = getFilled(drawLane({ warnProgress: 0.25 }));
    const late = getFilled(drawLane({ warnProgress: 0.75 }));
    expect(early?.left).toBeLessThanOrEqual(0);
    expect(late?.right).toBeGreaterThan((early?.right ?? 0) + VIEW_WIDTH_PX / 3);

    const back = getFilled(drawLane({ direction: -1 }));
    expect(back?.right).toBeGreaterThanOrEqual(VIEW_WIDTH_PX);
    expect(back?.left).toBeGreaterThan(VIEW_WIDTH_PX / 2);
  });

  it('na vertical, enche de cima ou de baixo', () => {
    const vertical = { isHorizontal: false, laneX: 8, laneY: 0, laneWidth: 3, laneHeight: 24 };
    const down = getFilled(drawLane({ ...vertical, x: 9.5, y: -1 }));
    const up = getFilled(drawLane({ ...vertical, x: 9.5, y: 25, direction: -1 }));
    expect(down).toMatchObject({ left: 8 * TILE_PX, right: 11 * TILE_PX });
    expect(down?.bottom).toBeLessThan(VIEW_HEIGHT_PX / 2);
    expect(up?.top).toBeGreaterThan(VIEW_HEIGHT_PX / 2);
  });

  it('o "!" do lado de onde ela vem some quando ela sai correndo', () => {
    expect(drawLane({}).texts).toContain('!');
    expect(drawLane({ isCrossing: true, warnProgress: 1, x: 10 }).texts).not.toContain('!');
  });
});
