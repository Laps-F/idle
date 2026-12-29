/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/tilt.ts
 * O que faz: quanto cada folha do varal pende (Clothesline.tsx). Papel pendurado nunca fica reto.
 */

import type { CSSProperties } from 'react';

// Cada folha pende um pouco para um lado
const TILTS = ['-2deg', '1.4deg', '-1deg', '2deg', '-1.6deg'];

export function getTilt(index: number): CSSProperties {
  return { '--giro': TILTS[index % TILTS.length] } as CSSProperties;
}
