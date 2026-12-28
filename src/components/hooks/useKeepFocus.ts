/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useKeepFocus.ts
 * O que faz: não deixa o foco do teclado cair no nada. Muito botão some ao ser apertado: "Abrir"
 * troca a página pelo baú, "Vestir em" tira o amuleto do barbante. Quando o botão em foco sai da
 * tela, o foco vai para a próxima coisa a fazer no mesmo lugar.
 */

import { useEffect } from 'react';
import type { RefObject } from 'react';

// =============================================================================
// =============================================================================
// F O C O   Q U E   N Ã O   S E   P E R D E

// Do mais certo para o mais geral: o que a tela pediu, a ação principal, o primeiro botão
const NEXT_TARGETS = ['[data-refocus]', '[data-autofocus]', 'button'];

/**
 * @param areaRef Onde os botões somem e aparecem. Enquanto ela estiver na tela, o foco fica nela.
 */
export function useKeepFocus(areaRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const area = areaRef.current;
    if (area === null) {
      return undefined;
    }

    let last: Element | null = null; // o último que teve o foco aqui dentro
    const remember = (event: FocusEvent): void => {
      last = event.target as Element;
    };
    const observer = new MutationObserver(() => {
      const isLost = last !== null && !last.isConnected;
      if (isLost && (document.activeElement ?? document.body) === document.body) {
        last = null;
        findNext(area)?.focus({ preventScroll: true });
      }
    });

    area.addEventListener('focusin', remember);
    observer.observe(area, { childList: true, subtree: true });
    return () => {
      area.removeEventListener('focusin', remember);
      observer.disconnect();
    };
  }, [areaRef]);
}

function findNext(area: HTMLElement): HTMLElement | null {
  for (const target of NEXT_TARGETS) {
    const element = area.querySelector<HTMLElement>(`${target}:not(:disabled)`);
    if (element !== null) {
      return element;
    }
  }
  return null;
}
