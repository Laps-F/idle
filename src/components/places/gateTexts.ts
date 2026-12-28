/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/gateTexts.ts
 * O que faz: as frases da Porteira sobre Promessa, preparo e pegadas. Só junta o que o seletor já
 * calculou (src/store/expeditionSelectors.ts).
 *
 * Mapa:
 *   1. Promessa numa linha
 *   2. Promessa por extenso
 *   3. Preparo e pegadas
 */

import type {
  ExpeditionOptionView,
  ExpeditionPreparationView,
  PromiseOptionView,
} from '../../store/expeditionSelectors';
import type { NamedAmount } from '../../store/selectors';
import { formatCount, formatDuration, formatNumber, formatPercent } from '../../utils/format';

// =============================================================================
// =============================================================================
// P R O M E S S A   N U M A   L I N H A

// "Cobra: Cerco, Jeito apressado. Paga: +60% e 2 Raízes."
export function summarizePromise(promise: PromiseOptionView): string {
  if (promise.promise === 0) {
    return 'Não cobra nada e não rende Raízes.';
  }
  const roots = promise.rootsReward > 0 ? ` e ${formatRoots(promise.rootsReward)}` : '';
  return `Cobra: ${listAggravations(promise)}. Paga: +${formatPercent(promise.lootBonus)}${roots}.`;
}

function listAggravations({ aggravations }: PromiseOptionView): string {
  const names = aggravations.map(({ name, times }) =>
    times > 1 ? `${name} (${times} vezes)` : name,
  );
  return names.length === 0 ? 'nenhum' : names.join(', ');
}

function formatRoots(amount: number): string {
  return formatCount(amount, 'Raiz', 'Raízes');
}


// =============================================================================
// =============================================================================
// P R O M E S S A   P O R   E X T E N S O

// "Promessa 2: visagens nível 16, seu nível 13." (a 0 diz que acompanha o seu)
export function describePromiseLevel(promise: PromiseOptionView, baseLevel: number): string {
  const levels = `visagens nível ${promise.level}, seu nível ${baseLevel}`;
  const note = promise.isFixedLevel ? '' : ' (a Promessa 0 acompanha a força de quem sai)';
  return `Promessa ${promise.promise}: ${levels}${note}.`;
}

// "Agravos: Cerco, Jeito apressado. Corpo-Seco chega em 3min 40s."
export function describeAggravations(promise: PromiseOptionView): string {
  const arrival = formatDuration(promise.bossArrivalSeconds);
  return `Agravos: ${listAggravations(promise)}. Corpo-Seco chega em ${arrival}.`;
}

// O que vencer o Corpo-Seco nesta Promessa rende
export function describePromiseReward(
  promise: PromiseOptionView,
  option: ExpeditionOptionView,
): string {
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
    return ` e só ${formatRoots(amount)}, por estar muito abaixo da sua força`;
  }
  return ` e ${formatCount(amount, 'Raiz guardada', 'Raízes guardadas')} para a próxima Rebrota`;
}

// "Recorde: Promessa 3, edição 2." ou "Recorde: nenhuma Promessa cumprida ainda."
export function describeRecord(option: ExpeditionOptionView): string {
  if (option.record < 0) {
    return 'Recorde: nenhuma Promessa cumprida ainda.';
  }
  const edition = option.recordEdition === null ? '' : `, edição ${option.recordEdition}`;
  return `Recorde: Promessa ${option.record}${edition}.`;
}


// =============================================================================
// =============================================================================
// P R E P A R O   E   P E G A D A S

// "Custa 3 Mel silvestre (você tem 5)"
export function describeCost(preparation: ExpeditionPreparationView): string {
  const parts = preparation.cost.map((item, index) => {
    const have = preparation.have[index]?.amount ?? 0;
    return `${formatNumber(item.amount)} ${item.name} (você tem ${formatNumber(have)})`;
  });
  return `Custa ${parts.join(' e ')}.`;
}

// "Pegadas: Caipora (faltam 3), depois de laço", ou só as de laço quando ninguém precisa
// de Rastro para o pacto
export function describeFootprints(footprints: readonly NamedAmount[]): string {
  const bondText = 'de laço, para quem estiver em campo ao pegar';

  if (footprints.length === 0) {
    return `Pegadas: ${bondText}.`;
  }

  const names = footprints.map(({ name, amount }) => `${name} (faltam ${formatNumber(amount)})`);
  return `Pegadas: ${names.join(', ')}; depois, ${bondText}.`;
}
