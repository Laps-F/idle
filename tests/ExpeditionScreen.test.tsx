// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/ExpeditionScreen.test.tsx
 * O que faz: testa as telas da expedição num navegador simulado: a Porteira da clareira, a troca
 * de tela ao partir, o painel ao lado do mapa, o teclado (direção, golpe especial e pausa), a
 * pausa ao trocar de aba ou de janela, a escolha de bênção, o botão de voltar e a janela da volta.
 * Promessas: o seletor por mapa na Porteira, a linha no painel do mapa, na janela da volta e no
 * painel do juazeiro. Nomes de arquivo de imagem só com "?ajustes". O navegador simulado não tem
 * canvas, então o desenho do mapa é testado com um canvas de mentira (tests/fakeCanvas.ts), aqui e
 * em tests/threats.test.ts. As regras do mapa estão em tests/expedition.test.ts.
 */

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../src/App';
import { EXIT_SPRITE } from '../src/components/expedition/sprites';
import { GATE_SHAPE } from '../src/components/expedition/thingShapes';
import { TreePlace } from '../src/components/places/TreePlace';
import { getStartLevel } from '../src/domain/expedition';
import { getRebrotaGain } from '../src/domain/rebrota';
import { selectJuazeiroPanel } from '../src/store/selectors';
import { createOwnedEncantado } from '../src/domain/state';
import { useGameStore } from '../src/store/useGameStore';
import { createFakeCanvas, FakePath2D } from './fakeCanvas';
import { depart, enterPlace } from './places';

let host: HTMLDivElement;
let root: Root;

// Monta a tela do jogo (clareira ou expedição, conforme o estado)
async function mount(): Promise<void> {
  await act(async () => root.render(<App />));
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

async function click(labelStart: string): Promise<void> {
  const button = findButton(labelStart);
  await act(async () => button.click());
}

// Aperta ou solta uma tecla, pela posição dela no teclado
async function press(type: 'keydown' | 'keyup', code: string): Promise<void> {
  await act(async () => {
    window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
  });
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // O jsdom avisa que não tem canvas. O componente já sabe lidar com isso.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  localStorage.clear();
  useGameStore.getState().hardReset();
  useGameStore.getState().chooseStarter('saci');
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('Porteira', () => {
  it('mostra quem sai e os mapas, e troca para a tela da expedição ao partir', async () => {
    await mount();
    await enterPlace('Porteira');
    expect(host.textContent).toContain('Brejo Escuro');
    await click('Como é a saída');
    expect(host.textContent).toContain('Entra em campo primeiro: Saci, com 100 de vida.');
    expect(host.textContent).toContain('Golpe especial (espaço): Redemoinho.');
    expect(host.textContent).toContain('Em Beira da Mata: Visagem da Neblina, Vulto da Capoeira');
    expect(host.textContent).toContain('Pegadas: Caipora (faltam 3)');

    await depart();

    expect(useGameStore.getState().expedition?.mapId).toBe('beira-da-mata');
    expect(host.querySelector('canvas')).not.toBeNull();
    expect(host.textContent).toContain('Em campo: Saci');
    expect(host.textContent).toContain('Golpe especial: Redemoinho.');
    expect(host.textContent).toContain('Visagens na bolsa: 0');
  });
});

describe('quem sai primeiro', () => {
  it('troca quem sai pelo rosto, e quem sai é quem aparece no mapa', async () => {
    const state = useGameStore.getState();
    useGameStore.setState({
      roster: { ...state.roster, iara: createOwnedEncantado('iara') },
      party: ['saci', 'iara'],
    });
    await mount();
    await enterPlace('Porteira');
    await click('Como é a saída');
    expect(host.textContent).toContain('Entra em campo primeiro: Saci');
    expect(host.textContent).toContain('Revezam com ele: Iara (tecla 2, Canto da Iara).');

    await click('Iara');
    expect(useGameStore.getState().party).toEqual(['iara', 'saci']);
    expect(host.textContent).toContain('Entra em campo primeiro: Iara');
    expect(host.textContent).toContain('Canto da Iara');

    await depart();
    expect(useGameStore.getState().expedition?.encantadoId).toBe('iara');
    expect(useGameStore.getState().expedition?.team).toEqual(['iara', 'saci']);
    expect(host.textContent).toContain('Tecla 2: Saci (Redemoinho)');
  });
});

describe('preparo antes de partir', () => {
  it('sem Oferendas o preparo fica apagado; com elas, escolhe e paga ao partir', async () => {
    await mount();
    await enterPlace('Porteira');
    await click('Preparo: nenhum');
    expect(findButton('Favo no toco').disabled).toBe(true);
    expect(host.textContent).toContain('Custa 3 Mel silvestre (você tem 0).');

    await act(async () => useGameStore.setState({ inventory: { 'mel-silvestre': 3 } }));
    await click('Favo no toco');
    expect(findButton('Favo no toco').getAttribute('aria-pressed')).toBe('true');

    await click('Partir para Beira da Mata com Favo no toco');

    const state = useGameStore.getState();
    expect(state.expedition?.preparationId).toBe('favo-no-toco');
    expect(state.inventory['mel-silvestre']).toBe(0);
    expect(host.textContent).toContain('Preparo: Favo no toco');
  });

  it('clicar de novo no preparo escolhido desfaz a escolha', async () => {
    useGameStore.setState({ inventory: { 'brasa-viva': 1 } });
    await mount();
    await enterPlace('Porteira');
    await click('Preparo: nenhum');
    await click('Brasa no bornal');
    await click('Brasa no bornal (escolhido)');
    await depart();

    expect(useGameStore.getState().expedition?.preparationId).toBeNull();
    expect(useGameStore.getState().inventory['brasa-viva']).toBe(1);
  });
});

describe('tela da expedição', () => {
  // Abre a expedição com um canvas de mentira, espera um quadro e devolve os textos do mapa
  async function readMapTexts(): Promise<string[]> {
    const { context, record } = createFakeCanvas();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    await vi.waitFor(() => expect(record.texts).toContain('← Clareira'));
    return record.texts;
  }

  it('a passagem de volta é a porteira de papel, no mapa e na vista da Porteira', async () => {
    vi.stubGlobal('Path2D', FakePath2D);
    const { context, record } = createFakeCanvas();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
    const gate = GATE_SHAPE.parts[0]?.path;
    const countGates = () => record.shapes.filter(({ path }) => path === gate).length;

    await mount();
    await enterPlace('Porteira');
    expect(record.texts).toContain('← Clareira');
    expect(countGates()).toBeGreaterThan(0);

    await depart();
    await vi.waitFor(() => expect(record.texts).toContain('Saci'));
    // O bloco colorido que guardava o lugar dela não aparece em nenhum dos dois
    const isBlock = ({ color }: { color?: string }) => color === EXIT_SPRITE.color;
    expect(record.steps.some(isBlock)).toBe(false);
    vi.unstubAllGlobals();
  });

  it('para quem joga, nenhum nome de arquivo, no mapa nem no painel', async () => {
    const texts = await readMapTexts();

    expect(texts).toContain('Saci');
    expect(texts.filter((text) => text.endsWith('.png'))).toEqual([]);
    expect(host.querySelector('[aria-label="Imagens que faltam"]')).toBeNull();
    expect(host.textContent).not.toContain('.png');
  });

  it('com ?ajustes, os nomes voltam ao mapa e à legenda das imagens que faltam', async () => {
    window.history.replaceState(null, '', '/?ajustes');
    const texts = await readMapTexts();
    const legend = host.querySelector('[aria-label="Imagens que faltam"]')?.textContent ?? '';

    expect(texts).toContain('tree.png');
    for (const file of ['tree.png', 'water.png', 'grass.png', 'portal.png', 'projectile.png']) {
      expect(legend).toContain(file);
    }
  });

  it('o painel diz a virada da mata que vem ou está no mapa, sempre em uma linha', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    const readTurnLine = async (forest: object) => {
      await act(async () => {
        const scene = useGameStore.getState().expeditionScene;
        if (scene !== null) {
          const next = { ...scene, forest: { ...scene.forest, ...forest } };
          useGameStore.setState({ expeditionScene: next });
        }
      });
      const lines = [...host.querySelectorAll('[aria-label="Expedição"] p')];
      return lines.map((line) => line.textContent).filter((text) => text?.startsWith('Mata: '));
    };

    expect(await readTurnLine({ phase: 'none', turnId: null })).toEqual(['Mata: calma']);
    expect(await readTurnLine({ phase: 'breath', turnId: 'cerracao', secondsLeft: 6 })).toEqual([
      'Mata: vem aí Cerração',
    ]);
    expect(await readTurnLine({ phase: 'turn', turnId: 'mula', secondsLeft: 20 })).toEqual([
      'Mata: agora, Mula sem cabeça',
    ]);
    expect(host.querySelector('[aria-label="Como jogar"]')?.textContent).toContain('o galo canta');
  });

  it('o painel diz o golpe comum de quem está em campo, e muda na troca', async () => {
    const { roster } = useGameStore.getState();
    useGameStore.setState({
      roster: { ...roster, caipora: createOwnedEncantado('caipora') },
      party: ['saci', 'caipora'],
    });
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    const readAttack = () =>
      [...host.querySelectorAll('[aria-label="Expedição"] p')]
        .map((line) => line.textContent ?? '')
        .filter((text) => text.startsWith('Golpe comum: '));

    expect(readAttack()).toEqual([expect.stringMatching(/^Golpe comum: Pé de vento\. \S/)]);
    await act(async () => {
      const scene = useGameStore.getState().expeditionScene;
      if (scene !== null) {
        useGameStore.setState({ expeditionScene: { ...scene, activeIndex: 1 } });
      }
    });
    expect(readAttack()).toEqual([expect.stringMatching(/^Golpe comum: Salto do caititu\. \S/)]);
  });

  it('"Como jogar" cabe em poucas linhas e fala dos tocos e da Botija numa só', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    const items = [...host.querySelectorAll('[aria-label="Como jogar"] li')];
    const texts = items.map((item) => item.textContent ?? '');

    const isAboutPrizes = (text: string) => text.includes('toco') && text.includes('Botija');
    expect(texts.filter(isAboutPrizes)).toHaveLength(1);
    expect(texts.length).toBeLessThanOrEqual(10);
    expect(texts.join(' ').length).toBeLessThan(1000);
  });

  it('o painel não repete o que está vazio: sem preparo, sem linha de preparo', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    expect(host.textContent).not.toContain('Preparo:');
    expect(host.textContent).toContain('Visagens na bolsa: 0. Rastros: 0.');
  });

  it('transforma as teclas em direção, o espaço em especial e 1, 2 e 3 em troca', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();

    await press('keydown', 'KeyD');
    await press('keydown', 'ArrowUp');
    expect(useGameStore.getState().moveInput).toEqual({ moveX: 1, moveY: -1 });

    await press('keydown', 'Space');
    expect(useGameStore.getState().isSpecialPending).toBe(true);

    await press('keydown', 'Digit2');
    expect(useGameStore.getState().swapPending).toBe(1);
    await press('keydown', 'Numpad3');
    expect(useGameStore.getState().swapPending).toBe(2);

    await act(async () => window.dispatchEvent(new Event('blur')));
    expect(useGameStore.getState().moveInput).toEqual({ moveX: 0, moveY: 0 });
  });

  it('pausa ao trocar de janela e continua com uma tecla, que não faz mais nada', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();

    await act(async () => window.dispatchEvent(new Event('blur')));
    expect(useGameStore.getState().isExpeditionPaused).toBe(true);
    expect(host.querySelector('[aria-label="Expedição pausada"]')).not.toBeNull();

    // Shift sozinho não continua (costuma vir antes de trocar de janela)
    await press('keydown', 'ShiftLeft');
    expect(useGameStore.getState().isExpeditionPaused).toBe(true);

    await press('keydown', 'Space');
    expect(useGameStore.getState().isExpeditionPaused).toBe(false);
    expect(useGameStore.getState().isSpecialPending).toBe(false);
    expect(host.querySelector('[aria-label="Expedição pausada"]')).toBeNull();
  });

  it('pausa ao esconder a aba e com a tecla P, e continua com um clique no aviso', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');

    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(useGameStore.getState().isExpeditionPaused).toBe(true);

    visibility.mockReturnValue('visible');
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(useGameStore.getState().isExpeditionPaused).toBe(true); // só a pessoa continua

    await click('Continuar');
    expect(useGameStore.getState().isExpeditionPaused).toBe(false);

    await press('keydown', 'KeyP');
    expect(useGameStore.getState().isExpeditionPaused).toBe(true);
  });

  it('a escolha de bênção cobre o mapa, escolhe pela tecla e some com a pausa', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    const scene = useGameStore.getState().expeditionScene;

    if (scene === null) {
      throw new Error('Deveria haver cena.');
    }

    useGameStore.setState({
      expeditionScene: {
        ...scene,
        blessingKills: 2,
        blessingOffer: ['mao-benta', 'corpo-fechado', 'voz-do-rio'],
      },
    });
    await mount();
    const dialog = () => host.querySelector('[aria-label="Escolha uma bênção"]');

    expect(dialog()?.textContent).toContain('Mão benta');
    expect(dialog()?.textContent).not.toContain('Prêmio');
    expect(dialog()?.textContent).toContain('Para a comitiva toda');
    expect(dialog()?.textContent).toContain('Só para: Iara');
    expect(host.textContent).toContain('Próxima bênção: 2 de 2 visagens');

    // A que vem de um toco ou da Botija diz que é prêmio
    const setGift = (isGiftOffer: boolean) =>
      act(async () => {
        const opened = useGameStore.getState().expeditionScene ?? scene;
        useGameStore.setState({
          expeditionScene: { ...opened, forest: { ...opened.forest, isGiftOffer } },
        });
      });
    await setGift(true);
    expect(dialog()?.textContent).toContain('Prêmio: uma bênção');
    await setGift(false);

    // Pausada, a escolha some e a tecla só continua
    await press('keydown', 'KeyP');
    expect(dialog()).toBeNull();
    await press('keydown', 'Digit2');
    expect(useGameStore.getState().expeditionScene?.blessingOffer).not.toBeNull();
    expect(dialog()).not.toBeNull();

    // A tecla 2 escolhe a segunda, e não troca quem está em campo
    await press('keydown', 'Digit2');
    const after = useGameStore.getState();
    expect(after.expeditionScene?.blessings).toEqual({ 'corpo-fechado': 1 });
    expect(after.expeditionScene?.blessingOffer).toBeNull();
    expect(after.swapPending).toBeNull();
    expect(dialog()).toBeNull();
    expect(host.querySelector('[aria-label="Bênçãos"]')?.textContent).toContain('Corpo fechado');

    // Na volta, a janela diz quais bênçãos a comitiva levou
    await click('Voltar para a clareira agora');
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('Corpo fechado');
  });

  it('a pegada de laço vai para quem está em campo e a volta aperta o laço', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    const scene = useGameStore.getState().expeditionScene;

    if (scene === null) {
      throw new Error('Deveria haver cena.');
    }

    // Uma pegada de laço em cima da personagem
    const footprint = { uid: 99, encantadoId: null, x: scene.playerX, y: scene.playerY };
    useGameStore.setState({ expeditionScene: { ...scene, footprints: [footprint] } });
    await mount();
    await act(async () => {
      useGameStore.getState().tick(useGameStore.getState().lastSaveTimestamp + 100);
    });

    expect(useGameStore.getState().expedition?.bonds).toEqual({ saci: 1 });
    expect(host.textContent).toContain('Rastros de laço: Saci 1');

    await click('Voltar para a clareira agora');
    expect(useGameStore.getState().roster.saci?.bond).toBe(1);
    expect(document.querySelector('[role=dialog]')?.textContent).toContain(
      'Rastros de laço: Saci',
    );
  });

  it('mostra quando o chefe chega e, vencido, a janela da volta conta', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();

    expect(host.textContent).toContain('Corpo-Seco chega em 4min');

    const scene = useGameStore.getState().expeditionScene;

    if (scene === null) {
      throw new Error('Deveria haver cena.');
    }

    await act(async () =>
      useGameStore.setState({ expeditionScene: { ...scene, bossState: 'defeated' } }),
    );
    expect(host.textContent).toContain('Corpo-Seco vencido.');

    await click('Voltar para a clareira agora');
    const report = document.querySelector('[role=dialog]')?.textContent;
    expect(report).toContain('Chefe vencido');
    expect(report).toContain('As que fugiram caíram junto+12% na bolsa');
  });

  it('o painel diz que é só você e ele e, se ele foi embora, não diz que ele chega', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    const setBoss = async (bossState: 'present' | 'gone') =>
      act(async () =>
        useGameStore.setState(({ expeditionScene }) => ({
          expeditionScene: expeditionScene === null ? null : { ...expeditionScene, bossState },
        })),
      );

    await setBoss('present');
    expect(host.textContent).toContain('Só você e ele. Vencer cumpre a Promessa.');

    await setBoss('gone');
    expect(host.textContent).toContain('Ele voltou para a terra. Fica para a próxima.');
    expect(host.textContent).not.toContain('Corpo-Seco chega em');
  });

  it('a bênção também se escolhe com um clique no cartão', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    const scene = useGameStore.getState().expeditionScene;

    if (scene === null) {
      throw new Error('Deveria haver cena.');
    }

    useGameStore.setState({
      expeditionScene: { ...scene, blessingKills: 2, blessingOffer: ['pe-ligeiro', 'mao-benta'] },
    });
    await mount();
    await click('Tecla 2');

    expect(useGameStore.getState().expeditionScene?.blessings).toEqual({ 'mao-benta': 1 });
  });

  it('volta para a clareira pelo botão e mostra a janela da volta', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();

    await click('Voltar para a clareira agora');

    expect(useGameStore.getState().expedition).toBeNull();
    expect(document.querySelector('[role=dialog] h2')?.textContent).toBe('De volta à clareira');
    expect(host.textContent).toContain('Visagens na bolsa');

    await click('Voltar para a clareira');
    expect(document.querySelector('[role=dialog]')).toBeNull();
  });

  it('a janela da volta compara com a clareira sem cortar a casa decimal', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    await click('Voltar para a clareira agora');
    const report = useGameStore.getState().expeditionReport;

    if (report === null) {
      throw new Error('Deveria haver relatório.');
    }

    // Patacas da bolsa, com a clareira rendendo 100
    const compare = async (gold: number): Promise<string> => {
      const summary = { ...report.summary, gold };
      const expeditionReport = { ...report, clearingGold: 100, guaranteeGold: 0, summary };
      await act(async () => useGameStore.setState({ expeditionReport }));
      return document.querySelector('[role=dialog]')?.textContent ?? '';
    };
    expect(await compare(180)).toContain('A expedição rendeu 1,8 vez isso.');
    expect(await compare(250)).toContain('A expedição rendeu 2,5 vezes isso.');
    expect(await compare(300)).toContain('A expedição rendeu 3 vezes isso.');
  });

  it('partir com a página rolada volta ao topo, onde está o mapa', async () => {
    await mount();
    document.documentElement.scrollTop = 500;
    await depart();
    expect(document.documentElement.scrollTop).toBe(0);
  });

  it('o preparo fica numa linha, que diz o escolhido e abre no lugar do mapa', async () => {
    useGameStore.setState({ inventory: { 'mel-silvestre': 3 } });
    await mount();
    await enterPlace('Porteira');
    const hasMap = () => host.querySelector('canvas') !== null;
    expect(hasMap()).toBe(true);
    expect(findButton('Preparo: nenhum').getAttribute('aria-expanded')).toBe('false');
    await click('Preparo: nenhum');
    expect(hasMap()).toBe(false);
    await click('Favo no toco');
    await click('Ver o mapa');
    expect(hasMap()).toBe(true);
    expect(findButton('Preparo: Favo no toco')).toBeDefined();
  });

  it('o Diário começa fechado, em "Últimas saídas", e uma folha fecha a outra', async () => {
    await mount();
    await enterPlace('Porteira');
    const log = () => host.querySelector('[aria-label="Diário de Expedições"]');
    expect(log()).toBeNull();
    await click('Últimas saídas');
    expect(log()).not.toBeNull();
    await click('Como é a saída');
    expect(log()).toBeNull();
  });

  it('a volta entra no Diário de Expedições, com os botões de baixar', async () => {
    await mount();
    await enterPlace('Porteira');
    await click('Últimas saídas');
    expect(host.textContent).toContain('Cada expedição que terminar aparece aqui.');

    await act(async () => void useGameStore.getState().startExpedition('beira-da-mata'));
    await act(async () => {
      useGameStore.getState().leaveExpedition();
      useGameStore.getState().dismissExpeditionReport();
    });

    await enterPlace('Porteira');
    await click('Últimas saídas');
    expect(host.textContent).toContain('#1 Beira da Mata');
    expect(host.textContent).toContain('Voltou pela passagem');
    expect(host.textContent).toContain('A clareira teria rendido');
    expect(findButton('Baixar CSV')).toBeDefined();
    expect(findButton('Baixar JSON')).toBeDefined();
  });
});

describe('Promessas na tela', () => {
  // Recorde 1 na Beira da Mata, feito na edição 1
  function setBeiraRecord(best: number): void {
    const { promiseRecords } = useGameStore.getState();
    useGameStore.setState({
      promiseRecords: {
        ...promiseRecords,
        'beira-da-mata': { best, bestAt: 0, bestEdition: 1 },
      },
    });
  }

  // Botão de uma Promessa no seletor do mapa
  function promiseButton(mapName: string, promise: number): HTMLButtonElement {
    const group = document.querySelector(`[aria-label="Promessa em ${mapName}"]`);
    const button = [...(group?.querySelectorAll('button') ?? [])].find(
      (candidate) => candidate.textContent?.trim() === String(promise),
    );
    if (button === undefined) {
      throw new Error(`Promessa ${promise} não aparece em ${mapName}.`);
    }
    return button;
  }

  it('sem recorde, só a Promessa 0, que acompanha o seu nível e não rende Raízes', async () => {
    await mount();
    await enterPlace('Porteira');
    expect(host.textContent).toContain('Mapa das pegadas'); // o traço de cada mapa
    expect(host.textContent).toContain('Promessa 0. Não cobra nada e não rende Raízes.');
    await openPromise();
    expect(document.querySelector('[aria-label="Promessa em Beira da Mata"]')).toBeNull();
    expect(host.textContent).toContain('a Promessa 0 acompanha a força de quem sai');
    expect(host.textContent).toContain(
      'cumpre a Promessa e libera a Promessa 1. A Promessa 0 não rende Raízes.',
    );
    expect(host.textContent).toContain('Recorde: nenhuma Promessa cumprida ainda.');
    await click('Preparo: nenhum');
    expect(host.textContent).toContain('a bolsa rende 40% a mais de Patacas e XP');
    await click('Brejo Escuro');
    expect(host.textContent).toContain('Mapa do saque e da brasa');
    await click('Beira da Mata');

    await depart();
    expect(useGameStore.getState().expedition?.promise).toBe(0);
    expect(host.textContent).toContain('Promessa 0 (recorde: nenhum).');
  });

  // "Mudar", na linha da Promessa
  const openPromise = () => click('Mudar');
  const readPromise = () => host.querySelector('[aria-label="Promessa"]')?.textContent ?? '';

  // Põe o Saci no nível de partida pedido
  function setStartLevel(startLevel: number): void {
    const readLevel = () => getStartLevel(useGameStore.getState(), Date.now());
    let level = 1;
    while (readLevel() < startLevel) {
      level = Math.ceil(level * 1.05); // menos que um nível de partida por vez
      const saci = { ...createOwnedEncantado('saci'), level };
      useGameStore.setState({ roster: { ...useGameStore.getState().roster, saci } });
    }
    expect(readLevel()).toBe(startLevel);
  }

  it('com recorde, escolhe entre as liberadas e parte na escolhida', async () => {
    setBeiraRecord(1);
    setStartLevel(14); // a Promessa 2 (nível 16) fica 2 acima, e o nível só libera a 0
    await mount();
    await enterPlace('Porteira');
    expect(host.textContent).toContain('Promessa 2. Cobra: Cerco. Paga: +30% e 1 Raiz.');
    await openPromise();

    // Liberadas: 0, 1 e 2. Sem escolha, fica a maior.
    expect(promiseButton('Beira da Mata', 2).getAttribute('aria-pressed')).toBe('true');
    expect(() => promiseButton('Beira da Mata', 3)).toThrow();
    expect(host.textContent).toContain('Promessa 2: visagens nível 16, seu nível');
    expect(host.textContent).toContain('Agravos: Cerco. Corpo-Seco chega em');
    expect(host.textContent).toContain('+30% de Patacas e XP na bolsa e 1 Raiz guardada');
    expect(host.textContent).toContain('Recorde: Promessa 1, edição 1.');

    // Do recorde para baixo não rende, tenham as Raízes vindo (a 1) ou não (degrau pulado)
    await act(async () => promiseButton('Beira da Mata', 1).click());
    expect(host.textContent).toContain('na bolsa. Só rende Raízes acima do seu recorde.');
    expect(host.textContent).not.toContain('já vieram');
    await act(async () => promiseButton('Beira da Mata', 2).click());

    await depart();
    expect(useGameStore.getState().expedition?.promise).toBe(2);
    expect(host.textContent).toContain('Promessa 2 (recorde: 1). Cumprir guarda 1 Raiz.');

    // Volta sem vencer o chefe: a janela diz que não foi cumprida e mostra o recorde
    await act(async () => void useGameStore.getState().leaveExpedition());
    expect(host.textContent).toContain('não cumprida. Recorde: Promessa 1');
  });

  it('comitiva fraca com recorde alto (depois da Rebrota): abre na 0, e a 2 ainda dá', async () => {
    setBeiraRecord(1);
    await mount();
    await enterPlace('Porteira');
    await openPromise();

    expect(promiseButton('Beira da Mata', 0).getAttribute('aria-pressed')).toBe('true');
    expect(promiseButton('Beira da Mata', 2).getAttribute('aria-pressed')).toBe('false');
    await act(async () => promiseButton('Beira da Mata', 2).click());
    await depart();
    expect(useGameStore.getState().expedition?.promise).toBe(2);
  });

  it('comitiva forte sem recorde: abre na liberada pelo nível, e a fácil rende 0,1', async () => {
    setStartLevel(20);
    useGameStore.setState({ expeditionRoots: 0.2 });
    await mount();
    await enterPlace('Porteira');
    await openPromise();

    // Nível 20: libera até a 3 (nível 18). A 1 (nível 14) está mais de 4 abaixo, e diz por que
    // rende pouco. A 2 (nível 16) está exatamente 4 abaixo e rende tudo.
    expect(promiseButton('Beira da Mata', 3).getAttribute('aria-pressed')).toBe('true');
    expect(() => promiseButton('Beira da Mata', 4)).toThrow();
    await act(async () => promiseButton('Beira da Mata', 0).click());
    expect(readPromise()).toContain('cumpre a Promessa. A Promessa 0 não rende');
    expect(readPromise()).not.toContain('libera a Promessa 1');
    await act(async () => promiseButton('Beira da Mata', 2).click());
    expect(readPromise()).toContain('e 1 Raiz guardada para a próxima Rebrota.');
    await act(async () => promiseButton('Beira da Mata', 1).click());
    expect(readPromise()).toContain(
      '+15% de Patacas e XP na bolsa e só 0,1 Raiz, por estar muito abaixo da sua força.',
    );

    await depart();
    expect(host.textContent).toContain('Cumprir guarda 0,1 Raiz. Raízes guardadas: 0,2.');
  });

  it('o juazeiro mostra as Raízes guardadas pelas Promessas e soma no ganho', async () => {
    useGameStore.setState({ expeditionRoots: 3 });
    const panel = selectJuazeiroPanel(useGameStore.getState());
    expect(panel.gain).toBe(getRebrotaGain(useGameStore.getState()) + 3);

    await act(async () => root.render(<TreePlace />));
    expect(host.textContent).toContain(
      'Guardadas pelas Promessas: 3 Raízes, que entram na próxima Rebrota.',
    );

    await act(async () => useGameStore.setState({ expeditionRoots: 1 }));
    expect(host.textContent).toContain(
      'Guardada pelas Promessas: 1 Raiz, que entra na próxima Rebrota.',
    );

    // Com sobra, a frase diz que só a parte inteira entra
    await act(async () => useGameStore.setState({ expeditionRoots: 0.1 }));
    expect(host.textContent).toContain(
      'Guardada pelas Promessas: 0,1 Raiz. Só Raiz inteira entra na Rebrota, e a sobra se perde.',
    );
    await act(async () => useGameStore.setState({ expeditionRoots: 2.1 }));
    expect(host.textContent).toContain('Guardadas pelas Promessas: 2,1 Raízes. Só Raiz inteira');

    await act(async () => useGameStore.setState({ expeditionRoots: 0 }));
    expect(host.textContent).toContain('Cumprir uma Promessa nova na expedição guarda Raízes');
  });
});
