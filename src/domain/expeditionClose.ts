/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionClose.ts
 * O que faz: o caminho único entre a cena do mapa e o estado salvo. Guarda na
 * bolsa o que um passo da cena trouxe (applySceneStep) e fecha a expedição
 * (closeExpedition): tira da cena o que a volta precisa, entrega a bolsa
 * (finishExpedition) e grava a linha do Diário de Expedições.
 *
 * Por que existe (Fatia 2 do roteiro, 07/12/2026): a store
 * (src/store/expeditionSession.ts) e o robô de testes (tools/robo/runExpedition.ts)
 * faziam essa sequência cada um à mão. Toda regra nova na volta precisava ser
 * lembrada nos dois lugares, e o robô podia medir um jogo diferente do jogo de
 * verdade. Agora os dois chamam só estas duas funções.
 *
 * Funções puras: não alteram o estado nem a cena recebidos.
 *
 * Mapa:
 *   1. Passo da cena na bolsa
 *   2. Fechar a expedição
 */

import { getExpeditionMap } from './catalog';
import { addBondsToLoot, addKillsToLoot, addTrailsToLoot, finishExpedition } from './expedition';
import { logFinishedExpedition } from './expeditionLog';
import type { LogDetails } from './expeditionLog';
import { getMapStartLevel } from './expeditionScaling';
import { getFallenIds } from './expeditionTeam';
import type { RandomSource } from '../utils/random';
import type {
  ExpeditionLogSource,
  ExpeditionOutcome,
  ExpeditionReport,
  ExpeditionScene,
  GameState,
  SceneStepResult,
} from './types';


// =============================================================================
// =============================================================================
// P A S S O   D A   C E N A   N A   B O L S A

/**
 * Guarda na bolsa o que um passo da cena trouxe: as visagens derrotadas, os
 * Rastros de pacto e os Rastros de laço das pegadas pegas.
 *
 * @param state Estado com a expedição em andamento. Não é alterado.
 * @param step Resultado de advanceScene (só kills, trails e bonds são lidos).
 * @returns Estado com a bolsa atualizada. Sem expedição em andamento, o mesmo estado.
 */
export function applySceneStep(
  state: GameState,
  step: Pick<SceneStepResult, 'kills' | 'trails' | 'bonds'>,
): GameState {
  const withTrails = addTrailsToLoot(addKillsToLoot(state, step.kills), step.trails);
  return addBondsToLoot(withTrails, step.bonds);
}


// =============================================================================
// =============================================================================
// F E C H A R   A   E X P E D I Ç Ã O

// Quem fecha, quando e com que sorteio
export interface CloseDetails {
  endedAt: number; // instante da volta, em ms (relógio da entrega e da linha do Diário)
  random: RandomSource; // sorteio da entrega (Oferendas, Rastros, amuletos)
  source: ExpeditionLogSource; // quem jogou: a pessoa ("jogo") ou o robô ("robo")
  label: string | null; // rótulo livre da linha (perfil do robô); null nas partidas da pessoa
  // O que a cena não sabe (Fatia 6). Null: não se sabe.
  pauses: number | null; // pausas da partida (a store conta; o robô não pausa: 0)
  tuned: boolean | null; // havia ajuste de teste ativo (src/store/tuning.ts)
  gameVersion: string | null; // versão do jogo que grava a linha
}

/**
 * Fecha a expedição em andamento: entrega a bolsa e grava a linha do Diário.
 *
 * O que sai da cena:
 *   - tempo andado: scene.elapsedSeconds (sem as pausas);
 *   - quem caiu, as bênçãos levadas, se o Corpo-Seco foi vencido (Promessa) e o nível de
 *     partida (Raízes da Promessa);
 *   - se o Corpo-Seco chegou ao mapa, o nível de partida, o nível das visagens e os
 *     contadores da partida (scene.stats): só para o Diário.
 *
 * Sem cena (a página foi recarregada no meio da expedição), vale o tempo salvo na
 * própria expedição (activeSeconds), ninguém caiu, nenhuma bênção, e o chefe não
 * chegou nem foi vencido. Os níveis, os contadores e as pausas ficam null na linha
 * (não se sabe).
 *
 * @param state Estado com a expedição em andamento. Não é alterado.
 * @param scene Cena do mapa, ou null se ela não existe mais.
 * @param outcome Como a expedição terminou. Só "concluida" dá bônus de conclusão.
 * @param details Instante da volta, sorteio, quem jogou e o rótulo da linha.
 * @returns Estado sem expedição, com a bolsa entregue e a linha nova no Diário, e o
 *          relatório da volta. Sem expedição em andamento, o mesmo estado e relatório null.
 */
export function closeExpedition(
  state: GameState,
  scene: ExpeditionScene | null,
  outcome: ExpeditionOutcome,
  details: CloseDetails,
): { state: GameState; report: ExpeditionReport | null } {
  if (state.expedition === null) {
    return { state, report: null };
  }

  const seconds = scene?.elapsedSeconds ?? state.expedition.activeSeconds;
  const finished = finishExpedition(state, outcome, seconds, {
    startTimestamp: details.endedAt,
    random: details.random,
    fallen: scene === null ? [] : getFallenIds(scene),
    blessings: scene?.blessings ?? {},
    bossDefeated: scene?.bossState === 'defeated',
    duelWon: scene?.bossState === 'defeated' && !!scene.duel,
    ...(scene === null ? {} : { startLevel: scene.baseLevel }),
  });
  const logged = logFinishedExpedition(state, finished, {
    endedAt: details.endedAt,
    source: details.source,
    label: details.label,
    bossReached: scene !== null && scene.bossState !== 'waiting',
    ...readSceneMeasures(scene),
    pauses: scene === null ? null : details.pauses,
    tuned: details.tuned,
    gameVersion: details.gameVersion,
  });
  return { state: logged, report: finished.report };
}

// O que a linha do Diário tira da cena
type SceneMeasure = 'startLevel' | 'enemyLevel' | 'hitsTaken' | 'swaps' | 'specials' | 'prizes';

/**
 * O que a linha do Diário tira da cena: nível de partida de quem saiu, nível das
 * visagens no começo do mapa, os contadores da partida (scene.stats) e os prêmios da mata
 * pegos (scene.forest.prizes).
 *
 * @param scene Cena do mapa, ou null se ela não existe mais.
 * @returns As medidas; todas null sem cena.
 */
export function readSceneMeasures(
  scene: ExpeditionScene | null,
): Pick<LogDetails, SceneMeasure> {
  if (scene === null) {
    return {
      startLevel: null,
      enemyLevel: null,
      hitsTaken: null,
      swaps: null,
      specials: null,
      prizes: null,
    };
  }

  const map = getExpeditionMap(scene.mapId);
  return {
    startLevel: scene.baseLevel,
    enemyLevel: getMapStartLevel(scene.baseLevel, map, scene.fixedStartLevel),
    hitsTaken: scene.stats.hitsTaken,
    swaps: scene.stats.swaps,
    specials: scene.stats.specials,
    prizes: scene.forest.prizes,
  };
}
