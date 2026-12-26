/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/chase.test.ts
 * O que faz: confere o caminho das visagens até a personagem (src/domain/expeditionPaths.ts e
 * chasePlayer, em src/domain/expeditionEnemies.ts): contornam árvore e água, nunca travam em
 * quina nem em corredor, vão reto com a linha livre, e o chefe também. A investida continua reta.
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, EXPEDITION_MAPS } from '../src/data';
import { getExpeditionMap } from '../src/domain/catalog';
import { createSceneEnemy, getAggroRange } from '../src/domain/expeditionEnemies';
import { createSceneForest } from '../src/domain/expeditionForest';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { getChasePoint } from '../src/domain/expeditionPaths';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import {
  getDistance,
  hasClearWalk,
  isWalkablePosition,
  listFreeTileCenters,
} from '../src/domain/sceneGeometry';
import type { Point } from '../src/domain/sceneGeometry';
import type { ExpeditionMapDef, ExpeditionScene, SceneEnemy } from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';
import { readScene } from '../tools/robo/sceneReader';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const MIST = 'visagem-da-neblina';
const VULTO = 'vulto-da-capoeira';
const BOSS = 'corpo-seco';
const STOPPED = { moveX: 0, moveY: 0, useSpecial: false };
const STEP = 0.05;
const LATE = 200; // segundos de partida em que a pista já vai longe
const TRAIL = getAggroRange(LATE);

interface Chase {
  mapId?: string;
  from: Point;
  player: Point;
  enemyId?: string;
}

// Cena com uma visagem só, com a pista e sem usar o jeito dela. O chefe já saiu, então ninguém
// nasce para encher a tela.
function createChase({ mapId = BEIRA, from, player, enemyId = MIST }: Chase): ExpeditionScene {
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
  const enemy = createSceneEnemy(scene, enemyId, from, createSeededRandom(2), enemyId === BOSS);
  return {
    ...scene,
    elapsedSeconds: LATE,
    forest: createSceneForest([]),
    bossState: 'defeated',
    spawnTimer: 1e9,
    footprintTimer: 1e9,
    playerX: player.x,
    playerY: player.y,
    enemies: [{ ...enemy, behaviorCooldown: 1e9 }],
  };
}

const getFirst = (scene: ExpeditionScene): SceneEnemy => {
  const enemy = scene.enemies[0];
  if (enemy === undefined) {
    throw new Error('A visagem sumiu.');
  }
  return enemy;
};

interface Trip {
  seconds: number; // até encostar, ou Infinity
  longestStop: number; // maior tempo quase sem sair do lugar
  length: number; // ladrilhos andados
}

// A personagem parada: a visagem tem de chegar nela sem parar no caminho e sem entrar em árvore
function walkToPlayer(chase: Chase, limitSeconds = 60): Trip {
  const map = getExpeditionMap(chase.mapId ?? BEIRA);
  const random = createSeededRandom(3);
  let scene = createChase(chase);
  let stop = 0;
  let longestStop = 0;
  let length = 0;

  for (let seconds = 0; seconds < limitSeconds; seconds += STEP) {
    const before = getFirst(scene);
    if (getDistance(before, chase.player) <= BALANCE.enemyContactRange) {
      return { seconds, longestStop, length };
    }
    scene = advanceScene(scene, [], STOPPED, STEP, random).scene;
    const after = getFirst(scene);
    const moved = getDistance(before, after);
    length += moved;
    stop = moved < 0.01 ? stop + STEP : 0;
    longestStop = Math.max(longestStop, stop);
    expect(isWalkablePosition(map, after.x, after.y)).toBe(true);
  }
  return { seconds: Infinity, longestStop, length };
}


// =============================================================================
// =============================================================================
// A T R Á S   D E   O B S T Á C U L O

describe('contorna árvore e água até a personagem', () => {
  // Lugares da Beira da Mata em que a visagem de antes parava
  const places: [string, Point, Point][] = [
    ['do outro lado de um bloco 2 x 2', { x: 13.5, y: 13 }, { x: 8.5, y: 13 }],
    ['do outro lado do bloco, de cima para baixo', { x: 11, y: 10.5 }, { x: 11, y: 15.5 }],
    ['do outro lado da lagoa', { x: 10, y: 3.5 }, { x: 10, y: 8.5 }],
    ['do outro lado da lagoa, deitada', { x: 5.5, y: 5.5 }, { x: 14.5, y: 5.5 }],
    ['na quina de dentro da árvore em cruz', { x: 21.5, y: 5.5 }, { x: 23.5, y: 7.5 }],
    ['atrás da árvore sozinha, encostada na borda', { x: 19.5, y: 1.5 }, { x: 23.5, y: 1.5 }],
  ];

  it.each(places)('%s', (_, from, player) => {
    expect(hasClearWalk(getExpeditionMap(BEIRA), from, player)).toBe(false);

    for (const enemyId of [MIST, BOSS]) {
      const trip = walkToPlayer({ from, player, enemyId });
      const share = enemyId === BOSS ? BALANCE.expeditionBossSpeedMultiplier : 1;
      expect(trip.longestStop).toBeLessThan(0.2);
      // Nenhum desvio destes passa de 6 ladrilhos a mais que a linha reta
      expect(trip.length).toBeLessThan(getDistance(from, player) + 6);
      expect(trip.seconds).toBeLessThan(trip.length / (BALANCE.enemyChaseSpeed * share) + 0.3);
    }
  });

  it('corredor de um ladrilho, com curvas: passa sem raspar', () => {
    const map: ExpeditionMapDef = {
      ...getExpeditionMap(BEIRA),
      layout: [
        'TTTTTTTTT',
        'T.TTT...T',
        'T.T...T.T',
        'T...TTT.T',
        'TTTTT...T',
        'TTTTTTTTT',
      ],
    };
    const player = { x: 5.7, y: 4.3 };
    let spot: Point = { x: 1.3, y: 1.3 };
    let steps = 0;

    while (getDistance(spot, player) > 0.5 && steps < 400) {
      const point = getChasePoint(map, spot, player);
      const distance = getDistance(spot, point);
      const length = Math.min(0.11, distance);
      spot = {
        x: spot.x + ((point.x - spot.x) / distance) * length,
        y: spot.y + ((point.y - spot.y) / distance) * length,
      };
      expect(isWalkablePosition(map, spot.x, spot.y)).toBe(true);
      steps += 1;
    }
    // 15 ladrilhos de corredor, a 0,11 por passo
    expect(steps).toBeLessThan(150);
  });

  it('sem caminho nenhum, vai reto, como antes', () => {
    const map: ExpeditionMapDef = {
      ...getExpeditionMap(BEIRA),
      layout: ['TTTTT', 'T.T.T', 'TTTTT'],
    };
    const player = { x: 3.5, y: 1.5 };
    expect(getChasePoint(map, { x: 1.5, y: 1.5 }, player)).toEqual(player);
  });
});


// =============================================================================
// =============================================================================
// O S   D O I S   M A P A S   I N T E I R O S

describe('todo ladrilho livre dos dois mapas', () => {
  it('leva à personagem em qualquer outro ladrilho livre, sem passo que bata em árvore', () => {
    for (const map of EXPEDITION_MAPS) {
      const tiles = listFreeTileCenters(map);
      const broken: string[] = [];

      for (const player of tiles) {
        // Do centro de um ladrilho, o ponto seguinte é a personagem ou o centro de outro. Se a
        // linha até ele está livre e dele se chega, do primeiro também se chega.
        const arrives = new Map<string, boolean>();
        const reaches = (from: Point, depth = 0): boolean => {
          const key = `${from.x},${from.y}`;
          const known = arrives.get(key);
          if (known !== undefined || depth > tiles.length) {
            return known ?? false;
          }
          const point = getChasePoint(map, from, player);
          const isClear = hasClearWalk(map, from, point);
          const isThere = getDistance(point, player) < 1e-9;
          const result = isClear && (isThere || reaches(point, depth + 1));
          arrives.set(key, result);
          return result;
        };
        broken.push(...tiles.filter((from) => !reaches(from)).map((from) => `${from.x},${from.y}`));
      }
      expect(broken).toEqual([]);
    }
  }, 60_000);

  it('andando de verdade, de pontos fora do centro, chega sem parar no caminho', () => {
    let cases = 0;

    for (const map of EXPEDITION_MAPS) {
      const tiles = listFreeTileCenters(map);
      const starts = tiles.filter((_, index) => index % 41 === 0);
      const goals = tiles.filter((_, index) => index % 53 === 7);

      for (const goal of goals) {
        for (const start of starts) {
          // Encostada nas beiras do ladrilho, onde o corpo passa mais perto da quina
          const from = { x: start.x - 0.19, y: start.y + 0.19 };
          const player = { x: goal.x + 0.19, y: goal.y - 0.19 };
          if (getDistance(from, player) > TRAIL) {
            continue; // longe demais para ter a pista: passeia
          }
          const enemyId = cases % 2 === 0 ? MIST : BOSS;
          const trip = walkToPlayer({ mapId: map.id, from, player, enemyId });
          expect(trip.seconds).toBeLessThan(Infinity);
          expect(trip.longestStop).toBeLessThan(0.2);
          cases += 1;
        }
      }
    }
    expect(cases).toBeGreaterThan(150);
  }, 60_000);
});


// =============================================================================
// =============================================================================
// R E T O   Q U A N D O   D Á

describe('com a linha livre', () => {
  it('vai em linha reta até encostar', () => {
    const from = { x: 13.5, y: 11.5 };
    const player = { x: 24.2, y: 16.1 };
    const trip = walkToPlayer({ from, player });
    expect(hasClearWalk(getExpeditionMap(BEIRA), from, player)).toBe(true);
    // O passo para a 0,48 do centro da personagem. O último pode passar um pouco da encostada
    expect(trip.length).toBeCloseTo(getDistance(from, player) - BALANCE.enemyContactRange, 0);
  });

  it('a linha conta a largura do corpo, e não só o centro', () => {
    const map = getExpeditionMap(BEIRA);
    // O bloco 2 x 2 vai de (10, 12) a (12, 14). A linha do centro passa a 0,2 dele
    expect(hasClearWalk(map, { x: 8.5, y: 11.8 }, { x: 13.5, y: 11.8 }, 0.1)).toBe(true);
    expect(hasClearWalk(map, { x: 8.5, y: 11.8 }, { x: 13.5, y: 11.8 })).toBe(false);
    expect(hasClearWalk(map, { x: 8.5, y: 11.6 }, { x: 13.5, y: 11.6 })).toBe(true);
  });

  it('a conta do caminho reto bate com andar por ele em passos bem curtos', () => {
    const random = createSeededRandom(4);

    for (const map of EXPEDITION_MAPS) {
      const tiles = listFreeTileCenters(map);

      for (let index = 0; index < 400; index += 1) {
        const pick = () => tiles[Math.floor(random() * tiles.length)] ?? { x: 0, y: 0 };
        const shift = () => (random() - 0.5) * 0.38;
        const from = { x: pick().x + shift(), y: pick().y + shift() };
        const to = { x: pick().x + shift(), y: pick().y + shift() };
        let isFree = true;
        for (let part = 0; part <= 1000 && isFree; part += 1) {
          const along = part / 1000;
          const x = from.x + (to.x - from.x) * along;
          const y = from.y + (to.y - from.y) * along;
          isFree = isWalkablePosition(map, x, y);
        }
        const isClear = hasClearWalk(map, from, to);
        // A conta exata pode ver um raspão que os passos pulam, nunca o contrário
        expect(isClear && !isFree).toBe(false);
        if (!isClear && isFree) {
          expect(hasClearWalk(map, from, to, BALANCE.bodyRadius - 0.03)).toBe(true);
        }
      }
    }
  });

  it('a investida do Vulto continua reta e para na árvore, que é o abrigo', () => {
    // Bloco 2 x 2 no meio da linha
    const scene = createChase({
      from: { x: 13.5, y: 12.5 },
      player: { x: 8.5, y: 12.5 },
      enemyId: VULTO,
    });
    const dash = { behaviorPhase: 'dash' as const, dashX: -1, dashY: 0, dashLeft: 5 };
    const rushing = { ...scene, enemies: [{ ...getFirst(scene), ...dash }] };
    const after = advanceScene(rushing, [], STOPPED, 0.6, createSeededRandom(1));
    const vulto = getFirst(after.scene);
    expect(after.events.some((event) => event.type === 'hurt')).toBe(false);
    expect(vulto.x).toBeGreaterThan(12);
  });
});


// =============================================================================
// =============================================================================
// M E M Ó R I A   E   R O B Ô

describe('o caminho não guarda estado do jogo', () => {
  it('o resultado é o mesmo com a memória cheia ou vazia', () => {
    const map = getExpeditionMap('brejo-escuro');
    const tiles = listFreeTileCenters(map).filter((_, index) => index % 13 === 0);

    for (const player of tiles) {
      const fresh = { ...map }; // outro objeto: a memória dele começa vazia
      for (const from of tiles) {
        expect(getChasePoint(fresh, from, player)).toEqual(getChasePoint(map, from, player));
      }
    }
  });

  it('o canto do ladrilho em que a pessoa pisa primeiro não muda o caminho de ninguém', () => {
    const corners = [-0.45, 0, 0.45].flatMap((x) => [-0.45, 0.45].map((y) => ({ x, y })));

    for (const mapId of [BEIRA, 'brejo-escuro']) {
      const map = getExpeditionMap(mapId);
      const tiles = listFreeTileCenters(map).filter((_, index) => index % 17 === 0);

      for (const center of tiles) {
        for (const first of corners) {
          const warm = { ...map }; // memória vazia, que o primeiro canto enche
          const player = { x: center.x + 0.45, y: center.y + 0.45 };
          const stepped = { x: center.x + first.x, y: center.y + first.y };
          tiles.forEach((from) => getChasePoint(warm, from, stepped));

          const cold = { ...map };
          for (const from of tiles) {
            expect(getChasePoint(warm, from, player)).toEqual(getChasePoint(cold, from, player));
          }
        }
      }
    }
  });

  it('a cena não ganha nada do caminho, então ele não chega ao salvamento', () => {
    const scene = createChase({ from: { x: 13.5, y: 13 }, player: { x: 8.5, y: 13 } });
    const after = advanceScene(scene, [], STOPPED, STEP, createSeededRandom(1)).scene;
    expect(Object.keys(after).sort()).toEqual(Object.keys(scene).sort());
    expect(Object.keys(getFirst(after)).sort()).toEqual(Object.keys(getFirst(scene)).sort());
  });

  it('o robô lê o mesmo desvio que o motor faz', () => {
    const player = { x: 8.5, y: 13 };
    const from = { x: 13.5, y: 13 };
    const behind = readScene(createChase({ from, player })).threats[0];
    const open = readScene(createChase({ from: { x: 8.5, y: 17.5 }, player })).threats[0];
    expect(behind?.detour).toEqual(getChasePoint(getExpeditionMap(BEIRA), from, player));
    expect(open?.detour).toBeNull();
  });
});
