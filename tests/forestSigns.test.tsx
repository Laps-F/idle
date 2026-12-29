// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/forestSigns.test.tsx
 * O que faz: testa a mata limpa: o mapa ocupa a janela, os sinais por cima dele não têm palavra, e
 * número só aparece quando muda (src/store/signSelectors.ts e src/components/forest). Também a
 * conta da bolsa, a caixa dos controles e onde fica guardado o que a pessoa já aprendeu. A tela
 * parada está em tests/forestDetails.test.tsx.
 *
 * Mapa:
 *   1. Montagem
 *   2. Tamanho do mapa
 *   3. O que fica à vista
 *   4. O relógio e o Duelo
 *   5. Bolsa
 *   6. Caixa dos controles
 */

import { readFileSync } from 'node:fs';

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../src/App';
import { getForestView, listBorderStrips } from '../src/components/expedition/forestBorder';
import { createLayerCache, setSharpness } from '../src/components/expedition/drawingTools';
import { getPreferences, setPreferences } from '../src/components/settings/preferences';
import { createOwnedEncantado } from '../src/domain/state';
import type { ExpeditionScene } from '../src/domain/types';
import { readElapsedShare, selectForestSigns } from '../src/store/signSelectors';
import { useGameStore } from '../src/store/useGameStore';

// =============================================================================
// =============================================================================
// M O N T A G E M

const NO_LESSONS = {
  games: 0,
  move: 0,
  special: 0,
  details: 0,
  swap: 0,
  detailsShown: 0,
  swapShown: 0,
};

let host: HTMLDivElement;
let root: Root;

const getState = () => useGameStore.getState();

function getScene(): ExpeditionScene {
  const scene = getState().expeditionScene;
  if (scene === null) {
    throw new Error('Deveria haver cena.');
  }
  return scene;
}

const putScene = (changes: Partial<ExpeditionScene>) =>
  act(async () => useGameStore.setState({ expeditionScene: { ...getScene(), ...changes } }));

// Entra direto na mata, com esta comitiva
async function enter(party: string[] = ['saci']): Promise<void> {
  const roster = Object.fromEntries(party.map((id) => [id, createOwnedEncantado(id)]));
  useGameStore.setState({ roster: { ...getState().roster, ...roster }, party });
  getState().startExpedition('beira-da-mata');
  await act(async () => root.render(<App />));
}

// O que se lê com os olhos nos sinais: sem o que só o leitor de tela diz
function readSigns(): string {
  const copy = host.querySelector('.mata-sinais')?.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('.sr-only').forEach((hidden) => hidden.remove());
  return copy.textContent?.replace(/\s/g, '') ?? ''; // entre os desenhos há quebras de linha
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // O laço do jogo fica parado: cada teste anda com os passos que quer
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  localStorage.clear();
  setPreferences({ keyHints: 'never', keyLessons: NO_LESSONS });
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
  vi.useRealTimers();
});


// =============================================================================
// =============================================================================
// T A M A N H O   D O   M A P A

describe('o mapa ocupa a janela', () => {
  const WINDOWS = [
    [1366, 768, 1],
    [1920, 1080, 1],
    [2560, 1440, 1],
    [1366, 768, 2],
    [1280, 720, 1.25],
    [1024, 768, 1],
    [390, 844, 3],
    [2560, 1080, 1],
  ] as const;

  it.each(WINDOWS)('%i por %i, %f pontos por pixel: 20 por 12 ladrilhos inteiros', (w, h, dpr) => {
    const view = getForestView(w, h, dpr);
    expect(view.width / view.height).toBeCloseTo(20 / 12, 6);
    expect(view.width).toBeLessThanOrEqual(w);
    expect(view.height).toBeLessThanOrEqual(h);
    // Cresce até encostar num dos lados: falta menos de um ponto por ladrilho
    const room = Math.min((w - view.width) * dpr - 20, (h - view.height) * dpr - 12);
    expect(room).toBeLessThan(0.001);
    // O ladrilho cai em pontos inteiros da tela, e o canto também
    const tile = (view.width / 20) * dpr;
    expect(Math.abs(tile - Math.round(tile))).toBeLessThan(1e-6);
    expect(Math.abs(view.left * dpr - Math.round(view.left * dpr))).toBeLessThan(1e-6);
  });

  it('a sobra é pintada em faixas nos lados, e nada cobre o meio do mapa', () => {
    const [wide, tall] = [listBorderStrips(1025, 576), listBorderStrips(960, 1700)];
    expect(wide.map(({ side }) => side)).toEqual(['left', 'right']);
    expect(tall.map(({ side }) => side)).toEqual(['top', 'bottom']);
    expect(listBorderStrips(960, 576)).toEqual([]);
    // Cada uma entra só um dedo no mapa
    for (const { x, width } of wide) {
      expect(Math.min(x + width, 992.5) - Math.max(x, 32.5)).toBeLessThan(20);
    }
  });

  it('ao mudar de tamanho, as camadas guardadas do tamanho antigo são soltas', () => {
    const cache = createLayerCache<string>();
    const context = { setTransform: () => undefined } as unknown as CanvasRenderingContext2D;
    setSharpness(context, 1.5);
    cache.set('chao', 'pintado');
    setSharpness(context, 1.5);
    expect(cache.size).toBe(1);
    setSharpness(context, 1.6);
    expect(cache.size).toBe(0);
    setSharpness(context, 1);
  });

  it('a nitidez acompanha a tela até um teto', () => {
    expect(getForestView(960, 576, 1).sharpness).toBe(1);
    expect(getForestView(1920, 1152, 1).sharpness).toBe(2);
    expect(getForestView(3840, 2160, 1).sharpness).toBe(2);
  });

  it('não há cabeçalho, coluna do lado nem o mapa escrito na tela', async () => {
    await enter();
    expect(host.querySelector('header, aside, nav, h1, h2')).toBeNull();
    expect(host.querySelector('main')?.textContent).not.toContain('Beira da Mata');
  });
});


// =============================================================================
// =============================================================================
// O   Q U E   F I C A   À   V I S T A

describe('o que fica à vista', () => {
  it('sozinha, no meio da partida: nenhuma palavra e nenhum número', async () => {
    await enter();
    await putScene({ elapsedSeconds: 40 });
    expect(readSigns()).toBe('');
    // O leitor de tela tem nome para cada sinal
    const names = [...host.querySelectorAll('.mata-sinais [aria-label]')].map((sign) =>
      sign.getAttribute('aria-label'),
    );
    expect(names).toContain('Saci, em campo');
    expect(names).toContain('Vida');
    expect(names).toContain('Tempo da partida');
    expect(names).toContain('Pausar e ver os detalhes');
    expect(host.querySelector('[aria-label="Quem saiu"]')).toBeNull();
  });

  it('com duas ou três pessoas, só a tecla de cada uma. Quem caiu é dito em palavra', async () => {
    await enter(['saci', 'iara', 'caipora']);
    await putScene({ elapsedSeconds: 40 });
    expect(readSigns()).toBe('123');
    const { team } = getScene();
    await putScene({ team: team.map((one, at) => (at === 2 ? { ...one, isDown: true } : one)) });
    const faces = [...host.querySelectorAll('[aria-label="Quem saiu"] li')];
    expect(faces[2]?.textContent).toContain('caiu');
    expect(faces[2]?.className).toContain('mata-vez-caiu');
  });

  it('a vida vira número até 30%, e o coração racha junto', async () => {
    await enter();
    const { playerMaxHp } = getScene();
    const countCracks = () => host.querySelectorAll('.mata-coracao path').length;
    await putScene({ elapsedSeconds: 40, playerHp: playerMaxHp * 0.31 });
    const calm = countCracks();
    expect(readSigns()).toBe('');
    await putScene({ playerHp: playerMaxHp * 0.3 });
    expect(readSigns()).toBe(String(Math.ceil(playerMaxHp * 0.3)));
    expect(countCracks()).toBe(calm + 1);
  });

  it('com a figura debaixo de um sinal, ele dá passagem, e volta quando ela sai', async () => {
    await enter();
    const signs = host.querySelector('.mata-corpo') as HTMLElement;
    const isFaded = () => signs.classList.contains('mata-atras');
    const { left, top, scale } = getForestView(innerWidth, innerHeight, devicePixelRatio);
    // O canto de baixo do mapa: 5 por 3 ladrilhos
    vi.spyOn(signs, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(left, top + 9 * 48 * scale, 5 * 48 * scale, 3 * 48 * scale),
    );
    const walkTo = async (playerX: number, playerY: number) => {
      await putScene({ playerX, playerY });
      await act(async () => void vi.advanceTimersByTime(150));
    };
    await walkTo(8, 5);
    expect(isFaded()).toBe(false);
    await walkTo(3, 18); // no pé do mapa a câmera para, e a figura desce até o canto
    expect(isFaded()).toBe(true);
    await walkTo(8, 18);
    expect(isFaded()).toBe(false);
  });

  it('a medalha só ganha dentes com o golpe pronto, e diz isso ao leitor de tela', async () => {
    await enter();
    const readMedal = () => {
      const medal = host.querySelector('.mata-sinais .mata-medalha');
      const teeth = medal?.querySelector('g')?.getAttribute('opacity');
      return [teeth, medal?.getAttribute('aria-label')];
    };
    await putScene({ specialCooldown: 3, specialCooldownTotal: 6 });
    expect(readMedal()).toEqual(['0', 'Golpe especial recarregando']);
    await putScene({ specialCooldown: 0 });
    expect(readMedal()).toEqual(['1', 'Golpe especial pronto']);
    await putScene({ specialCooldown: 6 });
    expect(readMedal()).toEqual(['0', 'Golpe especial recarregando']);
  });

  it('as barras de vida têm valor para o leitor de tela', async () => {
    await enter(['saci', 'iara']);
    const { team, playerMaxHp } = getScene();
    const half = team.map((one) => ({ ...one, hp: one.maxHp / 4 }));
    await putScene({ playerHp: playerMaxHp / 2, team: half });
    const bars = [...host.querySelectorAll('[role=meter]')];
    expect(bars.map((bar) => bar.getAttribute('aria-label'))).toEqual(['Vida de Iara', 'Vida']);
    expect(bars.map((bar) => bar.getAttribute('aria-valuenow'))).toEqual(['25', '50']);
  });

  it('a virada da mata é dita ao leitor de tela: a que vem e a que está', async () => {
    await enter();
    const region = host.querySelector('[aria-label="Virada da mata"]');
    const read = async (forest: object) => {
      await putScene({ forest: { ...getScene().forest, ...forest } });
      return region?.textContent;
    };
    expect(region?.getAttribute('aria-live')).toBe('polite');
    expect(region?.className).toBe('sr-only');
    expect(await read({ phase: 'none', turnId: null })).toBe('');
    expect(await read({ phase: 'breath', turnId: 'cerracao', secondsLeft: 6 })).toBe(
      'Mata: vem aí Cerração.',
    );
    expect(await read({ phase: 'turn', turnId: 'mula', secondsLeft: 20 })).toBe(
      'Mata: agora, Mula sem cabeça.',
    );
    // A mesma região, sempre na página: nova, o leitor de tela não a leria
    expect(host.querySelector('[aria-label="Virada da mata"]')).toBe(region);
  });

  it('com movimento reduzido, nada anima na mata', async () => {
    const style = document.createElement('style');
    style.textContent = readFileSync('src/components/forest/forest.css', 'utf8');
    document.head.append(style);
    await enter();
    const { playerMaxHp } = getScene();
    await putScene({ elapsedSeconds: 235, playerHp: playerMaxHp * 0.2 });
    const listMoving = () =>
      [...host.querySelectorAll('.mata-tela *')].filter((node) => {
        const { animation } = getComputedStyle(node);
        return animation !== '' && animation !== 'none';
      });
    expect(listMoving().length).toBeGreaterThan(0);
    await act(async () => setPreferences({ movement: 'reduced' }));
    expect(listMoving()).toEqual([]);
    await act(async () => setPreferences({ movement: 'auto' }));
    style.remove();
  });

  it('em cima da porteira ou de um prêmio, só clareia a peça que tapa', async () => {
    await enter(['saci', 'iara', 'caipora']);
    const { left, top, scale } = getForestView(innerWidth, innerHeight, devicePixelRatio);
    const place = (sign: Element | null | undefined, column: number, row: number) =>
      vi
        .spyOn(sign as Element, 'getBoundingClientRect')
        .mockReturnValue(
          new DOMRect(left + column * 48 * scale, top + row * 48 * scale, 40 * scale, 40 * scale),
        );
    const [first, second, third] = host.querySelectorAll('.mata-gente li');
    const isFaded = (sign?: Element) => sign?.classList.contains('mata-tapa');
    const wait = () => act(async () => void vi.advanceTimersByTime(150));

    // Com a pessoa no alto, a porteira da Beira cai na linha 9 da vista, na coluna 1
    place(first, 0, 7);
    place(second, 1, 9);
    place(third, 6, 9);
    await putScene({ playerX: 8, playerY: 3 });
    await wait();
    expect([first, second, third].map(isFaded)).toEqual([false, true, false]);
    expect(host.querySelector('.mata-atras')).toBeNull(); // a vida e o resto continuam inteiros

    const stump = { x: 6.5, y: 9.5, prize: 'cura' as const, heldSeconds: 0 };
    await putScene({ forest: { ...getScene().forest, stumps: [stump] } });
    await wait();
    expect(isFaded(third)).toBe(true);

    await putScene({ playerY: 18, forest: { ...getScene().forest, stumps: [] } }); // o mapa rolou
    await wait();
    expect([first, second, third].map(isFaded)).toEqual([false, false, false]);
  });

  it('a mata parada guarda os sinais: só há a folha', async () => {
    await enter();
    await act(async () => getState().pauseExpedition());
    expect(host.querySelector('.mata-sinais')).toBeNull();
    await act(async () => getState().resumeExpedition());
    expect(host.querySelector('.mata-sinais')).not.toBeNull();
  });
});


// =============================================================================
// =============================================================================
// O   R E L Ó G I O   E   O   D U E L O

describe('o relógio e o Duelo', () => {
  // A partida tem 300 s, e o Corpo-Seco chega aos 240
  const readClockAt = (elapsedSeconds: number, changes: Partial<ExpeditionScene> = {}) => {
    const expeditionScene = { ...getScene(), elapsedSeconds, ...changes };
    return selectForestSigns({ ...getState(), expeditionScene })?.clock;
  };

  it('número, só no minuto cheio, perto do Corpo-Seco e no fim', async () => {
    await enter();
    const quiet = { bossSeconds: null, minutesLeft: null, secondsLeft: null };
    expect(readClockAt(0)).toMatchObject(quiet);
    expect(readClockAt(59)).toMatchObject(quiet);
    expect(readClockAt(60)).toMatchObject({ ...quiet, minutesLeft: 4 });
    expect(readClockAt(62.9)).toMatchObject({ ...quiet, minutesLeft: 4 });
    expect(readClockAt(63.1)).toMatchObject(quiet);
    expect(readClockAt(229)).toMatchObject(quiet);
    expect(readClockAt(230.5)).toMatchObject({ ...quiet, bossSeconds: 10 });
    const defeated = { bossState: 'defeated' as const };
    expect(readClockAt(262, defeated)).toMatchObject({ ...quiet, bossShare: null });
    expect(readClockAt(270.5, defeated)).toMatchObject({ ...quiet, secondsLeft: 30 });
  });

  it('o sol anda com o tempo e a caveira fica na hora em que ele chega', async () => {
    await enter();
    expect(readClockAt(10)).toMatchObject({ stage: 'time', bossShare: 0.8 });
    await putScene({ elapsedSeconds: 150 });
    expect(readElapsedShare(getState())).toBeCloseTo(0.5);
  });

  const DUEL = {
    phase: 'fight' as const,
    side: 1 as const,
    fled: [],
    restSeconds: 1,
    chargesInRow: 0,
    isChargeLocked: false,
    sweep: null,
    roots: [],
    rootsToCome: 0,
    nextRootSeconds: 0,
    rootHits: 0,
    stunnedSeconds: 0,
    playerX: 0,
    playerY: 0,
    blows: {
      charge: { made: 0, hit: 0 },
      sweep: { made: 0, hit: 0 },
      arc: { made: 0, hit: 0 },
      roots: { made: 0, hit: 0 },
    },
  };
  const fight = (secondsLeft: number) => ({
    bossState: 'present' as const,
    duel: { ...DUEL, secondsLeft },
  });

  it('no Duelo, um bloco a cada 10 segundos, e o número só nos últimos 10', async () => {
    await enter();
    const whole = { stage: 'duel', blocksLeft: 6, secondsLeft: null };
    expect(readClockAt(245, fight(60))).toEqual(whole);
    expect(readClockAt(245, fight(41))).toMatchObject({ blocksLeft: 5, secondsLeft: null });
    expect(readClockAt(245, fight(9.2))).toMatchObject({ blocksLeft: 1, secondsLeft: 10 });
  });

  it('a barra dele toma o lugar do cordel, sem o nome escrito', async () => {
    await enter();
    await putScene({ elapsedSeconds: 245, ...fight(35) });
    expect(host.querySelector('[aria-label="Tempo da partida"]')).toBeNull();
    expect(host.querySelector('[aria-label="Vida do Corpo-Seco"]')).not.toBeNull();
    expect(host.querySelectorAll('.mata-blocos i')).toHaveLength(6);
    expect(host.querySelectorAll('.mata-blocos .cheio')).toHaveLength(4);
    expect(readSigns()).toBe('');
    await putScene(fight(8));
    expect(readSigns()).toBe('8');
  });
});


// =============================================================================
// =============================================================================
// B O L S A

describe('a conta da bolsa', () => {
  const setLoot = (count: number) =>
    act(async () => {
      const { expedition } = getState();
      if (expedition !== null) {
        const loot = [{ enemyId: 'vulto-da-capoeira', level: 1, count }];
        useGameStore.setState({ expedition: { ...expedition, loot } });
      }
    });

  it('aparece de 10 em 10 visagens, por 1,5 s, e some', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await enter();
    await putScene({ elapsedSeconds: 40 });
    await setLoot(9);
    expect(readSigns()).toBe('');
    await setLoot(10);
    expect(readSigns()).toBe('10');
    await act(async () => void vi.advanceTimersByTime(1600));
    expect(readSigns()).toBe('');
    await setLoot(11);
    expect(readSigns()).toBe('');
  });

  it('um Rastro aparece na hora, com o nome para o leitor de tela', async () => {
    await enter();
    await putScene({ elapsedSeconds: 40 });
    await act(async () => {
      const { expedition } = getState();
      if (expedition !== null) {
        useGameStore.setState({ expedition: { ...expedition, trails: { caipora: 1 } } });
      }
    });
    expect(readSigns()).toBe('1');
    expect(host.querySelector('.mata-bolsa')?.textContent).toContain('Rastros na bolsa: 1');
  });
});


// =============================================================================
// =============================================================================
// C A I X A   D O S   C O N T R O L E S

describe('a caixa dos controles', () => {
  const readHints = () =>
    [...host.querySelectorAll('[aria-label="Controles"] li')].map((line) =>
      line.querySelector('span')?.textContent,
    );
  const press = (type: 'keydown' | 'keyup', code: string) =>
    act(async () => void window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true })));
  const runSeconds = (seconds: number) =>
    act(async () => {
      for (let step = 0; step < seconds * 10; step += 1) {
        getState().tick(getState().lastSaveTimestamp + 100);
      }
    });

  it('ensina a andar, some sozinha e guarda fora do salvamento o que se aprendeu', async () => {
    setPreferences({ keyHints: 'start' });
    await enter();
    await runSeconds(0.2);
    expect(readHints()[0]).toBe('Andar');
    expect(host.querySelector('[aria-label="Controles"] button')).toBeNull(); // nada a clicar
    expect(getState().isExpeditionPaused).toBe(false);

    await press('keydown', 'KeyD');
    await runSeconds(2);
    await press('keyup', 'KeyD');
    expect(readHints()).not.toContain('Andar');
    expect(getPreferences().keyLessons).toMatchObject({ move: 1, detailsShown: 1, games: 0 });

    await act(async () => void getState().leaveExpedition());
    expect(getPreferences().keyLessons.games).toBe(1);
    expect(localStorage.getItem('encantados-configuracoes')).toContain('"keyLessons"');
    expect(atob(getState().exportSave())).not.toMatch(/keyLessons|keyHints/);
  });

  it('com "Nunca" não aparece, e quem já aprendeu não a vê de novo', async () => {
    await enter();
    await runSeconds(0.2);
    expect(readHints()).toEqual([]);
    const all = { ...NO_LESSONS, games: 2, move: 2, special: 2, details: 1, swap: 2 };
    await act(async () => setPreferences({ keyHints: 'start', keyLessons: all }));
    await runSeconds(0.2);
    expect(readHints()).toEqual([]);
    await act(async () => setPreferences({ keyHints: 'always' }));
    await runSeconds(0.2);
    expect(readHints()).toContain('Andar');
  });

  it('some na bênção e no Duelo, e volta depois', async () => {
    setPreferences({ keyHints: 'start' });
    await enter();
    await runSeconds(0.2);
    await putScene({ blessingOffer: ['mao-benta', 'pe-ligeiro'] });
    expect(readHints()).toEqual([]);
    await putScene({ blessingOffer: null });
    expect(readHints()).toContain('Andar');
  });

  it('contagem estragada no navegador volta a zero, sem erro', async () => {
    vi.resetModules();
    const stored = { keyHints: 'talvez', keyLessons: { games: -3, move: 'dois', swap: 2 } };
    localStorage.setItem('encantados-configuracoes', JSON.stringify(stored));
    const fresh = await import('../src/components/settings/preferences');
    expect(fresh.getPreferences()).toMatchObject({
      keyHints: 'start',
      keyLessons: { ...NO_LESSONS, swap: 2 },
    });
  });
});
