/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useGameSounds.ts
 * O que faz: liga os acontecimentos do jogo aos sons. Fica montado uma vez,
 * em PlayScreen (src/App.tsx), acima da clareira e da expedição, e ouve a store
 * sem causar nova renderização. Montar também dentro de uma tela tocaria em dobro.
 *
 * Regras:
 *   - Eventos da cena e da clareira viram sons por src/store/soundCues.ts.
 *   - A escolha de bênção abrindo toca "blessing"; a janela da volta abrindo toca
 *     "expeditionEnd". Continuar da pausa com a escolha aberta não toca de novo.
 *   - O primeiro clique ou tecla libera o áudio (exigência dos navegadores).
 */

import { useEffect } from 'react';

import { playSound, unlockAudio } from '../audio/soundEngine';
import { getCombatSounds, getSceneSounds } from '../../store/soundCues';
import { useGameStore } from '../../store/useGameStore';

type StoreSnapshot = ReturnType<typeof useGameStore.getState>;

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

      if (hasBlessingOffer(snapshot) && !hasBlessingOffer(previous)) {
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

// Há escolha de bênção na cena, mesmo com a pausa por cima. A visão da tela
// (selectBlessingOffer) some na pausa, e a mesma bênção tocaria outra vez na volta.
function hasBlessingOffer(snapshot: StoreSnapshot): boolean {
  return (snapshot.expeditionScene?.blessingOffer ?? null) !== null;
}
