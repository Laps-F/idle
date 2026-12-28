/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/AmuletChest.tsx
 * O que faz: o baú dos amuletos, na Fogueira. De um lado, quem veste, de corpo inteiro, com o que
 * já está nele. Do outro, os amuletos pendurados num barbante, cada um com "Vestir em" quem está
 * escolhido, o entalhe e o desmanche. Bônus, custos e "dá para entalhar" chegam prontos do seletor
 * selectAmuletPanel.
 *
 * Mapa:
 *   1. Baú
 *   2. Quem veste
 *   3. Barbante
 *   4. Peças de um amuleto
 *   5. Cavacos e desmanche automático
 */

import { useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';

import { selectAmuletPanel } from '../../store/selectors';
import type { AmuletPanelView, AmuletSlotView, AmuletView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatCount, formatSignedPercent } from '../../utils/format';
import { getAmuletArtName } from '../art/placeArt';
import { useHasMoreBelow } from '../hooks/useHasMoreBelow';
import {
  AUTO_SALVAGE_LABELS,
  AUTO_SALVAGE_OFF_LABEL,
  BONUS_LABELS,
  RARITY_LABELS,
  RARITY_STAMP_CLASSES,
} from '../theme';
import { Button } from '../ui/Button';
import { Drawing } from '../ui/Drawing';
import { Figure } from '../ui/Figure';
import { FullFigure } from './EncantadoPage';

// =============================================================================
// =============================================================================
// B A Ú

// "1 Cavaco", "12 Cavacos"
function formatShavings(amount: number): string {
  return formatCount(amount, 'Cavaco', 'Cavacos');
}

interface AmuletChestProps {
  onClose: (() => void) | null; // null: a comitiva ainda não nasceu, e não há para onde ir
}

export function AmuletChest({ onClose }: AmuletChestProps) {
  const panel = useGameStore(selectAmuletPanel);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const wearer =
    panel.slots.find(({ encantadoId }) => encantadoId === chosenId) ?? pickWearer(panel.slots);

  return (
    <div className="flex flex-1 flex-col gap-4 lg:min-h-0">
      <div className="flex flex-wrap items-baseline gap-x-5">
        <h2 className="font-display text-3xl leading-tight">Baú dos amuletos</h2>
        {onClose !== null && (
          <Button variant="link" className="px-0! text-base!" onClick={onClose}>
            Ver a comitiva
          </Button>
        )}
      </div>
      <div className="grid gap-x-8 gap-y-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {wearer !== null && (
          <WearerColumn slots={panel.slots} wearer={wearer} onChoose={setChosenId} />
        )}
        <Cord bag={panel.bag} wearer={wearer} onDressed={setChosenId} />
      </div>
      <ChestFooter panel={panel} />
    </div>
  );
}

// Ao abrir: quem está na comitiva e sem amuleto; senão, quem luta na frente
function pickWearer(slots: readonly AmuletSlotView[]): AmuletSlotView | null {
  const party = slots.filter(({ isInParty }) => isInParty);
  return party.find(({ amulet }) => amulet === null) ?? party[0] ?? slots[0] ?? null;
}


// =============================================================================
// =============================================================================
// Q U E M   V E S T E

interface WearerColumnProps {
  slots: readonly AmuletSlotView[];
  wearer: AmuletSlotView;
  onChoose: (id: string) => void;
}

// Os rostos para escolher, a figura de quem veste e o amuleto que está nele
function WearerColumn({ slots, wearer, onChoose }: WearerColumnProps) {
  const unequipAmulet = useGameStore((store) => store.unequipAmulet);

  return (
    <section className="flex flex-col gap-2 lg:min-h-0" aria-label="Quem veste">
      {slots.length > 1 && (
        <div className="flex flex-wrap gap-1" role="group" aria-label="Escolher quem veste">
          {slots.map((slot) => (
            <button
              key={slot.encantadoId}
              type="button"
              aria-pressed={slot === wearer}
              aria-label={slot.encantadoName}
              title={slot.encantadoName}
              className={
                'cursor-pointer border-b-4 border-transparent hover:border-tinta/40 ' +
                `aria-pressed:border-tinta ${slot.isInParty ? '' : 'opacity-45'}`
              }
              onClick={() => onChoose(slot.encantadoId)}
            >
              <Figure
                figureId={slot.encantadoId}
                label=""
                paper="var(--color-jornal)"
                className="size-11"
              />
            </button>
          ))}
        </div>
      )}
      <div className="lg:min-h-0 lg:flex-1">
        <FullFigure id={wearer.encantadoId} name={wearer.encantadoName} isLow />
      </div>
      <div className="leading-snug">
        <h3 className="font-display text-xl leading-tight">{wearer.encantadoName}</h3>
        {!wearer.isInParty && <p>Fora da comitiva: o amuleto não está valendo.</p>}
        {wearer.amulet === null ? (
          <p>Sem amuleto.</p>
        ) : (
          <AmuletWords amulet={wearer.amulet} isBeside>
            <CarveButton amulet={wearer.amulet} />
            <Button
              variant="link"
              className={SMALL_ACTION_CLASS}
              onClick={() => unequipAmulet(wearer.encantadoId)}
            >
              Guardar no baú
            </Button>
          </AmuletWords>
        )}
      </div>
    </section>
  );
}


// =============================================================================
// =============================================================================
// B A R B A N T E

interface CordProps {
  bag: readonly AmuletView[];
  wearer: AmuletSlotView | null;
  onDressed: (wearerId: string) => void;
}

const CORD_CLASS =
  'grid content-start gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] lg:min-h-0 ' +
  'lg:flex-1 lg:overflow-y-auto';

// Os amuletos guardados, do melhor para o pior, pendurados
function Cord({ bag, wearer, onDressed }: CordProps) {
  const listRef = useRef<HTMLUListElement | null>(null);
  const hasMore = useHasMoreBelow(listRef, bag.length);

  if (bag.length === 0) {
    return <p>O baú está vazio. Chefes vencidos costumam deixar um amuleto.</p>;
  }
  return (
    <div className="flex flex-col gap-2 lg:min-h-0">
      <p className="flex min-h-8 flex-wrap items-center justify-between gap-x-4">
        <strong>
          {bag.length === 1
            ? '1 amuleto guardado'
            : `${bag.length} guardados, os melhores primeiro`}
        </strong>
        {hasMore && (
          <Button
            variant="link"
            className="px-0! py-0! text-base!"
            onClick={() => scrollDown(listRef.current)}
          >
            Há mais embaixo
          </Button>
        )}
      </p>
      <ul ref={listRef} className={CORD_CLASS} aria-label="Amuletos guardados">
        {bag.map((amulet, index) => (
          <HangingAmulet
            key={amulet.id}
            amulet={amulet}
            wearer={wearer}
            isFirst={index === 0}
            onDressed={onDressed}
          />
        ))}
      </ul>
    </div>
  );
}

const PAGE_SHARE = 0.8; // quanto da lista cada clique avança

function scrollDown(list: HTMLElement | null): void {
  list?.scrollBy({ top: list.clientHeight * PAGE_SHARE });
}

interface HangingAmuletProps {
  amulet: AmuletView;
  wearer: AmuletSlotView | null;
  isFirst: boolean; // a ação principal da tela
  onDressed: (wearerId: string) => void;
}

function HangingAmulet({ amulet, wearer, isFirst, onDressed }: HangingAmuletProps) {
  const equipAmulet = useGameStore((store) => store.equipAmulet);
  const salvageAmulet = useGameStore((store) => store.salvageAmulet);

  // Quem vestiu continua na tela, para se ver o amuleto nele
  const dress = (wearerId: string): void => {
    equipAmulet(wearerId, amulet.id);
    onDressed(wearerId);
  };

  return (
    <li className="flex flex-col">
      <span className="carved-line h-1.5" aria-hidden="true" />
      <div className="flex items-center gap-4 pr-4 sm:block">
        <AmuletFigure
          amulet={amulet}
          className="-mt-1 h-24 w-24 shrink-0 sm:mx-auto"
        />
        <AmuletWords amulet={amulet}>
          {wearer !== null && wearer.isInParty && (
            <Button
              variant={isFirst ? 'solid' : 'outline'}
              onClick={() => dress(wearer.encantadoId)}
              data-autofocus={isFirst || undefined}
            >
              Vestir em {wearer.encantadoName}
            </Button>
          )}
          <CarveButton amulet={amulet} />
          <Button
            variant="link"
            className={SMALL_ACTION_CLASS}
            onClick={() => salvageAmulet(amulet.id)}
          >
            Desmanchar: +{formatShavings(amulet.salvageValue)}
          </Button>
        </AmuletWords>
      </div>
    </li>
  );
}


// =============================================================================
// =============================================================================
// P E Ç A S   D E   U M   A M U L E T O

// Entalhar, desmanchar e guardar pesam menos que vestir
const SMALL_ACTION_CLASS = 'px-0! py-0.5!';

function AmuletFigure({ amulet, className }: { amulet: AmuletView; className: string }) {
  const drawing = getAmuletArtName(amulet.baseId);

  return drawing === null ? (
    <Figure
      figureId={amulet.baseId}
      label={amulet.name}
      paper="var(--color-jornal)"
      className={className}
    />
  ) : (
    <Drawing name={drawing} label={amulet.name} className={className} />
  );
}

interface AmuletWordsProps {
  amulet: AmuletView;
  isBeside?: boolean; // com o desenho pequeno ao lado do nome
  children: ReactNode; // os botões
}

// Nome, raridade, bônus, entalhe e os botões
function AmuletWords({ amulet, isBeside = false, children }: AmuletWordsProps) {
  return (
    <div className="min-w-0 leading-snug">
      <p className="flex items-center gap-2 font-display text-lg leading-tight">
        {isBeside && <AmuletFigure amulet={amulet} className="size-9 shrink-0" />}
        <span title={amulet.description}>{amulet.name}</span>
      </p>
      <p className="mt-0.5 text-sm">
        <span className={`px-1.5 font-bold ${RARITY_STAMP_CLASSES[amulet.rarity]}`}>
          {RARITY_LABELS[amulet.rarity]}
        </span>{' '}
        Entalhe {amulet.level} de {amulet.maxLevel}
      </p>
      <ul>
        {amulet.bonuses.map((bonus, index) => (
          <li key={bonus.stat} className={index === 0 ? 'font-bold' : ''}>
            {formatSignedPercent(bonus.value)} {BONUS_LABELS[bonus.stat]}
          </li>
        ))}
      </ul>
      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">{children}</div>
    </div>
  );
}

// Botão de entalhe, com o custo. Apagado sem Cavacos ou no nível máximo.
function CarveButton({ amulet }: { amulet: AmuletView }) {
  const carveAmulet = useGameStore((store) => store.carveAmulet);
  const label = amulet.isMaxed
    ? 'Entalhe no máximo'
    : `Entalhar por ${formatShavings(amulet.carveCost)}`;

  return (
    <Button
      variant="link"
      className={SMALL_ACTION_CLASS}
      disabled={!amulet.canCarve}
      onClick={() => carveAmulet(amulet.id)}
    >
      {label}
    </Button>
  );
}


// =============================================================================
// =============================================================================
// C A V A C O S   E   D E S M A N C H E   A U T O M Á T I C O

// Valor do seletor de desmanche automático quando ele está desligado
const AUTO_SALVAGE_OFF_VALUE = '';

const FOOTER_CLASS =
  'flex flex-wrap items-center gap-x-6 gap-y-2 border-t-3 border-tinta pt-3 leading-snug';

// Cavacos, lotação e o que se desmancha sozinho ou de uma vez
function ChestFooter({ panel }: { panel: AmuletPanelView }) {
  const setAutoSalvage = useGameStore((store) => store.setAutoSalvage);
  const salvageBagUpTo = useGameStore((store) => store.salvageBagUpTo);

  const handleChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const chosen = panel.rarities.find((rarity) => rarity === event.target.value);
    setAutoSalvage(chosen ?? null);
  };

  return (
    <footer className={FOOTER_CLASS}>
      <p className="flex items-center gap-2">
        <Drawing name="icone-cavaco" className="size-7" />
        <strong>{formatShavings(panel.shavings)}</strong>
      </p>
      <p>
        No baú: {panel.bagCount} de {panel.bagSize}. Cheio, o que cair vira Cavacos.
      </p>
      <label className="flex flex-wrap items-center gap-2">
        Desmanchar sozinho o que cair
        <select
          className="border-2 border-tinta bg-jornal px-2 py-1"
          value={panel.autoSalvage ?? AUTO_SALVAGE_OFF_VALUE}
          onChange={handleChange}
        >
          <option value={AUTO_SALVAGE_OFF_VALUE}>{AUTO_SALVAGE_OFF_LABEL}</option>
          {panel.rarities.map((rarity) => (
            <option key={rarity} value={rarity}>
              {AUTO_SALVAGE_LABELS[rarity]}
            </option>
          ))}
        </select>
      </label>
      {panel.commonsInBag > 0 && (
        <Button onClick={() => salvageBagUpTo('comum')}>
          {panel.commonsInBag === 1
            ? 'Desmanchar o comum do baú'
            : `Desmanchar os ${panel.commonsInBag} comuns do baú`}
        </Button>
      )}
    </footer>
  );
}
