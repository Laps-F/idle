/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/cover/StarterScreen.tsx
 * O que faz: a escolha de quem começa, em tela cheia, logo depois da capa de um jogo novo. As três
 * figuras têm o mesmo tamanho. A quadra é só a de quem está escolhido: as três juntas seriam umas
 * 70 palavras na primeira escolha do jogo. Esc volta para a capa.
 *
 * Até 28/12/2026 era uma janela por cima da clareira (StarterModal.tsx).
 */

import { useEffect, useState } from 'react';

import { selectStarterOptions } from '../../store/selectors';
import type { StarterOptionView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { getCoverFigure } from '../art/coverFigures';
import { startGuide } from '../guide/guideProgress';
import { ENCANTADO_STYLES } from '../theme';
import { Button } from '../ui/Button';

// =============================================================================
// =============================================================================
// E S C O L H A

const SCREEN_CLASS =
  'mx-auto flex min-h-dvh max-w-7xl flex-col gap-3 bg-pardo p-3 text-center sm:gap-5 sm:p-6 ' +
  'sm:h-dvh sm:min-h-[36rem]';

interface StarterScreenProps {
  onBack: () => void;
  onChosen: () => void;
}

export function StarterScreen({ onBack, onChosen }: StarterScreenProps) {
  const starters = useGameStore(selectStarterOptions);
  const chooseStarter = useGameStore((store) => store.chooseStarter);
  const [chosenId, setChosenId] = useState(starters[0]?.id ?? '');
  const chosen = starters.find(({ id }) => id === chosenId);
  useEscape(onBack);

  // A partir daqui, os lugares deste jogo nascem um a um
  const handleStart = (): void => {
    startGuide();
    chooseStarter(chosenId);
    onChosen();
  };

  return (
    <main className={SCREEN_CLASS}>
      <h1 className="font-display text-2xl leading-tight sm:text-4xl">Quem começa com você?</h1>
      <ul className="grid min-h-0 flex-1 gap-2 sm:grid-cols-3 sm:gap-6">
        {starters.map((starter, index) => (
          <StarterCard
            key={starter.id}
            starter={starter}
            isChosen={starter.id === chosenId}
            isFirst={index === 0}
            onChoose={() => setChosenId(starter.id)}
          />
        ))}
      </ul>
      {chosen !== undefined && (
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-12">
          <p className="min-h-24 whitespace-pre-line text-left leading-snug">{chosen.verse}</p>
          <Button
            variant="solid"
            className="font-display px-8! py-4! text-xl! font-normal! sm:text-2xl!"
            onClick={handleStart}
          >
            Começar com {chosen.name}
          </Button>
        </div>
      )}
    </main>
  );
}

function useEscape(onEscape: () => void): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onEscape();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEscape]);
}


// =============================================================================
// =============================================================================
// C A R T A   D E   U M   E N C A N T A D O

// Em tela larga, a figura em cima do nome. Em tela estreita, ao lado.
const CARD_CLASS =
  'grid h-full min-h-0 w-full grid-cols-[7rem_1fr] items-center gap-x-3 border-4 ' +
  'border-tinta p-2 text-left sm:grid-cols-1 sm:grid-rows-[minmax(0,1fr)_auto] sm:p-4 ' +
  'sm:text-center';
const CHOSEN_CARD_CLASS = `${CARD_CLASS} bg-[#a9d3a0] text-[#a9d3a0] ring-4 ring-tinta`;
const OTHER_CARD_CLASS = `${CARD_CLASS} bg-[#bdd3ad] text-[#bdd3ad]`;

interface StarterCardProps {
  starter: StarterOptionView;
  isChosen: boolean;
  isFirst: boolean; // recebe o foco ao abrir a tela
  onChoose: () => void;
}

// A cor do texto da carta é a do papel, que os cortes da figura usam. As palavras voltam à tinta.
function StarterCard({ starter, isChosen, isFirst, onChoose }: StarterCardProps) {
  return (
    <li className="min-h-0">
      <button
        type="button"
        aria-pressed={isChosen}
        autoFocus={isFirst}
        className={isChosen ? CHOSEN_CARD_CLASS : OTHER_CARD_CLASS}
        onClick={onChoose}
      >
        <svg
          viewBox="-12 -12 144 144"
          aria-hidden="true"
          className="mx-auto h-28 min-h-0 w-full sm:h-full"
          dangerouslySetInnerHTML={{ __html: getCoverFigure(starter.id) }}
        />
        <span className="text-tinta">
          <span className="block font-display text-xl leading-tight sm:text-3xl">
            {starter.name}
          </span>
          <span className="block font-bold">{ENCANTADO_STYLES[starter.id]}</span>
        </span>
      </button>
    </li>
  );
}
