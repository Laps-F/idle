/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useGameSounds.ts
 * O que faz: liga os acontecimentos do jogo aos sons. Fica montado uma vez,
 * em PlayScreen (src/App.tsx), acima da clareira e da expedição, e ouve a store
 * sem causar nova renderização. Montar também dentro de uma tela tocaria em dobro.
 *
 * Regras:
 *   - Eventos da cena e da clareira viram sons por src/store/soundCues.ts.
 *   - A chegada de uma virada da mata leva o nome dela, para tocar o som próprio. Com uma
 *     virada no mapa, o aviso comum de visagem toca mais baixo e menos vezes.
 *   - O golpe que acerta tem o timbre de quem está em campo.
 *   - Toco pago e Botija pega já tocam o som do prêmio: a cura e a escolha de bênção que vêm
 *     com eles ficam caladas. Os dois juntos passariam do aviso do chefe.
 *   - A escolha de bênção abrindo toca "blessing"; a janela da volta abrindo toca
 *     "expeditionEnd". Continuar da pausa com a escolha aberta não toca de novo.
 *   - O primeiro clique ou tecla libera o áudio (exigência dos navegadores).
 */

import { useEffect, useRef } from 'react';

import { playSound, unlockAudio } from '../audio/soundEngine';
import type { PlayOptions } from '../audio/soundEngine';
import { STRONG_WARN_VOLUME, WARN_DURING_TURN } from '../audio/soundRecipes';
import { getPreferences } from '../settings/preferences';
import { getCombatSounds, getSceneSounds } from '../../store/soundCues';
import type { SoundId } from '../../store/soundCues';
import { useGameStore } from '../../store/useGameStore';

type StoreSnapshot = ReturnType<typeof useGameStore.getState>;

// =============================================================================
// =============================================================================
// S O N S   D O   J O G O

/**
 * Liga os sons enquanto o componente estiver na tela.
 *
 * @param isOnCover A capa está à frente: a clareira segue rendendo, e os golpes dela ficam calados.
 */
export function useGameSounds(isOnCover = false): void {
  const isOnCoverRef = useRef(isOnCover);

  useEffect(() => {
    isOnCoverRef.current = isOnCover;
  }, [isOnCover]);

  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);

    const stopListening = useGameStore.subscribe((snapshot, previous) => {
      if (snapshot.sceneEvents !== previous.sceneEvents) {
        getSceneSounds(snapshot.sceneEvents)
          .filter((soundId) => soundId !== 'heal' || !hasPrize(snapshot))
          .forEach((soundId) => playSound(soundId, getSceneOptions(soundId, snapshot)));
      }

      if (snapshot.combatEvents !== previous.combatEvents && !isOnCoverRef.current) {
        getCombatSounds(snapshot.combatEvents).forEach((soundId) => playSound(soundId));
      }

      if (hasBlessingOffer(snapshot) && !hasBlessingOffer(previous) && !hasPrize(snapshot)) {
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

// Um prêmio da mata foi pago neste passo
function hasPrize({ sceneEvents }: StoreSnapshot): boolean {
  return sceneEvents.some(({ type }) => type === 'stumpPaid' || type === 'botijaCaught');
}

// O que muda num som da cena: a virada que chega, quem bateu e o aviso comum durante uma virada
function getSceneOptions(soundId: SoundId, { sceneEvents, expeditionScene }: StoreSnapshot) {
  const options: PlayOptions = {};

  if (soundId === 'forestTurn') {
    const arrival = sceneEvents.find((event) => event.type === 'forestTurn');
    options.turnId = arrival?.turnId ?? null;
  }
  if (soundId === 'hit') {
    options.ownerId = expeditionScene?.team[expeditionScene.activeIndex]?.encantadoId ?? null;
  }
  if (soundId === 'warn' && expeditionScene?.forest.phase === 'turn') {
    Object.assign(options, WARN_DURING_TURN);
  }
  // "Avisos fortes", em Configurações: o aviso soa mais alto, com virada ou sem
  if (soundId === 'warn' && getPreferences().hasStrongWarnings) {
    options.volume = STRONG_WARN_VOLUME;
  }
  return options;
}
