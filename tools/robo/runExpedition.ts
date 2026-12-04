/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/runExpedition.ts
 * O que faz: joga uma expedição inteira com o robô, direto no motor (sem
 * tela), do jeito que a store faz: parte, avança a cena em passos de 0,1 s,
 * escolhe as bênçãos, guarda a bolsa e entrega na volta. No fim, grava a
 * partida no Diário de Expedições (src/domain/expeditionLog.ts) com source
 * "robo" e devolve também o diagnóstico do robô.
 *
 * O veredito separa falha do jogo de falha do robô:
 *   concluida        aguentou até o fim
 *   caiu_em_combate  todos caíram: dificuldade do jogo (ou robô fraco em luta)
 *   saiu             o perfil decidiu sair pela passagem
 *   preso            FALHA DE IA: ficou parado de vez (stuckDetector.isFrozen)
 *   saida_acidental  FALHA DE IA: pisou na passagem sem querer sair
 *   sem_progresso    FALHA DE IA: chegou ao fim empurrando parede boa parte do tempo
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Uma expedição
 *   3. Veredito
 */

import { BALANCE } from '../../src/data/balance';
import { getExpeditionMap } from '../../src/domain/catalog';
import {
  addBondsToLoot,
  addKillsToLoot,
  addTrailsToLoot,
  finishExpedition,
  getExpeditionFighters,
  getSceneSetup,
  startExpedition,
} from '../../src/domain/expedition';
import { chooseBlessing } from '../../src/domain/expeditionBlessings';
import { logFinishedExpedition } from '../../src/domain/expeditionLog';
import { advanceScene, createExpeditionScene } from '../../src/domain/expeditionScene';
import { getMapStartLevel } from '../../src/domain/expeditionScaling';
import { getFallenIds } from '../../src/domain/expeditionTeam';
import type {
  ExpeditionInput,
  ExpeditionLogEntry,
  ExpeditionOutcome,
  ExpeditionScene,
  GameState,
} from '../../src/domain/types';
import { createSeededRandom } from '../../src/utils/random';
import { createBrain, decide, pickBlessing } from './brain';
import type { BrainMode, SwapReason } from './brain';
import type { BotProfile } from './profiles';
import { readBondLevels } from './setup';
import { isFrozen, trackMovement } from './stuckDetector';
import type { StallEvent } from './stuckDetector';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

export type RunVerdict =
  | 'concluida'
  | 'caiu_em_combate'
  | 'saiu'
  | 'preso'
  | 'saida_acidental'
  | 'sem_progresso';

// Vereditos que são falha do robô, não do jogo. Ficam fora das contas de equilíbrio.
export const AI_FAILURE_VERDICTS: readonly RunVerdict[] = [
  'preso',
  'saida_acidental',
  'sem_progresso',
];

export const STEP_SECONDS = 0.1;
const NO_PROGRESS_WALL_SHARE = 0.25; // empurrando parede mais que isso do tempo: sem progresso

export interface RunOptions {
  base: GameState; // jogo pronto: comitiva e Oferendas do preparo
  now: number; // instante da partida, em ms
  mapId: string;
  preparationId: string | null;
  profile: BotProfile;
  seed: number;
  scenario: string; // nome do cenário, para agrupar no relatório ("20 min trio")
  // Tempo entre duas decisões, para imitar o tempo de reação de uma pessoa. Entre uma e
  // outra o robô segue andando para o mesmo lado. Padrão: STEP_SECONDS (decide sempre).
  reactionSeconds?: number;
  // Promessa da partida. Precisa estar liberada no jogo (setup.ts, withPromiseRecord).
  // Padrão: 0.
  promise?: number;
}

export interface RunDiagnostics {
  scenario: string;
  profile: string;
  mapId: string;
  preparationId: string | null;
  seed: number;
  promise: number; // Promessa da partida
  baseLevel: number; // nível de partida de quem saiu (pelo dano)
  enemyStartLevel: number; // nível das visagens no começo do mapa
  verdict: RunVerdict;
  isAiFailure: boolean;
  outcome: ExpeditionOutcome;
  seconds: number;
  hitsTaken: number; // encostadas levadas
  footprintsPicked: number; // pegadas pegas (de pacto e de laço)
  stallEvents: StallEvent[]; // travamentos a caminho de um alvo parado
  wallPushSeconds: number; // tempo querendo andar e batendo em obstáculo
  frozenAt: { time: number; x: number; y: number } | null; // onde ficou parado de vez
  modeSeconds: Record<BrainMode, number>;
  specialsUsed: number;
  swaps: Record<SwapReason, number>;
}

export interface RunResult {
  entry: ExpeditionLogEntry; // a linha do Diário de Expedições
  diagnostics: RunDiagnostics;
}


// =============================================================================
// =============================================================================
// U M A   E X P E D I Ç Ã O

/**
 * Joga uma expedição do começo ao fim com o robô.
 *
 * Reprodutível: o mesmo jogo, mapa, preparo, perfil e seed dão sempre o mesmo
 * resultado (o robô não sorteia nada; o motor sorteia com a seed).
 *
 * @param options Jogo, mapa, preparo, perfil, seed e nome do cenário.
 * @returns A linha do diário e o diagnóstico do robô.
 * @throws Error se não der para partir (sem comitiva ou sem Oferendas do preparo).
 */
export function runExpedition(options: RunOptions): RunResult {
  const { base, now, mapId, preparationId, profile, seed } = options;
  const promise = options.promise ?? 0;
  const random = createSeededRandom(seed);
  let state = startExpedition(base, mapId, preparationId, promise);
  const setup = state === null ? null : getSceneSetup(state, now);

  if (state === null || setup === null) {
    const preparation = preparationId ?? 'nenhum';
    throw new Error(
      `Não deu para partir para ${mapId} com o preparo ${preparation} na Promessa ${promise}.`,
    );
  }

  let scene = createExpeditionScene(setup, random);
  const fighters = getExpeditionFighters(state, now);
  const brain = createBrain(getExpeditionMap(mapId), readBondLevels(base), promise);
  const enemyStartLevel = getMapStartLevel(
    scene.baseLevel,
    getExpeditionMap(mapId),
    scene.fixedStartLevel,
  );
  let outcome: ExpeditionOutcome | null = null;
  let frozenAt: RunDiagnostics['frozenAt'] = null;
  let hitsTaken = 0;
  let footprintsPicked = 0;
  const reactionSeconds = Math.max(STEP_SECONDS, options.reactionSeconds ?? STEP_SECONDS);
  let nextDecisionAt = 0;
  let lastInput: ExpeditionInput = { moveX: 0, moveY: 0, useSpecial: false, swapTo: null };

  while (outcome === null) {
    if (scene.blessingOffer !== null) {
      scene = chooseBlessing(scene, pickBlessing(scene.blessingOffer, profile), random);
      continue;
    }

    // Entre duas decisões, segue para o mesmo lado, sem golpe e sem troca
    let input: ExpeditionInput = { ...lastInput, useSpecial: false, swapTo: null };
    if (scene.elapsedSeconds >= nextDecisionAt - 1e-9) {
      input = decide(scene, brain, profile, reactionSeconds);
      lastInput = input;
      nextDecisionAt = scene.elapsedSeconds + reactionSeconds;
    }
    const before = { x: scene.playerX, y: scene.playerY };
    const speed = BALANCE.playerSpeed * scene.modifiers.playerSpeed * getMudFactor(scene);
    const step = advanceScene(scene, fighters, input, STEP_SECONDS, random);
    scene = step.scene;

    const wanted = Math.hypot(input.moveX, input.moveY) > 0.1;
    const moved = Math.hypot(scene.playerX - before.x, scene.playerY - before.y);
    const after = { x: scene.playerX, y: scene.playerY };
    const expected = speed * STEP_SECONDS;
    trackMovement(brain.stuck, wanted, expected, moved, STEP_SECONDS, scene.elapsedSeconds, after);

    hitsTaken += step.events.filter((event) => event.type === 'hurt').length;
    footprintsPicked += step.trails.length + step.bonds.length;
    state = addTrailsToLoot(addKillsToLoot(state, step.kills), step.trails);
    state = addBondsToLoot(state, step.bonds);
    outcome = step.outcome;

    if (outcome === null && isFrozen(brain.stuck, scene.elapsedSeconds)) {
      frozenAt = { time: scene.elapsedSeconds, x: scene.playerX, y: scene.playerY };
      outcome = 'interrompida';
    }
  }

  const endedAt = now + scene.elapsedSeconds * 1000;
  const finished = finishExpedition(
    state,
    outcome,
    scene.elapsedSeconds,
    { startTimestamp: endedAt, random },
    getFallenIds(scene),
    scene.blessings,
    scene.bossState === 'defeated',
  );
  const logged = logFinishedExpedition(
    { ...state, expeditionLog: [] },
    { ...finished, state: { ...finished.state, expeditionLog: [] } },
    { endedAt, source: 'robo', label: profile.id, bossReached: scene.bossState !== 'waiting' },
  );
  const entry = logged.expeditionLog[0];

  if (entry === undefined) {
    throw new Error('A expedição deveria ter virado uma linha do diário.');
  }

  const verdict = getVerdict(
    outcome,
    frozenAt !== null,
    brain.isLeaving,
    brain.stuck.wallPushSeconds,
    scene.elapsedSeconds,
  );

  return {
    entry,
    diagnostics: {
      scenario: options.scenario,
      profile: profile.id,
      mapId,
      preparationId,
      seed,
      promise,
      baseLevel: scene.baseLevel,
      enemyStartLevel,
      verdict,
      isAiFailure: AI_FAILURE_VERDICTS.includes(verdict),
      outcome,
      seconds: scene.elapsedSeconds,
      hitsTaken,
      footprintsPicked,
      stallEvents: brain.stuck.stallEvents,
      wallPushSeconds: brain.stuck.wallPushSeconds,
      frozenAt,
      modeSeconds: brain.modeSeconds,
      specialsUsed: brain.specialsUsed,
      swaps: brain.swaps,
    },
  };
}

// Velocidade na lama onde a personagem está (a mesma conta do motor)
function getMudFactor(scene: ExpeditionScene): number {
  let factor = 1;
  for (const pool of scene.mudPools) {
    if (Math.hypot(pool.x - scene.playerX, pool.y - scene.playerY) <= pool.radius) {
      factor = Math.min(factor, pool.slowMultiplier);
    }
  }
  return factor;
}


// =============================================================================
// =============================================================================
// V E R E D I T O

/**
 * Como a partida deve ser lida no relatório (ver o cabeçalho do arquivo).
 *
 * @param outcome Como o motor terminou a expedição.
 * @param wasFrozen Se o robô ficou parado de vez (a partida foi interrompida por isso).
 * @param wasLeaving Se o robô tinha decidido sair pela passagem.
 * @param wallPushSeconds Tempo empurrando parede.
 * @param seconds Duração da expedição.
 */
export function getVerdict(
  outcome: ExpeditionOutcome,
  wasFrozen: boolean,
  wasLeaving: boolean,
  wallPushSeconds: number,
  seconds: number,
): RunVerdict {
  if (wasFrozen) {
    return 'preso';
  }
  if (outcome === 'caiu') {
    return 'caiu_em_combate';
  }
  if (outcome === 'voltou') {
    return wasLeaving ? 'saiu' : 'saida_acidental';
  }
  if (outcome === 'interrompida') {
    return 'preso';
  }
  return wallPushSeconds > seconds * NO_PROGRESS_WALL_SHARE ? 'sem_progresso' : 'concluida';
}
