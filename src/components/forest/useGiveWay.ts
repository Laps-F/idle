/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/useGiveWay.ts
 * O que faz: faz o sinal dar passagem. No canto do mapa a câmera para, e quem está em campo pode
 * andar até debaixo dos rostos, do cordel ou da caixa das teclas. Enquanto está ali, aquele sinal
 * fica quase transparente: ninguém some atrás de um aviso. O mesmo vale para a porteira de volta e
 * para os prêmios da mata, mas aí só clareia a peça que está em cima deles: a vida, que não tapa
 * nada, continua inteira.
 */

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

import { selectExpeditionMapView } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';
import { TILE_PX } from '../expedition/drawingTools';
import type { ForestView } from '../expedition/forestBorder';
import { getSpotInView } from '../expedition/mapRenderer';

// =============================================================================
// =============================================================================
// D A R   P A S S A G E M

const CHECK_MS = 120; // medir a tela a cada quadro pesaria, e ninguém nota a diferença

/**
 * @param view Onde o mapa está na janela.
 * @returns Ref para o elemento que tem os sinais. "data-abre-caminho" dá passagem a quem está em
 *   campo. "data-peca" dá passagem à porteira e aos prêmios. Um sinal pode ter os dois.
 */
export function useGiveWay(view: ForestView): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fade = (selector: string, className: string, things: readonly Box[]): void => {
      for (const sign of ref.current?.querySelectorAll(selector) ?? []) {
        const box = sign.getBoundingClientRect();
        sign.classList.toggle(
          className,
          things.some((thing) => isOver(box, thing)),
        );
      }
    };
    const check = (): void => {
      const { figure, places } = listThings(view);
      fade('[data-abre-caminho]', 'mata-atras', figure);
      fade('[data-peca]', 'mata-tapa', places);
    };
    const timer = window.setInterval(check, CHECK_MS);
    return () => window.clearInterval(timer);
  }, [view]);

  return ref;
}


// =============================================================================
// =============================================================================
// O   Q U E   N Ã O   P O D E   S U M I R

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

// Tamanho de cada coisa a partir do ponto dela no mapa, em ladrilhos
const FIGURE_SIZE = { side: 0.5, up: 0.5, down: 0.5 };
const GATE_SIZE = { side: 0.7, up: 0.9, down: 0.5 };
const STUMP_SIZE = { side: 0.6, up: 1.1, down: 0.6 }; // o símbolo do prêmio fica em cima do toco
const POT_SIZE = { side: 0.5, up: 0.8, down: 0.4 };

// Em pixels da página
function listThings(view: ForestView): { figure: Box[]; places: Box[] } {
  const snapshot = useGameStore.getState();
  const map = selectExpeditionMapView(snapshot);
  const scene = snapshot.expeditionScene;
  if (map === null || scene === null) {
    return { figure: [], places: [] };
  }

  const toBox = (point: { x: number; y: number }, size: typeof FIGURE_SIZE): Box => {
    const { x, y } = getSpotInView(map, scene, point);
    return {
      left: view.left + (x - size.side * TILE_PX) * view.scale,
      right: view.left + (x + size.side * TILE_PX) * view.scale,
      top: view.top + (y - size.up * TILE_PX) * view.scale,
      bottom: view.top + (y + size.down * TILE_PX) * view.scale,
    };
  };
  const { stumps, botija } = scene.forest;
  return {
    figure: [toBox({ x: scene.playerX, y: scene.playerY }, FIGURE_SIZE)],
    places: [
      toBox({ x: map.exit.x + 0.5, y: map.exit.y + 0.5 }, GATE_SIZE),
      ...stumps.map((stump) => toBox(stump, STUMP_SIZE)),
      ...(botija === null ? [] : [toBox(botija, POT_SIZE)]),
    ],
  };
}

function isOver(sign: Box, thing: Box): boolean {
  return (
    sign.left < thing.right &&
    sign.right > thing.left &&
    sign.top < thing.bottom &&
    sign.bottom > thing.top
  );
}
