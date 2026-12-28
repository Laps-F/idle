/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/ExpeditionCanvas.tsx
 * O que faz: o canvas da expedição. A cada quadro do navegador
 * (requestAnimationFrame), lê a store por fora do React e manda desenhar
 * (mapRenderer.ts). Também guarda os efeitos curtos do mapa: cada evento do tick
 * vira número que sobe, aro ou brilho (mapEffects.ts).
 *
 * Com a expedição pausada, um aviso cobre o mapa. Um clique nele (ou qualquer
 * tecla, em useExpeditionKeyboard) continua. O aviso é React comum: só muda ao
 * pausar e ao continuar. A escolha de bênção (BlessingChoice.tsx) cobre o mapa
 * do mesmo jeito, quando a barra de bênção enche.
 *
 * Por que fora do React: a personagem e as visagens mudam de lugar a cada
 * tick, perto de 60 vezes por segundo. Passar isso por estado do React
 * redesenharia a tela inteira. O componente é montado uma vez e só o canvas muda.
 *
 * Mapa:
 *   1. Canvas
 *   2. Aviso de pausa
 */

import { useEffect, useRef } from 'react';

import {
  readSceneFrame,
  selectExpeditionMapView,
  selectIsExpeditionPaused,
} from '../../store/expeditionSelectors';
import { isTuningEnabled } from '../../store/tuning';
import { useGameStore } from '../../store/useGameStore';
import { getPreferences } from '../settings/preferences';
import { BlessingChoice } from './BlessingChoice';
import { addEffects, ageEffects } from './mapEffects';
import type { MapEffect } from './mapEffects';
import { createDrawMemory, drawExpedition, VIEW_HEIGHT_PX, VIEW_WIDTH_PX } from './mapRenderer';

// =============================================================================
// =============================================================================
// C A N V A S

const MS_PER_SECOND = 1000;

interface ExpeditionCanvasProps {
  isMenuOpen?: boolean; // com o Menu aberto, a pausa é dele, e o aviso não aparece
}

// Mapa da expedição, desenhado no canvas. Ocupa a largura toda e mantém a proporção.
export function ExpeditionCanvas({ isMenuOpen = false }: ExpeditionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d') ?? null;

    // Sem canvas de verdade (navegador muito antigo ou teste automático), não há o que desenhar
    if (context === null) {
      return undefined;
    }

    const effects: MapEffect[] = [];
    const hasFileNames = isTuningEnabled(); // nomes no mapa, só para quem desenvolve
    const memory = createDrawMemory(); // some com o mapa, no fim da partida
    let lastTime = performance.now();
    let frameId = 0;

    const drawFrame = (time: number): void => {
      frameId = requestAnimationFrame(drawFrame); // antes de desenhar: um erro não apaga o mapa
      const elapsedSeconds = (time - lastTime) / MS_PER_SECOND;
      lastTime = time;
      ageEffects(effects, elapsedSeconds);

      const snapshot = useGameStore.getState();
      const map = selectExpeditionMapView(snapshot);

      if (map !== null) {
        const frame = readSceneFrame(snapshot);
        const { hasStrongWarnings } = getPreferences();
        drawExpedition(context, map, frame, effects, hasFileNames, memory, hasStrongWarnings);
      }
    };

    const stopListening = useGameStore.subscribe((snapshot, previous) => {
      if (snapshot.sceneEvents !== previous.sceneEvents) {
        addEffects(effects, snapshot.sceneEvents);
      }
    });

    frameId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(frameId);
      stopListening();
    };
  }, []);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={VIEW_WIDTH_PX}
        height={VIEW_HEIGHT_PX}
        className="block h-auto w-full border-2 border-tinta bg-tinta"
        aria-label="Mapa da expedição. Ande com as setas ou com W, A, S e D."
        role="img"
      />
      <BlessingChoice />
      {!isMenuOpen && <PauseNotice />}
    </div>
  );
}


// =============================================================================
// =============================================================================
// A V I S O   D E   P A U S A

// O aviso cobre o mapa inteiro, com a tinta transparente por cima
const PAUSE_NOTICE_CLASS =
  'absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 ' +
  'bg-tinta/70 p-4 text-center text-jornal';

const PAUSE_BUTTON_CLASS =
  'border-2 border-jornal bg-jornal px-3 py-1.5 text-sm font-semibold text-tinta ' +
  'hover:bg-jornal/85';

// Cobre o mapa enquanto a expedição está pausada. Clicar em qualquer ponto continua.
function PauseNotice() {
  const isPaused = useGameStore(selectIsExpeditionPaused);
  const resumeExpedition = useGameStore((store) => store.resumeExpedition);

  if (!isPaused) {
    return null;
  }

  return (
    <div
      className={PAUSE_NOTICE_CLASS}
      role="dialog"
      aria-label="Expedição pausada"
      onClick={resumeExpedition}
    >
      <p className="font-display text-3xl leading-none">Pausado</p>
      <p className="text-sm">
        O tempo, as visagens e as recargas pararam. A clareira também está parada.
      </p>
      <button type="button" className={PAUSE_BUTTON_CLASS}>
        Continuar (qualquer tecla ou clique)
      </button>
    </div>
  );
}
