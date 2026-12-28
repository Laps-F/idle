/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useStoreRead.ts
 * O que faz: leva um número da store direto a um elemento, a cada passo, sem redesenhar o
 * componente. É o mesmo caminho de useStoreMeter.ts, para o que não é barra: o sol que anda no
 * cordel e a medalha que enche.
 */

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

import type { GameSnapshot } from '../../store/types';
import { useGameStore } from '../../store/useGameStore';

// =============================================================================
// =============================================================================
// N Ú M E R O   Q U E   M E X E   N U M   E L E M E N T O

/**
 * @param read Lê o número da store. Precisa ser uma função estável, como "write".
 * @param write Muda o elemento. Só é chamada quando o número muda.
 * @returns Ref para o elemento.
 */
export function useStoreRead<Node extends Element>(
  read: (snapshot: GameSnapshot) => number,
  write: (node: Node, value: number) => void,
): RefObject<Node | null> {
  const nodeRef = useRef<Node | null>(null);

  useEffect(() => {
    let previous = Number.NaN;
    const apply = (snapshot: GameSnapshot): void => {
      const value = read(snapshot);
      if (nodeRef.current !== null && value !== previous) {
        write(nodeRef.current, value);
        previous = value;
      }
    };
    apply(useGameStore.getState());
    return useGameStore.subscribe(apply);
  }, [read, write]);

  return nodeRef;
}
