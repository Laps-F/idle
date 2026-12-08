/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/threats.test.ts
 * O que faz: testa a leitura das ameaças para o mapa (Fatia 7): a linha da
 * investida (avisando, correndo e parando antes de árvore e água), o anel onde
 * a Neblina reaparece, os segundos até o Corpo-Seco chegar, a direção dele e a
 * seta na borda da tela. Também confere que a leitura não muda a cena e que o
 * desenho do quadro roda com os avisos.
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, ENEMY_BEHAVIORS } from '../src/data';
import {
  drawExpedition,
  getEdgeArrow,
  TILE_PX,
  VIEW_WIDTH_PX,
} from '../src/components/expedition/mapRenderer';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import type { ExpeditionScene, SceneEnemy } from '../src/domain/types';
import { readSceneFrame, selectExpeditionMapView } from '../src/store/expeditionSelectors';
import { BOSS_ARRIVAL_WARNING_SECONDS, readThreats } from '../src/store/threatSelectors';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';
const ROW = 11.5; // a linha 11 da Beira da Mata é livre entre as colunas 1 e 30
const VULTO = ENEMY_BEHAVIORS['vulto-da-capoeira'];
const NEBLINA = ENEMY_BEHAVIORS['visagem-da-neblina'];

// Cena de verdade da Beira, sem visagens, com a personagem no meio da linha livre
function createScene(changes: Partial<ExpeditionScene> = {}): ExpeditionScene {
  const scene = createExpeditionScene(
    {
      mapId: BEIRA,
      fighters: [{ encantadoId: 'saci', maxHp: 100, damage: 10 }],
      trailTargets: [],
      bondFootprints: false,
      trailChance: 1,
      modifiers: { ...NEUTRAL_RUN_MODIFIERS },
    },
    createSeededRandom(1),
  );
  return { ...scene, playerX: 15.5, playerY: ROW, enemies: [], footprints: [], ...changes };
}

// Uma visagem parada na linha livre, com o jeito na fase pedida
function createEnemy(enemyId: string, x: number, changes: Partial<SceneEnemy> = {}): SceneEnemy {
  return {
    uid: 1,
    enemyId,
    level: 1,
    x,
    y: ROW,
    hp: 10,
    maxHp: 10,
    damage: 1,
    hitCooldown: 0,
    targetX: x,
    targetY: ROW,
    waitSeconds: 0,
    slowSeconds: 0,
    slowMultiplier: 1,
    confusedSeconds: 0,
    burnSeconds: 0,
    burnDps: 0,
    burnTickSeconds: 0,
    isBoss: false,
    behaviorCooldown: 0,
    behaviorPhase: 'none',
    phaseSeconds: 0,
    dashX: 0,
    dashY: 0,
    dashLeft: 0,
    ...changes,
  };
}

if (VULTO?.kind !== 'charge' || NEBLINA?.kind !== 'blink') {
  throw new Error('Os jeitos do Vulto e da Neblina mudaram: confira o teste.');
}


// =============================================================================
// =============================================================================
// I N V E S T I D A

describe('linha da investida', () => {
  it('avisando, vai da visagem na direção da personagem, na distância da investida', () => {
    const vulto = createEnemy('vulto-da-capoeira', 12.5, {
      behaviorPhase: 'windup',
      phaseSeconds: VULTO.windupSeconds / 4,
    });
    const threats = readThreats(createScene({ enemies: [vulto] }));

    expect(threats.charges).toHaveLength(1);
    const [charge] = threats.charges;
    expect(charge).toMatchObject({ uid: 1, isBoss: false, isDashing: false, fromX: 12.5 });
    expect(charge?.toX).toBeCloseTo(12.5 + VULTO.maxDistance, 6);
    expect(charge?.toY).toBeCloseTo(ROW, 6);
    expect(charge?.progress).toBeCloseTo(0.75, 6);
  });

  it('correndo, a linha é o que falta da investida, na direção travada', () => {
    const vulto = createEnemy('vulto-da-capoeira', 12.5, {
      behaviorPhase: 'dash',
      dashX: -1,
      dashY: 0,
      dashLeft: 2,
    });
    const [charge] = readThreats(createScene({ enemies: [vulto] })).charges;

    expect(charge).toMatchObject({ isDashing: true, progress: 1 });
    expect(charge?.toX).toBeCloseTo(10.5, 6);
  });

  it('para antes de árvore e água, como o motor', () => {
    // Personagem perto da beira da linha livre: a investida bateria fora dela
    const vulto = createEnemy('vulto-da-capoeira', 3.5, {
      behaviorPhase: 'windup',
      phaseSeconds: 0.5,
    });
    const [charge] = readThreats(createScene({ playerX: 2.5, enemies: [vulto] })).charges;

    expect(charge?.toX).toBeGreaterThanOrEqual(1 + BALANCE.bodyRadius - 1e-9);
    expect(charge?.toX).toBeLessThan(3.5 - VULTO.maxDistance + 3);
  });

  it('sem jeito em curso, ou em cima da personagem, não há linha', () => {
    const calm = createEnemy('vulto-da-capoeira', 12.5);
    const onTop = createEnemy('vulto-da-capoeira', 15.5, { behaviorPhase: 'windup', uid: 2 });
    const mist = createEnemy('visagem-da-neblina', 10.5, { behaviorPhase: 'windup', uid: 3 });

    expect(readThreats(createScene({ enemies: [calm, onTop, mist] })).charges).toEqual([]);
  });

  it('o Corpo-Seco também avisa a investida, marcado como chefe', () => {
    const boss = createEnemy('corpo-seco', 9.5, { isBoss: true, behaviorPhase: 'windup' });
    const [charge] = readThreats(createScene({ enemies: [boss], bossState: 'present' })).charges;

    expect(charge?.isBoss).toBe(true);
    expect(charge?.toX).toBeGreaterThan(9.5);
  });
});


// =============================================================================
// =============================================================================
// S U M I Ç O   D A   N E B L I N A

describe('anel de reaparecer', () => {
  it('enquanto a Neblina some, o anel vai da distância mínima à máxima do jeito', () => {
    const early = createEnemy('visagem-da-neblina', 5.5, {
      behaviorPhase: 'windup',
      phaseSeconds: NEBLINA.windupSeconds,
    });
    const late = createEnemy('visagem-da-neblina', 25.5, {
      uid: 2,
      behaviorPhase: 'windup',
      phaseSeconds: NEBLINA.windupSeconds / 2,
    });
    const ring = readThreats(createScene({ enemies: [early, late] })).reappear;

    expect(ring).toEqual({
      innerRadius: NEBLINA.minDistance,
      outerRadius: NEBLINA.maxDistance,
      progress: 0.5,
    });
  });

  it('sem Neblina sumindo, sem anel', () => {
    const mist = createEnemy('visagem-da-neblina', 5.5);
    expect(readThreats(createScene({ enemies: [mist] })).reappear).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// C O R P O - S E C O

describe('Corpo-Seco', () => {
  it('conta os segundos até chegar e avisa nos últimos', () => {
    const arrival = BALANCE.expeditionBossSeconds;
    const far = readThreats(createScene({ elapsedSeconds: arrival - 40 }));
    const warningAt = arrival - BOSS_ARRIVAL_WARNING_SECONDS;
    const soon = readThreats(createScene({ elapsedSeconds: warningAt }));
    const arrived = readThreats(createScene({ bossState: 'present', elapsedSeconds: arrival }));
    const defeated = readThreats(createScene({ bossState: 'defeated' }));

    expect(far).toMatchObject({ bossArrivalSeconds: 40, isBossArrivalSoon: false });
    expect(soon).toMatchObject({
      bossArrivalSeconds: BOSS_ARRIVAL_WARNING_SECONDS,
      isBossArrivalSoon: true,
    });
    expect(arrived).toMatchObject({ bossArrivalSeconds: null, isBossArrivalSoon: false });
    expect(defeated.bossArrivalSeconds).toBeNull();
  });

  it('no mapa, dá a direção e a distância a partir da personagem', () => {
    const boss = createEnemy('corpo-seco', 27.5, { isBoss: true, uid: 9 });
    const pointer = readThreats(createScene({ enemies: [boss], bossState: 'present' })).boss;

    expect(pointer).toMatchObject({ uid: 9, x: 27.5, directionX: 1, directionY: 0 });
    expect(pointer?.distance).toBeCloseTo(12, 6);
    expect(readThreats(createScene()).boss).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// Q U A D R O ,   S E T A   E   D E S E N H O

describe('quadro do canvas', () => {
  it('readSceneFrame leva as ameaças, e a leitura não muda a cena', () => {
    const vulto = createEnemy('vulto-da-capoeira', 12.5, { behaviorPhase: 'windup' });
    const scene = createScene({ enemies: [vulto] });
    const copy = structuredClone(scene);
    const snapshot = { expeditionScene: scene, expedition: createExpeditionState() };
    const frame = readSceneFrame(snapshot as unknown as GameSnapshot);

    expect(frame?.threats).toEqual(readThreats(scene));
    expect(scene).toEqual(copy);
  });

  it('a seta fica na borda, na direção da coisa, só quando ela está fora da tela', () => {
    const player = { x: 480, y: 300 };

    expect(getEdgeArrow(player, { x: 700, y: 300 })).toBeNull();
    const right = getEdgeArrow(player, { x: 3000, y: 300 });
    expect(right?.x).toBeLessThan(VIEW_WIDTH_PX);
    expect(right?.x).toBeGreaterThan(VIEW_WIDTH_PX - 2 * TILE_PX);
    expect(right?.y).toBeCloseTo(300, 6);
    expect(right?.angle).toBeCloseTo(0, 6);
    const up = getEdgeArrow(player, { x: 480, y: -500 });
    expect(up?.y).toBeGreaterThan(0);
    expect(up?.angle).toBeCloseTo(-Math.PI / 2, 6);
    // Embaixo do painel de cima também não aparece: ganha seta
    expect(getEdgeArrow(player, { x: 480, y: 20 })).not.toBeNull();
  });

  it('o quadro com os avisos é desenhado (faixa e seta do Corpo-Seco)', () => {
    const texts: string[] = [];
    const context = createFakeContext(texts);
    const boss = createEnemy('corpo-seco', 29.5, { isBoss: true, uid: 9 });
    const vulto = createEnemy('vulto-da-capoeira', 12.5, { behaviorPhase: 'windup', uid: 2 });
    const mist = createEnemy('visagem-da-neblina', 20.5, { behaviorPhase: 'windup', uid: 3 });
    const waiting = createScene({ enemies: [vulto, mist], elapsedSeconds: 235 });
    const present = createScene({ enemies: [boss], bossState: 'present', playerX: 1.5 });
    const map = selectExpeditionMapView({
      expedition: createExpeditionState(),
    } as unknown as GameSnapshot);

    if (map === null) {
      throw new Error('Deveria haver mapa.');
    }

    for (const scene of [waiting, present]) {
      const snapshot = { expeditionScene: scene, expedition: createExpeditionState() };
      drawExpedition(context, map, readSceneFrame(snapshot as unknown as GameSnapshot), []);
    }

    expect(texts).toContain('Corpo-Seco chega em 5 s');
    expect(texts.some((text) => /^Corpo-Seco \d+$/.test(text))).toBe(true); // rótulo da seta
  });
});

// Expedição salva mínima, para os seletores
function createExpeditionState() {
  return {
    mapId: BEIRA,
    encantadoId: 'saci',
    team: ['saci'],
    loot: [],
    trails: {},
    bonds: {},
    preparationId: null,
    activeSeconds: 0,
    promise: 0,
  };
}

// Contexto de canvas de mentira: aceita qualquer chamada e guarda os textos escritos
function createFakeContext(texts: string[]): CanvasRenderingContext2D {
  const target: Record<string, unknown> = {
    fillText: (text: string) => texts.push(text),
    measureText: () => ({ width: 10 }),
  };
  return new Proxy(target, {
    get: (object, key: string) => (key in object ? object[key] : () => undefined),
    set: (object, key: string, value: unknown) => {
      object[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}
