/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/duel.test.ts
 * O que faz: confere o Duelo com o Corpo-Seco (src/domain/expeditionDuel.ts): o galo esvazia a
 * mata, ele nasce à vista, dá um golpe por vez, fica tonto na árvore, os especiais valem o
 * combinado nele, vencer rende 12% a mais, e a mata volta depois.
 */

import { describe, expect, it } from 'vitest';

import {
  HUD_HEIGHT,
  TEAM_STRIP_HEIGHT,
  TILE_PX,
} from '../src/components/expedition/drawingTools';
import { ATTACKS, BALANCE, DUEL, EXPEDITION_MAPS } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { getEnemy, getExpeditionMap } from '../src/domain/catalog';
import { addKillsToLoot, finishExpedition, startExpedition } from '../src/domain/expedition';
import { closeExpedition } from '../src/domain/expeditionClose';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import { createSceneForest } from '../src/domain/expeditionForest';
import { getEnemyMaxHp } from '../src/domain/formulas';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import {
  getDistance,
  getPlayerPoint,
  getViewRect,
  isInRect,
  isWalkablePosition,
  listFreeTileCenters,
} from '../src/domain/sceneGeometry';
import type { Point, Rect } from '../src/domain/sceneGeometry';
import { createInitialState } from '../src/domain/state';
import type {
  ExpeditionFighter,
  ExpeditionInput,
  ExpeditionMapDef,
  ExpeditionScene,
  SceneDuel,
  SceneEnemy,
  SceneEvent,
  SceneStepResult,
} from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';
import { readScene } from '../tools/robo/sceneReader';
import { isInHazard } from '../tools/robo/steering';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const MIST = 'visagem-da-neblina';
const STOPPED: ExpeditionInput = { moveX: 0, moveY: 0, useSpecial: false };
const STEP = 0.05;
const ARRIVAL = BALANCE.expeditionBossSeconds;
const OPEN: Point = { x: 16.5, y: 11.5 };
const MAX_HP = 1000;

// Quem bate: por padrão não bate nunca, para a luta não acabar
const fighterOf = (encantadoId: string, damage = 0): ExpeditionFighter => ({
  encantadoId,
  damage,
  attackInterval: damage > 0 ? 0.2 : 1e9,
  critChance: 0,
  maxHp: MAX_HP,
});

// Cena logo antes do galo do Duelo, com as visagens nos pontos pedidos
function createEve(spots: readonly Point[] = [], changes: Partial<ExpeditionScene> = {}) {
  const scene = createExpeditionScene(
    {
      mapId: changes.mapId ?? BEIRA,
      fighters: [{ encantadoId: 'saci', maxHp: MAX_HP, damage: 10 }],
      trailTargets: [],
      bondFootprints: false,
      trailChance: 1,
      modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    },
    createSeededRandom(1),
  );
  const eve: ExpeditionScene = {
    ...scene,
    elapsedSeconds: ARRIVAL - DUEL.roosterSeconds - STEP / 2,
    forest: createSceneForest([]),
    spawnTimer: 0,
    footprintTimer: 1e9,
    blessingsTaken: 1000,
    playerX: OPEN.x,
    playerY: OPEN.y,
    enemies: spots.map((spot) => createSceneEnemy(scene, MIST, spot, createSeededRandom(2))),
    ...changes,
  };
  return eve;
}

interface Played extends Omit<SceneStepResult, 'scene'> {
  scene: ExpeditionScene;
}

function play(
  scene: ExpeditionScene,
  seconds: number,
  input: ExpeditionInput = STOPPED,
  fighter = fighterOf('saci'),
): Played {
  const random = createSeededRandom(3);
  const total: Played = { scene, kills: [], trails: [], bonds: [], events: [], outcome: null };

  for (let time = 0; time < seconds - 1e-9 && total.outcome === null; time += STEP) {
    const step = advanceScene(total.scene, [fighter], input, STEP, random);
    total.scene = step.scene;
    total.outcome = step.outcome;
    total.kills.push(...step.kills);
    total.events.push(...step.events);
  }
  return total;
}

const duelOf = (scene: ExpeditionScene): SceneDuel => {
  if (!scene.duel) {
    throw new Error('O Duelo deveria ter começado.');
  }
  return scene.duel;
};

const bossOf = (scene: ExpeditionScene): SceneEnemy => {
  const boss = scene.enemies.find((enemy) => enemy.isBoss);
  if (boss === undefined) {
    throw new Error('O Corpo-Seco deveria estar no mapa.');
  }
  return boss;
};

const countHurts = (events: SceneEvent[]) => events.filter((event) => event.type === 'hurt').length;

// A luta já começada, com ele no ponto pedido, pronto para dar o próximo golpe
function createFight(
  bossAt: Point,
  changes: Partial<ExpeditionScene> = {},
  duelChanges: Partial<SceneDuel> = {},
): ExpeditionScene {
  const { scene } = play(createEve(), DUEL.roosterSeconds + 2 * STEP);
  return {
    ...scene,
    enemies: [{ ...bossOf(scene), x: bossAt.x, y: bossAt.y }],
    duel: {
      ...duelOf(scene),
      restSeconds: 0,
      // Já estava ali no passo anterior: sem isto, ela pareceria correr até o lugar novo
      playerX: changes.playerX ?? OPEN.x,
      playerY: changes.playerY ?? OPEN.y,
      ...duelChanges,
    },
    ...changes,
  };
}

const right = (distance: number): Point => ({ x: OPEN.x + distance, y: OPEN.y });


// =============================================================================
// =============================================================================
// A   P A S S A G E M

describe('o galo esvazia a mata', () => {
  const crowd = [right(3), right(-3), { x: 2.5, y: 17.5 }, { x: 29.5, y: 17.5 }];

  it('o galo canta 6 segundos antes, as visagens fogem, ninguém bate e ninguém nasce', () => {
    const first = play(createEve(crowd), STEP);
    expect(first.events.filter((event) => event.type === 'rooster')).toHaveLength(1);
    expect(duelOf(first.scene).phase).toBe('rooster');

    const { scene, events } = play(createEve(crowd), DUEL.roosterSeconds - STEP);
    expect(countHurts(events)).toBe(0);
    expect(scene.enemies.length + duelOf(scene).fled.length).toBe(crowd.length);
    expect(duelOf(scene).fled.length).toBeGreaterThanOrEqual(2);
  });

  it('na hora, só sobram a personagem e ele, e quem fugiu não conta como vencida', () => {
    const { scene, kills } = play(createEve(crowd), DUEL.roosterSeconds + 2 * STEP);
    expect(scene.enemies).toHaveLength(1);
    expect(bossOf(scene).enemyId).toBe('corpo-seco');
    expect(scene.bossState).toBe('present');
    expect(duelOf(scene)).toMatchObject({ phase: 'fight' });
    expect(duelOf(scene).fled).toHaveLength(crowd.length);
    expect(kills).toEqual([]);
    expect([scene.mudPools, scene.projectiles]).toEqual([[], []]);
  });

  // O que as faixas de cima e de baixo deixam ver, menos a figura dele (1,8 ladrilho de lado,
  // BOSS_FIGURE_SIZE em mapRenderer.ts) e, em cima, a linha do nome
  const FIGURE_HALF = 1.8 / 2;
  const NAME_LINE = 0.4;
  const getClearView = (map: ExpeditionMapDef, player: Point): Rect => {
    const view = getViewRect(map, player);
    return {
      left: view.left + FIGURE_HALF,
      right: view.right - FIGURE_HALF,
      top: view.top + HUD_HEIGHT / TILE_PX + FIGURE_HALF + NAME_LINE,
      bottom: view.bottom - TEAM_STRIP_HEIGHT / TILE_PX - FIGURE_HALF,
    };
  };

  it('com a câmera solta ou na beira do mapa, todo lugar sorteado fica fora das faixas', () => {
    const map = getExpeditionMap(BEIRA);
    const places: [string, Point][] = [
      ['câmera solta', { x: 16.5, y: 10.5 }],
      ['encostada em cima', { x: 16.5, y: 1.5 }],
      ['encostada embaixo', { x: 16.5, y: 17.5 }],
      ['no canto de cima, à esquerda', { x: 1.5, y: 1.5 }],
      ['no canto de baixo, à direita', { x: 30.5, y: 18.5 }],
    ];

    for (const [name, player] of places) {
      const place = { playerX: player.x, playerY: player.y, elapsedSeconds: ARRIVAL };
      for (let seed = 0; seed < 60; seed += 1) {
        const random = createSeededRandom(seed);
        const step = advanceScene(createEve([], place), [], STOPPED, STEP, random);
        const isSeen = isInRect(bossOf(step.scene), getClearView(map, player));
        expect(isSeen, `${name}, sorteio ${seed}`).toBe(true);
      }
    }
  });

  it('ele nasce à vista e à distância certa, de qualquer ladrilho dos dois mapas', () => {
    for (const map of EXPEDITION_MAPS) {
      const tiles = listFreeTileCenters(map).filter((_, index) => index % 5 === 0);

      for (const tile of tiles) {
        const place = { mapId: map.id, playerX: tile.x, playerY: tile.y };
        const late = createEve([], { ...place, elapsedSeconds: ARRIVAL });
        const { scene } = play(late, STEP);
        const boss = bossOf(scene);
        const player = getPlayerPoint(scene);
        expect(isInRect(boss, getClearView(map, player))).toBe(true);
        expect(getDistance(boss, player)).toBeGreaterThanOrEqual(DUEL.minDistance - 1e-9);
        expect(getDistance(boss, player)).toBeLessThanOrEqual(DUEL.maxDistance + 1e-9);
      }
    }
  }, 60_000);

  it('a vida dele é 1,3 vez a de chefe da clareira no nível em que chega', () => {
    const boss = bossOf(play(createEve(), DUEL.roosterSeconds + 2 * STEP).scene);
    const clearing = getEnemyMaxHp(boss.level, getEnemy('corpo-seco'), true);
    expect(boss.maxHp).toBe(Math.ceil(clearing * 1.3));
  });

  it('vem do lado sorteado no galo', () => {
    const rooster = play(createEve(), STEP).scene;
    const { side } = duelOf(rooster);
    const { scene } = play(rooster, DUEL.roosterSeconds + STEP);
    expect(Math.sign(bossOf(scene).x - scene.playerX)).toBe(side);
  });
});


// =============================================================================
// =============================================================================
// O S   G O L P E S

describe('os golpes dele', () => {
  it('perto, a varrida: a roda pega quem ficou, e quem saiu não', () => {
    const near = createFight(right(1.5));
    const warned = play(near, STEP);
    // A roda acende em volta dele, e ele para no meio
    const { x, y } = bossOf(warned.scene);
    expect(duelOf(warned.scene).sweep).toMatchObject({ x, y });
    expect(bossOf(play(warned.scene, 1).scene)).toMatchObject({ x, y });

    const stayed = play(near, DUEL.sweep.warnSeconds + STEP);
    expect(duelOf(stayed.scene).blows.sweep).toEqual({ made: 1, hit: 1 });
    expect(stayed.scene.playerHp).toBe(MAX_HP - MAX_HP * DUEL.sweep.damage);

    const left = play(near, DUEL.sweep.warnSeconds + STEP, { ...STOPPED, moveX: -1 });
    expect(duelOf(left.scene).blows.sweep).toEqual({ made: 1, hit: 0 });
    expect(left.scene.playerHp).toBe(MAX_HP);
  });

  it('no meio, a investida: pega quem ficou parada', () => {
    const middle = createFight(right(4));
    const { scene } = play(middle, 1.1 + 1.2);
    expect(duelOf(scene).blows.charge).toEqual({ made: 1, hit: 1 });
    expect(scene.playerHp).toBe(MAX_HP - MAX_HP * DUEL.charge.damage);
  });

  it('da Promessa 1 em diante, a varrida acende raízes no caminho de quem foge reto', () => {
    const place = { playerX: 20.5, playerY: 9.5 };
    const near = (promise: number) =>
      play(createFight({ x: 22, y: 9.5 }, { ...place, promise }), STEP).scene;
    expect(duelOf(near(0)).roots).toEqual([]);

    const swept = near(1);
    const { roots, sweep } = duelOf(swept);
    expect(roots).toHaveLength(DUEL.arc.marks);
    for (const mark of roots) {
      const distance = getDistance(mark, sweep ?? OPEN);
      expect(distance).toBeGreaterThanOrEqual(DUEL.arc.minDistance - 1e-9);
      expect(distance).toBeLessThanOrEqual(DUEL.arc.maxDistance + 1e-9);
    }

    // Sai da roda depois de 0,3 s: reto apanha da raiz. Virando, não apanha de nada
    const flee = (first: ExpeditionInput, second: ExpeditionInput) => {
      const wait = play(swept, 0.3).scene;
      const { blows } = duelOf(play(play(wait, 0.6, first).scene, 0.6, second).scene);
      return blows.arc.hit + blows.sweep.hit;
    };
    const left = { ...STOPPED, moveX: -1 };
    expect(flee(left, left)).toBe(1);
    expect(flee(left, { ...STOPPED, moveY: 1 })).toBe(0);
  });

  it('raiz da varrida só acende se sobra saída: sem ela, sai a do meio, e depois todas', () => {
    const lit = (mapId: string, player: Point, boss: Point) => {
      const place = { mapId, playerX: player.x, playerY: player.y, promise: 1 };
      return duelOf(play(createFight(boss, place), STEP).scene);
    };
    // Entre a lagoa e ele, as três caberiam no chão, e nenhuma acende
    const trapped = lit(BEIRA, { x: 12.5, y: 4.5 }, { x: 13.63, y: 3.37 });
    expect(trapped.sweep).not.toBeNull();
    expect(trapped.roots).toEqual([]);
    // Junto à borda de cima caberiam duas, a do meio e uma do lado. Fica só a do lado
    const tight = lit(BEIRA, { x: 15.5, y: 1.5 }, { x: 14.7, y: 1.5 });
    expect(tight.roots).toHaveLength(1);
    expect(Math.abs((tight.roots[0]?.y ?? 0) - 1.5)).toBeGreaterThan(1);
  });

  it('com raízes acesas, sempre dá para sair andando reto, reagindo em 0,4 s', () => {
    const spots = [0, 1, 2, 3, 4, 5, 6, 7].map((turn) => (turn / 8) * 2 * Math.PI);
    const noExit: string[] = [];
    let cases = 0;

    // Joga de verdade: parada por 0,4 s, e depois reto em cada uma de 16 direções
    const canLeave = (scene: ExpeditionScene) => {
      const late = play(scene, DUEL.arc.escapeSeconds).scene;
      return Array.from({ length: 16 }).some((_, index) => {
        const angle = (index / 16) * 2 * Math.PI;
        const away = { ...STOPPED, moveX: Math.cos(angle), moveY: Math.sin(angle) };
        const { sweep, arc } = duelOf(play(late, 0.95, away).scene).blows;
        return sweep.hit + arc.hit === 0;
      });
    };

    for (const map of EXPEDITION_MAPS) {
      const base = createFight(right(3), { promise: 1 });
      // Perto de parede e de água é onde a saída pode faltar
      const tiles = listFreeTileCenters(map).filter((tile) =>
        [-1, 1].some(
          (side) =>
            !isWalkablePosition(map, tile.x + side, tile.y) &&
            !isWalkablePosition(map, tile.x, tile.y - 1),
        ),
      );
      for (const tile of tiles) {
        for (const angle of spots) {
          const boss = { x: tile.x + 1.6 * Math.cos(angle), y: tile.y + 1.6 * Math.sin(angle) };
          if (!isWalkablePosition(map, boss.x, boss.y)) {
            continue;
          }
          const place = { x: tile.x, y: tile.y };
          const { scene } = play(
            {
              ...base,
              mapId: map.id,
              playerX: place.x,
              playerY: place.y,
              enemies: [{ ...bossOf(base), ...boss }],
              duel: { ...duelOf(base), playerX: place.x, playerY: place.y },
            },
            STEP,
          );
          if (duelOf(scene).roots.length === 0) {
            continue;
          }
          cases += 1;
          if (!canLeave(scene)) {
            noExit.push(`${map.id} ${place.x},${place.y} ${angle.toFixed(1)}`);
          }
        }
      }
    }
    expect(cases).toBeGreaterThan(50);
    expect(noExit).toEqual([]);
  }, 60_000);

  it('longe, as raízes: só da Promessa 1 em diante, 3 marcas e no máximo 2 acertos', () => {
    const far = { x: OPEN.x + 7, y: OPEN.y };
    const zero = play(createFight(far), 0.5).scene;
    expect(duelOf(zero).blows).toMatchObject({ roots: { made: 0 }, charge: { made: 0 } });

    const { scene } = play(createFight(far, { promise: 1 }), 2.5);
    expect(duelOf(scene).blows.roots).toEqual({ made: DUEL.roots.marks, hit: DUEL.roots.maxHits });
    expect(scene.playerHp).toBe(MAX_HP - 2 * MAX_HP * DUEL.roots.damage);
  });

  it('as raízes acertam quem anda reto, e não quem muda de rumo', () => {
    const start = { playerX: 6.5, playerY: 11.5, promise: 1 };
    const walk = (input: ExpeditionInput, turned: ExpeditionInput) => {
      const begin = play(createFight({ x: 14.5, y: 11.5 }, start), 0.9, input);
      return duelOf(play(begin.scene, 1.4, turned).scene).blows.roots.hit;
    };
    const goRight = { ...STOPPED, moveX: 1 };
    expect(walk(goRight, goRight)).toBeGreaterThan(0);
    expect(walk(goRight, { ...STOPPED, moveY: 1 })).toBe(0);
  });

  it('entre um golpe e outro há descanso, menor com ele ferido e com o Jeito apressado', () => {
    const rest = (scene: ExpeditionScene) => duelOf(play(scene, STEP).scene).restSeconds;
    const near = createFight(right(1.5));
    const hurt = { ...near, enemies: [{ ...bossOf(near), hp: bossOf(near).maxHp * 0.4 }] };
    const hurried = { ...near, modifiers: { ...near.modifiers, enemyBehaviorRate: 1.25 } };
    expect(rest(near)).toBeCloseTo(DUEL.restSeconds, 9);
    expect(rest(hurt)).toBeCloseTo(DUEL.hurtRestSeconds, 9);
    expect(rest(hurried)).toBeCloseTo(DUEL.restSeconds / 1.25, 9);
  });

  it('a investida mira à frente de quem anda, trava, e pega quem não muda de rumo', () => {
    const goUp = { ...STOPPED, moveY: -1 };
    const start = { playerX: 21.5, playerY: 16.5 };
    const fight = createFight({ x: 18.5, y: 12.5 }, start, { restSeconds: 0.1 });
    const scene = play(fight, 0.2, goUp).scene;
    const aimed = bossOf(scene).fixedDash;
    expect(aimed?.directionY ?? 0).toBeLessThan(-0.4);
    expect(duelOf(scene).isChargeLocked).toBe(false);

    const locked = play(scene, 0.75, goUp).scene;
    expect(duelOf(locked).isChargeLocked).toBe(true);
    const line = bossOf(locked).fixedDash;
    expect(bossOf(play(locked, 0.2, STOPPED).scene).fixedDash).toEqual(line);

    const hits = (input: ExpeditionInput) =>
      duelOf(play(locked, 1.2, input).scene).blows.charge.hit;
    expect(hits(goUp)).toBe(1);
    expect(hits({ ...STOPPED, moveY: 1 })).toBe(0);
    expect(hits(STOPPED)).toBe(0);
  });

  it('a investida alcança quem anda de lado sem mudar de rumo desde o começo do aviso', () => {
    // A corrida precisa de uns 9 ladrilhos: quem anda de lado já se afastou quando a linha trava
    const place = { playerX: 12, playerY: 11.5 };
    const scene = createFight({ x: 12, y: 8 }, place, { restSeconds: 0.1 });
    const { blows } = duelOf(play(scene, 2.6, { ...STOPPED, moveX: 1 }).scene);
    expect(blows.charge).toEqual({ made: 1, hit: 1 });
  });

  it('na beira do mapa, na água, ou com menos de 2 ladrilhos de corrida, ele só para', () => {
    const stunOf = (bossAt: Point, player: Point) => {
      const place = { playerX: player.x, playerY: player.y };
      return duelOf(play(createFight(bossAt, place), 1.7).scene).stunnedSeconds;
    };
    expect(stunOf({ x: 27.5, y: 11.5 }, { x: 30.5, y: 11.5 })).toBe(0); // beira
    expect(stunOf({ x: 14.5, y: 5.5 }, { x: 5.5, y: 5.5 })).toBe(0); // lagoa, longe demais
    expect(stunOf({ x: 12.4, y: 13 }, { x: 8.5, y: 13 })).toBe(0); // colado na árvore
  });

  it('a investida que bate em árvore de dentro deixa ele tonto: parado, levando mais', () => {
    // O bloco 2 x 2 de árvores fica entre os dois, a 2,7 ladrilhos dele
    const scene = createFight({ x: 14.4, y: 13 }, { playerX: 8.7, playerY: 13 });
    const stunned = play(scene, 1.1 + 0.5);
    expect(duelOf(stunned.scene).stunnedSeconds).toBeGreaterThan(1.5);
    expect(countHurts(stunned.events)).toBe(0);

    const place = bossOf(stunned.scene);
    const later = bossOf(play(stunned.scene, 1).scene);
    expect([later.x, later.y]).toEqual([place.x, place.y]);

    // E passa: ele volta a andar
    const awake = play(stunned.scene, DUEL.stun.seconds + 0.5).scene;
    expect(duelOf(awake).stunnedSeconds).toBe(0);
    expect(getDistance(bossOf(awake), place)).toBeGreaterThan(0.1);

    const strikeAt = (stunnedSeconds: number) => {
      const base = createFight(right(2), {}, { stunnedSeconds, restSeconds: 9 });
      const { events } = play(base, 0.4, STOPPED, fighterOf('sem-jeito', 10));
      const hit = events.find((event) => event.type === 'hit');
      return hit?.type === 'hit' ? hit.damage : 0;
    };
    expect(strikeAt(2)).toBeCloseTo(strikeAt(0) * DUEL.stun.damageTaken, 9);
  });

  it('os golpes dele não gastam sorteio', () => {
    const scene = createFight(right(1.5), { promise: 1 });
    let draws = 0;
    advanceScene(scene, [fighterOf('saci')], STOPPED, 4, () => {
      draws += 1;
      return 0.5;
    });
    expect(draws).toBe(0);
  });
});


// =============================================================================
// =============================================================================
// O S   E S P E C I A I S

describe('os especiais no Duelo', () => {
  const special = { ...STOPPED, useSpecial: true };

  it('Redemoinho: nada acerta, e ele não sai do lugar', () => {
    const scene = createFight(right(1.5), {}, { sweep: { ...right(1.5), secondsLeft: 0.5 } });
    const { scene: after } = play(scene, 0.5, special);
    expect(duelOf(after).sweep).toBeNull();
    expect(after.playerHp).toBe(MAX_HP);
    expect(bossOf(after)).toMatchObject(right(1.5));
  });

  it('Pés virados e Assobio duram metade nele', () => {
    const scene = createFight(right(3), {}, { restSeconds: 9 });
    const lost = play(scene, STEP, special, fighterOf('curupira')).scene;
    const slow = play(scene, STEP, special, fighterOf('caipora')).scene;
    expect(bossOf(lost).confusedSeconds).toBeCloseTo(3 * DUEL.specialShare, 1);
    expect(bossOf(slow).slowSeconds).toBeCloseTo(4 * DUEL.specialShare, 1);
  });

  it('sem a pista, o descanso não corre: o próximo golpe atrasa', () => {
    const scene = createFight(right(3), {}, { restSeconds: 1 });
    const { scene: after } = play(scene, 1, special, fighterOf('curupira'));
    expect(duelOf(after).restSeconds).toBeGreaterThan(0.9);
  });
});


// =============================================================================
// =============================================================================
// O   C U R U P I R A

describe('o golpe de trás do Curupira', () => {
  const DAMAGE = 10;
  const EXTRA = DAMAGE * ATTACKS.extraShare;
  const archer = { ...fighterOf('curupira', DAMAGE), attackInterval: 1e9 };

  // Um golpe só, com ele parado (tonto não: levaria mais dano) no ângulo pedido
  const shootAt = (scene: ExpeditionScene) => {
    const held = { ...bossOf(scene), slowSeconds: 99, slowMultiplier: 0, behaviorCooldown: 99 };
    const ready = {
      ...scene,
      attackProgress: 1,
      enemies: [held],
      duel: { ...duelOf(scene), restSeconds: 99 },
    };
    const { events } = play(ready, 1.5, STOPPED, archer);
    return events.flatMap((event) => (event.type === 'hit' ? [event.damage] : []));
  };

  it('no Duelo dá a volta e acerta o Corpo-Seco, de qualquer lado e distância', () => {
    const missed: string[] = [];
    for (const distance of [0.6, 1, 1.5, 2, 3, 3.9]) {
      for (let turn = 0; turn < 16; turn += 1) {
        const angle = (turn / 16) * 2 * Math.PI;
        const spot = { x: 20.5, y: 11 };
        const boss = {
          x: spot.x + distance * Math.cos(angle),
          y: spot.y + distance * Math.sin(angle),
        };
        const facing = { facingX: 1, facingY: 0, playerX: spot.x, playerY: spot.y };
        if (!isWalkablePosition(getExpeditionMap(BEIRA), boss.x, boss.y)) {
          continue;
        }
        const damages = shootAt(createFight(boss, facing));
        const hits = damages.map((damage) => Math.round(damage * 10) / 10);
        if (hits.sort((one, other) => other - one).join() !== `${DAMAGE},${EXTRA}`) {
          missed.push(`${distance} ${turn}: ${hits.join()}`);
        }
      }
    }
    expect(missed).toEqual([]);
  });

  it('fora do Duelo segue reto para trás, como sempre', () => {
    const scene = createFight(right(2), { facingX: 1, facingY: 0 });
    const outside = { ...scene, duel: null, attackProgress: 1 };
    const { scene: after } = play(outside, 2 * STEP, STOPPED, archer);
    const back = after.projectiles.find((projectile) => projectile.isExtra);
    expect(back).toMatchObject({ directionX: -1, y: OPEN.y });
    expect(back?.turnToBoss).toBeUndefined();
  });
});


// =============================================================================
// =============================================================================
// O   F I M

describe('o fim do Duelo', () => {
  const crowd = [right(3), right(-3), { x: 2.5, y: 17.5 }];

  it('ele cai: a luta acaba na hora, e quem fugiu não entra na bolsa uma a uma', () => {
    const begun = play(createEve(crowd), DUEL.roosterSeconds + 2 * STEP).scene;
    const weak = { ...bossOf(begun), x: right(2).x, y: OPEN.y, hp: 1 };
    const { scene, kills } = play({ ...begun, enemies: [weak] }, 1, STOPPED, fighterOf('x', 50));
    expect(scene.bossState).toBe('defeated');
    expect(duelOf(scene).phase).toBe('calm');
    expect(kills.map((kill) => kill.enemyId)).toEqual(['corpo-seco']);
    expect(scene.forest.retreated).toEqual([]);
  });

  it('vencer rende 12% a mais em Patacas e XP, também na Promessa 0 e em qualquer desfecho', () => {
    const now = 1_800_000_000_000;
    const game = chooseStarter(createInitialState(now, createSeededRandom(1)), 'saci');
    const started = game === null ? null : startExpedition(game, BEIRA, null, 0, now);
    if (started === null) {
      throw new Error('Deveria partir.');
    }
    const kills = Array.from({ length: 9 }, () => ({
      enemyId: MIST,
      stage: 15,
      zoneId: 'mata-atlantica',
    }));
    const full = addKillsToLoot(started, kills);

    for (const outcome of ['concluida', 'caiu', 'voltou'] as const) {
      const finish = (duelWon: boolean) =>
        finishExpedition(full, outcome, 1, {
          startTimestamp: now,
          random: createSeededRandom(2),
          bossDefeated: duelWon,
          duelWon,
        }).report;
      const [won, plain] = [finish(true), finish(false)];
      expect((won?.summary.gold ?? 0) / (plain?.summary.gold ?? 1)).toBeCloseTo(1.12, 6);
      expect((won?.summary.xp ?? 0) / (plain?.summary.xp ?? 1)).toBeCloseTo(1.12, 6);
    }
  });

  it('fechar a cena só dá o prêmio com ele vencido', () => {
    const base = play(createEve(), DUEL.roosterSeconds + 2 * STEP).scene;
    const now = 1_800_000_000_000;
    const game = chooseStarter(createInitialState(now, createSeededRandom(1)), 'saci');
    const started = game === null ? null : startExpedition(game, BEIRA, null, 0, now);
    if (started === null) {
      throw new Error('Deveria partir.');
    }
    const kill = { enemyId: MIST, stage: 15, zoneId: 'mata-atlantica' };
    const full = addKillsToLoot(started, Array.from({ length: 40 }, () => kill));
    const close = (bossState: ExpeditionScene['bossState']) =>
      closeExpedition(full, { ...base, bossState }, 'voltou', {
        endedAt: now,
        random: createSeededRandom(2),
        source: 'jogo',
        label: null,
        pauses: 0,
        tuned: false,
        gameVersion: null,
      }).report?.summary.gold ?? 0;
    expect(close('defeated') / close('gone')).toBeCloseTo(1.12, 6);
    expect(close('present')).toBe(close('gone'));
  });

  it('passou o tempo: ele vai embora, a bolsa não muda, e as visagens voltam', () => {
    const begun = play(createEve(crowd), DUEL.roosterSeconds + 2 * STEP).scene;
    const ending = {
      ...begun,
      bossArrivalSeconds: 200,
      elapsedSeconds: 240,
      playerHp: 1e9,
      duel: { ...duelOf(begun), secondsLeft: STEP },
    };
    const gone = play(ending, 2 * STEP);
    expect(gone.scene.bossState).toBe('gone');
    expect(gone.scene.enemies).toEqual([]);
    expect(gone.kills).toEqual([]);
    expect(duelOf(gone.scene).phase).toBe('calm');

    const quiet = play(gone.scene, DUEL.calmSeconds - 4 * STEP);
    expect(quiet.scene.enemies).toEqual([]);
    expect(play(quiet.scene, 4).scene.enemies.length).toBeGreaterThan(0);
  });

  it('acabou o tempo da partida no meio do Duelo: ela conta como completa', () => {
    const elapsedSeconds = BALANCE.expeditionDurationSeconds - 0.2;
    const scene = createFight(right(4), { elapsedSeconds });
    const { outcome, scene: after } = play(scene, 1);
    expect(outcome).toBe('concluida');
    expect(after.bossState).toBe('present');
  });

  it('alguém cai: entra quem está de pé, e o descanso dele recomeça', () => {
    const team = ['saci', 'caipora'].map((encantadoId) => ({
      encantadoId,
      hp: MAX_HP,
      maxHp: MAX_HP,
      specialCooldown: 0,
      specialCooldownTotal: 6,
      isDown: false,
    }));
    const scene = createFight(right(4), { team, playerHp: 0 }, { restSeconds: 0.2 });
    const { scene: after } = play(scene, STEP);
    expect(after.activeIndex).toBe(1);
    expect(duelOf(after).restSeconds).toBeCloseTo(DUEL.restSeconds, 6);
  });
});


// =============================================================================
// =============================================================================
// O   R O B Ô

describe('o robô vê os golpes no chão', () => {
  it('a linha travada vira perigo, e antes disso não', () => {
    const scene = play(createFight(right(4)), 0.5).scene;
    expect(readScene(scene).hazards).toEqual([]);
    expect(readScene(scene).threats[0]?.fixedDash).toBeNull();
    const locked = readScene(play(scene, 0.35).scene);
    expect(isInHazard(locked, OPEN)).toBe(true);
    expect(isInHazard(locked, { x: OPEN.x, y: OPEN.y + 1.5 })).toBe(false);
  });

  it('a roda e as marcas são círculos, e ele tonto não é perigo', () => {
    const swept = createFight(right(1.5), {}, { sweep: { ...right(1.5), secondsLeft: 1 } });
    const reading = readScene(swept);
    expect(reading.hazards).toHaveLength(1);
    expect(isInHazard(reading, OPEN)).toBe(true);
    // Na quina do quadrado, mas fora do círculo
    const { radius } = DUEL.sweep;
    const corner = { x: right(1.5).x - radius, y: OPEN.y - radius };
    expect(isInHazard(reading, corner)).toBe(false);
    expect(reading.threats[0]?.phase).toBe('harmless');

    const rooted = createFight(right(7), {}, { roots: [{ ...OPEN, secondsLeft: 1 }] });
    expect(isInHazard(readScene(rooted), OPEN)).toBe(true);
  });
});
