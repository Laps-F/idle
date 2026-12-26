/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/prizes.test.ts
 * O que faz: testa os prêmios das viradas da mata (docs/expedicao-variada.md, parte 3): os tocos
 * (src/domain/expeditionStumps.ts), a Botija (src/domain/expeditionBotija.ts), a bênção de prêmio,
 * que não mexe na barra (src/domain/expeditionBlessings.ts), a leitura para a tela e o robô.
 */

import { describe, expect, it } from 'vitest';

import { BLESSINGS, EXPEDITION_MAPS, FOREST_TURNS } from '../src/data';
import { getExpeditionMap } from '../src/domain/catalog';
import {
  chooseBlessing,
  getBlessingKillsNeeded,
  grantBlessingChoice,
} from '../src/domain/expeditionBlessings';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import { createSceneForest } from '../src/domain/expeditionForest';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { getLaneRect } from '../src/domain/expeditionMule';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import { getOpenShare, pickStumpSpots } from '../src/domain/expeditionStumps';
import {
  getDistance,
  getExitDistance,
  isInRect,
  isWalkablePosition,
  listFreeTileCenters,
  listTilesInReach,
} from '../src/domain/sceneGeometry';
import type { Point } from '../src/domain/sceneGeometry';
import type {
  ExpeditionFighter,
  ExpeditionInput,
  ExpeditionScene,
  ForestTurnId,
  SceneEnemy,
  SceneEvent,
  SceneForest,
  SceneMule,
} from '../src/domain/types';
import { readForest } from '../src/store/forestSelectors';
import { createSeededRandom } from '../src/utils/random';
import { createBrain, decide } from '../tools/robo/brain';
import { createNavGrid, getDistanceField, getPathDistance, toTile } from '../tools/robo/navigation';
import { BOT_PROFILES } from '../tools/robo/profiles';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const STEP = 0.05;
const STOPPED: ExpeditionInput = { moveX: 0, moveY: 0, useSpecial: false };
const { stumps: STUMPS, botija: BOTIJA, turnSeconds } = FOREST_TURNS;
const HOLD_STEPS = Math.round(STUMPS.holdSeconds / STEP);
// Todas as bênçãos no máximo: não sobra nenhuma para oferecer
const ALL_TAKEN = Object.fromEntries(BLESSINGS.map(({ id, maxStacks }) => [id, maxStacks]));

// Cena de verdade no meio de uma virada, sem visagens e com a barra de bênção vazia
function createScene(
  forest: Partial<SceneForest> = {},
  changes: Partial<ExpeditionScene> = {},
): ExpeditionScene {
  const scene = createExpeditionScene(
    {
      mapId: changes.mapId ?? BEIRA,
      fighters: [{ encantadoId: 'saci', maxHp: 1000, damage: 10 }],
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
    elapsedSeconds: 46,
    enemies: [],
    forest: {
      ...createSceneForest(['atoleiro']),
      nextTurn: 1,
      phase: 'turn',
      turnId: 'atoleiro',
      secondsLeft: turnSeconds,
      ...forest,
    },
    ...changes,
  };
}

// Cena no fim do respiro: a virada pedida chega no próximo passo
function beforeTurn(turnId: ForestTurnId, changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  return createScene({ phase: 'breath', turnId, secondsLeft: STEP / 2 }, changes);
}

// Os dois tocos num lugar conhecido, um deles debaixo da personagem
function withStumps(prize: 'cura' | 'bencao', changes: Partial<ExpeditionScene> = {}) {
  const other = prize === 'cura' ? 'bencao' : 'cura';
  return createScene(
    {
      stumps: [
        { x: 15.5, y: 11.5, prize, heldSeconds: 0 },
        { x: 22.5, y: 11.5, prize: other, heldSeconds: 0 },
      ],
    },
    changes,
  );
}

interface Run {
  scene: ExpeditionScene;
  events: SceneEvent[];
}

// Anda a cena em passos curtos, com a direção que "steer" pedir. Para na escolha de bênção.
function run(
  scene: ExpeditionScene,
  steps: number,
  steer: (scene: ExpeditionScene) => ExpeditionInput = () => STOPPED,
  watch: (scene: ExpeditionScene) => void = () => undefined,
  fighters: readonly ExpeditionFighter[] = [],
): Run {
  const random = createSeededRandom(5);
  let current = scene;
  const events: SceneEvent[] = [];

  for (let index = 0; index < steps && current.blessingOffer === null; index += 1) {
    const step = advanceScene(current, fighters, steer(current), STEP, random);
    current = step.scene;
    events.push(...step.events);
    watch(current);
  }
  return { scene: current, events };
}

const ofType = <Type extends SceneEvent['type']>(events: SceneEvent[], type: Type) =>
  events.filter((event): event is Extract<SceneEvent, { type: Type }> => event.type === type);

// Uma visagem forte e parada num ponto
function createEnemy(scene: ExpeditionScene, spot: Point, uid: number): SceneEnemy {
  const enemy = createSceneEnemy(scene, 'visagem-da-neblina', spot, createSeededRandom(9));
  return { ...enemy, uid, hp: 1e6, maxHp: 1e6, damage: 0, behaviorCooldown: 999 };
}


// =============================================================================
// =============================================================================
// O N D E   O S   T O C O S   A C E N D E M

describe('onde os tocos acendem', () => {
  // Ângulo entre dois pontos vistos da personagem, em graus
  const getAngle = (player: Point, first: Point, second: Point): number => {
    const angle = Math.abs(
      Math.atan2(first.y - player.y, first.x - player.x) -
        Math.atan2(second.y - player.y, second.x - player.x),
    );
    return (Math.min(angle, 2 * Math.PI - angle) * 180) / Math.PI;
  };

  it('nos dois mapas, de todo ladrilho livre, com e sem a faixa da Mula, há um par', () => {
    const narrow = { withLane: 0, withoutLane: 0 };
    let cases = 0; // sem a faixa. Com ela são o dobro: deitada e em pé
    const far = { withLane: 0, withoutLane: 0 };

    for (const map of EXPEDITION_MAPS) {
      const grid = createNavGrid(map);

      for (const player of listFreeTileCenters(map)) {
        const field = getDistanceField(grid, toTile(player.x, player.y));
        const lanes = [
          null,
          getLaneRect(map, { isHorizontal: true, laneCenter: player.y }),
          getLaneRect(map, { isHorizontal: false, laneCenter: player.x }),
        ];

        for (const lane of lanes) {
          const spots = pickStumpSpots(map, player, lane, createSeededRandom(player.x * 97));
          expect(spots).toHaveLength(2);
          const [first, second] = spots as [Point, Point];
          const angle = getAngle(player, first, second);
          const isNarrow = angle < STUMPS.minAngleDegrees - 1e-6;
          const distances = spots.map((spot) => getDistance(spot, player));
          cases += lane === null ? 1 : 0;
          const kind = lane === null ? 'withoutLane' : 'withLane';
          narrow[kind] += isNarrow ? 1 : 0;
          far[kind] += Math.max(...distances) > STUMPS.maxDistance ? 1 : 0;
          expect(angle).toBeGreaterThan(45);
          // Os dois círculos nunca se cobrem
          const apart = 2 * STUMPS.reach + STUMPS.pairGap;
          expect(getDistance(first, second)).toBeGreaterThanOrEqual(apart);

          for (const spot of spots) {
            expect(getDistance(spot, player)).toBeGreaterThanOrEqual(STUMPS.minDistance);
            const walk = getPathDistance(grid, field, spot.x, spot.y);
            expect(walk).toBeLessThanOrEqual(STUMPS.maxPath);
            expect(isWalkablePosition(map, spot.x, spot.y)).toBe(true);
            // Nem o centro nem a beira do círculo pegam a passagem de volta ou a faixa
            const edge = STUMPS.reach + STUMPS.exitGap;
            expect(getExitDistance(map, spot)).toBeGreaterThanOrEqual(edge);
            expect(lane !== null && isInRect(spot, lane, STUMPS.reach)).toBe(false);
          }
        }
      }
    }
    // Um par a 90 graus quase sempre cabe perto. Nos cantos, os lugares ficam mais longe. Com a
    // faixa da Mula acesa num canto, nem assim: vale o mais aberto
    expect(narrow.withoutLane / cases).toBeLessThan(0.01);
    expect(narrow.withLane / (2 * cases)).toBeLessThan(0.12);
    expect(far.withoutLane / cases).toBeLessThan(0.03);
    expect(far.withLane / (2 * cases)).toBeLessThan(0.2);
  }, 60_000);

  it('o círculo tem chão livre para rodar dentro dele', () => {
    const map = getExpeditionMap(BEIRA);
    let shares = 0;
    let count = 0;

    for (const player of listFreeTileCenters(map)) {
      for (const spot of pickStumpSpots(map, player, null, createSeededRandom(player.x * 97))) {
        shares += getOpenShare(map, spot);
        count += 1;
      }
    }
    expect(shares / count).toBeGreaterThan(0.85);
    // Campo aberto: tudo. No canto do mapa: pouco
    expect(getOpenShare(map, { x: 28.5, y: 12.5 })).toBe(1);
    expect(getOpenShare(map, { x: 1.5, y: 1.5 })).toBeLessThan(STUMPS.minOpenShare);
  });

  it('no meio do mapa os dois ficam sempre a 90 graus ou mais', () => {
    const player = { x: 15.5, y: 11.5 };
    for (let seed = 0; seed < 50; seed += 1) {
      const [first, second] = pickStumpSpots(
        getExpeditionMap(BEIRA),
        player,
        null,
        createSeededRandom(seed),
      ) as [Point, Point];
      expect(getAngle(player, first, second)).toBeGreaterThanOrEqual(90 - 1e-6);
    }
  });

  it('andar até um lugar contorna a água e não passa pela saída', () => {
    const map = getExpeditionMap(BEIRA);
    // Acima da lagoa de cima da Beira: o outro lado está perto em linha reta e longe andando
    const above = { x: 9.5, y: 3.5 };
    const near = listTilesInReach(map, above, 5);
    expect(getDistance(above, { x: 9.5, y: 7.5 })).toBe(4);
    expect(near).not.toContainEqual({ x: 9.5, y: 7.5 });
    expect(listTilesInReach(map, above, 10)).toContainEqual({ x: 9.5, y: 7.5 });
    // Da frente da passagem de volta, ela mesma não conta
    expect(listTilesInReach(map, { x: 2.5, y: 10.5 }, 3)).not.toContainEqual({ x: 1.5, y: 10.5 });
  });

  it('acendem dois em toda virada, um de cada prêmio, e nenhum na Botija', () => {
    for (const { id } of FOREST_TURNS.turns) {
      const { scene, events } = run(beforeTurn(id), 1);
      const prizes = scene.forest.stumps.map((stump) => stump.prize).sort();
      expect(prizes).toEqual(id === 'botija' ? [] : ['bencao', 'cura']);
      expect(ofType(events, 'stumpLit')).toHaveLength(prizes.length);
      expect(scene.forest.botija !== null).toBe(id === 'botija');
    }
  });

  it('nunca acendem na faixa que a Mula acendeu', () => {
    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map).filter((_, index) => index % 7 === 0)) {
        const place = { mapId: map.id, playerX: player.x, playerY: player.y };
        const { forest } = run(beforeTurn('mula', place), 1).scene;
        const lane = forest.mule === null ? null : getLaneRect(map, forest.mule);
        expect(forest.stumps).toHaveLength(2);

        for (const stump of forest.stumps) {
          expect(lane !== null && isInRect(stump, lane, STUMPS.reach)).toBe(false);
        }
      }
    }
  });
});


// =============================================================================
// =============================================================================
// E N C H E R   E   P A G A R

describe('encher e pagar o toco', () => {
  it('o tempo perto é somado: sair não perde o que já encheu', () => {
    const half = run(withStumps('cura'), HOLD_STEPS / 2).scene;
    expect(readForest(half).stumps[0]).toMatchObject({ isFilling: true });
    expect(readForest(half).stumps[0]?.progress).toBeCloseTo(0.5, 2);

    const away = run({ ...half, playerY: 11.5 + STUMPS.reach + 0.4 }, 40);
    expect(readForest(away.scene).stumps[0]).toMatchObject({ isFilling: false });
    expect(ofType(away.events, 'stumpPaid')).toEqual([]);

    const back = run({ ...away.scene, playerY: 11.5 }, HOLD_STEPS / 2);
    expect(ofType(back.events, 'stumpPaid')).toHaveLength(1);
  });

  it('enche em todo o círculo, até 2,6 ladrilhos, e não além', () => {
    const progressAt = (distance: number) => {
      const { scene } = run(withStumps('cura', { playerX: 15.5 - distance }), 20);
      return readForest(scene).stumps[0]?.progress;
    };
    expect(STUMPS.reach).toBe(2.6);
    expect(progressAt(STUMPS.reach - 0.01)).toBe(progressAt(0));
    expect(progressAt(STUMPS.reach - 0.01)).toBeGreaterThan(0);
    expect(progressAt(STUMPS.reach + 0.01)).toBe(0);
  });

  it('o de cura devolve 25% da vida, sem passar da vida cheia, e apaga o outro', () => {
    const { scene, events } = run(withStumps('cura', { playerHp: 300 }), HOLD_STEPS);
    expect(scene.playerHp).toBe(300 + 1000 * STUMPS.healFraction);
    expect(scene.forest).toMatchObject({ stumps: [], prizes: 1 });
    expect(ofType(events, 'stumpPaid')).toEqual([
      { type: 'stumpPaid', x: 15.5, y: 11.5, prize: 'cura' },
    ]);
    expect(ofType(events, 'stumpFaded')).toEqual([]);
    expect(run(withStumps('cura', { playerHp: 900 }), HOLD_STEPS).scene.playerHp).toBe(1000);
  });

  it('sem ninguém pagar, os dois apagam no fim da virada, e cada um avisa', () => {
    const { scene, events } = run(withStumps('cura', { playerY: 17.5 }), turnSeconds / STEP + 1);
    expect(scene.forest).toMatchObject({ phase: 'none', stumps: [], prizes: 0 });
    expect(ofType(events, 'stumpFaded').map((event) => event.prize)).toEqual(['cura', 'bencao']);
  });
});


// =============================================================================
// =============================================================================
// B Ê N Ç Ã O   D E   P R Ê M I O

describe('bênção de prêmio', () => {
  const random = createSeededRandom(8);

  it('abre uma escolha, para a cena e não mexe na barra nem no preço das próximas', () => {
    const { scene, events } = run(withStumps('bencao', { blessingKills: 1 }), HOLD_STEPS);
    expect(ofType(events, 'stumpPaid')[0]?.prize).toBe('bencao');
    expect(scene.blessingOffer).toHaveLength(3);
    expect(scene.forest.isGiftOffer).toBe(true);

    const after = chooseBlessing(scene, 0, random);
    expect(after.blessingOffer).toBeNull();
    expect(after.forest.isGiftOffer).toBe(false);
    expect(Object.values(after.blessings)).toEqual([1]);
    expect(after).toMatchObject({ blessingKills: 1, blessingsTaken: 0 });
  });

  it('com a barra cheia no mesmo passo, as duas escolhas abrem, em qualquer ordem', () => {
    const needed = getBlessingKillsNeeded(0);
    const offer = ['mao-benta', 'corpo-fechado'];
    // A barra encheu primeiro, e o prêmio chegou com a escolha dela aberta
    const barFirst = createScene({}, { blessingKills: needed, blessingOffer: offer });
    expect(grantBlessingChoice(barFirst, random)).toBe(true);
    expect(barFirst.blessingOffer).toEqual(offer);
    // O prêmio abriu primeiro, e a barra encheu com a escolha dele aberta
    const giftFirst = createScene();
    grantBlessingChoice(giftFirst, random);
    giftFirst.blessingKills = needed;

    for (const start of [barFirst, giftFirst]) {
      const second = chooseBlessing(start, 0, random);
      expect(second.blessingOffer).not.toBeNull();
      expect(second.forest.isGiftOffer).toBe(!start.forest.isGiftOffer);
      const done = chooseBlessing(second, 0, random);
      expect(done).toMatchObject({ blessingOffer: null, blessingKills: 0, blessingsTaken: 1 });
      expect(Object.values(done.blessings).reduce((sum, times) => sum + times, 0)).toBe(2);
      expect(done.forest).toMatchObject({ giftsWaiting: 0, isGiftOffer: false });
    }
  });

  it('o toco de cura paga antes da Mula: não levanta quem ela derrubou no mesmo passo', () => {
    const scene = withStumps('cura', { playerHp: 1, invulnerableSeconds: 0 });
    const [near, far] = scene.forest.stumps;

    if (near === undefined || far === undefined) {
      throw new Error('Faltou um toco.');
    }
    const mule: SceneMule = {
      phase: 'pass',
      secondsLeft: 0,
      passesLeft: 0,
      isHorizontal: true,
      direction: 1,
      laneCenter: 11.5,
      position: 15.3,
      hitUids: [],
      hasHitPlayer: false,
    };
    const stumps = [{ ...near, heldSeconds: STUMPS.holdSeconds - STEP / 2 }, far];
    const { events } = run(
      { ...scene, forest: { ...scene.forest, turnId: 'mula', mule, stumps } },
      1,
    );
    const order = events.map((event) => event.type);
    expect(order).toContain('stumpPaid');
    expect(order).toContain('hurt');
    expect(order.indexOf('stumpPaid')).toBeLessThan(order.indexOf('hurt'));
  });

  it('sem bênção para oferecer, o toco acende como cura, e o que já estava aceso cura', () => {
    const lit = run(beforeTurn('atoleiro', { blessings: ALL_TAKEN }), 1).scene;
    expect(lit.forest.stumps.map((stump) => stump.prize)).toEqual(['cura', 'cura']);

    const taken = withStumps('bencao', { blessings: ALL_TAKEN, playerHp: 300 });
    const { scene, events } = run(taken, HOLD_STEPS);
    expect(ofType(events, 'stumpPaid')[0]?.prize).toBe('cura');
    expect(scene).toMatchObject({ playerHp: 550, blessingOffer: null });
    expect(scene.forest.prizes).toBe(1);
  });

  it('a última bênção já prometida a outra escolha não é prometida de novo', () => {
    const last = createScene(
      {},
      { blessings: { ...ALL_TAKEN, 'mao-benta': 0 }, blessingOffer: ['mao-benta'] },
    );
    const max = BLESSINGS.find((blessing) => blessing.id === 'mao-benta')?.maxStacks ?? 0;
    last.blessings['mao-benta'] = max - 1;
    expect(grantBlessingChoice(last, random)).toBe(false);
    expect(last.forest.giftsWaiting).toBe(0);
  });
});


// =============================================================================
// =============================================================================
// B O T I J A

describe('Botija', () => {
  const withBotija = (x: number, y: number, changes: Partial<ExpeditionScene> = {}) =>
    createScene({ turnId: 'botija', botija: { x, y, directionX: 0, directionY: 0 } }, changes);
  const towards = (scene: ExpeditionScene): ExpeditionInput => ({
    ...STOPPED,
    moveX: (scene.forest.botija?.x ?? scene.playerX) - scene.playerX,
    moveY: (scene.forest.botija?.y ?? scene.playerY) - scene.playerY,
  });

  it('nos dois mapas, de todo ladrilho livre, aparece perto e dá para chegar nela andando', () => {
    for (const map of EXPEDITION_MAPS) {
      const grid = createNavGrid(map);

      for (const player of listFreeTileCenters(map)) {
        const place = { mapId: map.id, playerX: player.x, playerY: player.y };
        const { botija } = run(beforeTurn('botija', place), 1).scene.forest;
        expect(botija).not.toBeNull();
        const spot = botija ?? player;
        const field = getDistanceField(grid, toTile(player.x, player.y));
        expect(getDistance(spot, player)).toBeGreaterThanOrEqual(BOTIJA.minDistance);
        expect(getDistance(spot, player)).toBeLessThanOrEqual(BOTIJA.maxDistance);
        expect(getPathDistance(grid, field, spot.x, spot.y)).toBeLessThanOrEqual(BOTIJA.maxPath);
      }
    }
  }, 60_000);

  it('foge a 3,2 por segundo e nunca pisa em árvore, água, fora do mapa ou perto da saída', () => {
    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map).filter((_, index) => index % 11 === 0)) {
        const place = { mapId: map.id, playerX: player.x, playerY: player.y };
        let before = run(beforeTurn('botija', place), 1).scene.forest.botija;
        let farthest = 0;
        run(run(beforeTurn('botija', place), 1).scene, turnSeconds / STEP - 2, towards, (scene) => {
          const { botija } = scene.forest;
          if (botija !== null && before !== null) {
            expect(isWalkablePosition(map, botija.x, botija.y)).toBe(true);
            expect(getExitDistance(map, botija)).toBeGreaterThanOrEqual(BOTIJA.exitGap);
            farthest = Math.max(farthest, getDistance(botija, before));
          }
          before = botija;
        });
        expect(farthest).toBeCloseTo(BOTIJA.speed * STEP, 6);
      }
    }
  }, 60_000);

  it('longe da personagem ela sai do lugar, mesmo encostada numa parede ou numa lagoa', () => {
    // Encostada na parede de cima, no canto da lagoa e ao lado da árvore, com espaço para correr
    for (const spot of [{ x: 10.5, y: 1.5 }, { x: 7.5, y: 6.5 }, { x: 14.5, y: 2.5 }]) {
      const start = withBotija(spot.x, spot.y, { playerX: spot.x + 1.5, playerY: spot.y });
      const { botija } = run(start, 20).scene.forest;
      expect(botija === null ? 0 : getDistance(botija, spot)).toBeGreaterThan(1.5);
    }
  });

  it('encostar abre uma escolha de bênção de prêmio e apaga a luz', () => {
    const start = withBotija(15.5 + BOTIJA.reach - 0.01, 11.5, { blessingKills: 1 });
    const { scene, events } = run(start, 1);
    expect(ofType(events, 'botijaCaught')).toHaveLength(1);
    expect(scene.forest).toMatchObject({ botija: null, prizes: 1, isGiftOffer: true });
    expect(scene).toMatchObject({ blessingKills: 1, blessingsTaken: 0 });
    expect(readForest(scene).botija).toBeNull();
  });

  it('no fim da virada ela apaga, e avisa', () => {
    const { scene, events } = run(withBotija(25.5, 5.5), turnSeconds / STEP + 1);
    expect(ofType(events, 'botijaLost')).toHaveLength(1);
    expect(scene.forest).toMatchObject({ botija: null, prizes: 0, phase: 'none' });
  });

  it('o golpe da personagem não mira nela', () => {
    const numbers = { damage: 10, attackInterval: 0.2, critChance: 0, maxHp: 1 };
    const fighter = { encantadoId: 'saci', ...numbers };
    let shots = 0;
    run(
      withBotija(18.5, 11.5),
      40,
      () => STOPPED,
      (scene) => {
        shots += scene.projectiles.length;
      },
      [fighter],
    );
    expect(shots).toBe(0);
  });
});


// =============================================================================
// =============================================================================
// R O B Ô

describe('o robô e os prêmios', () => {
  // O robô no comando, decidindo a cada 0,3 s, até a virada acabar ou o prêmio pagar
  function play(scene: ExpeditionScene, profile = BOT_PROFILES.objetivos): Run {
    const brain = createBrain(getExpeditionMap(scene.mapId));
    let input = STOPPED;
    let step = 0;
    return run(scene, turnSeconds / STEP, (current) => {
      if (step % 6 === 0) {
        input = { ...decide(current, brain, profile, 0.3), useSpecial: false };
      }
      step += 1;
      return input;
    });
  }

  it('com o caminho limpo, paga o toco e pega a Botija nos dois mapas', () => {
    let caught = 0;
    let places = 0;

    for (const map of EXPEDITION_MAPS) {
      for (const player of listFreeTileCenters(map).filter((_, index) => index % 29 === 0)) {
        const place = { mapId: map.id, playerX: player.x, playerY: player.y, spawnTimer: 1e9 };
        const alone = (turnId: ForestTurnId) => {
          const arrived = run(beforeTurn(turnId, place), 1).scene;
          return play({ ...arrived, enemies: [] }).scene.forest.prizes;
        };
        expect(alone('atoleiro')).toBe(1);
        caught += alone('botija');
        places += 1;
      }
    }
    expect(caught / places).toBeGreaterThan(0.8);
  }, 60_000);

  it('com a vida baixa vai ao de cura; com ela cheia, ao de bênção', () => {
    const between = { playerX: 19.1 };
    const paid = (playerHp: number) => {
      const { events } = play(withStumps('cura', { ...between, playerHp }));
      return ofType(events, 'stumpPaid')[0]?.prize;
    };
    expect(paid(400)).toBe('cura');
    expect(paid(1000)).toBe('bencao');
  });

  it('larga o prêmio com visagens demais em volta dele', () => {
    const scene = withStumps('cura', { playerX: 12.5, playerHp: 400 });
    const crowd = [0, 1, 2, 3, 4, 5].map((index) =>
      createEnemy(scene, { x: 15 + (index % 3) * 0.5, y: 11 + Math.floor(index / 3) }, index),
    );
    const brain = createBrain(getExpeditionMap(BEIRA));
    decide(scene, brain, BOT_PROFILES.cauteloso, 1);
    expect(brain.modeSeconds.premio).toBe(1);
    decide({ ...scene, enemies: crowd }, brain, BOT_PROFILES.cauteloso, 1);
    expect(brain.modeSeconds.premio).toBe(1);
  });
});


// =============================================================================
// =============================================================================
// L E I T U R A   E   R E P E T I Ç Ã O

describe('leitura e repetição', () => {
  it('a tela recebe os tocos e a Botija prontos, sem mudar a cena', () => {
    const scene = withStumps('bencao');
    const copy = structuredClone(scene);
    expect(readForest(scene).stumps).toEqual([
      { x: 15.5, y: 11.5, prize: 'bencao', progress: 0, reach: STUMPS.reach, isFilling: true },
      { x: 22.5, y: 11.5, prize: 'cura', progress: 0, reach: STUMPS.reach, isFilling: false },
    ]);
    expect(scene).toEqual(copy);

    const light = createScene({ botija: { x: 5.5, y: 3.5, directionX: 1, directionY: 0 } });
    expect(readForest(light).botija).toEqual({ x: 5.5, y: 3.5 });
  });

  it('a mesma seed dá os mesmos tocos e a mesma fuga', () => {
    for (const turnId of ['mula', 'botija'] as const) {
      const play = () => run(beforeTurn(turnId), 200).scene;
      expect(play()).toEqual(play());
    }
  });
});
