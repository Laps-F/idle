/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/onboardingSelectors.ts
 * O que faz: diz o que já pode aparecer para quem está começando. O jogo novo abre só com a luta, e
 * cada lugar (aqui, uma "porta": aba ou bloco dentro de uma aba) nasce quando passa a servir, com
 * uma frase curta. A tabela é a da seção 6 de docs/direcao-arte/01c-abertura.md.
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

import { EXPEDITION_MAPS, UPGRADES } from '../data';
import { canRebrota, isJuazeiroRevealed } from '../domain/rebrota';
import { getEncantadoName } from './expeditionSelectors';
import { createStableSelector } from './selectorTools';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// P O R T A S

// Abas da clareira em que uma porta mora
export type DoorTab =
  | 'melhorias'
  | 'expedicoes'
  | 'amuletos'
  | 'almanaque'
  | 'estagios'
  | 'juazeiro';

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
  tab: DoorTab; // onde a pessoa vê a novidade
  isReady: (snapshot: GameSnapshot) => boolean;
  getPhrase: (snapshot: GameSnapshot) => string | null; // null: nasce calada
  isQuiet?: boolean; // não segura a fila: as outras não esperam por ela
}

// Quantas saídas abrem cada coisa, e a partir de que estágio dá para escolher estágio
const PREPARATION_TRIPS = 2;
const SECOND_MAP_TRIPS = 2;
const PROMISE_TRIPS = 3;
const STAGE_CHOICE_STAGE = 5;

// Na ordem em que nascem quando duas ficam prontas juntas
const DOORS: readonly DoorDef[] = [
  {
    id: 'venda',
    tab: 'melhorias',
    isReady: ({ stats }) => stats.totalGoldEarned >= getUpgradePrice(0),
    getPhrase: () => 'Já dá para comprar. Abra a Venda.',
  },
  {
    id: 'porteira',
    tab: 'expedicoes',
    isReady: ({ stats }) => stats.bossesDefeated + stats.bossesFailed >= 1,
    getPhrase: () => 'A porteira abriu. A mata espera por você.',
  },
  {
    id: 'amuletos',
    tab: 'amuletos',
    isReady: (snapshot) => hasReturned(snapshot) && snapshot.stats.amuletsFound >= 1,
    getPhrase: () => 'Um amuleto! Vista em alguém.',
  },
  {
    id: 'fogueira',
    tab: 'almanaque',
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
    tab: 'expedicoes',
    isReady: ({ expeditionLog }) => expeditionLog.length >= PREPARATION_TRIPS,
    getPhrase: () => 'Leve algo no bornal. É opcional.',
  },
  {
    id: 'brejo',
    tab: 'expedicoes',
    isReady: (snapshot) =>
      snapshot.expeditionLog.length >= SECOND_MAP_TRIPS || hasPromiseRecord(snapshot),
    getPhrase: () => 'Achou outro caminho: Brejo Escuro.',
  },
  {
    id: 'promessas',
    tab: 'expedicoes',
    isReady: (snapshot) =>
      snapshot.expeditionLog.length >= PROMISE_TRIPS ||
      snapshot.expeditionLog.some(({ bossReached }) => bossReached) ||
      hasPromiseRecord(snapshot),
    getPhrase: () => 'Prometa mais e a bolsa rende mais.',
  },
  {
    id: 'lacos',
    tab: 'almanaque',
    isReady: (snapshot) => findBonded(snapshot) !== null,
    getPhrase: (snapshot) => {
      const id = findBonded(snapshot);
      return id === null ? null : `${getEncantadoName(id)} lembra de você. O laço apertou.`;
    },
  },
  {
    id: 'estagios',
    tab: 'estagios',
    isReady: ({ maxStage, recordStage, stats }) =>
      Math.max(maxStage, recordStage) >= STAGE_CHOICE_STAGE || stats.bossesFailed >= 1,
    getPhrase: () => 'Travou? Volte um estágio e junte força.',
  },
  {
    id: 'juazeiro',
    tab: 'juazeiro',
    isReady: (snapshot) => hasReturned(snapshot) && isJuazeiroRevealed(snapshot),
    getPhrase: () => 'O juazeiro acordou. Ele guarda o que fica.',
  },
  {
    id: 'rebrota',
    tab: 'juazeiro',
    isReady: (snapshot) => canRebrota(snapshot),
    getPhrase: () => 'Dá para recomeçar, com raiz mais funda.',
  },
  {
    id: 'venda-nova',
    tab: 'melhorias',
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

// Quanto a próxima espera, se a pessoa não abrir a que acabou de nascer
export const DOOR_WAIT_SECONDS = 60;

export interface DoorProgress {
  opened: readonly DoorId[]; // as que já nasceram, na ordem
  seen: readonly DoorId[]; // as que a pessoa já abriu
}

/**
 * Qual porta nasce agora.
 *
 * @param ready As que já podem nascer, na ordem da tabela (selectReadyDoors).
 * @param progress O que já nasceu e o que já foi visto.
 * @param getAge Há quantos segundos uma porta nasceu. Infinity: não se sabe, e ninguém espera.
 * @returns A porta, ou null se não há nenhuma ou se é cedo.
 */
export function pickNextDoor(
  ready: readonly DoorId[],
  { opened, seen }: DoorProgress,
  getAge: (id: DoorId) => number,
): DoorId | null {
  const isWaiting = opened.some(
    (id) =>
      !seen.includes(id) && getDoor(id).isQuiet !== true && getAge(id) < DOOR_WAIT_SECONDS,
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

// Aba em que a novidade está
export function getDoorTab(id: DoorId): DoorTab {
  return getDoor(id).tab;
}

// A frase que apresenta a porta, ou null se ela nasce calada
export function getDoorPhrase(id: DoorId, snapshot: GameSnapshot): string | null {
  return getDoor(id).getPhrase(snapshot);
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

// Já voltou de alguma expedição
export function selectHasReturned(snapshot: GameSnapshot): boolean {
  return hasReturned(snapshot);
}

// O mapa que toda pessoa já tem. Os outros nascem com a porta "brejo".
export function isFirstMap(mapId: string): boolean {
  return mapId === EXPEDITION_MAPS[0]?.id;
}
