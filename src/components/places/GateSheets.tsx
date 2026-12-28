/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/GateSheets.tsx
 * O que faz: o que a Porteira abre no lugar do mapa, um por vez: a escolha da Promessa, a escolha
 * do preparo e "Como é a saída", com as regras, quem anda no mapa e de quem são as pegadas.
 * Fechados, cada um é uma linha em GatePlace.tsx.
 *
 * Mapa:
 *   1. Folha
 *   2. Promessa
 *   3. Preparo
 *   4. Como é a saída
 */

import type { ReactNode } from 'react';

import type {
  ExpeditionListView,
  ExpeditionOptionView,
  ExpeditionPreparationView,
  PromiseOptionView,
} from '../../store/expeditionSelectors';
import { formatDuration, formatNumber, formatPercent } from '../../utils/format';
import { getOfferingArtName } from '../art/placeArt';
import { Button } from '../ui/Button';
import { Drawing } from '../ui/Drawing';
import {
  describeAggravations,
  describeCost,
  describeFootprints,
  describePromiseLevel,
  describePromiseReward,
  describeRecord,
} from './gateTexts';

// =============================================================================
// =============================================================================
// F O L H A

const SHEET_CLASS =
  'space-y-3 border-3 border-tinta p-4 leading-snug lg:h-full lg:overflow-y-auto lg:px-6';

// O quadro onde estava o mapa. Quem abre recebe o foco de volta ao fechar: o botão é o mesmo.
export function GateSheet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={SHEET_CLASS} aria-label={title}>
      <h2 className="font-display text-2xl leading-tight">{title}</h2>
      {children}
    </section>
  );
}


// =============================================================================
// =============================================================================
// P R O M E S S A

interface PromiseSheetProps {
  option: ExpeditionOptionView;
  chosen: PromiseOptionView;
  onChoose: (promise: number) => void;
}

// Um botão por Promessa liberada e o que a escolhida muda
export function PromiseSheet({ option, chosen, onChoose }: PromiseSheetProps) {
  return (
    <GateSheet title="Promessa">
      {option.promises.length > 1 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={`Promessa em ${option.name}`}
        >
          {option.promises.map((item) => (
            <Button
              key={item.promise}
              variant={item.promise === chosen.promise ? 'solid' : 'outline'}
              className="min-w-11 font-display text-xl! font-normal!"
              aria-pressed={item.promise === chosen.promise}
              onClick={() => onChoose(item.promise)}
            >
              {item.promise}
            </Button>
          ))}
        </div>
      )}
      <p className="font-bold">{describePromiseLevel(chosen, option.baseLevel)}</p>
      <p>{describeAggravations(chosen)}</p>
      <p>{describePromiseReward(chosen, option)}</p>
      <p>{describeRecord(option)}</p>
    </GateSheet>
  );
}


// =============================================================================
// =============================================================================
// P R E P A R O

interface PreparationSheetProps {
  preparations: readonly ExpeditionPreparationView[];
  chosenId: string | null;
  onChoose: (id: string | null) => void;
}

// Um preparo por expedição, opcional. Clicar no escolhido desfaz a escolha.
export function PreparationSheet({ preparations, chosenId, onChoose }: PreparationSheetProps) {
  return (
    <GateSheet title="Preparo">
      <p>Gaste Oferendas para mudar a próxima saída. Um por vez, pago ao partir.</p>
      <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-3">
        {preparations.map((preparation) => {
          const isChosen = preparation.id === chosenId;
          return (
            <li key={preparation.id} className="flex flex-col items-start gap-1.5">
              <span className="flex h-16 gap-2">
                {preparation.cost.map(({ id }) => (
                  <Drawing key={id} name={getOfferingArtName(id)} className="h-full w-auto" />
                ))}
              </span>
              <Button
                variant={isChosen ? 'solid' : 'outline'}
                className="text-base!"
                disabled={!preparation.canAfford}
                aria-pressed={isChosen}
                onClick={() => onChoose(isChosen ? null : preparation.id)}
              >
                {isChosen ? `${preparation.name} (escolhido)` : preparation.name}
              </Button>
              <p>{preparation.description}</p>
              <p className="text-sm">{describeCost(preparation)}</p>
            </li>
          );
        })}
      </ul>
    </GateSheet>
  );
}


// =============================================================================
// =============================================================================
// C O M O   É   A   S A Í D A

interface AboutSheetProps {
  list: ExpeditionListView;
  option: ExpeditionOptionView;
}

// Quem anda no mapa, quem sai e as regras
export function AboutSheet({ list, option }: AboutSheetProps) {
  return (
    <GateSheet title="Como é a saída">
      <p>
        <strong>Em {option.name}:</strong> {option.enemyNames.join(', ')}.{' '}
        {describeFootprints(option.footprints)}
      </p>
      <TeamText list={list} />
      <p>
        A comitiva sai junta e reveza no mapa: um em campo por vez, e as teclas 1, 2 e 3 trocam.
        Quem cai fica fora, e a expedição só acaba quando todos caem. As visagens perseguem e
        batem, e as ondas ficam mais fortes com o tempo. Volte pela passagem quando quiser: a bolsa
        vem inteira, mesmo se você cair. Quem aguenta {formatDuration(list.durationSeconds)}{' '}
        ganha {formatPercent(list.completionBonus)} a mais.
      </p>
      <p>
        Enquanto a comitiva está fora, a clareira para. Na volta, a bolsa rende pelo menos as
        Patacas e o XP que a clareira teria rendido no mesmo tempo, mesmo se você cair.
      </p>
      <p>
        O nível das visagens acompanha a força média de quem sai. Quanto mais forte a comitiva fica
        na clareira, mais fortes são as visagens e mais a bolsa rende. Levar alguém fraco para
        treinar deixa as visagens mais duras para ele.
      </p>
    </GateSheet>
  );
}

// Quem entra primeiro, com a vida e o golpe especial, e quem espera a vez
function TeamText({ list }: { list: ExpeditionListView }) {
  const { leaderName, leaderSpecial, relayMembers } = list;

  if (leaderName === null) {
    return null;
  }
  return (
    <>
      <p>
        <strong>Entra em campo primeiro:</strong> {leaderName}, com{' '}
        {formatNumber(list.leaderMaxHp)} de vida.
        {relayMembers.length > 0 &&
          ` Revezam com ele: ${relayMembers
            .map(({ name, key, specialName }) => `${name} (tecla ${key}, ${specialName})`)
            .join(' e ')}.`}
      </p>
      {leaderSpecial !== null && (
        <p>
          Golpe especial (espaço): <strong>{leaderSpecial.name}</strong>.{' '}
          {leaderSpecial.description} Recarrega em {formatDuration(leaderSpecial.cooldownSeconds)}.
        </p>
      )}
    </>
  );
}
