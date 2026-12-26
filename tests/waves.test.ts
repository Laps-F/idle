/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/waves.test.ts
 * O que faz: confere as ondas da expedição (src/domain/expeditionWaves.ts): o mínimo de visagens
 * na tela, por onde elas entram, o que vale na virada, no respiro e com o Corpo-Seco, e que a
 * onda de sempre não acelera.
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, EXPEDITION_MAPS, FOREST_TURNS } from '../src/data';
import { getExpeditionMap } from '../src/domain/catalog';
import { countRegularEnemies, getEnemyCap, hasTrail } from '../src/domain/expeditionEnemies';
import { createSceneForest } from '../src/domain/expeditionForest';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import { getMinOnScreen, updateWaves } from '../src/domain/expeditionWaves';
import {
  getDistance,
  getPlayerPoint,
  getViewRect,
  isInRect,
  isWalkablePosition,
  listFreeTileCenters,
} from '../src/domain/sceneGeometry';
import type { ExpeditionScene, ForestTurnId, SceneEnemy } from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';
import type { RandomSource } from '../src/utils/random';
import { readScene } from '../tools/robo/sceneReader';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const STEP = 0.05;
const ONE_BORN = BALANCE.waveThinSpawnSeconds + STEP; // tempo que cabe um nascimento, com folga
const STOPPED = { moveX: 0, moveY: 0, useSpecial: false };

// Cena de verdade no meio do mapa, com a tela vazia e a próxima da onda de sempre bem longe
function createScene(changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  const scene = createExpeditionScene(
    {
      mapId: changes.mapId ?? BEIRA,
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
    playerX: 15.5,
    playerY: 11.5,
    enemies: [],
    forest: createSceneForest([]),
    spawnTimer: 1e9,
    footprintTimer: 1e9,
    ...changes,
  };
}

const inTurn = (turnId: ForestTurnId, phase: 'breath' | 'turn'): Partial<ExpeditionScene> => ({
  elapsedSeconds: 46,
  forest: { ...createSceneForest([turnId]), nextTurn: 1, phase, turnId, secondsLeft: 20 },
});

const nothing = (): void => undefined;

// Só a onda, sem andar com mais nada
function runWaves(
  scene: ExpeditionScene,
  seconds: number,
  random: RandomSource = createSeededRandom(5),
): ExpeditionScene {
  const draft = structuredClone(scene);
  const map = getExpeditionMap(scene.mapId);
  const lists = { trails: [], bonds: [], events: [] };
  const context = { draft, map, random, ...lists, damageEnemy: nothing, scorchEnemy: nothing };

  for (let elapsed = 0; elapsed < seconds - 1e-9; elapsed += STEP) {
    updateWaves(context, STEP);
  }
  return draft;
}

// Visagem parada na tela, na conta do mínimo
function createSeen(scene: ExpeditionScene, uid: number): SceneEnemy {
  const [enemy] = runWaves(scene, 0.5).enemies;
  if (enemy === undefined) {
    throw new Error('Faltou uma visagem.');
  }
  return { ...enemy, uid, x: scene.playerX + 4, y: scene.playerY, isArriving: false };
}


// =============================================================================
// =============================================================================
// M Í N I M O   N A   T E L A

describe('o mínimo na tela', () => {
  it('cresce com os minutos: 3 no começo e mais 1,5 por minuto', () => {
    expect([0, 60, 120, 180, 239].map(getMinOnScreen)).toEqual([3, 4, 6, 7, 8]);
  });

  it('com a tela vazia, nasce uma a cada 0,4 s até o mínimo, e para', () => {
    const scene = createScene();
    expect(runWaves(scene, 0.35).enemies).toHaveLength(0);
    expect(runWaves(scene, ONE_BORN).enemies).toHaveLength(1);
    expect(runWaves(scene, 3 * ONE_BORN).enemies).toHaveLength(3);
    expect(runWaves(scene, 1.9).enemies).toHaveLength(3); // nunca vêm mais de 3 juntas
  });

  it('quem está fora da tela sem estar chegando não conta', () => {
    const scene = createScene({ playerX: 5.5 });
    const far = [1, 2, 3].map((uid) => ({ ...createSeen(scene, uid), x: 28.5 }));
    const near = [1, 2, 3].map((uid) => createSeen(scene, uid));
    expect(runWaves({ ...scene, enemies: far }, 0.5).enemies).toHaveLength(4);
    expect(runWaves({ ...scene, enemies: near }, 0.5).enemies).toHaveLength(3);
  });

  it('quem está vindo não conta como à vista: com uma só na tela, ainda vêm as três', () => {
    const scene = createScene();
    const enemies = [createSeen(scene, 1)];
    const after = runWaves({ ...scene, enemies }, 1.9).enemies;
    expect(after.filter((enemy) => enemy.isArriving === true)).toHaveLength(3);
    expect(after).toHaveLength(4);
  });

  it('com o mínimo à vista, não vem mais ninguém pela beira', () => {
    const scene = createScene();
    const enemies = [1, 2, 3].map((uid) => createSeen(scene, uid));
    expect(runWaves({ ...scene, enemies }, 1.9).enemies).toHaveLength(3);
  });

  it('não acelera a onda de sempre: com a tela cheia de novo, vale o intervalo dela', () => {
    const after = runWaves(createScene(), 3 * ONE_BORN);
    expect(after.spawnTimer).toBeCloseTo(BALANCE.waveSpawnSecondsStart, 1);
    expect(runWaves(after, BALANCE.waveSpawnSecondsStart - 0.2).enemies).toHaveLength(3);
    expect(runWaves(after, BALANCE.waveSpawnSecondsStart + 0.1).enemies).toHaveLength(4);
  });

  it('nunca passa do teto do mapa', () => {
    const scene = createScene({ playerX: 5.5 });
    const cap = getEnemyCap(scene);
    const crowd = Array.from({ length: cap }, (_, uid) => ({
      ...createSeen(scene, uid + 1),
      x: 28.5,
    }));
    expect(countRegularEnemies(runWaves({ ...scene, enemies: crowd }, 5))).toBe(cap);
  });

  it('vale até o Corpo-Seco chegar. Dali em diante, não', () => {
    for (const bossState of ['present', 'defeated'] as const) {
      expect(runWaves(createScene({ bossState }), 3).enemies).toHaveLength(0);
    }
  });
});


// =============================================================================
// =============================================================================
// V I R A D A   E   R E S P I R O

describe('nas viradas da mata', () => {
  it('no respiro do galo ninguém nasce, nem com a tela vazia', () => {
    for (const { id } of FOREST_TURNS.turns) {
      const scene = createScene({ ...inTurn(id, 'breath'), spawnTimer: 0 });
      expect(runWaves(scene, 5).enemies).toHaveLength(0);
    }
  });

  it('durante a virada a tela não fica vazia, e quem vem é a visagem dela', () => {
    const own: Partial<Record<ForestTurnId, string>> = {
      estouro: FOREST_TURNS.stampede.enemyId,
      cerracao: FOREST_TURNS.fog.enemyId,
      atoleiro: FOREST_TURNS.mire.enemyId,
    };

    for (const { id } of FOREST_TURNS.turns) {
      const after = runWaves(createScene(inTurn(id, 'turn')), 3);
      expect(after.enemies).toHaveLength(getMinOnScreen(46));
      for (const enemy of after.enemies) {
        const allowed = own[id] === undefined ? getExpeditionMap(BEIRA).enemyIds : [own[id]];
        expect(allowed).toContain(enemy.enemyId);
      }
    }
  });

  it('com gente bastante na tela, a onda continua parada na virada', () => {
    const scene = createScene({ ...inTurn('mula', 'turn'), spawnTimer: 0 });
    const enemies = [1, 2, 3, 4].map((uid) => createSeen(scene, uid));
    expect(runWaves({ ...scene, enemies }, 5).enemies).toHaveLength(4);
  });
});


// =============================================================================
// =============================================================================
// P O R   O N D E   E L A S   V Ê M

describe('chegam por uma beira da tela', () => {
  it('nos dois mapas, de todo ladrilho livre: fora da vista, perto dela e longe da pessoa', () => {
    const random = createSeededRandom(6);

    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map)) {
        const place = { mapId: map.id, playerX: player.x, playerY: player.y };
        const [enemy] = runWaves(createScene(place), ONE_BORN, random).enemies;
        const view = getViewRect(map, player);
        const edge = FOREST_TURNS.viewMargin + BALANCE.waveEdgeDepth;

        if (enemy === undefined) {
          throw new Error(`Ninguém nasceu com a pessoa em ${player.x}, ${player.y}.`);
        }
        expect(isInRect(enemy, view, FOREST_TURNS.viewMargin)).toBe(false);
        expect(isInRect(enemy, view, edge)).toBe(true);
        expect(getDistance(enemy, player)).toBeGreaterThanOrEqual(BALANCE.enemyMinSpawnDistance);
        expect(isWalkablePosition(map, enemy.x, enemy.y)).toBe(true);
      }
    }
  });

  it('mais vezes do lado para onde a pessoa anda, mas não só', () => {
    const count = (facingX: number) => {
      let right = 0;
      for (let seed = 0; seed < 200; seed += 1) {
        const scene = createScene({ facingX, facingY: 0 });
        const [enemy] = runWaves(scene, ONE_BORN, createSeededRandom(seed)).enemies;
        right += (enemy?.x ?? 0) > 15.5 + 10 ? 1 : 0;
      }
      return right;
    };
    expect(count(1)).toBeGreaterThan(2 * count(-1));
    expect(count(1)).toBeLessThan(180);
    expect(count(-1)).toBeGreaterThan(0);
  });

  it('já vem com a pista, chega perto e aí vira uma visagem como as outras', () => {
    // No começo a pista vai a 9 ladrilhos, e a beira do lado fica a mais de 10
    let scene = createScene({ facingX: 1, facingY: 0 });
    scene = { ...scene, enemies: runWaves(scene, 3 * ONE_BORN).enemies };
    const side = scene.enemies.find((enemy) => getDistance(enemy, getPlayerPoint(scene)) > 9.5);

    if (side === undefined) {
      throw new Error('Faltou uma vinda do lado.');
    }
    expect(side.isArriving).toBe(true);
    expect(hasTrail(scene, side)).toBe(true);
    expect(hasTrail(scene, { ...side, isArriving: false })).toBe(false);
    expect(hasTrail(scene, { ...side, confusedSeconds: 1 })).toBe(false);
    // O robô de testes lê a mesma coisa
    expect(readScene(scene).threats.every((threat) => threat.phase === 'chasing')).toBe(true);

    const random = createSeededRandom(7);
    for (let seconds = 0; seconds < 3; seconds += STEP) {
      scene = advanceScene(scene, [], STOPPED, STEP, random).scene;
    }
    const arrived = scene.enemies.find((enemy) => enemy.uid === side.uid);
    expect(arrived?.isArriving).toBe(false);
    expect(arrived !== undefined && hasTrail(scene, arrived)).toBe(true);
  });
});
