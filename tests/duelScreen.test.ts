/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/duelScreen.test.ts
 * O que faz: testa o que a tela mostra do Duelo com o Corpo-Seco (src/store/duelSelectors.ts e
 * src/components/expedition/duelDrawing.ts): quanto falta para cada golpe, a roda e as raízes por
 * baixo das figuras, o vermelho só quando já vem, a linha que trava, o tonto, a vida dele na faixa
 * de cima, o aviso dos 10 segundos, a troca do chão e a conta dos golpes.
 *
 * Mapa:
 *   1. Montagem
 *   2. Leitura do Duelo
 *   3. Golpes no chão
 *   4. Tonto e faixa de cima
 *   5. Últimos 10 segundos
 *   6. Conta dos golpes
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DUEL_PALETTE, FOREST_PALETTE } from '../src/components/expedition/mapPalette';
import { toEffects } from '../src/components/expedition/mapEffects';
import {
  createDrawMemory,
  drawExpedition,
  TILE_PX,
} from '../src/components/expedition/mapRenderer';
import type { DrawMemory } from '../src/components/expedition/mapRenderer';
import { GATE_SHAPE } from '../src/components/expedition/thingShapes';
import { DUEL, ENEMY_BEHAVIORS } from '../src/data';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import type { ExpeditionScene, SceneDuel, SceneEnemy } from '../src/domain/types';
import { selectDuelTally } from '../src/store/duelSelectors';
import { readSceneFrame, selectExpeditionMapView } from '../src/store/expeditionSelectors';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';
import { createFakeCanvas, FakePath2D } from './fakeCanvas';
import type { CanvasRecord } from './fakeCanvas';

// =============================================================================
// =============================================================================
// M O N T A G E M

const MAP_ID = 'beira-da-mata';
const INKS = DUEL_PALETTE.danger;
const PLAYER = { x: 9.5, y: 5.5 }; // perto do canto: a câmera fica em 0 e 0
const BOSS = { x: 6.5, y: 5.5 };
const BONE = '#ead9ab';

const NO_BLOWS: SceneDuel['blows'] = {
  charge: { made: 0, hit: 0 },
  sweep: { made: 0, hit: 0 },
  arc: { made: 0, hit: 0 },
  roots: { made: 0, hit: 0 },
};

function createSnapshot(
  duelChanges: Partial<SceneDuel> = {},
  bossChanges: Partial<SceneEnemy> = {},
): GameSnapshot {
  const base = createExpeditionScene(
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
  const boss = createSceneEnemy(base, 'corpo-seco', BOSS, createSeededRandom(2), true);
  const duel: SceneDuel = {
    phase: 'fight',
    secondsLeft: 40,
    side: 1,
    fled: [],
    restSeconds: 1,
    chargesInRow: 0,
    isChargeLocked: false,
    sweep: null,
    roots: [],
    rootsToCome: 0,
    nextRootSeconds: 0,
    rootHits: 0,
    stunnedSeconds: 0,
    playerX: PLAYER.x,
    playerY: PLAYER.y,
    blows: NO_BLOWS,
    ...duelChanges,
  };
  const scene: ExpeditionScene = {
    ...base,
    playerX: PLAYER.x,
    playerY: PLAYER.y,
    footprints: [],
    bossState: 'present',
    enemies: [{ ...boss, ...bossChanges }],
    duel,
  };
  const expedition = { mapId: MAP_ID, encantadoId: 'saci', team: ['saci'], loot: [], trails: {} };
  return {
    expeditionScene: scene,
    expedition,
    lastDuelBlows: null,
  } as unknown as GameSnapshot;
}

function readFrame(...changes: Parameters<typeof createSnapshot>) {
  const frame = readSceneFrame(createSnapshot(...changes));
  if (frame === null || frame.duel === null) {
    throw new Error('Deveria haver um Duelo no quadro.');
  }
  return { ...frame, duel: frame.duel };
}

function draw(snapshot: GameSnapshot, memory: DrawMemory = createDrawMemory()): CanvasRecord {
  const { context, record } = createFakeCanvas();
  const map = selectExpeditionMapView(snapshot);
  const frame = readSceneFrame(snapshot);
  if (map === null || frame === null) {
    throw new Error('Deveria haver mapa e quadro.');
  }
  drawExpedition(context, map, frame, [], false, memory);
  return record;
}

const countColor = (record: CanvasRecord, color: string) =>
  record.areas.filter((area) => area.color === color).length;

// Varrida em volta dele, com esta parte do aviso já passada
const sweepAt = (progress: number) => ({
  sweep: { ...BOSS, secondsLeft: DUEL.sweep.warnSeconds * (1 - progress) },
});

const rootAt = (progress: number) => ({
  roots: [{ x: 11.5, y: 7.5, secondsLeft: DUEL.roots.warnSeconds * (1 - progress) }],
});

beforeEach(() => vi.stubGlobal('Path2D', FakePath2D));
afterEach(() => vi.unstubAllGlobals());


// =============================================================================
// =============================================================================
// L E I T U R A   D O   D U E L O

describe('leitura do Duelo', () => {
  it('antes do galo não há Duelo no quadro', () => {
    const snapshot = createSnapshot();
    const scene = snapshot.expeditionScene as ExpeditionScene;
    const before = { ...snapshot, expeditionScene: { ...scene, duel: undefined } };
    expect(readSceneFrame(before as GameSnapshot)?.duel).toBeNull();
  });

  it('cada golpe diz onde é, até onde pega e quanto do aviso já passou', () => {
    const { duel } = readFrame({
      ...sweepAt(0.25),
      roots: [
        { x: 11.5, y: 7.5, secondsLeft: DUEL.roots.warnSeconds / 2 },
        { x: 3.5, y: 3.5, secondsLeft: DUEL.arc.warnSeconds / 2, isArc: true },
      ],
    });
    expect(duel.sweep).toMatchObject({ ...BOSS, radius: DUEL.sweep.radius });
    expect(duel.sweep?.progress).toBeCloseTo(0.25);
    expect(duel.roots.map(({ radius }) => radius)).toEqual([DUEL.roots.radius, DUEL.roots.radius]);
    // A raiz de fora da roda tem aviso próprio, mais longo
    for (const { progress } of duel.roots) {
      expect(progress).toBeCloseTo(0.5);
    }
  });

  it('a investida dele só "já vem" quando a linha trava, e conta o aviso dele', () => {
    const behavior = ENEMY_BEHAVIORS['corpo-seco'];
    if (behavior?.kind !== 'charge') {
      throw new Error('O Corpo-Seco deveria investir.');
    }
    const windup = {
      behaviorPhase: 'windup' as const,
      phaseSeconds: behavior.windupSeconds / 4,
      fixedDash: { directionX: 1, directionY: 0, distance: behavior.maxDistance },
    };
    const [aiming] = readFrame({}, windup).threats.charges;
    expect(aiming?.progress).toBeCloseTo(0.75);
    expect(aiming?.isComing).toBe(false);
    const [locked] = readFrame({ isChargeLocked: true }, windup).threats.charges;
    expect(locked?.isComing).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// G O L P E S   N O   C H Ã O

describe('golpes dele no chão', () => {
  it.each([
    ['a roda da varrida', sweepAt],
    ['a raiz seca', rootAt],
  ])('%s só fica vermelha quando já vem, e muda de forma', (_name, at) => {
    const open = draw(createSnapshot(at(0.3)));
    expect(countColor(open, INKS.ember)).toBe(0);
    expect(countColor(open, INKS.shallow)).toBeGreaterThan(0);

    const closed = draw(createSnapshot(at(0.8)));
    expect(countColor(closed, INKS.ember)).toBeGreaterThan(0);
    expect(countColor(closed, INKS.shallow)).toBe(0);
  });

  it('a beira de fora da roda é a de verdade, aberta e fechada', () => {
    for (const progress of [0.2, 0.8]) {
      const record = draw(createSnapshot(sweepAt(progress)));
      const cuts = record.areas.filter(({ color }) =>
        [INKS.shallow, INKS.deep, INKS.ember].includes(color),
      );
      const reach = cuts
        .flatMap(({ points }) => points)
        .map(({ x, y }) => Math.hypot(x - BOSS.x * TILE_PX, y - BOSS.y * TILE_PX));
      expect(Math.max(...reach) / TILE_PX).toBeGreaterThan(DUEL.sweep.radius - 0.1);
      expect(Math.max(...reach) / TILE_PX).toBeLessThan(DUEL.sweep.radius + 0.1);
    }
  });

  it('tudo fica por baixo dele e de quem joga', () => {
    const { steps } = draw(createSnapshot({ ...sweepAt(0.8), ...rootAt(0.8) }));
    const marks = [INKS.deep, INKS.ember];
    const lastMark = steps.findLastIndex(
      ({ kind, color }) => kind === 'area' && color !== undefined && marks.includes(color),
    );
    // Do chão, só a porteira de volta tem forma com caminho: a primeira depois dela é uma figura
    const gate = GATE_SHAPE.parts.map(({ path }) => path);
    const firstFigure = steps.findIndex(
      ({ kind, y, path }) => kind === 'shape' && y > TILE_PX && !gate.includes(path ?? ''),
    );
    expect(lastMark).toBeGreaterThan(0);
    expect(firstFigure).toBeGreaterThan(lastMark);
  });

  it('o chão é a folha do Duelo na luta e a da mata antes e depois', () => {
    // Camadas de fora de mentira: cada uma guarda o que foi pintado nela
    const createElement = () => {
      const { context, record } = createFakeCanvas();
      return { width: 0, height: 0, getContext: () => context, record };
    };
    vi.stubGlobal('document', { createElement });
    const hasPaper = (color: string, changes: Partial<SceneDuel>) =>
      draw(createSnapshot(changes)).images.some((image) =>
        (image as { record: CanvasRecord }).record.steps.some((step) => step.color === color),
      );
    const over = { phase: 'over', secondsLeft: 0 } as const;
    expect(hasPaper(DUEL_PALETTE.paper, {})).toBe(true);
    expect(hasPaper(FOREST_PALETTE.paper, {})).toBe(false);
    expect(hasPaper(DUEL_PALETTE.paper, over)).toBe(false);
    expect(hasPaper(FOREST_PALETTE.paper, over)).toBe(true);
    expect(readFrame({ phase: 'rooster', secondsLeft: 5.4 }).duel.floorShare).toBeCloseTo(0.5);
    expect(readFrame({ phase: 'calm', secondsLeft: 0.6 }).duel.floorShare).toBeCloseTo(0.5);
  });

  it('com lama encostada no lago, nada da folha da mata volta por cima', () => {
    // Camadas de fora de mentira, como no teste acima
    const createElement = () => {
      const { context, record } = createFakeCanvas();
      return { width: 0, height: 0, getContext: () => context, record };
    };
    vi.stubGlobal('document', { createElement });
    const snapshot = createSnapshot({ phase: 'fight' });
    const scene = snapshot.expeditionScene as ExpeditionScene;
    const pool = { uid: 1, x: 8.5, y: 6.5, radius: 1, secondsLeft: 5, slowMultiplier: 0.5 };
    const drawWater = (duel: SceneDuel | null) => {
      const changed = { ...scene, mudPools: [pool], duel: duel ?? undefined };
      return draw({ ...snapshot, expeditionScene: changed } as GameSnapshot).images.filter(
        (image) =>
          (image as { record: CanvasRecord }).record.steps.some(({ color }) =>
            [FOREST_PALETTE.water, DUEL_PALETTE.water].includes(color ?? ''),
          ),
      );
    };
    const hasWater = (images: unknown[], color: string) =>
      images.some((image) =>
        (image as { record: CanvasRecord }).record.steps.some((step) => step.color === color),
      );
    const inDuel = drawWater(scene.duel ?? null);
    expect(inDuel.length).toBeGreaterThan(1); // o chão e os ladrilhos por cima da lama
    expect(hasWater(inDuel, FOREST_PALETTE.water)).toBe(false);
    expect(hasWater(drawWater(null), FOREST_PALETTE.water)).toBe(true);
  });

  it('quem foge do galo não ganha "?" em cima', () => {
    const lost = { isBoss: false, confusedSeconds: 3 };
    const textsIn = (phase: SceneDuel['phase']) =>
      draw(createSnapshot({ phase, secondsLeft: 3 }, lost)).texts;
    expect(textsIn('rooster')).not.toContain('?');
    expect(textsIn('over')).toContain('?');
  });
});


// =============================================================================
// =============================================================================
// T O N T O   E   F A I X A   D E   C I M A

describe('o Corpo-Seco na tela', () => {
  it('"Corpo-Seco chegou!" nasce acima do nome dele, sem encostar', () => {
    const [arrival] = toEffects({ type: 'boss', ...BOSS, enemyId: 'corpo-seco' });
    const { steps, texts } = draw(createSnapshot());
    const nameY = steps.filter(({ kind }) => kind === 'text')[texts.indexOf('Corpo-Seco')]?.y;
    expect((arrival?.y ?? NaN) * TILE_PX).toBeLessThan((nameY ?? NaN) - 12);
  });

  it('tonto, ganha a palavra em cima. Passou, volta o nome', () => {
    expect(draw(createSnapshot({ stunnedSeconds: 1 })).texts).toContain('Tonto!');
    expect(draw(createSnapshot()).texts).not.toContain('Tonto!');
  });

  it('na luta, a faixa de cima diz quanto falta para ele ir, no lugar da bolsa', () => {
    const { texts } = draw(createSnapshot({ secondsLeft: 41.2 }));
    expect(texts).toContain('Vai embora em 42 s');
    expect(texts.some((text) => text.startsWith('Bolsa'))).toBe(false);

    const after = draw(createSnapshot({ phase: 'over', secondsLeft: 0 })).texts;
    expect(after.some((text) => text.startsWith('Bolsa'))).toBe(true);
    expect(after.some((text) => text.startsWith('Vai embora'))).toBe(false);
  });

  it('a barra dele é cor de osso, e a leitura acompanha a vida', () => {
    const { steps } = draw(createSnapshot());
    expect(steps.some(({ kind, color }) => kind === 'rect' && color === BONE)).toBe(true);
    expect(readFrame({}, { hp: 25, maxHp: 100 }).duel.bossHpFraction).toBeCloseTo(0.25);
  });
});


// =============================================================================
// =============================================================================
// Ú L T I M O S   1 0   S E G U N D O S

describe('aviso dos 10 segundos', () => {
  const PHRASE = 'Ele vai embora em 10 s.';
  const showAt = (memory: DrawMemory, secondsLeft: number, changes: Partial<SceneDuel> = {}) =>
    draw(createSnapshot({ secondsLeft, ...changes }), memory).texts.includes(PHRASE);

  it('aparece uma vez, por 1,5 segundo', () => {
    const memory = createDrawMemory();
    expect(showAt(memory, 10.2)).toBe(false);
    expect(showAt(memory, 9.9)).toBe(true);
    expect(showAt(memory, 8.6)).toBe(true);
    expect(showAt(memory, 8.3)).toBe(false);
    expect(showAt(memory, 4)).toBe(false);
  });

  it('fica embaixo de quem joga, ou em cima se ele está embaixo', () => {
    const getTextY = (bossY: number) => {
      const { steps, texts } = draw(createSnapshot({ secondsLeft: 9.9 }, { y: bossY }));
      return steps.filter(({ kind }) => kind === 'text')[texts.indexOf(PHRASE)]?.y ?? NaN;
    };
    expect(getTextY(PLAYER.y - 2)).toBeGreaterThan(PLAYER.y * TILE_PX);
    expect(getTextY(PLAYER.y + 2)).toBeLessThan(PLAYER.y * TILE_PX);
  });

  it('com um golpe avisado, espera ele bater, e diz o tempo certo', () => {
    const memory = createDrawMemory();
    expect(showAt(memory, 9.9, sweepAt(0.5))).toBe(false);
    const { texts } = draw(createSnapshot({ secondsLeft: 8.8 }), memory);
    expect(texts).toContain('Ele vai embora em 9 s.');
  });
});


// =============================================================================
// =============================================================================
// C O N T A   D O S   G O L P E S

describe('conta dos golpes', () => {
  const blows = { ...NO_BLOWS, charge: { made: 5, hit: 2 } };

  it('mostra os da partida e, na clareira, os do último Duelo', () => {
    const charge = { name: 'Investida', made: 5, hit: 2 };
    expect(selectDuelTally(createSnapshot({ blows }))[0]).toEqual(charge);

    const home = { ...createSnapshot(), expeditionScene: null, lastDuelBlows: blows };
    expect(selectDuelTally(home as GameSnapshot)[0]).toEqual(charge);
  });

  it('sem Duelo nenhum, fica vazia', () => {
    const home = { ...createSnapshot(), expeditionScene: null };
    expect(selectDuelTally(home as GameSnapshot)).toEqual([]);
  });
});
