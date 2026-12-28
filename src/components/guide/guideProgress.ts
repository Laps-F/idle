/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/guide/guideProgress.ts
 * O que faz: lembra, no navegador, se este jogo começou com os lugares nascendo um a um, quais já
 * nasceram e quais a pessoa já abriu. A regra de quem nasce quando é de
 * src/store/onboardingSelectors.ts.
 *
 * Jogo de antes: a marca (isGuided) só é gravada quando alguém escolhe quem começa. Se há jogo e
 * não há marca, ele é antigo ou veio de outro computador, e abre com tudo, sem frase.
 *
 * Lugar que nasceu não fecha mais, nem na Rebrota. Só "Apagar tudo" e trazer outro jogo zeram.
 *
 * Mapa:
 *   1. O que é lembrado
 *   2. Começar, zerar e andar
 *   3. Para os componentes
 */

import { useSyncExternalStore } from 'react';

import { isDoorId } from '../../store/onboardingSelectors';
import type { DoorId, DoorProgress, PlaceId } from '../../store/onboardingSelectors';
import { getPreferences, readStored, usePreferences, writeStored } from '../settings/preferences';

// =============================================================================
// =============================================================================
// O   Q U E   É   L E M B R A D O

export interface GuideProgress extends DoorProgress {
  isGuided: boolean; // os lugares deste jogo nascem um a um
  seenPacts: readonly string[]; // os pactos que a pessoa já viu que dá para fechar
}

const STORAGE_KEY = 'encantados-guia';
const NOT_GUIDED: GuideProgress = { isGuided: false, opened: [], seen: [], seenPacts: [] };

// O ritmo das novidades, só desta página. Depois de recarregar não se sabe, e ninguém espera.
export const pace = {
  openedAt: new Map<DoorId, number>(), // quando cada porta nasceu
  tripsAtLast: 0, // quantas expedições já tinham terminado quando a última nasceu
};

let progress = readProgress();
const listeners = new Set<() => void>();

function readProgress(): GuideProgress {
  const raw = readStored(STORAGE_KEY);
  return {
    isGuided: raw.isGuided === true,
    opened: readDoors(raw.opened),
    seen: readDoors(raw.seen),
    seenPacts: readNames(raw.seenPacts),
  };
}

function readDoors(value: unknown): DoorId[] {
  return Array.isArray(value) ? [...new Set(value.filter(isDoorId))] : [];
}

function readNames(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((name) => typeof name === 'string') : [];
}

function write(next: GuideProgress): void {
  progress = next;
  writeStored(STORAGE_KEY, next);
  listeners.forEach((listener) => listener());
}


// =============================================================================
// =============================================================================
// C O M E Ç A R ,   Z E R A R   E   A N D A R

// Jogo novo: só a luta, e o resto nasce aos poucos
export function startGuide(): void {
  clearPace();
  write({ ...NOT_GUIDED, isGuided: true });
}

// Jogo apagado ou trazido de fora
export function clearGuide(): void {
  clearPace();
  write(NOT_GUIDED);
}

function clearPace(): void {
  pace.openedAt.clear();
  visits.clear();
  pace.tripsAtLast = 0;
}

// A porta nasceu
export function openDoor(id: DoorId): void {
  if (!progress.opened.includes(id)) {
    write({ ...progress, opened: [...progress.opened, id] });
  }
}

// A pessoa viu estas portas
export function seeDoors(ids: readonly DoorId[]): void {
  const fresh = ids.filter((id) => !progress.seen.includes(id));
  if (fresh.length > 0) {
    write({ ...progress, seen: [...progress.seen, ...fresh] });
  }
}

// A pessoa viu, na Fogueira, que dá para trazer estes. O carimbo "Pacto" só volta com alguém novo.
export function seePacts(ids: readonly string[]): void {
  const fresh = ids.filter((id) => !progress.seenPacts.includes(id));
  if (fresh.length > 0) {
    write({ ...progress, seenPacts: [...progress.seenPacts, ...fresh] });
  }
}

// Quantas expedições já tinham terminado na última visita a cada lugar, nesta página. Serve ao
// carimbo "Gastar" da Venda: ele chama quem voltou da mata, e não fica aceso para sempre.
const visits = new Map<PlaceId, number>();

export function visitPlace(place: PlaceId, trips: number): void {
  visits.set(place, trips);
}

// Se houve expedição desde a última visita. Sem visita nesta página, não se sabe: não chama.
export function hasTripSinceVisit(place: PlaceId, trips: number): boolean {
  return trips > (visits.get(place) ?? trips);
}

export function getGuideProgress(): GuideProgress {
  return progress;
}


// =============================================================================
// =============================================================================
// P A R A   O S   C O M P O N E N T E S

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useGuideProgress(): GuideProgress {
  return useSyncExternalStore(subscribe, getGuideProgress);
}

export interface OpenDoors {
  isGrowing: boolean; // os lugares ainda nascem um a um. false: tudo aberto
  has: (id: DoorId) => boolean;
}

// O que mostrar agora. Em jogo de antes, ou com "Abrir todos os lugares", tudo.
export function useOpenDoors(): OpenDoors {
  const { isGuided, opened } = useGuideProgress();
  const { opensAllDoors } = usePreferences();
  const isGrowing = isGuided && !opensAllDoors;
  return { isGrowing, has: (id) => !isGrowing || opened.includes(id) };
}

// O mesmo, fora do React
export function isGuideGrowing(): boolean {
  return progress.isGuided && !getPreferences().opensAllDoors;
}
