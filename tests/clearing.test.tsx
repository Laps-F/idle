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
