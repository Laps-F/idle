/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/expeditionSession.ts
 * O que faz: a parte da store que cuida da expedição: as ações de partir,
 * andar, golpe especial, trocar quem está em campo, escolher a bênção, pausar
 * e voltar, o passo
 * do mapa dentro do tick, o que fazer com a expedição numa ausência e a
 * entrega da bolsa na volta (com a linha nova do Diário de Expedições). As regras
 * ficam em src/domain/expedition.ts e src/domain/expeditionScene.ts; o passo na
 * bolsa e o fechamento passam por src/domain/expeditionClose.ts, o mesmo caminho
 * do robô de testes. Aqui só se liga a entrada à regra e se grava.
 *
 * Quem usa: src/store/useGameStore.ts, que junta estas ações às outras e chama
 * runExpeditionTick e holdExpeditionDuringAbsence dentro do tick.
 *
 * Pausa: com isExpeditionPaused, a cena não anda (tempo, ondas, recargas e
 * visagens param). É só estado de sessão: não vai para o salvamento. Cada pausa
 * conta em expeditionPauses, que vai para a linha do Diário na volta (Fatia 6),
 * junto com o ajuste de teste ativo (src/store/tuning.ts) e a versão do jogo.
 *
 * Escolha de bênção: com a escolha aberta (scene.blessingOffer), a própria cena
 * não anda (src/domain/expeditionScene.ts) até chooseBlessing. A pausa cobre a
 * escolha: pausada, a bênção não pode ser escolhida.
 *
 * Mapa:
 *   1. Ações de expedição
 *   2. Passo do mapa e volta para a clareira
 */

import { BALANCE } from '../data/balance';
import { getExpeditionFighters, getSceneSetup, startExpedition } from '../domain/expedition';
import { chooseBlessing } from '../domain/expeditionBlessings';
import { applySceneStep, closeExpedition } from '../domain/expeditionClose';
import { advanceScene, createExpeditionScene } from '../domain/expeditionScene';
import { pickGameState } from '../domain/state';
import type { ExpeditionOutcome, ExpeditionScene, GameState } from '../domain/types';
import { GAME_VERSION } from '../utils/version';
import { applyInput, commitState, NO_INPUT, NO_SCENE_EVENTS } from './storeTools';
import { startTuningWatch, wasTuned } from './tuning';
import type { GetStore, SetStore } from './storeTools';
import type { GameActions, SessionState } from './types';

// =============================================================================
// =============================================================================
// A Ç Õ E S   D E   E X P E D I Ç Ã O

// Campos gravados ao pausar: a personagem para e o golpe pedido é esquecido
const PAUSED_SESSION: Partial<SessionState> = {
  isExpeditionPaused: true,
  moveInput: NO_INPUT,
  isSpecialPending: false,
  swapPending: null,
};

export type ExpeditionActions = Pick<
  GameActions,
  | 'startExpedition'
  | 'leaveExpedition'
  | 'setMoveInput'
  | 'triggerSpecial'
  | 'swapFighter'
  | 'chooseBlessing'
  | 'pauseExpedition'
  | 'resumeExpedition'
  | 'dismissExpeditionReport'
>;

// Partir, andar, golpe especial, pausar e voltar. As regras estão em src/domain/expedition.ts.
export function createExpeditionActions(set: SetStore, get: GetStore): ExpeditionActions {
  return {
    /**
     * Parte em expedição com a comitiva (o primeiro entra em campo) e monta a cena do mapa.
     *
     * @param mapId Mapa da expedição (src/data/world.ts).
     * @param preparationId Opcional. Preparo pago com Oferendas ao partir
     *                      (src/data/expeditionPreparations.ts). Ausente ou null: nenhum.
     * @param promise Opcional. Promessa da expedição (src/domain/expeditionPromises.ts).
     *                Ausente: 0.
     * @returns true se partiu. False sem comitiva, já em expedição, com mapa que não existe,
     *          com Promessa ainda não liberada no mapa, ou com preparo que não existe ou
     *          sem Oferendas bastantes.
     */
    startExpedition: (mapId, preparationId = null, promise = 0) =>
      applyInput(
        set,
        get,
        (state) => startExpedition(state, mapId, preparationId, promise),
        (_previous, next) => ({
          expeditionScene: createSceneFor(next),
          moveInput: NO_INPUT,
          isSpecialPending: false,
          swapPending: null,
          isExpeditionPaused: false,
          expeditionPauses: 0,
          expeditionTuning: startTuningWatch(),
          sceneEvents: NO_SCENE_EVENTS,
          expeditionReport: null,
        }),
      ),

    /**
     * Volta para a clareira agora, sem esperar a passagem. Entrega a bolsa sem bônus.
     *
     * @returns true se havia expedição em andamento.
     */
    leaveExpedition: () => {
      if (get().isOpenInAnotherTab || get().expedition === null) {
        return false;
      }

      const now = Date.now();
      get().tick(now);
      return endExpedition(set, get, 'voltou', now);
    },

    // Guarda a direção apertada. Só grava quando muda, para não redesenhar à toa.
    // Com a expedição pausada, a direção fica parada: quem volta começa sem andar.
    setMoveInput: (input) => {
      const current = get().moveInput;
      const hasChanged = current.moveX !== input.moveX || current.moveY !== input.moveY;

      if (hasChanged && !get().isExpeditionPaused) {
        set({ moveInput: { moveX: input.moveX, moveY: input.moveY } });
      }
    },

    // Pede o golpe especial. Ele sai no próximo tick, se estiver pronto. Pausada, não pede.
    triggerSpecial: () => {
      if (get().expedition !== null && !get().isExpeditionPaused) {
        set({ isSpecialPending: true });
      }
    },

    /**
     * Pede para pôr em campo quem está nesta posição entre os que saíram (tecla 1, 2 ou 3).
     * A troca vale no próximo tick, se der (src/domain/expeditionTeam.ts). Pausada, não pede.
     *
     * @param index Posição em quem saiu: 0 é a tecla 1.
     */
    swapFighter: (index) => {
      if (get().expedition !== null && !get().isExpeditionPaused && Number.isInteger(index)) {
        set({ swapPending: index });
      }
    },

    /**
     * Escolhe uma das bênçãos oferecidas (tecla 1, 2 ou 3, ou clique). A cena volta a
     * andar no próximo tick, ou abre outra escolha se a barra continuar cheia
     * (src/domain/expeditionBlessings.ts).
     *
     * @param index Posição da bênção na escolha: 0 é a tecla 1.
     * @returns true se escolheu. False sem escolha aberta, com a expedição pausada, com
     *          o jogo aberto em outra aba ou com uma posição que não existe.
     */
    chooseBlessing: (index) => {
      const store = get();
      const scene = store.expeditionScene;

      if (store.isOpenInAnotherTab || store.isExpeditionPaused || scene === null) {
        return false;
      }

      const next = chooseBlessing(scene, index, Math.random);

      if (next === scene) {
        return false;
      }

      // O tick corre antes até agora (a cena está parada, só a marca de tempo anda), para o
      // próximo passo medir só o tempo depois da escolha
      get().tick(Date.now());
      set({ expeditionScene: next, isSpecialPending: false, swapPending: null });
      return true;
    },

    /**
     * Pausa a cena do mapa: tempo, ondas, recargas, visagens e projéteis param.
     *
     * Chamada ao esconder a aba, ao trocar de janela (src/store/gameLoop.ts) e pela
     * tecla P. A clareira também fica parada. Antes de pausar, o jogo é simulado
     * até agora, para a pausa valer a partir deste instante.
     *
     * Casos de borda: sem expedição, sem cena, já pausada ou com o jogo aberto em
     * outra aba, não faz nada.
     */
    pauseExpedition: () => {
      if (!canPause(get)) {
        return;
      }

      get().tick(Date.now());

      // O tick pode ter acabado com a expedição (fim do tempo bem nesse passo)
      if (canPause(get)) {
        set({ ...PAUSED_SESSION, expeditionPauses: get().expeditionPauses + 1 });
      }
    },

    /**
     * Continua a expedição pausada. A cena volta a andar no próximo tick.
     *
     * Antes de continuar, o tick corre até agora (nada anda, porque a cena está pausada,
     * só a marca de tempo). Assim o próximo passo da cena mede só o tempo depois da volta.
     *
     * Casos de borda: sem expedição pausada ou com o jogo aberto em outra aba, não faz nada.
     */
    resumeExpedition: () => {
      if (get().isOpenInAnotherTab || !get().isExpeditionPaused) {
        return;
      }

      get().tick(Date.now());
      set({ isExpeditionPaused: false });
    },

    dismissExpeditionReport: () => set({ expeditionReport: null }),
  };
}


// =============================================================================
// =============================================================================
// P A S S O   D O   M A P A   E   V O L T A   P A R A   A   C L A R E I R A

/**
 * Um passo da expedição. A clareira fica parada enquanto isso.
 *
 * Anda com a cena pelo tempo que passou, guarda as derrotas e os Rastros das
 * pegadas pegas na bolsa e, se a
 * expedição acabou (fim do tempo, vida zerada ou passagem de volta), entrega a bolsa.
 *
 * @param set Função de gravação da store.
 * @param get Função de leitura da store.
 * @param now Instante atual em ms.
 * @param elapsedSeconds Tempo desde o último tick. Até offlineThresholdSeconds.
 *
 * Casos de borda:
 * - Sem expedição em andamento: não faz nada.
 * - Expedição pausada: a cena não anda. O tempo pausado não conta para nada.
 * - Expedição salva sem cena (a página foi recarregada no meio dela): entrega a
 *   bolsa como "interrompida".
 * - Os eventos só são entregues em intervalos de até maxSecondsWithEvents.
 */
export function runExpeditionTick(
  set: SetStore,
  get: GetStore,
  now: number,
  elapsedSeconds: number,
): void {
  const scene = get().expeditionScene;

  if (get().expedition === null) {
    return;
  }
  if (scene === null) {
    endExpedition(set, get, 'interrompida', now);
    return;
  }
  if (get().isExpeditionPaused) {
    // Pausada, nada anda: nem a cena, nem a clareira. Só a marca de tempo segue.
    set({ lastSaveTimestamp: now, tickCount: get().tickCount + 1 });
    return;
  }

  const current = pickGameState(get());
  const input = {
    ...get().moveInput,
    useSpecial: get().isSpecialPending,
    swapTo: get().swapPending,
  };
  const fighters = getExpeditionFighters(current, now);
  const step = advanceScene(scene, fighters, input, elapsedSeconds, Math.random);
  const isTabActive = elapsedSeconds <= BALANCE.maxSecondsWithEvents;
  const hasEvents = isTabActive && step.events.length > 0;

  const withLoot = applySceneStep(current, step);
  const next = withActiveSeconds(withLoot, step.scene.elapsedSeconds, now);

  commitState(set, current, next, {
    tickCount: get().tickCount + 1,
    expeditionScene: step.scene,
    sceneEvents: hasEvents ? step.events : NO_SCENE_EVENTS,
    isSpecialPending: false,
    swapPending: null,
  });

  if (step.outcome !== null) {
    endExpedition(set, get, step.outcome, now);
  }
}

/**
 * Termina a expedição em andamento e entrega a bolsa na clareira.
 *
 * @param set Função de gravação da store.
 * @param get Função de leitura da store.
 * @param outcome Como terminou. Só "concluida" dá bônus.
 * @param timestamp Instante da entrega (dia, noite e lua dos Rastros).
 * @returns true se havia expedição para terminar.
 */
export function endExpedition(
  set: SetStore,
  get: GetStore,
  outcome: ExpeditionOutcome,
  timestamp: number,
): boolean {
  const current = pickGameState(get());

  if (current.expedition === null) {
    return false;
  }

  // Entrega a bolsa e grava a linha do Diário, em qualquer desfecho. Sem cena (recarga no
  // meio), closeExpedition usa o tempo salvo na própria expedição.
  const result = closeExpedition(current, get().expeditionScene, outcome, {
    endedAt: timestamp,
    random: Math.random,
    source: 'jogo',
    label: null,
    pauses: get().expeditionPauses,
    tuned: wasTuned(get().expeditionTuning),
    gameVersion: GAME_VERSION,
  });

  commitState(set, current, result.state, {
    expeditionScene: null,
    moveInput: NO_INPUT,
    isSpecialPending: false,
    swapPending: null,
    isExpeditionPaused: false,
    expeditionPauses: 0,
    expeditionTuning: null,
    sceneEvents: NO_SCENE_EVENTS,
    expeditionReport: result.report,
    lastDuelBlows: get().expeditionScene?.duel?.blows ?? get().lastDuelBlows,
  });
  return true;
}

/**
 * O que acontece com a expedição quando o tick encontra uma ausência (mais de
 * offlineThresholdSeconds desde o último tick).
 *
 * Com a cena ainda na memória (aba escondida por muito tempo, computador
 * dormindo), a expedição fica pausada esperando a pessoa, e a ausência não rende
 * (a clareira só rende com a comitiva na clareira). Sem cena (a página foi
 * recarregada ou o jogo foi fechado), a bolsa é entregue como "interrompida", no
 * instante do último tick, e quem chamou deixa a clareira render a ausência.
 *
 * @param set Função de gravação da store.
 * @param get Função de leitura da store.
 * @param now Instante atual em ms, para a marca de tempo da ausência que não rende.
 *
 * Caso de borda: sem expedição em andamento, não faz nada.
 */
export function holdExpeditionDuringAbsence(set: SetStore, get: GetStore, now: number): void {
  if (get().expedition === null) {
    return;
  }

  if (get().expeditionScene === null) {
    endExpedition(set, get, 'interrompida', get().lastSaveTimestamp);
  } else {
    // A comitiva está fora: a ausência não rende na clareira, só passa. Conta como pausa
    // se a expedição ainda andava.
    const pauses = get().expeditionPauses + (get().isExpeditionPaused ? 0 : 1);
    set({
      ...PAUSED_SESSION,
      expeditionPauses: pauses,
      lastSaveTimestamp: now,
      tickCount: get().tickCount + 1,
    });
  }
}

// Guarda na expedição o tempo andado (para a garantia numa recarga) e a marca de tempo
function withActiveSeconds(state: GameState, activeSeconds: number, now: number): GameState {
  const { expedition } = state;
  const updated = expedition === null ? null : { ...expedition, activeSeconds };
  return { ...state, expedition: updated, lastSaveTimestamp: now };
}

// Cena do começo da expedição que acabou de partir. Null não acontece depois de startExpedition.
function createSceneFor(state: GameState): ExpeditionScene | null {
  const setup = getSceneSetup(state, Date.now());
  return setup === null ? null : createExpeditionScene(setup, Math.random);
}

// Dá para pausar: há expedição com cena, ainda não pausada, e esta aba cuida do jogo
function canPause(get: GetStore): boolean {
  const store = get();
  return (
    !store.isOpenInAnotherTab &&
    store.expedition !== null &&
    store.expeditionScene !== null &&
    !store.isExpeditionPaused
  );
}
