/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/prizeScreen.test.ts
 * O que faz: testa o que o mapa mostra dos prêmios da mata e do golpe de cada encantado
 * (docs/expedicao-variada.md, partes 3 e 4): o toco com o prêmio à vista, a roda, o aro que
 * enche e a seta na borda; a Botija, o rastro e a seta dela; a cova da Neblina, que enche; e a
 * forma de cada golpe. As regras estão em tests/prizes.test.ts e tests/attacks.test.ts.
 *
 * Mapa:
 *   1. Montagem
 *   2. Tocos
 *   3. Botija
 *   4. Marca da Neblina, e o perigo por cima do prêmio
 *   5. Golpes
 *   6. Efeitos curtos
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HUD_HEIGHT } from '../src/components/expedition/drawingTools';
import { addEffects } from '../src/components/expedition/mapEffects';
import type { MapEffect } from '../src/components/expedition/mapEffects';
import { FOREST_PALETTE } from '../src/components/expedition/mapPalette';
import {
  createDrawMemory,
  drawExpedition,
  TILE_PX,
  VIEW_WIDTH_PX,
} from '../src/components/expedition/mapRenderer';
import {
  BLESSING_SHAPE,
  CAITITU_SHAPE,
  getShotShape,
  HEART_SHAPE,
  POT_SHAPE,
  SPARK_SHAPE,
  STUMP_SHAPE,
} from '../src/components/expedition/thingShapes';
import type { ThingShape } from '../src/components/expedition/thingShapes';
import { ENCANTADOS, FOREST_TURNS } from '../src/data';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import { readSceneFrame, selectExpeditionMapView } from '../src/store/expeditionSelectors';
import type {
  SceneEnemyFrame,
  SceneEventView,
  SceneFrame,
  SceneProjectileFrame,
} from '../src/store/expeditionSelectors';
import type { SceneForestFrame, SceneStumpFrame } from '../src/store/forestSelectors';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';
import { createFakeCanvas, FakePath2D } from './fakeCanvas';
import type { CanvasRecord, DrawnPath } from './fakeCanvas';

// =============================================================================
// =============================================================================
// M O N T A G E M

const MAP_ID = 'beira-da-mata';
const REACH = FOREST_TURNS.stumps.reach; // o raio de verdade: a roda tem de seguir o alcance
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
  return { ...calm, phase: 'turn', turnId: 'atoleiro', secondsLeft: 15, ...changes };
}

function createStump(changes: Partial<SceneStumpFrame> = {}): SceneStumpFrame {
  return { x: 6.5, y: 7.5, prize: 'cura', progress: 0, reach: REACH, isFilling: false, ...changes };
}

function draw(
  frame: SceneFrame,
  memory = createDrawMemory(),
  effects: MapEffect[] = [],
): CanvasRecord {
  const map = selectExpeditionMapView(createSnapshot());
  if (map === null) {
    throw new Error('Deveria haver mapa.');
  }
  const { context, record } = createFakeCanvas();
  drawExpedition(context, map, frame, effects, false, memory);
  return record;
}

// Onde uma coisa foi pintada: o centro, em pixels, e o tamanho. Lista vazia: não apareceu. Conta a
// última mancha do corpo dela: as outras se repetem no contorno.
function findThing(record: CanvasRecord, shape: ThingShape) {
  const filled = shape.parts.filter((part) => part.fill !== undefined);
  const main = filled.findLast((part) => part.isDetail !== true) ?? filled[0];
  return record.shapes
    .filter(({ path, color }) => path === main?.path && color === main.fill)
    .map(({ x, y, scale, alpha }) => ({ x, y: y - 60 * scale, size: 120 * scale, alpha }));
}

const drawStumps = (stumps: SceneStumpFrame[], changes: Partial<SceneFrame> = {}) =>
  draw(createFrame({ forest: createForest({ stumps }), ...changes }));

beforeEach(() => {
  vi.stubGlobal('Path2D', FakePath2D);
});

afterEach(() => {
  vi.unstubAllGlobals();
});


// =============================================================================
// =============================================================================
// T O C O S

describe('tocos', () => {
  it('cada um mostra o prêmio em cima: coração na cura, estrela na bênção', () => {
    const record = drawStumps([createStump(), createStump({ x: 13.5, y: 8.5, prize: 'bencao' })]);
    const [heart, ...otherHearts] = findThing(record, HEART_SHAPE);
    const [star, ...otherStars] = findThing(record, BLESSING_SHAPE);

    const stumps = findThing(record, STUMP_SHAPE).map(({ x }) => x);
    expect(stumps).toEqual([6.5 * TILE_PX, 13.5 * TILE_PX]);
    expect([otherHearts, otherStars]).toEqual([[], []]);
    expect(heart?.x).toBeCloseTo(6.5 * TILE_PX);
    expect(heart?.y).toBeLessThan(7.5 * TILE_PX - 20);
    expect(star?.x).toBeCloseTo(13.5 * TILE_PX);
  });

  // Os círculos em volta do toco com o raio exato do alcance
  const listWheels = (record: CanvasRecord) =>
    record.painted.filter(
      ({ x, radius }) =>
        Math.abs(x - 6.5 * TILE_PX) < 1e-6 && Math.abs(radius - REACH * TILE_PX) < 1,
    );

  it('a roda no chão tem o tamanho do alcance, é verde e não usa as cores do perigo', () => {
    const wheels = listWheels(drawStumps([createStump({ progress: 0.5 })]));
    const greens = wheels.filter(({ color }) => /141, 255, 176|8dffb0/.test(color));

    expect(greens.some(({ kind }) => kind === 'fill')).toBe(true);
    expect(wheels.filter(({ color }) => Object.values(INKS).includes(color))).toEqual([]);
  });

  it('o aro enche de 0 a 1 com o avanço', () => {
    const readRing = (progress: number) =>
      listWheels(drawStumps([createStump({ progress })])).filter(
        ({ kind, turn }) => kind === 'stroke' && turn < 1 && turn > 0,
      );
    expect(readRing(0)).toEqual([]);
    expect(readRing(0.25)[0]?.turn).toBeCloseTo(0.25);
    expect(readRing(0.75)[0]?.turn).toBeCloseTo(0.75);
  });

  it('enchendo, sobem faíscas e o prêmio sai de trás da personagem', () => {
    const on = { playerX: 6.5, playerY: 7.5 };
    const calm = drawStumps([createStump()], on);
    const filling = drawStumps([createStump({ progress: 0.5, isFilling: true })], on);
    const figureTop = 7.5 * TILE_PX - (1.1 * TILE_PX) / 2;

    expect(findThing(calm, SPARK_SHAPE)).toEqual([]);
    expect(findThing(filling, SPARK_SHAPE).length).toBeGreaterThan(3);
    expect(findThing(filling, HEART_SHAPE)[0]?.y).toBeLessThan(figureTop);
  });

  it('o painel de cima não esconde o prêmio de um toco no alto da tela', () => {
    const [heart] = findThing(drawStumps([createStump({ y: 1.4, progress: 0.9 })]), HEART_SHAPE);
    expect((heart?.y ?? 0) - (heart?.size ?? 0) / 2).toBeGreaterThan(HUD_HEIGHT - 4);
  });

  it('toco que saiu por cima da tela não deixa o prêmio solto: só a medalha da borda', () => {
    const count = (y: number) => findThing(drawStumps([createStump({ y })]), HEART_SHAPE).length;
    expect(count(1.4)).toBe(1); // o do toco
    expect(count(0.5)).toBe(1); // o da medalha
    expect(count(-3)).toBe(1);
  });

  it('o prêmio fica por cima das visagens, e o toco, por baixo', () => {
    const enemy = createEnemy({ x: 6.5, y: 7.5 });
    const { shapes } = drawStumps([createStump()], { enemies: [enemy] });
    const colors = shapes.map(({ color }) => color);
    const vulto = colors.lastIndexOf('#43305f');
    const paths = shapes.map(({ path }) => path);

    expect(vulto).toBeGreaterThan(-1);
    expect(paths.indexOf(HEART_SHAPE.parts[0]?.path ?? '')).toBeGreaterThan(vulto);
    expect(paths.lastIndexOf(STUMP_SHAPE.parts[0]?.path ?? '')).toBeLessThan(vulto);
  });

  it('na névoa, a roda volta por cima dela longe da personagem, e não perto', () => {
    const countFloors = (x: number, fog: number) => {
      const forest = createForest({ stumps: [createStump({ x })], fog, turnId: 'cerracao' });
      const { painted } = draw(createFrame({ forest }));
      const isFloor = /141, 255, 176/;
      return painted.filter(({ kind, color }) => kind === 'fill' && isFloor.test(color)).length;
    };
    expect(countFloors(1.5, 1)).toBe(2);
    expect(countFloors(1.5, 0)).toBe(1);
    expect(countFloors(8.5, 1)).toBe(1);
  });

  it('fora da tela, uma seta na borda leva o mesmo símbolo. Dentro, não há seta', () => {
    const away = findThing(drawStumps([createStump({ x: 26.5, y: 6 })]), HEART_SHAPE);
    const onEdge = away.filter(({ x }) => x > VIEW_WIDTH_PX - 2 * TILE_PX && x < VIEW_WIDTH_PX);
    expect(onEdge).toHaveLength(1);
    expect(onEdge[0]?.y).toBeGreaterThan(HUD_HEIGHT);
    expect(findThing(drawStumps([createStump()]), HEART_SHAPE)).toHaveLength(1);
  });

  it('apagado, some aos poucos e sem o prêmio, e não volta na partida seguinte', () => {
    const memory = createDrawMemory();
    const play = (secondsLeft: number, stumps: SceneStumpFrame[]) =>
      draw(createFrame({ secondsLeft, forest: createForest({ stumps }) }), memory);

    play(200, [createStump()]);
    const [first] = findThing(play(199.99, []), STUMP_SHAPE);
    const fading = play(199.7, []);
    expect(findThing(fading, STUMP_SHAPE)[0]?.alpha).toBeLessThan(first?.alpha ?? 0);
    expect(findThing(fading, HEART_SHAPE)).toEqual([]);
    expect(findThing(play(199, []), STUMP_SHAPE)).toEqual([]);

    play(198, [createStump()]);
    expect(findThing(play(300, []), STUMP_SHAPE)).toEqual([]);
  });
});


// =============================================================================
// =============================================================================
// B O T I J A

describe('Botija', () => {
  // Quadros seguidos, um a cada 0,1 s, com a luz em cada ponto (ou null: já não está lá)
  function chase(places: ({ x: number; y: number } | null)[]) {
    const memory = createDrawMemory();
    return places.map((botija, index) => {
      const forest = createForest({ turnId: 'botija', botija });
      return draw(createFrame({ secondsLeft: 200 - index * 0.1, forest }), memory);
    });
  }

  it('aparece com o pote e deixa um rastro de faíscas por onde passou', () => {
    const frames = chase([0, 1, 2, 3, 4].map((step) => ({ x: 6.5 + step * 0.32, y: 7.5 })));
    const last = frames.at(-1);
    const pots = frames.map((record) => findThing(record, POT_SHAPE)[0]?.x);
    const sparks = last === undefined ? [] : findThing(last, SPARK_SHAPE);

    expect(pots[0]).toBeCloseTo(6.5 * TILE_PX);
    expect(pots[4]).toBeCloseTo((6.5 + 1.28) * TILE_PX);
    expect(sparks.length).toBeGreaterThanOrEqual(4);
    expect(Math.min(...sparks.map(({ x }) => x))).toBeLessThan(7 * TILE_PX);
  });

  it('fora da tela, a seta na borda leva o pote', () => {
    const [record] = chase([{ x: 27.5, y: 6 }]);
    const pots = record === undefined ? [] : findThing(record, POT_SHAPE);
    expect(pots.filter(({ x }) => x < VIEW_WIDTH_PX)).toHaveLength(1);
  });

  it('pega ou perdida, a luz se apaga aos poucos', () => {
    const spot = { x: 6.5, y: 7.5 };
    const frames = chase([spot, null, null, null, ...Array.from({ length: 8 }, () => null)]);
    const alphas = frames.map((record) => findThing(record, POT_SHAPE)[0]?.alpha ?? 0);
    expect(alphas[1]).toBeGreaterThan(alphas[3] ?? 0);
    expect(alphas[3]).toBeGreaterThan(0);
    expect(alphas.at(-1)).toBe(0);
  });
});


// =============================================================================
// =============================================================================
// M A R C A   D A   N E B L I N A

function createEnemy(changes: Partial<SceneEnemyFrame> = {}): SceneEnemyFrame {
  return {
    uid: 1,
    enemyId: 'vulto-da-capoeira',
    name: 'Vulto da Capoeira',
    level: 7,
    x: 8.5,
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

describe('marca da Neblina', () => {
  // A mesma marca na Neblina comum e na Cerração
  function drawMark(progress: number, turnId: SceneForestFrame['turnId'] = null): CanvasRecord {
    const frame = createFrame();
    const mark = { uid: 1, enemyId: 'visagem-da-neblina', fromX: 13.5, fromY: 7.5, progress };
    const threats = { ...frame.threats, reappearMarks: [{ ...mark, x: 6.5, y: 7.5 }] };
    const forest = turnId === null ? frame.forest : createForest({ turnId });
    return draw({ ...frame, threats, forest });
  }
  // As três rodas da cova: a beira, o fundo claro e a terra que enche
  const listPit = ({ areas }: CanvasRecord) => areas.filter(({ points }) => points.length === 20);
  const getReach = (area: DrawnPath | undefined) =>
    Math.max(0, ...(area?.points ?? []).map(({ x }) => Math.abs(x - 6.5 * TILE_PX)));

  it.each([null, 'cerracao'] as const)('a terra enche com o aviso (virada: %s)', (turnId) => {
    const [, , early] = listPit(drawMark(0.1, turnId));
    const [edge, , late] = listPit(drawMark(0.45, turnId));
    expect(getReach(late)).toBeGreaterThan(1.5 * getReach(early));
    expect(getReach(late)).toBeLessThan(getReach(edge));
    expect(getReach(edge)).toBeLessThanOrEqual(0.65 * TILE_PX);
  });

  // Mudou de propósito em 28/12/2026: era um disco vermelho com beira amarela, por cima das figuras
  it('já vindo, muda de forma, e não de cor: os talhos crescem, e não há vermelho', () => {
    const getRays = (progress: number) => {
      const [rays] = drawMark(progress).areas.filter(({ points }) => points.length > 60);
      const [root, ...rest] = rays?.points.slice(0, 10) ?? [];
      const { x: rootX, y: rootY } = root ?? { x: 0, y: 0 };
      return Math.max(0, ...rest.map(({ x, y }) => Math.hypot(x - rootX, y - rootY)));
    };
    expect(getRays(0.6)).toBeGreaterThan(1.4 * getRays(0.4));

    const colors = drawMark(0.9).areas.map(({ color }) => color);
    expect(colors).toContain(INKS.deep);
    expect(colors).not.toContain(INKS.ember);
  });
});

describe('perigo por cima do prêmio', () => {
  const spot = { x: 6.5, y: 7.5 };
  const { threats } = createFrame();
  const mark = { uid: 1, enemyId: 'visagem-da-neblina', fromX: 13.5, fromY: 7.5, progress: 0.8 };
  const prizes: [string, Partial<SceneForestFrame>][] = [
    ['toco', { stumps: [createStump()] }],
    ['toco na névoa', { stumps: [createStump()], turnId: 'cerracao', fog: 1 }],
    ['Botija', { botija: spot, turnId: 'botija' }],
  ];

  it.each(prizes)('a marca da Neblina aparece inteira em cima de: %s', (_, changes) => {
    const marked = { ...threats, reappearMarks: [{ ...mark, ...spot }] };
    const frame = createFrame({ threats: marked, forest: createForest(changes) });
    const { painted, steps } = draw(frame);
    const good = /141, 255, 176|8dffb0|255, 216, 77/;
    expect(painted.some(({ color }) => good.test(color))).toBe(true);

    // A cova é a última coisa pintada no chão ali: nem o prêmio, que é uma forma, passa por cima
    const pit = steps.findLastIndex(
      ({ kind, x, color }) =>
        kind === 'area' && color === INKS.deep && Math.abs(x - spot.x * TILE_PX) < TILE_PX,
    );
    const prize = steps.findLastIndex(
      ({ kind, x, y }) =>
        /shape|circle/.test(kind) &&
        Math.abs(x - spot.x * TILE_PX) < TILE_PX &&
        Math.abs(y - spot.y * TILE_PX) < 1.6 * TILE_PX,
    );
    expect(prize).toBeGreaterThan(-1);
    expect(pit).toBeGreaterThan(prize);
  });

  it('a faixa da Mula passa por cima da roda do toco', () => {
    const lane = { laneX: 0, laneY: 6, laneWidth: 32, laneHeight: 3, warnProgress: 0.5 };
    const run = { isCrossing: false, isHorizontal: true, direction: 1 as const, x: -1, y: 7.5 };
    const forest = createForest({ stumps: [createStump()], mule: { ...lane, ...run, length: 2 } });
    const { steps } = draw(createFrame({ forest }));
    const wheel = steps.findIndex((step) => step.kind === 'circle' && step.x === 6.5 * TILE_PX);
    const trodden = steps.findIndex(({ kind, color }) => kind === 'area' && color === INKS.tint);

    expect(wheel).toBeGreaterThan(-1);
    expect(trodden).toBeGreaterThan(wheel);
  });
});


// =============================================================================
// =============================================================================
// G O L P E S

describe('golpe de cada encantado', () => {
  const ids = ENCANTADOS.map(({ id }) => id);

  function createShot(changes: Partial<SceneProjectileFrame> = {}): SceneProjectileFrame {
    const place = { x: 11.5, y: 5.5 };
    return { uid: 1, isSpecial: false, isExtra: false, ownerId: 'iara', ...place, ...changes };
  }
  const drawShots = (projectiles: SceneProjectileFrame[]) => draw(createFrame({ projectiles }));
  const getShape = (id: string) => getShotShape(id) ?? STUMP_SHAPE;

  it('todo encantado tem o próprio, com forma e cor diferentes', () => {
    expect(ids.filter((id) => getShotShape(id) === null)).toEqual([]);
    expect(new Set(ids.map((id) => getShotShape(id)?.color)).size).toBe(ids.length);
    expect(new Set(ids.map((id) => getShotShape(id)?.parts[0]?.path)).size).toBe(ids.length);
  });

  it('o tiro tem a forma de quem atirou, e não a de quem está em campo agora', () => {
    const record = drawShots([createShot({ ownerId: 'iara' })]); // em campo: Saci
    expect(findThing(record, getShape('iara')).length).toBeGreaterThan(0);
    expect(findThing(record, getShape('saci'))).toEqual([]);
  });

  it('o extra é menor que o golpe principal', () => {
    const getSize = (isExtra: boolean) => {
      const record = drawShots([createShot({ ownerId: 'curupira', isExtra })]);
      const shots = findThing(record, getShape('curupira'));
      return Math.max(...shots.map(({ size }) => size));
    };
    expect(getSize(true)).toBeLessThan(0.75 * getSize(false));
  });

  it('o especial continua a bola azul, e golpe sem desenho não quebra', () => {
    const special = drawShots([createShot({ isSpecial: true })]);
    const unknown = drawShots([createShot({ ownerId: 'encantado-novo' })]);
    expect(findThing(special, getShape('iara'))).toEqual([]);
    expect(special.painted.some(({ color }) => color === '#8fd3ff')).toBe(true);
    expect(unknown.painted.some(({ color }) => color === '#e8b93a')).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// E F E I T O S   C U R T O S

describe('efeitos curtos', () => {
  const at = { x: 6.5, y: 7.5 };

  // Desenha os efeitos de um evento, já com "age" segundos
  function show(event: SceneEventView, age = 0.1): CanvasRecord {
    const effects: MapEffect[] = [];
    addEffects(effects, [event]);
    effects.forEach((effect) => Object.assign(effect, { ageSeconds: age }));
    return draw(createFrame(), createDrawMemory(), effects);
  }

  it('Iara respinga em volta do alvo, até o alcance, com gotas', () => {
    const record = show({ type: 'splash', ...at, radius: 1.2, encantadoId: 'iara' }, 0.39);
    const drops = findThing(record, getShotShape('iara') ?? STUMP_SHAPE);
    const reach = drops.map(({ x, y }) => Math.hypot(x - at.x * TILE_PX, y - at.y * TILE_PX));
    expect(drops.length).toBeGreaterThanOrEqual(6);
    expect(Math.max(...reach)).toBeLessThanOrEqual(1.2 * TILE_PX + 1);
    expect(Math.min(...reach)).toBeGreaterThan(0.9 * TILE_PX);
  });

  it('o caititu da Caipora pula do alvo para a segunda visagem', () => {
    const event = { type: 'bounce', ...at, toX: 8.5, toY: 7.5, encantadoId: 'caipora' } as const;
    const places = [0, 0.16, 0.31].map((age) => findThing(show(event, age), CAITITU_SHAPE)[0]);
    expect(places[0]?.x).toBeCloseTo(6.5 * TILE_PX);
    expect(places[1]?.y).toBeLessThan(7.5 * TILE_PX - 10); // no meio do pulo, no ar
    expect(places[2]?.x).toBeGreaterThan(8.3 * TILE_PX);
  });

  it('o Boitatá deixa brasa no chão, por baixo das visagens', () => {
    const effects: MapEffect[] = [];
    addEffects(effects, [{ type: 'ignite', ...at, encantadoId: 'boitata' }]);
    const { painted, steps } = draw(
      createFrame({ enemies: [createEnemy(at)] }),
      createDrawMemory(),
      effects,
    );
    const ember = steps.findIndex((step) => step.kind === 'circle' && step.x === 6.5 * TILE_PX);
    const enemy = steps.findIndex((step) => step.kind === 'shape' && step.x === 6.5 * TILE_PX);
    expect(painted.some(({ color }) => color === '#ff7a1a')).toBe(true);
    expect(ember).toBeGreaterThan(-1);
    expect(enemy).toBeGreaterThan(ember);
  });

  it('número de dano, só no golpe principal', () => {
    const hit = { type: 'hit', ...at, damage: 25, isCrit: false };
    expect(show(hit as SceneEventView).texts).toContain('25');
    expect(show({ ...hit, damage: 10, isExtra: true } as SceneEventView).texts).not.toContain('10');
    expect(show({ ...hit, isExtra: false } as SceneEventView).texts).toContain('25');
  });

  it('toco pago e Botija pega brilham, com o símbolo do prêmio', () => {
    const heart = show({ type: 'stumpPaid', ...at, prize: 'cura' });
    const star = show({ type: 'stumpPaid', ...at, prize: 'bencao' });
    const pot = show({ type: 'botijaCaught', ...at });

    const paid = [[heart, HEART_SHAPE], [star, BLESSING_SHAPE], [pot, POT_SHAPE]] as const;
    for (const [record, shape] of paid) {
      expect(findThing(record, shape)).toHaveLength(1);
      expect(findThing(record, SPARK_SHAPE).length).toBeGreaterThan(8);
    }
  });

  it('toco apagado e Botija perdida somem quietos: nenhum brilho', () => {
    const effects: MapEffect[] = [];
    addEffects(effects, [
      { type: 'stumpFaded', ...at, prize: 'cura' },
      { type: 'botijaLost', ...at },
    ]);
    expect(effects).toEqual([]);
  });

  it('na luta cheia, os efeitos de golpe têm teto, e os números ficam', () => {
    const effects: MapEffect[] = [];
    const events = Array.from({ length: 60 }, (_, index): SceneEventView[] => [
      { type: 'splash', x: index, y: 1, radius: 1.2, encantadoId: 'iara' },
      { type: 'hurt', x: index, y: 1, damage: 3 },
    ]).flat();
    addEffects(effects, events);
    const splashes = effects.filter(({ look }) => look.kind === 'splash');
    expect(splashes.length).toBeLessThanOrEqual(12);
    expect(splashes.at(-1)?.x).toBe(59); // saem os mais velhos
    expect(effects.length - splashes.length).toBe(60);
  });
});
