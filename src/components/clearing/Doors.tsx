/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/Doors.tsx
 * O que faz: as quatro portas da clareira, desenhadas na cena. Porta em tom do papel está ali, sem
 * pressa. Porta em tinta, com um carimbo, tem algo a fazer: a novidade, o pacto pronto, o amuleto
 * para vestir, a Rebrota ou as Patacas que vieram da mata. Porta que ainda não nasceu aparece
 * fechada e não se clica: a lenha apagada, o broto, a porteira com a tábua. A Venda nem isso.
 *
 * Mapa:
 *   1. As quatro
 *   2. Uma porta
 *   3. Carimbo
 */

import { useEffect, useRef } from 'react';

import { getDoorPlace } from '../../store/onboardingSelectors';
import type { DoorId, PlaceId } from '../../store/onboardingSelectors';
import { selectBadges, selectIsJuazeiroRevealed } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { getPlaceArtName } from '../art/placeArt';
import { hasTripSinceVisit, useGuideProgress, useOpenDoors } from '../guide/guideProgress';
import { usePreferences } from '../settings/preferences';
import { PLACE_NAMES } from '../theme';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// A S   Q U A T R O

// Na ordem do Tab, e as novidades que levam a cada uma (src/store/onboardingSelectors.ts)
const PLACES: readonly { id: PlaceId; doors: readonly DoorId[]; className: string }[] = [
  { id: 'venda', doors: ['venda'], className: 'lg:left-[4.2%] lg:top-[23%]' },
  { id: 'juazeiro', doors: ['juazeiro'], className: 'lg:right-[4.6%] lg:top-[21%]' },
  {
    id: 'fogueira',
    doors: ['amuletos', 'fogueira', 'lacos'],
    className: 'lg:bottom-[11%] lg:left-[5%] xl:left-[8%]',
  },
  { id: 'porteira', doors: ['porteira'], className: 'lg:bottom-[11%] lg:right-[5%] xl:right-[8%]' },
];

const GRID_CLASS =
  'relative z-10 mt-4 grid grid-cols-2 items-end justify-items-center gap-x-2 gap-y-4 px-3 pb-6 ' +
  'lg:static lg:m-0 lg:block lg:p-0';

interface DoorsProps {
  cameFrom: PlaceId | null;
  onEnter: (place: PlaceId) => void;
}

export function Doors({ cameFrom, onEnter }: DoorsProps) {
  const { has } = useOpenDoors();
  const { opensAllDoors } = usePreferences();
  // Em jogo de antes, o juazeiro só acorda depois do primeiro muro
  const isTreeAwake = useGameStore(selectIsJuazeiroRevealed) || opensAllDoors;
  const isOpen = (id: PlaceId, doors: readonly DoorId[]) =>
    doors.some(has) && (id !== 'juazeiro' || isTreeAwake);

  return (
    <nav className={GRID_CLASS} aria-label="Lugares da clareira">
      {PLACES.map(({ id, doors, className }) =>
        isOpen(id, doors) ? (
          <Door
            key={id}
            id={id}
            className={className}
            hasFocus={cameFrom === id}
            onEnter={() => onEnter(id)}
          />
        ) : (
          <ClosedDoor key={id} id={id} className={className} />
        ),
      )}
    </nav>
  );
}


// =============================================================================
// =============================================================================
// U M A   P O R T A

const DOOR_CLASS =
  'relative w-32 lg:absolute lg:z-10 lg:w-44 xl:w-54 lg:[[data-texto=grande]_&]:w-40';

const NAME_CLASS =
  'relative -mt-2 border-2 border-tinta bg-jornal px-2.5 py-0.5 font-display text-lg ' +
  'leading-tight transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 ' +
  'group-hover:shadow-[4px_5px_0_var(--color-tinta)] group-active:translate-x-0 ' +
  'group-active:translate-y-0.5 group-active:shadow-none lg:text-xl';

const STAMP_CLASS =
  'stamp-in absolute -right-1 top-0 z-10 -rotate-6 bg-tinta px-2 py-0.5 font-bold text-jornal';

interface DoorProps {
  id: PlaceId;
  className: string;
  hasFocus: boolean;
  onEnter: () => void;
}

function Door({ id, className, hasFocus, onEnter }: DoorProps) {
  const stamp = useStamp(id);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (hasFocus) {
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, [hasFocus]);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`group flex cursor-pointer flex-col items-center ${DOOR_CLASS} ${className}`}
      onClick={onEnter}
    >
      <PlaceDrawing id={id} isCalling={stamp !== null} />
      <span className={NAME_CLASS}>{PLACE_NAMES[id]}</span>
      {stamp !== null && <span className={STAMP_CLASS}>{stamp}</span>}
    </button>
  );
}

// Está ali, e ainda não abriu. A Venda só existe quando dá para comprar.
function ClosedDoor({ id, className }: { id: PlaceId; className: string }) {
  if (id === 'venda') {
    return <div className="w-32 lg:hidden" aria-hidden="true" />; // guarda o canto dela na grade
  }
  return (
    <div className={`pointer-events-none ${DOOR_CLASS} ${className}`} aria-hidden="true">
      <PlaceDrawing id={id} isCalling={false} isClosed />
    </div>
  );
}

interface PlaceDrawingProps {
  id: PlaceId;
  isCalling: boolean; // em tinta. Senão, em tom do papel
  isClosed?: boolean;
}

export function PlaceDrawing({ id, isCalling, isClosed = false }: PlaceDrawingProps) {
  const inkClass = isCalling
    ? 'text-tinta [--sobra:var(--sobra-cena)]'
    : 'text-[var(--lugar)] [--sobra:transparent]';
  return (
    <Drawing
      name={getPlaceArtName(id, isClosed)}
      className={`block h-auto w-full overflow-visible [--papel:var(--cena)] ${inkClass}`}
    />
  );
}


// =============================================================================
// =============================================================================
// C A R I M B O

// O que há para fazer ali, numa palavra. Null: nada. Carimbo que vive aceso deixa de chamar.
function useStamp(id: PlaceId): string | null {
  const badges = useGameStore(selectBadges);
  const trips = useGameStore((store) => store.expeditionLog.length);
  const { isGrowing } = useOpenDoors();
  const { opened, seen, seenPacts } = useGuideProgress();
  // Também quando nasce algo dentro de um lugar que já existe, como o preparo na Porteira
  const isNew = opened.some((door) => getDoorPlace(door) === id && !seen.includes(door));

  if (isGrowing && isNew) {
    return 'Novo';
  }
  switch (id) {
    case 'venda':
      return badges.buyableUpgrades > 0 && hasTripSinceVisit(id, trips) ? 'Gastar' : null;
    case 'fogueira':
      if (badges.sealablePactIds.some((pactId) => !seenPacts.includes(pactId))) {
        return 'Pacto';
      }
      return badges.wearableAmulets > 0 ? 'Vestir' : null;
    case 'juazeiro':
      if (badges.isRebrotaWorth) {
        return 'Rebrotar';
      }
      return badges.canGrowTree ? 'Fincar' : null;
    case 'porteira':
      return null;
  }
}
