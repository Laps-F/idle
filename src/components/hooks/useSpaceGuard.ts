/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useSpaceGuard.ts
 * O que faz: segura o espaço em cima de um botão que acabou de aparecer. Na mata o espaço é o golpe
 * especial: quem vinha batendo com ele fecharia os detalhes, ou escolheria a primeira bênção sem
 * ler. Ele só aperta depois de solto e de um instante. Enter e clique valem sempre.
 */

import { useEffect } from 'react';

// =============================================================================
// =============================================================================
// E S P A Ç O   S E G U R O

const SPACE_KEY = 'Space';
const HOLD_MS = 600;

// Liga enquanto o componente estiver na tela
export function useSpaceGuard(): void {
  useEffect(() => {
    const openedAt = performance.now();
    let isAllowed = false; // a batida de agora começou depois de tudo isso

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.code !== SPACE_KEY) {
        return;
      }
      if (!event.repeat) {
        isAllowed = performance.now() - openedAt >= HOLD_MS;
      }
      if (!isAllowed) {
        event.preventDefault();
      }
    };
    // O navegador aperta o botão quando a tecla sobe
    const handleKeyUp = (event: KeyboardEvent): void => {
      if (event.code === SPACE_KEY && !isAllowed) {
        event.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
    };
  }, []);
}
