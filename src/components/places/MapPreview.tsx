/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/MapPreview.tsx
 * O que faz: a vista do mapa escolhido na Porteira, sem ninguém: só o chão, a água, o mato e a
 * porteira de volta. É o mesmo desenho da expedição (mapRenderer.ts), parado.
 */

import { useEffect, useRef } from 'react';

import { getMapView } from '../../store/expeditionSelectors';
import { setSharpness } from '../expedition/drawingTools';
import { drawExpedition, VIEW_HEIGHT_PX, VIEW_WIDTH_PX } from '../expedition/mapRenderer';

// =============================================================================
// =============================================================================
// V I S T A   D O   M A P A

// Preenche o quadro sem esticar: sobra mapa em cima e embaixo, e a porteira fica à esquerda
const CANVAS_CLASS =
  'block aspect-[2/1] w-full border-3 border-tinta bg-tinta object-cover object-left ' +
  'lg:aspect-auto lg:h-full';

export function MapPreview({ mapId, name }: { mapId: string; name: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d') ?? null;
    if (context !== null) {
      setSharpness(context, 1); // a mata pode ter deixado a dela
      drawExpedition(context, getMapView(mapId), null, []);
    }
  }, [mapId]);

  return (
    <canvas
      ref={canvasRef}
      width={VIEW_WIDTH_PX}
      height={VIEW_HEIGHT_PX}
      className={CANVAS_CLASS}
      role="img"
      aria-label={`Vista de ${name}`}
    />
  );
}
