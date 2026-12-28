/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/crowd.test.ts
 * O que faz: confere que as visagens se empurram (src/domain/expeditionCrowd.ts): duas nunca
 * ficam no mesmo ponto, ninguém entra em árvore ou água, o Corpo-Seco abre caminho, quem avisa
 * não sai do lugar, a investida atravessa, quem some volta na marca, e o bando não treme nem
 * trava. Tudo sem sorteio.
 */

import { afterEach, describe, expect, it } from 'vitest';

import { BALANCE, EXPEDITION_MAPS } from '../src/data';
import { getExpeditionMap } from '../src/domain/catalog';
import { separateEnemies } from '../src/domain/expeditionCrowd';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import { createSceneForest } from '../src/domain/expeditionForest';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import {
  getDistance,
  getPlayerPoint,
  isWalkablePosition,
  listFreeTileCenters,
} from '../src/domain/sceneGeometry';
import type { Point } from '../src/domain/sceneGeometry';
import type { ExpeditionScene, SceneEnemy } from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const MIST = 'visagem-da-neblina';
const VULTO = 'vulto-da-capoeira';
const BOSS = 'corpo-seco';
const STOPPED = { moveX: 0, moveY: 0, useSpecial: false };
const STEP = 0.05;
const GAP = BALANCE.enemyPushGap;
const OPEN: Point = { x: 16.5, y: 11.5 }; // chão livre em volta, na Beira da Mata
const FAR: Point = { x: 27.5, y: 11.5 };

const tunable = BALANCE as unknown as Record<string, number>;
afterEach(() => {
  tunable.enemyPushGap = GAP;
});

interface Placed extends Point {
  enemyId?: string;
  changes?: Partial<SceneEnemy>;
}

// Cena com as visagens nos pontos pedidos, sem jeito nenhum pronto, e ninguém nascendo
function createCrowd(player: Point, places: readonly Placed[], mapId = BEIRA): ExpeditionScene {
  const scene = createExpeditionScene(
    {
      mapId,
      fighters: [{ encantadoId: 'saci', maxHp: 1e9, damage: 10 }],
      trailTargets: [],
      bondFootprints: false,
      trailChance: 1,
      modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    },
    createSeededRandom(1),
  );
  return {
    ...scene,
    elapsedSeconds: 200,
    forest: createSceneForest([]),
    bossState: 'defeated',
    spawnTimer: 1e9,
    footprintTimer: 1e9,
    playerX: player.x,
    playerY: player.y,
    enemies: places.map(({ x, y, enemyId = MIST, changes }, index) => ({
      ...createSceneEnemy(scene, enemyId, { x, y }, createSeededRandom(2), enemyId === BOSS),
      uid: index + 1,
      behaviorCooldown: 1e9,
      ...changes,
    })),
  };
}

const repeat = (count: number, place: Placed): Placed[] =>
  Array.from({ length: count }, () => ({ ...place }));

function play(scene: ExpeditionScene, seconds: number): ExpeditionScene {
  const random = createSeededRandom(3);
  let current = scene;
  for (let time = 0; time < seconds - 1e-9; time += STEP) {
    current = advanceScene(current, [], STOPPED, STEP, random).scene;
  }
  return current;
}

// Só o empurrão, sem ninguém andar
function push(scene: ExpeditionScene, seconds: number): ExpeditionScene {
  const draft = structuredClone(scene);
  for (let time = 0; time < seconds - 1e-9; time += STEP) {
    separateEnemies(draft, getExpeditionMap(draft.mapId), STEP);
  }
  return draft;
}

const byUid = (scene: ExpeditionScene, uid: number): SceneEnemy => {
  const enemy = scene.enemies.find((candidate) => candidate.uid === uid);
  if (enemy === undefined) {
    throw new Error(`A visagem ${uid} sumiu.`);
  }
  return enemy;
};

const pointOf = (enemy: SceneEnemy): Point => ({ x: enemy.x, y: enemy.y });

// A menor distância entre duas visagens da cena
function getTightest(scene: ExpeditionScene): number {
  let tightest = Infinity;
  scene.enemies.forEach((first, index) => {
    for (const second of scene.enemies.slice(index + 1)) {
      tightest = Math.min(tightest, getDistance(first, second));
    }
  });
  return tightest;
}


// =============================================================================
// =============================================================================
// N U N C A   N O   M E S M O   P O N T O

describe('as visagens se afastam', () => {
  it('duas no mesmo ponto se separam até a distância mínima, sempre do mesmo jeito', () => {
    const scene = createCrowd(FAR, repeat(2, OPEN));
    const first = push(scene, 1);
    expect(getTightest(first)).toBeCloseTo(GAP, 5);
    expect(push(scene, 1).enemies).toEqual(first.enemies);
  });

  it('trinta no mesmo ponto se espalham em poucos segundos', () => {
    const after = push(createCrowd(FAR, repeat(30, OPEN)), 3);
    expect(getTightest(after)).toBeGreaterThan(GAP * 0.95);
  });

  it('já longe o bastante, ninguém sai do lugar', () => {
    const scene = createCrowd(FAR, [OPEN, { x: OPEN.x + GAP, y: OPEN.y }]);
    expect(push(scene, 1).enemies).toEqual(scene.enemies);
  });

  it('a ordem da lista não muda o resultado', () => {
    const scene = createCrowd(FAR, [
      ...repeat(4, OPEN),
      { x: OPEN.x + 0.3, y: OPEN.y },
      { x: OPEN.x, y: OPEN.y + 0.2 },
    ]);
    const turned = { ...scene, enemies: [...scene.enemies].reverse() };
    const places = (after: ExpeditionScene) => [1, 2, 3, 4, 5, 6].map((id) => pointOf(byUid(after, id)));
    expect(places(push(turned, 1))).toEqual(places(push(scene, 1)));
  });

  it('com a distância mínima em zero, a regra está desligada', () => {
    tunable.enemyPushGap = 0;
    const scene = createCrowd(FAR, repeat(5, OPEN));
    expect(push(scene, 1).enemies).toEqual(scene.enemies);
  });

  it('nunca anda mais rápido que enemyPushSpeed', () => {
    const scene = createCrowd(FAR, repeat(30, OPEN));
    const after = push(scene, STEP);
    for (const enemy of after.enemies) {
      expect(getDistance(enemy, OPEN)).toBeLessThanOrEqual(BALANCE.enemyPushSpeed * STEP + 1e-9);
    }
  });
});


// =============================================================================
// =============================================================================
// Á R V O R E ,   Á G U A   E   P E S S O A

describe('o empurrão respeita o mapa e a pessoa', () => {
  it('ninguém entra em árvore ou água, de nenhum ladrilho livre dos dois mapas', () => {
    for (const map of EXPEDITION_MAPS) {
      for (const tile of listFreeTileCenters(map)) {
        const player = { x: tile.x + 0.19, y: tile.y };
        const after = push(createCrowd(player, repeat(8, tile), map.id), 0.5);
        const inside = after.enemies.filter((enemy) => !isWalkablePosition(map, enemy.x, enemy.y));
        expect(inside).toEqual([]);
      }
    }
  }, 60_000);

  it('ninguém é empurrado para cima da pessoa', () => {
    const closest = BALANCE.enemyContactRange * 0.8;
    const ring = { x: OPEN.x + closest, y: OPEN.y };
    const after = push(createCrowd(OPEN, [ring, ...repeat(12, { x: ring.x + 0.2, y: ring.y })]), 2);
    for (const enemy of after.enemies) {
      expect(getDistance(enemy, OPEN)).toBeGreaterThanOrEqual(closest - 1e-9);
    }
  });

  it('a pessoa não é empurrada', () => {
    const after = play(createCrowd(OPEN, repeat(12, { x: OPEN.x + 2, y: OPEN.y })), 4);
    expect(getPlayerPoint(after)).toEqual(OPEN);
  });

  it('um bando em volta da lagoa chega inteiro, sem travar em quina', () => {
    const after = play(createCrowd({ x: 10, y: 8.5 }, repeat(12, { x: 10, y: 2.5 })), 12);
    for (const enemy of after.enemies) {
      expect(getDistance(enemy, { x: 10, y: 8.5 })).toBeLessThan(3);
    }
    expect(getTightest(after)).toBeGreaterThan(GAP * 0.8);
  });

  it('com o bando parado em volta da pessoa, poucas encostam e ninguém treme', () => {
    const settled = play(createCrowd(OPEN, repeat(24, { x: OPEN.x + 5, y: OPEN.y })), 12);
    const touching = settled.enemies.filter(
      (enemy) => getDistance(enemy, OPEN) <= BALANCE.enemyContactRange,
    );
    expect(touching.length).toBeGreaterThan(0);
    expect(touching.length).toBeLessThanOrEqual(6);

    // Em 2 segundos, passo a passo, o que cada uma anda em média
    let current = settled;
    let walked = 0;
    const random = createSeededRandom(3);
    for (let step = 0; step < 40; step += 1) {
      const next = advanceScene(current, [], STOPPED, STEP, random).scene;
      walked += next.enemies.reduce(
        (sum, enemy) => sum + getDistance(enemy, byUid(current, enemy.uid)),
        0,
      );
      current = next;
    }
    expect(walked / 40 / settled.enemies.length).toBeLessThan(0.02);
  });
});


// =============================================================================
// =============================================================================
// Q U E M   N Ã O   S A I   D O   L U G A R

describe('o Corpo-Seco, quem avisa, quem investe e quem some', () => {
  it('o Corpo-Seco abre caminho e ninguém o tira do lugar, nem investindo', () => {
    const dash = { behaviorPhase: 'dash' as const, dashX: 1, dashY: 0, dashLeft: 5 };
    for (const changes of [{}, dash]) {
      const scene = createCrowd(FAR, [{ ...OPEN, enemyId: BOSS, changes }, ...repeat(10, OPEN)]);
      const after = push(scene, 3);
      expect(pointOf(byUid(after, 1))).toEqual(OPEN);
      for (const enemy of after.enemies.slice(1)) {
        expect(getDistance(enemy, OPEN)).toBeGreaterThan(BALANCE.enemyPushBossGap * 0.95);
      }
    }
  });

  it('quem avisa a investida fica plantada: a linha no chão não sai do lugar', () => {
    const changes = { behaviorPhase: 'windup' as const, phaseSeconds: 0.8 };
    const after = push(createCrowd(FAR, [{ ...OPEN, enemyId: VULTO, changes }, OPEN, OPEN]), 1);
    expect(pointOf(byUid(after, 1))).toEqual(OPEN);
    expect(getTightest(after)).toBeGreaterThan(GAP * 0.95);
  });

  it('a investida atravessa: não desvia e não empurra', () => {
    const changes = { behaviorPhase: 'dash' as const, dashX: 1, dashY: 0, dashLeft: 5 };
    const scene = createCrowd(FAR, [{ ...OPEN, enemyId: VULTO, changes }, OPEN]);
    expect(push(scene, 1).enemies).toEqual(scene.enemies);
  });

  it('quem some não ocupa lugar e volta exatamente na marca', () => {
    const mark = { x: OPEN.x + 2, y: OPEN.y };
    const fading = { behaviorPhase: 'windup' as const, phaseSeconds: 0.3, reappearAt: mark };
    const waiting = { waitSeconds: 99, confusedSeconds: 99 };
    const scene = createCrowd({ x: OPEN.x + 4, y: OPEN.y }, [
      { ...OPEN, changes: fading },
      { ...OPEN, changes: waiting },
      { ...mark, changes: waiting },
    ]);
    const during = push(scene, 1);
    expect(during.enemies).toEqual(scene.enemies);

    const back = play(scene, 0.3);
    const [first, , third] = back.enemies as [SceneEnemy, SceneEnemy, SceneEnemy];
    // Volta na marca, e no mesmo passo as duas começam a abrir espaço
    expect(getDistance(first, mark)).toBeLessThanOrEqual(BALANCE.enemyPushSpeed * STEP + 1e-9);
    expect(getDistance(first, third)).toBeGreaterThan(0);
    expect(getTightest(play(back, 1))).toBeGreaterThan(GAP * 0.9);
  });

  it('duas que passeiam para o mesmo lugar não ficam brigando por ele', () => {
    const walk = { confusedSeconds: 99, waitSeconds: 0, targetX: OPEN.x, targetY: OPEN.y };
    const scene = createCrowd({ x: 4.5, y: 10.5 }, [
      { x: OPEN.x - 2, y: OPEN.y, changes: walk },
      { x: OPEN.x + 2, y: OPEN.y, changes: walk },
    ]);
    const after = play(scene, 4);
    for (const enemy of after.enemies) {
      expect([enemy.targetX, enemy.targetY]).not.toEqual([OPEN.x, OPEN.y]);
    }
  });
});


// =============================================================================
// =============================================================================
// M E S M A   S E E D ,   M E S M O   R E S U L T A D O

describe('sem sorteio', () => {
  it('a mesma cena dá sempre o mesmo resultado, e o empurrão não gasta sorteio', () => {
    const scene = createCrowd(OPEN, repeat(20, { x: OPEN.x + 4, y: OPEN.y }));
    expect(play(scene, 3)).toEqual(play(scene, 3));

    const countDraws = (gap: number) => {
      tunable.enemyPushGap = gap;
      const seeded = createSeededRandom(7);
      let draws = 0;
      advanceScene(scene, [], STOPPED, 1, () => {
        draws += 1;
        return seeded();
      });
      return draws;
    };
    expect(countDraws(GAP)).toBe(countDraws(0));
  });
});
