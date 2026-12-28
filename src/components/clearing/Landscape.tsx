/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/Landscape.tsx
 * O que faz: a paisagem ao fundo da clareira e dentro de cada lugar, de dia ou à noite. Tudo em tom
 * do papel, sem tinta: é o plano de trás.
 */

import { useMemo } from 'react';

import { selectClockView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { getLandscapeUrl } from '../art/placeArt';
import { CLEARING_TONES } from '../theme';

// =============================================================================
// =============================================================================
// P A I S A G E M

interface LandscapeProps {
  side?: 'middle' | 'left'; // que parte aparece quando a tela corta. Padrão: o meio
}

export function Landscape({ side = 'middle' }: LandscapeProps) {
  const { dayPhase } = useGameStore(selectClockView);
  const url = useMemo(() => getLandscapeUrl(CLEARING_TONES[dayPhase]), [dayPhase]);
  const position = side === 'left' ? 'object-left' : 'object-center';

  return (
    <img
      src={url}
      alt=""
      draggable={false}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${position}`}
    />
  );
}
