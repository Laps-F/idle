// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/ExpeditionScreen.test.tsx
 * O que faz: testa as telas da expedição num navegador simulado: a aba
 * "Expedições" da clareira, a troca de tela ao partir, o painel ao lado do
 * mapa, o teclado (direção, golpe especial e pausa), a pausa ao trocar de
 * aba ou de janela, a escolha de bênção, o botão de voltar e a janela da volta.
 * Promessas: o seletor por mapa na aba, a linha no painel do mapa, na janela da
 * volta e no painel do juazeiro. O navegador
 * simulado não tem canvas, então o desenho do mapa não é testado aqui (as
 * regras do mapa estão em tests/expedition.test.ts).
 */

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../src/App';
import { JuazeiroPanel } from '../src/components/rebrota/JuazeiroPanel';
import { getRebrotaGain } from '../src/domain/rebrota';
import { selectJuazeiroPanel } from '../src/store/selectors';
import { createOwnedEncantado } from '../src/domain/state';
import { useGameStore } from '../src/store/useGameStore';

let host: HTMLDivElement;
let root: Root;

// Monta a tela do jogo (clareira ou expedição, conforme o estado)
async function mount(): Promise<void> {
  await act(async () => root.render(<App />));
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
});

describe('aba Expedições da clareira', () => {
  it('mostra quem sai e os mapas, e troca para a tela da expedição ao partir', async () => {
    await mount();
    expect(host.textContent).toContain('Entra em campo primeiro: Saci, com 100 de vida.');
    expect(host.textContent).toContain('Golpe especial (espaço): Redemoinho.');
    expect(host.textContent).toContain('Brejo Escuro');

    await click('Partir para Beira da Mata');

    expect(useGameStore.getState().expedition?.mapId).toBe('beira-da-mata');
    expect(host.querySelector('canvas')).not.toBeNull();
    expect(host.textContent).toContain('Em campo: Saci');
    expect(host.textContent).toContain('Golpe especial: Redemoinho.');
    expect(host.textContent).toContain('Visagens na bolsa: 0');
  });
});

describe('quem sai primeiro', () => {
  it('troca quem sai pela aba, e quem sai é quem aparece no mapa', async () => {
    const state = useGameStore.getState();
    useGameStore.setState({
      roster: { ...state.roster, iara: createOwnedEncantado('iara') },
      party: ['saci', 'iara'],
    });
    await mount();
    expect(host.textContent).toContain('Entra em campo primeiro: Saci');
    expect(host.textContent).toContain('Revezam com ele: Iara (tecla 2, Canto da Iara).');

    await click('Iara');
    expect(useGameStore.getState().party).toEqual(['iara', 'saci']);
    expect(host.textContent).toContain('Entra em campo primeiro: Iara');
    expect(host.textContent).toContain('Canto da Iara');

    await click('Partir para Beira da Mata');
    expect(useGameStore.getState().expedition?.encantadoId).toBe('iara');
    expect(useGameStore.getState().expedition?.team).toEqual(['iara', 'saci']);
    expect(host.textContent).toContain('Tecla 2: Saci (Redemoinho)');
  });
});

describe('preparo antes de partir', () => {
  it('sem Oferendas o preparo fica apagado; com elas, escolhe e paga ao partir', async () => {
    await mount();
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
    await click('Brasa no bornal');
    await click('Brasa no bornal (escolhido)');
    await click('Partir para Beira da Mata');

    expect(useGameStore.getState().expedition?.preparationId).toBeNull();
    expect(useGameStore.getState().inventory['brasa-viva']).toBe(1);
  });
});

describe('tela da expedição', () => {
  it('marca na legenda o arquivo de cada imagem que ainda falta', async () => {
    useGameStore.getState().startExpedition('beira-da-mata');
    await mount();
    const legend = host.querySelector('[aria-label="Imagens que faltam"]')?.textContent ?? '';

    for (const file of ['tree.png', 'water.png', 'grass.png', 'portal.png', 'projectile.png']) {
      expect(legend).toContain(file);
    }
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
    expect(dialog()?.textContent).toContain('Para a comitiva toda');
    expect(dialog()?.textContent).toContain('Só para: Iara');
    expect(host.textContent).toContain('Próxima bênção: 2 de 2 visagens');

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
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('Chefe vencido');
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

  it('a volta entra no Diário de Expedições da aba, com os botões de baixar', async () => {
    await mount();
    expect(host.textContent).toContain('Cada expedição que terminar aparece aqui.');

    useGameStore.getState().startExpedition('beira-da-mata');
    await act(async () => {
      useGameStore.getState().leaveExpedition();
      useGameStore.getState().dismissExpeditionReport();
    });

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
    expect(document.querySelector('[aria-label="Promessa em Beira da Mata"]')).toBeNull();
    expect(host.textContent).toContain('a Promessa 0 acompanha a força de quem sai');
    expect(host.textContent).toContain('A Promessa 0 não rende Raízes.');
    expect(host.textContent).toContain('Recorde: nenhuma Promessa cumprida ainda.');
    // Traço de cada mapa e o texto do Favo no toco (Fatia 3)
    expect(host.textContent).toContain('Mapa das pegadas');
    expect(host.textContent).toContain('Mapa do saque e da brasa');
    expect(host.textContent).toContain('a bolsa rende 40% a mais de Patacas e XP');

    await click('Partir para Beira da Mata');
    expect(useGameStore.getState().expedition?.promise).toBe(0);
    expect(host.textContent).toContain('Promessa 0 (recorde: nenhum).');
  });

  it('com recorde, escolhe entre as liberadas e parte na escolhida', async () => {
    setBeiraRecord(1);
    await mount();

    // Liberadas: 0, 1 e 2. Sem escolha, fica a maior.
    expect(promiseButton('Beira da Mata', 2).getAttribute('aria-pressed')).toBe('true');
    expect(() => promiseButton('Beira da Mata', 3)).toThrow();
    expect(host.textContent).toContain('Promessa 2: visagens nível 16, seu nível');
    expect(host.textContent).toContain('Agravos: Cerco. Corpo-Seco chega em');
    expect(host.textContent).toContain('+30% de Patacas e XP na bolsa e 1 Raiz guardada');
    expect(host.textContent).toContain('Recorde: Promessa 1, edição 1.');

    await act(async () => promiseButton('Beira da Mata', 1).click());
    expect(host.textContent).toContain('As Raízes desta Promessa já vieram');
    await act(async () => promiseButton('Beira da Mata', 2).click());

    await click('Partir para Beira da Mata');
    expect(useGameStore.getState().expedition?.promise).toBe(2);
    expect(host.textContent).toContain('Promessa 2 (recorde: 1). Cumprir guarda 1 Raiz.');

    // Volta sem vencer o chefe: a janela diz que não foi cumprida e mostra o recorde
    await act(async () => void useGameStore.getState().leaveExpedition());
    expect(host.textContent).toContain('não cumprida. Recorde: Promessa 1');
  });

  it('o juazeiro mostra as Raízes guardadas pelas Promessas e soma no ganho', async () => {
    useGameStore.setState({ expeditionRoots: 3 });
    const panel = selectJuazeiroPanel(useGameStore.getState());
    expect(panel.gain).toBe(getRebrotaGain(useGameStore.getState()) + 3);

    await act(async () => root.render(<JuazeiroPanel />));
    expect(host.textContent).toContain(
      'Guardadas pelas Promessas: 3 Raízes, que entram na próxima Rebrota.',
    );

    await act(async () => useGameStore.setState({ expeditionRoots: 0 }));
    expect(host.textContent).toContain('Cumprir uma Promessa nova na expedição guarda Raízes');
  });
});
