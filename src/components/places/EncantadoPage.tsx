/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/EncantadoPage.tsx
 * O que faz: a página de um encantado, na Fogueira: a figura de corpo inteiro, como ele joga, a
 * quadra e a ação principal, que é fechar o pacto, chamar ou deixar em casa. O laço e os números
 * ficam em "Saber mais", que troca a quadra por eles.
 *
 * Mapa:
 *   1. Página
 *   2. Números de quem já anda com a pessoa
 *   3. O que o pacto pede
 */

import { Check, CircleDashed } from 'lucide-react';
import { useState } from 'react';

import type { EncantadoPageView } from '../../store/encantadoSelectors';
import type { PactView, PartyCardView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatDecimal, formatNumber } from '../../utils/format';
import { getCoverFigure } from '../art/coverFigures';
import { useOpenDoors } from '../guide/guideProgress';
import {
  DAY_PHASE_LABELS,
  ENCANTADO_STYLES,
  MOON_PHASE_LABELS,
  ORIGIN_LABELS,
  RARITY_LABELS,
} from '../theme';
import { Button } from '../ui/Button';
import { Meter } from '../ui/Meter';
import { BondBlock } from './BondBlock';

// =============================================================================
// =============================================================================
// P Á G I N A

const PAGE_CLASS =
  'grid items-center gap-x-8 gap-y-3 sm:grid-cols-[14rem_minmax(0,1fr)] lg:min-h-0 lg:flex-1 ' +
  'lg:grid-cols-[minmax(12rem,22rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]';

// Com "Saber mais", a página cresce e a folha inteira rola: presos na altura da tela, os números
// ficavam sem espaço nenhum com texto grande
const DETAILED_PAGE_CLASS =
  'grid items-start gap-x-8 gap-y-3 sm:grid-cols-[14rem_minmax(0,1fr)] lg:shrink-0 ' +
  'lg:grid-cols-[minmax(12rem,18rem)_minmax(0,1fr)]';

const TEXT_CLASS = 'flex flex-col gap-3 leading-snug';

export function EncantadoPage({ page }: { page: EncantadoPageView }) {
  const [isDetailed, setIsDetailed] = useState(false);
  const { card, pact } = page;
  const showsDetails = card !== null && isDetailed;
  const level = card === null ? '' : `, nível ${card.level}`;

  return (
    <article className={showsDetails ? DETAILED_PAGE_CLASS : PAGE_CLASS} aria-label={page.name}>
      <FullFigure id={page.id} name={page.name} />
      <div className={TEXT_CLASS}>
        <div>
          <h2 className="font-display text-4xl leading-none lg:text-5xl">{page.name}</h2>
          <p className="mt-1">
            {ORIGIN_LABELS[page.origin]}, {RARITY_LABELS[page.rarity].toLowerCase()}
            {level}
          </p>
          <p className="text-lg font-bold">{ENCANTADO_STYLES[page.id]}</p>
        </div>
        {!showsDetails && <p className="whitespace-pre-line text-lg">{page.verse}</p>}
        {card === null && pact !== null && <PactRequirements pact={pact} />}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {card === null ? <SealButton pact={pact} /> : <PartyButton card={card} />}
          {card !== null && (
            <Button
              variant="link"
              className="px-0! text-base!"
              aria-expanded={isDetailed}
              onClick={() => setIsDetailed((current) => !current)}
            >
              {isDetailed ? 'Ver a quadra' : 'Saber mais'}
            </Button>
          )}
        </div>
        {showsDetails && <CardDetails card={card} page={page} />}
      </div>
    </article>
  );
}

interface FullFigureProps {
  id: string;
  name: string;
  isLow?: boolean; // no pé do quadro, junto do nome que vem embaixo
}

// A cor do texto da figura é a do papel, que os cortes dela usam
export function FullFigure({ id, name, isLow = false }: FullFigureProps) {
  return (
    <svg
      viewBox="-12 -12 144 144"
      preserveAspectRatio={isLow ? 'xMidYMax meet' : 'xMidYMid meet'}
      role="img"
      aria-label={name}
      className="mx-auto h-44 w-full text-jornal sm:h-56 lg:h-full lg:max-h-[24rem]"
      dangerouslySetInnerHTML={{ __html: getCoverFigure(id) }}
    />
  );
}

// Chama ou deixa em casa. Só chamar é ação principal: deixar alguém é exceção
function PartyButton({ card }: { card: PartyCardView }) {
  const togglePartyMember = useGameStore((store) => store.togglePartyMember);

  return (
    <Button
      variant={card.isInParty ? 'outline' : 'solid'}
      className="text-lg!"
      disabled={!card.canToggle}
      onClick={() => togglePartyMember(card.id)}
      data-autofocus={!card.isInParty || undefined}
    >
      {card.isInParty ? 'Deixar em casa' : 'Chamar para a comitiva'}
    </Button>
  );
}

function SealButton({ pact }: { pact: PactView | null }) {
  const sealPact = useGameStore((store) => store.sealPact);

  if (pact === null) {
    return null;
  }
  return (
    <Button
      variant="solid"
      className="font-display px-7! py-3! text-2xl! font-normal!"
      disabled={!pact.canSeal}
      onClick={() => sealPact(pact.id)}
      data-autofocus
    >
      Fechar pacto
    </Button>
  );
}


// =============================================================================
// =============================================================================
// N Ú M E R O S   D E   Q U E M   J Á   A N D A   C O M   A   P E S S O A

// XP, golpe na clareira e na mata, dom e laço
function CardDetails({ card, page }: { card: PartyCardView; page: EncantadoPageView }) {
  const { has } = useOpenDoors();

  return (
    <div className="space-y-2">
      <div>
        <Meter fraction={card.xpFraction} label={`XP de ${card.name}`} className="h-2.5 max-w-md" />
        <p>
          {formatNumber(card.xp)} de {formatNumber(card.xpToNextLevel)} de XP.{' '}
          {formatDecimal(card.damagePerHit)} de dano a cada {formatDecimal(card.attackInterval)} s.
        </p>
      </div>
      {card.attack !== null && (
        <p>
          <strong>Na expedição:</strong> {card.attack.name}. {card.attack.description}
        </p>
      )}
      {card.gift !== null && (
        <p>
          <strong>Dom:</strong> {card.gift.name}. {card.gift.description}{' '}
          {card.isInParty ? 'Valendo agora.' : 'Vale quando está na comitiva.'}
        </p>
      )}
      {has('lacos') && page.bond !== null && <BondBlock bond={page.bond} />}
    </div>
  );
}


// =============================================================================
// =============================================================================
// O   Q U E   O   P A C T O   P E D E

interface Requirement {
  label: string;
  isMet: boolean;
}

// Rastros, cada Oferenda e a hora pedida, cada um com a marca de cumprido ou não
function getRequirements(pact: PactView): Requirement[] {
  const requirements: Requirement[] = [
    {
      label: `Rastros: ${pact.trailsOwned} de ${pact.trailsNeeded}`,
      isMet: pact.trailsOwned >= pact.trailsNeeded,
    },
    ...pact.offerings.map((offering) => ({
      label: `${offering.name}: ${offering.owned} de ${offering.needed}`,
      isMet: offering.owned >= offering.needed,
    })),
  ];

  if (pact.requiredDayPhase !== null) {
    const phase = DAY_PHASE_LABELS[pact.requiredDayPhase].toLowerCase();
    requirements.push({ label: `Só fecha de ${phase}`, isMet: pact.isClockRight });
  }
  if (pact.requiredMoonPhase !== null) {
    const moon = MOON_PHASE_LABELS[pact.requiredMoonPhase];
    requirements.push({ label: `Só fecha na ${moon}`, isMet: pact.isClockRight });
  }

  return requirements;
}

function PactRequirements({ pact }: { pact: PactView }) {
  return (
    <ul className="space-y-0.5" aria-label="O que o pacto pede">
      {getRequirements(pact).map((requirement) => {
        const Icon = requirement.isMet ? Check : CircleDashed;
        return (
          <li
            key={requirement.label}
            className={`flex items-center gap-2 ${requirement.isMet ? 'font-bold' : ''}`}
          >
            <Icon size={18} aria-hidden="true" className="shrink-0" />
            {requirement.label}
            <span className="sr-only">{requirement.isMet ? '(pronto)' : '(falta)'}</span>
          </li>
        );
      })}
    </ul>
  );
}
