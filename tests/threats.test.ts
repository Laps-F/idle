/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/threats.test.ts
 * O que faz: testa a leitura das ameaças para o mapa (Fatia 7): a linha da
 * investida (avisando, correndo e parando antes de árvore e água), a marca no
 * ponto onde cada Neblina reaparece, os segundos até o Corpo-Seco chegar, a
 * direção dele e a seta na borda da tela. Também confere que a leitura não muda
 * a cena, que a marca é desenhada no ponto certo e que o mapa só escreve nome de
 * visagem e de arquivo quando pedem (?ajustes). As figuras são testadas em
 * tests/creatures.test.ts.
 */

import { describe, expect, it } from 'vitest';

import { BALANCE, ENEMY_BEHAVIORS } from '../src/data';
import { getEdgeArrow } from '../src/components/expedition/edgeArrows';
import {
  createDrawMemory,
  drawExpedition,
  FIGURE_SIZE,
  TILE_PX,
  VIEW_WIDTH_PX,
} from '../src/components/expedition/mapRenderer';
import type { DrawMemory } from '../src/components/expedition/mapRenderer';
import { NEUTRAL_RUN_MODIFIERS } from '../src/domain/expeditionModifiers';
import { createExpeditionScene } from '../src/domain/expeditionScene';
import type { Point } from '../src/domain/sceneGeometry';
import type { ExpeditionScene, SceneEnemy } from '../src/domain/types';
import { readSceneFrame, selectExpeditionMapView } from '../src/store/expeditionSelectors';
import { BOSS_ARRIVAL_WARNING_SECONDS, readThreats } from '../src/store/threatSelectors';
import type { GameSnapshot } from '../src/store/types';
import { createSeededRandom } from '../src/utils/random';
import { createFakeCanvas } from './fakeCanvas';
import type { CanvasRecord } from './fakeCanvas';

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
    reappearAt: null,
    ...changes,
  };
}

if (VULTO?.kind !== 'charge' || NEBLINA?.kind !== 'blink') {
  throw new Error('Os jeitos do Vulto e da Neblina mudaram: confira o teste.');
}

const NEBLINA_WINDUP = NEBLINA.windupSeconds;
const FIGURE_PX = FIGURE_SIZE * TILE_PX; // lado do bloco da personagem e das visagens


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

  it('já vem: da metade do aviso em diante, e correndo. Antes disso ainda mira', () => {
    const isComing = (changes: Partial<SceneEnemy>) =>
      readThreats(createScene({ enemies: [createEnemy('vulto-da-capoeira', 12.5, changes)] }))
        .charges[0]?.isComing;
    const windup = (left: number) =>
      isComing({ behaviorPhase: 'windup', phaseSeconds: VULTO.windupSeconds * left });

    expect([windup(0.9), windup(0.51), windup(0.49), windup(0)]).toEqual([
      false,
      false,
      true,
      true,
    ]);
    expect(isComing({ behaviorPhase: 'dash', dashX: 1, dashY: 0, dashLeft: 2 })).toBe(true);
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

// Uma Neblina que vai reaparecer em "spot". "elapsed": quanto do sumiço já passou, de 0 a 1.
function createFadingMist(uid: number, x: number, spot: Point, elapsed: number): SceneEnemy {
  return createEnemy('visagem-da-neblina', x, {
    uid,
    behaviorPhase: 'windup',
    phaseSeconds: NEBLINA_WINDUP * (1 - elapsed),
    reappearAt: spot,
  });
}

describe('marca de reaparecer', () => {
  const near = { x: 14.5, y: 9.5 };
  const far = { x: 17.5, y: 12.5 };
  const mists = [createFadingMist(1, 5.5, near, 0.25), createFadingMist(2, 25.5, far, 0.5)];

  it('cada Neblina sumindo tem a sua, no ponto exato, com o próprio andamento', () => {
    const marks = readThreats(createScene({ enemies: mists })).reappearMarks;

    expect(marks).toHaveLength(2);
    expect(marks[0]).toMatchObject({ uid: 1, fromX: 5.5, fromY: ROW, ...near });
    expect(marks[0]?.progress).toBeCloseTo(0.25, 6);
    expect(marks[1]).toMatchObject({ uid: 2, fromX: 25.5, fromY: ROW, ...far });
    expect(marks[1]?.progress).toBeCloseTo(0.5, 6);
  });

  it('não anda com a personagem', () => {
    const before = readThreats(createScene({ enemies: mists })).reappearMarks;
    const after = readThreats(createScene({ enemies: mists, playerX: 3.5 })).reappearMarks;
    expect(after).toEqual(before);
  });

  it('sem sumiço, sem ponto marcado ou com outro jeito, não há marca', () => {
    const calm = createEnemy('visagem-da-neblina', 5.5);
    const noSpot = createEnemy('visagem-da-neblina', 7.5, { uid: 2, behaviorPhase: 'windup' });
    const vulto = createEnemy('vulto-da-capoeira', 9.5, { uid: 3, behaviorPhase: 'windup' });
    const threats = readThreats(createScene({ enemies: [calm, noSpot, vulto] }));
    expect(threats.reappearMarks).toEqual([]);
  });

  it('no mapa, fica no ponto marcado, e não em volta da personagem, e se fecha', () => {
    // Com a personagem perto da beira esquerda, a câmera não anda: ladrilho 6,5 = pixel 312
    const spot = { x: 6.5, y: 9.5 };
    const readMark = (playerX: number, elapsed: number) => {
      const enemies = [createFadingMist(1, 9.5, spot, elapsed)];
      const { circles, areas } = drawScene(createScene({ playerX, enemies }));
      return {
        reach: Math.max(
          ...areas.flatMap(({ points }) => points.map(({ x }) => Math.abs(x - spot.x * TILE_PX))),
        ),
        aroundPlayer: circles.filter(({ x }) => Math.abs(x - playerX * TILE_PX) < 1e-6),
      };
    };
    const early = readMark(3.5, 0.1);
    const late = readMark(4.5, 0.45);

    // Os talhos em volta da cova chegam junto com ela
    expect(late.reach).toBeLessThan(early.reach);
    expect(early.reach).toBeLessThan(2 * TILE_PX);
    // Em volta da personagem, só o círculo do alcance do golpe
    expect(early.aroundPlayer).toHaveLength(1);
    expect(late.aroundPlayer).toHaveLength(1);
  });

  // Mudou de propósito em 28/12/2026: até ali a marca ficava por cima das visagens
  it('fica no chão, por baixo das visagens e da personagem', () => {
    // Uma visagem e a personagem bem em cima da marca. Beira esquerda: a câmera não anda.
    const spot = { x: 6.5, y: ROW };
    const enemies = [createFadingMist(1, 9.5, spot, 0.5), createEnemy('vulto-da-capoeira', 6.4)];
    const { steps } = drawScene(createScene({ playerX: 6.6, enemies }));
    const findLast = (kind: string, x: number) =>
      steps.findLastIndex((step) => step.kind === kind && Math.abs(step.x - x) < 1e-6);
    const figureLeft = (x: number) => x * TILE_PX - FIGURE_PX / 2;

    const vulto = findLast('rect', figureLeft(6.4));
    const mark = steps.findLastIndex(
      (step) => step.kind === 'area' && Math.abs(step.x - spot.x * TILE_PX) < TILE_PX,
    );
    const player = findLast('rect', figureLeft(6.6));
    expect(mark).toBeGreaterThan(-1);
    expect(vulto).toBeGreaterThan(mark);
    expect(player).toBeGreaterThan(mark);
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

  it('o quadro com os avisos é desenhado (a seta do Corpo-Seco)', () => {
    const boss = createEnemy('corpo-seco', 29.5, { isBoss: true, uid: 9 });
    const vulto = createEnemy('vulto-da-capoeira', 12.5, { behaviorPhase: 'windup', uid: 2 });
    const mist = createFadingMist(3, 20.5, { x: 17.5, y: ROW }, 0.5);
    const waiting = drawScene(createScene({ enemies: [vulto, mist], elapsedSeconds: 235 }));
    const present = drawScene(
      createScene({ enemies: [boss], bossState: 'present', playerX: 1.5 }),
    );

    // A espera por ele saiu do canvas em 28/12/2026: é a caveira no cordel (forestSigns.test.tsx)
    expect(waiting.texts.some((text) => text.includes('Corpo-Seco'))).toBe(false);
    expect(waiting.lines.length).toBeGreaterThan(0); // a investida e a marca da Neblina
    expect(present.texts.some((text) => /^Corpo-Seco \d+$/.test(text))).toBe(true); // a seta
  });

  // Os nomes das visagens só existem com ?ajustes (o terceiro parâmetro de drawScene)
  it('nomes que se cobririam: fica o da visagem mais perto, e o do chefe sempre', () => {
    const far = createEnemy('visagem-da-neblina', 7.3, { uid: 1 });
    const near = createEnemy('vulto-da-capoeira', 7, { uid: 2 });
    const alone = createEnemy('visagem-da-neblina', 14.5, { uid: 3, level: 9 });
    const boss = createEnemy('corpo-seco', 7.4, { uid: 4, isBoss: true, level: 5 });
    const names = (enemies: SceneEnemy[]) =>
      drawScene(createScene({ playerX: 5.5, enemies }), true).texts.filter((text) =>
        /^(Visagem|Vulto) .*\d$|^Corpo-Seco$/.test(text),
      );

    expect(names([far, near, alone]).sort()).toEqual([
      'Visagem da Neblina 9',
      'Vulto da Capoeira 1',
    ]);
    expect(names([near, { ...boss, y: ROW + 0.3 }])).toEqual(['Corpo-Seco']);
  });

  // Desenha quadros seguidos da mesma partida, um a cada "seconds", com a mesma memória, e
  // devolve os nomes de visagem escritos em cada um
  function drawFrames(count: number, seconds: number, getEnemies: (index: number) => SceneEnemy[]) {
    const memory = createDrawMemory();
    return Array.from({ length: count }, (_, index) => {
      const scene = createScene({
        playerX: 5.5,
        elapsedSeconds: index * seconds,
        enemies: getEnemies(index),
      });
      const { texts } = drawScene(scene, true, memory);
      return texts.filter((text) => /^(Visagem|Vulto) .*\d$/.test(text));
    });
  }

  it('visagens quase à mesma distância, trocando de lugar a cada quadro: o nome não troca', () => {
    const frames = drawFrames(120, 1 / 60, (index) => [
      createEnemy('visagem-da-neblina', index % 2 === 0 ? 7 : 7.02, { uid: 1 }),
      createEnemy('vulto-da-capoeira', index % 2 === 0 ? 7.02 : 7, { uid: 2 }),
    ]);
    expect(new Set(frames.map(String))).toEqual(new Set(['Visagem da Neblina 1']));
  });

  it('nome no limite de se cobrirem não pisca, e o escondido volta depois de um tempo', () => {
    // As alturas dos dois nomes ficam entre 11 e 13 pixels, em volta do limite antigo
    const shake = drawFrames(120, 1 / 60, (index) => [
      createEnemy('visagem-da-neblina', 7, { uid: 1 }),
      createEnemy('vulto-da-capoeira', 7, { uid: 2, y: ROW + (index % 2 === 0 ? 11 : 13) / 48 }),
    ]);
    expect(new Set(shake.map(String)).size).toBe(1);

    // Juntas por 1 s, depois separadas: o nome que faltava volta uma vez só, e não na hora
    const apart = drawFrames(240, 1 / 60, (index) => [
      createEnemy('visagem-da-neblina', 7, { uid: 1 }),
      createEnemy('vulto-da-capoeira', index < 60 ? 7.1 : 12, { uid: 2 }),
    ]);
    const counts = apart.map((names) => names.length);
    expect(counts[59]).toBe(1);
    expect(counts[65]).toBe(1);
    expect(counts[239]).toBe(2);
    expect(counts.filter((count, index) => index > 0 && count !== counts[index - 1])).toEqual([2]);
  });

  it('partida pausada não muda nome, e partida nova começa sem memória', () => {
    const enemies = (x: number) => [
      createEnemy('visagem-da-neblina', 7, { uid: 1 }),
      createEnemy('vulto-da-capoeira', x, { uid: 2 }),
    ];
    const memory = createDrawMemory();
    const draw = (elapsedSeconds: number, x: number) =>
      drawScene(createScene({ playerX: 5.5, elapsedSeconds, enemies: enemies(x) }), true, memory)
        .texts;

    expect(draw(100, 6.9)).toContain('Vulto da Capoeira 1'); // a mais perto
    for (let index = 0; index < 200; index += 1) {
      expect(draw(100, 7.2)).toContain('Vulto da Capoeira 1'); // o tempo não anda
    }
    expect(draw(0, 7.2)).not.toContain('Vulto da Capoeira 1'); // outra partida
  });

  it('o nome de quem entra na troca aparece embaixo da figura por 1,5 segundo', () => {
    const memory = createDrawMemory();
    const [first] = createScene().team;
    if (first === undefined) {
      throw new Error('Deveria haver alguém em campo.');
    }
    const team = [first, { ...first, encantadoId: 'caipora' }];
    const isNamed = (elapsedSeconds: number, activeIndex: number) =>
      drawScene(
        createScene({ playerX: 20.5, elapsedSeconds, team, activeIndex }),
        false,
        memory,
      ).texts.includes(activeIndex === 1 ? 'Caipora' : 'Saci');

    expect(isNamed(100, 0)).toBe(false); // no começo não é troca
    expect(isNamed(101, 1)).toBe(true);
    expect(isNamed(102.4, 1)).toBe(true);
    expect(isNamed(102.6, 1)).toBe(false);
    expect(isNamed(104, 0)).toBe(true);
  });

  it('"Clareira" e "Pegada" são escritas no começo e de perto, e não de longe', () => {
    const memory = createDrawMemory();
    const footprints = [{ uid: 1, encantadoId: 'caipora', x: 12.5, y: ROW }];
    const read = (elapsedSeconds: number, playerX: number) => {
      const scene = createScene({ playerX, elapsedSeconds, footprints });
      const { texts } = drawScene(scene, false, memory);
      return texts.filter((text) => /Clareira|Pegada/.test(text));
    };
    expect(read(0, 8.5)).toEqual(['← Clareira']);
    expect(read(4.9, 8.5)).toEqual(['← Clareira']);
    expect(read(5.1, 8.5)).toEqual([]);
    expect(read(20, 10.5)).toEqual(['Pegada: Caipora']);
    expect(read(30, 4.5)).toEqual(['← Clareira']);
  });

  it('a seta da borda nunca fica por cima dos rostos nem da pausa', () => {
    const player = { x: 480, y: 288 };
    const spots = Array.from({ length: 360 }, (_, degree) => {
      const angle = (degree * Math.PI) / 180;
      const target = { x: 480 + 3000 * Math.cos(angle), y: 288 + 3000 * Math.sin(angle) };
      return getEdgeArrow(player, target) ?? target;
    });
    // Os rostos, a vida e a medalha: 5 por 3 ladrilhos no canto. A pausa e a conta da bolsa: 1,5
    // por 2
    const onBody = ({ x, y }: Point) => x < 5 * TILE_PX && y > 576 - 3 * TILE_PX;
    const onPause = ({ x, y }: Point) => x > VIEW_WIDTH_PX - 1.5 * TILE_PX && y < 2 * TILE_PX;
    expect(spots.filter(onBody)).toEqual([]);
    expect(spots.filter(onPause)).toEqual([]);
    expect(spots.every(({ x, y }) => x > 0 && x < VIEW_WIDTH_PX && y > 0 && y < 576)).toBe(true);
  });

  it('nome de visagem e de arquivo só aparecem quando pedem', () => {
    const scene = createScene({
      playerX: 5.5,
      enemies: [createEnemy('vulto-da-capoeira', 9.5)],
      footprints: [{ uid: 1, encantadoId: 'caipora', x: 7.5, y: ROW }],
      elapsedSeconds: 2, // "Clareira" some depois dos primeiros segundos
    });
    const playing = drawScene(scene).texts;
    const tuning = drawScene(scene, true).texts;

    expect(playing.filter((text) => text.endsWith('.png'))).toEqual([]);
    expect(playing).not.toContain('Vulto da Capoeira 1');
    for (const text of ['Pegada: Caipora', '← Clareira']) {
      expect(playing).toContain(text);
    }
    expect(playing).not.toContain('Saci'); // de quem está em campo, só ao trocar
    const names = ['Vulto da Capoeira 1', 'saci.png', 'vulto-da-capoeira.png', 'tree.png'];
    for (const text of [...names, 'portal.png']) {
      expect(tuning).toContain(text);
    }
  });
});

// Desenha um quadro da cena num canvas de mentira e devolve o que saiu
function drawScene(
  scene: ExpeditionScene,
  hasFileNames = false,
  memory?: DrawMemory,
): CanvasRecord {
  const expedition = createExpeditionState();
  const snapshot = { expeditionScene: scene, expedition } as unknown as GameSnapshot;
  const map = selectExpeditionMapView(snapshot);

  if (map === null) {
    throw new Error('Deveria haver mapa.');
  }

  const { context, record } = createFakeCanvas();
  drawExpedition(context, map, readSceneFrame(snapshot), [], hasFileNames, memory);
  return record;
}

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
