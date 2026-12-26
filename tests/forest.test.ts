/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/forest.test.ts
 * O que faz: testa as viradas da mata (src/domain/expeditionForest.ts, expeditionForestTurns.ts
 * e expeditionMule.ts, números em src/data/forestTurns.ts): a ordem e as horas, o respiro, quem
 * se recolhe e volta, cada virada nos dois mapas, a leitura para a tela
 * (src/store/forestSelectors.ts) e a esquiva do robô.
 */

import { describe, expect, it } from 'vitest';

import {
  TILE_PX,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from '../src/components/expedition/mapRenderer';
import { BALANCE, EXPEDITION_MAPS, FOREST_TURNS } from '../src/data';
import { getExpeditionMap } from '../src/domain/catalog';
import {
  countClearDirections,
  countRegularEnemies,
  createSceneEnemy,
  getEnemyCap,
  leavesWayOut,
} from '../src/domain/expeditionEnemies';
import { createSceneForest, drawForestTurns } from '../src/domain/expeditionForest';
import { planStampede } from '../src/domain/expeditionForestTurns';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { getLaneRect, hasEscape } from '../src/domain/expeditionMule';
import { getWaveLevel } from '../src/domain/expeditionScaling';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import {
  getDistance,
  getViewRect,
  isInRect,
  isWalkablePosition,
  listFreeTileCenters,
} from '../src/domain/sceneGeometry';
import type { Point } from '../src/domain/sceneGeometry';
import type {
  ExpeditionInput,
  ExpeditionScene,
  ForestTurnId,
  MapKill,
  SceneEnemy,
  SceneEvent,
  SceneMudPool,
  SceneMule,
} from '../src/domain/types';
import { readForest } from '../src/store/forestSelectors';
import { readThreats } from '../src/store/threatSelectors';
import { createSeededRandom } from '../src/utils/random';
import type { RandomSource } from '../src/utils/random';
import { createBrain, decide } from '../tools/robo/brain';
import { BOT_PROFILES } from '../tools/robo/profiles';
import {
  createStuckTracker,
  FREEZE_SECONDS,
  isFrozen,
  restStuckWatch,
  trackMovement,
} from '../tools/robo/stuckDetector';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const MIST = 'visagem-da-neblina';
const VULTO = 'vulto-da-capoeira';
const STEP = 0.05;
const STOPPED: ExpeditionInput = { moveX: 0, moveY: 0, useSpecial: false };
const TURN_IDS = FOREST_TURNS.turns.map((turn) => turn.id);
const { breathSeconds, turnSeconds, startSeconds, minPlayerDistance } = FOREST_TURNS;

// Cena de verdade, sem visagens e sem pegadas. A encostada tira 1 de uma vida enorme, e a próxima
// bênção está longe: a partida não acaba nem para no meio do teste.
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
    footprints: [],
    contactBaseHp: 1,
    blessingsTaken: 1000,
    ...changes,
  };
}

// Cena no fim do respiro: a virada pedida chega no próximo passo
function beforeTurn(turnId: ForestTurnId, changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  return createScene({
    elapsedSeconds: 46,
    forest: {
      ...createSceneForest([turnId]),
      nextTurn: 1,
      phase: 'breath',
      turnId,
      secondsLeft: STEP / 2,
    },
    ...changes,
  });
}

// Visagem num ponto, com a vida pedida
function createEnemy(
  scene: ExpeditionScene,
  spot: Point,
  changes: Partial<SceneEnemy> = {},
  enemyId = MIST,
): SceneEnemy {
  const enemy = createSceneEnemy(scene, enemyId, spot, createSeededRandom(9));
  return { ...enemy, hp: 1000, maxHp: 1000, behaviorCooldown: 999, ...changes };
}

interface Run {
  scene: ExpeditionScene;
  events: SceneEvent[];
  kills: MapKill[];
}

// Anda a cena em passos curtos. "watch" vê a cena depois de cada passo.
function run(
  scene: ExpeditionScene,
  seconds: number,
  watch: (scene: ExpeditionScene, events: SceneEvent[]) => void = () => undefined,
  random: RandomSource = createSeededRandom(5),
): Run {
  let current = scene;
  const events: SceneEvent[] = [];
  const kills: MapKill[] = [];

  for (let index = 0; index < Math.round(seconds / STEP); index += 1) {
    const step = advanceScene(current, [], STOPPED, STEP, random);
    current = step.scene;
    events.push(...step.events);
    kills.push(...step.kills);
    watch(current, step.events);
  }
  return { scene: current, events, kills };
}

const hasEvent = (events: SceneEvent[], type: SceneEvent['type']) =>
  events.some((event) => event.type === type);


// =============================================================================
// =============================================================================
// O R D E M   E   H O R A S

describe('ordem e horas das viradas', () => {
  it('uma por hora, sem repetir, e a mesma seed dá a mesma ordem', () => {
    const orders = Array.from({ length: 30 }, (_, seed) =>
      drawForestTurns(createSeededRandom(seed)),
    );

    for (const order of orders) {
      expect(order).toHaveLength(Math.min(startSeconds.length, TURN_IDS.length));
      expect(new Set(order).size).toBe(order.length);
    }
    expect(drawForestTurns(createSeededRandom(7))).toEqual(orders[7]);
    expect(new Set(orders.map(String)).size).toBeGreaterThan(10);
  });

  it('o galo canta em cada hora, e a virada chega depois do respiro, com o nome dela', () => {
    const roosters: number[] = [];
    const turns: { at: number; turnId: string; name: string }[] = [];
    const scene = createScene();
    run(scene, 220, (current, events) => {
      for (const event of events) {
        if (event.type === 'rooster') {
          roosters.push(current.elapsedSeconds);
        } else if (event.type === 'forestTurn') {
          turns.push({ at: current.elapsedSeconds, turnId: event.turnId, name: event.name });
        }
      }
    });

    expect(roosters).toHaveLength(startSeconds.length);
    startSeconds.forEach((start, index) => {
      expect(roosters[index]).toBeCloseTo(start, 0);
      expect(turns[index]?.at).toBeCloseTo(start + breathSeconds, 0);
    });
    expect(turns.map((turn) => turn.turnId)).toEqual(scene.forest.order);
    for (const { turnId, name } of turns) {
      expect(FOREST_TURNS.turns).toContainEqual({ id: turnId, name });
    }
  });

  it('a mesma seed dá a mesma cena no fim de todas as viradas', () => {
    const play = () => run(createScene(), 220, undefined, createSeededRandom(3)).scene;
    expect(play()).toEqual(play());
  });

  it('perto da chegada do Corpo-Seco, ou com ele no mapa, a virada é pulada', () => {
    const start = startSeconds[0] ?? 0;
    const margin = FOREST_TURNS.bossMarginSeconds;
    const cantaIn = (changes: Partial<ExpeditionScene>) =>
      hasEvent(
        run(createScene({ elapsedSeconds: start - STEP, ...changes }), 1).events,
        'rooster',
      );

    expect(cantaIn({ bossArrivalSeconds: start + margin })).toBe(true);
    expect(cantaIn({ bossArrivalSeconds: start + margin - 1 })).toBe(false);
    expect(cantaIn({ bossArrivalSeconds: 10, bossState: 'present' })).toBe(false);
    expect(cantaIn({ bossArrivalSeconds: 10, bossState: 'defeated' })).toBe(true);
  });

  it('a margem do chefe cobre o respiro e a virada: os dois nunca dividem o mapa', () => {
    expect(FOREST_TURNS.bossMarginSeconds).toBeGreaterThanOrEqual(breathSeconds + turnSeconds);
  });

  it('a virada pulada não atrasa as outras', () => {
    const boss = { bossArrivalSeconds: 100, bossState: 'waiting' as const };
    const { events } = run(createScene({ elapsedSeconds: 89, ...boss }), 5);
    expect(hasEvent(events, 'rooster')).toBe(false);
  });
});


// =============================================================================
// =============================================================================
// R E S P I R O

describe('respiro depois do galo', () => {
  const start = startSeconds[0] ?? 0;
  const atRooster = (changes: Partial<ExpeditionScene> = {}) =>
    createScene({ elapsedSeconds: start - STEP / 2, ...changes });

  it('nada nasce por 6 segundos, mesmo com a onda pronta', () => {
    let most = 0;
    const scene = atRooster({ spawnTimer: 0 });
    run(scene, breathSeconds - 2 * STEP, (current) => {
      most = Math.max(most, current.enemies.length);
    });
    expect(most).toBe(0);
  });

  it('quem a tela mostra fica, e quem ela não mostra se recolhe com a vida que tinha', () => {
    const base = atRooster();
    const seen = createEnemy(base, { x: 24.5, y: 11.5 }, { uid: 1, hp: 300 });
    const aside = createEnemy(base, { x: 27.5, y: 11.5 }, { uid: 2, hp: 250 });
    const below = createEnemy(base, { x: 15.5, y: 18.2 }, { uid: 3 });
    const { scene, events, kills } = run(
      { ...base, enemies: [seen, aside, below] },
      STEP,
    );

    expect(scene.enemies.map((enemy) => enemy.uid)).toEqual([1]);
    expect(scene.forest.retreated).toEqual([0.25, 1]);
    // Recolher não é derrotar: nada na bolsa, na barra de bênção nem nos eventos
    expect(kills).toEqual([]);
    expect(scene.blessingKills).toBe(0);
    expect(hasEvent(events, 'defeat')).toBe(false);
  });

  it('em nenhum lugar dos dois mapas some uma visagem que está na tela', () => {
    for (const map of EXPEDITION_MAPS) {
      const tiles = listFreeTileCenters(map);

      for (const player of tiles) {
        const base = atRooster({ mapId: map.id, playerX: player.x, playerY: player.y });
        const template = createEnemy(base, player);
        const enemies = tiles.map((spot, uid) => ({ ...template, ...spot, uid }));
        const { scene } = run({ ...base, enemies, invulnerableSeconds: 9 }, STEP);
        // A mesma conta da câmera do canvas (getCamera, em mapRenderer.ts)
        const width = VIEW_WIDTH_PX / TILE_PX;
        const height = VIEW_HEIGHT_PX / TILE_PX;
        const left = Math.max(0, Math.min(player.x - width / 2, 32 - width));
        const top = Math.max(0, Math.min(player.y - height / 2, 20 - height));
        const seen = tiles.filter(
          ({ x, y }) => x >= left && x <= left + width && y >= top && y <= top + height,
        );
        expect(scene.enemies.length).toBeGreaterThanOrEqual(seen.length);
        expect(scene.enemies.length + scene.forest.retreated.length).toBe(tiles.length);
      }
    }
  }, 60_000);

  it('a tela do domínio é a mesma do canvas', () => {
    expect(FOREST_TURNS.viewWidth).toBe(VIEW_WIDTH_PX / TILE_PX);
    expect(FOREST_TURNS.viewHeight).toBe(VIEW_HEIGHT_PX / TILE_PX);
  });

  it('as visagens comuns perdem a pista por 3 segundos, e o Corpo-Seco não', () => {
    const base = atRooster({ bossState: 'defeated' });
    const common = createEnemy(base, { x: 18.5, y: 11.5 }, { uid: 1 });
    const boss = createEnemy(base, { x: 31, y: 17.5 }, { uid: 2, isBoss: true });
    const { scene } = run({ ...base, enemies: [common, boss] }, STEP);

    expect(scene.enemies).toHaveLength(2);
    expect(scene.enemies[0]?.confusedSeconds).toBeCloseTo(FOREST_TURNS.lostTrailSeconds, 0);
    expect(scene.enemies[1]?.confusedSeconds).toBe(0);
  });

  it('cena montada muito depois da hora não solta a virada atrasada', () => {
    const { events } = run(createScene({ elapsedSeconds: start + 10 }), 1);
    expect(hasEvent(events, 'rooster')).toBe(false);
  });
});


// =============================================================================
// =============================================================================
// C H E G A D A

describe('chegada da virada', () => {
  it('volta quem se recolheu, com a mesma parte da vida e no nível da hora', () => {
    for (const turnId of TURN_IDS.filter((id) => id !== 'estouro')) {
      const scene = beforeTurn(turnId, { elapsedSeconds: 146 });
      scene.forest.retreated = [0.25, 0.5, 1, 1, 1, 0.75, 1, 0.1];
      const { enemies, forest } = run(scene, STEP).scene;
      const level = getWaveLevel(scene.baseLevel, getExpeditionMap(BEIRA), 146);

      expect(enemies).toHaveLength(8);
      expect(forest.retreated).toEqual([]);
      expect(enemies.every((enemy) => enemy.level === level)).toBe(true);
      expect(enemies[0]?.hp).toBe(Math.ceil((enemies[0]?.maxHp ?? 0) * 0.25));
      expect(enemies[7]?.hp).toBe(Math.ceil((enemies[7]?.maxHp ?? 0) * 0.1));
    }
  });

  it('chegam no mínimo 6, mesmo sem ninguém recolhido, sem passar do teto do mapa', () => {
    for (const turnId of TURN_IDS) {
      expect(run(beforeTurn(turnId), STEP).scene.enemies).toHaveLength(FOREST_TURNS.minEnemies);

      const crowded = beforeTurn(turnId);
      const cap = getEnemyCap(crowded);
      crowded.enemies = Array.from({ length: cap - 2 }, (_, uid) =>
        createEnemy(crowded, { x: 5.5, y: 1.5 }, { uid: 100 + uid }),
      );
      const full = run(crowded, STEP).scene;
      // Só a fila do Estouro passa do teto, até o tamanho mínimo dela
      const arrived = turnId === 'estouro' ? FOREST_TURNS.stampede.minLine : 2;
      expect(countRegularEnemies(full)).toBe(cap - 2 + arrived);
    }
  });

  it('quem não coube volta com a onda de sempre, também com a vida que tinha', () => {
    const scene = beforeTurn('estouro', { spawnTimer: 0 });
    scene.forest.retreated = Array.from({ length: 20 }, () => 0.5);
    scene.forest.secondsLeft = STEP / 2;
    const arrived = run(scene, STEP).scene;
    const waiting = arrived.forest.retreated.length;
    expect(waiting).toBeGreaterThan(0);

    const after = run(
      { ...arrived, enemies: [], forest: { ...arrived.forest, phase: 'none', turnId: null } },
      STEP,
    ).scene;
    expect(after.enemies).toHaveLength(1);
    expect(after.enemies[0]?.hp).toBe(Math.ceil((after.enemies[0]?.maxHp ?? 0) / 2));
    expect(after.forest.retreated).toHaveLength(waiting - 1);
  });

  it('nos dois mapas, em todo ladrilho livre, a virada chega inteira e em lugar que vale', () => {
    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map)) {
        for (const turnId of TURN_IDS) {
          const scene = beforeTurn(turnId, {
            mapId: map.id,
            playerX: player.x,
            playerY: player.y,
          });
          const { enemies } = run(scene, STEP).scene;
          // A fila do Estouro deixa vazio o lugar que não cabe; as outras vêm completas
          const least = turnId === 'estouro' ? 5 : FOREST_TURNS.minEnemies;
          expect(enemies.length).toBeGreaterThanOrEqual(least);

          for (const enemy of enemies) {
            // Um passo de perseguição cabe na folga
            expect(getDistance(enemy, player)).toBeGreaterThan(minPlayerDistance - 0.2);
            expect(isWalkablePosition(map, enemy.x, enemy.y)).toBe(true);
          }
        }
      }
    }
  }, 60_000);

  it('a onda para na virada e recomeça depois dela', () => {
    const scene = beforeTurn('atoleiro', { spawnTimer: 0 });
    const during = run(scene, turnSeconds - 1).scene;
    expect(during.nextEnemyUid).toBe(scene.nextEnemyUid + FOREST_TURNS.minEnemies);
    const after = run(during, 6).scene;
    expect(after.forest.phase).toBe('none');
    expect(after.nextEnemyUid).toBeGreaterThan(during.nextEnemyUid);
  });
});


// =============================================================================
// =============================================================================
// E S T O U R O

describe('Estouro', () => {
  const arrive = (changes: Partial<ExpeditionScene> = {}) =>
    run(beforeTurn('estouro', changes), STEP).scene;

  it('nos dois mapas, a fila cabe em todo ladrilho livre, na tela e do lado certo', () => {
    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map)) {
        const line = planStampede(map, player);
        expect(line.spots.length).toBeGreaterThanOrEqual(5);

        for (const spot of line.spots) {
          expect(isInRect(spot, getViewRect(map, player))).toBe(true);
        }
      }
    }
  });

  it('com o mapa cheio, a fila ainda sai com 5, em todo ladrilho livre dos dois mapas', () => {
    const { minLine } = FOREST_TURNS.stampede;
    expect(minLine).toBe(5);

    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map)) {
        const place = { mapId: map.id, playerX: player.x, playerY: player.y };
        const scene = beforeTurn('estouro', place);
        const cap = getEnemyCap(scene);
        const still = { confusedSeconds: 99, waitSeconds: 99 };
        scene.enemies = Array.from({ length: cap }, (_, uid) =>
          createEnemy(scene, { x: 5.5, y: 9.5 }, { uid: 100 + uid, ...still }),
        );
        expect(countRegularEnemies(run(scene, STEP).scene)).toBe(cap + minLine);
      }
    }
  }, 60_000);

  it('todos avisam juntos, 1,1 s, e correm paralelos, sem mirar a personagem', () => {
    const scene = arrive();
    expect(scene.enemies.every((enemy) => enemy.enemyId === VULTO)).toBe(true);
    expect(new Set(scene.enemies.map((enemy) => enemy.phaseSeconds)).size).toBe(1);
    expect(scene.enemies.every((enemy) => enemy.behaviorPhase === 'windup')).toBe(true);

    // A personagem sai do lugar no meio do aviso: o rumo não muda
    const running = run({ ...scene, playerY: 3.5 }, 1.2).scene;
    expect(running.enemies.every((enemy) => enemy.behaviorPhase === 'dash')).toBe(true);
    expect(new Set(running.enemies.map(({ dashX, dashY }) => `${dashX},${dashY}`)).size).toBe(1);
  });

  it('parada na frente da fila, a personagem leva; atrás de uma árvore, não', () => {
    const map = getExpeditionMap(BEIRA);
    const hitsAt = (spot: Point) =>
      run(arrive({ playerX: spot.x, playerY: spot.y }), 3.2).scene.stats.hitsTaken;
    // Em volta da árvore de duas por duas do meio da Beira (colunas 15 e 16, linhas 2 e 3)
    const line = planStampede(map, { x: 17.5, y: 2.5 });
    expect(line.spots.length).toBeGreaterThan(0);
    expect(hitsAt({ x: 15.5, y: 11.5 })).toBeGreaterThan(0);

    // Só a fila, sem a perseguição depois: a linha de quem está atrás da árvore para nela
    const scene = arrive({ playerX: 17.5, playerY: 2.5 });
    const lanes = readThreats(scene).charges.filter((charge) => Math.abs(charge.fromY - 2.5) < 0.6);
    for (const lane of lanes) {
      const passesPlayer = Math.min(lane.fromX, lane.toX) < 17 && Math.max(lane.fromX, lane.toX) > 18;
      expect(passesPlayer && lane.fromX < 15).toBe(false);
    }
  });

  it('corre uns 14 ladrilhos, ou até a árvore, e depois é um Vulto comum', () => {
    const scene = arrive();
    const from = new Map(scene.enemies.map((enemy) => [enemy.uid, { x: enemy.x, y: enemy.y }]));
    const isDone = (current: ExpeditionScene) =>
      current.enemies.every((enemy) => enemy.behaviorPhase === 'none');
    let farthest = 0;
    let current = scene;

    for (let index = 0; index < 80 && !isDone(current); index += 1) {
      current = run({ ...current, invulnerableSeconds: 9 }, STEP).scene;
      for (const enemy of current.enemies) {
        farthest = Math.max(farthest, getDistance(enemy, from.get(enemy.uid) ?? enemy));
      }
    }
    expect(isDone(current)).toBe(true);
    expect(farthest).toBeGreaterThan(8);
    expect(farthest).toBeLessThanOrEqual(FOREST_TURNS.stampede.distance + 0.5);
    expect(current.enemies.every((enemy) => (enemy.fixedDash ?? null) === null)).toBe(true);
  });

  it('sem a pista (Pés virados), a investida da fila não sai', () => {
    const scene = arrive();
    const lost = {
      ...scene,
      enemies: scene.enemies.map((enemy) => ({ ...enemy, confusedSeconds: 2 })),
    };
    const { enemies } = run(lost, 1.5).scene;
    expect(enemies.every((enemy) => enemy.behaviorPhase === 'none')).toBe(true);
  });

  it('a linha desenhada segue o rumo da fila, e não a personagem', () => {
    const scene = arrive();
    const before = readThreats(scene).charges;
    const after = readThreats({ ...scene, playerX: 5.5, playerY: 3.5 }).charges;
    expect(before).toHaveLength(scene.enemies.length);
    expect(after).toEqual(before);
    expect(before[0]?.progress).toBeLessThan(0.1);
  });
});


// =============================================================================
// =============================================================================
// C E R R A Ç Ã O

describe('Cerração', () => {
  it('só Neblinas, que somem juntas 3 vezes, com no máximo 5 marcas', () => {
    const scene = beforeTurn('cerracao', { elapsedSeconds: 146 });
    scene.forest.retreated = Array.from({ length: 12 }, () => 1);
    const counts: number[] = [];
    let arrived: ExpeditionScene | null = null;
    run(scene, turnSeconds + 3, (current) => {
      arrived ??= current;
      counts.push(current.enemies.filter((enemy) => enemy.reappearAt !== null).length);
    });

    expect((arrived as ExpeditionScene | null)?.enemies.every((e) => e.enemyId === MIST)).toBe(true);
    expect(Math.max(...counts)).toBe(FOREST_TURNS.fog.maxMarks);

    // Durante a virada, só há marca nas vezes marcadas: começam todas no mesmo passo
    const during = counts.slice(0, Math.floor(turnSeconds / STEP));
    const starts = during.filter((count, index) => count > 0 && during[index - 1] === 0);
    expect(starts).toEqual(Array.from({ length: FOREST_TURNS.fog.pulses }, () => 5));
  });

  it('as marcas não ficam uma em cima da outra', () => {
    const scene = beforeTurn('cerracao', { elapsedSeconds: 146 });
    scene.forest.retreated = Array.from({ length: 12 }, () => 1);
    const { enemies } = run(scene, FOREST_TURNS.fog.firstPulseSeconds + 3 * STEP).scene;
    const marks = enemies.flatMap((enemy) => enemy.reappearAt ?? []);

    expect(marks).toHaveLength(FOREST_TURNS.fog.maxMarks);
    marks.forEach((mark, index) => {
      for (const other of marks.slice(index + 1)) {
        expect(getDistance(mark, other)).toBeGreaterThanOrEqual(FOREST_TURNS.fog.markGap);
      }
    });
  });

  it('a névoa da tela fecha, fica e abre', () => {
    const scene = beforeTurn('cerracao');
    const fogs: number[] = [];
    run(scene, turnSeconds + 1, (current) => fogs.push(readForest(current).fog));

    expect(fogs[0]).toBeLessThan(0.1);
    expect(Math.max(...fogs)).toBe(1);
    expect(fogs[Math.round(turnSeconds / 2 / STEP)]).toBe(1);
    expect(fogs[fogs.length - 1]).toBe(0);
    expect(readForest(beforeTurn('atoleiro')).fog).toBe(0);
  });
});


// =============================================================================
// =============================================================================
// A T O L E I R O

describe('Atoleiro', () => {
  const puddle = (x: number, y: number, radius = 1.1): SceneMudPool => ({
    uid: 1,
    x,
    y,
    radius,
    secondsLeft: 6,
    slowMultiplier: 0.55,
  });

  it('enche o chão além do teto de sempre, sem passar do teto da virada', () => {
    const scene = beforeTurn('atoleiro', { elapsedSeconds: 146 });
    scene.forest.retreated = Array.from({ length: 10 }, () => 1);
    let most = 0;
    run(scene, turnSeconds - 1, (current) => {
      most = Math.max(most, current.mudPools.length);
    });
    expect(most).toBeGreaterThan(6);
    expect(most).toBeLessThanOrEqual(FOREST_TURNS.mire.maxPools);
  });

  it('lama nova nunca cai em cima da personagem nem fecha a saída dela', () => {
    const map = getExpeditionMap(BEIRA);
    const scene = createScene({ playerX: 15.5, playerY: 11.5 });
    expect(leavesWayOut(scene, map, puddle(15.5, 11.5))).toBe(false);
    expect(leavesWayOut(scene, map, puddle(17.5, 11.5))).toBe(true);

    // Uma roda de poças com uma brecha: a que fecha a brecha não entra
    const ring = Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * 2 * Math.PI;
      return puddle(15.5 + 2 * Math.cos(angle), 11.5 + 2 * Math.sin(angle));
    });
    const [gap, ...others] = ring;
    const almost = { ...scene, mudPools: others };
    expect(gap).toBeDefined();
    expect(leavesWayOut(almost, map, gap ?? puddle(0, 0))).toBe(false);
  });

  it('na partida, o Assombro parado na brecha não solta a poça que fecharia a saída', () => {
    const others = Array.from({ length: 7 }, (_, index) => {
      const angle = ((index + 1) / 8) * 2 * Math.PI;
      return puddle(15.5 + 2 * Math.cos(angle), 11.5 + 2 * Math.sin(angle));
    });
    const base = createScene({ elapsedSeconds: 50 });
    const still = { behaviorCooldown: 0, slowSeconds: 99, slowMultiplier: 0 };
    const mud = createEnemy(base, { x: 17.5, y: 11.5 }, still, 'assombro-do-brejo');
    const forest = {
      ...createSceneForest(['atoleiro']),
      nextTurn: 1,
      phase: 'turn' as const,
      turnId: 'atoleiro' as const,
      secondsLeft: turnSeconds,
    };
    const countPools = (mudPools: SceneMudPool[]) =>
      run({ ...base, forest, mudPools, enemies: [mud] }, STEP).scene.mudPools.length;

    expect(countPools([])).toBe(1);
    expect(countPools(others)).toBe(others.length);
  });

  it('numa virada inteira, cada poça nova deixa saída', () => {
    const map = getExpeditionMap(BEIRA);
    const scene = beforeTurn('atoleiro', { elapsedSeconds: 146 });
    scene.forest.retreated = Array.from({ length: 12 }, () => 1);
    let lastUid = 0;
    run(scene, turnSeconds - 1, (current) => {
      const newest = Math.max(0, ...current.mudPools.map((pool) => pool.uid));

      if (newest > lastUid) {
        expect(countClearDirections(current, map, current.mudPools)).toBeGreaterThanOrEqual(
          FOREST_TURNS.mire.clearDirections,
        );
      }
      lastUid = Math.max(lastUid, newest);
    });
    expect(lastUid).toBeGreaterThan(6);
  });
});


// =============================================================================
// =============================================================================
// M U L A   S E M   C A B E Ç A

describe('Mula sem cabeça', () => {
  // Uma Mula avisando numa faixa conhecida, com o aviso no fim
  const createMule = (changes: Partial<SceneMule> = {}): SceneMule => ({
    phase: 'warn',
    secondsLeft: STEP / 2,
    passesLeft: 0,
    isHorizontal: true,
    direction: 1,
    laneCenter: 11.5,
    position: -1,
    hitUids: [],
    hasHitPlayer: false,
    ...changes,
  });

  const withMule = (mule: SceneMule, changes: Partial<ExpeditionScene> = {}) => {
    const scene = createScene({ invulnerableSeconds: 0, ...changes });
    return {
      ...scene,
      forest: {
        ...createSceneForest(['mula']),
        nextTurn: 1,
        phase: 'turn' as const,
        turnId: 'mula' as const,
        secondsLeft: turnSeconds,
        mule,
      },
    };
  };
  const still = { slowSeconds: 99, slowMultiplier: 0, confusedSeconds: 99, waitSeconds: 99 };

  it('nos dois mapas, de todo ladrilho livre dá para sair das duas faixas', () => {
    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map)) {
        for (const isHorizontal of [true, false]) {
          const laneCenter = isHorizontal ? player.y : player.x;
          expect(hasEscape(map, player, getLaneRect(map, { isHorizontal, laneCenter }))).toBe(true);
        }
      }
    }
  });

  it('a faixa passa pela personagem, tem 3 de largura e não muda durante o aviso', () => {
    const lit = run(beforeTurn('mula'), 2 * STEP).scene;
    const frame = readForest(lit);
    const mule = frame.mule;
    expect(frame).toMatchObject({ phase: 'turn', turnId: 'mula', turnName: 'Mula sem cabeça' });

    if (mule === null) {
      throw new Error('A faixa deveria estar acesa.');
    }
    const lane = {
      left: mule.laneX,
      top: mule.laneY,
      right: mule.laneX + mule.laneWidth,
      bottom: mule.laneY + mule.laneHeight,
    };
    expect(Math.min(mule.laneWidth, mule.laneHeight)).toBeCloseTo(3, 6);
    expect(isInRect({ x: lit.playerX, y: lit.playerY }, lane)).toBe(true);
    expect(mule).toMatchObject({ isCrossing: false });
    expect(mule.warnProgress).toBeLessThan(0.1);

    const later = readForest(run({ ...lit, playerX: 4.5, playerY: 3.5 }, 2).scene).mule;
    expect(later).toMatchObject({ laneX: mule.laneX, laneY: mule.laneY, isCrossing: false });
    expect(later?.warnProgress).toBeGreaterThan(0.75);
  });

  it('atravessa o mapa inteiro, por cima de árvore e água, e avisa quando sai', () => {
    const scene = withMule(createMule({ laneCenter: 2.5 }), { invulnerableSeconds: 99 });
    const xs: number[] = [];
    const { events } = run(scene, 3, (current) => {
      const mule = readForest(current).mule;
      if (mule?.isCrossing === true) {
        xs.push(mule.x);
      }
    });
    expect(hasEvent(events, 'mulePass')).toBe(true);
    expect(Math.min(...xs)).toBeLessThan(1);
    expect(Math.max(...xs)).toBeGreaterThan(31);
  });

  it('tira 60% da vida das comuns, 8% do chefe e 12% da pessoa, uma vez por passada', () => {
    const scene = withMule(createMule(), { playerHp: 1000, playerMaxHp: 1000 });
    const inside = createEnemy(scene, { x: 25.5, y: 12.5 }, { uid: 1, ...still });
    const outside = createEnemy(scene, { x: 25.5, y: 15.5 }, { uid: 2, ...still });
    const boss = createEnemy(scene, { x: 28.5, y: 11.5 }, { uid: 3, isBoss: true, ...still });
    const after = run({ ...scene, enemies: [inside, outside, boss] }, 3).scene;
    const hpOf = (uid: number) => after.enemies.find((enemy) => enemy.uid === uid)?.hp;

    expect(hpOf(1)).toBeCloseTo(400, 6);
    expect(hpOf(2)).toBe(1000);
    expect(hpOf(3)).toBeCloseTo(920, 6);
    expect(after.playerHp).toBe(880);
    expect(after.stats.hitsTaken).toBe(1);
  });

  it('não fere quem está invulnerável nem quem saiu da faixa', () => {
    const wind = withMule(createMule(), { invulnerableSeconds: 99 });
    const outside = withMule(createMule(), { playerY: 14.5 });
    expect(run(wind, 3).scene.stats.hitsTaken).toBe(0);
    expect(run(outside, 3).scene.stats.hitsTaken).toBe(0);
  });

  it('a visagem que ela derruba conta como derrotada: bolsa, bênção e evento', () => {
    const scene = withMule(createMule(), { invulnerableSeconds: 99 });
    const weak = createEnemy(scene, { x: 25.5, y: 11.5 }, { uid: 1, hp: 500, ...still });
    // Vencido o Corpo-Seco, ninguém nasce para encher a tela
    const alone = { ...scene, enemies: [weak], bossState: 'defeated' as const };
    const { scene: after, events, kills } = run(alone, 3);

    expect(after.enemies).toEqual([]);
    expect(kills).toEqual([{ enemyId: MIST, stage: weak.level, zoneId: 'mata-atlantica' }]);
    expect(after.blessingKills).toBe(1);
    expect(hasEvent(events, 'defeat')).toBe(true);
  });

  it('são 3 passadas por virada, alternando o lado, e todas cabem nela', () => {
    const scene = beforeTurn('mula', { invulnerableSeconds: 99 });
    const directions: number[] = [];
    let warns = 0;
    const { scene: after } = run(scene, turnSeconds, (current, events) => {
      warns += events.filter((event) => event.type === 'muleWarn').length;
      if (hasEvent(events, 'mulePass')) {
        directions.push(current.forest.mule?.direction ?? 0);
      }
    });

    expect(warns).toBe(FOREST_TURNS.mule.passes);
    expect(directions).toHaveLength(FOREST_TURNS.mule.passes);
    directions.slice(1).forEach((direction, index) => {
      expect(direction).toBe(-(directions[index] ?? 0));
    });
    expect(after.forest.mule).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// R O B Ô

describe('o robô nas viradas', () => {
  // Quem joga decide a cada 0,3 s, a reação de referência
  const REACTION = 0.3;

  // Golpes da Mula ou da fila com o robô no comando, sem mais visagens atrapalhando
  function playTurn(scene: ExpeditionScene, seconds: number): ExpeditionScene {
    const brain = createBrain(getExpeditionMap(scene.mapId));
    const random = createSeededRandom(4);
    let current = scene;
    let input = STOPPED;

    for (let index = 0; index < Math.round(seconds / STEP); index += 1) {
      if (index % Math.round(REACTION / STEP) === 0) {
        input = decide(current, brain, BOT_PROFILES.objetivos, REACTION);
      }
      current = advanceScene(current, [], { ...input, useSpecial: false }, STEP, random).scene;
    }
    return current;
  }

  it('sai da faixa da Mula nos dois mapas; parado, leva', () => {
    for (const map of EXPEDITION_MAPS) {
      const tiles = listFreeTileCenters(map).filter((_, index) => index % 23 === 0);

      for (const player of tiles) {
        const scene = beforeTurn('mula', { mapId: map.id, playerX: player.x, playerY: player.y });
        // Vencido o Corpo-Seco, o mínimo na tela não vale: só a Mula pega
        const alone = { enemies: [], spawnTimer: 1e9, bossState: 'defeated' as const };
        const lit = { ...run(scene, STEP).scene, ...alone };
        const seconds = FOREST_TURNS.mule.warnSeconds + 2.2;
        expect(run(lit, seconds).scene.stats.hitsTaken).toBe(1);
        expect(playTurn(lit, seconds).stats.hitsTaken).toBe(0);
      }
    }
  });

  it('sai da linha do Estouro na maior parte dos lugares; parado, quase sempre leva', () => {
    let still = 0;
    let played = 0;
    let places = 0;

    for (const map of EXPEDITION_MAPS) {
      const tiles = listFreeTileCenters(map).filter((_, index) => index % 23 === 0);

      for (const player of tiles) {
        const scene = beforeTurn('estouro', { mapId: map.id, playerX: player.x, playerY: player.y });
        const line = run(scene, STEP).scene;
        // Só a corrida: quem acaba de correr sai do mapa, para não contar a perseguição depois
        const countHits = (play: (from: ExpeditionScene, seconds: number) => ExpeditionScene) => {
          let current = line;
          while (current.enemies.length > 0) {
            current = play(current, REACTION);
            current.enemies = current.enemies.filter((enemy) => enemy.behaviorPhase !== 'none');
          }
          return current.stats.hitsTaken;
        };
        places += 1;
        still += countHits((from, seconds) => run(from, seconds).scene) > 0 ? 1 : 0;
        played += countHits(playTurn) > 0 ? 1 : 0;
      }
    }
    expect(still / places).toBeGreaterThan(0.6);
    expect(played / places).toBeLessThan(0.25);
  });

  it('o respiro não conta como travamento', () => {
    const tracker = createStuckTracker();
    const stay = { x: 5, y: 5 };
    const isStuckAfterRest = (rests: boolean) => {
      for (let time = 0; time <= FREEZE_SECONDS + 2; time += 1) {
        trackMovement(tracker, true, 4, 4, 1, time, stay);
        if (rests && time > FREEZE_SECONDS - 6) {
          restStuckWatch(tracker, time);
        }
      }
      return isFrozen(tracker, FREEZE_SECONDS + 2);
    };
    expect(isStuckAfterRest(true)).toBe(false);
    tracker.samples = [];
    tracker.lastSampleAt = -Infinity;
    expect(isStuckAfterRest(false)).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// L E I T U R A   P A R A   A   T E L A

describe('leitura das viradas', () => {
  it('fora delas, nada; no respiro, a que vem e o tempo que falta', () => {
    expect(readForest(createScene())).toEqual({
      phase: 'none',
      turnId: null,
      turnName: null,
      secondsLeft: 0,
      mule: null,
      fog: 0,
      stumps: [],
      botija: null,
    });

    const start = startSeconds[0] ?? 0;
    const scene = createScene({ elapsedSeconds: start - STEP / 2 });
    const frame = readForest(run(scene, 1).scene);
    expect(frame).toMatchObject({ phase: 'breath', turnId: scene.forest.order[0], mule: null });
    expect(frame.turnName).not.toBeNull();
    expect(frame.secondsLeft).toBeGreaterThan(breathSeconds - 1.2);
    expect(frame.secondsLeft).toBeLessThan(breathSeconds);
  });

  it('não muda a cena', () => {
    const scene = run(beforeTurn('mula'), 1).scene;
    const copy = structuredClone(scene);
    readForest(scene);
    expect(scene).toEqual(copy);
  });

  it('o tempo da expedição não muda com as viradas', () => {
    expect(BALANCE.expeditionDurationSeconds).toBeGreaterThan(
      Math.max(...startSeconds) + breathSeconds + turnSeconds,
    );
  });
});
