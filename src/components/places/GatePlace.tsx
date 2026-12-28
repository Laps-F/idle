/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/GatePlace.tsx
 * O que faz: a Porteira, de onde se parte em expedição. A vista do mapa ocupa a folha, e "Partir" é
 * a ação principal. A Promessa, o preparo, as últimas saídas e as regras são uma linha cada, que
 * abre no lugar do mapa, uma por vez (GateSheets.tsx).
 *
 * As escolhas de mapa, preparo e Promessa são só da tela. Quem confere e paga é a store
 * (startExpedition).
 *
 * Em jogo começado do zero, o preparo, o segundo mapa e as Promessas aparecem depois de algumas
 * saídas (src/store/onboardingSelectors.ts). Antes das Promessas, a saída é sempre na 0.
 *
 * Mapa:
 *   1. Lugar
 *   2. Para onde ir
 *   3. Quem entra primeiro
 *   4. Partir
 */

import { useState } from 'react';
import type { ReactNode } from 'react';

import { selectExpeditionList } from '../../store/expeditionSelectors';
import type {
  ExpeditionOptionView,
  PartyLeaderOptionView,
  PromiseOptionView,
} from '../../store/expeditionSelectors';
import { isFirstMap, selectHasReturned } from '../../store/onboardingSelectors';
import { useGameStore } from '../../store/useGameStore';
import { ExpeditionLogPanel } from '../expedition/ExpeditionLogPanel';
import { useOpenDoors } from '../guide/guideProgress';
import { Button } from '../ui/Button';
import { Figure } from '../ui/Figure';
import { AboutSheet, GateSheet, PreparationSheet, PromiseSheet } from './GateSheets';
import { summarizePromise } from './gateTexts';
import { MapPreview } from './MapPreview';

// =============================================================================
// =============================================================================
// L U G A R

type SheetId = 'promessa' | 'preparo' | 'saidas' | 'sobre';

export function GatePlace() {
  const list = useGameStore(selectExpeditionList);
  const hasReturned = useGameStore(selectHasReturned);
  const { isGrowing, has } = useOpenDoors();
  const options = list.options.filter(({ id }) => has('brejo') || isFirstMap(id));

  // Escolhas só da tela, até partir. Sem escolha: o primeiro mapa e a Promessa de abertura.
  const [mapId, setMapId] = useState<string | null>(null);
  const [preparationId, setPreparationId] = useState<string | null>(null);
  const [chosenPromises, setChosenPromises] = useState<Record<string, number>>({});
  const [openSheet, setOpenSheet] = useState<SheetId | null>(null);

  const option = options.find(({ id }) => id === mapId) ?? options[0];
  if (option === undefined) {
    return null; // sem mapa nenhum em src/data não há para onde ir
  }

  // Preparo que deixou de caber no que há guardado vira "nenhum"
  const preparation =
    list.preparations.find(({ id, canAfford }) => id === preparationId && canAfford) ?? null;
  const promise = pickPromise(option, has('promessas') ? chosenPromises[option.id] : 0);
  const knowsMore = !isGrowing || hasReturned;
  const toggle = (id: SheetId): void => setOpenSheet((current) => (current === id ? null : id));

  return (
    <div className="flex flex-1 flex-col gap-3 lg:min-h-0">
      <MapChoice options={options} chosenId={option.id} onChoose={setMapId} />

      <div className="lg:min-h-0 lg:flex-1">
        {openSheet === null && <MapPreview mapId={option.id} name={option.name} />}
        {openSheet === 'promessa' && (
          <PromiseSheet
            option={option}
            chosen={promise}
            onChoose={(value) =>
              setChosenPromises((current) => ({ ...current, [option.id]: value }))
            }
          />
        )}
        {openSheet === 'preparo' && (
          <PreparationSheet
            preparations={list.preparations}
            chosenId={preparation?.id ?? null}
            onChoose={setPreparationId}
          />
        )}
        {openSheet === 'saidas' && (
          <GateSheet title="Últimas saídas">
            <ExpeditionLogPanel />
          </GateSheet>
        )}
        {openSheet === 'sobre' && <AboutSheet list={list} option={option} />}
      </div>

      {knowsMore ? (
        <p>
          <strong>Visagens nível {promise.level}.</strong> {option.trait}
        </p>
      ) : (
        <p className="text-lg font-bold">Leve a bolsa. Ela sempre volta inteira.</p>
      )}
      {has('promessas') && (
        <p>
          <strong>Promessa {promise.promise}.</strong> {summarizePromise(promise)}{' '}
          <SheetLink
            isOpen={openSheet === 'promessa'}
            subject="a Promessa"
            onClick={() => toggle('promessa')}
          >
            Mudar
          </SheetLink>
        </p>
      )}
      <LeaderPicker members={list.partyMembers} />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <DepartButton
          option={option}
          promise={promise}
          hasPromises={has('promessas')}
          preparation={preparation}
          canStart={list.leaderName !== null}
        />
        {has('preparo') && (
          <SheetLink isOpen={openSheet === 'preparo'} onClick={() => toggle('preparo')}>
            Preparo: {preparation?.name ?? 'nenhum'}
          </SheetLink>
        )}
        {knowsMore && (
          <SheetLink isOpen={openSheet === 'saidas'} onClick={() => toggle('saidas')}>
            Últimas saídas
          </SheetLink>
        )}
        <SheetLink isOpen={openSheet === 'sobre'} onClick={() => toggle('sobre')}>
          Como é a saída
        </SheetLink>
      </div>
    </div>
  );
}

// A Promessa escolhida, se ainda estiver liberada; senão a de abertura (openingPromise)
function pickPromise(option: ExpeditionOptionView, chosen: number | undefined): PromiseOptionView {
  const find = (promise: number | undefined) =>
    option.promises.find((item) => item.promise === promise);
  const picked = find(chosen) ?? find(option.openingPromise);

  if (picked === undefined) {
    throw new Error(`Mapa sem Promessa liberada: ${option.id}`); // a Promessa 0 sempre existe
  }
  return picked;
}

interface SheetLinkProps {
  isOpen: boolean;
  subject?: string; // completa "Mudar" para leitores de tela
  onClick: () => void;
  children: ReactNode;
}

// Abre uma folha no lugar do mapa. O mesmo botão fecha.
function SheetLink({ isOpen, subject, onClick, children }: SheetLinkProps) {
  return (
    <Button variant="link" className="px-0! text-base!" aria-expanded={isOpen} onClick={onClick}>
      {isOpen ? 'Ver o mapa' : children}
      {!isOpen && subject !== undefined && <span className="sr-only"> {subject}</span>}
    </Button>
  );
}


// =============================================================================
// =============================================================================
// P A R A   O N D E   I R

interface MapChoiceProps {
  options: readonly ExpeditionOptionView[];
  chosenId: string;
  onChoose: (id: string) => void;
}

// Com um mapa só, o nome dele. Com mais, um botão para cada.
function MapChoice({ options, chosenId, onChoose }: MapChoiceProps) {
  if (options.length === 1) {
    return <h2 className="font-display text-3xl leading-none">{options[0]?.name}</h2>;
  }
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Para onde ir">
      {options.map(({ id, name }) => (
        <Button
          key={id}
          variant={id === chosenId ? 'solid' : 'outline'}
          className="font-display text-xl! font-normal!"
          aria-pressed={id === chosenId}
          onClick={() => onChoose(id)}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}


// =============================================================================
// =============================================================================
// Q U E M   E N T R A   P R I M E I R O

// Um rosto por encantado da comitiva. Com um só, não aparece.
function LeaderPicker({ members }: { members: readonly PartyLeaderOptionView[] }) {
  const setPartyLeader = useGameStore((store) => store.setPartyLeader);

  if (members.length < 2) {
    return null;
  }
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Quem entra primeiro"
    >
      <span className="mr-2 font-bold">Entra primeiro</span>
      {members.map((member) => (
        <Button
          key={member.id}
          variant={member.isLeader ? 'solid' : 'outline'}
          className="flex-col gap-0.5! px-2! py-1!"
          aria-pressed={member.isLeader}
          onClick={() => setPartyLeader(member.id)}
          title={`Golpe especial: ${member.specialName}`}
        >
          <span className="bg-jornal text-tinta" aria-hidden="true">
            <Figure
              figureId={member.id}
              label=""
              paper="var(--color-jornal)"
              className="size-11 [@media(max-height:44rem)]:size-8"
            />
          </span>
          {member.name}
        </Button>
      ))}
    </div>
  );
}


// =============================================================================
// =============================================================================
// P A R T I R

interface DepartButtonProps {
  option: ExpeditionOptionView;
  promise: PromiseOptionView;
  hasPromises: boolean;
  preparation: { id: string; name: string } | null;
  canStart: boolean; // falso sem comitiva
}

// A ação principal. O leitor de tela ouve também para onde, com o quê e em que Promessa.
function DepartButton({
  option,
  promise,
  hasPromises,
  preparation,
  canStart,
}: DepartButtonProps) {
  const startExpedition = useGameStore((store) => store.startExpedition);

  return (
    <Button
      variant="solid"
      className="font-display px-8! py-3! text-2xl! font-normal!"
      disabled={!canStart}
      onClick={() => startExpedition(option.id, preparation?.id ?? null, promise.promise)}
      data-autofocus
    >
      Partir
      <span className="sr-only">
        {' '}
        para {option.name}
        {preparation === null ? '' : ` com ${preparation.name}`}
        {hasPromises && ` (Promessa ${promise.promise})`}
      </span>
    </Button>
  );
}
