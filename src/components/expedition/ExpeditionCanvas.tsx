/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/ExpeditionCanvas.tsx
 * O que faz: o canvas da expedição, que ocupa a janela, e o mato de papel que enche a sobra em
 * volta dele (forestBorder.ts). A cada quadro do navegador (requestAnimationFrame), lê a store por
 * fora do React e manda desenhar (mapRenderer.ts). Também guarda os efeitos curtos do mapa: cada
 * evento do tick vira número que sobe, aro ou brilho (mapEffects.ts).
 *
 * Por que fora do React: a personagem e as visagens mudam de lugar a cada
 * tick, perto de 60 vezes por segundo. Passar isso por estado do React
 * redesenharia a tela inteira. O componente só redesenha quando a janela muda de tamanho.
 *
 * Mapa:
 *   1. Mapa
 *   2. Beira
 */

import { useEffect, useMemo, useRef } from 'react';

import { readSceneFrame, selectExpeditionMapView } from '../../store/expeditionSelectors';
import { selectIsDuelFloor } from '../../store/signSelectors';
import { isTuningEnabled } from '../../store/tuning';
import { useGameStore } from '../../store/useGameStore';
import type { ForestWindow } from '../hooks/useForestView';
import { getPreferences } from '../settings/preferences';
import { setSharpness } from './drawingTools';
import { drawBorderStrip, listBorderStrips } from './forestBorder';
import type { BorderStrip, ForestView } from './forestBorder';
import { addEffects, ageEffects } from './mapEffects';
import type { MapEffect } from './mapEffects';
import { DUEL_PALETTE, FOREST_PALETTE } from './mapPalette';
import type { MapPalette } from './mapPalette';
import { createDrawMemory, drawExpedition, VIEW_HEIGHT_PX, VIEW_WIDTH_PX } from './mapRenderer';

// =============================================================================
// =============================================================================
// M A P A

const MS_PER_SECOND = 1000;

export function ExpeditionCanvas({ size }: { size: ForestWindow }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { left, top, width, height, sharpness } = size.view;
  const sharpnessRef = useRef(sharpness);

  useEffect(() => {
    sharpnessRef.current = sharpness;
  }, [sharpness]);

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
      const snapshot = useGameStore.getState();
      const map = selectExpeditionMapView(snapshot);

      // Com os detalhes abertos, os números que subiam param junto com a partida
      if (!snapshot.isExpeditionPaused) {
        ageEffects(effects, elapsedSeconds);
      }
      if (map !== null) {
        const frame = readSceneFrame(snapshot);
        const { hasStrongWarnings } = getPreferences();
        setSharpness(context, sharpnessRef.current);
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
    <>
      <canvas
        ref={canvasRef}
        width={Math.round(VIEW_WIDTH_PX * sharpness)}
        height={Math.round(VIEW_HEIGHT_PX * sharpness)}
        className="absolute block"
        style={{ left, top, width, height }}
        aria-label="Mapa da expedição. Ande com as setas ou com W, A, S e D. P abre os detalhes."
        role="img"
      />
      <ForestBorder size={size} />
    </>
  );
}


// =============================================================================
// =============================================================================
// B E I R A

// Paradas: só pintam de novo quando a janela muda ou quando o chão vira o do Duelo
function ForestBorder({ size: { width, height, view } }: { size: ForestWindow }) {
  const isDuel = useGameStore(selectIsDuelFloor);
  const palette = isDuel ? DUEL_PALETTE : FOREST_PALETTE;
  const strips = useMemo(
    () => listBorderStrips(width / view.scale, height / view.scale),
    [width, height, view],
  );
  return strips.map((strip) => (
    <Strip key={strip.side} strip={strip} view={view} palette={palette} />
  ));
}

interface StripProps {
  strip: BorderStrip;
  view: ForestView;
  palette: MapPalette;
}

function Strip({ strip, view: { scale, sharpness }, palette }: StripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { side, width, height } = strip;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d') ?? null;
    if (canvas === null || context === null) {
      return;
    }
    canvas.width = Math.ceil(width * sharpness); // também limpa o que havia
    canvas.height = Math.ceil(height * sharpness);
    context.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    drawBorderStrip(context, strip, palette);
  }, [strip, width, height, sharpness, palette]);

  // Encostada na beira da janela dela
  const corner = {
    [side === 'right' ? 'right' : 'left']: 0,
    [side === 'bottom' ? 'bottom' : 'top']: 0,
  };
  const place = { width: width * scale, height: height * scale };
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute"
      style={{ ...place, ...corner }}
      aria-hidden="true"
    />
  );
}
