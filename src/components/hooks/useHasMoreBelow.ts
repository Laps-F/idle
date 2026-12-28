/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useHasMoreBelow.ts
 * O que faz: diz se uma lista que rola por dentro ainda tem coisa embaixo do que aparece.
 */

import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

// =============================================================================
// =============================================================================
// H Á   M A I S   E M B A I X O

const TOLERANCE_PX = 8; // o fim da lista quase nunca cai no pixel certo

/**
 * @param listRef A lista que rola.
 * @param count Quantas coisas há nela. Mudou: mede de novo.
 * @returns true enquanto houver o que ver embaixo.
 */
export function useHasMoreBelow(listRef: RefObject<HTMLElement | null>, count: number): boolean {
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (list === null) {
      return undefined;
    }

    const measure = (): void =>
      setHasMore(list.scrollHeight - list.scrollTop - list.clientHeight > TOLERANCE_PX);
    measure();
    list.addEventListener('scroll', measure);
    window.addEventListener('resize', measure);
    return () => {
      list.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [listRef, count]);

  return hasMore;
}
