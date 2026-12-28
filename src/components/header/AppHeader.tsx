/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/header/AppHeader.tsx
 * O que faz: o cabeçalho da tela. Junta o nome do jogo (com a edição do
 * folheto, depois da primeira Rebrota), os recursos, o lugar onde a comitiva
 * está, o botão dos ajustes de teste e o botão "Menu", com o resto.
 *
 * Para quem está começando, o lugar e a hora só aparecem depois da primeira expedição: o estágio
 * já está na capa.
 *
 * O botão "Ajustes" só aparece com "?ajustes" no endereço (Fatia 6): sem ele,
 * quem joga não muda número sem querer nem suja o Diário de Expedições.
 */

import { useState } from 'react';

import { TuningButton } from '../debug/TuningPanel';
import { isTuningEnabled } from '../../store/tuning';
import { selectHasReturned } from '../../store/onboardingSelectors';
import { useGameStore } from '../../store/useGameStore';
import { useOpenDoors } from '../guide/guideProgress';
import { GameMenu } from '../menu/GameMenu';
import { ResourceBar } from './ResourceBar';
import { StageBadge } from './StageBadge';

// =============================================================================
// =============================================================================
// C A B E Ç A L H O

const ROW_CLASS = 'flex flex-wrap items-center justify-between gap-x-5 gap-y-2';

interface AppHeaderProps {
  showTuning?: boolean;
  onShowCover?: () => void;
}

// Faixa do topo, em duas linhas: em cima o nome do jogo e onde a comitiva está,
// embaixo os recursos e o Menu. Cada parte lê da store só o que mostra.
//
// showTuning: mostra o botão "Ajustes". Padrão: só com "?ajustes" no endereço.
// onShowCover: volta à capa, pelo Menu.
export function AppHeader({ showTuning = isTuningEnabled(), onShowCover }: AppHeaderProps) {
  const edition = useGameStore((store) => store.edition);
  const hasReturned = useGameStore(selectHasReturned);
  const { isGrowing } = useOpenDoors();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="space-y-2 border-2 border-tinta bg-jornal px-3 py-2">
      <div className={ROW_CLASS}>
        <p className="font-display text-2xl leading-none">
          Encantados
          {edition > 1 && (
            <span className="ml-2 align-middle font-sans text-sm font-bold">Edição {edition}</span>
          )}
        </p>
        {(!isGrowing || hasReturned) && <StageBadge />}
      </div>
      <div className={ROW_CLASS}>
        <ResourceBar />
        <div className="flex flex-wrap gap-2">
          {showTuning && <TuningButton />}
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
