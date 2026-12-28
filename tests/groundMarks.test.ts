/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/groundMarks.test.ts
 * O que faz: testa os riscos de perigo no chão (src/components/expedition/groundMarks.ts) e o que
 * mudou no mapa junto com eles: aberto ainda mira, fechado já vem; o vermelho fica à vista, perto
 * de quem joga e antes dos pés dela; tudo por baixo das figuras; visagem sem barra de vida, com
 * talhos quando está quase caindo; crítico em tinta; vida baixa avisada; e o chão pintado uma vez
 * por folha.
 *
 * Mapa:
 *   1. Montagem
 *   2. Caminho da investida
 *   3. Visagens sem barra
 *   4. Crítico e vida baixa
 *   5. Chão
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  HUD_HEIGHT,
  INK_COLOR,
  PAPER_COLOR,
  VIEW_WIDTH_PX,
} from '../src/components/expedition/drawingTools';
import { getCreatureShape } from '../src/components/expedition/creatureShapes';
import { getCutCorners } from '../src/components/expedition/groundCuts';
import { addPathCuts, createMarkCuts } from '../src/components/expedition/groundMarks';
import type { DangerPath } from '../src/components/expedition/groundMarks';
import { addEffects } from '../src/components/expedition/mapEffects';
import type { MapEffect } from '../src/components/expedition/mapEffects';
import { drawGround } from '../src/components/expedition/mapGround';
import { DUEL_PALETTE, FOREST_PALETTE } from '../src/components/expedition/mapPalette';
import {
  createDrawMemory,
  drawExpedition,
  TILE_PX,
} from '../src/components/expedition/mapRenderer';
import { GATE_SHAPE, LOW_LIFE_SHAPE } from '../src/components/expedition/thingShapes';
import { ENCANTADOS, ENEMIES } from '../src/data';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import { readSceneFrame, selectExpeditionMapView } from '../src/store/expeditionSelectors';
import type { SceneEnemyFrame, SceneFrame } from '../src/store/expeditionSelectors';
import type { SceneChargeFrame } from '../src/store/threatSelectors';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';
import { createFakeCanvas, FakePath2D } from './fakeCanvas';
import type { CanvasRecord, DrawnPath, DrawnStep } from './fakeCanvas';

// =============================================================================
// =============================================================================
// M O N T A G E M

const MAP_ID = 'beira-da-mata';
const INKS = FOREST_PALETTE.danger;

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

function getMap() {
  const map = selectExpeditionMapView(createSnapshot());
  if (map === null) {
    throw new Error('Deveria haver mapa.');
  }
  return map;
}

// Um quadro sem visagens, com a personagem perto do canto: a câmera fica em 0 e 0
function createFrame(changes: Partial<SceneFrame> = {}): SceneFrame {
  const frame = readSceneFrame(createSnapshot());
  if (frame === null) {
    throw new Error('Deveria haver quadro.');
  }
  return { ...frame, playerX: 9.5, playerY: 5.5, enemies: [], footprints: [], ...changes };
}

function createEnemy(changes: Partial<SceneEnemyFrame> = {}): SceneEnemyFrame {
  return {
    uid: 1,
    enemyId: 'vulto-da-capoeira',
    name: 'Vulto da Capoeira',
    level: 7,
    x: 6.5,
    y: 7.5,
    hpFraction: 1,
    isSlowed: false,
    isConfused: false,
    isBurning: false,
    isBoss: false,
    isWarning: false,
    isFading: false,
    ...changes,
  };
}

function draw(frame: SceneFrame, effects: MapEffect[] = []): CanvasRecord {
  const { context, record } = createFakeCanvas();
  drawExpedition(context, getMap(), frame, effects, false, createDrawMemory());
  return record;
}

beforeEach(() => vi.stubGlobal('Path2D', FakePath2D));
afterEach(() => vi.unstubAllGlobals());


// =============================================================================
// =============================================================================
// C A M I N H O   D A   I N V E S T I D A

describe('caminho da investida', () => {
  const player = { x: 480, y: 300 };

  function cutPath(changes: Partial<DangerPath>) {
    const cuts = createMarkCuts();
    const path = { from: { x: 280, y: 300 }, angle: 0, length: 240, half: 29, progress: 0.3 };
    addPathCuts({ ...path, isComing: false, strength: 1, target: player, ...changes }, cuts);
    return cuts;
  }

  it('mirando, os talhos são curtos e deixam o meio livre. Já vindo, se encontram nele', () => {
    const reachMiddle = (changes: Partial<DangerPath>) => {
      const { shallow, deep, ember } = cutPath(changes);
      const corners = [...shallow, ...deep, ...ember].flatMap(getCutCorners);
      return Math.min(...corners.map(({ y }) => Math.abs(y - 300)));
    };
    expect(reachMiddle({})).toBeGreaterThan(4);
    expect(reachMiddle({ isComing: true, progress: 0.6 })).toBeLessThan(2);
  });

  it('a terra escurece da visagem para a frente, e só fica vermelha quando já vem', () => {
    const early = cutPath({ progress: 0.4 });
    expect(early.ember).toEqual([]);
    expect(Math.max(...early.deep.map(({ x }) => x))).toBeLessThan(
      Math.min(...early.shallow.map(({ x }) => x)) + 8,
    );
    expect(cutPath({ isComing: true }).shallow).toEqual([]);
  });

  it('o vermelho é um par só, antes dos pés de quem joga, e nunca em volta dela', () => {
    const { ember } = cutPath({ isComing: true });
    expect(ember).toHaveLength(2);
    for (const { x } of ember.flatMap(getCutCorners)) {
      expect(x).toBeLessThan(player.x);
      expect(x).toBeGreaterThan(player.x - 120);
    }
  });

  it('linha comprida que sai da tela: o vermelho continua à vista, perto de quem joga', () => {
    // 11 ladrilhos do Corpo-Seco: o fim da linha passa da beira direita
    const long = { from: { x: 560, y: 300 }, length: 11 * TILE_PX, isComing: true, strength: 1.25 };
    const [red] = cutPath(long).ember;
    expect(560 + long.length).toBeGreaterThan(VIEW_WIDTH_PX);
    expect(red?.x).toBeLessThan(VIEW_WIDTH_PX - 20);

    // Para cima, o painel de cima também não pode esconder
    const up = { ...long, from: { x: 480, y: 200 }, angle: -Math.PI / 2 };
    const [high] = cutPath({ ...up, target: { x: 480, y: 40 } }).ember;
    expect(high?.y).toBeGreaterThan(HUD_HEIGHT);
  });

  it('investidas quase iguais viram um caminho só, e as outras não', () => {
    const { threats } = createFrame();
    const charge = (uid: number, fromX: number, fromY: number): SceneChargeFrame => ({
      uid,
      isBoss: false,
      fromX,
      fromY,
      toX: 9.5,
      toY: 5.5,
      isDashing: false,
      progress: 0.3,
      isComing: false,
    });
    const countPoints = (charges: SceneChargeFrame[]) =>
      draw(createFrame({ threats: { ...threats, charges } }))
        .areas.filter(({ color }) => color === INKS.shallow || color === INKS.deep)
        .reduce((sum, { points }) => sum + points.length, 0);

    const one = countPoints([charge(1, 5.5, 5.5)]);
    expect(countPoints([charge(1, 5.5, 5.5), charge(2, 5.4, 5.6)])).toBe(one);
    expect(countPoints([charge(1, 5.5, 5.5), charge(2, 9.5, 9.5)])).toBeGreaterThan(1.5 * one);
  });

  it('fica por baixo de todas as figuras', () => {
    const { threats } = createFrame();
    const charge = { uid: 1, isBoss: false, fromX: 4.5, fromY: 7.5, toX: 9.5, toY: 7.5 };
    const charges = [{ ...charge, isDashing: false, progress: 0.8, isComing: true }];
    const enemies = [createEnemy({ x: 4.5, isWarning: true }), createEnemy({ uid: 2 })];
    const { steps } = draw(createFrame({ enemies, threats: { ...threats, charges } }));
    const inks: string[] = Object.values(INKS);
    const lastCut = steps.findLastIndex(
      ({ kind, color }) => kind === 'area' && inks.includes(color ?? ''),
    );
    // A porteira de volta também é forma, mas é do chão: vem antes de tudo
    const gate = GATE_SHAPE.parts.map(({ path }) => path);
    const isFigure = ({ kind, path }: DrawnStep) => kind === 'shape' && !gate.includes(path ?? '');
    const firstFigure = steps.findIndex(isFigure);
    expect(steps.findIndex(({ kind }) => kind === 'shape')).toBeLessThan(firstFigure);

    expect(lastCut).toBeGreaterThan(-1);
    expect(firstFigure).toBeGreaterThan(lastCut);
  });
});


// =============================================================================
// =============================================================================
// V I S A G E N S   S E M   B A R R A

describe('vida das visagens', () => {
  const commons = ENEMIES.filter(({ id }) => id !== 'corpo-seco');
  const isWound = (path: string, id: string) =>
    getCreatureShape(id).wounds?.includes(path) ?? false;

  it('visagem comum não tem barra, ferida ou não', () => {
    const countRects = (hpFraction: number) =>
      draw(createFrame({ enemies: [createEnemy({ hpFraction })] })).steps.filter(
        ({ kind, y }) => kind === 'rect' && y > HUD_HEIGHT && y < 7.5 * TILE_PX,
      ).length;
    const empty = draw(createFrame()).steps.filter(
      ({ kind, y }) => kind === 'rect' && y > HUD_HEIGHT && y < 7.5 * TILE_PX,
    ).length;
    expect(countRects(1)).toBe(empty);
    expect(countRects(0.2)).toBe(empty);
  });

  it.each(commons.map(({ id }) => id))('%s abre cinco talhos quando está quase caindo', (id) => {
    const count = (changes: Partial<SceneEnemyFrame>) =>
      new Set(
        draw(createFrame({ enemies: [createEnemy({ enemyId: id, ...changes })] }))
          .shapes.map(({ path }) => path)
          .filter((path) => isWound(path, id)),
      ).size;
    expect(count({ hpFraction: 0.41 })).toBe(0);
    expect(count({ hpFraction: 0.4 })).toBe(5);
    expect(count({ hpFraction: 0.4, isFading: true })).toBe(0);
  });

  it('talho nunca se abre em encantado', () => {
    expect(ENCANTADOS.filter(({ id }) => getCreatureShape(id).wounds !== undefined)).toEqual([]);
  });

  it('quem está mais embaixo passa na frente, na ordem que for', () => {
    const getOrder = (enemies: SceneEnemyFrame[]) =>
      draw(createFrame({ enemies })).shapes.map(({ y }) => y);
    const back = createEnemy({ uid: 1, y: 7 });
    const front = createEnemy({ uid: 2, y: 7.5 });
    expect(getOrder([front, back])).toEqual(getOrder([back, front]));
  });

  it('sinais iguais colados viram um', () => {
    const near = [6.5, 6.7, 9.5].map((x, uid) => createEnemy({ uid, x, isWarning: true }));
    const { texts } = draw(createFrame({ enemies: near }));
    expect(texts.filter((text) => text === '!')).toHaveLength(2);
  });
});


// =============================================================================
// =============================================================================
// C R Í T I C O   E   V I D A   B A I X A

describe('números e avisos', () => {
  it('o crítico é tinta num estouro de papel', () => {
    const effects: MapEffect[] = [];
    addEffects(effects, [{ type: 'hit', x: 6.5, y: 7.5, damage: 42, isCrit: true }]);
    const record = draw(createFrame(), effects);
    const isStar = ({ points }: DrawnPath) => points.length > 20;
    const burst = record.areas.find((area) => isStar(area) && area.color === PAPER_COLOR);
    const edge = record.lines.find((line) => isStar(line) && line.color === INK_COLOR);

    expect(record.texts).toContain('42!');
    expect(burst).toBeDefined();
    expect(edge).toBeDefined();
  });

  it('com vida baixa, um coração partido fica ao lado de quem está em campo', () => {
    const heart = LOW_LIFE_SHAPE.parts[1]?.path;
    const hasHeart = (hpFraction: number) =>
      draw(createFrame({ hpFraction })).shapes.some(({ path }) => path === heart);
    expect([1, 0.31, 0.3, 0.05, 0].map(hasHeart)).toEqual([false, false, true, true, false]);
  });
});


// =============================================================================
// =============================================================================
// C H Ã O

describe('chão de papel', () => {
  it('cada folha é pintada uma vez, e as duas ficam guardadas', () => {
    const createElement = vi.fn(() => {
      const { context } = createFakeCanvas();
      return { width: 0, height: 0, getContext: () => context };
    });
    vi.stubGlobal('document', { createElement });
    const map = { ...getMap() }; // mapa novo, para não achar o que outro teste pintou
    const { context, record } = createFakeCanvas();
    const camera = { left: 0, top: 0 };

    for (const palette of [FOREST_PALETTE, DUEL_PALETTE, FOREST_PALETTE, DUEL_PALETTE]) {
      drawGround(context, map, camera, TILE_PX, palette);
    }
    expect(createElement).toHaveBeenCalledTimes(2);
    expect(record.images[2]).toBe(record.images[0]);
    expect(record.images[1]).not.toBe(record.images[0]);
  });

  it('o vermelho só existe nos riscos de perigo', () => {
    for (const { danger, ...ground } of [FOREST_PALETTE, DUEL_PALETTE]) {
      const colors = Object.values(ground).filter((color) => color?.startsWith('#') === true);
      const isRed = (color: string | null) =>
        color !== null && parseInt(color.slice(1, 3), 16) > 1.6 * parseInt(color.slice(3, 5), 16);
      expect(isRed(danger.ember)).toBe(true);
      expect(colors.filter(isRed)).toEqual([]);
    }
  });
});
