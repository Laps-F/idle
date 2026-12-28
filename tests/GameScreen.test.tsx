// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/GameScreen.test.tsx
 * O que faz: testa a interface de produção em um navegador simulado: o que
 * cada painel mostra, o que cada botão faz na store e, principalmente, que as
 * animações de alta frequência não redesenham os componentes.
 */

import { Profiler, act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import GameScreen from '../src/components/GameScreen';
import { AttackBars } from '../src/components/arena/AttackBars';
import { getCoverFigure } from '../src/components/art/coverFigures';
import { clearGuide } from '../src/components/guide/guideProgress';
import { useGameStore } from '../src/store/useGameStore';

const ONE_HOUR_MS = 3600 * 1000;

let host: HTMLDivElement;
let root: Root;

// Botão cujo texto começa com o trecho informado. Com "inside", procura só dentro do seletor.
function findButton(labelStart: string, inside = 'body'): HTMLButtonElement {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>(`${inside} button`)];
  const button = buttons.find((candidate) => candidate.textContent?.trim().startsWith(labelStart));

  if (button === undefined) {
    throw new Error(`Botão "${labelStart}" não encontrado.`);
  }

  return button;
}

async function click(labelStart: string, inside = 'body'): Promise<void> {
  const button = findButton(labelStart, inside);
  await act(async () => button.click());
}

// Roda ticks de 0,1 s na store, como o laço do jogo faz
async function runTicks(count: number): Promise<void> {
  for (let tick = 0; tick < count; tick += 1) {
    await act(async () => {
      useGameStore.getState().tick(useGameStore.getState().lastSaveTimestamp + 100);
    });
  }
}

// Escreve em uma caixa de texto do jeito que o React percebe
async function typeInto(textarea: HTMLTextAreaElement, text: string): Promise<void> {
  await act(async () => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    setValue?.call(textarea, text);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

// "Guardar o jogo", dentro do Menu
async function openSavePage(): Promise<void> {
  await click('Menu');
  await click('Guardar o jogo');
}

function getDialogTitle(): string | null {
  return document.querySelector('[role=dialog] h2')?.textContent ?? null;
}

async function mount(): Promise<void> {
  await act(async () => root.render(<GameScreen />));
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  clearGuide(); // jogo de antes: todas as abas abertas. O jogo novo está em doors.test.tsx
  useGameStore.getState().hardReset();
  useGameStore.getState().dismissOfflineReport();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

describe('cabeçalho', () => {
  it('mostra os recursos formatados, a zona e o estágio', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.getState().debugGrantGold(12_345);
    useGameStore.setState({ inventory: { 'mel-silvestre': 7 } });
    await mount();

    const header = host.querySelector('header')?.textContent ?? '';
    expect(header).toContain('12,35K');
    expect(header).toContain('Mel silvestre7');
    expect(header).toContain('Mata Atlântica, estágio 1');
  });

  it('do relógio, mostra só dia ou noite, sem a lua', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(host.querySelector('header')?.textContent).toMatch(/estágio 1(Dia|Noite)/);
    expect(host.querySelector('header')?.textContent).not.toMatch(/lua/i);
  });

  it('exporta, recusa código inválido e importa de volta', async () => {
    useGameStore.getState().chooseStarter('iara');
    useGameStore.getState().debugGrantGold(500);
    await mount();

    await openSavePage();
    await click('Exportar cópia');
    expect(getDialogTitle()).toBe('Exportar cópia');
    const code = document.querySelector<HTMLTextAreaElement>('[role=dialog] textarea')?.value ?? '';
    expect(code.length).toBeGreaterThan(100);
    await click('Fechar');

    await act(async () => useGameStore.getState().debugGrantGold(9_000));
    await click('Trazer uma cópia');
    const textarea = document.querySelector<HTMLTextAreaElement>('[role=dialog] textarea');
    expect(findButton('Trazer uma cópia', '[role=dialog]').disabled).toBe(true);

    await typeInto(textarea as HTMLTextAreaElement, 'abc');
    await click('Trazer uma cópia', '[role=dialog]');
    expect(document.querySelector('[role=alert]')?.textContent).toContain('Não consegui ler');
    expect(useGameStore.getState().gold).toBe(9_500);

    await typeInto(textarea as HTMLTextAreaElement, code);
    await click('Trazer uma cópia', '[role=dialog]');
    expect(getDialogTitle()).toBeNull();
    expect(useGameStore.getState().gold).toBe(500);
  });

  it('só apaga tudo depois de duas confirmações', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();

    await openSavePage();
    await click('Apagar tudo');
    expect(getDialogTitle()).toBe('Apagar todo o progresso?');
    await click('Cancelar');
    expect(useGameStore.getState().party).toEqual(['saci']);

    await click('Apagar tudo');
    await click('Quero apagar');
    expect(getDialogTitle()).toBe('Última confirmação');
    expect(useGameStore.getState().party).toEqual(['saci']);

    await click('Apagar tudo agora');
    expect(useGameStore.getState().party).toEqual([]);
    expect(getDialogTitle()).toBeNull(); // a capa aparece: tests/cover.test.tsx
  });
});

describe('arena', () => {
  it('mostra o inimigo, a vida e o caminho até o chefe', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    const maxHp = useGameStore.getState().combat.enemyMaxHp;

    expect(host.querySelector('[aria-label="Arena"] h2')?.textContent).not.toBe('');
    expect(host.textContent).toContain(`Vida: ${maxHp} de ${maxHp}`);
    expect(host.textContent).toContain('0 de 10 visagens até o chefe');

    await act(async () => useGameStore.getState().debugHitEnemy(1));
    expect(host.textContent).toContain('1 de 10 visagens até o chefe');
  });

  it('mostra o chefe com o tempo que resta', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.getState().setAutoProgress(false);
    for (let kill = 0; kill < 10; kill += 1) {
      useGameStore.getState().debugHitEnemy(1);
    }
    useGameStore.getState().challengeBoss();
    await mount();

    expect(host.textContent).toContain('Corpo-Seco');
    expect(host.textContent).toContain('Chefe do estágio');
    expect(host.textContent).toContain('Faltam 30 s para o chefe escapar');
  });

  it('registra o que aconteceu e solta números a cada golpe', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(host.textContent).toContain('As novidades do combate aparecem aqui.');

    await runTicks(50);
    expect(host.textContent).toMatch(/caiu: \+\d+ Patacas|visagens caíram/);
    expect(host.querySelectorAll('.float-text').length).toBeGreaterThan(0);
  });

  it('anda a barra de ataque por ref, sem redesenhar o componente', async () => {
    useGameStore.getState().chooseStarter('saci');
    let commits = 0;
    const countCommit = (): void => {
      commits += 1;
    };

    await act(async () =>
      root.render(
        <Profiler id="barras" onRender={countCommit}>
          <AttackBars />
        </Profiler>,
      ),
    );
    const fill = host.querySelector<HTMLDivElement>('.meter-fill');
    const commitsAfterMount = commits;

    await runTicks(5);
    const firstTransform = fill?.style.transform;
    await runTicks(3);

    expect(firstTransform).toMatch(/^scaleX\(0\.\d+\)$/);
    expect(fill?.style.transform).not.toBe(firstTransform);
    expect(commits).toBe(commitsAfterMount);
  });
});

describe('melhorias e estágios', () => {
  it('liga o botão de compra conforme as Patacas e avisa na aba', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(findButton('Comprar por 10 Patacas').disabled).toBe(true);
    expect(host.querySelector('#tab-melhorias span')).toBeNull();

    await act(async () => useGameStore.getState().debugGrantGold(30));
    expect(findButton('Comprar por 10 Patacas').disabled).toBe(false);
    expect(host.querySelector('#tab-melhorias span')?.textContent).toBe('2');

    await click('Comprar por 10 Patacas');
    expect(useGameStore.getState().upgrades['reza-forte']).toBe(1);
    expect(host.textContent).toContain('Comprar por 12 Patacas');
  });

  it('navega entre estágios liberados e controla o chefe', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.setState({ maxStage: 3 });
    await mount();
    await click('Estágios');

    expect(findButton('Anterior').disabled).toBe(true);
    await click('Próximo');
    expect(useGameStore.getState().stage).toBe(2);
    await click('Mais alto');
    expect(useGameStore.getState().stage).toBe(3);
    expect(findButton('Próximo').disabled).toBe(true);
    await click('Anterior');
    expect(useGameStore.getState().stage).toBe(2);

    expect(findButton('Desafiar o chefe').disabled).toBe(true);
    expect(host.textContent).toContain('Faltam 10 visagens para o chefe aparecer.');

    const checkbox = host.querySelector<HTMLInputElement>('input[type=checkbox]');
    await act(async () => checkbox?.click());
    expect(useGameStore.getState().autoProgress).toBe(false);

    for (let kill = 0; kill < 10; kill += 1) {
      await act(async () => useGameStore.getState().debugHitEnemy(1));
    }
    await click('Desafiar o chefe');
    expect(useGameStore.getState().combat.isBoss).toBe(true);
    expect(host.textContent).toContain('O chefe já está em campo.');
  });
});

describe('rostos dos encantados', () => {
  it('são os aprovados na capa, nas barras, na Comitiva e no Almanaque', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    const drawings = () =>
      [...host.querySelectorAll('svg[aria-label="Saci"], svg[aria-label="Caipora"]')].map(
        (svg) => svg.innerHTML.length,
      );
    // Comparado com o que o navegador monta a partir do desenho da capa
    const getSize = (id: string) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.innerHTML = getCoverFigure(id);
      return svg.innerHTML.length;
    };
    expect(drawings()).toEqual([getSize('saci')]);
    await click('Comitiva');
    expect(drawings()).toEqual([getSize('saci'), getSize('saci')]);
    await click('Almanaque');
    expect(drawings()).toContain(getSize('caipora'));
  });
});

describe('comitiva e Almanaque', () => {
  it('fecha um pacto quando tudo está juntado e põe o encantado na comitiva', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await click('Almanaque');
    expect(findButton('Fechar pacto').disabled).toBe(true);
    expect(host.textContent).toContain('Rastros: 0 de 3');

    await act(async () =>
      useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } }),
    );
    expect(host.querySelector('#tab-almanaque span')?.textContent).toBe('1');
    await click('Fechar pacto');

    expect(useGameStore.getState().party).toEqual(['saci', 'caipora']);
    expect(host.textContent).toContain('Pacto fechado. Já está no seu elenco.');
    expect(host.querySelectorAll('[aria-label="Golpes da comitiva"] li')).toHaveLength(2);
  });

  it('mostra o laço de cada encantado no Almanaque e na comitiva', async () => {
    useGameStore.getState().chooseStarter('saci');
    const saci = useGameStore.getState().roster.saci;

    if (saci === undefined) {
      throw new Error('O Saci deveria estar no elenco.');
    }

    // 80 Rastros de laço: nível 5 (Compadre), 5 de 30 rumo ao nível 6
    useGameStore.setState({ roster: { saci: { ...saci, bond: 80 } } });
    await mount();
    await click('Almanaque');
    const sheet = host.querySelector('[aria-label="Laço com Saci"]');

    expect(sheet?.textContent).toContain('Laço 5, Compadre');
    expect(sheet?.textContent).toContain('5 de 30 Rastros de laço para o nível 6.');
    expect(sheet?.textContent).toContain('+25% de dano para Saci');
    expect(sheet?.textContent).toContain('+3% de velocidade de ataque para toda a clareira');
    expect(sheet?.textContent).toContain('Próximo marco: Parente, no nível 10');
    expect(sheet?.textContent).toContain('Batizou meu redemoinho');
    expect(sheet?.textContent).not.toContain('Hoje o vento é da família');

    await click('Comitiva');
    expect(host.textContent).toContain('nível 1, laço 5');
  });

  it('cada cartão diz, em uma linha, como aquele encantado bate na expedição', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } });
    useGameStore.getState().sealPact('caipora');
    await mount();
    await click('Comitiva');

    const lines = [...host.querySelectorAll('li p')]
      .map((line) => line.textContent ?? '')
      .filter((text) => text.startsWith('Na expedição: '));
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^Na expedição: Pé de vento\. \S/);
    expect(lines[1]).toMatch(/^Na expedição: Salto do caititu\. \S/);
  });

  it('tira e chama de volta um encantado, sem deixar a comitiva vazia', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } });
    useGameStore.getState().sealPact('caipora');
    await mount();
    await click('Comitiva');

    expect(host.textContent).toContain('Dom: Ligeireza.');
    expect(host.textContent).toContain('Faro de caça. +15% de chance de Rastro. Valendo agora.');

    await click('Tirar da comitiva');
    expect(useGameStore.getState().party).toEqual(['caipora']);
    expect(host.textContent).toContain(
      'Dom: Ligeireza. +10% de velocidade de ataque da comitiva. Vale quando está na comitiva.',
    );
    expect(findButton('Tirar da comitiva').disabled).toBe(true);

    await click('Chamar para a comitiva');
    expect(useGameStore.getState().party).toEqual(['caipora', 'saci']);
  });
});

describe('sinergias na aba Comitiva', () => {
  // Nomes das sinergias que a aba lista para quem começou com este encantado
  async function readSynergies(starterId: string): Promise<string[]> {
    useGameStore.getState().hardReset();
    useGameStore.getState().chooseStarter(starterId);
    await mount();
    await click('Comitiva', '[role=tablist]');
    const names = ['Guarda da Mata', 'Maré Cheia', 'Redemoinho', 'Fogo Corredor', 'Hora Morta'];
    return names.filter((name) => host.textContent?.includes(`${name} (`));
  }

  // Fecha o pacto da Caipora, que é da mata
  async function sealCaipora(): Promise<void> {
    useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } });
    await act(async () => void useGameStore.getState().sealPact('caipora'));
  }

  it('com o Curupira, só a da mata, que a Caipora completa', async () => {
    expect(await readSynergies('curupira')).toEqual(['Guarda da Mata']);
    expect(host.textContent).toContain('Guarda da Mata (Mata 1 de 2)');

    await sealCaipora();
    expect(host.textContent).toMatch(/Guarda da Mata \(Mata 2 de 2\).*Valendo agora/);
  });

  it('com o Saci ou a Iara, nenhuma acende, nem com a Caipora, e a lista sai', async () => {
    for (const starterId of ['saci', 'iara']) {
      expect(await readSynergies(starterId)).toEqual([]);
      await sealCaipora(); // o segundo da mata seria o Curupira, que não entra mais
      expect(host.textContent).toContain('Caipora');
      expect(host.textContent).not.toContain('Sinergias');
    }
  });
});

describe('janelas automáticas', () => {
  it('dá as boas-vindas de volta ao abrir depois de uma ausência', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.setState({
      lastSaveTimestamp: useGameStore.getState().lastSaveTimestamp - ONE_HOUR_MS,
    });
    await mount();
    expect(getDialogTitle()).toBeNull();

    // O primeiro tick depois de abrir a página calcula a ausência
    await act(async () => useGameStore.getState().tick(Date.now()));
    expect(getDialogTitle()).toBe('Que bom que você voltou');
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('1h 00min 00s fora');
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('30min 00s');

    await click('Continuar');
    expect(getDialogTitle()).toBeNull();
    expect(useGameStore.getState().offlineReport).toBeNull();
  });

  it('não abre a janela de volta quando a ausência não rendeu nada', async () => {
    useGameStore.setState({
      lastSaveTimestamp: useGameStore.getState().lastSaveTimestamp - ONE_HOUR_MS,
    });
    await mount();
    await act(async () => useGameStore.getState().tick(Date.now()));
    expect(getDialogTitle()).toBeNull();
    expect(useGameStore.getState().offlineReport).toBeNull();
  });
});

describe('amuletos', () => {
  // Coloca na mochila um amuleto comum de dano, com valores conhecidos
  async function giveKnownAmulet(): Promise<void> {
    await act(async () =>
      useGameStore.setState({
        amulets: {
          'amuleto-1': {
            id: 'amuleto-1',
            baseId: 'ferradura',
            rarity: 'raro',
            foundAtStage: 1,
            level: 0,
            bonuses: [
              { stat: 'critChance', value: 0.052 },
              { stat: 'gold', value: 0.12 },
            ],
          },
        },
        nextAmuletNumber: 2,
        stats: { ...useGameStore.getState().stats, amuletsFound: 1 },
      }),
    );
  }

  it('mostra a mochila vazia e avisa na aba quando há amuleto para vestir', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await click('Amuletos');
    expect(host.textContent).toContain('A mochila está vazia.');
    expect(host.querySelector('#tab-amuletos span')).toBeNull();

    await giveKnownAmulet();
    expect(host.querySelector('#tab-amuletos span')?.textContent).toBe('1');
    expect(host.textContent).toContain('Ferradura');
    expect(host.textContent).toContain('Raro');
    expect(host.textContent).toContain('+5,2% de chance de crítico');
    expect(host.textContent).toContain('+12% de Patacas');
    expect(host.textContent).toContain('Mochila com 1 de 20 amuletos');
  });

  it('veste, tira e desmancha um amuleto', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await click('Amuletos');
    await giveKnownAmulet();

    await click('Vestir em Saci');
    expect(useGameStore.getState().equipped).toEqual({ saci: 'amuleto-1' });
    expect(host.textContent).toContain('A mochila está vazia.');
    expect(host.querySelector('#tab-amuletos span')).toBeNull();

    await click('Guardar na mochila');
    expect(useGameStore.getState().equipped).toEqual({});

    await click('Desmanchar: +3 Cavacos');
    expect(useGameStore.getState().amulets).toEqual({});
    expect(useGameStore.getState().shavings).toBe(3);
    expect(host.textContent).toContain('3 Cavacos');
  });

  it('só deixa entalhar com Cavacos suficientes', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await click('Amuletos');
    await giveKnownAmulet();
    expect(findButton('Entalhar por 8 Cavacos').disabled).toBe(true);

    await act(async () => useGameStore.setState({ shavings: 10 }));
    await click('Entalhar por 8 Cavacos');
    expect(useGameStore.getState().amulets['amuleto-1']?.level).toBe(1);
    expect(useGameStore.getState().shavings).toBe(2);
    expect(host.textContent).toContain('Entalhe 1 de 10');
    expect(host.textContent).toContain('+5,7% de chance de crítico');
  });

  it('liga o desmanche automático pelo seletor', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await click('Amuletos');
    const select = host.querySelector<HTMLSelectElement>('select');

    await act(async () => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
      setValue?.call(select, 'raro');
      select?.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(useGameStore.getState().autoSalvage).toBe('raro');

    await act(async () => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
      setValue?.call(select, '');
      select?.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(useGameStore.getState().autoSalvage).toBeNull();
  });

  it('mostra os Cavacos no cabeçalho depois do primeiro amuleto', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(host.querySelector('header [title="Cavacos"]')).toBeNull();

    await act(async () => useGameStore.getState().debugGrantAmulet());
    expect(host.querySelector('header [title="Cavacos"]')).not.toBeNull();
  });
});

describe('Rebrota e juazeiro', () => {
  it('esconde a aba do juazeiro até o primeiro muro', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(host.querySelector('#tab-juazeiro')).toBeNull();

    const tabList = () => host.querySelector('[role=tablist][aria-label="Comitiva"]');
    expect(tabList()?.className).not.toContain('grid-cols-2');

    // As quatro abas não cabem lado a lado na coluna: viram duas linhas de duas. Antes, a do
    // juazeiro ficava atrás da arena, e o mouse não a alcançava.
    await act(async () => useGameStore.setState({ maxStage: 35 }));
    expect(host.querySelector('#tab-juazeiro')).not.toBeNull();
    expect(tabList()?.className).toContain('lg:grid-cols-2');
  });

  it('rebrota pela aba, com confirmação e cerimônia', async () => {
    useGameStore.getState().chooseStarter('saci');
    await act(async () => useGameStore.setState({ maxStage: 40, stage: 39 }));
    await mount();
    await click('Juazeiro');
    expect(host.textContent).toContain('Rebrotar agora rende 8 Raízes');

    await click('Rebrotar', '#painel-juazeiro');
    expect(getDialogTitle()).toBe('Rebrotar a clareira?');
    await click('Agora não');
    expect(useGameStore.getState().edition).toBe(1);

    await click('Rebrotar', '#painel-juazeiro');
    await click('Rebrotar', '[role=dialog]');
    expect(useGameStore.getState().edition).toBe(2);
    expect(getDialogTitle()).toBe('A clareira rebrotou');
    expect(document.body.textContent).toContain('8 Raízes novas fincadas');

    await click('Começar a edição 2');
    expect(document.querySelector('[role=dialog]')).toBeNull();
    expect(host.querySelector('header')?.textContent).toContain('Edição 2');
    expect(host.textContent).toContain('8 Raízes fincadas');
  });

  it('com sobra de Raiz das Promessas, a confirmação diz que ela se perde', async () => {
    useGameStore.getState().chooseStarter('saci');
    await act(async () => useGameStore.setState({ maxStage: 40, expeditionRoots: 2.1 }));
    await mount();
    await click('Juazeiro');
    expect(host.textContent).toContain('Rebrotar agora rende 10 Raízes');
    await click('Rebrotar', '#painel-juazeiro');
    const dialog = () => document.querySelector('[role=dialog]')?.textContent;
    expect(dialog()).toContain('10 Raízes a mais');
    expect(dialog()).toContain('Sobra das Promessas: 0,1 Raiz');

    await act(async () => useGameStore.setState({ expeditionRoots: 2 }));
    expect(dialog()).not.toContain('Sobra');
  });

  it('compra um nó e mostra a chave da compra automática', async () => {
    useGameStore.getState().chooseStarter('saci');
    await act(async () => useGameStore.setState({ roots: 9, edition: 2 }));
    await mount();
    await click('Juazeiro');
    expect(host.querySelector('#tab-juazeiro span')?.textContent).toBeTruthy();
    expect(host.textContent).not.toContain('Comprar melhorias sozinho');

    const nodeButtons = [...host.querySelectorAll<HTMLButtonElement>('#painel-juazeiro li button')];
    const autoBuyButton = nodeButtons.find((button) => button.textContent === 'Fincar: 8 Raízes');
    await act(async () => autoBuyButton?.click());

    expect(useGameStore.getState().juazeiro).toEqual({ 'mao-ligeira': 1 });
    const checkbox = host.querySelector<HTMLInputElement>('#painel-juazeiro input[type=checkbox]');
    expect(checkbox?.checked).toBe(true);
    await act(async () => checkbox?.click());
    expect(useGameStore.getState().autoBuy).toBe(false);
    expect(host.textContent).toContain('1 Raiz livre para o juazeiro');
  });
});
