/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionBlessings.ts
 * O que faz: as bênçãos da expedição. A barra de bênção enche com visagens
 * derrotadas; cheia, a cena abre uma escolha com algumas bênçãos sorteadas e
 * para de andar até a pessoa escolher. A bênção escolhida vale até o fim da
 * partida. Decidido em 01/12/2026 (claude/design-bencaos.md, no projeto).
 *
 * Regras:
 *   - A bênção número n (contando de 0) pede blessingKillsFirst +
 *     n × blessingKillsStep visagens. As visagens que passam do ponto ficam na
 *     barra para a próxima.
 *   - O sorteio tira blessingOptions bênçãos diferentes, pelo peso. Ficam de fora
 *     as que chegaram ao máximo, as de encantado cujo dono não saiu ou caiu, e as
 *     que pedem pegadas quando não há mais pegada a pegar. No máximo uma de
 *     encantado por escolha.
 *   - Bênção de prêmio (toco e Botija, grantBlessingChoice): abre uma escolha igual, mas não
 *     desconta a barra nem encarece as próximas. Se a barra encher no mesmo passo, as duas
 *     escolhas abrem, uma depois da outra.
 *   - Bênção da comitiva: entra nos modificadores da partida (scene.modifiers =
 *     preparo vezes bênçãos), e vale para quem estiver em campo.
 *   - Bênção de encantado: deixa o golpe especial do dono mais forte e mais
 *     rápido (getSpecialPower e getSpecialCooldownFactor), seja quem for que
 *     estava em campo na escolha.
 *
 * Quem usa: src/domain/expeditionScene.ts (conta as visagens e para a cena com a
 * escolha aberta), src/domain/expeditionSpecials.ts (força do golpe) e a store
 * (chooseBlessing, pela tecla ou pelo clique).
 *
 * Pureza: chooseBlessing é pura. countBlessingKill e grantBlessingChoice alteram só a cena de
 * trabalho (o "draft" de advanceScene), como o resto do passo da cena.
 *
 * Mapa:
 *   1. Barra de bênção e bênção de prêmio
 *   2. Sorteio
 *   3. Escolha
 *   4. Efeitos na partida
 */

import { BALANCE } from '../data/balance';
import { BLESSINGS } from '../data/blessings';
import type { RandomSource } from '../utils/random';
import { getBlessing, hasBlessing } from './catalog';
import { canSpawnFootprint } from './expeditionFootprints';
import { applyModifierChanges } from './expeditionModifiers';
import type { BlessingDef, ExpeditionScene, RunModifiers } from './types';

// =============================================================================
// =============================================================================
// B A R R A   D E   B Ê N Ç Ã O   E   B Ê N Ç Ã O   D E   P R Ê M I O

/**
 * Quantas visagens a próxima bênção pede.
 *
 * Fórmula: blessingKillsFirst + bênçãos já escolhidas × blessingKillsStep, no mínimo 1.
 *
 * @param blessingsTaken Bênçãos já escolhidas nesta partida.
 * @returns Visagens que enchem a barra.
 */
export function getBlessingKillsNeeded(blessingsTaken: number): number {
  const needed = BALANCE.blessingKillsFirst + blessingsTaken * BALANCE.blessingKillsStep;
  return Math.max(1, Math.round(needed));
}

/**
 * Uma visagem derrotada enche a barra. Se encheu, abre a escolha (a cena para).
 *
 * @param draft Cena de trabalho. É alterada.
 * @param random Fonte de sorteio das bênçãos oferecidas.
 *
 * Caso de borda: com uma escolha já aberta, a visagem conta para a barra, mas não
 * abre outra escolha. Ela abre logo depois da escolha, se a barra continuar cheia.
 */
export function countBlessingKill(draft: ExpeditionScene, random: RandomSource): void {
  draft.blessingKills += 1;
  openNextOffer(draft, random);
}

/**
 * Dá uma escolha de bênção que não veio da barra (toco e Botija). Com outra escolha aberta, a do
 * prêmio espera e abre logo depois dela.
 *
 * @param draft Cena de trabalho. É alterada.
 * @param random Fonte de sorteio das bênçãos oferecidas.
 * @returns true se a escolha abriu ou vai abrir. False se não sobra bênção para ela, contando as
 *          escolhas que vêm antes: quem chama paga outra coisa no lugar.
 */
export function grantBlessingChoice(draft: ExpeditionScene, random: RandomSource): boolean {
  const { forest } = draft;
  const choicesBefore = forest.giftsWaiting + (draft.blessingOffer === null ? 0 : 1);

  if (countBlessingsLeft(draft) <= choicesBefore) {
    return false;
  }
  forest.giftsWaiting += 1;
  openNextOffer(draft, random);
  return true;
}

// Quantas bênçãos ainda dá para pegar, contando as vezes de cada uma
function countBlessingsLeft(scene: ExpeditionScene): number {
  return listAvailableBlessings(scene).reduce(
    (total, blessing) => total + blessing.maxStacks - (scene.blessings[blessing.id] ?? 0),
    0,
  );
}

// Nenhuma escolha aberta e uma a abrir: sorteia as opções. As de prêmio vêm antes da barra cheia.
// Sem nenhuma bênção disponível, não abre.
function openNextOffer(draft: ExpeditionScene, random: RandomSource): void {
  const { forest } = draft;
  const isGift = forest.giftsWaiting > 0;
  const isBarFull = draft.blessingKills >= getBlessingKillsNeeded(draft.blessingsTaken);

  if (draft.blessingOffer !== null || (!isGift && !isBarFull)) {
    return;
  }

  const options = rollBlessingOffer(draft, random);

  if (options.length === 0) {
    return;
  }
  draft.blessingOffer = options;
  forest.isGiftOffer = isGift;
  forest.giftsWaiting -= isGift ? 1 : 0;
}


// =============================================================================
// =============================================================================
// S O R T E I O

/**
 * Bênçãos que podem aparecer agora nesta cena.
 *
 * @param scene Cena atual.
 * @returns Bênçãos com peso, abaixo do máximo, com o dono de pé (nas de encantado) e com
 *          pegada a pegar (nas que pedem pegadas). Na ordem de src/data/blessings.ts.
 */
export function listAvailableBlessings(scene: ExpeditionScene): BlessingDef[] {
  const standing = new Set(
    scene.team.filter((member) => !member.isDown).map((member) => member.encantadoId),
  );
  const hasFootprintsLeft = scene.footprints.length > 0 || canSpawnFootprint(scene);

  return BLESSINGS.filter(
    (blessing) =>
      blessing.weight > 0 &&
      (scene.blessings[blessing.id] ?? 0) < blessing.maxStacks &&
      (blessing.encantadoId === null || standing.has(blessing.encantadoId)) &&
      (!blessing.needsFootprints || hasFootprintsLeft),
  );
}

/**
 * Sorteia as bênçãos de uma escolha, pelo peso, sem repetir.
 *
 * Algoritmo: tira uma por vez da lista de disponíveis, com chance proporcional ao
 * peso. Depois de tirar uma de encantado, as outras de encantado saem da lista.
 *
 * @param scene Cena atual. Não é alterada.
 * @param random Fonte de sorteio.
 * @returns Até blessingOptions ids. Vazio se nenhuma bênção estiver disponível.
 */
export function rollBlessingOffer(scene: ExpeditionScene, random: RandomSource): string[] {
  let pool = listAvailableBlessings(scene);
  const offer: string[] = [];

  while (offer.length < BALANCE.blessingOptions && pool.length > 0) {
    const picked = pickByWeight(pool, random);
    offer.push(picked.id);
    pool = pool.filter(
      (blessing) =>
        blessing.id !== picked.id &&
        (picked.encantadoId === null || blessing.encantadoId === null),
    );
  }

  return offer;
}

// Uma bênção da lista, com chance proporcional ao peso. A lista não pode estar vazia.
function pickByWeight(pool: readonly BlessingDef[], random: RandomSource): BlessingDef {
  const total = pool.reduce((sum, blessing) => sum + blessing.weight, 0);
  let roll = random() * total;

  for (const blessing of pool) {
    roll -= blessing.weight;

    if (roll < 0) {
      return blessing;
    }
  }

  // Arredondamento: o sorteio caiu bem no fim da lista
  return pool[pool.length - 1] as BlessingDef;
}


// =============================================================================
// =============================================================================
// E S C O L H A

/**
 * A pessoa escolhe uma das bênçãos oferecidas. A cena volta a andar.
 *
 * A bênção entra na lista da partida, a barra desconta o que ela pediu e os
 * modificadores são refeitos (preparo vezes bênçãos). A de prêmio não mexe na barra
 * nem no preço das próximas. Se houver outro prêmio esperando, ou se a barra
 * continuar cheia, outra escolha abre na hora.
 *
 * Função pura: não altera "scene".
 *
 * @param scene Cena com a escolha aberta.
 * @param index Posição da bênção na escolha (0 é a tecla 1).
 * @param random Fonte de sorteio, para uma escolha seguinte.
 * @returns Cena nova. A mesma cena, sem mudança, se não houver escolha aberta ou se a
 *          posição não existir.
 */
export function chooseBlessing(
  scene: ExpeditionScene,
  index: number,
  random: RandomSource,
): ExpeditionScene {
  const blessingId = scene.blessingOffer?.[index];

  if (blessingId === undefined || !hasBlessing(blessingId)) {
    return scene;
  }

  const draft = structuredClone(scene);

  if (!draft.forest.isGiftOffer) {
    draft.blessingKills -= getBlessingKillsNeeded(draft.blessingsTaken);
    draft.blessingsTaken += 1;
  }
  draft.blessings[blessingId] = (draft.blessings[blessingId] ?? 0) + 1;
  draft.modifiers = getBlessedModifiers(draft.baseModifiers, draft.blessings);
  draft.blessingOffer = null;
  draft.forest.isGiftOffer = false;
  openNextOffer(draft, random);
  return draft;
}


// =============================================================================
// =============================================================================
// E F E I T O S   N A   P A R T I D A

/**
 * Modificadores da partida com as bênçãos da comitiva.
 *
 * @param base Modificadores do preparo.
 * @param blessings Bênçãos escolhidas: id -> vezes. Ids que não existem são ignorados.
 * @returns Modificadores novos. As bênçãos de encantado não mudam nada aqui.
 */
export function getBlessedModifiers(
  base: Readonly<RunModifiers>,
  blessings: Readonly<Record<string, number>>,
): RunModifiers {
  let modifiers: RunModifiers = { ...base };

  for (const [blessingId, stacks] of Object.entries(blessings)) {
    if (hasBlessing(blessingId)) {
      modifiers = applyModifierChanges(modifiers, getBlessing(blessingId).modifiers, stacks);
    }
  }

  return modifiers;
}

// Força do golpe especial de um encantado, pelas bênçãos dele (1: nenhuma mudança)
export function getSpecialPower(scene: ExpeditionScene, encantadoId: string): number {
  return multiplyPersonal(scene, encantadoId, (blessing) => blessing.specialPower);
}

// Fator da recarga do golpe especial de um encantado, pelas bênçãos dele (1: nenhuma mudança)
export function getSpecialCooldownFactor(scene: ExpeditionScene, encantadoId: string): number {
  return multiplyPersonal(scene, encantadoId, (blessing) => blessing.specialCooldown);
}

// Multiplica um número das bênçãos de encantado deste dono, uma vez por vez escolhida
function multiplyPersonal(
  scene: ExpeditionScene,
  encantadoId: string,
  read: (blessing: BlessingDef) => number,
): number {
  let factor = 1;

  for (const [blessingId, stacks] of Object.entries(scene.blessings)) {
    if (!hasBlessing(blessingId)) {
      continue;
    }

    const blessing = getBlessing(blessingId);

    if (blessing.encantadoId === encantadoId) {
      factor *= read(blessing) ** stacks;
    }
  }

  return factor;
}
