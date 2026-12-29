/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/creatures.test.ts
 * O que faz: testa as figuras do mapa da expedição ("Cara própria",
 * docs/expedicao-variada.md): cada encantado e cada visagem tem um desenho só dele, o
 * mapa usa esse desenho, os estados continuam visíveis por cima dele, e o nome das
 * visagens não aparece mais. Também o movimento (para que lado olha, passo, golpe
 * levado), o carimbo que evita desenhar de novo a cada quadro e a imagem de arquivo,
 * que entra no lugar do desenho.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getCreatureShape } from '../src/components/expedition/creatureShapes';
import {
  createMotionMemory,
  PLAYER_KEY,
  readFigurePoses,
} from '../src/components/expedition/figureMotion';
import type { FigurePoint } from '../src/components/expedition/figureMotion';
import { drawExpedition } from '../src/components/expedition/mapRenderer';
import { createLayer } from '../src/components/expedition/spriteImages';
import { ENCANTADOS, ENEMIES } from '../src/data';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import { readSceneFrame, selectExpeditionMapView } from '../src/store/expeditionSelectors';
import type { MapView, SceneEnemyFrame, SceneFrame } from '../src/store/expeditionSelectors';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';
import { createFakeCanvas, FakePath2D } from './fakeCanvas';
import type { CanvasRecord } from './fakeCanvas';

// =============================================================================
// =============================================================================
// M O N T A G E M

const NEBLINA = 'visagem-da-neblina';
const VULTO = 'vulto-da-capoeira';

// Uma expedição de verdade na Beira, com quem está em campo
function createSnapshot(encantadoId = 'saci'): GameSnapshot {
  const scene = createExpeditionScene(
    {
      mapId: 'beira-da-mata',
      fighters: [{ encantadoId, maxHp: 100, damage: 10 }],
      trailTargets: [],
      bondFootprints: false,
      trailChance: 1,
      modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    },
    createSeededRandom(1),
  );
  const team = [encantadoId];
  const expedition = { mapId: 'beira-da-mata', encantadoId, team, loot: [], trails: {} };
  return { expeditionScene: scene, expedition } as unknown as GameSnapshot;
}

// O quadro dessa expedição, só com as visagens pedidas
function createFrame(enemies: SceneEnemyFrame[], encantadoId = 'saci'): SceneFrame {
  const frame = readSceneFrame(createSnapshot(encantadoId));
  if (frame === null) {
    throw new Error('Deveria haver quadro.');
  }
  return { ...frame, enemies };
}

function createEnemy(changes: Partial<SceneEnemyFrame> = {}): SceneEnemyFrame {
  return {
    uid: 1,
    enemyId: VULTO,
    name: 'Vulto da Capoeira',
    level: 7,
    x: 8.5,
    y: 11.5,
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

// Desenha um quadro num canvas de mentira
function draw(frame: SceneFrame, hasFileNames = false): CanvasRecord {
  const map = selectExpeditionMapView(createSnapshot());
  if (map === null) {
    throw new Error('Deveria haver mapa.');
  }
  const { context, record } = createFakeCanvas();
  drawExpedition(context, map, frame, [], hasFileNames);
  return record;
}

// Os caminhos das manchas de uma figura, em todas as poses
function getPaths(creatureId: string): string[] {
  return getCreatureShape(creatureId).poses.flatMap((parts) => parts.map((part) => part.path));
}

beforeEach(() => {
  vi.stubGlobal('Path2D', FakePath2D);
});

afterEach(() => {
  vi.unstubAllGlobals();
});


// =============================================================================
// =============================================================================
// D E S E N H O S

describe('desenho de cada criatura', () => {
  const ids = [...ENCANTADOS, ...ENEMIES].map((creature) => creature.id);

  it('todo encantado e toda visagem de src/data tem o próprio', () => {
    const unknown = getCreatureShape('bicho-novo');
    expect(ids.filter((id) => getCreatureShape(id) === unknown)).toEqual([]);
    expect(new Set(ids.map((id) => getPaths(id).join())).size).toBe(ids.length);
  });

  it('as cores também separam: nenhuma dupla tem a mesma cor principal', () => {
    const getColors = (id: string) =>
      getCreatureShape(id).poses[0]?.flatMap((part) => part.fill ?? part.line?.color ?? []).join();
    expect(new Set(ids.map(getColors)).size).toBe(ids.length);
  });

  it('id sem desenho não quebra: recebe a sombra', () => {
    expect(getPaths('bicho-novo').length).toBeGreaterThan(0);
  });

  it('no mapa, cada visagem e quem está em campo aparecem com a forma deles', () => {
    const paint = (enemyId: string, encantadoId: string) =>
      draw(createFrame([createEnemy({ enemyId })], encantadoId)).shapes.map((shape) => shape.path);
    const isPainted = (paths: string[], id: string) =>
      getCreatureShape(id).poses[0]?.some((part) => paths.includes(part.path)) ?? false;

    const first = paint(NEBLINA, 'curupira');
    expect(isPainted(first, NEBLINA)).toBe(true);
    expect(isPainted(first, 'curupira')).toBe(true);
    expect(isPainted(first, VULTO)).toBe(false);

    const second = paint(VULTO, 'iara');
    expect(isPainted(second, VULTO)).toBe(true);
    expect(isPainted(second, 'iara')).toBe(true);
    expect(isPainted(second, 'curupira')).toBe(false);
  });
});


// =============================================================================
// =============================================================================
// N O M E S   E   E S T A D O S

describe('o que se lê no mapa', () => {
  const boss = createEnemy({ uid: 2, enemyId: 'corpo-seco', name: 'Corpo-Seco', isBoss: true });

  // Mudou de propósito em 28/12/2026: o nome de quem está em campo só aparece ao trocar
  it('nome, só o do Corpo-Seco. Nível, nenhum', () => {
    const { texts } = draw(createFrame([createEnemy(), boss]));
    expect(texts).toContain('Corpo-Seco');
    expect(texts).not.toContain('Saci');
    expect(texts.filter((text) => /Vulto|Capoeira|\b7\b/.test(text))).toEqual([]);
  });

  it('com ?ajustes, o nome e o nível das visagens voltam', () => {
    const { texts } = draw(createFrame([createEnemy()]), true);
    expect(texts).toContain('Vulto da Capoeira 7');
  });

  it('cada estado muda o desenho: lenta, sem a pista, queimando, sumindo e avisando', () => {
    const states: Partial<SceneEnemyFrame>[] = [
      {},
      { isSlowed: true },
      { isConfused: true },
      { isBurning: true },
      { isFading: true },
      { isWarning: true },
    ];
    const drawings = states.map((state) => {
      const { texts, steps, shapes } = draw(createFrame([createEnemy(state)]));
      return JSON.stringify([texts, steps, shapes]);
    });
    expect(new Set(drawings).size).toBe(states.length);
  });

  it('quem está em campo muda ao levar golpe', () => {
    const frame = createFrame([]);
    const calm = draw({ ...frame, isHurt: false });
    const hurt = draw({ ...frame, isHurt: true });
    expect(hurt.steps.length).toBeGreaterThan(calm.steps.length);
  });
});


// =============================================================================
// =============================================================================
// M O V I M E N T O

describe('movimento das figuras', () => {
  const point = (changes: Partial<FigurePoint> = {}): FigurePoint => ({
    key: 1,
    x: 10,
    y: 5,
    hpFraction: 1,
    startFacing: 1,
    ...changes,
  });

  // Quadros seguidos, um a cada 1/60 de segundo, e a pose da figura 1 em cada um
  function play(points: FigurePoint[], memory = createMotionMemory(), start = 100) {
    return points.map((entry, index) =>
      readFigurePoses(memory, [entry], start - index / 60).get(entry.key),
    );
  }

  it('olha para o lado em que anda, e não vira por um tremor', () => {
    const left = play([0, 1, 2, 3, 4].map((step) => point({ x: 10 - step * 0.05 })));
    expect(left[0]?.facing).toBe(1);
    expect(left.at(-1)?.facing).toBe(-1);

    const shake = play([0, 1, 2, 3, 4, 5].map((step) => point({ x: 10 + (step % 2) * 0.05 })));
    expect(new Set(shake.map((pose) => pose?.facing))).toEqual(new Set([1]));
  });

  it('balança enquanto anda e para quando para', () => {
    const poses = play([
      ...[0, 1, 2, 3].map((step) => point({ x: 10 + step * 0.05 })),
      ...Array.from({ length: 12 }, () => point({ x: 10.15 })),
    ]);
    expect(poses[0]?.isMoving).toBe(false);
    expect(poses[3]?.isMoving).toBe(true);
    expect(poses[3]?.steps).toBeGreaterThan(0);
    expect(poses.at(-1)?.isMoving).toBe(false);
  });

  it('o salto da Neblina não é passo', () => {
    const poses = play([point(), point({ x: 16 })]);
    expect(poses[1]).toMatchObject({ facing: 1, isMoving: false, steps: 0 });
  });

  it('vida que baixa clareia a figura por um instante, e só uma vez', () => {
    const poses = play([
      point(),
      ...Array.from({ length: 12 }, () => point({ hpFraction: 0.5 })),
    ]);
    expect(poses.map((pose) => pose?.isHit)).toContain(true);
    expect(poses[1]?.isHit).toBe(true);
    expect(poses.at(-1)?.isHit).toBe(false);
  });

  it('pausada, nada muda; partida nova e visagem que saiu são esquecidas', () => {
    const memory = createMotionMemory();
    const moving = play([point(), point({ x: 10.3 })], memory).at(-1);
    const paused = readFigurePoses(memory, [point({ x: 10.3 })], 100 - 1 / 60).get(1);
    expect(paused).toMatchObject({ steps: moving?.steps, isMoving: true });

    readFigurePoses(memory, [point({ key: PLAYER_KEY })], 99);
    expect([...memory.states.keys()]).toEqual([PLAYER_KEY]);

    play([point({ key: PLAYER_KEY, startFacing: -1 })], memory, 300);
    expect(memory.states.get(PLAYER_KEY)).toMatchObject({ facing: -1, steps: 0 });
  });
});


// =============================================================================
// =============================================================================
// C A R I M B O   E   I M A G E M

describe('como a figura chega ao mapa', () => {
  // Página de mentira: conta as camadas de fora criadas
  function stubPage() {
    const createElement = vi.fn(() => {
      const { context, record } = createFakeCanvas();
      return { width: 0, height: 0, record, getContext: () => context };
    });
    vi.stubGlobal('document', { createElement });
    return createElement;
  }

  it('cada figura é desenhada uma vez e depois só carimbada', () => {
    const createElement = stubPage();
    const crowd = Array.from({ length: 32 }, (_, index) =>
      createEnemy({ uid: index + 1, x: 2.5 + (index % 16), y: 11.5 }),
    );
    const frame = createFrame(crowd);
    const first = draw(frame);
    const created = createElement.mock.calls.length;
    const second = draw(frame);

    expect(created).toBeLessThan(12); // o chão, o Saci e os dois lados do Vulto
    expect(createElement.mock.calls.length).toBe(created);
    expect(first.shapes).toEqual([]); // nenhuma forma pintada direto no mapa
    expect(second.images.length).toBeGreaterThan(32);
  });

  it('imagem de arquivo, quando existe, entra no lugar da forma', async () => {
    class LoadedImage {
      onload: (() => void) | null = null;
      private file = '';
      get src() {
        return this.file;
      }
      set src(file: string) {
        this.file = file;
        this.onload?.();
      }
    }
    vi.stubGlobal('Image', LoadedImage);
    vi.resetModules();
    vi.doMock('../src/components/expedition/sprites', async (importOriginal) => ({
      ...(await importOriginal<typeof import('../src/components/expedition/sprites')>()),
      LOAD_SPRITE_IMAGES: true,
    }));
    const renderer = await import('../src/components/expedition/mapRenderer');
    const map = selectExpeditionMapView(createSnapshot()) as MapView;
    const paint = () => {
      const { context, record } = createFakeCanvas();
      renderer.drawExpedition(context, map, createFrame([createEnemy()]), []);
      return record;
    };
    paint(); // o primeiro quadro pede as imagens
    const { images, shapes } = paint();
    const files = images.map((image) => (image as LoadedImage).src);

    expect(files.some((file) => file.endsWith('sprites/vulto-da-capoeira.png'))).toBe(true);
    expect(files.some((file) => file.endsWith('sprites/saci.png'))).toBe(true);
    expect(files.some((file) => file.endsWith('sprites/grass.png'))).toBe(true);
    expect(shapes).toEqual([]);
    vi.doUnmock('../src/components/expedition/sprites');
    vi.resetModules();
  });
});


// =============================================================================
// =============================================================================
// C A M A D A   D E   F O R A

describe('camada pintada fora da página', () => {
  it('nunca tem tamanho zero: carimbar uma assim dá erro e apagava o mapa', () => {
    const createElement = () => ({ width: 300, height: 150, getContext: () => ({}) });
    vi.stubGlobal('document', { createElement });
    expect(createLayer(0, 0)?.canvas).toMatchObject({ width: 1, height: 1 });
    expect(createLayer(48, 24)?.canvas).toMatchObject({ width: 48, height: 24 });
  });
});
