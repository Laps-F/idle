// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/menu.test.tsx
 * O que faz: testa o Menu nas duas telas (src/components/menu/) e as Configurações
 * (src/components/settings/): o que cada tela oferece, a pausa da mata, o Esc, o que fica guardado
 * no navegador e o que cada escolha muda de verdade na página, no mapa e no som.
 *
 * Mapa:
 *   1. Montagem
 *   2. Menu na clareira
 *   3. Menu na mata
 *   4. Configurações
 *   5. Avisos fortes no mapa
 */

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../src/App';
import type { DangerInks } from '../src/components/expedition/mapPalette';
import { getPalette } from '../src/components/expedition/mapPalette';
import { createMarkCuts, fillMarkCuts } from '../src/components/expedition/groundMarks';
import { clearGuide, startGuide } from '../src/components/guide/guideProgress';
import { getPreferences, setPreferences } from '../src/components/settings/preferences';
import { useGameStore } from '../src/store/useGameStore';
import { createFakeCanvas } from './fakeCanvas';

// =============================================================================
// =============================================================================
// M O N T A G E M

const STORAGE_KEY = 'encantados-configuracoes';

let host: HTMLDivElement;
let root: Root;

const getState = () => useGameStore.getState();
const getTitle = () => document.querySelector('[aria-modal=true] h2')?.textContent ?? null;
const listButtons = () =>
  [...document.querySelectorAll('[aria-modal=true] button')].map((button) => button.textContent);

// Monta o jogo e passa pela capa
async function mount(): Promise<void> {
  await act(async () => root.render(<App />));
  await click('Continuar');
}

function findButton(label: string): HTMLButtonElement {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('button')];
  const button = buttons.find(({ textContent }) => textContent?.trim().startsWith(label));
  if (button === undefined) {
    throw new Error(`Botão "${label}" não encontrado.`);
  }
  return button;
}

const click = async (label: string) => act(async () => findButton(label).click());

async function press(code: string, key = code): Promise<void> {
  const event = new KeyboardEvent('keydown', { code, key, bubbles: true, cancelable: true });
  await act(async () => void (document.activeElement ?? document.body).dispatchEvent(event));
}

// Escolhe uma opção de uma linha das Configurações
async function choose(row: string, option: string): Promise<void> {
  const buttons = document.querySelectorAll<HTMLButtonElement>(`[aria-label="${row}"] button`);
  const button = [...buttons].find(({ textContent }) => textContent === option);
  await act(async () => button?.click());
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  localStorage.clear();
  clearGuide();
  setPreferences({
    movement: 'auto',
    hasBigText: false,
    hasStrongWarnings: false,
    wantsFullscreen: false,
    opensAllDoors: false,
  });
  getState().hardReset();
  getState().chooseStarter('saci');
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
// M E N U   N A   C L A R E I R A

describe('Menu na clareira', () => {
  it('troca cinco controles do cabeçalho por um botão', async () => {
    await mount();
    expect(host.querySelectorAll('header button')).toHaveLength(1);
    expect(host.querySelectorAll('header input')).toHaveLength(0);
    await click('Menu');
    expect(getTitle()).toBe('Menu');
    expect(listButtons()).toEqual([
      'Continuar',
      'Como jogar',
      'Configurações',
      'Guardar o jogo',
      'Capa',
    ]);
    expect(document.activeElement?.textContent).toBe('Continuar');
  });

  it('a clareira segue rendendo com ele aberto', async () => {
    await mount();
    await click('Menu');
    expect(document.body.textContent).toContain('A clareira segue rendendo.');
    const before = getState().stats.playTimeSeconds;
    await act(async () => getState().tick(getState().lastSaveTimestamp + 1000));
    expect(getState().stats.playTimeSeconds).toBeGreaterThan(before);
  });

  it('Esc abre, volta de uma página para o Menu e fecha', async () => {
    await mount();
    await press('Escape');
    expect(getTitle()).toBe('Menu');
    await click('Como jogar');
    expect(getTitle()).toBe('Como jogar');
    await press('Escape');
    expect(getTitle()).toBe('Menu');
    await press('Escape');
    expect(getTitle()).toBeNull();
    expect(document.activeElement).toBe(findButton('Menu'));
  });

  it('o Tab dá a volta dentro da janela, nos dois sentidos', async () => {
    await mount();
    await click('Menu');
    const tab = async (shiftKey: boolean) => {
      const options = { key: 'Tab', shiftKey, bubbles: true, cancelable: true };
      const event = new KeyboardEvent('keydown', options);
      await act(async () => void document.activeElement?.dispatchEvent(event));
      return document.activeElement?.textContent;
    };
    expect(document.activeElement?.textContent).toBe('Continuar');
    expect(await tab(true)).toBe('Capa');
    expect(await tab(false)).toBe('Continuar');
    findButton('Menu').focus(); // atrás da janela
    expect(await tab(false)).toBe('Continuar');
  });

  it('desistir de apagar volta para "Guardar o jogo", e apagar fecha tudo', async () => {
    await mount();
    await click('Menu');
    await click('Guardar o jogo');
    await click('Apagar tudo');
    await click('Cancelar');
    expect(getTitle()).toBe('Guardar o jogo');
    await click('Apagar tudo');
    expect(document.body.textContent).toMatch(/os laços, as Raízes, os amuletos/);
    await click('Quero apagar');
    await click('Apagar tudo agora');
    expect(getState().party).toEqual([]);
    expect(getTitle()).toBeNull();
    expect(findButton('Começar')).toBeDefined(); // de volta à capa
  });
});


// =============================================================================
// =============================================================================
// M E N U   N A   M A T A

describe('Menu na mata', () => {
  async function enterForest(): Promise<void> {
    await mount();
    await click('Partir para Beira da Mata');
  }

  it('pausa a partida, sem o aviso de pausa por baixo, e "Continuar" volta', async () => {
    await enterForest();
    await click('Menu');
    expect(getState().isExpeditionPaused).toBe(true);
    expect(document.querySelector('[aria-label="Expedição pausada"]')).toBeNull();
    const before = getState().expeditionScene?.elapsedSeconds;
    await act(async () => getState().tick(getState().lastSaveTimestamp + 1000));
    expect(getState().expeditionScene?.elapsedSeconds).toBe(before);

    await click('Continuar');
    expect(getTitle()).toBeNull();
    expect(getState().isExpeditionPaused).toBe(false);
  });

  it('nenhuma tecla do jogo tira da pausa: só "Continuar" ou Esc', async () => {
    await enterForest();
    await press('Escape');
    expect(getTitle()).toBe('Menu');
    expect(getState().isExpeditionPaused).toBe(true);
    for (const code of ['KeyW', 'Space', 'Digit1', 'KeyP', 'ArrowLeft']) {
      await press(code);
      expect(getState().isExpeditionPaused).toBe(true);
    }
    await press('Escape');
    expect(getTitle()).toBeNull();
    expect(getState().isExpeditionPaused).toBe(false);
  });

  it('a pausa rápida continua como era: P para, e qualquer tecla volta', async () => {
    await enterForest();
    await press('KeyP');
    expect(document.querySelector('[aria-label="Expedição pausada"]')).not.toBeNull();
    await press('Escape');
    expect(getState().isExpeditionPaused).toBe(false);
    expect(getTitle()).toBeNull();
  });

  it('não oferece guardar nem apagar, e volta com a bolsa', async () => {
    await enterForest();
    await click('Menu');
    expect(listButtons()).toEqual([
      'Continuar',
      'Como jogar',
      'Configurações',
      'Voltar com a bolsa',
    ]);
    await click('Voltar com a bolsa');
    expect(getState().expedition).toBeNull();
    expect(getState().expeditionReport?.outcome).toBe('voltou');
  });
});


// =============================================================================
// =============================================================================
// C O N F I G U R A Ç Õ E S

describe('Configurações', () => {
  async function openSettings(): Promise<void> {
    await mount();
    await click('Menu');
    await click('Configurações');
  }

  it('texto grande e movimento mudam a página e ficam guardados fora do salvamento', async () => {
    await openSettings();
    const page = document.documentElement.dataset;
    expect(page).toMatchObject({ texto: 'normal', movimento: 'normal' });

    await choose('Tamanho do texto', 'Grande');
    await choose('Movimento', 'Reduzido');
    expect(page).toMatchObject({ texto: 'grande', movimento: 'reduzido' });
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    expect(stored).toMatchObject({ hasBigText: true, movement: 'reduced' });
    expect(atob(getState().exportSave())).not.toContain('hasBigText');
  });

  it('"Igual ao computador" segue o que o computador pede, também se mudar', async () => {
    const listeners = new Set<() => void>();
    const system = {
      matches: true,
      addEventListener: (_type: string, listener: () => void) => void listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) =>
        void listeners.delete(listener),
    };
    vi.stubGlobal('matchMedia', () => system);
    await openSettings();
    expect(document.documentElement.dataset.movimento).toBe('reduzido');
    system.matches = false;
    listeners.forEach((listener) => listener());
    expect(document.documentElement.dataset.movimento).toBe('normal');
    vi.unstubAllGlobals();
  });

  it('"Abrir todos os lugares" só aparece para quem ainda tem lugar fechado', async () => {
    await openSettings();
    expect(document.querySelector('[aria-label="Abrir todos os lugares"]')).toBeNull();
    await act(async () => startGuide());
    expect(host.querySelectorAll('[role=tab]')).toHaveLength(0);
    await choose('Abrir todos os lugares', 'Sim');
    expect(host.querySelectorAll('[role=tab]')).toHaveLength(7);
  });

  it('tela cheia só aparece se o navegador deixa, e recusa não quebra', async () => {
    await openSettings();
    expect(document.body.textContent).not.toContain('Tela cheia');
    await click('Pronto');

    const requestFullscreen = vi.fn(() => Promise.reject(new Error('não')));
    Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });
    Object.assign(document.documentElement, { requestFullscreen });
    await click('Configurações');
    await click('Abrir');
    expect(requestFullscreen).toHaveBeenCalledOnce();
    expect(getPreferences().wantsFullscreen).toBe(true);
    Object.defineProperty(document, 'fullscreenEnabled', { value: false, configurable: true });
  });

  it('guardado estragado ou navegador sem armazenamento viram o padrão, sem erro', async () => {
    vi.resetModules();
    localStorage.setItem(STORAGE_KEY, '{"movement":"voando","hasBigText":1}');
    const fresh = await import('../src/components/settings/preferences');
    expect(fresh.getPreferences()).toMatchObject({ movement: 'auto', hasBigText: false });

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });
    fresh.setPreferences({ hasBigText: true });
    expect(fresh.getPreferences().hasBigText).toBe(true);
  });
});


// =============================================================================
// =============================================================================
// A V I S O S   F O R T E S   N O   M A P A

describe('avisos fortes', () => {
  // Claridade de uma cor, de 0 a 1
  const getLight = (color: string) =>
    [1, 3, 5].reduce((sum, at) => sum + parseInt(color.slice(at, at + 2), 16), 0) / 765;

  // Área de um talho igual, pintado com estas tintas
  function getMarkArea(inks: DangerInks): number {
    const { context, record } = createFakeCanvas();
    const cuts = createMarkCuts();
    cuts.deep.push({ x: 0, y: 0, angle: 0, length: 40, width: 6 });
    fillMarkCuts(context, cuts, inks);
    const ys = record.areas.flatMap(({ points }) => points.map(({ y }) => y));
    return Math.max(...ys) - Math.min(...ys);
  }

  it.each(['mata', 'duelo'] as const)('na folha "%s", o risco fica mais escuro e grosso', (id) => {
    const normal = getPalette(id, false);
    const strong = getPalette(id, true);
    for (const ink of ['tint', 'filled', 'shallow', 'deep'] as const) {
      expect(getLight(strong.danger[ink])).toBeLessThan(getLight(normal.danger[ink]));
    }
    expect(getMarkArea(strong.danger)).toBeGreaterThan(1.4 * getMarkArea(normal.danger));
    // O chão é o mesmo
    expect({ ...strong, danger: null }).toEqual({ ...normal, danger: null });
  });

  it('ligar nas Configurações da mata guarda a escolha que o mapa lê', async () => {
    await mount();
    await click('Partir para Beira da Mata');
    await click('Menu');
    await click('Configurações');
    await choose('Avisos fortes', 'Sim');
    expect(getPreferences().hasStrongWarnings).toBe(true);
  });
});
