/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/AttackBars.tsx
 * O que faz: as barras de ação da comitiva. Cada encantado tem uma barra que
 * enche até o próximo golpe.
 *
 * Este componente só redesenha quando a comitiva muda. As barras andam por
 * ref (LiveMeter), a 60 quadros por segundo, sem passar pelo React.
 */

import { useMemo } from 'react';

import { readAttackProgress, selectFighters } from '../../store/selectors';
import type { FighterView } from '../../store/selectors';
import type { GameSnapshot } from '../../store/types';
import { useGameStore } from '../../store/useGameStore';
import { Figure } from '../ui/Figure';
import { LiveMeter } from '../ui/Meter';

// =============================================================================
// =============================================================================
// B A R R A S   D E   A T A Q U E

const LIST_CLASS =
  'mt-1 flex max-w-full flex-wrap justify-center gap-x-5 gap-y-1 border-2 border-tinta bg-jornal ' +
  'px-3 py-1.5 lg:w-max lg:max-w-[40rem] lg:shrink-0 lg:flex-nowrap';

// Um rosto por encantado da comitiva, com a barra que enche até o próximo golpe
export function AttackBars() {
  const fighters = useGameStore(selectFighters);

  return (
    <ul className={LIST_CLASS} aria-label="Golpes da comitiva">
      {fighters.map((fighter) => (
        <FighterBar key={fighter.id} fighter={fighter} />
      ))}
    </ul>
  );
}

function FighterBar({ fighter }: { fighter: FighterView }) {
  return (
    <li className="flex items-center gap-2 text-left">
      <Figure
        figureId={fighter.id}
        label={fighter.name}
        paper="var(--color-jornal)"
        className="size-9 shrink-0"
      />
      <div>
        <p className="text-sm font-bold leading-tight">{fighter.name}</p>
        <AttackMeter fighter={fighter} className="mt-0.5 h-2 w-20 lg:w-24" />
      </div>
    </li>
  );
}

interface AttackMeterProps {
  fighter: FighterView;
  tone?: 'tinta' | 'jornal';
  className: string;
}

// Só a barra do próximo golpe. A faixa da luta, dentro dos lugares, usa a mesma.
export function AttackMeter({ fighter, tone, className }: AttackMeterProps) {
  // A função de leitura é criada uma vez por encantado, para a barra não refazer a escuta
  const readProgress = useMemo(
    () => (snapshot: GameSnapshot) => readAttackProgress(snapshot, fighter.id),
    [fighter.id],
  );

  return (
    <LiveMeter
      read={readProgress}
      label={`Próximo golpe de ${fighter.name}`}
      tone={tone}
      className={className}
    />
  );
}
