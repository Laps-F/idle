// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/doors.test.tsx
 * O que faz: testa os lugares da clareira que nascem um a um para quem começa
 * (src/store/onboardingSelectors.ts e src/components/guide/): o gatilho de cada um, uma novidade
 * por vez, a frase, a aba que só abre com um clique, e que nada fecha depois. E o mais importante:
 * jogo de antes, de qualquer versão, abre com tudo e sem frase.
 *
 * Mapa:
 *   1. Montagem
 *   2. Gatilhos
 *   3. Uma por vez
 *   4. Jogo novo na tela
 *   5. Jogo de antes
 */

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import GameScreen from '../src/components/GameScreen';
import {
  clearGuide,
  getGuideProgress,
  openDoor,
  seeDoors,
  startGuide,
} from '../src/components/guide/guideProgress';
import { setPreferences } from '../src/components/settings/preferences';
import { createOwnedEncantado } from '../src/domain/state';
import type { ExpeditionLogEntry } from '../src/domain/types';
import {
  DOOR_WAIT_SECONDS,
  getDoorPhrase,
  pickNextDoor,
  selectKnownUpgradeIds,
  selectReadyDoors,
} from '../src/store/onboardingSelectors';
import type { DoorId } from '../src/store/onboardingSelectors';
import { SAVE_STORAGE_KEY } from '../src/store/saveManager';
import type { GameSnapshot } from '../src/store/types';
import { useGameStore } from '../src/store/useGameStore';

// =============================================================================
// =============================================================================
// M O N T A G E M

const ALL_TABS = ['Porteira', 'Comitiva', 'Almanaque', 'Juazeiro', 'Venda', 'Estágios', 'Amuletos'];

let host: HTMLDivElement;
let root: Root;

const getState = () => useGameStore.getState();
const trip = (changes: Partial<ExpeditionLogEntry> = {}) =>
  ({
    mapId: 'beira-da-mata',
    outcome: 'voltou',
    team: ['saci'],
    fallen: [],
    blessings: {},
    trails: {},
    bonds: {},
    bossReached: false,
    ...changes,
  }) as unknown as ExpeditionLogEntry;

function setStats(changes: Partial<GameSnapshot['stats']>): void {
  useGameStore.setState(({ stats }) => ({ stats: { ...stats, ...changes } }));
}

const mount = async () => act(async () => root.render(<GameScreen />));
const wait = async (seconds: number) =>
  act(async () => void vi.advanceTimersByTime(seconds * 1000));

const listTabs = () =>
  [...host.querySelectorAll('[role=tab]')].map((tab) => tab.childNodes[0]?.textContent);
const readPhrase = () => host.querySelector('p[role=status]')?.textContent ?? null;

async function click(labelStart: string): Promise<void> {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('button')];
  const button = buttons.find(({ textContent }) => textContent?.trim().startsWith(labelStart));
  if (button === undefined) {
    throw new Error(`Botão "${labelStart}" não encontrado.`);
  }
  await act(async () => button.click());
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  localStorage.clear();
  clearGuide();
  setPreferences({ opensAllDoors: false });
  getState().hardReset();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
});


// =============================================================================
// =============================================================================
// G A T I L H O S

describe('gatilho de cada lugar', () => {
  const ready = () => selectReadyDoors(getState());

  beforeEach(() => void getState().chooseStarter('saci'));

  it('jogo novo não tem nenhum', () => {
    expect(ready()).toEqual([]);
  });

  it('a Venda com 10 Patacas ganhas, e gastar não a fecha', () => {
    setStats({ totalGoldEarned: 9 });
    expect(ready()).toEqual([]);
    setStats({ totalGoldEarned: 10 });
    useGameStore.setState({ gold: 0 });
    expect(ready()).toEqual(['venda']);
  });

  it('cada melhoria aparece com as Patacas que ela custa', () => {
    const known = (totalGoldEarned: number) => {
      setStats({ totalGoldEarned });
      return selectKnownUpgradeIds(getState()).length;
    };
    expect([10, 24, 25, 40, 60].map(known)).toEqual([1, 1, 2, 3, 4]);
  });

  it('a Porteira com o primeiro chefe, vencido ou perdido', () => {
    setStats({ bossesDefeated: 1 });
    expect(ready()).toContain('porteira');
    setStats({ bossesDefeated: 0, bossesFailed: 1 });
    expect(ready()).toContain('porteira');
  });

  it('amuleto e Rastro esperam a primeira volta', () => {
    setStats({ amuletsFound: 1 });
    useGameStore.setState({ trails: { caipora: 1 } });
    expect(ready()).toEqual([]);
    useGameStore.setState({ expeditionLog: [trip()] });
    expect(ready()).toEqual(['amuletos', 'fogueira']);
  });

  it('sem Rastro, a comitiva nasce calada: a frase mentiria', () => {
    expect(getDoorPhrase('fogueira', getState())).toBeNull();
    useGameStore.setState({ trails: { caipora: 1 } });
    expect(getDoorPhrase('fogueira', getState())).toBe('Tem Rastro de alguém. Veja quem é.');
  });

  it('preparo e Brejo na 2ª saída, Promessas na 3ª ou quando o chefe chega', () => {
    useGameStore.setState({ expeditionLog: [trip()] });
    expect(ready()).toEqual([]);
    useGameStore.setState({ expeditionLog: [trip(), trip()] });
    expect(ready()).toEqual(['preparo', 'brejo']);
    useGameStore.setState({ expeditionLog: [trip(), trip(), trip()] });
    expect(ready()).toEqual(['preparo', 'brejo', 'promessas']);
    useGameStore.setState({ expeditionLog: [trip({ bossReached: true })] });
    expect(ready()).toEqual(['promessas']);
  });

  it('laço, estágios e juazeiro', () => {
    const saci = createOwnedEncantado('saci');
    useGameStore.setState({ roster: { saci: { ...saci, bond: 1 } } });
    expect(ready()).toEqual(['lacos']);
    expect(getDoorPhrase('lacos', getState())).toBe('Saci lembra de você. O laço apertou.');

    useGameStore.setState({ roster: { saci }, maxStage: 5 });
    expect(ready()).toEqual(['estagios']);

    // Depois da Rebrota o estágio volta ao 1, mas o recorde segura a porta
    useGameStore.setState({ maxStage: 1, recordStage: 40, edition: 2 });
    expect(ready()).toEqual(['estagios']);
    useGameStore.setState({ expeditionLog: [trip()] });
    expect(ready()).toContain('juazeiro');
  });
});


// =============================================================================
// =============================================================================
// U M A   P O R   V E Z

describe('uma novidade por vez', () => {
  const ready: DoorId[] = ['venda', 'porteira', 'venda-nova'];
  const pick = (opened: DoorId[], seen: DoorId[], age: number) =>
    pickNextDoor(ready, { opened, seen }, () => age);

  it('a segunda espera a pessoa abrir a primeira, ou 60 segundos', () => {
    expect(pick([], [], Infinity)).toBe('venda');
    expect(pick(['venda'], [], DOOR_WAIT_SECONDS - 1)).toBeNull();
    expect(pick(['venda'], ['venda'], 1)).toBe('porteira');
    expect(pick(['venda'], [], DOOR_WAIT_SECONDS)).toBe('porteira');
  });

  it('coisa nova dentro da Venda não segura a fila', () => {
    const opened: DoorId[] = ['venda', 'venda-nova'];
    expect(pick(opened, ['venda'], 1)).toBe('porteira');
  });
});


// =============================================================================
// =============================================================================
// J O G O   N O V O   N A   T E L A

describe('jogo novo', () => {
  async function begin(): Promise<void> {
    startGuide();
    getState().chooseStarter('saci');
    await mount();
  }

  it('abre só com a luta e uma frase: nenhuma aba, nenhuma Oferenda, nenhum registro', async () => {
    await begin();
    expect(listTabs()).toEqual([]);
    expect(readPhrase()).toBe('Saci já está lutando. Visagem que cai deixa Patacas.');
    expect(host.textContent).not.toContain('Mel silvestre');
    expect(host.textContent).not.toContain('O que aconteceu');
  });

  it('a Venda nasce fechada, com carimbo, e abre com um clique', async () => {
    await begin();
    await act(async () => getState().debugGrantGold(10));
    setStats({ totalGoldEarned: 10 });
    await wait(1);
    expect(listTabs()).toEqual(['Venda']);
    expect(host.querySelector('#tab-melhorias')?.textContent).toBe('VendaNovo');
    expect(readPhrase()).toBe('Já dá para comprar. Abra a Venda.');
    expect(host.textContent).not.toContain('Reza forte');

    await click('Venda');
    expect(host.textContent).toContain('Reza forte');
    expect(host.textContent).not.toContain('Passo ligeiro');
    expect(readPhrase()).toBeNull(); // abriu, já viu
    expect(getGuideProgress().seen).toEqual(['venda']);
  });

  it('novidade que nasce com a pessoa já na aba deixa tempo de ler a frase', async () => {
    await begin();
    setStats({ bossesDefeated: 1 });
    await wait(1);
    await click('Porteira');
    await act(async () => useGameStore.setState({ expeditionLog: [trip(), trip()] }));
    await wait(1);
    expect(readPhrase()).toBe('Leve algo no bornal. É opcional.');
    expect(host.textContent).not.toContain('Brejo Escuro');
    await wait(4);
    expect(readPhrase()).toBe('Leve algo no bornal. É opcional.');
    await wait(3);
    expect(readPhrase()).toBe('Achou outro caminho: Brejo Escuro.');
    expect(host.textContent).toContain('Brejo Escuro');
  });

  it('a primeira saída é na Beira, sem preparo nem Promessa, e parte na 0', async () => {
    await begin();
    setStats({ bossesDefeated: 1 });
    await wait(1);
    await click('Porteira');
    const panel = host.querySelector('#painel-expedicoes')?.textContent ?? '';
    expect(panel).toContain('Leve a bolsa. Ela sempre volta inteira.');
    expect(panel).toContain('Beira da Mata');
    expect(panel).not.toContain('Brejo Escuro');
    expect(panel).not.toContain('Preparo (opcional)');
    expect(panel).not.toContain('Agravos');
    expect(panel).not.toContain('Diário de Expedições');

    await click('Partir para Beira da Mata');
    expect(getState().expedition?.promise).toBe(0);
  });

  it('a explicação comprida fica fechada em "Como funciona"', async () => {
    await begin();
    setStats({ bossesDefeated: 1 });
    await wait(1);
    await click('Porteira');
    const details = host.querySelector('details');
    expect(details?.open).toBe(false);
    expect(details?.textContent).toContain('Como funciona');
    expect(details?.textContent).toContain('O nível das visagens acompanha');
  });

  it('o que nasceu não fecha, mesmo se o dado mudar, e volta aberto na outra visita', async () => {
    await begin();
    await act(async () => openDoor('venda'));
    await act(async () => seeDoors(['venda']));
    setStats({ totalGoldEarned: 0 });
    await wait(1);
    expect(listTabs()).toEqual(['Venda']);
    expect(host.querySelector('#painel-melhorias')).not.toBeNull();
  });

  it('"Abrir todos os lugares" mostra tudo, até o juazeiro, e cala as frases', async () => {
    await begin();
    await act(async () => setPreferences({ opensAllDoors: true }));
    expect(listTabs()).toEqual(ALL_TABS);
    expect(readPhrase()).toBeNull();
    expect(host.textContent).toContain('Brejo Escuro');
  });
});


// =============================================================================
// =============================================================================
// J O G O   D E   A N T E S

describe('jogo de antes', () => {
  // Campos que cada versão ainda não tinha
  const NEWER_FIELDS: Record<number, readonly string[]> = {
    2: ['amulets', 'equipped', 'shavings', 'autoSalvage', 'nextAmuletNumber'],
    3: ['juazeiro', 'edition', 'recordStage', 'editionSeconds', 'autoBuy'],
    5: ['expedition'],
    6: ['expeditionLog'],
    7: ['promiseRecords', 'expeditionRoots'],
  };

  // Um jogo adiantado, como a versão pedida gravava
  function saveAdvancedGame(version: number): void {
    getState().chooseStarter('saci');
    const code = getState().exportSave();
    const { state } = JSON.parse(atob(code)) as { state: Record<string, unknown> };
    const missing = Object.entries(NEWER_FIELDS)
      .filter(([since]) => Number(since) > version)
      .flatMap(([, fields]) => fields);
    const old = Object.fromEntries(Object.entries(state).filter(([key]) => !missing.includes(key)));
    const advanced = { ...old, version, gold: 5000, stage: 38, maxStage: 38 };
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify({ state: advanced, version }));
  }

  it.each([1, 2, 3, 4, 5, 6, 7])('da versão %i abre com todas as abas, sem frase', async (v) => {
    saveAdvancedGame(v);
    await useGameStore.persist.rehydrate();
    expect(getState().maxStage).toBe(38);
    await mount();
    await wait(2);
    expect(listTabs()).toEqual(ALL_TABS);
    expect(readPhrase()).toBeNull();
    expect(host.textContent).not.toContain('Novo');
    expect(host.textContent).toContain('Preparo (opcional)');
    expect(host.textContent).toContain('Brejo Escuro');
    expect(host.textContent).toContain('Agravos');
    expect(host.textContent).toContain('Mel silvestre');
  });

  it('com 20 minutos e nenhuma saída, continua com Amuletos e Almanaque', async () => {
    getState().chooseStarter('saci');
    setStats({ amuletsFound: 2, playTimeSeconds: 1200 });
    await mount();
    expect(listTabs()).toEqual(ALL_TABS.filter((title) => title !== 'Juazeiro'));
  });

  it('jogo trazido de fora no meio de um jogo novo abre com tudo', async () => {
    getState().chooseStarter('saci');
    const code = getState().exportSave();
    startGuide();
    await mount();
    expect(listTabs()).toEqual([]);

    await click('Menu');
    await click('Guardar o jogo');
    await click('Trazer uma cópia');
    const box = document.querySelector('[role=dialog] textarea') as HTMLTextAreaElement;
    await act(async () => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
      setValue?.call(box, code);
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('[role=dialog] button')];
    await act(async () => buttons.at(-1)?.click());
    expect(getGuideProgress().isGuided).toBe(false);
    expect(listTabs()).toHaveLength(6);
  });

  it('marca estragada no navegador não quebra, e o jogo abre com tudo', async () => {
    vi.resetModules();
    localStorage.setItem('encantados-guia', '{"isGuided":"sim","opened":[7,"venda","x"]}');
    const fresh = await import('../src/components/guide/guideProgress');
    expect(fresh.getGuideProgress()).toEqual({ isGuided: false, opened: ['venda'], seen: [] });
  });
});
