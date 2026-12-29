// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/forestDetails.test.tsx
 * O que faz: testa a mata parada (src/components/forest/DetailsSheet.tsx): uma tela só no lugar da
 * pausa, do painel e do Menu dali. Como abre e fecha, o que o teclado faz dentro dela, quanto há
 * para ler, e o espaço, que é o golpe especial e não pode apertar um botão que acabou de aparecer
 * (src/components/hooks/useSpaceGuard.ts), nem ali nem nas cartas de bênção.
 *
 * Mapa:
 *   1. Montagem
 *   2. Abrir e fechar
 *   3. O que há para ler
 *   4. Configurações e volta
 *   5. O espaço
 */

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../src/App';
import { getPreferences, setPreferences } from '../src/components/settings/preferences';
import { BLESSINGS } from '../src/data';
import { createOwnedEncantado } from '../src/domain/state';
import { useGameStore } from '../src/store/useGameStore';

// =============================================================================
// =============================================================================
// M O N T A G E M

let host: HTMLDivElement;
let root: Root;

const getState = () => useGameStore.getState();
const isPaused = () => getState().isExpeditionPaused;
const getSheet = () => document.querySelector('[aria-label="Detalhes da partida"]');
const getFocus = () => document.activeElement?.textContent;

function findButton(label: string): HTMLButtonElement {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[aria-modal=true] button')];
  const button = buttons.find(({ textContent }) => textContent === label);
  if (button === undefined) {
    throw new Error(`Botão "${label}" não encontrado.`);
  }
  return button;
}

const click = (label: string) => act(async () => findButton(label).click());

// Aperta uma tecla onde está o foco. Devolve se alguém a segurou (preventDefault).
async function press(code: string, type: 'keydown' | 'keyup' = 'keydown', repeat = false) {
  const options = { code, key: code, repeat, bubbles: true, cancelable: true };
  const event = new KeyboardEvent(type, options);
  await act(async () => void (document.activeElement ?? document.body).dispatchEvent(event));
  return event.defaultPrevented;
}

async function enter(party: string[] = ['saci']): Promise<void> {
  const roster = Object.fromEntries(party.map((id) => [id, createOwnedEncantado(id)]));
  useGameStore.setState({ roster: { ...getState().roster, ...roster }, party });
  getState().startExpedition('beira-da-mata');
  await act(async () => root.render(<App />));
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  localStorage.clear();
  setPreferences({ keyHints: 'start' });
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
// A B R I R   E   F E C H A R

describe('abrir e fechar', () => {
  it('P e Esc abrem e fecham, e o foco nasce em "Continuar"', async () => {
    await enter();
    for (const key of ['KeyP', 'Escape']) {
      await press(key);
      expect(getSheet()).not.toBeNull();
      expect(isPaused()).toBe(true);
      expect(getFocus()).toBe('Continuar');
      await press(key);
      expect(getSheet()).toBeNull();
      expect(isPaused()).toBe(false);
    }
  });

  it('segurar a tecla não fica abrindo e fechando', async () => {
    await enter();
    await press('KeyP');
    await press('KeyP', 'keydown', true);
    expect(isPaused()).toBe(true);
  });

  it('o botão de pausa abre a mesma tela, e perder o foco da janela também', async () => {
    await enter();
    const pause = host.querySelector<HTMLElement>('[aria-label="Pausar e ver os detalhes"]');
    await act(async () => pause?.click());
    expect(getSheet()).not.toBeNull();
    await click('Continuar');
    expect(getSheet()).toBeNull();
    await act(async () => void window.dispatchEvent(new Event('blur')));
    expect(getSheet()).not.toBeNull();
  });

  it('o tempo fica parado, e nenhuma tecla do jogo fecha nem mexe na partida', async () => {
    await enter(['saci', 'iara']);
    await press('KeyP');
    const before = getState().expeditionScene;
    for (const code of ['KeyW', 'ArrowLeft', 'Digit2', 'Space', 'Tab', 'KeyX']) {
      await press(code);
      expect(getSheet()).not.toBeNull();
    }
    await act(async () => getState().tick(getState().lastSaveTimestamp + 1000));
    expect(getState().expeditionScene).toEqual(before);
    expect(getState()).toMatchObject({ isSpecialPending: false, swapPending: null });
    expect(getState().moveInput).toEqual({ moveX: 0, moveY: 0 });
  });

  it('a tecla que estava apertada ao abrir não faz andar ao voltar', async () => {
    await enter();
    await press('KeyD');
    expect(getState().moveInput.moveX).toBe(1);
    await press('KeyP');
    await press('KeyP');
    expect(getState().moveInput).toEqual({ moveX: 0, moveY: 0 });
  });
});


// =============================================================================
// =============================================================================
// O   Q U E   H Á   P A R A   L E R

describe('o que há para ler', () => {
  const bless = (blessings: Record<string, number>) =>
    act(async () =>
      useGameStore.setState(({ expeditionScene: scene }) => ({
        expeditionScene: scene && { ...scene, blessings },
      })),
    );

  // Cada pedaço de texto à vista, sem o que só o leitor de tela diz. O nome das bênçãos não conta:
  // são da pessoa, e crescem com a partida
  function countWords(): number {
    const copy = getSheet()?.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.sr-only, svg, .mata-nome').forEach((hidden) => hidden.remove());
    const texts: string[] = [];
    const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
    while (walk.nextNode() !== null) {
      texts.push(walk.currentNode.textContent ?? '');
    }
    return texts.join(' ').split(/\s+/).filter((word) => /[a-zà-ú]{2}/i.test(word)).length;
  }

  it('cabe em até 70 palavras, com os textos de hoje', async () => {
    await enter(['saci', 'iara', 'caipora']);
    await bless({ 'mao-benta': 2, 'pe-ligeiro': 1, 'paciencia-de-santo': 1 });
    await press('KeyP');
    expect(countWords()).toBeLessThanOrEqual(70);
  });

  it('cada bênção tem o nome à vista, e com 6 ou mais há outro varal embaixo', async () => {
    await enter();
    const five = ['mao-benta', 'vento-a-favor', 'olho-comprido', 'dois-caminhos', 'corpo-fechado'];
    await bless({ 'mao-benta': 2, 'pe-ligeiro': 1 });
    await press('KeyP');
    const readLines = () =>
      [...document.querySelectorAll('.mata-varal')].map((line) => ({
        names: [...line.querySelectorAll('.mata-nome')].map(({ textContent }) => textContent),
        wires: line.querySelectorAll('.mata-fio').length,
      }));
    expect(readLines()).toEqual([{ names: ['Mão benta', 'Pé ligeiro'], wires: 1 }]);
    await press('KeyP');
    await bless(Object.fromEntries([...five, 'agua-benta'].map((id) => [id, 1])));
    await press('KeyP');
    const lines = readLines();
    expect(lines.map(({ wires }) => wires)).toEqual([1, 1]);
    expect(lines.map(({ names }) => names.length)).toEqual([4, 2]); // e a vaga da próxima
  });

  it('diz quantas visagens faltam para a próxima bênção', async () => {
    await enter();
    const { blessingKills } = getState().expeditionScene ?? { blessingKills: 0 };
    expect(blessingKills).toBe(0);
    await press('KeyP');
    const read = () => getSheet()?.querySelector('.mata-falta')?.getAttribute('aria-label');
    expect(read()).toBe('Faltam 2 visagens para uma bênção');
    expect(getSheet()?.querySelector('.mata-falta')?.textContent).toBe('2');
    await act(async () =>
      useGameStore.setState(({ expeditionScene: scene }) => ({
        expeditionScene: scene && { ...scene, blessingKills: 1 },
      })),
    );
    expect(read()).toBe('Falta 1 visagem para uma bênção');
  });

  it('os botões ficam fora do que rola, e uma sombra avisa que há mais embaixo', async () => {
    const setHeights = (all: number, shown: number) => {
      vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(all);
      vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(shown);
    };
    const getBody = () => getSheet()?.querySelector('.mata-miolo') as HTMLElement;
    const hasShade = () => getSheet()?.querySelector('.mata-mais') !== null;
    await enter();
    setHeights(500, 500);
    await press('KeyP');
    expect(hasShade()).toBe(false);
    expect(getBody().contains(findButton('Continuar'))).toBe(false);
    expect(getBody().contains(findButton('Voltar com a bolsa'))).toBe(false);
    await press('KeyP');

    setHeights(700, 500);
    await press('KeyP');
    expect(hasShade()).toBe(true);
    // As setas rolam o miolo, também seguradas, sem tirar o foco de "Continuar"
    await press('ArrowDown');
    await press('ArrowDown', 'keydown', true);
    expect(getBody().scrollTop).toBe(180);
    await press('ArrowUp');
    expect(getBody().scrollTop).toBe(90);
    expect(getFocus()).toBe('Continuar');
    getBody().scrollTop = 200;
    await act(async () => void getBody().dispatchEvent(new Event('scroll')));
    expect(hasShade()).toBe(false);
  });

  it('com 10 bênçãos ou mais, três varais de folhas mais baixas, com todos os nomes', async () => {
    await enter();
    const ids = BLESSINGS.map(({ id }) => id);
    for (const [amount, small] of [[9, 0], [10, 3], [14, 3]] as const) {
      await bless(Object.fromEntries(ids.slice(0, amount).map((id) => [id, 1])));
      await press('KeyP');
      expect(document.querySelectorAll('.mata-varal-miudo')).toHaveLength(small);
      expect(document.querySelectorAll('.mata-nome')).toHaveLength(amount);
      await press('KeyP');
    }
  });

  it('abre no título: o foco em "Continuar" não rola a folha', async () => {
    await enter();
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    await press('KeyP');
    expect(getFocus()).toBe('Continuar');
    expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
  });

  it('1, 2 e 3 mudam de quem a folha fala, e não quem está em campo', async () => {
    await enter(['saci', 'iara', 'caipora']);
    await press('KeyP');
    const readName = () => getSheet()?.querySelector('h2')?.textContent;
    expect(readName()).toBe('Saci');
    await press('Digit3');
    expect(readName()).toBe('Caipora');
    expect(getSheet()?.textContent).toContain('Salto do caititu');
    await press('Digit2');
    expect(readName()).toBe('Iara');
    expect(getState().expeditionScene?.activeIndex).toBe(0);
    expect(getState().swapPending).toBeNull();
  });

  it('cada bênção pendurada mostra o texto dela ao receber o foco', async () => {
    await enter();
    await bless({ 'mao-benta': 2, 'pe-ligeiro': 1 });
    await press('KeyP');
    const region = () => getSheet()?.querySelector('[aria-label="Bênçãos"]');
    const buttons = [...(region()?.querySelectorAll('button') ?? [])];
    expect(buttons.map((one) => one.getAttribute('aria-label'))).toEqual([
      'Mão benta. O golpe comum bate 20% mais forte.',
      'Pé ligeiro. Quem está em campo anda 10% mais rápido.',
    ]);
    expect(region()?.textContent).toContain('Mão benta.');
    expect(region()?.textContent).not.toContain('Pé ligeiro.');
    await act(async () => buttons[1]?.focus());
    expect(region()?.textContent).toContain('Pé ligeiro.');
    expect(buttons[1]?.getAttribute('aria-pressed')).toBe('true');
  });
});


// =============================================================================
// =============================================================================
// C O N F I G U R A Ç Õ E S   E   V O L T A

describe('Configurações e a volta', () => {
  it('"Teclas na mata" tem três escolhas e fica guardada', async () => {
    await enter();
    await press('KeyP');
    await click('Configurações');
    const row = [...document.querySelectorAll<HTMLElement>('[aria-label="Teclas na mata"] button')];
    expect(row.map(({ textContent }) => textContent)).toEqual(['Só no começo', 'Sempre', 'Nunca']);
    expect(row[0]?.getAttribute('aria-pressed')).toBe('true');
    await act(async () => row[2]?.click());
    expect(getPreferences().keyHints).toBe('never');
    // Fechar as Configurações volta para a folha, e não para o jogo
    await press('Escape');
    expect(getSheet()).not.toBeNull();
    expect(isPaused()).toBe(true);
    expect(getFocus()).toBe('Continuar');
  });

  it('não oferece guardar nem apagar, e volta com a bolsa', async () => {
    await enter();
    await press('KeyP');
    const footer = [...(getSheet()?.querySelectorAll('footer button') ?? [])];
    expect(footer.map(({ textContent }) => textContent)).toEqual([
      'Continuar',
      'Voltar com a bolsa',
      'Configurações',
      'Como jogar',
    ]);
    await click('Voltar com a bolsa');
    expect(getState().expedition).toBeNull();
    expect(getState().expeditionReport?.outcome).toBe('voltou');
  });
});


// =============================================================================
// =============================================================================
// O   E S P A Ç O

describe('o espaço, que é o golpe especial', () => {
  const start = performance.now();
  const setClock = (ms: number) => vi.spyOn(performance, 'now').mockReturnValue(start + ms);

  // Quem segura é a tela que acabou de abrir. Segurado, o navegador não aperta o botão.
  async function expectGuard(open: () => Promise<unknown>): Promise<void> {
    setClock(0);
    await open();
    expect(await press('Space', 'keydown', true)).toBe(true); // vinha apertado de antes
    setClock(5000);
    expect(await press('Space', 'keydown', true)).toBe(true); // nem com o tempo
    expect(await press('Space', 'keyup')).toBe(true);
    // Solto: agora é uma batida nova
    expect(await press('Space')).toBe(false);
    expect(await press('Space', 'keyup')).toBe(false);
  }

  it('nos detalhes, só aperta depois de solto', async () => {
    await enter();
    await expectGuard(() => press('KeyP'));
  });

  it('nas cartas de bênção também, e escolhe a que está em foco', async () => {
    await enter();
    const blessingOffer = ['mao-benta', 'pe-ligeiro'];
    await expectGuard(() =>
      act(async () =>
        useGameStore.setState(({ expeditionScene: scene }) => ({
          expeditionScene: scene && { ...scene, blessingOffer },
        })),
      ),
    );
    expect(getState().expeditionScene?.blessingOffer).toEqual(blessingOffer);
    expect(getFocus()).toContain('Mão benta');
    expect(getState().isSpecialPending).toBe(false);
  });

  it('segurar 1, 2 ou 3 desde a troca não escolhe a bênção que abriu', async () => {
    await enter(['saci', 'iara']);
    await press('Digit2');
    const blessingOffer = ['mao-benta', 'pe-ligeiro'];
    await act(async () =>
      useGameStore.setState(({ expeditionScene: scene }) => ({
        expeditionScene: scene && { ...scene, blessingOffer },
      })),
    );
    await press('Digit2', 'keydown', true);
    expect(getState().expeditionScene?.blessingOffer).toEqual(blessingOffer);
    await press('Digit2');
    expect(getState().expeditionScene?.blessings).toEqual({ 'pe-ligeiro': 1 });
  });

  it('batida nova antes de 0,6 s não vale. Enter e clique valem sempre', async () => {
    await enter();
    setClock(0);
    await press('KeyP');
    setClock(500);
    expect(await press('Space')).toBe(true);
    expect(await press('Space', 'keyup')).toBe(true);
    expect(await press('Enter')).toBe(false);
    await click('Continuar');
    expect(getSheet()).toBeNull();
  });
});
