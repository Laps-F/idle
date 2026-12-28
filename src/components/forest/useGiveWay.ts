/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/useGiveWay.ts
 * O que faz: faz o sinal dar passagem. No canto do mapa a câmera para, e quem está em campo pode
 * andar até debaixo dos rostos, do cordel ou da caixa das teclas. Enquanto está ali, aquele sinal
 * fica quase transparente: ninguém some atrás de um aviso.
 */

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

import { selectExpeditionMapView } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';
import { TILE_PX } from '../expedition/drawingTools';
import type { ForestView } from '../expedition/forestBorder';
import { getPlayerSpot } from '../expedition/mapRenderer';

// =============================================================================
// =============================================================================
// D A R   P A S S A G E M

const CHECK_MS = 120; // medir a tela a cada quadro pesaria, e ninguém nota a diferença
const FADED_CLASS = 'mata-atras';

/**
 * @param view Onde o mapa está na janela.
 * @returns Ref para o elemento que tem os sinais. Os que dão passagem têm "data-abre-caminho".
 */
export function useGiveWay(view: ForestView): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const check = (): void => {
      const figure = getFigureBox(view);
      for (const sign of ref.current?.querySelectorAll('[data-abre-caminho]') ?? []) {
        const box = sign.getBoundingClientRect();
        sign.classList.toggle(FADED_CLASS, figure !== null && isOver(box, figure));
      }
    };
    const timer = window.setInterval(check, CHECK_MS);
    return () => window.clearInterval(timer);
  }, [view]);

  return ref;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

// A figura inteira na janela, em pixels da página: um ladrilho de largura, em pé sobre o ponto dela
function getFigureBox({ left, top, scale }: ForestView): Box | null {
  const snapshot = useGameStore.getState();
  const map = selectExpeditionMapView(snapshot);
  const scene = snapshot.expeditionScene;
  if (map === null || scene === null) {
    return null;
  }
  const { x, y } = getPlayerSpot(map, scene);
  const half = TILE_PX / 2;
  return {
    left: left + (x - half) * scale,
    right: left + (x + half) * scale,
    top: top + (y - half) * scale,
    bottom: top + (y + half) * scale,
  };
}

function isOver(sign: Box, figure: Box): boolean {
  return (
    sign.left < figure.right &&
    sign.right > figure.left &&
    sign.top < figure.bottom &&
    sign.bottom > figure.top
  );
}
