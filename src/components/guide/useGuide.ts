/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/guide/useGuide.ts
 * O que faz: o guia de quem começa. Escolhe a frase de agora e abre as portas, uma por vez e com
 * respiro entre elas (pickNextDoor, em src/store/onboardingSelectors.ts). Com uma janela aberta,
 * nada nasce: a frase passaria escondida.
 *
 * Mapa:
 *   1. Frase de agora
 *   2. Relógio das portas
 */

import { useEffect } from 'react';

import {
  getCurrentPhrase,
  getDoorPlace,
  pickNextDoor,
  selectFirstPhrase,
  selectHasReturned,
  selectReadyDoors,
  selectShopPhrase,
} from '../../store/onboardingSelectors';
import type { DoorId, DoorPlace } from '../../store/onboardingSelectors';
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
// F R A S E   D E   A G O R A

// A da porta mais nova que a pessoa ainda não abriu, ou a do começo. Null: nada a dizer
export function useGuidePhrase(place: DoorPlace): string | null {
  const { isGrowing } = useOpenDoors();
  const { opened, seen } = useGuideProgress();
  const phrase = useGameStore((store) => {
    const current = getCurrentPhrase({ opened, seen }, store, place);
    if (current !== null) {
      return current;
    }
    if (place === 'venda') {
      return selectShopPhrase(store);
    }
    return opened.length === 0 ? selectFirstPhrase(store) : null;
  });
  return isGrowing ? phrase : null;
}


// =============================================================================
// =============================================================================
// R E L Ó G I O   D A S   P O R T A S

const CHECK_EVERY_MS = 250;
const READING_SECONDS = 6; // quanto a frase fica quando a pessoa já estava no lugar
const MS_PER_SECOND = 1000;

// Onde a pessoa está, e desde quando
let shown: { place: DoorPlace; since: number } = { place: 'clareira', since: 0 };

// Abre as portas na hora de cada uma. Montado uma vez, vale na clareira e nos lugares.
export function useDoorClock(place: DoorPlace): void {
  const { isGrowing } = useOpenDoors();

  useEffect(() => {
    if (!isGrowing) {
      return undefined;
    }
    shown = { place, since: performance.now() };
    markSeen(performance.now());
    const check = () => checkDoors(performance.now());
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [isGrowing, place]);
}

// Se a pessoa entrou no lugar depois que a porta nasceu, já viu. Se já estava nele, precisa ler.
function isSeenNow(id: DoorId, now: number): boolean {
  const bornAt = pace.openedAt.get(id) ?? -Infinity;
  const hadTimeToRead = now - bornAt >= READING_SECONDS * MS_PER_SECOND;
  return getDoorPlace(id) === shown.place && (shown.since > bornAt || hadTimeToRead);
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
  // Dentro de um lugar só nasce o que é dele: ninguém lê sobre uma porta que não está vendo
  if (next === null || (shown.place !== 'clareira' && getDoorPlace(next) !== shown.place)) {
    return;
  }
  pace.openedAt.set(next, now);
  pace.tripsAtLast = trips;
  openDoor(next);
}
