/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useFocusInside.ts
 * O que faz: prende o Tab dentro de uma janela aberta. O que está atrás dela não recebe foco.
 */

import { useEffect } from 'react';
import type { RefObject } from 'react';

// =============================================================================
// =============================================================================
// F O C O   D E N T R O   D A   J A N E L A

const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea, summary, a[href]';

// Tab no último volta ao primeiro, e Shift+Tab no primeiro vai ao último
export function useFocusInside(panelRef: RefObject<HTMLDivElement | null>): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const panel = panelRef.current;
      const isOnTop = [...document.querySelectorAll('[aria-modal=true]')].at(-1) === panel;

      if (event.key !== 'Tab' || panel === null || !isOnTop) {
        return;
      }

      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const active = document.activeElement;
      const edge = event.shiftKey ? items[0] : items.at(-1);
      const isOutside = !panel.contains(active) || active === panel;

      if (items.length === 0) {
        event.preventDefault();
      } else if (active === edge || isOutside) {
        event.preventDefault();
        (event.shiftKey ? items.at(-1) : items[0])?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [panelRef]);
}
