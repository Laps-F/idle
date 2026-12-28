/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/guide/GuidePaper.tsx
 * O que faz: o papel que apresenta cada lugar novo, com uma frase curta: no pé da clareira ou,
 * dentro de um lugar, na faixa da luta. A frase (useGuide.ts) fica até a pessoa abrir o lugar. Se
 * a novidade nasce com ela já dentro, fica alguns segundos. Em jogo de antes, ou com "Abrir todos
 * os lugares", não aparece nada.
 */

import type { DoorPlace } from '../../store/onboardingSelectors';
import { useGuidePhrase } from './useGuide';

// =============================================================================
// =============================================================================
// P A P E L

const PAPER_CLASS =
  'pointer-events-none z-20 border-4 border-tinta bg-jornal px-4 py-2 text-center text-lg ' +
  'font-bold leading-snug shadow-[-6px_5px_0_var(--color-tinta)]';

// Na clareira, no pé do meio. Em tela estreita, logo abaixo do alto: embaixo ficam os lugares
const CLEARING_CLASS =
  `${PAPER_CLASS} mx-3 my-3 lg:absolute lg:bottom-4 lg:left-1/2 lg:m-0 lg:w-max ` +
  'lg:max-w-[calc(100%-2rem)] lg:-translate-x-1/2';

// Dentro de um lugar, na faixa do pé ou, na Porteira, que não tem faixa, embaixo do nome
const PLACE_CLASS =
  'pointer-events-none border-2 border-tinta bg-jornal px-3 py-1.5 text-center font-bold ' +
  'leading-snug text-tinta';

interface GuidePaperProps {
  place: DoorPlace; // onde a pessoa está agora: o que está ali ela está vendo
}

/**
 * A frase da porta mais nova que a pessoa ainda não abriu, ou a do começo.
 *
 * @param place Onde a pessoa está.
 */
export function GuidePaper({ place }: GuidePaperProps) {
  const phrase = useGuidePhrase(place);

  return phrase === null ? null : (
    <p className={place === 'clareira' ? CLEARING_CLASS : PLACE_CLASS} role="status">
      {phrase}
    </p>
  );
}
