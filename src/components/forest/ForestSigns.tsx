/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/ForestSigns.tsx
 * O que faz: os sinais por cima do mapa, sem moldura e sem palavra: o corpo de quem está em campo
 * embaixo à esquerda, o tempo no alto, a pausa à direita e, nas primeiras partidas, as teclas. A
 * triagem do que fica à vista é a de docs/direcao-arte/01d-mata.md. O resto mora nos detalhes.
 */

import { selectForestSigns } from '../../store/signSelectors';
import { useGameStore } from '../../store/useGameStore';
import type { ForestView } from '../expedition/forestBorder';
import { BagNews } from './BagNews';
import { BodySigns } from './BodySigns';
import { ClockSigns } from './ClockSigns';
import { KeyHints } from './KeyHints';
import { useGiveWay } from './useGiveWay';
import type { KeyHintsView } from './useKeyHints';

// =============================================================================
// =============================================================================
// S I N A I S

interface ForestSignsProps {
  view: ForestView; // onde o mapa está na janela
  hints: KeyHintsView;
  onOpenDetails: () => void;
}

export function ForestSigns({ view, hints, onOpenDetails }: ForestSignsProps) {
  const signs = useGameStore(selectForestSigns);
  const signsRef = useGiveWay(view);

  if (signs === null) {
    return null;
  }
  const standing = signs.team.filter(({ isDown }) => !isDown).length;
  return (
    <div ref={signsRef} className="mata-sinais">
      <BodySigns signs={signs} />
      <ClockSigns clock={signs.clock} />
      <BagNews />
      <PauseButton onClick={onOpenDetails} />
      <KeyHints view={hints} teamSize={Math.max(standing, signs.team.length)} />
    </div>
  );
}

// A saída de quem usa o mouse. O foco não fica nele: na mata, as teclas são do jogo.
function PauseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="mata-pausa"
      aria-label="Pausar e ver os detalhes"
      aria-haspopup="dialog"
      onClick={onClick}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M4 10 L95 3 L99 90 L7 98 Z" fill="var(--color-jornal)" />
        <path
          d="M8 14 L91 8 L95 86 L11 93 Z"
          fill="var(--color-jornal)"
          stroke="currentColor"
          strokeWidth="8"
        />
        <path d="M34 30 L46 29 L47 72 L35 73 Z M57 28 L69 27 L70 71 L58 72 Z" fill="currentColor" />
      </svg>
    </button>
  );
}
