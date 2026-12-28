/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/ExpeditionsPanel.tsx
 * O que faz: a aba "Porteira" da clareira, de onde se parte em expedição. Abre com uma frase, e o
 * resto da explicação fica em "Como funciona", que a pessoa abre se quiser. Mostra quem sairia e
 * com quanta vida, e lista os mapas com o nível, o traço do mapa, as visagens, de quem são as
 * pegadas que podem surgir e o botão de partir. Antes de partir dá para escolher um preparo pago
 * com Oferendas e, em cada mapa, a Promessa (nível das visagens, agravos, bônus, Raízes da
 * primeira vez e o recorde do mapa). No fim fica o Diário de Expedições (ExpeditionLogPanel.tsx).
 * Só formata o que recebe do seletor. As escolhas de preparo e de Promessa são estado só da tela:
 * quem confere e paga é a store (startExpedition).
 *
 * Os mapas vêm primeiro, para "Partir" caber na tela. O resto fica em linhas que abrem.
 *
 * Em jogo começado do zero, o preparo, o segundo mapa e as Promessas aparecem depois de algumas
 * saídas (src/store/onboardingSelectors.ts). Antes das Promessas, a saída é sempre na 0.
 *
 * Mapa:
 *   1. Aba
 *   2. Como funciona
 *   3. Quem sai
 *   4. Preparos
 *   5. Promessas
 *   6. Textos
 */

import { useState } from 'react';
import { selectExpeditionList } from '../../store/expeditionSelectors';
import { isFirstMap, selectHasReturned } from '../../store/onboardingSelectors';
import type {
  ExpeditionListView,
  ExpeditionOptionView,
  ExpeditionPreparationView,
  PartyLeaderOptionView,
  PromiseOptionView,
} from '../../store/expeditionSelectors';
import type { NamedAmount } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatCount, formatDuration, formatNumber, formatPercent } from '../../utils/format';
import { useOpenDoors } from '../guide/guideProgress';
import { Button } from '../ui/Button';
import { ExpeditionLogPanel } from './ExpeditionLogPanel';

// =============================================================================
// =============================================================================
// A B A

const CARD_CLASS = 'space-y-1 border-2 border-tinta bg-jornal p-3';

// Lista de mapas e o botão de partir
export function ExpeditionsPanel() {
  const list = useGameStore(selectExpeditionList);
  const startExpedition = useGameStore((store) => store.startExpedition);
  const setPartyLeader = useGameStore((store) => store.setPartyLeader);
  const canStart = list.leaderName !== null;
  // Escolha só da tela, até partir. Preparo que deixou de caber no inventário vira "nenhum".
  const [chosenId, setChosenId] = useState<string | null>(null);
  const chosen = list.preparations.find((item) => item.id === chosenId && item.canAfford) ?? null;
  // Promessa escolhida em cada mapa. Sem escolha: a de abertura (openingPromise).
  const [chosenPromises, setChosenPromises] = useState<Record<string, number>>({});
  const hasReturned = useGameStore(selectHasReturned);
  const { isGrowing, has } = useOpenDoors();
  const hasPromises = has('promessas');
  const options = list.options.filter(({ id }) => has('brejo') || isFirstMap(id));

  return (
    <div className="space-y-3">
      <p className="text-base font-bold">Leve a bolsa. Ela sempre volta inteira.</p>
      <p className="text-sm">
        {canStart
          ? `Entra em campo primeiro: ${list.leaderName}, com ${formatNumber(list.leaderMaxHp)}` +
            ' de vida.'
          : 'Escolha um encantado para começar antes de sair.'}
      </p>
      <LeaderPicker members={list.partyMembers} onChoose={setPartyLeader} />
      <ul className="space-y-2">
        {options.map((option) => {
          const promise = pickPromise(option, hasPromises ? chosenPromises[option.id] : 0);
          return (
            <li key={option.id} className={CARD_CLASS}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg leading-none">{option.name}</h3>
                <span className="text-xs">nível {promise.level}</span>
              </div>
              <p className="text-xs font-bold">{option.trait}</p>
              {hasPromises && (
                <PromisePicker
                  option={option}
                  chosen={promise}
                  onChoose={(value) =>
                    setChosenPromises((current) => ({ ...current, [option.id]: value }))
                  }
                />
              )}
              <Button
                size="small"
                variant="solid"
                disabled={!canStart}
                onClick={() => {
                  if (startExpedition(option.id, chosen?.id ?? null, promise.promise)) {
                    setChosenId(null);
                  }
                }}
              >
                Partir para {option.name}
                {chosen === null ? '' : ` com ${chosen.name}`}
                {hasPromises && ` (Promessa ${promise.promise})`}
              </Button>
              <p className="text-xs">{option.enemyNames.join(', ')}</p>
              <p className="text-xs">{describeFootprints(option.footprints)}</p>
            </li>
          );
        })}
      </ul>
      {has('preparo') && (
        <PreparationPicker
          preparations={list.preparations}
          chosenId={chosen?.id ?? null}
          onChoose={setChosenId}
        />
      )}
      <HowItWorks list={list} />
      {(!isGrowing || hasReturned) && <ExpeditionLogPanel />}
    </div>
  );
}


// =============================================================================
// =============================================================================
// C O M O   F U N C I O N A

// A explicação inteira, fechada até a pessoa pedir
function HowItWorks({ list }: { list: ExpeditionListView }) {
  return (
    <details className={CARD_CLASS}>
      <summary className="cursor-pointer text-sm font-bold">Como funciona</summary>
      <p className="text-sm">
        A comitiva sai junta e reveza no mapa: um em campo por vez, e as teclas 1, 2 e 3 trocam.
        Quem cai fica fora, e a expedição só acaba quando todos caem. As visagens perseguem e
        batem, e as ondas ficam mais fortes com o tempo. Volte pela passagem quando quiser: a bolsa
        vem inteira, mesmo se você cair. Quem aguenta {formatDuration(list.durationSeconds)}{' '}
        ganha {formatPercent(list.completionBonus)} a mais.
      </p>
      <p className="text-sm">
        Enquanto a comitiva está fora, a clareira para. Na volta, a bolsa rende pelo menos as
        Patacas e o XP que a clareira teria rendido no mesmo tempo, mesmo se você cair.
      </p>
      <p className="text-sm">
        O nível das visagens acompanha a força média de quem sai. Quanto mais forte a comitiva fica
        na clareira, mais fortes são as visagens e mais a bolsa rende. Levar alguém fraco para
        treinar deixa as visagens mais duras para ele.
      </p>
      {list.relayMembers.length > 0 && (
        <p className="text-sm">
          Revezam com ele:{' '}
          {list.relayMembers
            .map((member) => `${member.name} (tecla ${member.key}, ${member.specialName})`)
            .join(' e ')}
          .
        </p>
      )}
      {list.leaderSpecial !== null && (
        <p className="text-sm">
          Golpe especial (espaço): <strong>{list.leaderSpecial.name}</strong>.{' '}
          {list.leaderSpecial.description} Recarrega em{' '}
          {formatDuration(list.leaderSpecial.cooldownSeconds)}.
        </p>
      )}
    </details>
  );
}


// =============================================================================
// =============================================================================
// Q U E M   S A I

interface LeaderPickerProps {
  members: readonly PartyLeaderOptionView[];
  onChoose: (id: string) => void;
}

// Um botão por encantado da comitiva. O marcado entra em campo primeiro. Com um só, não aparece.
function LeaderPicker({ members, onChoose }: LeaderPickerProps) {
  if (members.length < 2) {
    return null;
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Quem entra primeiro"
    >
      <span className="text-xs">Trocar quem entra primeiro:</span>
      {members.map((member) => (
        <Button
          key={member.id}
          size="small"
          variant={member.isLeader ? 'solid' : 'outline'}
          aria-pressed={member.isLeader}
          onClick={() => onChoose(member.id)}
          title={`Golpe especial: ${member.specialName}`}
        >
          {member.name}
        </Button>
      ))}
    </div>
  );
}


// =============================================================================
// =============================================================================
// P R E P A R O S

interface PreparationPickerProps {
  preparations: readonly ExpeditionPreparationView[];
  chosenId: string | null;
  onChoose: (id: string | null) => void;
}

// Um preparo por expedição, opcional, numa linha que abre. Clicar no escolhido desfaz a escolha.
function PreparationPicker({ preparations, chosenId, onChoose }: PreparationPickerProps) {
  const chosen = preparations.find(({ id }) => id === chosenId);

  return (
    <details className={CARD_CLASS} aria-label="Preparo antes de partir">
      <summary className="cursor-pointer text-sm font-bold">
        Preparo (opcional){chosen === undefined ? '' : `: ${chosen.name}`}
      </summary>
      <p className="text-xs">
        Gaste Oferendas para mudar a próxima expedição. Um preparo por vez, pago ao partir.
      </p>
      <ul className="space-y-2">
        {preparations.map((preparation) => {
          const isChosen = preparation.id === chosenId;
          return (
            <li key={preparation.id} className={CARD_CLASS}>
              <Button
                size="small"
                variant={isChosen ? 'solid' : 'outline'}
                disabled={!preparation.canAfford}
                aria-pressed={isChosen}
                onClick={() => onChoose(isChosen ? null : preparation.id)}
              >
                {isChosen ? `${preparation.name} (escolhido)` : preparation.name}
              </Button>
              <p className="text-xs">{preparation.description}</p>
              <p className="text-xs">{describeCost(preparation)}</p>
            </li>
          );
        })}
      </ul>
    </details>
  );
}


// =============================================================================
// =============================================================================
// P R O M E S S A S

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

interface PromisePickerProps {
  option: ExpeditionOptionView;
  chosen: PromiseOptionView;
  onChoose: (promise: number) => void;
}

// Um botão por Promessa liberada e o que a escolhida muda
function PromisePicker({ option, chosen, onChoose }: PromisePickerProps) {
  return (
    <div className="space-y-1">
      {option.promises.length > 1 && (
        <div
          className="flex flex-wrap items-center gap-1"
          role="group"
          aria-label={`Promessa em ${option.name}`}
        >
          <span className="text-xs">Promessa:</span>
          {option.promises.map((item) => (
            <Button
              key={item.promise}
              size="small"
              variant={item.promise === chosen.promise ? 'solid' : 'outline'}
              aria-pressed={item.promise === chosen.promise}
              onClick={() => onChoose(item.promise)}
            >
              {item.promise}
            </Button>
          ))}
        </div>
      )}
      <p className="text-xs">{describePromiseLevel(chosen, option.baseLevel)}</p>
      <p className="text-xs">{describeAggravations(chosen)}</p>
      <p className="text-xs">{describePromiseReward(chosen, option)}</p>
      <p className="text-xs">{describeRecord(option)}</p>
    </div>
  );
}


// =============================================================================
// =============================================================================
// T E X T O S

// "Promessa 2: visagens nível 16, seu nível 13." (a 0 diz que acompanha o seu)
function describePromiseLevel(promise: PromiseOptionView, baseLevel: number): string {
  const levels = `visagens nível ${promise.level}, seu nível ${baseLevel}`;
  const note = promise.isFixedLevel ? '' : ' (a Promessa 0 acompanha a força de quem sai)';
  return `Promessa ${promise.promise}: ${levels}${note}.`;
}

// "Agravos: Cerco, Jeito apressado. Corpo-Seco chega em 3min 40s."
function describeAggravations(promise: PromiseOptionView): string {
  const names = promise.aggravations.map(({ name, times }) =>
    times > 1 ? `${name} (${times} vezes)` : name,
  );
  const list = names.length === 0 ? 'nenhum' : names.join(', ');
  return `Agravos: ${list}. Corpo-Seco chega em ${formatDuration(promise.bossArrivalSeconds)}.`;
}

// O que vencer o Corpo-Seco nesta Promessa rende
function describePromiseReward(promise: PromiseOptionView, option: ExpeditionOptionView): string {
  if (promise.promise === 0) {
    const isFirstUnlocked = option.promises.some((item) => item.promise === 1);
    const unlock = isFirstUnlocked ? '' : ' e libera a Promessa 1';
    return `Vencer o Corpo-Seco cumpre a Promessa${unlock}. A Promessa 0 não rende Raízes.`;
  }

  const bonus = `+${formatPercent(promise.lootBonus)} de Patacas e XP na bolsa`;
  return `Vencer o Corpo-Seco cumpre a Promessa: ${bonus}${describeRoots(promise)}.`;
}

// Raízes da Promessa, e por que são poucas ou nenhuma
function describeRoots(promise: PromiseOptionView): string {
  const amount = promise.rootsReward;

  if (amount <= 0) {
    return '. Só rende Raízes acima do seu recorde';
  }
  if (promise.isRootsReduced) {
    return ` e só ${formatCount(amount, 'Raiz', 'Raízes')}, por estar muito abaixo da sua força`;
  }
  return ` e ${formatCount(amount, 'Raiz guardada', 'Raízes guardadas')} para a próxima Rebrota`;
}

// "Recorde: Promessa 3, edição 2." ou "Recorde: nenhuma Promessa cumprida ainda."
function describeRecord(option: ExpeditionOptionView): string {
  if (option.record < 0) {
    return 'Recorde: nenhuma Promessa cumprida ainda.';
  }
  const edition = option.recordEdition === null ? '' : `, edição ${option.recordEdition}`;
  return `Recorde: Promessa ${option.record}${edition}.`;
}

// "Custa 3 Mel silvestre (você tem 5)"
function describeCost(preparation: ExpeditionPreparationView): string {
  const parts = preparation.cost.map((item, index) => {
    const have = preparation.have[index]?.amount ?? 0;
    return `${formatNumber(item.amount)} ${item.name} (você tem ${formatNumber(have)})`;
  });
  return `Custa ${parts.join(' e ')}.`;
}

// "Pegadas: Caipora (faltam 3), depois de laço", ou só as de laço quando ninguém precisa
// de Rastro para o pacto
function describeFootprints(footprints: readonly NamedAmount[]): string {
  const bondText = 'de laço, para quem estiver em campo ao pegar';

  if (footprints.length === 0) {
    return `Pegadas: ${bondText}.`;
  }

  const names = footprints.map(({ name, amount }) => `${name} (faltam ${formatNumber(amount)})`);
  return `Pegadas: ${names.join(', ')}; depois, ${bondText}.`;
}
