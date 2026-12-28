/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/ClockBadge.tsx
 * O que faz: diz se é dia ou noite no sertão. A lua não aparece: nada no jogo depende dela ainda.
 */

import { selectClockView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { DAY_PHASE_LABELS } from '../theme';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// H O R A

export function ClockBadge() {
  const { dayPhase } = useGameStore(selectClockView);

  return (
    <p className="flex items-center gap-1.5 bg-jornal px-2 py-1 font-bold">
      <Drawing name={dayPhase === 'dia' ? 'icone-sol' : 'icone-lua'} className="size-6" />
      <span className="max-sm:sr-only">{DAY_PHASE_LABELS[dayPhase]}</span>
    </p>
  );
}
