// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/doors.test.tsx
 * O que faz: testa os lugares da clareira que nascem um a um para quem começa
 * (src/store/onboardingSelectors.ts e src/components/guide/): o gatilho de cada um, uma novidade
 * por vez, a frase, a porta que só abre com um clique, e que nada fecha depois. E o mais
 * importante: jogo de antes, de qualquer versão, abre com tudo e sem frase.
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
import { DOORS_CONFIG } from '../src/data';
import { createOwnedEncantado } from '../src/domain/state';
import type { ExpeditionLogEntry } from '../src/domain/types';
import { selectExpeditionList } from '../src/store/expeditionSelectors';
import {
  getCurrentPhrase,
  getDoorPhrase,
  pickNextDoor,
  selectKnownUpgradeIds,
  selectReadyDoors,
} from '../src/store/onboardingSelectors';
import type { DoorId, DoorPace } from '../src/store/onboardingSelectors';
import { SAVE_STORAGE_KEY } from '../src/store/saveManager';
import type { GameSnapshot } from '../src/store/types';
import { useGameStore } from '../src/store/useGameStore';
import { depart, enterPlace, findDoor, getStamp, leavePlace, listPlaces } from './places';

// =============================================================================
// =============================================================================
// M O N T A G E M

const ALL_PLACES = ['Venda', 'Juazeiro', 'Fogueira', 'Porteira']; // na ordem do Tab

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
    expect(getDoorPhrase('estagios', getState())).toBeNull(); // não travou
    setStats({ bossesFailed: 1 });
    expect(getDoorPhrase('estagios', getState())).toBe('Travou? Volte um estágio e junte força.');
    setStats({ bossesFailed: 0 });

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
  const WAIT = DOORS_CONFIG.waitSeconds;
  const ready: DoorId[] = ['venda', 'porteira', 'amuletos', 'fogueira', 'venda-nova'];
  const pick = (opened: DoorId[], seen: DoorId[], age: number, changes: Partial<DoorPace> = {}) =>
    pickNextDoor(
      ready,
      { opened, seen },
      { hasReturned: false, isNewTrip: false, getAge: () => age, ...changes },
    );

  it('antes da primeira expedição, a segunda espera a pessoa abrir a primeira, ou 60 s', () => {
    expect(pick([], [], Infinity)).toBe('venda');
    expect(pick(['venda'], [], WAIT - 1)).toBeNull();
    expect(pick(['venda'], ['venda'], 1)).toBe('porteira');
    expect(pick(['venda'], [], WAIT)).toBe('porteira');
  });

  it('depois dela, abrir não basta: espera um minuto ou a próxima expedição', () => {
    const opened: DoorId[] = ['venda', 'porteira', 'amuletos'];
    const back = { hasReturned: true };
    expect(pick(opened, opened, 1, back)).toBeNull();
    expect(pick(opened, opened, WAIT, back)).toBe('fogueira');
    expect(pick(opened, opened, 1, { ...back, isNewTrip: true })).toBe('fogueira');
  });

  it('coisa nova dentro da Venda não segura a fila nem cobre a frase da Porteira', () => {
    const opened: DoorId[] = ['venda', 'porteira', 'venda-nova'];
    expect(pick(['venda', 'venda-nova'], ['venda'], 1)).toBe('porteira');
    getState().chooseStarter('saci');
    expect(getCurrentPhrase({ opened, seen: ['venda'] }, getState(), 'clareira')).toBe(
      'A porteira abriu. A mata espera por você.',
    );
    // Dentro de um lugar, só a frase que é dali
    expect(getCurrentPhrase({ opened, seen: ['venda'] }, getState(), 'venda')).toBe(
      'Chegou coisa nova na Venda.',
    );
    expect(getCurrentPhrase({ opened, seen: ['venda'] }, getState(), 'fogueira')).toBeNull();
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

  it('abre só com a luta e uma frase: nenhuma porta, Oferenda ou registro', async () => {
    await begin();
    expect(listPlaces()).toEqual([]);
    expect(readPhrase()).toBe('Saci já está lutando. Visagem que cai deixa Patacas.');
    expect(host.textContent).not.toContain('Mel silvestre');
    expect(host.textContent).not.toContain('O que aconteceu');
  });

  it('a Venda nasce fechada, com carimbo, e abre com um clique', async () => {
    await begin();
    await act(async () => getState().debugGrantGold(10));
    setStats({ totalGoldEarned: 10 });
    await wait(1);
    expect(listPlaces()).toEqual(['Venda']);
    expect(getStamp('Venda')).toBe('Novo');
    expect(readPhrase()).toBe('Já dá para comprar. Abra a Venda.');
    expect(host.textContent).not.toContain('Reza forte');

    await enterPlace('Venda');
    expect(host.textContent).toContain('Reza forte');
    expect(host.textContent).not.toContain('Passo ligeiro');
    expect(readPhrase()).toBe('Reza forte: Saci bate mais.');
    expect(getGuideProgress().seen).toEqual(['venda']);
    await leavePlace();
    expect(getStamp('Venda')).toBeNull(); // abriu, já viu
  });

  // Volta de uma expedição com tudo pronto de uma vez, e a Porteira aberta
  async function returnWithEverything(trips: number): Promise<void> {
    setStats({ bossesDefeated: 1, amuletsFound: 3 });
    const saci = { ...createOwnedEncantado('saci'), bond: 2 };
    useGameStore.setState({
      trails: { caipora: 2 },
      roster: { saci },
      expeditionLog: Array.from({ length: trips }, () => trip({ bossReached: true })),
    });
    await wait(1);
  }

  it('na volta da primeira partida nasce uma coisa só, e a próxima espera um minuto', async () => {
    await begin();
    setStats({ totalGoldEarned: 10, bossesDefeated: 1 });
    await wait(1);
    await enterPlace('Venda');
    await leavePlace();
    await wait(1);
    await enterPlace('Porteira');
    await leavePlace();
    await returnWithEverything(1);
    expect(getGuideProgress().opened).toEqual(['venda', 'porteira', 'amuletos']);
    expect(getStamp('Fogueira')).toBe('Novo');
    await enterPlace('Fogueira');
    expect(host.textContent).toContain('Baú dos amuletos');
    expect(host.textContent).not.toContain('Ver a comitiva'); // ela ainda não nasceu
    await leavePlace();
    await wait(30);
    expect(getGuideProgress().opened).toHaveLength(3);
    expect(readPhrase()).toBeNull();
    await wait(31);
    expect(getGuideProgress().opened.at(-1)).toBe('fogueira');

    // A volta seguinte traz a próxima na hora, e uma só
    await returnWithEverything(2);
    expect(getGuideProgress().opened).toHaveLength(5);
    await wait(20);
    expect(getGuideProgress().opened).toHaveLength(5);
  });

  it('fechada a volta, o foco segue o lugar que nasce, até a pessoa mexer', async () => {
    await begin();
    await act(async () => openDoor('porteira'));
    await act(async () => seeDoors(['porteira']));
    const comeBack = async () => {
      await act(async () => {
        getState().startExpedition('beira-da-mata');
        getState().leaveExpedition();
      });
      await act(async () => getState().dismissExpeditionReport());
    };
    const touch = (event: Event) => act(async () => void window.dispatchEvent(event));

    await comeBack();
    expect(document.activeElement).toBe(findDoor('Porteira'));
    // O Enter que fechou a janela, ainda apertado, não é mexer
    await touch(new KeyboardEvent('keydown', { key: 'Enter', repeat: true }));
    await act(async () => openDoor('venda'));
    expect(document.activeElement).toBe(findDoor('Venda'));
    await act(async () => seeDoors(['venda']));

    await comeBack();
    expect(document.activeElement).toBe(findDoor('Porteira'));
    await touch(new KeyboardEvent('keydown', { key: 'Tab' }));
    await act(async () => openDoor('amuletos'));
    expect(document.activeElement).toBe(findDoor('Porteira'));

    await act(async () => seeDoors(['amuletos']));
    await comeBack();
    await touch(new Event('pointerdown'));
    await act(async () => openDoor('venda-nova'));
    expect(document.activeElement).toBe(findDoor('Porteira'));
  });

  it('entre dois "Novo", chama o que abriu por último, que é o da frase', async () => {
    await begin();
    const isCalling = (name: string) => findDoor(name).querySelector('.door-hop') !== null;
    await act(async () => openDoor('venda'));
    expect(isCalling('Venda')).toBe(true);
    await act(async () => openDoor('porteira'));
    expect(readPhrase()).toMatch(/[Pp]orteira/);
    expect(getStamp('Venda')).toBe('Novo');
    expect([isCalling('Venda'), isCalling('Porteira')]).toEqual([false, true]);

    // "Chegou coisa nova na Venda" cede a frase à Porteira, e a chamada também
    await act(async () => seeDoors(['venda']));
    await act(async () => openDoor('venda-nova'));
    expect(readPhrase()).toMatch(/[Pp]orteira/);
    expect(isCalling('Porteira')).toBe(true);
    await act(async () => seeDoors(['porteira']));
    expect(isCalling('Venda')).toBe(true);
  });

  it('coisa nova num lugar que já existe também chama e tem frase', async () => {
    await begin();
    openDoor('porteira');
    seeDoors(['porteira']);
    useGameStore.setState({ expeditionLog: [trip(), trip()] });
    await act(async () => root.render(<GameScreen key="volta" />));
    await wait(1);
    expect(readPhrase()).toBe('Leve algo no bornal. É opcional.');
    expect(getStamp('Porteira')).toBe('Novo');
    await wait(8);
    expect(readPhrase()).toBe('Leve algo no bornal. É opcional.'); // só sai quando a pessoa vai lá
    await enterPlace('Porteira');
    expect(host.textContent).toContain('Preparo: nenhum');
    await leavePlace();
    expect(readPhrase()).toBeNull();
    expect(getStamp('Porteira')).toBeNull();
  });

  it('novidade que nasce com a pessoa na Porteira mostra a frase ali', async () => {
    await begin();
    openDoor('porteira');
    seeDoors(['porteira']);
    await act(async () => root.render(<GameScreen key="volta" />));
    await enterPlace('Porteira');
    await act(async () => useGameStore.setState({ expeditionLog: [trip(), trip()] }));
    await wait(1);
    expect(readPhrase()).toBe('Leve algo no bornal. É opcional.');
    expect(getGuideProgress().seen).not.toContain('preparo');
    await wait(7);
    expect(readPhrase()).toBeNull();
    expect(getGuideProgress().seen).toContain('preparo');
  });

  it('dentro de um lugar só nasce o que é dele: o resto espera a volta', async () => {
    await begin();
    await act(async () => openDoor('venda'));
    await act(async () => seeDoors(['venda']));
    await enterPlace('Venda');
    await act(async () => setStats({ bossesDefeated: 1 }));
    await wait(5);
    expect(getGuideProgress().opened).toEqual(['venda']);
    await leavePlace();
    await wait(1);
    expect(getGuideProgress().opened).toEqual(['venda', 'porteira']);
    expect(readPhrase()).toBe('A porteira abriu. A mata espera por você.');
  });

  it('antes de as Promessas nascerem, quem já é forte também sai na 0', async () => {
    await begin();
    const saci = { ...createOwnedEncantado('saci'), level: 200 };
    useGameStore.setState({ roster: { saci } });
    openDoor('porteira');
    seeDoors(['porteira']);
    await act(async () => root.render(<GameScreen key="forte" />));
    const beira = selectExpeditionList(getState()).options[0];
    expect(beira?.openingPromise).toBeGreaterThan(0); // com elas, abriria mais acima
    await enterPlace('Porteira');
    expect(host.textContent).not.toContain('Promessa');
    await depart();
    expect(getState().expedition?.promise).toBe(0);
  });

  it('com uma janela aberta, nada nasce por baixo dela', async () => {
    await begin();
    await click('Menu');
    setStats({ totalGoldEarned: 10 });
    await wait(5);
    expect(listPlaces()).toEqual([]);
    await click('Continuar');
    await wait(1);
    expect(listPlaces()).toEqual(['Venda']);
  });

  it('quem só chegou longe vê a escolha de estágio nascer sem "Travou?"', async () => {
    await begin();
    openDoor('venda');
    seeDoors(['venda']);
    const hasControls = () => host.querySelector('[aria-label="Estágios"]') !== null;
    expect(hasControls()).toBe(false);
    useGameStore.setState({ maxStage: 5 });
    await wait(1);
    expect(hasControls()).toBe(true);
    expect(readPhrase()).toBeNull();
  });

  it('a primeira saída é na Beira, sem preparo nem Promessa, e parte na 0', async () => {
    await begin();
    setStats({ bossesDefeated: 1 });
    await wait(1);
    await enterPlace('Porteira');
    const panel = host.querySelector('section[aria-label="Porteira"]')?.textContent ?? '';
    expect(panel).toContain('Leve a bolsa. Ela sempre volta inteira.');
    expect(panel).toContain('Beira da Mata');
    expect(panel).not.toContain('Brejo Escuro');
    expect(panel).not.toContain('Preparo');
    expect(panel).not.toContain('Promessa');
    expect(panel).not.toContain('Últimas saídas');

    await depart();
    expect(getState().expedition?.promise).toBe(0);
  });

  it('a explicação comprida fica fechada em "Como é a saída"', async () => {
    await begin();
    setStats({ bossesDefeated: 1 });
    await wait(1);
    await enterPlace('Porteira');
    expect(host.textContent).not.toContain('O nível das visagens acompanha');
    await click('Como é a saída');
    expect(host.textContent).toContain('O nível das visagens acompanha');
  });

  it('o que nasceu não fecha, mesmo se o dado mudar, e continua aberto depois', async () => {
    await begin();
    await act(async () => openDoor('venda'));
    await act(async () => seeDoors(['venda']));
    setStats({ totalGoldEarned: 0 });
    await wait(1);
    expect(listPlaces()).toEqual(['Venda']);
  });

  it('"Abrir todos os lugares" mostra tudo, até o juazeiro, e cala as frases', async () => {
    await begin();
    await act(async () => setPreferences({ opensAllDoors: true }));
    expect(listPlaces()).toEqual(ALL_PLACES);
    expect(readPhrase()).toBeNull();
    await enterPlace('Porteira');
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

  it.each([1, 2, 3, 4, 5, 6, 7])('da versão %i abre com as quatro portas, sem frase', async (v) => {
    saveAdvancedGame(v);
    await useGameStore.persist.rehydrate();
    expect(getState().maxStage).toBe(38);
    await mount();
    await wait(2);
    expect(listPlaces()).toEqual(ALL_PLACES);
    expect(host.querySelector('[aria-label="Estágios"]')).not.toBeNull();
    expect(readPhrase()).toBeNull();
    expect(host.textContent).not.toContain('Novo');

    await enterPlace('Porteira');
    expect(host.textContent).toContain('Brejo Escuro');
    await click('Mudar');
    expect(host.textContent).toContain('Agravos');
    await click('Preparo: nenhum');
    expect(host.textContent).toContain('Mel silvestre');
    await leavePlace();

    await enterPlace('Fogueira');
    expect(host.textContent).toContain('Saci');
    await click('Abrir o baú');
    expect(host.textContent).toContain('Baú dos amuletos');
  });

  it('com 20 minutos e nenhuma saída, continua com a Fogueira inteira', async () => {
    getState().chooseStarter('saci');
    setStats({ amuletsFound: 2, playTimeSeconds: 1200 });
    await mount();
    expect(listPlaces()).toEqual(['Venda', 'Fogueira', 'Porteira']);
    await enterPlace('Fogueira');
    expect(host.textContent).toContain('Caipora');
    expect(host.textContent).toContain('Baú dos amuletos');
  });

  it('jogo trazido de fora no meio de um jogo novo abre com tudo', async () => {
    getState().chooseStarter('saci');
    const code = getState().exportSave();
    startGuide();
    await mount();
    expect(listPlaces()).toEqual([]);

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
    expect(listPlaces()).toEqual(['Venda', 'Fogueira', 'Porteira']);
  });

  it('marca estragada no navegador não quebra, e o jogo abre com tudo', async () => {
    vi.resetModules();
    localStorage.setItem(
      'encantados-guia',
      '{"isGuided":"sim","opened":[7,"venda","x"],"seenPacts":"caipora"}',
    );
    const fresh = await import('../src/components/guide/guideProgress');
    expect(fresh.getGuideProgress()).toEqual({
      isGuided: false,
      opened: ['venda'],
      seen: [],
      seenPacts: [],
    });
  });
});
