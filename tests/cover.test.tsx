// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/cover.test.tsx
 * O que faz: testa a capa e a escolha em tela cheia (src/components/cover/), montando o <App />: o
 * que lê quem nunca jogou e quem volta, o teclado, trazer um jogo pela capa, a janela da ausência
 * depois de "Continuar" e, o mais importante, que a clareira não perde rendimento por causa da
 * capa.
 *
 * Mapa:
 *   1. Montagem
 *   2. Quem nunca jogou
 *   3. Quem volta
 *   4. A clareira por baixo da capa
 *   5. Figuras
 */

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../src/App';
import {
  COVER_FIGURE_IDS,
  getCoverFigure,
  getCoverShadow,
} from '../src/components/art/coverFigures';
import { clearGuide, getGuideProgress } from '../src/components/guide/guideProgress';
import { setPreferences } from '../src/components/settings/preferences';
import { ENCANTADO_STYLES } from '../src/components/theme';
import { ENCANTADOS } from '../src/data';
import { selectStarterOptions } from '../src/store/selectors';
import { useGameStore } from '../src/store/useGameStore';
import { depart, listPlaces } from './places';

// =============================================================================
// =============================================================================
// M O N T A G E M

const HOUR_MS = 3600 * 1000;

let host: HTMLDivElement;
let root: Root;

const mount = async () => act(async () => root.render(<App />));
const getState = () => useGameStore.getState();
const getTitle = () => document.querySelector('[aria-modal=true] h2')?.textContent ?? null;
const listButtons = () =>
  [...host.querySelectorAll('button')].map(({ textContent }) => textContent);

async function click(label: string, inside = 'body'): Promise<void> {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>(`${inside} button`)];
  const button = buttons.find(({ textContent }) => textContent?.trim().startsWith(label));
  if (button === undefined) {
    throw new Error(`Botão "${label}" não encontrado.`);
  }
  await act(async () => button.click());
}

async function pressEscape(): Promise<void> {
  const event = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true });
  await act(async () => void document.body.dispatchEvent(event));
}

// Um jogo que ficou fechado por este tempo
function goAway(ms: number): void {
  getState().chooseStarter('saci');
  useGameStore.setState({ lastSaveTimestamp: Date.now() - ms });
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  localStorage.clear();
  clearGuide();
  getState().hardReset();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});


// =============================================================================
// =============================================================================
// Q U E M   N U N C A   J O G O U

describe('capa de um jogo novo', () => {
  it('uma frase e três botões, com o foco em "Começar"', async () => {
    await mount();
    expect(listButtons()).toEqual(['Começar', 'Trazer um jogo', 'Configurações']);
    expect(host.textContent).toContain('A mata está secando, e as lendas, sumindo.');
    expect(host.textContent?.split(/\s+/).length).toBeLessThan(20);
    expect(document.activeElement?.textContent).toBe('Começar');
  });

  it('a escolha mostra três pessoas e a quadra de uma só, e Esc volta', async () => {
    await mount();
    await click('Começar');
    expect(host.querySelector('h1')?.textContent).toBe('Quem começa com você?');
    expect(host.querySelectorAll('li button')).toHaveLength(3);
    expect(document.activeElement?.textContent).toContain('Saci');
    expect(host.textContent).toContain('Num pé só');
    expect(host.textContent).not.toContain('Pé virado');

    await click('Curupira');
    expect(host.textContent).not.toContain('Num pé só');
    expect(host.textContent).toContain('Pé virado');
    expect(getState().party).toEqual([]);

    await pressEscape();
    expect(listButtons()).toContain('Começar');
  });

  it('escolher leva à clareira, com os lugares nascendo aos poucos', async () => {
    await mount();
    await click('Começar');
    await click('Curupira');
    await click('Começar com Curupira');
    expect(getState().party).toEqual(['curupira']);
    expect(getGuideProgress().isGuided).toBe(true);
    expect(host.textContent).toContain('Curupira já está lutando.');
    expect(listPlaces()).toEqual([]);
  });

  it('"Trazer um jogo" abre só isso, e o jogo trazido abre com tudo', async () => {
    getState().chooseStarter('iara');
    const code = getState().exportSave();
    getState().hardReset();
    await mount();
    await click('Trazer um jogo');
    expect(getTitle()).toBe('Trazer um jogo');
    expect(document.body.textContent).not.toContain('Apagar tudo');
    expect(document.body.textContent).not.toContain('jogo atual'); // não há jogo nenhum

    const box = document.querySelector('textarea') as HTMLTextAreaElement;
    await act(async () => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
      setValue?.call(box, code);
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await click('Trazer uma cópia', '[aria-modal=true]');
    expect(getTitle()).toBeNull();
    await click('Continuar');
    expect(listPlaces()).toEqual(['Venda', 'Fogueira', 'Porteira']);
  });

  it('dá para mexer nas Configurações antes de começar', async () => {
    await mount();
    await click('Configurações');
    expect(getTitle()).toBe('Configurações');
    expect(document.body.textContent).toContain('Abrir todos os lugares');
    await click('Pronto');
    expect(getTitle()).toBeNull();
  });
});


// =============================================================================
// =============================================================================
// Q U E M   V O L T A

describe('capa de quem volta', () => {
  it('diz quanto rendeu, e a janela aparece depois de "Continuar"', async () => {
    goAway(HOUR_MS);
    await mount();
    expect(host.textContent).toMatch(/Enquanto você esteve fora: \+[\d,KM]+ Patacas\./);
    expect(document.activeElement?.textContent).toBe('Continuar');
    expect(getTitle()).toBeNull();

    await click('Continuar');
    expect(getTitle()).toBe('Que bom que você voltou');
  });

  it('quem já abriu "Ver tudo" não vê a mesma janela outra vez', async () => {
    goAway(HOUR_MS);
    await mount();
    await click('Ver tudo');
    expect(getTitle()).toBe('Que bom que você voltou');
    await click('Continuar', '[aria-modal=true]');
    expect(getTitle()).toBeNull();
    await click('Continuar');
    expect(getTitle()).toBeNull();
    expect(host.querySelector('[aria-label="Arena"]')).not.toBeNull();
  });

  it('fora por menos de 2 minutos, não fala em Patacas', async () => {
    goAway(60 * 1000);
    await mount();
    expect(host.textContent).not.toContain('Patacas');
    expect(listButtons()).toEqual(['Continuar', 'Como jogar', 'Configurações', 'Guardar o jogo']);
  });

  it('mostra a edição da 2 em diante', async () => {
    getState().chooseStarter('saci');
    await mount();
    expect(host.textContent).not.toContain('Edição');
    await act(async () => useGameStore.setState({ edition: 3 }));
    expect(host.textContent).toContain('Edição 3');
  });

  it('Enter fecha a janela da ausência, e o espaço não', async () => {
    goAway(HOUR_MS);
    await mount();
    await click('Continuar');
    const press = async (key: string) =>
      act(async () => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true });
        document.activeElement?.dispatchEvent(event);
      });
    await press(' ');
    expect(getTitle()).toBe('Que bom que você voltou');
    await press('Enter');
    expect(getTitle()).toBeNull();
  });

  it('expedição interrompida: a tela da volta espera "Continuar"', async () => {
    getState().chooseStarter('saci');
    getState().startExpedition('beira-da-mata');
    useGameStore.setState({ expeditionScene: null }); // a página foi recarregada no meio
    useGameStore.setState({ lastSaveTimestamp: Date.now() - 1000 });
    await mount();
    expect(getState().expeditionReport?.outcome).toBe('interrompida');
    expect(getTitle()).toBeNull();
    await click('Continuar');
    expect(getTitle()).toBe('Expedição interrompida');
  });

  it('o Menu da clareira volta à capa, e da mata não se passa por ela', async () => {
    getState().chooseStarter('saci');
    await mount();
    await click('Continuar');
    await click('Menu');
    await click('Capa');
    expect(host.querySelector('h1')?.textContent).toBe('Encantados');
    await click('Continuar');
    await depart();
    const event = new KeyboardEvent('keydown', { code: 'KeyP', bubbles: true });
    await act(async () => void window.dispatchEvent(event));
    await click('Voltar com a bolsa');
    expect(host.querySelector('[aria-label="Arena"]')).not.toBeNull();
  });
});


// =============================================================================
// =============================================================================
// A   C L A R E I R A   P O R   B A I X O   D A   C A P A

describe('a clareira rende com a capa aberta', () => {
  // Quanto tempo de jogo a clareira conta em 30 s, com o laço de verdade
  async function playHalfMinute(enters: boolean): Promise<number> {
    vi.useFakeTimers();
    getState().hardReset();
    getState().chooseStarter('saci');
    await mount();
    if (enters) {
      await click('Continuar');
    }
    const before = getState().stats.playTimeSeconds;
    await act(async () => void vi.advanceTimersByTime(30_000));
    vi.useRealTimers();
    return getState().stats.playTimeSeconds - before;
  }

  it('parada na capa, conta o mesmo tempo que na clareira', async () => {
    const onCover = await playHalfMinute(false);
    expect(host.querySelector('[aria-label="Arena"]')).toBeNull();
    expect(onCover).toBeCloseTo(30, 0);
    expect(getState().stats.totalGoldEarned).toBeGreaterThan(0);
  });

  it('e, dentro da clareira, continua igual', async () => {
    expect(await playHalfMinute(true)).toBeCloseTo(30, 0);
  });

  it('tela cheia escolhida antes volta no clique de "Continuar"', async () => {
    const requestFullscreen = vi.fn(() => Promise.resolve());
    Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });
    Object.assign(document.documentElement, { requestFullscreen });
    setPreferences({ wantsFullscreen: true });
    getState().chooseStarter('saci');
    await mount();
    expect(requestFullscreen).not.toHaveBeenCalled();
    await click('Continuar');
    expect(requestFullscreen).toHaveBeenCalledOnce();
    setPreferences({ wantsFullscreen: false });
    Object.defineProperty(document, 'fullscreenEnabled', { value: false, configurable: true });
  });
});


// =============================================================================
// =============================================================================
// F I G U R A S

describe('figuras da capa', () => {
  it('todo encantado tem a sua, e todo inicial tem a frase de como joga', () => {
    for (const { id } of ENCANTADOS) {
      expect(COVER_FIGURE_IDS).toContain(id);
      expect(getCoverFigure(id)).toContain('<path');
    }
    for (const { id } of selectStarterOptions(getState())) {
      expect(ENCANTADO_STYLES[id]).toBeTruthy();
    }
  });

  it('a sombra só tem a cor pedida e a do papel', () => {
    const colors = getCoverShadow('saci', '#e1d4b8').match(/(?:fill|stroke)="[^"]+"/g);
    expect(new Set(colors)).toEqual(
      new Set(['fill="#e1d4b8"', 'stroke="#e1d4b8"', 'fill="currentColor"']),
    );
  });
});
