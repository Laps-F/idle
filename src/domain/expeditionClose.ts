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

import { addBondsToLoot, addKillsToLoot, addTrailsToLoot, finishExpedition } from './expedition';
import { logFinishedExpedition } from './expeditionLog';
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
}

/**
 * Fecha a expedição em andamento: entrega a bolsa e grava a linha do Diário.
 *
 * O que sai da cena:
 *   - tempo andado: scene.elapsedSeconds (sem as pausas);
 *   - quem caiu, as bênçãos levadas e se o Corpo-Seco foi vencido (Promessa);
 *   - se o Corpo-Seco chegou ao mapa (só para o Diário).
 *
 * Sem cena (a página foi recarregada no meio da expedição), vale o tempo salvo na
 * própria expedição (activeSeconds), ninguém caiu, nenhuma bênção, e o chefe não
 * chegou nem foi vencido.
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
  });
  const logged = logFinishedExpedition(state, finished, {
    endedAt: details.endedAt,
    source: details.source,
    label: details.label,
    bossReached: scene !== null && scene.bossState !== 'waiting',
  });
  return { state: logged, report: finished.report };
}
