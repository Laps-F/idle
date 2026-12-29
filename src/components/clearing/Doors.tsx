/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/Doors.tsx
 * O que faz: as quatro portas da clareira, desenhadas na cena. A que ainda não nasceu é chão: a
 * lenha apagada, o broto, a porteira com a tábua, no tom do mato, e não se clica. A Venda nem isso.
 * A aberta é uma peça de papel claro com contorno de tinta e sombra dura: lê-se como coisa solta,
 * que se aperta, sem precisar do mouse. A que chama é de tinta, num recorte amarelo, com o carimbo
 * do que há para fazer. Só uma chama por vez: se há mais novidades, as outras ficam em papel, com o
 * carimbo (docs/direcao-arte/01d-mata.md, seção 5).
 *
 * Mapa:
 *   1. As quatro
 *   2. Uma porta
 *   3. Desenho de um lugar
 *   4. Carimbos
 */

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

import { getDoorPlace, getNewestPlace } from '../../store/onboardingSelectors';
import type { DoorId, PlaceId } from '../../store/onboardingSelectors';
import { selectBadges, selectIsJuazeiroRevealed } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { getDrawing, getDrawingEdge, getPlaceArtName } from '../art/placeArt';
import { hasTripSinceVisit, useGuideProgress, useOpenDoors } from '../guide/guideProgress';
import { usePreferences } from '../settings/preferences';
import { PLACE_NAMES } from '../theme';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// A S   Q U A T R O

// As novidades que levam a cada porta estão em src/store/onboardingSelectors.ts
interface PlaceDoor {
  id: PlaceId;
  doors: readonly DoorId[];
  className: string; // onde ela fica na cena
}

// Na ordem do Tab
const PLACES: readonly PlaceDoor[] = [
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
  const isOpen = ({ id, doors }: PlaceDoor) =>
    doors.some(has) && (id !== 'juazeiro' || isTreeAwake);

  const stamps = useStamps();
  const progress = useGuideProgress();
  const newest = useGameStore((snapshot) => getNewestPlace(progress, snapshot));
  const callingId = findCalling(stamps, newest, isOpen);
  const listRef = useRef<HTMLElement | null>(null);
  useFocusAfterTrip(listRef, callingId);

  return (
    <nav ref={listRef} className={GRID_CLASS} aria-label="Lugares da clareira">
      {PLACES.map((place) => {
        const { id, className } = place;
        return isOpen(place) ? (
          <Door
            key={id}
            id={id}
            className={className}
            stamp={stamps[id]}
            isCalling={id === callingId}
            hasFocus={cameFrom === id}
            onEnter={() => onEnter(id)}
          />
        ) : (
          <ClosedDoor key={id} id={id} className={className} />
        );
      })}
    </nav>
  );
}


// Quem fecha a janela da volta da mata cai numa porta: a que chama ou, sem nenhuma, a Porteira. O
// foco se perdia, e o Tab recomeçava no alto da tela. Se logo depois um lugar nasce e passa a
// chamar, o foco vai junto, até a pessoa apertar uma tecla ou clicar: daí em diante ele é dela.
function useFocusAfterTrip(listRef: RefObject<HTMLElement | null>, callingId: PlaceId | null) {
  const hasReport = useGameStore((store) => store.expeditionReport !== null);
  const wasOpen = useRef(hasReport);
  const isFollowing = useRef(false);

  // Na descida do evento: a batida que fecha a janela passa aqui antes, e não conta
  useEffect(() => {
    const stop = (event: Event): void => {
      if (!(event instanceof KeyboardEvent && event.repeat)) {
        isFollowing.current = false;
      }
    };
    window.addEventListener('keydown', stop, { capture: true });
    window.addEventListener('pointerdown', stop, { capture: true });
    return () => {
      window.removeEventListener('keydown', stop, { capture: true });
      window.removeEventListener('pointerdown', stop, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (wasOpen.current && !hasReport) {
      isFollowing.current = true;
    }
    if (isFollowing.current && document.querySelector('[aria-modal=true]') === null) {
      const door = listRef.current?.querySelector<HTMLElement>(
        `[data-lugar=${callingId ?? 'porteira'}]`,
      );
      door?.focus({ preventScroll: true });
    }
    wasOpen.current = hasReport;
  }, [listRef, hasReport, callingId]);
}


// =============================================================================
// =============================================================================
// U M A   P O R T A

const DOOR_CLASS =
  'relative w-32 lg:absolute lg:z-10 lg:w-44 xl:w-54 lg:[[data-texto=grande]_&]:w-40';

// A sombra dura diz "sou uma peça solta", com o mouse em cima ou não. Com ele a peça inteira sobe,
// e apertada ela afunda.
const PIECE_CLASS =
  'relative flex w-full flex-col items-center transition-transform group-hover:-translate-x-0.5 ' +
  'group-hover:-translate-y-1 group-active:translate-y-0.5';

const NAME_CLASS =
  'relative -mt-2 border-2 border-tinta px-2.5 py-0.5 font-display text-lg leading-tight ' +
  'group-active:shadow-none lg:text-xl';
const OPEN_NAME_CLASS = `${NAME_CLASS} bg-jornal shadow-[4px_5px_0_var(--color-tinta)]`;
const CALLING_NAME_CLASS =
  `${NAME_CLASS} bg-tinta text-jornal shadow-[4px_5px_0_var(--color-jornal),` +
  '4px_5px_0_2px_var(--color-tinta)]';

const STAMP_CLASS =
  'stamp-in absolute -right-1 top-0 z-10 -rotate-6 bg-tinta px-2 py-0.5 font-bold text-jornal';

interface DoorProps {
  id: PlaceId;
  className: string;
  stamp: string | null; // o que há para fazer, numa palavra
  isCalling: boolean;
  hasFocus: boolean;
  onEnter: () => void;
}

function Door({ id, className, stamp, isCalling, hasFocus, onEnter }: DoorProps) {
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
      data-lugar={id}
      className={`group flex cursor-pointer flex-col items-center ${DOOR_CLASS} ${className}`}
      onClick={onEnter}
      onKeyDown={(event) => {
        if (event.repeat) {
          event.preventDefault(); // o Enter que fechou a janela da volta, ainda apertado, não entra
        }
      }}
    >
      {/* Dois saltos curtos quando a novidade nasce e quando a pessoa volta à clareira */}
      <span
        key={isCalling ? stamp : ''}
        className={`${PIECE_CLASS} ${isCalling ? 'door-hop' : ''}`}
      >
        <PlaceDrawing id={id} look={isCalling ? 'calling' : 'open'} />
        <span className={isCalling ? CALLING_NAME_CLASS : OPEN_NAME_CLASS}>{PLACE_NAMES[id]}</span>
        {stamp !== null && <span className={STAMP_CLASS}>{stamp}</span>}
      </span>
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
      <PlaceDrawing id={id} look="closed" />
    </div>
  );
}


// =============================================================================
// =============================================================================
// D E S E N H O   D E   U M   L U G A R

// closed: no tom do chão. open: papel com contorno. calling: tinta no recorte amarelo. ink: tinta,
// dentro do próprio lugar
type PlaceLook = 'closed' | 'open' | 'calling' | 'ink';

const LOOK_CLASSES: Record<PlaceLook, string> = {
  closed: 'text-[var(--lugar)] [--papel:var(--cena)] [--sobra:transparent]',
  open:
    'text-[var(--porta)] [--papel:var(--color-tinta)] [--sobra:var(--color-tinta)] ' +
    '[filter:drop-shadow(4px_5px_0_var(--color-tinta))]',
  calling: 'text-tinta [--papel:var(--cena)] [--sobra:var(--color-milho)]',
  ink: 'text-tinta [--papel:var(--cena)] [--sobra:var(--sobra-cena)]',
};

export function PlaceDrawing({ id, look }: { id: PlaceId; look: PlaceLook }) {
  const name = getPlaceArtName(id, look === 'closed');
  const className = `block h-auto w-full overflow-visible ${LOOK_CLASSES[look]}`;

  if (look !== 'calling') {
    return <Drawing name={name} className={className} />;
  }
  const art = getDrawing(name);
  return (
    <svg viewBox={art?.viewBox} aria-hidden="true" className={className}>
      <Edge paths={getDrawingEdge(name)} color="var(--color-tinta)" width={27} />
      <Edge paths={getDrawingEdge(name)} color="var(--color-milho)" width={19} />
      <g dangerouslySetInnerHTML={{ __html: art?.inside ?? '' }} />
    </svg>
  );
}

// O contorno do desenho, alargado: o recorte de papel atrás dele
function Edge({ paths, color, width }: { paths: string[]; color: string; width: number }) {
  return (
    <g fill={color} stroke={color} strokeWidth={width} strokeMiterlimit={2}>
      {paths.map((path, index) => (
        <path key={index} d={path} />
      ))}
    </g>
  );
}


// =============================================================================
// =============================================================================
// C A R I M B O S

// Do que mais importa ao que menos importa: com várias novidades, só a primeira chama
const STAMP_ORDER = ['Novo', 'Pacto', 'Vestir', 'Rebrotar', 'Fincar', 'Gastar'] as const;
type Stamp = (typeof STAMP_ORDER)[number];
type Stamps = Record<PlaceId, Stamp | null>;

// "newest": o lugar da novidade mais nova. Entre dois "Novo", é ele: o mesmo de que a frase fala.
function findCalling(
  stamps: Stamps,
  newest: PlaceId | null,
  isOpen: (place: PlaceDoor) => boolean,
): PlaceId | null {
  for (const stamp of STAMP_ORDER) {
    const places = PLACES.filter((door) => stamps[door.id] === stamp && isOpen(door));
    const place = places.find(({ id }) => stamp === 'Novo' && id === newest) ?? places[0];
    if (place !== undefined) {
      return place.id;
    }
  }
  return null;
}

// O que há para fazer em cada lugar, numa palavra. Null: nada. Carimbo que vive aceso deixa de
// chamar.
function useStamps(): Stamps {
  const badges = useGameStore(selectBadges);
  const trips = useGameStore((store) => store.expeditionLog.length);
  const { isGrowing } = useOpenDoors();
  const { opened, seen, seenPacts } = useGuideProgress();
  // Também quando nasce algo dentro de um lugar que já existe, como o preparo na Porteira
  const isNew = (id: PlaceId) =>
    isGrowing && opened.some((door) => getDoorPlace(door) === id && !seen.includes(door));
  const hasNewPact = badges.sealablePactIds.some((pactId) => !seenPacts.includes(pactId));

  const stamps: Stamps = {
    venda: badges.buyableUpgrades > 0 && hasTripSinceVisit('venda', trips) ? 'Gastar' : null,
    fogueira: hasNewPact ? 'Pacto' : badges.wearableAmulets > 0 ? 'Vestir' : null,
    juazeiro: badges.isRebrotaWorth ? 'Rebrotar' : badges.canGrowTree ? 'Fincar' : null,
    porteira: null,
  };
  for (const { id } of PLACES) {
    stamps[id] = isNew(id) ? 'Novo' : stamps[id];
  }
  return stamps;
}
