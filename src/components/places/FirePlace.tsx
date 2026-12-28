/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/FirePlace.tsx
 * O que faz: a Fogueira, onde se cuida de quem anda com a pessoa. Em cima, a roda: quem vai, quem
 * ficou e quem ainda está na mata. No meio, a página de quem está escolhido (EncantadoPage.tsx).
 * Embaixo, as sinergias e o baú dos amuletos, que abre no lugar da página (AmuletChest.tsx).
 *
 * Em jogo começado do zero, o primeiro amuleto chega antes da comitiva e do Almanaque: até lá, a
 * Fogueira é só o baú.
 *
 * Mapa:
 *   1. Lugar
 *   2. Roda
 *   3. Sinergias e baú
 */

import { useEffect, useState } from 'react';

import { selectEncantadoPages } from '../../store/encantadoSelectors';
import type { EncantadoPageView } from '../../store/encantadoSelectors';
import { selectBadges, selectSynergies } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { seePacts, useGuideProgress, useOpenDoors } from '../guide/guideProgress';
import { ORIGIN_LABELS } from '../theme';
import { Button } from '../ui/Button';
import { Drawing } from '../ui/Drawing';
import { Figure } from '../ui/Figure';
import { AmuletChest } from './AmuletChest';
import { EncantadoPage } from './EncantadoPage';

// =============================================================================
// =============================================================================
// L U G A R

export function FirePlace() {
  const pages = useGameStore(selectEncantadoPages);
  const badges = useGameStore(selectBadges);
  const { has } = useOpenDoors();
  const hasParty = has('fogueira');
  const hasChest = has('amuletos');
  const { seenPacts } = useGuideProgress();
  const hasNewPact = badges.sealablePactIds.some((id) => !seenPacts.includes(id));
  // Quem chamou foi um amuleto, e não um pacto: o baú já vem aberto
  const [isChestOpen, setIsChestOpen] = useState(
    hasChest && (!hasParty || (!hasNewPact && badges.wearableAmulets > 0)),
  );
  const [cameFromChest, setCameFromChest] = useState(false); // o foco volta ao botão do baú
  const [chosenId, setChosenId] = useState<string | null>(null);
  const page = pages.find(({ id }) => id === chosenId) ?? pickFirstPage(pages);

  // Na roda, cada um que dá para trazer está carimbado: a pessoa viu
  useEffect(() => {
    if (!isChestOpen) {
      seePacts(badges.sealablePactIds);
    }
  }, [isChestOpen, badges.sealablePactIds]);

  const closeChest = (): void => {
    setIsChestOpen(false);
    setCameFromChest(true);
  };

  if (isChestOpen) {
    return <AmuletChest onClose={hasParty ? closeChest : null} />;
  }
  if (page === null) {
    return <p>Escolha quem começa com você para montar a comitiva.</p>;
  }
  return (
    <div className="flex flex-1 flex-col gap-4 lg:min-h-0">
      <Wheel pages={pages} chosenId={page.id} onChoose={setChosenId} />
      <EncantadoPage key={page.id} page={page} />
      <SynergyList />
      {hasChest && (
        <div className="flex items-center gap-3">
          <Drawing name="icone-figa" className="size-11" />
          <h2 className="mr-auto font-bold">Baú dos amuletos</h2>
          <Button
            className="text-base!"
            onClick={() => setIsChestOpen(true)}
            onFocus={() => setCameFromChest(false)}
            data-refocus={cameFromChest || undefined}
          >
            Abrir<span className="sr-only"> o baú dos amuletos</span>
          </Button>
        </div>
      )}
    </div>
  );
}

// Quem dá para trazer agora ou, sem ninguém, quem luta na frente
function pickFirstPage(pages: readonly EncantadoPageView[]): EncantadoPageView | null {
  return (
    pages.find(({ pact }) => pact?.canSeal === true) ??
    pages.find(({ card }) => card?.isInParty === true) ??
    pages[0] ??
    null
  );
}


// =============================================================================
// =============================================================================
// R O D A

interface WheelProps {
  pages: readonly EncantadoPageView[];
  chosenId: string;
  onChoose: (id: string) => void;
}

// Três grupos: quem vai, quem ficou e quem ainda está na mata, este apagado
function Wheel({ pages, chosenId, onChoose }: WheelProps) {
  const groups = [
    { title: 'Quem vai', pages: pages.filter(({ card }) => card?.isInParty === true) },
    { title: 'Quem ficou', pages: pages.filter(({ card }) => card?.isInParty === false) },
    { title: 'Ainda na mata', pages: pages.filter(({ card }) => card === null) },
  ];

  return (
    <div className="flex flex-wrap gap-x-8 gap-y-3">
      {groups
        .filter((group) => group.pages.length > 0)
        .map((group) => (
          <section key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-bold">{group.title}</h2>
            <ul className="flex flex-wrap gap-x-2">
              {group.pages.map((page) => (
                <li key={page.id}>
                  <WheelFace
                    page={page}
                    isChosen={page.id === chosenId}
                    onChoose={() => onChoose(page.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

const FACE_CLASS =
  'relative flex min-w-18 cursor-pointer flex-col items-center border-b-4 px-1 pb-1 font-bold ' +
  'hover:border-tinta/40 aria-pressed:border-tinta';

const STAMP_CLASS =
  'stamp-in absolute -right-2 top-1 -rotate-6 bg-tinta px-1.5 text-sm text-jornal';

interface WheelFaceProps {
  page: EncantadoPageView;
  isChosen: boolean;
  onChoose: () => void;
}

function WheelFace({ page, isChosen, onChoose }: WheelFaceProps) {
  return (
    <button
      type="button"
      className={`${FACE_CLASS} ${isChosen ? '' : 'border-transparent'}`}
      aria-pressed={isChosen}
      onClick={onChoose}
    >
      <span className={page.card === null ? 'opacity-35' : ''} aria-hidden="true">
        <Figure figureId={page.id} label="" paper="var(--color-jornal)" className="size-14" />
      </span>
      {page.name}
      {page.pact?.canSeal === true && (
        <span className={STAMP_CLASS}>
          Pacto
        </span>
      )}
    </button>
  );
}


// =============================================================================
// =============================================================================
// S I N E R G I A S

// Bônus de origem: acende quando a comitiva tem encantados suficientes da mesma origem.
// Só vêm as que dá para acender. Sem nenhuma, o bloco não aparece.
function SynergyList() {
  const synergies = useGameStore(selectSynergies);

  if (synergies.length === 0) {
    return null;
  }
  return (
    <ul className="border-t-3 border-tinta pt-2 leading-snug" aria-label="Sinergias de origem">
      {synergies.map((synergy) => (
        <li key={synergy.origin} className={synergy.isActive ? 'font-bold' : ''}>
          {synergy.name} ({ORIGIN_LABELS[synergy.origin]} {synergy.membersInParty} de{' '}
          {synergy.membersNeeded}): {synergy.description}
          {synergy.isActive ? ' Valendo agora.' : ''}
        </li>
      ))}
    </ul>
  );
}
