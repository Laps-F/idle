/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/robo.test.ts
 * O que faz: testa o robô de testes da expedição (tools/robo): a navegação
 * (mapas ligados, pegada atrás da água, passagem de volta nunca pisada sem
 * querer), a esquiva da investida, a vigia de travamento, o veredito que
 * separa falha de IA de derrota em combate, o resumo de calibragem e a
 * repetição exata com a mesma seed. Promessas: --promessa na linha de comando,
 * o recorde forçado, a partida numa Promessa acima da 0, o perfil objetivos
 * indo atrás do Corpo-Seco da Promessa 1 em diante e as colunas novas do resumo.
 *
 * Roda no npm test (uns poucos segundos). As medições longas ficam no
 * npm run robo.
 */

import { describe, expect, it } from 'vitest';

import { BALANCE } from '../src/data/balance';
import { EXPEDITION_MAPS } from '../src/data/world';
import { getExpeditionMap, getZone } from '../src/domain/catalog';
import { getExpeditionFighters, getSceneSetup, startExpedition } from '../src/domain/expedition';
import { getAggroRange } from '../src/domain/expeditionEnemies';
import { advanceScene, createExpeditionScene } from '../src/domain/expeditionScene';
import type {
  ExpeditionInput,
  ExpeditionLogEntry,
  ExpeditionScene,
  GameState,
  SceneEnemy,
} from '../src/domain/types';
import { createSeededRandom } from '../src/utils/random';
import { createBrain, decide, pickBlessing } from '../tools/robo/brain';
import { parseOptions, readDiaryRuns } from '../tools/robo/cli';
import { exportLogAsJson } from '../src/domain/expeditionLog';
import {
  createNavGrid,
  getDistanceField,
  isOpenTile,
  listOpenTiles,
} from '../tools/robo/navigation';
import { BOT_PROFILES } from '../tools/robo/profiles';
import { defaultGroupKey, formatReport, summarizeRuns } from '../tools/robo/report';
import type { ReportRun } from '../tools/robo/report';
import { getVerdict, runExpedition } from '../tools/robo/runExpedition';
import { readGameVersion } from '../tools/robo/version';
import type { RunDiagnostics } from '../tools/robo/runExpedition';
import { readScene } from '../tools/robo/sceneReader';
import {
  checkParty,
  growGame,
  NAMED_PARTIES,
  withParty,
  withPromiseRecord,
} from '../tools/robo/setup';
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

  it('não mira o golpe especial andando por cima da passagem de volta', () => {
    const map = getExpeditionMap(BEIRA);
    const arena = quietArena(BEIRA, map.exit.x + 1.7, map.exit.y + 0.5, ['boitata']);
    const target = { x: map.exit.x + 0.5, y: map.exit.y + 0.5 };
    const still = { damage: 0, confusedSeconds: 0, behaviorCooldown: 99 };
    arena.scene.enemies = [{ ...arena.template, ...target, ...still }];
    arena.scene.specialCooldown = 0;
    const brain = createBrain(map);
    let input = { moveX: 0, moveY: 0, useSpecial: false };
    let step = 0;

    const result = playFor(arena, 1.5, (scene) => {
      input = step % 3 === 0 ? decide(scene, brain, BOT_PROFILES.agressivo, 0.3) : input;
      step += 1;
      return input;
    });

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

  it('a leitura usa a mesma pista do motor, que cresce com o tempo de partida', () => {
    const phaseAt = (distance: number, elapsedSeconds: number) => {
      const arena = quietArena(BEIRA, 8.5, 11.5);
      const enemy = { ...arena.template, x: 8.5 + distance, y: 11.5 };
      const scene = { ...arena.scene, elapsedSeconds, enemies: [enemy] };
      return readScene(scene).threats[0]?.phase;
    };

    for (const elapsed of [0, 90, 240]) {
      const range = getAggroRange(elapsed);
      expect(phaseAt(range - 0.01, elapsed), `${elapsed} s, dentro`).toBe('chasing');
      expect(phaseAt(range + 0.01, elapsed), `${elapsed} s, fora`).toBe('wandering');
    }
  });

  it('a leitura conta o Corpo-Seco na hora da Promessa, e não sempre aos 4 minutos', () => {
    const readBoss = (promise: number, elapsedSeconds: number) => {
      const { state, now } = newGame(['saci']);
      const base = withPromiseRecord(state, [BEIRA], promise, now);
      const started = startExpedition(base, BEIRA, null, promise);
      const setup = started === null ? null : getSceneSetup(started, now);

      if (setup === null) {
        throw new Error('Deveria partir.');
      }
      const scene = createExpeditionScene(setup, createSeededRandom(1));
      return readScene({ ...scene, elapsedSeconds }).bossArrivesIn;
    };

    expect(readBoss(0, 60)).toBe(180); // 4:00
    expect(readBoss(1, 60)).toBe(180);
    expect(readBoss(2, 60)).toBe(170); // 3:50
    expect(readBoss(5, 60)).toBe(100); // 2:40
    expect(readBoss(5, 200)).toBe(0); // já chegou
  });

  it('a leitura mostra onde a Neblina que some vai reaparecer', () => {
    const arena = quietArena(BEIRA, 8.5, 11.5);
    const reappearAt = { x: 10.5, y: 11.5 };
    const mist = { ...arena.template, enemyId: 'visagem-da-neblina', x: 14.5, y: 11.5 };
    const fading = { ...mist, behaviorPhase: 'windup' as const, phaseSeconds: 0.5, reappearAt };
    const read = (enemy: SceneEnemy) => readScene({ ...arena.scene, enemies: [enemy] }).threats[0];

    expect(read(fading)).toMatchObject({ phase: 'fading', reappearAt });
    expect(read(mist)?.reappearAt).toBeNull();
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
    expect(first.entry.team).toEqual(['saci', 'caipora', 'boitata']);
    expect(first.entry.clearingGold).toBeGreaterThan(0);
    expect(first.diagnostics.isAiFailure).toBe(false);

    // Os campos da versão 3 do Diário, os mesmos que a linha da pessoa grava
    expect(first.entry).toMatchObject({
      startLevel: first.diagnostics.baseLevel,
      enemyLevel: first.diagnostics.enemyStartLevel,
      hitsTaken: first.diagnostics.hitsTaken,
      pauses: 0,
      tuned: false,
      gameVersion: readGameVersion(),
    });
    expect(first.entry.swaps).toBeGreaterThanOrEqual(0);
    expect(first.entry.specials).toBeGreaterThan(0);
    expect(first.entry.playSeconds).toBe(base.stats.playTimeSeconds);
    const v3 = ['startLevel', 'enemyLevel', 'hitsTaken', 'swaps', 'specials', 'pauses'] as const;
    for (const field of [...v3, 'playSeconds', 'tuned', 'gameVersion'] as const) {
      expect(first.entry[field], field).not.toBeNull(); // o robô preenche todos os campos novos
    }
  }, 20_000);

  it('a bênção escolhida segue a preferência do perfil', () => {
    const offer = ['pe-ligeiro', 'chamado-do-rastro', 'dois-caminhos'];
    expect(pickBlessing(offer, BOT_PROFILES.agressivo)).toBe(2);
    expect(pickBlessing(offer, BOT_PROFILES.objetivos)).toBe(1);
    expect(pickBlessing(offer, BOT_PROFILES.objetivos, 0)).toBe(1);
    // Da Promessa 1 em diante, o objetivos caça o chefe e prefere dano
    expect(pickBlessing(offer, BOT_PROFILES.objetivos, 1)).toBe(2);
    expect(pickBlessing(offer, BOT_PROFILES.agressivo, 3)).toBe(2);
  });
});

describe('--diario', () => {
  // Uma linha de gente, da versão 3, com os níveis e os contadores
  function personEntry(id: number, changes: Partial<ExpeditionLogEntry> = {}): ExpeditionLogEntry {
    const base = {
      id,
      endedAt: 0,
      source: 'jogo' as const,
      label: null,
      edition: 1,
      mapId: BEIRA,
      team: ['saci'],
      preparationId: null,
      seconds: 120,
      outcome: 'caiu' as const,
      kills: 10,
      bonusKills: 0,
      killsByEnemy: {},
      blessings: {},
      bossReached: false,
      bossDefeated: false,
      promise: 1,
      promiseFulfilled: false,
      rootsEarned: 0,
      promiseRecord: 0,
      bossGold: 0,
      fallen: ['saci'],
      gold: 100,
      xp: 10,
      trails: {},
      bonds: {},
      items: {},
      amuletsFound: 0,
      clearingGold: 80,
      clearingXp: 8,
      guaranteeGold: 0,
      guaranteeXp: 0,
      startLevel: 12,
      enemyLevel: 14,
      hitsTaken: 6,
      swaps: 4,
      specials: 2,
      pauses: 1,
      playSeconds: 600,
      tuned: false,
      gameVersion: '0.0.0+abc',
    };
    return { ...base, ...changes };
  }

  it('aceita vários arquivos, separados por vírgula', () => {
    expect(parseOptions(['--diario', 'a.json,b.json'])?.diaryFiles).toEqual(['a.json', 'b.json']);
    expect(parseOptions(['--diario', 'a.json'])?.diaryFiles).toEqual(['a.json']);
    expect(parseOptions(['--sem-arquivos'])?.diaryFiles).toBeNull();
  });

  it('com vários arquivos, um grupo por arquivo, com a coluna de nível preenchida', () => {
    const julia = exportLogAsJson([personEntry(1), personEntry(2, { enemyLevel: 16 })]);
    const ana = exportLogAsJson([personEntry(1, { startLevel: 15, enemyLevel: 14 })]);
    const runs = readDiaryRuns([
      { name: '/tmp/diarios/julia.json', text: julia },
      { name: 'ana.json', text: ana },
    ]);
    const groups = summarizeRuns(runs, defaultGroupKey);
    const report = formatReport(groups, 'Diário: julia.json, ana.json');

    expect(groups.map((group) => group.key)).toEqual([
      'julia.json · edição 1 · beira-da-mata · Promessa 1 · nenhum · jogo',
      'ana.json · edição 1 · beira-da-mata · Promessa 1 · nenhum · jogo',
    ]);
    expect(groups.map((group) => group.medianLevelGap)).toEqual([3, -1]);
    const juliaKey = 'julia.json · edição 1 · beira-da-mata · Promessa 1 · nenhum · jogo';
    expect(report).toContain(`| ${juliaKey} | +3 |`);
    expect(groups[0]?.hitsPerMinute).toBeCloseTo(3, 9); // 12 golpes em 4 minutos
    expect(groups[0]?.measures).toMatchObject({
      medianStartLevel: 12,
      swapsPerMinute: 2,
      specialsPerMinute: 1,
      pausesPerRun: 1,
      tunedRuns: 0,
      versions: ['0.0.0+abc'],
    });
  });

  it('um arquivo só sai sem o nome dele no grupo; linha com ajuste sai num grupo à parte', () => {
    const text = exportLogAsJson([personEntry(1), personEntry(2, { tuned: true })]);
    const runs = readDiaryRuns([{ name: 'julia.json', text }]);
    const keys = summarizeRuns(runs, defaultGroupKey).map((group) => group.key);

    expect(keys).toEqual([
      'edição 1 · beira-da-mata · Promessa 1 · nenhum · jogo',
      'edição 1 · beira-da-mata · Promessa 1 · nenhum · jogo · com ajuste',
    ]);
  });

  it('diário da versão 2 entra, com o nível e as medidas como "-"', () => {
    const v2: Record<string, unknown> = { ...personEntry(1) };
    for (const field of ['startLevel', 'enemyLevel', 'hitsTaken', 'swaps', 'specials']) {
      delete v2[field];
    }
    const text = JSON.stringify({ name: 'diario', version: 2, entries: [v2] });
    const [group] = summarizeRuns(readDiaryRuns([{ name: 'velho.json', text }]), defaultGroupKey);

    expect(group).toMatchObject({ medianLevelGap: null, hitsPerMinute: null });
    expect(() => readDiaryRuns([{ name: 'ruim.json', text: '{}' }])).toThrow('ruim.json');
  });
});

describe('resumo de calibragem', () => {
  // Uma partida falsa, com o desfecho e o veredito pedidos
  function fakeRun(
    outcome: 'concluida' | 'caiu',
    verdict: RunDiagnostics['verdict'],
    entry: Partial<ExpeditionLogEntry> = {},
  ): ReportRun {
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
        promiseRecord: -1,
        bossGold: 0,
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
        startLevel: 12,
        enemyLevel: 12,
        hitsTaken: 5,
        swaps: 2,
        specials: 3,
        pauses: 0,
        playSeconds: 1200,
        tuned: false,
        gameVersion: '0.0.0+teste',
        ...entry,
      },
      diagnostics: {
        scenario: 'teste',
        profile: 'cauteloso',
        mapId: BEIRA,
        preparationId: null,
        seed: 1,
        promise: 0,
        baseLevel: 10,
        enemyStartLevel: 10,
        verdict,
        isAiFailure,
        outcome,
        seconds: 300,
        hitsTaken: 5,
        footprintsPicked: 1,
        prizesOffered: 4,
        prizesTaken: 2,
        stallEvents: [],
        wallPushSeconds: 0,
        frozenAt: null,
        modeSeconds: { premio: 0, pegada: 0, caca: 300, protecao: 0, saida: 0 },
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

  it('mostra a Promessa cumprida, as Raízes, o recorde e a parte das Patacas do chefe', () => {
    const fulfilled = {
      promise: 2,
      promiseFulfilled: true,
      bossDefeated: true,
      rootsEarned: 1,
      promiseRecord: 2,
      gold: 300,
      guaranteeGold: 0,
      bossGold: 120,
    };
    const missed = { promise: 2, promiseRecord: 1, gold: 100, guaranteeGold: 0, bossGold: 0 };
    const runs = [
      fakeRun('concluida', 'concluida', fulfilled),
      fakeRun('caiu', 'caiu_em_combate', missed),
    ];
    const [group] = summarizeRuns(runs, () => 'grupo');

    expect(group).toMatchObject({ promiseFulfilledRate: 0.5, rootsPerRun: 0.5, bestRecord: 2 });
    expect(group?.bossGoldShare).toBeCloseTo(120 / 400);
    expect(group?.medianLevelGap).toBe(0);
    expect(defaultGroupKey(runs[0] as ReportRun)).toContain('Promessa 2');

    const text = formatReport(summarizeRuns(runs, () => 'grupo'), 'teste');
    expect(text).toContain('## Promessa e chefe');
    expect(text).toContain('| grupo | 0 | 50% | 0.50 | Promessa 2 | 30% |');
  });

  it('diário antigo, sem recorde e sem Patacas do chefe, mostra "-"', () => {
    const old = {
      promiseRecord: null,
      bossGold: null,
      startLevel: null,
      enemyLevel: null,
      hitsTaken: null,
      swaps: null,
      specials: null,
      pauses: null,
      playSeconds: null,
      tuned: null,
      gameVersion: null,
    };
    const run = { ...fakeRun('concluida', 'concluida', old), diagnostics: null };
    const [group] = summarizeRuns([run], () => 'grupo');

    expect(group).toMatchObject({ bestRecord: null, bossGoldShare: null, medianLevelGap: null });
    const report = formatReport([group].flatMap((item) => (item ? [item] : [])), 't');
    expect(report).toContain('| grupo | - | 0% | 0.00 | - | - |');
    // Medidas da versão 3: tudo "-" numa linha antiga
    expect(report).toContain('| grupo | - | - | - | - | - | - |');
  });
});


// =============================================================================
// =============================================================================
// C O M I T I V A S   Q U E   E X I S T E M   N O   J O G O

describe('comitivas do robô', () => {
  it('as de nome curto têm um inicial só, e o padrão continua sendo o trio', () => {
    expect(NAMED_PARTIES).toEqual({
      solo: ['saci'],
      dupla: ['saci', 'caipora'],
      trio: ['saci', 'caipora', 'boitata'],
    });
    for (const party of Object.values(NAMED_PARTIES)) {
      expect(() => checkParty(party)).not.toThrow();
    }
    expect(parseOptions(['--sem-arquivos'])?.parties).toEqual([
      { name: 'trio', ids: NAMED_PARTIES.trio },
    ]);
  });

  it('recusa comitiva com dois iniciais, na linha de comando e ao montar o jogo', () => {
    const { state } = growGame(0);
    const parse = (party: string) => () => parseOptions(['--comitiva', party, '--sem-arquivos']);

    expect(parse('saci+iara+curupira')).toThrow('Saci e Iara e Curupira são iniciais');
    expect(parse('solo,caipora+saci+iara')).toThrow('não existe no jogo');
    expect(() => withParty(state, ['saci', 'curupira'])).toThrow('escolhe um só');
    // Com um inicial só, qualquer um serve
    expect(parse('iara+caipora')()?.parties[0]?.ids).toEqual(['iara', 'caipora']);
  });

  it('recusa encantado repetido e mais gente do que cabe na comitiva', () => {
    const parse = (party: string) => () => parseOptions(['--comitiva', party, '--sem-arquivos']);
    const crowd = ['saci', 'caipora', 'boitata', 'iara'];

    expect(parse('caipora+caipora')).toThrow('repete Caipora');
    expect(parse('saci+caipora+saci')).toThrow('repete Saci');
    expect(crowd.length).toBeGreaterThan(BALANCE.maxPartySize);
    expect(parse(crowd.join('+'))).toThrow(`cabem até ${BALANCE.maxPartySize}`);
    expect(() => checkParty(crowd)).toThrow('tem 4 encantados');
    expect(() => checkParty(crowd.slice(0, BALANCE.maxPartySize))).not.toThrow();
  });

  it('recusa encantado que não existe e comitiva vazia', () => {
    expect(() => parseOptions(['--comitiva', 'saci+mula', '--sem-arquivos'])).toThrow('mula');
    expect(() => checkParty([])).toThrow('pelo menos um');
  });
});


// =============================================================================
// =============================================================================
// P R O M E S S A S   N O   R O B Ô

describe('Promessas no robô', () => {
  it('--promessa aceita uma lista e recusa o que não é inteiro a partir de 0', () => {
    expect(parseOptions(['--promessa', '0,1,3', '--sem-arquivos'])?.promises).toEqual([0, 1, 3]);
    expect(parseOptions(['--sem-arquivos'])?.promises).toEqual([0]);
    expect(() => parseOptions(['--promessa', '-1'])).toThrow('--promessa');
    expect(() => parseOptions(['--promessa', '1.5'])).toThrow('--promessa');
  });

  it('o recorde forçado libera a Promessa pedida sem baixar recorde maior', () => {
    const { state, now } = growGame(0);
    const forced = withPromiseRecord(state, [BEIRA], 3, now);

    expect(withPromiseRecord(state, [BEIRA], 0, now)).toBe(state);
    expect(forced.promiseRecords[BEIRA]).toEqual({ best: 2, bestAt: now, bestEdition: 1 });
    expect(forced.promiseRecords['brejo-escuro']?.best).toBe(-1);
    expect(withPromiseRecord(forced, [BEIRA], 1, now).promiseRecords[BEIRA]?.best).toBe(2);
    expect(() => withPromiseRecord(state, [BEIRA], -1, now)).toThrow('Promessa');
  });

  it('joga uma Promessa acima da 0 no nível fixo e grava Promessa e recorde no diário', () => {
    const { state, now } = growGame(0);
    const base = withPromiseRecord(withParty(state, ['saci']), [BEIRA], 2, now);
    const result = runExpedition({
      base,
      now,
      mapId: BEIRA,
      preparationId: null,
      profile: BOT_PROFILES.objetivos,
      seed: 3,
      scenario: 'teste',
      promise: 2,
    });

    // Beira da Mata: âncora 12 + 2 × 2
    expect(result.diagnostics).toMatchObject({ promise: 2, enemyStartLevel: 16 });
    expect(result.diagnostics.enemyStartLevel).toBeGreaterThan(result.diagnostics.baseLevel);
    const record = result.entry.promiseFulfilled ? 2 : 1;
    expect(result.entry).toMatchObject({ promise: 2, promiseRecord: record });
    expect(result.entry.bossGold).not.toBeNull();
  }, 20_000);

  it('sem o recorde forçado, a Promessa acima da liberada não parte', () => {
    const { state, now } = growGame(0);
    const options = {
      base: withParty(state, ['saci']),
      now,
      mapId: BEIRA,
      preparationId: null,
      profile: BOT_PROFILES.objetivos,
      seed: 3,
      scenario: 'teste',
      promise: 2,
    };
    expect(() => runExpedition(options)).toThrow('Promessa 2');
  });

  // Corpo-Seco a 6 ladrilhos à direita e uma pegada de laço logo acima da personagem
  function bossAndFootprintArena(): Arena {
    const arena = quietArena(BEIRA, 8.5, 11.5);
    const bossId = getZone(getExpeditionMap(BEIRA).zoneId).bossId;
    arena.scene.enemies = [
      {
        ...arena.template,
        enemyId: bossId,
        isBoss: true,
        x: 14.5,
        y: 11.5,
        hp: 1e9,
        maxHp: 1e9,
        behaviorPhase: 'none',
        behaviorCooldown: 99,
      },
    ];
    arena.scene.footprints = [{ uid: 1, encantadoId: null, x: 8.5, y: 9.5 }];
    return arena;
  }

  it('objetivos busca a pegada na Promessa 0 e caça o Corpo-Seco da Promessa 1 em diante', () => {
    const decideOnce = (promise: number) => {
      const arena = bossAndFootprintArena();
      const brain = createBrain(getExpeditionMap(BEIRA), {}, promise);
      const input = decide(arena.scene, brain, BOT_PROFILES.objetivos, 0.1);
      return { brain, input };
    };

    const promise0 = decideOnce(0);
    expect(promise0.brain.modeSeconds.pegada).toBeGreaterThan(0);

    for (const promise of [1, 3]) {
      const { brain, input } = decideOnce(promise);
      expect(brain.modeSeconds.pegada).toBe(0);
      expect(brain.modeSeconds.caca).toBeGreaterThan(0);
      expect(input.moveX).toBeGreaterThan(0); // para a direita, onde está o chefe
    }
  });

  it('objetivos gasta no Corpo-Seco o golpe que tira vida só da Promessa 1 em diante', () => {
    const useSpecialAt = (promise: number) => {
      const arena = bossAndFootprintArena();
      const boss = arena.scene.enemies[0];
      if (boss === undefined) {
        throw new Error('O chefe deveria estar na arena.');
      }
      // Chefe a 2 ladrilhos (dentro do Redemoinho do Saci), sem encostar, golpe pronto
      arena.scene.enemies = [{ ...boss, x: 10.5, hitCooldown: 99 }];
      arena.scene.footprints = [];
      arena.scene.specialCooldown = 0;
      const brain = createBrain(getExpeditionMap(BEIRA), {}, promise);
      return decide(arena.scene, brain, BOT_PROFILES.objetivos, 0.1).useSpecial;
    };

    expect(BOT_PROFILES.objetivos.bossChase?.spendSpecials).toBe(true);
    expect(useSpecialAt(0)).toBe(false);
    expect(useSpecialAt(1)).toBe(true);
    expect(useSpecialAt(3)).toBe(true);
  });

  it('agressivo caça o chefe desde a Promessa 0 e cauteloso nunca larga a pegada por ele', () => {
    expect(BOT_PROFILES.agressivo.bossChase).toEqual({
      fromPromise: 0,
      overFootprints: false,
      spendSpecials: true,
      huntDistance: null,
      blessingPreference: null,
    });
    expect(BOT_PROFILES.cauteloso.bossChase).toBeNull();

    const arena = bossAndFootprintArena();
    const brain = createBrain(getExpeditionMap(BEIRA), {}, 3);
    decide(arena.scene, brain, BOT_PROFILES.cauteloso, 0.1);
    expect(brain.modeSeconds.pegada).toBeGreaterThan(0);
  });
});
