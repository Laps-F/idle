/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/FightStrip.tsx
 * O que faz: a faixa fina da luta, no pé da Venda, da Fogueira e do Juazeiro. A luta não some
 * quando a pessoa entra num lugar: as barras continuam batendo, e comprar Reza forte se sente na
 * hora. A frase do guia que é deste lugar aparece na ponta da faixa.
 */

import type { PlaceId } from '../../store/onboardingSelectors';
import { selectEnemyHealth, selectEnemyIdentity, selectFighters } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { AttackMeter } from '../clearing/AttackBars';
import { GuidePaper } from '../guide/GuidePaper';
import { Meter } from '../ui/Meter';
import { BossClock } from './BossClock';

// =============================================================================
// =============================================================================
// F A I X A   D A   L U T A

const STRIP_CLASS =
  'flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 bg-tinta px-4 py-1.5 font-bold ' +
  'text-jornal sm:gap-x-5 lg:col-span-2 lg:min-h-16 lg:px-6 xl:flex-nowrap';

export function FightStrip({ place }: { place: PlaceId }) {
  const fighters = useGameStore(selectFighters);

  return (
    <aside className={STRIP_CLASS} aria-label="A luta segue">
      {fighters.map((fighter) => (
        <span key={fighter.id} className="flex items-center gap-2">
          <span className="max-sm:sr-only">{fighter.name}</span>
          <AttackMeter fighter={fighter} tone="jornal" className="h-2.5 w-9 sm:w-20" />
        </span>
      ))}
      <EnemyLine />
      <BossClock />
      <span className="lg:ml-auto">
        <GuidePaper place={place} />
      </span>
    </aside>
  );
}

function EnemyLine() {
  const { name } = useGameStore(selectEnemyIdentity);
  const { hpFraction } = useGameStore(selectEnemyHealth);

  return (
    <span className="flex min-w-0 flex-1 items-center gap-2 lg:flex-none">
      <span className="truncate">{name}</span>
      <Meter
        fraction={hpFraction}
        label={`Vida de ${name}`}
        tone="jornal"
        className="h-2.5 min-w-12 flex-1 lg:w-32 lg:flex-none xl:w-52"
      />
    </span>
  );
}
