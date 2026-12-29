/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useForestView.ts
 * O que faz: o tamanho da mata na janela de agora: onde o mapa fica, com que nitidez e que tamanho
 * tem a letra dos sinais. Muda quando a janela ou o zoom muda.
 */

import { useSyncExternalStore } from 'react';

import { getForestView } from '../expedition/forestBorder';
import type { ForestView } from '../expedition/forestBorder';

// =============================================================================
// =============================================================================
// T A M A N H O   D E   A G O R A

export interface ForestWindow {
  width: number;
  height: number;
  view: ForestView;
  fontPx: number; // a letra dos sinais, que crescem junto com o mapa
}

const MIN_FONT_PX = 11;
const FONT_ROWS = 48; // a janela tem 48 linhas de letra na altura e 64 na largura
const FONT_COLUMNS = 64;

let current: ForestWindow | null = null;
let currentKey = '';

// O mesmo objeto enquanto a janela não muda, para o React comparar
function readWindow(): ForestWindow {
  const { innerWidth: width, innerHeight: height, devicePixelRatio } = window;
  const key = `${width}|${height}|${devicePixelRatio}`;
  if (current === null || key !== currentKey) {
    currentKey = key;
    current = {
      width,
      height,
      view: getForestView(width, height, devicePixelRatio),
      fontPx: Math.max(MIN_FONT_PX, Math.min(height / FONT_ROWS, width / FONT_COLUMNS)),
    };
  }
  return current;
}

function subscribe(listener: () => void): () => void {
  window.addEventListener('resize', listener);
  return () => window.removeEventListener('resize', listener);
}

export function useForestView(): ForestWindow {
  return useSyncExternalStore(subscribe, readWindow);
}
