/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useLastFind.ts
 * O que faz: guarda a última coisa que aconteceu na luta, para a linha do pé da clareira
 * (src/components/clearing/LastFind.tsx). Derrota de visagem comum não conta.
 */

import { useState } from 'react';

import type { LogEntry, LogEntryKind } from '../../store/eventViews';
import { useCombatFeed } from './useCombatFeed';

// =============================================================================
// =============================================================================
// Ú L T I M O   A C H A D O

export type FindKind = Exclude<LogEntryKind, 'kills'>;

export type Find = LogEntry & { kind: FindKind };

const isFind = (entry: LogEntry): entry is Find => entry.kind !== 'kills';

// Guarda o último achado. Chame onde a luta é sempre ouvida, também com a pessoa num lugar.
export function useLastFind(): Find | null {
  const [find, setFind] = useState<Find | null>(null);

  useCombatFeed((feed) => {
    const latest = feed.entries.filter(isFind).at(-1);
    if (latest !== undefined) {
      setFind(latest);
    }
  });
  return find;
}
