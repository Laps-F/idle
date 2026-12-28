/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/guide/GuidePaper.tsx
 * O que faz: o papel no pé da tela que apresenta cada lugar novo, com uma frase curta, sempre no
 * mesmo canto. Também é quem abre as portas, uma por vez e com respiro entre elas (pickNextDoor, em
 * src/store/onboardingSelectors.ts). Com uma janela aberta, nada nasce: a frase passaria escondida.
 *
 * A frase fica até a pessoa abrir o lugar. Se a novidade nasce com ela já dentro, a frase fica
 * alguns segundos.
 * Em jogo de antes, ou com "Abrir todos os lugares", não aparece nada.
 *
 * Mapa:
 *   1. Papel
 *   2. Relógio das portas
 */

import { useEffect } from 'react';

import {
  getCurrentPhrase,
  getDoorTab,
  pickNextDoor,
  selectFirstPhrase,
  selectHasReturned,
  selectReadyDoors,
} from '../../store/onboardingSelectors';
import type { DoorId } from '../../store/onboardingSelectors';
import { useGameStore } from '../../store/useGameStore';
import {
  getGuideProgress,
  openDoor,
  pace,
  seeDoors,
  useGuideProgress,
  useOpenDoors,
} from './guideProgress';

// =============================================================================
// =============================================================================
// P A P E L

const PAPER_CLASS =
  'pointer-events-none fixed inset-x-3 bottom-3 z-30 mx-auto w-fit max-w-xl border-4 ' +
  'border-tinta bg-jornal px-4 py-2 text-center text-base font-bold';

interface GuidePaperProps {
  shownTabs: readonly string[]; // abas abertas agora: o que está nelas a pessoa está vendo
}

// A frase da porta mais nova que a pessoa ainda não abriu, ou a do começo
export function GuidePaper({ shownTabs }: GuidePaperProps) {
  const { isGrowing } = useOpenDoors();
  const { opened, seen } = useGuideProgress();
  const phrase = useGameStore((store) =>
    opened.length === 0 ? selectFirstPhrase(store) : getCurrentPhrase({ opened, seen }, store),
  );
  useDoorClock(isGrowing, shownTabs);

  if (!isGrowing || phrase === null) {
    return null;
  }
  return (
    <p className={PAPER_CLASS} role="status">
      {phrase}
    </p>
  );
}


// =============================================================================
// =============================================================================
// R E L Ó G I O   D A S   P O R T A S

const CHECK_EVERY_MS = 250;
const READING_SECONDS = 6; // quanto a frase fica quando a pessoa já estava no lugar
const MS_PER_SECOND = 1000;

// Desde quando cada aba está aberta. Só as que estão à vista.
const shownSince = new Map<string, number>();

function useDoorClock(isGrowing: boolean, shownTabs: readonly string[]): void {
  const tabsKey = shownTabs.join('|');

  useEffect(() => {
    if (!isGrowing) {
      return undefined;
    }
    trackTabs(tabsKey === '' ? [] : tabsKey.split('|'), performance.now());
    markSeen(performance.now());
    // Porta nova nunca nasce na hora: a tela acabou de abrir, e as abas ainda não disseram qual
    // está à vista
    const check = () => checkDoors(performance.now());
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [isGrowing, tabsKey]);
}

function trackTabs(shownTabs: readonly string[], now: number): void {
  for (const tab of [...shownSince.keys()].filter((tab) => !shownTabs.includes(tab))) {
    shownSince.delete(tab);
  }
  for (const tab of shownTabs.filter((tab) => !shownSince.has(tab))) {
    shownSince.set(tab, now);
  }
}

// Se a pessoa abriu a aba depois que a porta nasceu, já viu. Se já estava nela, precisa ler.
function isSeenNow(id: DoorId, now: number): boolean {
  const since = shownSince.get(getDoorTab(id));
  const bornAt = pace.openedAt.get(id) ?? -Infinity;
  return since !== undefined && (since > bornAt || now - bornAt >= READING_SECONDS * MS_PER_SECOND);
}

function markSeen(now: number): void {
  seeDoors(getGuideProgress().opened.filter((id) => isSeenNow(id, now)));
}

// Marca o que a pessoa já viu e abre a próxima porta, se for a hora
function checkDoors(now: number): void {
  if (document.querySelector('[aria-modal=true]') !== null) {
    return;
  }

  const snapshot = useGameStore.getState();
  const trips = snapshot.expeditionLog.length;
  const getAge = (id: DoorId) => (now - (pace.openedAt.get(id) ?? -Infinity)) / MS_PER_SECOND;

  markSeen(now);

  const next = pickNextDoor(selectReadyDoors(snapshot), getGuideProgress(), {
    hasReturned: selectHasReturned(snapshot),
    getAge,
    isNewTrip: trips > pace.tripsAtLast,
  });
  if (next === null) {
    return;
  }
  pace.openedAt.set(next, now);
  pace.tripsAtLast = trips;
  openDoor(next);
}
