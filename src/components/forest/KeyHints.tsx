/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/KeyHints.tsx
 * O que faz: a caixa translúcida dos controles, embaixo à direita, e as mesmas teclas em linha, no
 * pé dos detalhes. A caixa não pausa, não pede clique e some sozinha: quem decide é keyLessons.ts.
 *
 * Mapa:
 *   1. Caixa
 *   2. Teclas de cada ação
 */

import type { LessonId } from './keyLessons';
import type { KeyHintsView } from './useKeyHints';

// =============================================================================
// =============================================================================
// C A I X A

export function KeyHints({ view, teamSize }: { view: KeyHintsView; teamSize: number }) {
  if (view.isBusy || view.slots.every((id) => id === null)) {
    return null;
  }
  return (
    <ul className="mata-teclas" aria-label="Controles" data-abre-caminho data-peca>
      {view.slots.map((id, slot) => (
        // A vaga vazia continua ali: as outras linhas não pulam
        <li key={slot} aria-hidden={id === null || undefined}>
          {id !== null && (
            <div key={id} className="mata-tira">
              <KeyLine id={id} teamSize={teamSize} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}


// =============================================================================
// =============================================================================
// T E C L A S   D E   C A D A   A Ç Ã O

const NAMES: Record<LessonId, string> = {
  move: 'Andar',
  special: 'Golpe especial',
  details: 'Detalhes',
  swap: 'Trocar',
};

export function KeyLine({ id, teamSize }: { id: LessonId; teamSize: number }) {
  return (
    <>
      <span>{NAMES[id]}</span>
      <span className="mata-grupo">
        {listKeys(id, teamSize).map((key) => (
          <kbd key={key} className="mata-tecla">
            {key}
          </kbd>
        ))}
        {id === 'move' && <Arrows />}
      </span>
    </>
  );
}

function listKeys(id: LessonId, teamSize: number): string[] {
  switch (id) {
    case 'move':
      return ['W', 'A', 'S', 'D'];
    case 'special':
      return ['Espaço'];
    case 'details':
      return ['P'];
    case 'swap':
      return Array.from({ length: teamSize }, (_, index) => String(index + 1));
  }
}

const ARROWS =
  'M30 2 L41 17 L19 17 Z M30 58 L41 43 L19 43 Z M2 30 L17 19 L17 41 Z M58 30 L43 19 L43 41 Z';

function Arrows() {
  return (
    <svg className="mata-setas" viewBox="0 0 60 60" role="img" aria-label="ou setas">
      <path d={ARROWS} />
    </svg>
  );
}
