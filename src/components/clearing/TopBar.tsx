/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/TopBar.tsx
 * O que faz: o alto da clareira: as Patacas de um lado; do outro, dia ou noite e o Menu. O resto
 * mora onde é usado: Raízes no Juazeiro, Cavacos no baú, Oferendas na Porteira e no pacto.
 *
 * O botão "Ajustes" só aparece com "?ajustes" no endereço (Fatia 6): sem ele, quem joga não muda
 * número sem querer nem suja o Diário de Expedições.
 */

import { useState } from 'react';

import { selectHasReturned } from '../../store/onboardingSelectors';
import { isTuningEnabled } from '../../store/tuning';
import { useGameStore } from '../../store/useGameStore';
import { TuningButton } from '../debug/TuningPanel';
import { useOpenDoors } from '../guide/guideProgress';
import { GameMenu } from '../menu/GameMenu';
import { ClockBadge } from './ClockBadge';
import { GoldChip } from './GoldChip';

// =============================================================================
// =============================================================================
// A L T O   D A   C L A R E I R A

// Acima das portas e da frase do guia: o Menu e os Ajustes abrem daqui de dentro
// Se não couber tudo, a segunda metade desce uma linha: o Menu nunca sai da tela
const BAR_CLASS =
  'relative z-30 flex flex-wrap items-center justify-between gap-2 p-3 lg:px-6 lg:py-4';

interface TopBarProps {
  showTuning?: boolean; // mostra o botão "Ajustes". Padrão: só com "?ajustes" no endereço
  onShowCover?: () => void; // volta à capa, pelo Menu
}

// A hora só aparece depois da primeira expedição: antes, nada depende dela
export function TopBar({ showTuning = isTuningEnabled(), onShowCover }: TopBarProps) {
  const hasReturned = useGameStore(selectHasReturned);
  const { isGrowing } = useOpenDoors();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const hasClock = !isGrowing || hasReturned;

  return (
    <header className={BAR_CLASS}>
      <h1 className="sr-only">Encantados, a clareira</h1>
      <GoldChip isShort={hasClock} />
      <div className="ml-auto flex items-center gap-2 lg:gap-3">
        {hasClock && <ClockBadge />}
        {showTuning && <TuningButton />}
        <div className="bg-jornal">
          <GameMenu
            place="clareira"
            isOpen={isMenuOpen}
            onChange={setIsMenuOpen}
            onShowCover={onShowCover}
          />
        </div>
      </div>
    </header>
  );
}
