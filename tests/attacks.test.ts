/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/attacks.test.ts
 * O que faz: testa o jeito do golpe comum de cada encantado (docs/expedicao-variada.md, parte 4;
 * src/data/attacks.ts e src/domain/expeditionAttacks.ts): o que cada um acerta a mais, com o
 * crítico, com Dois caminhos e com os golpes especiais, o que a tela recebe, e que a clareira e o
 * sorteio das bênçãos continuam inteiros.
 */

import { afterEach, describe, expect, it } from 'vitest';

import { ATTACKS, BALANCE, BLESSINGS, ENCANTADOS } from '../src/data';
import { chooseStarter } from '../src/domain/actions';
import { chooseBlessing, grantBlessingChoice } from '../src/domain/expeditionBlessings';
import { createSceneEnemy } from '../src/domain/expeditionEnemies';
import { createSceneForest } from '../src/domain/expeditionForest';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import { applyBurn, applySlow } from '../src/domain/expeditionSpecials';
import { advanceSimulation } from '../src/domain/simulation';
import { createInitialState } from '../src/domain/state';
import type {
  ExpeditionFighter,
  ExpeditionInput,
  ExpeditionScene,
  RunModifiers,
  SceneEnemy,
  SceneEvent,
} from '../src/domain/types';
import { buildAttackView } from '../src/store/attackSelectors';
import { readSceneFrame, selectExpeditionHud } from '../src/store/expeditionSelectors';
import { selectPartyCards } from '../src/store/selectors';
import { useGameStore } from '../src/store/useGameStore';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const STEP = 0.05;
const DAMAGE = 100;
const HP = 1000;
const EXTRA = DAMAGE * ATTACKS.extraShare;
const STOPPED: ExpeditionInput = { moveX: 0, moveY: 0, useSpecial: false };
const PLAIN = 'sem-jeito';
const styledIds = ENCANTADOS.map((encantado) => encantado.id);

const fighterOf = (encantadoId: string, critChance = 0): ExpeditionFighter => ({
  encantadoId,
  damage: DAMAGE,
  attackInterval: 100, // um golpe só no teste inteiro
  critChance,
  maxHp: 100,
});

/*
 * Cena com a personagem no meio da linha 11 da Beira (livre de 1 a 30), a barra de ataque cheia e
 * visagens paradas nos pontos pedidos, sem bater. A próxima bênção está longe.
 */
function createScene(
  spots: readonly (readonly [number, number])[],
  modifiers: Partial<RunModifiers> = {},
): ExpeditionScene {
  const all = { ...NEUTRAL_RUN_MODIFIERS, ...modifiers };
  const scene = createExpeditionScene(
    {
      mapId: 'beira-da-mata',
      fighters: [],
      trailTargets: [],
      bondFootprints: false,
      trailChance: 1,
      modifiers: all,
    },
    createSeededRandom(1),
  );
  const enemies = spots.map(([x, y], index): SceneEnemy => {
    const enemy = createSceneEnemy(scene, 'visagem-da-neblina', { x, y }, createSeededRandom(2));
    const still = { confusedSeconds: 99, waitSeconds: 99, behaviorCooldown: 99, damage: 0 };
    return { ...enemy, ...still, uid: index + 1, hp: HP, maxHp: HP };
  });
  return {
    ...scene,
    playerX: 15.5,
    playerY: 11.5,
    attackProgress: 1,
    blessingsTaken: 1000,
    spawnTimer: 999,
    bossState: 'defeated', // sem o mínimo na tela (expeditionWaves.ts): ninguém nasce na cena
    forest: createSceneForest([]),
    enemies,
  };
}

// Um golpe de um encantado, até os projéteis sumirem. Devolve o dano em cada visagem, pela ordem.
function strike(scene: ExpeditionScene, id: string, seconds = 0.8, critChance = 0) {
  let current = scene;
  const events: SceneEvent[] = [];

  for (let index = 0; index < Math.round(seconds / STEP); index += 1) {
    const fighters = [fighterOf(id, critChance)];
    const step = advanceScene(current, fighters, STOPPED, STEP, createSeededRandom(3));
    current = step.scene;
    events.push(...step.events);
  }
  const damages = scene.enemies.map((enemy) => {
    const now = current.enemies.find((other) => other.uid === enemy.uid);
    return Math.round((enemy.hp - (now?.hp ?? 0)) * 1000) / 1000;
  });
  return { scene: current, events, damages };
}

const ofType = <Type extends SceneEvent['type']>(events: SceneEvent[], type: Type) =>
  events.filter((event): event is Extract<SceneEvent, { type: Type }> => event.type === type);


// =============================================================================
// =============================================================================
// D A D O S

describe('dados do jeito do golpe', () => {
  it('um por encantado, com nome curto, frase e números que valem', () => {
    expect(ATTACKS.styles.map((style) => style.encantadoId).sort()).toEqual([...styledIds].sort());
    expect(ATTACKS.extraShare).toBeGreaterThan(0);
    expect(ATTACKS.extraShare).toBeLessThanOrEqual(0.6); // acima disso deixa de ser extra
    expect(new Set(ATTACKS.styles.map((style) => style.name)).size).toBe(ATTACKS.styles.length);

    for (const { name, description, effect } of ATTACKS.styles) {
      expect(name.length).toBeGreaterThan(0);
      expect(name.length).toBeLessThanOrEqual(20);
      expect(description.endsWith('.')).toBe(true);
      expect(`${name}${description}`).not.toMatch(/[–—]/);
      for (const value of Object.values(effect).filter((item) => typeof item === 'number')) {
        expect(value).toBeGreaterThan(0);
      }
    }
  });
});


// =============================================================================
// =============================================================================
// C A D A   J E I T O

describe('o alvo leva sempre o golpe inteiro', () => {
  it('com o jeito de cada um, e sem jeito nenhum, o primeiro acertado leva o mesmo', () => {
    for (const id of styledIds) {
      const { events } = strike(createScene([[17.5, 11.5]]), id);
      expect(ofType(events, 'hit')[0]).toMatchObject({ damage: DAMAGE, isCrit: false });
    }
    const { damages } = strike(createScene([[17.5, 11.5], [18, 11.5], [13.5, 11.5]]), PLAIN);
    expect(damages).toEqual([DAMAGE, 0, 0]);
  });
});

describe('Saci: atravessa a fila', () => {
  it('acerta mais 1 na linha, com o extra, e para nela', () => {
    const line = [16.5, 17.3, 18.1, 18.9].map((x) => [x, 11.5] as const);
    expect(strike(createScene(line), 'saci').damages).toEqual([DAMAGE, EXTRA, 0, 0]);
  });

  it('fora da linha ninguém leva, e a água para o golpe', () => {
    expect(strike(createScene([[16.5, 11.5], [17.5, 13]]), 'saci').damages).toEqual([DAMAGE, 0]);
    // A lagoa de baixo da Beira fica entre as duas
    const scene = { ...createScene([[13.5, 15.5], [19.6, 15.5]]), playerX: 12.5, playerY: 15.5 };
    expect(strike(scene, 'saci').damages).toEqual([DAMAGE, 0]);
  });
});

describe('Curupira: sai outro para trás de quem anda', () => {
  it('o de trás vale o extra e para na primeira', () => {
    const { damages, events } = strike(
      createScene([[16.5, 11.5], [13.5, 11.5], [12.7, 11.5]]),
      'curupira',
    );
    expect(damages).toEqual([DAMAGE, EXTRA, 0]);
    expect(ofType(events, 'hit')).toHaveLength(2);
  });

  it('sem ninguém atrás, só o alvo leva, e a tela sabe qual é o extra', () => {
    const scene = createScene([[17.5, 11.5]]);
    const { projectiles } = strike(scene, 'curupira', STEP).scene;
    expect(projectiles.map(({ isExtra, ownerId }) => ({ isExtra, ownerId }))).toEqual([
      { isExtra: false, ownerId: 'curupira' },
      { isExtra: true, ownerId: 'curupira' },
    ]);
    expect(projectiles[1]?.directionX).toBe(-1); // ela olha para a direita
    expect(projectiles[1]?.directionY).toBeCloseTo(0, 9);
    expect(strike(scene, 'curupira').damages).toEqual([DAMAGE]);
  });

  it('o lado é o contrário ao que ela anda, esteja o alvo onde estiver', () => {
    const start = createScene([[17.5, 11.5], [15.5, 13.5], [13.5, 11.5]]);
    // Anda para cima, com o alvo à direita: o de trás desce, e a da esquerda não leva nada
    const up = { ...start, facingX: 0, facingY: -1 };
    expect(strike(up, 'curupira').damages).toEqual([DAMAGE, EXTRA, 0]);
  });

  it('fugindo do alvo, os dois projéteis vão nele', () => {
    const flee = { ...createScene([[17.5, 11.5]]), facingX: -1, facingY: 0 };
    expect(strike(flee, 'curupira').damages).toEqual([DAMAGE + EXTRA]);
  });
});

describe('Iara: espirra em volta do alvo', () => {
  const spots = [[17.5, 11.5], [18.6, 11.5], [17.5, 12.6], [17.5, 13]] as const;

  it('quem está a até 1,2 do alvo leva o extra, e todos ficam lentos por pouco tempo', () => {
    const { damages, events } = strike(createScene(spots), 'iara');
    expect(damages).toEqual([DAMAGE, EXTRA, EXTRA, 0]);
    expect(ofType(events, 'splash')).toEqual([
      { type: 'splash', x: 17.5, y: 11.5, radius: 1.2, encantadoId: 'iara' },
    ]);

    const wet = strike(createScene(spots), 'iara', 0.3).scene.enemies;
    expect(wet.map((enemy) => enemy.slowSeconds > 0)).toEqual([true, true, true, false]);
    expect(wet[0]?.slowMultiplier).toBeLessThan(1);
    const dry = strike(createScene(spots), 'iara', 1.5).scene.enemies;
    expect(dry.every((enemy) => enemy.slowSeconds === 0 && enemy.slowMultiplier === 1)).toBe(true);
  });

  it('não prolonga nem apaga a lentidão mais forte do Assobio', () => {
    const enemy = createScene([[17.5, 11.5]]).enemies[0] as SceneEnemy;
    applySlow(enemy, 0.4, 4);
    enemy.slowSeconds = 0.2; // o Assobio está no fim
    applySlow(enemy, 0.7, 0.8);
    expect(enemy).toMatchObject({ slowSeconds: 0.2, slowMultiplier: 0.4 });
    // O contrário vale: o mais forte entra por cima
    enemy.slowMultiplier = 0.7;
    applySlow(enemy, 0.4, 4);
    expect(enemy).toMatchObject({ slowSeconds: 4, slowMultiplier: 0.4 });
  });
});

describe('Caipora: pula para mais uma', () => {
  it('a mais perto do alvo, a até 3 ladrilhos dele, leva o extra, e o golpe não pula de novo', () => {
    const { damages, events } = strike(
      createScene([[17.5, 11.5], [17.5, 14], [19.5, 11.5], [21, 11.5]]),
      'caipora',
    );
    expect(damages).toEqual([DAMAGE, 0, EXTRA, 0]);
    expect(ofType(events, 'bounce')).toEqual([
      { type: 'bounce', x: 17.5, y: 11.5, toX: 19.5, toY: 11.5, encantadoId: 'caipora' },
    ]);
  });

  it('pula também do alvo que caiu, e sem ninguém por perto acaba nele', () => {
    const weak = createScene([[17.5, 11.5], [18.5, 11.5]]);
    (weak.enemies[0] as SceneEnemy).hp = 10;
    const { scene, events } = strike(weak, 'caipora');
    expect(scene.enemies.map((enemy) => enemy.hp)).toEqual([HP - EXTRA]);
    expect(ofType(events, 'defeat')).toHaveLength(1);

    const alone = strike(createScene([[17.5, 11.5], [17.5, 14.6]]), 'caipora');
    expect(alone.damages).toEqual([DAMAGE, 0]);
    expect(ofType(alone.events, 'bounce')).toEqual([]);
  });
});

describe('Boitatá: deixa queimando', () => {
  it('a queimadura inteira soma o extra em 2 segundos', () => {
    // As duas ficam longe o bastante para não se empurrarem (src/domain/expeditionCrowd.ts)
    const start = createScene([[17.5, 11.5], [18.5, 11.5]]);
    const { scene, damages, events } = strike(start, 'boitata', 3);
    expect(damages).toEqual([DAMAGE + EXTRA, 0]);
    expect(scene.enemies[0]).toMatchObject({ burnSeconds: 0, burnDps: 0 });
    expect(ofType(events, 'ignite')).toMatchObject([{ x: 17.5, y: 11.5, encantadoId: 'boitata' }]);
  });

  it('quem caiu com o golpe não pega fogo', () => {
    const scene = createScene([[17.5, 11.5]]);
    (scene.enemies[0] as SceneEnemy).hp = 10;
    expect(ofType(strike(scene, 'boitata').events, 'ignite')).toEqual([]);
  });

  it('não soma com o Rastro de fogo: o mais forte fica, sem esticar', () => {
    const enemy = createScene([[17.5, 11.5]]).enemies[0] as SceneEnemy;
    const weak = EXTRA / 2; // dano por segundo do golpe comum
    applyBurn(enemy, 50, 3); // Rastro de fogo
    enemy.burnSeconds = 0.5;
    expect(applyBurn(enemy, weak, 2)).toBe(false);
    expect(enemy).toMatchObject({ burnSeconds: 0.5, burnDps: 50 });

    // O contrário: o Rastro de fogo por cima do golpe comum vale inteiro
    enemy.burnSeconds = 1;
    enemy.burnDps = weak;
    expect(applyBurn(enemy, 50, 3)).toBe(true);
    expect(enemy).toMatchObject({ burnSeconds: 3, burnDps: 50 });
    // O mesmo fogo renova o tempo
    enemy.burnSeconds = 0.5;
    expect(applyBurn(enemy, 50, 3)).toBe(true);
    expect(enemy.burnSeconds).toBe(3);
  });
});


// =============================================================================
// =============================================================================
// C R Í T I C O ,   D O I S   C A M I N H O S   E   D E R R O T A

describe('com o crítico e com Dois caminhos', () => {
  const crit = DAMAGE * BALANCE.critMultiplier;
  // Alvo na direita, outro colado nele, outro atrás na linha e um do lado oposto
  const spots = [[17, 11.5], [18, 11.5], [14, 11.5]] as const;

  it('o extra é uma parte do golpe crítico, sem sorteio a mais e sem número de crítico', () => {
    for (const id of styledIds) {
      const { events, damages } = strike(createScene(spots), id, 3, 1);
      const hits = ofType(events, 'hit');
      expect(hits.filter((hit) => hit.isCrit).map((hit) => hit.damage)).toEqual([crit]);
      const extra = damages.reduce((sum, damage) => sum + damage, 0) - crit;
      expect(extra).toBeCloseTo(crit * ATTACKS.extraShare, 6);
    }
  });

  it('o jeito não sorteia nada: um golpe pede os mesmos números com ele e sem ele', () => {
    const count = (id: string) => {
      let calls = 0;
      const random = () => {
        calls += 1;
        return 0.99;
      };
      let scene = createScene(spots);
      for (let index = 0; index < 20; index += 1) {
        scene = advanceScene(scene, [fighterOf(id)], STOPPED, STEP, random).scene;
      }
      return calls;
    };
    for (const id of styledIds) {
      expect(count(id)).toBe(count(PLAIN));
    }
  });

  it('com Dois caminhos, cada projétil é um golpe inteiro, com o jeito dele', () => {
    // Dois grupos, um de cada lado, cada um com o alvo e mais uma visagem colada atrás
    const groups = [[13.5, 11.5], [12.6, 11.5], [17.6, 11.5], [18.5, 11.5]] as const;
    const total = (id: string) =>
      strike(createScene(groups, { extraProjectiles: 1 }), id, 3).damages.reduce(
        (sum, damage) => sum + damage,
        0,
      );
    expect(total(PLAIN)).toBe(2 * DAMAGE);
    for (const id of styledIds) {
      // Dois alvos inteiros e um extra de cada golpe
      expect(total(id)).toBeCloseTo(2 * DAMAGE + 2 * EXTRA, 6);
    }
  });

  it('quem cai com o extra conta como derrotada: bolsa, barra de bênção e evento', () => {
    for (const id of ['saci', 'curupira', 'iara', 'caipora']) {
      const scene = createScene(id === 'curupira' ? [[17, 11.5], [14, 11.5]] : spots.slice(0, 2));
      (scene.enemies[1] as SceneEnemy).hp = 5;
      const random = createSeededRandom(3);
      let kills = 0;
      let current = scene;
      for (let index = 0; index < 16; index += 1) {
        const step = advanceScene(current, [fighterOf(id)], STOPPED, STEP, random);
        current = step.scene;
        kills += step.kills.length;
      }
      expect(kills).toBe(1);
      expect(current.blessingKills).toBe(1);
      expect(current.enemies).toHaveLength(1);
    }
  });
});


// =============================================================================
// =============================================================================
// B Ê N Ç Ã O S   N O   M Á X I M O

describe('bênçãos no máximo', () => {
  it('Mão benta e Vento a favor param em 3, e Dois caminhos, em 1', () => {
    const stacksOf = (id: string) => BLESSINGS.find((blessing) => blessing.id === id)?.maxStacks;
    expect(['mao-benta', 'vento-a-favor', 'dois-caminhos'].map(stacksOf)).toEqual([3, 3, 1]);
  });

  // O robô mais forte, sozinho, com 20 minutos a 4 horas de clareira, levou até 23 (24/12/2026)
  it('quem sai sozinho escolhe 23 bênçãos sem faltar opção', () => {
    const scene = createExpeditionScene(
      {
        mapId: 'beira-da-mata',
        fighters: [{ encantadoId: 'saci', maxHp: 100, damage: 10 }],
        trailTargets: [],
        bondFootprints: false, // sem pegada, o Chamado do rastro nem aparece
        trailChance: 1,
        modifiers: { ...NEUTRAL_RUN_MODIFIERS },
      },
      createSeededRandom(1),
    );

    for (let seed = 0; seed < 30; seed += 1) {
      const random = createSeededRandom(seed);
      let current: ExpeditionScene = structuredClone(scene);
      for (let pick = 0; pick < 23; pick += 1) {
        expect(grantBlessingChoice(current, random)).toBe(true);
        expect(current.blessingOffer?.length ?? 0).toBeGreaterThanOrEqual(1);
        current = chooseBlessing(current, 0, random);
      }
    }
  });
});


// =============================================================================
// =============================================================================
// T E L A   E   C L A R E I R A

describe('o que a tela recebe', () => {
  afterEach(() => useGameStore.getState().hardReset());

  it('só o alvo principal vai sem a marca de dano a mais, com o jeito de cada um', () => {
    const spots = [[17, 11.5], [18, 11.5], [14, 11.5]] as const;

    for (const id of ['saci', 'curupira', 'iara', 'caipora']) {
      const scene = { ...createScene(spots), facingX: 1, facingY: 0 };
      const hits = ofType(strike(scene, id).events, 'hit');
      expect(hits.filter((hit) => hit.isExtra !== true).map((hit) => hit.damage)).toEqual([DAMAGE]);
      expect(hits.filter((hit) => hit.isExtra === true).map((hit) => hit.damage)).toEqual([EXTRA]);
    }
  });

  it('nome e frase na Fogueira e nos detalhes da mata, e o dono em cada projétil', () => {
    useGameStore.getState().hardReset();
    useGameStore.getState().chooseStarter('iara');
    const view = buildAttackView('iara');
    expect(view).toEqual({
      name: ATTACKS.styles.find((style) => style.encantadoId === 'iara')?.name,
      description: ATTACKS.styles.find((style) => style.encantadoId === 'iara')?.description,
    });
    expect(selectPartyCards(useGameStore.getState())[0]?.attack).toEqual(view);
    expect(buildAttackView(PLAIN)).toBeNull();

    useGameStore.getState().startExpedition('beira-da-mata');
    expect(selectExpeditionHud(useGameStore.getState())?.team[0]?.attack).toEqual(view);

    const scene = strike(createScene([[17.5, 11.5]]), 'curupira', STEP).scene;
    useGameStore.setState({ expeditionScene: { ...scene, team: [], activeIndex: 0 } });
    expect(readSceneFrame(useGameStore.getState())?.projectiles).toMatchObject([
      { ownerId: 'curupira', isExtra: false, isSpecial: false },
      { ownerId: 'curupira', isExtra: true, isSpecial: false },
    ]);
  });
});

describe('a clareira não muda', () => {
  const { extraShare } = ATTACKS;
  afterEach(() => {
    ATTACKS.extraShare = extraShare;
  });

  it('o combate por estágios é o mesmo com qualquer número do jeito do golpe', () => {
    const play = () => {
      const random = createSeededRandom(4);
      const start = chooseStarter(createInitialState(0, random), 'saci');
      if (start === null) {
        throw new Error('O Saci deveria ser um encantado inicial.');
      }
      return advanceSimulation(start, 120, { random, startTimestamp: 0 }).state;
    };
    const before = play();
    ATTACKS.extraShare = 50;
    expect(play()).toEqual(before);
  });
});
