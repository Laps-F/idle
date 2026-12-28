/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/Clearing.tsx
 * O que faz: a cena da clareira. A paisagem ocupa a tela toda, a luta fica no meio e as quatro
 * portas em volta, no próprio desenho. Em tela estreita, a luta fica em cima e as portas viram uma
 * grade de figuras embaixo.
 */

import type { PlaceId } from '../../store/onboardingSelectors';
import { GuidePaper } from '../guide/GuidePaper';
import { useGuidePhrase } from '../guide/useGuide';
import type { Find } from '../hooks/useLastFind';
import { Battle } from './Battle';
import { Doors } from './Doors';
import { Landscape } from './Landscape';
import { LastFind } from './LastFind';
import { TopBar } from './TopBar';

// =============================================================================
// =============================================================================
// C E N A

const SCENE_CLASS =
  'relative flex min-h-dvh flex-col overflow-hidden bg-[var(--cena)] lg:block lg:h-dvh ' +
  'lg:min-h-[37.5rem]';

interface ClearingProps {
  cameFrom: PlaceId | null; // de que lugar a pessoa voltou: o foco vai para a porta dele
  lastFind: Find | null;
  onEnter: (place: PlaceId) => void;
  onShowCover?: () => void;
}

export function Clearing({ cameFrom, lastFind, onEnter, onShowCover }: ClearingProps) {
  const hasPhrase = useGuidePhrase('clareira') !== null;

  return (
    <main className={SCENE_CLASS}>
      <Landscape />
      <TopBar onShowCover={onShowCover} />
      {hasPhrase && <GuidePaper place="clareira" />}
      <Battle />
      <Doors cameFrom={cameFrom} onEnter={onEnter} />
      {!hasPhrase && <LastFind find={lastFind} />}
    </main>
  );
}
