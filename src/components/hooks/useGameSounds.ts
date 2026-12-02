/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useGameSounds.ts
 * O que faz: liga os acontecimentos do jogo aos sons. Fica montado uma vez, na
 * tela principal, e ouve a store sem causar nova renderização.
 *
 * Regras:
 *   - Eventos da cena e da clareira viram sons por src/store/soundCues.ts.
 *   - A escolha de bênção abrindo toca "blessing"; a janela da volta abrindo toca
 *     "expeditionEnd".
 *   - O primeiro clique ou tecla libera o áudio (exigência dos navegadores).
 */

import { useEffect } from 'react';

import { playSound, unlockAudio } from '../audio/soundEngine';
import { selectBlessingOffer } from '../../store/expeditionSelectors';
import { getCombatSounds, getSceneSounds } from '../../store/soundCues';
import { useGameStore } from '../../store/useGameStore';

// =============================================================================
// =============================================================================
// S O N S   D O   J O G O

export function useGameSounds(): void {
  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);

    const stopListening = useGameStore.subscribe((snapshot, previous) => {
      if (snapshot.sceneEvents !== previous.sceneEvents) {
        getSceneSounds(snapshot.sceneEvents).forEach(playSound);
      }

      if (snapshot.combatEvents !== previous.combatEvents) {
        getCombatSounds(snapshot.combatEvents).forEach(playSound);
      }

      if (selectBlessingOffer(snapshot) !== null && selectBlessingOffer(previous) === null) {
        playSound('blessing');
      }

      if (snapshot.expeditionReport !== null && previous.expeditionReport === null) {
        playSound('expeditionEnd');
      }
    });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      stopListening();
    };
  }, []);
}
