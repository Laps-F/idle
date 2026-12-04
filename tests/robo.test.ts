/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/robo.test.ts
 * O que faz: testa o robô de testes da expedição (tools/robo): a navegação
 * (mapas ligados, pegada atrás da água, passagem de volta nunca pisada sem
 * querer), a esquiva da investida, a vigia de travamento, o veredito que
 * separa falha de IA de derrota em combate, o resumo de calibragem e a
 * repetição exata com a mesma seed.
 *
 * Roda no npm test (uns poucos segundos). As medições longas ficam no
 * npm run robo.
 */

import { describe, expect, it } from 'vitest';

import { EXPEDITION_MAPS } from '../src/data/world';
import { getExpeditionMap } from '../src/domain/catalog';
import { getExpeditionFighters, getSceneSetup, startExpedition } from '../src/domain/expedition';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import type { ExpeditionInput, ExpeditionScene, GameState, SceneEnemy } from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';
import { createBrain, decide, pickBlessing } from '../tools/robo/brain';
import {
  createNavGrid,
  getDistanceField,
  isOpenTile,
  listOpenTiles,
} from '../tools/robo/navigation';
import { BOT_PROFILES } from '../tools/robo/profiles';
import { formatReport, summarizeRuns } from '../tools/robo/report';
import type { ReportRun } from '../tools/robo/report';
import { getVerdict, runExpedition } from '../tools/robo/runExpedition';
import type { RunDiagnostics } from '../tools/robo/runExpedition';
import { readScene } from '../tools/robo/sceneReader';
import { growGame, NAMED_PARTIES, withParty } from '../tools/robo/setup';
import {
  createStuckTracker,
  isFrozen,
  trackGoalProgress,
  trackMovement,
} from '../tools/robo/stuckDetector';

// =============================================================================
// =============================================================================
// M O N T A G E M

const BEIRA = 'beira-da-mata';

// Jogo recém-começado com a comitiva pedida
function newGame(party: readonly string[]): { state: GameState; now: number } {
  const grown = growGame(0);
  return { state: withParty(grown.state, party), now: grown.now };
}

interface Arena {
  scene: ExpeditionScene;
  fighters: ReturnType<typeof getExpeditionFighters>;
  template: SceneEnemy; // uma visagem da cena original, para montar as dos testes
}

// Cena sem visagens e sem ondas, com a personagem onde pedido
function quietArena(
  mapId: string,
  x: number,
  y: number,
  party: readonly string[] = ['saci'],
): Arena {
  const { state, now } = newGame(party);
  const started = startExpedition(state, mapId);
  const setup = started === null ? null : getSceneSetup(started, now);

  if (started === null || setup === null) {
    throw new Error('Deveria partir.');
  }

  const scene = createExpeditionScene(setup, createSeededRandom(1));
  const template = scene.enemies[0];

  if (template === undefined) {
    throw new Error('A cena deveria nascer com visagens.');
  }

  return {
    template,
    scene: {
      ...scene,
      playerX: x,
      playerY: y,
      enemies: [],
      footprints: [],
      spawnTimer: 1e9,
      footprintTimer: 1e9,
      specialCooldown: 99,
    },
    fighters: getExpeditionFighters(started, now),
  };
}

// Roda a cena com o robô por alguns segundos. Devolve a cena final e os eventos.
function playFor(
  arena: Arena,
  seconds: number,
  control: (scene: ExpeditionScene) => ExpeditionInput,
) {
  const random = createSeededRandom(5);
  let scene = arena.scene;
  let hurts = 0;
  let picked = 0;
  let outcome = null;

  while (scene.elapsedSeconds < arena.scene.elapsedSeconds + seconds && outcome === null) {
    const step = advanceScene(scene, arena.fighters, control(scene), 0.1, random);
    scene = step.scene;
    hurts += step.events.filter((event) => event.type === 'hurt').length;
    picked += step.trails.length + step.bonds.length;
    outcome = step.outcome;
  }
  return { scene, hurts, picked, outcome };
}


// =============================================================================
// =============================================================================
// N A V E G A Ç Ã O

describe('navegação do robô', () => {
  it('todo ladrilho aberto dos mapas é alcançável, e a passagem de volta fica fechada', () => {
    for (const map of EXPEDITION_MAPS) {
      const grid = createNavGrid(map);
      const field = getDistanceField(grid, { column: map.start.x, row: map.start.y });
      const unreachable = listOpenTiles(grid).filter(
        (tile) => !Number.isFinite(field[tile.row * grid.width + tile.column] ?? Infinity),
      );

      expect(unreachable).toEqual([]);
      expect(isOpenTile(grid, map.exit.x, map.exit.y)).toBe(false);
    }
  });

  // O robô antigo empurrava a margem da lagoa e não saía do lugar
  it('busca a pegada atrás da lagoa contornando a água', () => {
    // Personagem acima da lagoa da Beira da Mata, pegada logo abaixo: a linha reta passa pela água
    const arena = quietArena(BEIRA, 9.5, 3.5);
    arena.scene.footprints = [{ uid: 1, encantadoId: null, x: 9.5, y: 7.5 }];
    const brain = createBrain(getExpeditionMap(BEIRA));

    const result = playFor(arena, 6, (scene) => decide(scene, brain, BOT_PROFILES.objetivos, 0.1));

    expect(result.picked).toBe(1);
    expect(brain.stuck.wallPushSeconds).toBeLessThan(0.5);
  });

  it('pega a pegada encostada na passagem de volta sem pisar nela', () => {
    const map = getExpeditionMap(BEIRA);
    const arena = quietArena(BEIRA, 4.5, 10.5);
    const besideExit = { x: map.exit.x + 0.5, y: map.exit.y - 0.5 };
    arena.scene.footprints = [{ uid: 1, encantadoId: null, ...besideExit }];
    const brain = createBrain(map);

    const result = playFor(arena, 6, (scene) => decide(scene, brain, BOT_PROFILES.objetivos, 0.1));

    expect(result.picked).toBe(1);
    expect(result.outcome).toBeNull();
  });

  it('o perfil cauteloso sai pela passagem quando só sobra um de pé, quase caindo', () => {
    const arena = quietArena(BEIRA, 8.5, 11.5);
    arena.scene.playerHp = arena.scene.playerMaxHp * 0.1;
    arena.scene.elapsedSeconds = 60;
    const brain = createBrain(getExpeditionMap(BEIRA));

    const result = playFor(arena, 8, (scene) => decide(scene, brain, BOT_PROFILES.cauteloso, 0.1));

    expect(result.outcome).toBe('voltou');
    expect(brain.isLeaving).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// E S Q U I V A

describe('esquiva do robô', () => {
  // Vulto da capoeira já investindo, 3 ladrilhos à direita, na direção da personagem
  function chargingArena(): Arena {
    const arena = quietArena(BEIRA, 16.5, 11.5);
    arena.scene.enemies = [
      {
        ...arena.template,
        enemyId: 'vulto-da-capoeira',
        x: 19.5,
        y: 11.5,
        hp: 1e9,
        maxHp: 1e9,
        hitCooldown: 0,
        behaviorPhase: 'dash',
        behaviorCooldown: 99,
        dashX: -1,
        dashY: 0,
        dashLeft: 5,
        confusedSeconds: 0,
        slowSeconds: 0,
      },
    ];
    return arena;
  }

  it('parada, a personagem leva a investida (o teste é de verdade)', () => {
    const result = playFor(chargingArena(), 0.8, () => ({ moveX: 0, moveY: 0, useSpecial: false }));
    expect(result.hurts).toBeGreaterThan(0);
  });

  it('o robô sai da linha da investida e não leva o golpe', () => {
    for (const profile of Object.values(BOT_PROFILES)) {
      const brain = createBrain(getExpeditionMap(BEIRA));
      const result = playFor(chargingArena(), 0.8, (scene) => decide(scene, brain, profile, 0.1));
      expect(result.hurts).toBe(0);
    }
  });

  it('a leitura da cena mostra a investida com direção e distância', () => {
    const [threat] = readScene(chargingArena().scene).threats;
    expect(threat).toMatchObject({ phase: 'dashing', dashX: -1, dashY: 0, dashLeft: 5 });
    expect(threat?.distance).toBeCloseTo(3);
  });
});


// =============================================================================
// =============================================================================
// T R A V A M E N T O   E   V E R E D I T O

describe('vigia de travamento', () => {
  it('trava o alvo que não chega perto em 4 s e diz se foi parede', () => {
    const tracker = createStuckTracker();
    const at = { x: 5, y: 5 };
    expect(trackGoalProgress(tracker, 'pegada 1', 10, 0, at)).toBe(false);

    for (let time = 0.1; time < 4; time += 0.1) {
      trackMovement(tracker, true, 0.4, 0, 0.1, time, at);
      expect(trackGoalProgress(tracker, 'pegada 1', 10, time, at)).toBe(false);
    }
    trackMovement(tracker, true, 0.4, 0, 0.1, 4.05, at);
    expect(trackGoalProgress(tracker, 'pegada 1', 10, 4.05, at)).toBe(true);
    expect(tracker.stallEvents[0]).toMatchObject({ goal: 'pegada 1', cause: 'parede' });
  });

  it('avançar meio ladrilho zera a contagem', () => {
    const tracker = createStuckTracker();
    const at = { x: 5, y: 5 };
    trackGoalProgress(tracker, 'saída', 10, 0, at);
    trackGoalProgress(tracker, 'saída', 9, 3, at);
    expect(trackGoalProgress(tracker, 'saída', 9, 6, at)).toBe(false);
  });

  it('parado 30 s querendo andar é "preso"; andando, não', () => {
    const stopped = createStuckTracker();
    const walking = createStuckTracker();

    for (let time = 0.1; time <= 31; time += 0.1) {
      trackMovement(stopped, true, 0.4, 0, 0.1, time, { x: 5, y: 5 });
      trackMovement(walking, true, 0.4, 0.4, 0.1, time, { x: 5 + Math.sin(time) * 3, y: 5 });
    }
    expect(isFrozen(stopped, 31)).toBe(true);
    expect(isFrozen(walking, 31)).toBe(false);
  });

  it('o veredito separa falha de IA de derrota em combate', () => {
    expect(getVerdict('caiu', false, false, 0, 120)).toBe('caiu_em_combate');
    expect(getVerdict('interrompida', true, false, 0, 120)).toBe('preso');
    expect(getVerdict('voltou', false, false, 0, 120)).toBe('saida_acidental');
    expect(getVerdict('voltou', false, true, 0, 120)).toBe('saiu');
    expect(getVerdict('concluida', false, false, 100, 300)).toBe('sem_progresso');
    expect(getVerdict('concluida', false, false, 10, 300)).toBe('concluida');
  });
});


// =============================================================================
// =============================================================================
// P A R T I D A   I N T E I R A   E   R E S U M O

describe('partida inteira do robô', () => {
  it('a mesma seed dá exatamente a mesma partida, gravada no formato do diário', () => {
    const { state, now } = growGame(0);
    const base = withParty(state, NAMED_PARTIES.trio ?? []);
    const options = {
      base,
      now,
      mapId: BEIRA,
      preparationId: null,
      profile: BOT_PROFILES.agressivo,
      seed: 7,
      scenario: 'teste',
    };

    const first = runExpedition(options);
    const second = runExpedition(options);

    expect(second).toEqual(first);
    expect(first.entry).toMatchObject({ source: 'robo', label: 'agressivo', mapId: BEIRA });
    expect(first.entry.team).toEqual(['saci', 'iara', 'curupira']);
    expect(first.entry.clearingGold).toBeGreaterThan(0);
    expect(first.diagnostics.isAiFailure).toBe(false);
  }, 20_000);

  it('a bênção escolhida segue a preferência do perfil', () => {
    const offer = ['pe-ligeiro', 'chamado-do-rastro', 'dois-caminhos'];
    expect(pickBlessing(offer, BOT_PROFILES.agressivo)).toBe(2);
    expect(pickBlessing(offer, BOT_PROFILES.objetivos)).toBe(1);
  });
});

describe('resumo de calibragem', () => {
  // Uma partida falsa, com o desfecho e o veredito pedidos
  function fakeRun(outcome: 'concluida' | 'caiu', verdict: RunDiagnostics['verdict']): ReportRun {
    const isAiFailure = verdict === 'preso';
    return {
      entry: {
        id: 1,
        endedAt: 0,
        source: 'robo',
        label: 'cauteloso',
        edition: 1,
        mapId: BEIRA,
        team: ['saci'],
        preparationId: null,
        seconds: 300,
        outcome,
        kills: 10,
        bonusKills: 0,
        killsByEnemy: {},
        blessings: {},
        bossReached: true,
        bossDefeated: false,
        promise: 0,
        promiseFulfilled: false,
        rootsEarned: 0,
        fallen: outcome === 'caiu' ? ['saci'] : [],
        gold: 200,
        xp: 10,
        trails: { caipora: 1 },
        bonds: {},
        items: {},
        amuletsFound: 0,
        clearingGold: 100,
        clearingXp: 10,
        guaranteeGold: 0,
        guaranteeXp: 0,
      },
      diagnostics: {
        scenario: 'teste',
        profile: 'cauteloso',
        mapId: BEIRA,
        preparationId: null,
        seed: 1,
        verdict,
        isAiFailure,
        outcome,
        seconds: 300,
        hitsTaken: 5,
        footprintsPicked: 1,
        stallEvents: [],
        wallPushSeconds: 0,
        frozenAt: null,
        modeSeconds: { pegada: 0, caca: 300, protecao: 0, saida: 0 },
        specialsUsed: 0,
        swaps: { vida: 0, golpe: 0, chefe: 0, laco: 0 },
      },
    };
  }

  it('deixa a falha de IA fora das taxas de desfecho e mostra à parte', () => {
    const runs = [
      fakeRun('concluida', 'concluida'),
      fakeRun('caiu', 'caiu_em_combate'),
      fakeRun('concluida', 'preso'),
    ];
    const [group] = summarizeRuns(runs, () => 'grupo');

    expect(group).toMatchObject({ runs: 3, aiFailures: 1, valid: 2 });
    expect(group).toMatchObject({ completedRate: 0.5, fellRate: 0.5 });
    expect(group?.aiFailureKinds).toEqual({ preso: 1 });
    expect(group?.medianBagRatio).toBeCloseTo(2);
    expect(group?.fallsPerRun).toEqual({ saci: 0.5 });
    expect(formatReport(summarizeRuns(runs, () => 'grupo'), 'teste')).toContain('preso 1');
  });
});
