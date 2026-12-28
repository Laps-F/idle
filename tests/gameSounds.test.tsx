// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/gameSounds.test.tsx
 * O que faz: confere a ligação dos sons com a tela, na clareira e na expedição.
 * Monta o <App /> inteiro (em StrictMode, como src/main.tsx), porque a falha que
 * este arquivo vigia só aparece na troca de tela: os sons moravam na clareira, e
 * a expedição ficava muda. Confere também o controle de som nas duas telas e que
 * ele não toma as teclas do jogo.
 *
 * O jsdom não tem Web Audio. Um AudioContext de mentira conta as notas que
 * começaram, e playSound (o de verdade) fica com um espião em volta, que conta
 * os pedidos. O laço do jogo fica parado: cada teste anda com os ticks que quer.
 *
 * Mapa:
 *   1. Áudio de mentira
 *   2. Ferramentas
 *   3. Sons nas duas telas
 *   4. Viradas da mata
 *   5. Prêmios e golpes
 *   6. Som desligado e volume
 *   7. Teclas do jogo e os detalhes
 */

import { StrictMode, act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../src/App';
import { getSoundSettings, playSound, setSoundSettings } from '../src/components/audio/soundEngine';
import type { SoundId } from '../src/store/soundCues';
import { setPreferences } from '../src/components/settings/preferences';
import { useGameStore } from '../src/store/useGameStore';

vi.mock('../src/components/audio/soundEngine', async (importOriginal) => {
  const engine = await importOriginal<typeof import('../src/components/audio/soundEngine')>();
  return { ...engine, playSound: vi.fn(engine.playSound) };
});

// =============================================================================
// =============================================================================
// Á U D I O   D E   M E N T I R A

let startedNotes = 0;
let audioSeconds = 0;
let noteVolumes: number[] = []; // o volume a que cada nota chega

// Volume ou frequência que aceita tudo e não faz nada
function createParam() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn((volume: number) => {
      noteVolumes.push(volume);
    }),
    exponentialRampToValueAtTime: vi.fn(),
  };
}

// Fonte de som que só conta quando começa
function createSource() {
  return {
    frequency: createParam(),
    connect: vi.fn(),
    stop: vi.fn(),
    start: () => {
      startedNotes += 1;
    },
  };
}

class FakeAudioContext {
  sampleRate = 100;
  state = 'running';
  destination = {};

  // Cada leitura vem 10 s depois da anterior, para o intervalo mínimo nunca calar um som
  get currentTime(): number {
    audioSeconds += 10;
    return audioSeconds;
  }

  createGain = () => ({ gain: createParam(), connect: vi.fn() });
  createOscillator = createSource;
  createBufferSource = createSource;
  createBiquadFilter = () => ({ frequency: createParam(), Q: createParam(), connect: vi.fn() });
  createBuffer = () => ({ getChannelData: () => new Float32Array(1) });
}


// =============================================================================
// =============================================================================
// F E R R A M E N T A S

let host: HTMLDivElement;
let root: Root;

async function mount(): Promise<void> {
  await act(async () =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  );
  await passCover();
}

// A capa vem primeiro. Com comitiva, "Continuar" leva à clareira. Na mata, não há capa.
async function passCover(): Promise<void> {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('main button')];
  const button = buttons.find(({ textContent }) => textContent === 'Continuar');
  await act(async () => button?.click());
}

// Primeiro botão cujo texto começa com o rótulo pedido
function findButton(labelStart: string): HTMLButtonElement {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('button')];
  const button = buttons.find((candidate) => candidate.textContent?.trim().startsWith(labelStart));

  if (button === undefined) {
    throw new Error(`Botão "${labelStart}" não encontrado.`);
  }

  return button;
}

// Clique de mouse: libera o áudio, deixa o foco no botão e clica
async function click(labelStart: string): Promise<void> {
  const button = findButton(labelStart);
  await act(async () => {
    button.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    button.focus();
    button.click();
  });
}

// Pela Porteira, com cliques de mouse
async function depart(): Promise<void> {
  await click('Porteira');
  await click('Partir para Beira da Mata');
}

// Os detalhes da mata: a pausa, a volta e as Configurações
async function openDetails(): Promise<void> {
  await pressOn(document.body, 'KeyP');
}

async function goBack(): Promise<void> {
  await openDetails();
  await click('Voltar com a bolsa');
}

function getVolumeSlider(): HTMLInputElement {
  const slider = document.querySelector<HTMLInputElement>('[aria-label="Volume do som"]');

  if (slider === null) {
    throw new Error('A barra de volume não está na tela.');
  }

  return slider;
}

// Aperta e solta uma tecla no elemento em foco. Devolve se o jogo tomou a tecla para si
// (preventDefault): é isso que impede o navegador de apertar o botão ou mexer na barra.
async function pressOn(target: HTMLElement, code: string): Promise<boolean> {
  const options = { code, bubbles: true, cancelable: true };
  const down = new KeyboardEvent('keydown', options);
  await act(async () => {
    target.focus();
    target.dispatchEvent(down);
  });
  return down.defaultPrevented;
}

async function release(target: HTMLElement, code: string): Promise<void> {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
  });
}

// Um passo do jogo, de 0,1 s
async function runTick(): Promise<void> {
  await act(async () => {
    useGameStore.getState().tick(useGameStore.getState().lastSaveTimestamp + 100);
  });
}

// Quantas vezes um som foi pedido desde o começo do teste
function countRequests(soundId: SoundId): number {
  return vi.mocked(playSound).mock.calls.filter(([requested]) => requested === soundId).length;
}

// Põe uma pegada de laço embaixo da personagem: o próximo tick faz o evento "bond"
async function putFootprintUnderPlayer(): Promise<void> {
  await act(async () => {
    const scene = getScene();
    const footprint = { uid: 99, encantadoId: null, x: scene.playerX, y: scene.playerY };
    useGameStore.setState({ expeditionScene: { ...scene, footprints: [footprint] } });
  });
}

function getScene() {
  const scene = useGameStore.getState().expeditionScene;

  if (scene === null) {
    throw new Error('Deveria haver cena.');
  }

  return scene;
}

// Faz alguém subir de nível na clareira
async function levelUpInClearing(): Promise<void> {
  await act(async () =>
    useGameStore.setState({
      combatEvents: [{ type: 'levelUp', encantadoId: 'saci', level: 2 }],
    }),
  );
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  vi.stubGlobal('AudioContext', FakeAudioContext);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  localStorage.clear();
  setSoundSettings({ isEnabled: true, volume: 0.5 });
  useGameStore.getState().hardReset();
  useGameStore.getState().chooseStarter('saci');
  vi.mocked(playSound).mockClear();
  startedNotes = 0;
  noteVolumes = [];
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});


// =============================================================================
// =============================================================================
// S O N S   N A S   D U A S   T E L A S

describe('sons na troca de tela', () => {
  it('evento do mapa, bênção abrindo e janela da volta pedem som uma vez cada', async () => {
    await mount();
    await depart();
    expect(host.querySelector('canvas')).not.toBeNull();

    await putFootprintUnderPlayer();
    await runTick();
    expect(countRequests('bond')).toBe(1);
    expect(startedNotes).toBeGreaterThan(0);

    await act(async () =>
      useGameStore.setState({
        expeditionScene: { ...getScene(), blessingKills: 2, blessingOffer: ['mao-benta'] },
      }),
    );
    await runTick();
    expect(countRequests('blessing')).toBe(1);

    // Pausar e continuar com a escolha aberta não toca de novo: é a mesma bênção
    await act(async () => useGameStore.getState().pauseExpedition());
    await act(async () => useGameStore.getState().resumeExpedition());
    expect(countRequests('blessing')).toBe(1);

    await goBack();
    expect(document.querySelector('[role=dialog] h2')?.textContent).toBe('De volta à clareira');
    expect(countRequests('expeditionEnd')).toBe(1);
  });

  it('a clareira toca uma vez cada evento, antes e depois de uma expedição', async () => {
    await mount();
    await levelUpInClearing();
    expect(countRequests('levelUp')).toBe(1);

    await depart();
    await goBack();
    await levelUpInClearing();
    expect(countRequests('levelUp')).toBe(2);
  });
});


// =============================================================================
// =============================================================================
// V I R A D A S   D A   M A T A

describe('sons das viradas da mata', () => {
  // Põe a cena no fim de um respiro ou no meio de uma virada
  async function putForest(changes: Partial<ReturnType<typeof getScene>['forest']>): Promise<void> {
    await act(async () => {
      const scene = getScene();
      const forest = { ...scene.forest, ...changes };
      useGameStore.setState({ expeditionScene: { ...scene, forest } });
    });
  }

  // Uma visagem avisa. Devolve o que foi pedido ao tocador e o volume das notas.
  async function warn() {
    vi.mocked(playSound).mockClear();
    noteVolumes = [];
    await act(async () =>
      useGameStore.setState({ sceneEvents: [{ type: 'warn', x: 5, y: 5, uid: 1 }] as never }),
    );
    return { options: vi.mocked(playSound).mock.calls[0]?.[1], volume: Math.max(...noteVolumes) };
  }

  it('a virada que chega toca o som dela', async () => {
    await mount();
    await depart();
    await putForest({ phase: 'breath', turnId: 'atoleiro', secondsLeft: 0.05, nextTurn: 1 });
    await runTick();

    const arrivals = vi.mocked(playSound).mock.calls.filter(([id]) => id === 'forestTurn');
    expect(arrivals).toEqual([['forestTurn', { turnId: 'atoleiro' }]]);
  });

  it('com uma virada no mapa, o aviso comum de visagem toca mais baixo e menos vezes', async () => {
    await mount();
    await depart();
    const calm = await warn();
    await putForest({ phase: 'turn', turnId: 'mula', secondsLeft: 12 });
    const busy = await warn();

    expect(calm.options?.minGapSeconds).toBeUndefined();
    expect(busy.options?.minGapSeconds).toBeGreaterThan(0.25);
    expect(busy.volume).toBeGreaterThan(0);
    expect(busy.volume).toBeLessThan(0.6 * calm.volume);
  });

  it('com "Avisos fortes", o aviso soa mais alto, também durante uma virada', async () => {
    await mount();
    await depart();
    const normal = await warn();
    setPreferences({ hasStrongWarnings: true });
    await putForest({ phase: 'turn', turnId: 'mula', secondsLeft: 12 });
    const strong = await warn();
    setPreferences({ hasStrongWarnings: false });
    expect(strong.volume).toBeGreaterThan(1.4 * normal.volume);
  });
});


// =============================================================================
// =============================================================================
// P R Ê M I O S   E   G O L P E S

describe('sons dos prêmios e dos golpes', () => {
  // Os sons pedidos quando estes eventos chegam, com a escolha de bênção abrindo junto ou não
  async function listen(events: object[], hasOffer = false): Promise<SoundId[]> {
    await mount();
    await depart();
    vi.mocked(playSound).mockClear();
    await act(async () => {
      const blessingOffer = hasOffer ? ['mao-benta'] : null;
      const expeditionScene = { ...getScene(), blessingOffer };
      useGameStore.setState({ sceneEvents: events as never, expeditionScene });
    });
    return vi.mocked(playSound).mock.calls.map(([soundId]) => soundId);
  }
  const at = { x: 5, y: 5 };

  it('toco de cura pago toca só o som do prêmio, sem o da cura por cima', async () => {
    const events = [
      { type: 'heal', ...at, amount: 20 },
      { type: 'stumpPaid', ...at, prize: 'cura' },
    ];
    expect(await listen(events)).toEqual(['stumpPaid']);
  });

  it('Botija pega toca só o som dela, sem o da escolha de bênção', async () => {
    expect(await listen([{ type: 'botijaCaught', ...at }], true)).toEqual(['botijaCaught']);
  });

  it('cura e bênção fora dos prêmios continuam com som', async () => {
    expect(await listen([{ type: 'heal', ...at, amount: 20 }], true)).toEqual(['heal', 'blessing']);
  });

  it('o golpe que acerta toca com o timbre de quem está em campo', async () => {
    await listen([{ type: 'hit', ...at, damage: 5, isCrit: false }]);
    expect(vi.mocked(playSound).mock.calls).toEqual([['hit', { ownerId: 'saci' }]]);
  });
});


// =============================================================================
// =============================================================================
// S O M   D E S L I G A D O   E   V O L U M E

// Mudou de propósito em 28/12/2026: o som saiu do cabeçalho e foi para "Configurações", que na mata
// abre pelos detalhes
async function openSettings(): Promise<void> {
  if (useGameStore.getState().expedition === null) {
    await click('Menu');
  } else {
    await openDetails();
  }
  await click('Configurações');
}

async function closeSettings(): Promise<void> {
  await click('Pronto');
  await click('Continuar');
}

describe('controle de som nas duas telas', () => {
  it('desligar o som na expedição cala a expedição e continua valendo na clareira', async () => {
    await mount();
    await depart();
    await openSettings();
    const slider = getVolumeSlider();
    expect(slider.value).toBe('50');

    // Desligado, a barra fica no lugar, apagada
    await click('Desligado');
    expect(findButton('Desligado').getAttribute('aria-pressed')).toBe('true');
    expect(getVolumeSlider()).toBe(slider);
    expect(slider.disabled).toBe(true);
    await closeSettings();

    startedNotes = 0;
    await putFootprintUnderPlayer();
    await runTick();
    await goBack();
    await levelUpInClearing();
    expect(countRequests('bond')).toBe(1);
    expect(countRequests('expeditionEnd')).toBe(1);
    expect(startedNotes).toBe(0);

    await openSettings();
    await click('Ligado');
    expect(getVolumeSlider().disabled).toBe(false);
    await levelUpInClearing();
    expect(startedNotes).toBeGreaterThan(0);
  });

  it('na capa, os golpes da clareira ficam calados, e voltam em "Continuar"', async () => {
    await act(async () => root.render(<App />));
    const kill = [{ type: 'levelUp', encantadoId: 'saci', level: 2 }];
    await act(async () => useGameStore.setState({ combatEvents: kill as never }));
    expect(vi.mocked(playSound)).not.toHaveBeenCalled();
    await passCover();
    await levelUpInClearing();
    expect(countRequests('levelUp')).toBe(1);
  });

  it('desligar o som na clareira continua valendo na expedição', async () => {
    await mount();
    await openSettings();
    await click('Desligado');
    await closeSettings();
    await depart();

    await putFootprintUnderPlayer();
    await runTick();
    expect(startedNotes).toBe(0);
  });
});


// =============================================================================
// =============================================================================
// T E C L A S   D O   J O G O   E   O S   D E T A L H E S

describe('teclas da expedição e os detalhes', () => {
  // As teclas do jogo, apertadas com um botão da tela em foco
  async function expectGameKeysOn(target: HTMLElement): Promise<void> {
    expect(await pressOn(target, 'ArrowRight')).toBe(true);
    expect(await pressOn(target, 'KeyW')).toBe(true);
    expect(useGameStore.getState().moveInput).toEqual({ moveX: 1, moveY: -1 });
    await release(target, 'ArrowRight');
    await release(target, 'KeyW');
    expect(useGameStore.getState().moveInput).toEqual({ moveX: 0, moveY: 0 });

    expect(await pressOn(target, 'Space')).toBe(true);
    expect(useGameStore.getState().isSpecialPending).toBe(true);

    await pressOn(target, 'Digit2');
    expect(useGameStore.getState().swapPending).toBe(1);

    await pressOn(target, 'KeyP');
    expect(useGameStore.getState().isExpeditionPaused).toBe(true);
    await pressOn(document.body, 'KeyP');
    expect(useGameStore.getState().isExpeditionPaused).toBe(false);
    expect(getSoundSettings()).toEqual({ isEnabled: true, volume: 0.5 });
  }

  it('depois de fechar os detalhes, as teclas são do jogo, mesmo com o botão em foco', async () => {
    await mount();
    await depart();
    await openSettings();
    await closeSettings();
    await expectGameKeysOn(document.body);
    const pause = document.querySelector<HTMLElement>('.mata-pausa');
    await expectGameKeysOn(pause ?? document.body);
    expect(pause).not.toBeNull();
  });

  it('com as Configurações abertas, o teclado mexe na tela, e não no jogo', async () => {
    await mount();
    await depart();
    await openSettings();
    // Recém-aberta, a tela segura o espaço de quem vinha batendo (hooks/useSpaceGuard.ts)
    vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 700);
    expect(await pressOn(findButton('Desligado'), 'Space')).toBe(false);
    expect(await pressOn(getVolumeSlider(), 'ArrowRight')).toBe(false);
    expect(useGameStore.getState().isExpeditionPaused).toBe(true);
    expect(useGameStore.getState().moveInput).toEqual({ moveX: 0, moveY: 0 });
    expect(useGameStore.getState().isSpecialPending).toBe(false);
  });

  it('escrever nos números de Ajustes não mexe com o jogo', async () => {
    window.history.replaceState(null, '', '/?ajustes');
    await mount();
    await depart();

    await click('Ajustes');
    const search = document.querySelector<HTMLElement>('input[type=search]');
    const number = document.querySelector<HTMLElement>('input[type=number]');
    expect(await pressOn(search as HTMLElement, 'Space')).toBe(false);
    expect(await pressOn(number as HTMLElement, 'ArrowUp')).toBe(false);

    expect(useGameStore.getState().moveInput).toEqual({ moveX: 0, moveY: 0 });
    expect(useGameStore.getState().isSpecialPending).toBe(false);
  });
});
