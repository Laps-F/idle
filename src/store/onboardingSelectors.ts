/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/onboardingSelectors.ts
 * O que faz: diz o que já pode aparecer para quem está começando. O jogo novo abre só com a luta,
 * e cada coisa (aqui, uma "porta": um lugar da clareira ou um bloco dentro dele) nasce quando
 * passa a servir, com uma frase curta. A tabela é a da seção 6 de docs/direcao-
 * arte/01c-abertura.md.
 *
 * O gatilho só lê dado que nunca volta atrás, nem na Rebrota: estatísticas, Diário, Rastros,
 * amuletos, laços, edição e recordes. Nada disso é gravado de novo: sai do salvamento de hoje.
 *
 * O que a pessoa já viu nascer mora no navegador, fora do salvamento (src/components/guide/
 * guideProgress.ts). Jogo de antes desta tabela não tem essa marca, e abre com tudo.
 *
 * Mapa:
 *   1. Portas
 *   2. Gatilhos
 *   3. Uma novidade por vez
 *   4. Seletores
 */

import { DOORS_CONFIG, EXPEDITION_MAPS, UPGRADES } from '../data';
import { canRebrota, isJuazeiroRevealed } from '../domain/rebrota';
import { getEncantadoName } from './expeditionSelectors';
import { createStableSelector } from './selectorTools';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// P O R T A S

// Os quatro lugares da clareira, cada um uma tela
export type PlaceId = 'venda' | 'porteira' | 'fogueira' | 'juazeiro';

// Onde uma porta mora: num lugar ou na própria clareira
export type DoorPlace = PlaceId | 'clareira';

export type DoorId =
  | 'venda'
  | 'porteira'
  | 'amuletos'
  | 'fogueira'
  | 'preparo'
  | 'brejo'
  | 'promessas'
  | 'lacos'
  | 'estagios'
  | 'juazeiro'
  | 'rebrota'
  | 'venda-nova';

interface DoorDef {
  id: DoorId;
  place: DoorPlace; // onde a pessoa vê a novidade
  isReady: (snapshot: GameSnapshot) => boolean;
  getPhrase: (snapshot: GameSnapshot) => string | null; // null: nasce calada, só com o carimbo
  isQuiet?: boolean; // não segura a fila: as outras não esperam por ela
}

// Na ordem em que nascem quando duas ficam prontas juntas
const DOORS: readonly DoorDef[] = [
  {
    id: 'venda',
    place: 'venda',
    isReady: ({ stats }) => stats.totalGoldEarned >= getUpgradePrice(0),
    getPhrase: () => 'Já dá para comprar. Abra a Venda.',
  },
  {
    id: 'porteira',
    place: 'porteira',
    isReady: ({ stats }) => stats.bossesDefeated + stats.bossesFailed >= 1,
    getPhrase: () => 'A porteira abriu. A mata espera por você.',
  },
  {
    id: 'amuletos',
    place: 'fogueira',
    isReady: (snapshot) => hasReturned(snapshot) && snapshot.stats.amuletsFound >= 1,
    getPhrase: () => 'Um amuleto! Vista em alguém, na Fogueira.',
  },
  {
    id: 'fogueira',
    place: 'fogueira',
    isReady: (snapshot) =>
      hasReturned(snapshot) &&
      (snapshot.stats.amuletsFound >= 1 ||
        hasTrail(snapshot) ||
        Object.keys(snapshot.roster).length >= 2),
    // Sem Rastro, a frase mentiria: a comitiva e o Almanaque nascem calados
    getPhrase: (snapshot) => (hasTrail(snapshot) ? 'Tem Rastro de alguém. Veja quem é.' : null),
  },
  {
    id: 'preparo',
    place: 'porteira',
    isReady: ({ expeditionLog }) => expeditionLog.length >= DOORS_CONFIG.preparationTrips,
    getPhrase: () => 'Leve algo no bornal. É opcional.',
  },
  {
    id: 'brejo',
    place: 'porteira',
    isReady: (snapshot) =>
      snapshot.expeditionLog.length >= DOORS_CONFIG.secondMapTrips || hasPromiseRecord(snapshot),
    getPhrase: () => 'Achou outro caminho: Brejo Escuro.',
  },
  {
    id: 'promessas',
    place: 'porteira',
    isReady: (snapshot) =>
      snapshot.expeditionLog.length >= DOORS_CONFIG.promiseTrips ||
      snapshot.expeditionLog.some(({ bossReached }) => bossReached) ||
      hasPromiseRecord(snapshot),
    getPhrase: () => 'Prometa mais e a bolsa rende mais.',
  },
  {
    id: 'lacos',
    place: 'fogueira',
    isReady: (snapshot) => findBonded(snapshot) !== null,
    getPhrase: (snapshot) => {
      const id = findBonded(snapshot);
      return id === null ? null : `${getEncantadoName(id)} lembra de você. O laço apertou.`;
    },
  },
  {
    id: 'estagios',
    place: 'clareira',
    isReady: ({ maxStage, recordStage, stats }) =>
      Math.max(maxStage, recordStage) >= DOORS_CONFIG.stageChoiceStage || stats.bossesFailed >= 1,
    // Só para quem travou. Quem só avançou vê os botões nascerem, sem frase
    getPhrase: ({ stats }) =>
      stats.bossesFailed >= 1 ? 'Travou? Volte um estágio e junte força.' : null,
  },
  {
    id: 'juazeiro',
    place: 'juazeiro',
    isReady: (snapshot) => hasReturned(snapshot) && isJuazeiroRevealed(snapshot),
    getPhrase: () => 'O juazeiro acordou. Ele guarda o que fica.',
  },
  {
    id: 'rebrota',
    place: 'juazeiro',
    isReady: (snapshot) => canRebrota(snapshot),
    getPhrase: () => 'Dá para recomeçar, com raiz mais funda.',
  },
  {
    id: 'venda-nova',
    place: 'venda',
    isReady: ({ stats }) => stats.totalGoldEarned >= getUpgradePrice(1),
    getPhrase: () => 'Chegou coisa nova na Venda.',
    isQuiet: true,
  },
];


// =============================================================================
// =============================================================================
// G A T I L H O S

// Preço de partida da melhoria nesta posição da tabela
function getUpgradePrice(index: number): number {
  return UPGRADES[index]?.baseCost ?? Infinity;
}

// Já voltou de uma expedição. O Diário só cresce quando uma termina.
function hasReturned({ expeditionLog }: GameSnapshot): boolean {
  return expeditionLog.length >= 1;
}

function hasTrail({ trails }: GameSnapshot): boolean {
  return Object.values(trails).some((amount) => amount > 0);
}

function hasPromiseRecord({ promiseRecords }: GameSnapshot): boolean {
  return Object.values(promiseRecords).some(({ best }) => best >= 0);
}

// Quem já tem laço, o mais apertado primeiro
function findBonded({ roster }: GameSnapshot): string | null {
  const bonded = Object.values(roster).filter(({ bond }) => bond > 0);
  return bonded.sort((one, other) => other.bond - one.bond)[0]?.id ?? null;
}


// =============================================================================
// =============================================================================
// U M A   N O V I D A D E   P O R   V E Z

export interface DoorProgress {
  opened: readonly DoorId[]; // as que já nasceram, na ordem
  seen: readonly DoorId[]; // as que a pessoa já abriu
}

// O que se sabe da última novidade
export interface DoorPace {
  hasReturned: boolean; // já voltou de alguma expedição
  getAge: (id: DoorId) => number; // há quantos segundos nasceu. Infinity: não se sabe
  isNewTrip: boolean; // houve uma expedição desde a última que nasceu
}

/**
 * Qual porta nasce agora.
 *
 * Antes da primeira expedição, abrir uma já libera a próxima: são só a Venda e a Porteira. Depois
 * dela há muita coisa pronta de uma vez, e abrir não basta: a próxima espera um minuto, ou a volta
 * da expedição seguinte. Sem isto, eram cinco frases em 30 segundos.
 *
 * @param ready As que já podem nascer, na ordem da tabela (selectReadyDoors).
 * @param progress O que já nasceu e o que já foi visto.
 * @param pace O ritmo até aqui.
 * @returns A porta, ou null se não há nenhuma ou se é cedo.
 */
export function pickNextDoor(
  ready: readonly DoorId[],
  { opened, seen }: DoorProgress,
  { hasReturned, getAge, isNewTrip }: DoorPace,
): DoorId | null {
  const isWaiting = opened.some(
    (id) =>
      getDoor(id).isQuiet !== true &&
      getAge(id) < DOORS_CONFIG.waitSeconds &&
      (hasReturned ? !isNewTrip : !seen.includes(id)),
  );

  if (isWaiting) {
    return null;
  }
  return ready.find((id) => !opened.includes(id)) ?? null;
}

function getDoor(id: DoorId): DoorDef {
  const door = DOORS.find((candidate) => candidate.id === id);
  if (door === undefined) {
    throw new Error(`Porta desconhecida: ${id}`);
  }
  return door;
}

// Lugar em que a novidade está
export function getDoorPlace(id: DoorId): DoorPlace {
  return getDoor(id).place;
}

// A frase que apresenta a porta, ou null se ela nasce calada
export function getDoorPhrase(id: DoorId, snapshot: GameSnapshot): string | null {
  return getDoor(id).getPhrase(snapshot);
}

/**
 * A frase para mostrar agora: a da porta mais nova que a pessoa ainda não abriu. "Chegou coisa nova
 * na Venda" cede a qualquer outra, senão ela cobriria a da Porteira. Dentro de um lugar, só as
 * dele: as outras esperam a volta.
 *
 * @param progress O que já nasceu e o que já foi visto.
 * @param snapshot Estado atual.
 * @param place Onde a pessoa está.
 * @returns A frase, ou null se não há nenhuma.
 */
export function getCurrentPhrase(
  progress: DoorProgress,
  snapshot: GameSnapshot,
  place: DoorPlace,
): string | null {
  const phrases = listNewDoors(progress, place).map((id) => getDoorPhrase(id, snapshot));
  return phrases.find((phrase) => phrase !== null) ?? null;
}

/**
 * O lugar novo que chama na clareira: o da frase que está na tela ou, sem frase, o que abriu por
 * último. Assim a frase e o desenho falam do mesmo lugar. Null: nenhum lugar novo.
 */
export function getNewestPlace(progress: DoorProgress, snapshot: GameSnapshot): PlaceId | null {
  const doors = listNewDoors(progress, 'clareira').filter((id) => getDoorPlace(id) !== 'clareira');
  const newest = doors.find((id) => getDoorPhrase(id, snapshot) !== null) ?? doors[0];
  const place = newest === undefined ? null : getDoorPlace(newest);
  return place === 'clareira' ? null : place;
}

// As que a pessoa ainda não viu, da mais nova para a mais antiga. As quietas vêm depois.
function listNewDoors({ opened, seen }: DoorProgress, place: DoorPlace): DoorId[] {
  const waiting = opened
    .filter((id) => !seen.includes(id))
    .filter((id) => place === 'clareira' || getDoorPlace(id) === place)
    .reverse();
  const isQuiet = (id: DoorId) => getDoor(id).isQuiet === true;
  return [...waiting.filter((id) => !isQuiet(id)), ...waiting.filter(isQuiet)];
}

// Se o texto é o id de uma porta que existe, para conferir o que veio do navegador
export function isDoorId(value: unknown): value is DoorId {
  return DOORS.some(({ id }) => id === value);
}


// =============================================================================
// =============================================================================
// S E L E T O R E S

// As portas que já podem nascer, na ordem da tabela
export const selectReadyDoors = createStableSelector((snapshot): DoorId[] =>
  DOORS.filter((door) => door.isReady(snapshot)).map(({ id }) => id),
);

// As melhorias que quem começa já pode ver: as que as Patacas ganhas até hoje já pagariam
export const selectKnownUpgradeIds = createStableSelector((snapshot): string[] =>
  UPGRADES.filter(
    ({ id, baseCost }) =>
      snapshot.stats.totalGoldEarned >= baseCost || (snapshot.upgrades[id] ?? 0) > 0,
  ).map(({ id }) => id),
);

// O que se diz no segundo zero, com nada aberto ainda. Null sem comitiva.
export function selectFirstPhrase(snapshot: GameSnapshot): string | null {
  const leaderId = snapshot.party[0];
  return leaderId === undefined
    ? null
    : `${getEncantadoName(leaderId)} já está lutando. Visagem que cai deixa Patacas.`;
}

/**
 * O que se diz na primeira vez dentro da Venda, até a pessoa entender para que ela serve.
 *
 * @returns A frase, ou null para quem já saiu em expedição ou já comprou mais de uma vez.
 */
export function selectShopPhrase(snapshot: GameSnapshot): string | null {
  const leaderId = snapshot.party[0];
  const bought = Object.values(snapshot.upgrades).reduce((sum, level) => sum + level, 0);

  if (leaderId === undefined || hasReturned(snapshot) || bought > 1) {
    return null;
  }
  return bought === 0
    ? `Reza forte: ${getEncantadoName(leaderId)} bate mais.`
    : 'Boa! Volte e veja a luta.';
}

// Já voltou de alguma expedição
export function selectHasReturned(snapshot: GameSnapshot): boolean {
  return hasReturned(snapshot);
}

// O mapa que toda pessoa já tem. Os outros nascem com a porta "brejo".
export function isFirstMap(mapId: string): boolean {
  return mapId === EXPEDITION_MAPS[0]?.id;
}
