// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/clearing.test.tsx
 * O que faz: testa a clareira como lugar, e as três travas contra o passeio (seção 5 de
 * docs/direcao-arte/01c-abertura.md): um clique para ir e um para voltar, a luta que continua à
 * vista dentro dos lugares e o carimbo só com algo a fazer. Também o teclado, o foco, que não
 * sobrou aba nenhuma e que a clareira rende igual com a pessoa dentro de um lugar.
 *
 * Mapa:
 *   1. Montagem
 *   2. Ir e voltar
 *   3. A luta segue
 *   4. Carimbos
 *   5. Parecer que se aperta
 *   6. Caber na tela
 */

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import GameScreen from '../src/components/GameScreen';
import { clearGuide } from '../src/components/guide/guideProgress';
import type { ExpeditionLogEntry } from '../src/domain/types';
import { useGameStore } from '../src/store/useGameStore';
import { enterPlace, findDoor, getStamp, leavePlace, listPlaces } from './places';

// =============================================================================
// =============================================================================
// M O N T A G E M

const PLACES = ['Venda', 'Juazeiro', 'Fogueira', 'Porteira'];

// Uma hora da noite no sertão: a segunda metade de um dia de 24 minutos
const NIGHT = 1_440_000 * 1.5;

let host: HTMLDivElement;
let root: Root;

const getState = () => useGameStore.getState();
const getTitle = () => host.querySelector('h1')?.textContent;
const CLEARING = 'Encantados, a clareira';
const getFocus = () => document.activeElement?.textContent?.trim();

async function press(key: string): Promise<void> {
  const event = new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true });
  await act(async () => void (document.activeElement ?? document.body).dispatchEvent(event));
}

async function runTicks(count: number): Promise<void> {
  for (let tick = 0; tick < count; tick += 1) {
    await act(async () => getState().tick(getState().lastSaveTimestamp + 100));
  }
}

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  localStorage.clear();
  clearGuide(); // jogo de antes: as quatro portas abertas
  getState().hardReset();
  getState().chooseStarter('saci');
  useGameStore.setState({ edition: 2, recordStage: 40 }); // o juazeiro já acordou
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<GameScreen />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});


// =============================================================================
// =============================================================================
// I R   E   V O L T A R

describe('um clique para ir e um para voltar', () => {
  it('as quatro portas são botões, na ordem do Tab, e não sobrou aba nenhuma', async () => {
    expect(listPlaces()).toEqual(PLACES);
    for (const place of PLACES) {
      expect(findDoor(place).tabIndex).toBe(0);
      await enterPlace(place);
      expect(getTitle()).toBe(place);
      expect(host.querySelector('[role=tab], [role=tablist], [role=tabpanel]')).toBeNull();
      expect(host.querySelector('[aria-label="Lugares da clareira"]')).toBeNull();
      await leavePlace();
      expect(listPlaces()).toEqual(PLACES);
    }
  });

  it('Esc volta, sem abrir o Menu, e o foco fica na porta de onde a pessoa saiu', async () => {
    for (const place of PLACES) {
      await enterPlace(place);
      expect(host.contains(document.activeElement)).toBe(true); // o foco entra junto
      await press('Escape');
      expect(getTitle()).toBe(CLEARING);
      expect(document.querySelector('[aria-modal=true]')).toBeNull();
      expect(document.activeElement).toBe(findDoor(place));
    }
  });

  it('o Menu, que abre de dentro do alto, fica por cima das portas e da frase', () => {
    const getLayer = (element: Element) =>
      Number(/(?:^| )z-\[?(\d+)/.exec(element.getAttribute('class') ?? '')?.[1] ?? 0);
    const header = host.querySelector('header') as HTMLElement;
    const others = [...host.querySelectorAll('main *')].filter((item) => !header.contains(item));
    const highest = Math.max(...others.map(getLayer));
    expect(highest).toBeGreaterThan(0);
    expect(getLayer(header)).toBeGreaterThan(highest);
  });

  it('com uma janela aberta, Esc é dela: a pessoa continua no lugar', async () => {
    useGameStore.setState({ maxStage: 80 });
    await enterPlace('Juazeiro');
    const buttons = [...host.querySelectorAll('button')];
    const rebrota = buttons.find(({ textContent }) => textContent === 'Rebrotar');
    await act(async () => rebrota?.click());
    expect(document.querySelector('[aria-modal=true]')).not.toBeNull();
    await press('Escape');
    expect(document.querySelector('[aria-modal=true]')).toBeNull();
    expect(getTitle()).toBe('Juazeiro');
  });

  it('o foco entra na ação principal, ou em "Voltar" quando ela não dá', async () => {
    await enterPlace('Venda'); // sem Patacas
    expect(getFocus()).toBe('Voltar');
    await leavePlace();
    await act(async () => getState().debugGrantGold(50));
    await enterPlace('Venda');
    expect(getFocus()).toBe('Comprar por 10 Patacas');
    await leavePlace();
    await enterPlace('Porteira');
    expect(getFocus()).toMatch(/^Partir para Beira da Mata/);
  });
});


// =============================================================================
// =============================================================================
// A   L U T A   S E G U E

describe('a luta não some dentro de um lugar', () => {
  const getStrip = () => host.querySelector('[aria-label="A luta segue"]');

  it('a faixa do pé continua batendo na Venda, na Fogueira e no Juazeiro', async () => {
    for (const place of ['Venda', 'Fogueira', 'Juazeiro']) {
      await enterPlace(place);
      const read = () => getStrip()?.querySelector<HTMLElement>('.meter-fill')?.style.transform;
      await runTicks(2);
      const before = read();
      await runTicks(3);
      expect(before).toMatch(/^scaleX/);
      expect(read()).not.toBe(before);
      expect(getStrip()?.textContent).toMatch(/^Saci./); // e contra quem
      await leavePlace();
    }
    await enterPlace('Porteira');
    expect(getStrip()).toBeNull();
  });

  it('com o chefe em campo, todo lugar diz quanto falta para ele escapar', async () => {
    for (const place of PLACES) {
      await enterPlace(place);
      expect(host.textContent).not.toMatch(/Escapa em/);
      await leavePlace();
    }
    await act(async () => {
      getState().setAutoProgress(false);
      for (let kill = 0; kill < 10; kill += 1) {
        getState().debugHitEnemy(1);
      }
      getState().challengeBoss();
    });
    for (const place of ['Venda', 'Fogueira', 'Juazeiro']) {
      await enterPlace(place);
      expect(getStrip()?.textContent).toContain('Escapa em 30 s');
      await leavePlace();
    }
    await enterPlace('Porteira');
    expect(host.textContent).toContain('Corpo-Seco na clareira. Escapa em 30 s.');
    await runTicks(10);
    expect(host.textContent).toContain('Escapa em 29 s.');
  });

  it('a clareira rende igual com a pessoa dentro de um lugar', async () => {
    // O mesmo jogo, com o mesmo sorteio, por 60 s
    const play = async (place: string | null) => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      getState().hardReset();
      getState().chooseStarter('saci');
      useGameStore.setState({ lastSaveTimestamp: 1_000_000 });
      if (place !== null) {
        await enterPlace(place);
      }
      await runTicks(600);
      const { gold, stats, stage } = getState();
      if (place !== null) {
        await leavePlace();
      }
      return { gold, stage, kills: stats.totalKills };
    };
    const outside = await play(null);
    expect(outside.kills).toBeGreaterThan(5);
    expect(await play('Venda')).toEqual(outside);
    expect(await play('Porteira')).toEqual(outside);
  });
});


// =============================================================================
// =============================================================================
// C A R I M B O S

describe('a porta só chama quando há algo a fazer', () => {
  it('sem nada a fazer, nenhuma tem carimbo', () => {
    expect(PLACES.map(getStamp)).toEqual([null, null, null, null]);
  });

  it('"Pacto" apaga depois que a pessoa viu, e volta só com alguém novo', async () => {
    const setPacts = (trails: Record<string, number>) =>
      act(async () =>
        useGameStore.setState({
          trails,
          inventory: { 'mel-silvestre': 50, 'cipo-trancado': 50, 'brasa-viva': 50 },
          lastSaveTimestamp: NIGHT, // o Boitatá só fecha de noite
        }),
      );
    await setPacts({ caipora: 3 });
    expect(getStamp('Fogueira')).toBe('Pacto');
    await enterPlace('Fogueira');
    await leavePlace();
    expect(getStamp('Fogueira')).toBeNull();
    expect(getState().party).toEqual(['saci']); // não fechou

    // Deixar de poder e voltar a poder não é novidade
    await setPacts({});
    await setPacts({ caipora: 3 });
    expect(getStamp('Fogueira')).toBeNull();

    await setPacts({ caipora: 3, boitata: 30 });
    expect(getStamp('Fogueira')).toBe('Pacto');
    await enterPlace('Fogueira');
    await leavePlace();
    expect(getStamp('Fogueira')).toBeNull();
  });

  it('dá para comprar o tempo todo, e a Venda só chama depois de uma saída nova', async () => {
    await act(async () => getState().debugGrantGold(5000));
    expect(getStamp('Venda')).toBeNull();
    await enterPlace('Venda');
    await leavePlace();
    expect(getStamp('Venda')).toBeNull();

    const trip = { mapId: 'beira-da-mata', outcome: 'voltou' } as unknown as ExpeditionLogEntry;
    await act(async () => useGameStore.setState({ expeditionLog: [trip] }));
    expect(getStamp('Venda')).toBe('Gastar');
    await enterPlace('Venda');
    await leavePlace();
    expect(getStamp('Venda')).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// P A R E C E R   Q U E   S E   A P E R T A

// Pedido do CEO em 28/12/2026: dá para ver que a porta se aperta sem passar o mouse. O contraste,
// de dia e à noite, foi medido num navegador de verdade (docs/HISTORICO.md).
describe('a porta parece uma coisa que se aperta', () => {
  const readDrawing = (door: Element) => door.querySelector('svg')?.getAttribute('class') ?? '';
  const listCalling = () => PLACES.filter((name) => readDrawing(findDoor(name)).includes('milho'));

  it('aberta é papel com sombra dura, sempre, e não só com o mouse em cima', () => {
    for (const name of PLACES) {
      const drawing = readDrawing(findDoor(name));
      expect(drawing).toContain('text-[var(--porta)]');
      expect(drawing).toContain('drop-shadow');
      expect(drawing).not.toContain('hover');
      const label = [...findDoor(name).querySelectorAll('span span')][0];
      expect(label?.className).toMatch(/(^| )shadow-\[/);
    }
  });

  it('com várias novidades só uma chama. As outras guardam o carimbo', async () => {
    expect(listCalling()).toEqual([]);
    await enterPlace('Venda');
    await leavePlace();
    const trip = { mapId: 'beira-da-mata', outcome: 'voltou' } as unknown as ExpeditionLogEntry;
    await act(async () => {
      getState().debugGrantGold(5000);
      useGameStore.setState({ expeditionLog: [trip] });
    });
    expect(listCalling()).toEqual(['Venda']);
    await act(async () =>
      useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 50 } }),
    );
    expect(getStamp('Fogueira')).toBe('Pacto');
    expect(getStamp('Venda')).toBe('Gastar');
    expect(listCalling()).toEqual(['Fogueira']);
    expect(host.querySelectorAll('.door-hop')).toHaveLength(1);

    await enterPlace('Fogueira');
    await leavePlace();
    expect(listCalling()).toEqual(['Venda']);
  });

  it('ao fechar a janela da volta, o foco cai na porta que chama ou na Porteira', async () => {
    const comeBack = async () => {
      await act(async () => {
        getState().startExpedition('beira-da-mata');
        getState().leaveExpedition();
      });
      expect(document.querySelector('[aria-modal=true]')).not.toBeNull();
      await press('Enter');
      expect(document.querySelector('[aria-modal=true]')).toBeNull();
    };
    await comeBack();
    expect(listCalling()).toEqual([]);
    expect(document.activeElement).toBe(findDoor('Porteira'));

    await act(async () =>
      useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 50 } }),
    );
    await comeBack();
    expect(listCalling()).toEqual(['Fogueira']);
    expect(document.activeElement).toBe(findDoor('Fogueira'));
  });

  it('a batida que fechou a janela não aperta a porta, nem segurada', async () => {
    const door = findDoor('Porteira');
    const strike = async (repeat: boolean) => {
      const options = { key: 'Enter', repeat, bubbles: true, cancelable: true };
      const event = new KeyboardEvent('keydown', options);
      await act(async () => void door.dispatchEvent(event));
      return event.defaultPrevented;
    };
    expect(await strike(true)).toBe(true);
    expect(await strike(false)).toBe(false); // solta e apertada de novo, entra
  });

  it('a fechada é chão: não se clica, e nem o Tab nem o leitor de tela param nela', async () => {
    await act(async () => useGameStore.setState({ edition: 1, recordStage: 1, maxStage: 1 }));
    expect(listPlaces()).not.toContain('Juazeiro');
    const closed = host.querySelectorAll('[aria-label="Lugares da clareira"] > div[aria-hidden]');
    expect(closed).toHaveLength(1);
    expect(closed[0]?.className).toContain('pointer-events-none');
    expect(closed[0]?.querySelector('button, [tabindex]')).toBeNull();
    expect(readDrawing(closed[0] as Element)).toContain('text-[var(--lugar)]');
  });

  it('à noite, o papel das portas escurece', async () => {
    const readPaper = () =>
      host.querySelector<HTMLElement>('[style*="--porta"]')?.style.getPropertyValue('--porta');
    await act(async () => useGameStore.setState({ lastSaveTimestamp: 1_440_000 * 1.25 }));
    const papers = new Set([readPaper()]);
    await act(async () => useGameStore.setState({ lastSaveTimestamp: NIGHT }));
    papers.add(readPaper());
    expect(papers.size).toBe(2);
    expect(readPaper()).toBe('#d6d3c1');
  });
});


// =============================================================================
// =============================================================================
// C A B E R   N A   T E L A

// O navegador simulado não mede nada. Aqui se confere a regra que faz caber. As medidas foram
// conferidas num navegador de verdade (docs/COMO_TESTAR.md, tabela LU).
describe('texto grande e tela estreita', () => {
  const getClass = (selector: string) => host.querySelector(selector)?.getAttribute('class') ?? '';

  it('o alto quebra em duas linhas antes de empurrar o Menu para fora', () => {
    expect(getClass('header')).toMatch(/(^| )flex-wrap( |$)/);
    const words = [...host.querySelectorAll('header span')];
    const patacas = words.find(({ textContent }) => textContent === 'Patacas');
    expect(patacas?.getAttribute('class')).toContain('max-sm:sr-only'); // em 390, só o número
  });

  it('com texto grande em 1024, as barras de ataque encurtam entre as portas', () => {
    expect(getClass('[aria-label^="Próximo golpe"]')).toContain(
      'lg:max-xl:[[data-texto=grande]_&]:w-14',
    );
  });

  it('os galhos só ficam lado a lado quando a folha tem largura para as letras', async () => {
    await enterPlace('Juazeiro');
    const branches = host.querySelector('[aria-label="Galho da Força"]')?.parentElement;
    expect(branches?.className).toContain('@min-[36rem]:grid-cols-[minmax(0,1fr)');
    expect(branches?.className).not.toMatch(/ lg:grid-cols/);
    expect(getClass('section[aria-label="Juazeiro"]')).toContain('@container');
  });

  it('"Saber mais" cresce com a folha, e a ação vem antes dos números', async () => {
    await enterPlace('Fogueira');
    const findButton = (label: string) =>
      [...host.querySelectorAll('button')].find(({ textContent }) => textContent === label);
    await act(async () => findButton('Saber mais')?.click());
    const details = [...host.querySelectorAll('article p')].find(({ textContent }) =>
      textContent?.startsWith('Dom:'),
    );
    const action = findButton('Deixar em casa') as HTMLElement;
    const order = action.compareDocumentPosition(details as HTMLElement);
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(getClass('article')).not.toContain('min-h-0');
    expect(details?.closest('.lg\\:overflow-y-auto')?.tagName).toBe('SECTION'); // a folha
  });
});
