/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/useKeyHints.ts
 * O que faz: liga a caixa dos controles (keyLessons.ts) à partida em andamento e guarda no
 * navegador o que a pessoa já usou.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { readLessonFrame } from '../../store/signSelectors';
import { useGameStore } from '../../store/useGameStore';
import { getPreferences, setPreferences, usePreferences } from '../settings/preferences';
import type { KeyLessons } from '../settings/preferences';
import { advanceHints, listLessons, startHints } from './keyLessons';
import type { HintState, LessonId } from './keyLessons';

// =============================================================================
// =============================================================================
// C A I X A   D O S   C O N T R O L E S

export interface KeyHintsView {
  slots: readonly (LessonId | null)[];
  isBusy: boolean; // Duelo ou bênção na tela: a caixa some
}

const EMPTY: KeyHintsView = { slots: [], isBusy: false };

/**
 * As linhas de agora e quem avisa que a pessoa abriu os detalhes. Vale para a partida inteira:
 * chame uma vez, na tela da mata.
 */
export function useKeyHints(): { view: KeyHintsView; seeDetails: () => void } {
  const { keyHints } = usePreferences();
  const [view, setView] = useState(EMPTY);
  const hasOpenedDetails = useRef(false);

  useEffect(() => {
    const before = getPreferences().keyLessons; // o que valia ao entrar decide a partida inteira
    const isSwapEager = keyHints === 'always' || before.swapShown === 0;
    let state = startHints(listLessons(keyHints, before));
    let shown = EMPTY;

    const step = (): void => {
      const frame = readLessonFrame(useGameStore.getState());
      if (frame === null) {
        return;
      }
      const next = advanceHints(state, frame, {
        isSwapEager,
        hasOpenedDetails: hasOpenedDetails.current,
      });
      remember(state, next);
      state = next;
      const isSame =
        shown.isBusy === frame.isBusy && shown.slots.join() === next.slots.join();
      if (!isSame) {
        shown = { slots: next.slots, isBusy: frame.isBusy };
        setView(shown);
      }
    };
    step();
    return useGameStore.subscribe(step);
  }, [keyHints]);

  useCountGame();
  const seeDetails = useCallback(() => {
    hasOpenedDetails.current = true;
    if (getPreferences().keyLessons.details === 0) {
      add('details');
    }
  }, []);
  return { view, seeDetails };
}

// Soma um no que a pessoa usou ou viu pela primeira vez nesta partida
function remember(before: HintState, after: HintState): void {
  for (const id of after.used) {
    if (!before.used.includes(id) && id !== 'details') {
      add(id);
    }
  }
  if (after.shownFor.details !== undefined && before.shownFor.details === undefined) {
    add('detailsShown');
  }
  if (after.shownFor.swap !== undefined && before.shownFor.swap === undefined) {
    add('swapShown');
  }
}

function add(name: keyof KeyLessons): void {
  const { keyLessons } = getPreferences();
  setPreferences({ keyLessons: { ...keyLessons, [name]: keyLessons[name] + 1 } });
}

// Conta a partida quando ela acaba: a caixa olha quantas já houve ao entrar
function useCountGame(): void {
  useEffect(
    () => () => {
      if (useGameStore.getState().expedition === null) {
        add('games');
      }
    },
    [],
  );
}
