// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/GameScreen.test.tsx
 * O que faz: testa a interface de produção em um navegador simulado: o que
 * a clareira e cada lugar mostram, o que cada botão faz na store e, principalmente, que as
 * animações de alta frequência não redesenham os componentes.
 */

import { Profiler, act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import GameScreen from '../src/components/GameScreen';
import { getCoverFigure } from '../src/components/art/coverFigures';
import { getDrawing } from '../src/components/art/placeArt';
import { AttackBars } from '../src/components/clearing/AttackBars';
import { clearGuide } from '../src/components/guide/guideProgress';
import { useGameStore } from '../src/store/useGameStore';
import { enterPlace, getStamp, leavePlace, listPlaces } from './places';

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
  clearGuide(); // jogo de antes: todas as portas abertas. O jogo novo está em doors.test.tsx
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

describe('alto da clareira', () => {
  it('tem só as Patacas, a hora e o Menu, e o estágio fica em cima da visagem', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.getState().debugGrantGold(12_345);
    useGameStore.setState({ inventory: { 'mel-silvestre': 7 } });
    await mount();

    const header = host.querySelector('header')?.textContent ?? '';
    expect(header).toMatch(/12,35KPatacas\s*(Dia|Noite)\s*Menu$/);
    expect(host.textContent?.match(/Mata Atlântica, estágio 1/g)).toHaveLength(1);

    // As Oferendas saem do alto e aparecem onde se gastam
    expect(host.textContent).not.toContain('Mel silvestre');
    await enterPlace('Porteira');
    await click('Preparo: nenhum');
    expect(host.textContent).toContain('3 Mel silvestre (você tem 7)');
  });

  it('do relógio, mostra só dia ou noite, sem a lua', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(host.querySelector('header')?.textContent).toMatch(/(Dia|Noite)/);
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
    expect(host.textContent).toContain('30 s para o chefe escapar');
  });

  it('solta números a cada golpe e guarda só o último achado', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await runTicks(50);
    expect(host.querySelectorAll('.float-text').length).toBeGreaterThan(0);
    expect(host.textContent).not.toContain('caiu:'); // derrota comum não vira linha

    // O que cai com a pessoa dentro de um lugar também conta, e ela vê ao voltar
    await enterPlace('Venda');
    await act(async () => useGameStore.getState().debugGrantAmulet());
    await leavePlace();
    const amulet = Object.values(useGameStore.getState().amulets)[0];
    expect(amulet).toBeDefined();
    expect(getStamp('Fogueira')).toBe('Vestir');

    // Com desenho nosso, e não ícone de biblioteca
    const fallen = { type: 'amulet', baseId: 'figa', rarity: 'raro', shavings: 0 };
    await act(async () =>
      useGameStore.setState({ combatEvents: [{ ...fallen, wasSalvaged: false }] as never }),
    );
    const find = host.querySelector('[aria-label="O que aconteceu"]');
    expect(find?.textContent).toContain('Amuleto encontrado');
    expect(find?.querySelector('svg')).not.toBeNull();
    expect(find?.querySelector('.lucide')).toBeNull();
  });

  it('o dano nasce ao lado da visagem, e não em cima dela', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await runTicks(50);
    const hits = [...host.querySelectorAll<HTMLElement>('.float-text:not(.float-text-gain)')];
    expect(hits.length).toBeGreaterThan(0);
    for (const hit of hits) {
      expect(parseFloat(hit.style.left)).toBeLessThan(15); // a figura ocupa o meio
    }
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

describe('Venda e estágios', () => {
  it('liga o botão de compra conforme as Patacas, e a mais barata é a principal', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await enterPlace('Venda');
    expect(findButton('Comprar por 10 Patacas').disabled).toBe(true);

    await act(async () => useGameStore.getState().debugGrantGold(30));
    expect(findButton('Comprar por 10 Patacas').disabled).toBe(false);
    expect(findButton('Comprar por 25 Patacas').disabled).toBe(false);
    expect(findButton('Comprar por 40 Patacas').disabled).toBe(true);
    const main = host.querySelectorAll('[aria-label="Venda"] [data-autofocus]');
    expect([...main].map(({ textContent }) => textContent.trim())).toEqual([
      'Comprar por 10 Patacas',
    ]);

    // O furo da moeda é da cor do botão: de tinta só no cheio
    const holes = [...host.querySelectorAll('li button svg')].map((svg) =>
      (svg.getAttribute('class') ?? '').includes('--papel'),
    );
    expect(holes).toEqual([true, false, false, false]);

    await click('Comprar por 10 Patacas');
    expect(useGameStore.getState().upgrades['reza-forte']).toBe(1);
    expect(host.textContent).toContain('Comprar por 12 Patacas');
  });

  it('navega entre estágios liberados e controla o chefe', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.setState({ maxStage: 3 });
    await mount();
    const has = (label: string) =>
      [...host.querySelectorAll('button')].some(({ textContent }) => textContent === label);

    expect(has('Voltar um estágio')).toBe(false); // no estágio 1 não há para onde
    expect(host.textContent).toContain('estágio 1 de 3');
    await click('Próximo');
    expect(useGameStore.getState().stage).toBe(2);
    await click('Mais alto');
    expect(useGameStore.getState().stage).toBe(3);
    expect(has('Próximo')).toBe(false);
    await click('Voltar um estágio');
    expect(useGameStore.getState().stage).toBe(2);
    expect(has('Chamar o chefe')).toBe(false); // com o avanço ligado, ele vem sozinho

    const checkbox = host.querySelector<HTMLInputElement>('input[type=checkbox]');
    await act(async () => checkbox?.click());
    expect(useGameStore.getState().autoProgress).toBe(false);
    expect(findButton('Chamar o chefe').disabled).toBe(true);
    expect(host.textContent).toContain('0 de 10 visagens até o chefe');

    for (let kill = 0; kill < 10; kill += 1) {
      await act(async () => useGameStore.getState().debugHitEnemy(1));
    }
    await click('Chamar o chefe');
    expect(useGameStore.getState().combat.isBoss).toBe(true);
    expect(has('Chamar o chefe')).toBe(false);
    expect(host.textContent).toContain('s para o chefe escapar');
  });
});

describe('rostos dos encantados', () => {
  it('são os aprovados na capa, nas barras e na Fogueira, e o do Boitatá vem inteiro', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    // Comparado com o que o navegador monta a partir do desenho aprovado
    const getSize = (drawing: string) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.innerHTML = drawing;
      return svg.innerHTML.length;
    };
    const drawings = () => [...host.querySelectorAll('svg')].map((svg) => svg.innerHTML.length);
    expect(drawings()).toContain(getSize(getCoverFigure('saci')));

    await enterPlace('Fogueira');
    const saci = getSize(getCoverFigure('saci'));
    expect(drawings().filter((size) => size === saci)).toHaveLength(2); // na roda e na página
    expect(drawings()).toContain(getSize(getCoverFigure('caipora')));
    // Recortado do corpo, o rosto dele perdia o focinho: na roda entra o desenho só do rosto
    const face = getDrawing('rosto-boitata')?.inside ?? '';
    expect(face.length).toBeGreaterThan(100);
    expect(drawings()).toContain(getSize(face));
  });
});

describe('Fogueira', () => {
  it('fecha um pacto quando tudo está juntado e põe o encantado na comitiva', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(getStamp('Fogueira')).toBeNull();
    await enterPlace('Fogueira');
    await click('Caipora');
    expect(findButton('Fechar pacto').disabled).toBe(true);
    expect(host.textContent).toContain('Rastros: 0 de 3');
    await leavePlace();

    await act(async () =>
      useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } }),
    );
    expect(getStamp('Fogueira')).toBe('Pacto');
    await enterPlace('Fogueira'); // abre já em quem dá para trazer
    await click('Fechar pacto');

    expect(useGameStore.getState().party).toEqual(['saci', 'caipora']);
    expect(host.querySelector('[aria-label="Quem vai"]')?.textContent).toContain('Caipora');
    await leavePlace();
    expect(getStamp('Fogueira')).toBeNull();
    expect(host.querySelectorAll('[aria-label="Golpes da comitiva"] li')).toHaveLength(2);
  });

  it('junta na página de cada um a quadra, os números e o laço', async () => {
    useGameStore.getState().chooseStarter('saci');
    const saci = useGameStore.getState().roster.saci;

    if (saci === undefined) {
      throw new Error('O Saci deveria estar no elenco.');
    }

    // 80 Rastros de laço: nível 5 (Compadre), 5 de 30 rumo ao nível 6
    useGameStore.setState({ roster: { saci: { ...saci, bond: 80 } } });
    await mount();
    await enterPlace('Fogueira');
    expect(host.textContent).toContain('Num pé só, de vento e riso');
    expect(host.textContent).toContain('Rápido. O golpe atravessa.');
    expect(host.textContent).toContain('Vento, comum, nível 1');
    await click('Saber mais');
    const sheet = host.querySelector('[aria-label="Laço com Saci"]');

    expect(sheet?.textContent).toContain('Laço 5, Compadre');
    expect(sheet?.textContent).toContain('5 de 30 Rastros de laço para o nível 6.');
    expect(sheet?.textContent).toContain('+25% de dano para Saci');
    expect(sheet?.textContent).toContain('+3% de velocidade de ataque para toda a clareira');
    expect(sheet?.textContent).toContain('Próximo marco: Parente, no nível 10');
    expect(sheet?.textContent).toContain('Batizou meu redemoinho');
    expect(sheet?.textContent).not.toContain('Hoje o vento é da família');
    await click('Ver a quadra');
    expect(host.querySelector('[aria-label="Laço com Saci"]')).toBeNull();
  });

  it('cada página diz, em uma linha, como aquele encantado bate na expedição', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } });
    useGameStore.getState().sealPact('caipora');
    await mount();
    await enterPlace('Fogueira');

    const lines: string[] = [];
    for (const name of ['Saci', 'Caipora']) {
      await click(name);
      await click('Saber mais');
      const texts = [...host.querySelectorAll('article p')].map((line) => line.textContent ?? '');
      lines.push(...texts.filter((text) => text.startsWith('Na expedição: ')));
    }
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^Na expedição: Pé de vento\. \S/);
    expect(lines[1]).toMatch(/^Na expedição: Salto do caititu\. \S/);
  });

  it('tira e chama de volta um encantado, sem deixar a comitiva vazia', async () => {
    useGameStore.getState().chooseStarter('saci');
    useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } });
    useGameStore.getState().sealPact('caipora');
    await mount();
    await enterPlace('Fogueira');
    await click('Caipora');
    await click('Saber mais');
    expect(host.textContent).toContain('Faro de caça. +15% de chance de Rastro. Valendo agora.');
    await click('Saci');
    await click('Saber mais');
    expect(host.textContent).toContain('Dom: Ligeireza.');

    await click('Deixar em casa');
    expect(useGameStore.getState().party).toEqual(['caipora']);
    expect(host.querySelector('[aria-label="Quem ficou"]')?.textContent).toContain('Saci');
    expect(host.textContent).toContain(
      'Dom: Ligeireza. +10% de velocidade de ataque da comitiva. Vale quando está na comitiva.',
    );
    await click('Caipora');
    expect(findButton('Deixar em casa').disabled).toBe(true);

    await click('Saci');
    await click('Chamar para a comitiva');
    expect(useGameStore.getState().party).toEqual(['caipora', 'saci']);
  });
});

describe('sinergias na Fogueira', () => {
  // Nomes das sinergias que ela lista para quem começou com este encantado
  async function readSynergies(starterId: string): Promise<string[]> {
    useGameStore.getState().hardReset();
    useGameStore.getState().chooseStarter(starterId);
    await act(async () => root.render(<GameScreen key={starterId} />));
    await enterPlace('Fogueira');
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
      expect(host.querySelector('[aria-label="Sinergias de origem"]')).toBeNull();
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

describe('baú dos amuletos', () => {
  async function openChest(): Promise<void> {
    await enterPlace('Fogueira');
    await click('Abrir o baú');
  }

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

  it('mostra o baú vazio e chama na porta quando há amuleto para vestir', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await openChest();
    expect(host.textContent).toContain('O baú está vazio.');
    await leavePlace();
    expect(getStamp('Fogueira')).toBeNull();

    await giveKnownAmulet();
    expect(getStamp('Fogueira')).toBe('Vestir');
    await enterPlace('Fogueira'); // foi o amuleto que chamou: o baú já vem aberto
    expect(host.textContent).toContain('Ferradura');
    expect(host.textContent).toContain('Raro');
    expect(host.textContent).toContain('+5,2% de chance de crítico');
    expect(host.textContent).toContain('+12% de Patacas');
    expect(host.textContent).toContain('No baú: 1 de 20.');
  });

  it('com pacto pronto, a Fogueira abre nele, e não no baú', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await giveKnownAmulet();
    await act(async () =>
      useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } }),
    );
    expect(getStamp('Fogueira')).toBe('Pacto');
    await enterPlace('Fogueira');
    expect(host.querySelector('article h2')?.textContent).toBe('Caipora');
    expect(findButton('Fechar pacto').disabled).toBe(false);
    expect(host.textContent).not.toContain('Ferradura');
  });

  it('o foco do teclado não se perde quando o botão apertado some', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await giveKnownAmulet();
    const pressFocused = async (label: string) => {
      const button = findButton(label);
      button.focus();
      await act(async () => button.click());
      return document.activeElement?.textContent;
    };
    await enterPlace('Fogueira'); // abre no baú, com o foco em "Vestir em"
    expect(document.activeElement?.textContent).toBe('Vestir em Saci');
    expect(await pressFocused('Vestir em Saci')).toBe('Ver a comitiva');
    expect(await pressFocused('Ver a comitiva')).toBe('Abrir o baú dos amuletos');
    expect(await pressFocused('Abrir o baú')).toBe('Ver a comitiva');
    expect(await pressFocused('Guardar no baú')).toBe('Vestir em Saci');
  });

  // Três na mochila, do pior para o melhor, e a Caipora na comitiva
  async function giveThree(): Promise<void> {
    useGameStore.setState({ trails: { caipora: 3 }, inventory: { 'mel-silvestre': 5 } });
    useGameStore.getState().sealPact('caipora');
    const give = (id: string, rarity: string, value: number, level = 0) => ({
      [id]: {
        ...{ id, baseId: 'figa', rarity, foundAtStage: 1, level },
        bonuses: [{ stat: 'damage', value }],
      },
    });
    const amulets = {
      ...give('a1', 'comum', 0.2),
      ...give('a2', 'raro', 0.1),
      ...give('a3', 'raro', 0.3),
      ...give('a4', 'raro', 0.1, 2),
    };
    await act(async () => useGameStore.setState({ amulets: amulets as never }));
  }

  it('vestir continua na mesma pessoa e mostra o que ela vestiu', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await giveThree();
    await enterPlace('Fogueira');
    await click('Vestir em Saci');
    const wearer = () => host.querySelector('[aria-label="Quem veste"]');
    expect(wearer()?.querySelector('h3')?.textContent).toBe('Saci');
    expect(wearer()?.textContent).toContain('Figa de guiné');
    await click('Vestir em Saci');
    expect(Object.keys(useGameStore.getState().equipped)).toEqual(['saci']); // e ninguém mais
  });

  it('o baú diz quantos há, com os melhores primeiro, e avisa que rola', async () => {
    const setSize = (name: 'scrollHeight' | 'clientHeight', value: number) =>
      vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(value);
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await giveThree();
    await enterPlace('Fogueira');
    expect(host.textContent).toContain('4 guardados, os melhores primeiro');
    expect(host.textContent).not.toContain('Há mais embaixo'); // cabe tudo
    const rows = [...host.querySelectorAll('[aria-label="Amuletos guardados"] > li')];
    const words = rows.map(({ textContent }) => /(Raro|Comum).*?%/.exec(textContent ?? '')?.[0]);
    expect(words).toEqual([
      'Raro Entalhe 2 de 10+12%',
      'Raro Entalhe 0 de 10+30%',
      'Raro Entalhe 0 de 10+10%',
      'Comum Entalhe 0 de 5+20%',
    ]);
    await leavePlace();

    setSize('scrollHeight', 900);
    setSize('clientHeight', 300);
    await enterPlace('Fogueira');
    expect(findButton('Há mais embaixo')).toBeDefined();
    const list = host.querySelector('[aria-label="Amuletos guardados"]') as HTMLElement;
    list.scrollTop = 600; // chegou ao fim
    await act(async () => list.dispatchEvent(new Event('scroll')));
    expect(host.textContent).not.toContain('Há mais embaixo');
    vi.restoreAllMocks();
  });

  it('veste, tira e desmancha um amuleto', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await openChest();
    await giveKnownAmulet();

    await click('Vestir em Saci');
    expect(useGameStore.getState().equipped).toEqual({ saci: 'amuleto-1' });
    expect(host.textContent).toContain('O baú está vazio.');

    await click('Guardar no baú');
    expect(useGameStore.getState().equipped).toEqual({});

    await click('Desmanchar: +3 Cavacos');
    expect(useGameStore.getState().amulets).toEqual({});
    expect(useGameStore.getState().shavings).toBe(3);
    expect(host.textContent).toContain('3 Cavacos');
  });

  it('só deixa entalhar com Cavacos suficientes', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    await openChest();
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
    await openChest();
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
});

describe('Rebrota e juazeiro', () => {
  it('o juazeiro é só um broto até o primeiro muro', async () => {
    useGameStore.getState().chooseStarter('saci');
    await mount();
    expect(listPlaces()).not.toContain('Juazeiro');
    await act(async () => useGameStore.setState({ maxStage: 35 }));
    expect(listPlaces()).toContain('Juazeiro');
  });

  it('rebrota pelo Juazeiro, com confirmação e cerimônia', async () => {
    useGameStore.getState().chooseStarter('saci');
    await act(async () => useGameStore.setState({ maxStage: 40, stage: 39 }));
    await mount();
    expect(getStamp('Juazeiro')).toBe('Rebrotar');
    await enterPlace('Juazeiro');
    expect(host.textContent).toContain('+8 Raízes, se rebrotar agora');

    await click('Rebrotar', 'section[aria-label="Juazeiro"]');
    expect(getDialogTitle()).toBe('Rebrotar a clareira?');
    await click('Agora não');
    expect(useGameStore.getState().edition).toBe(1);

    await click('Rebrotar', 'section[aria-label="Juazeiro"]');
    await click('Rebrotar', '[role=dialog]');
    expect(useGameStore.getState().edition).toBe(2);
    expect(getDialogTitle()).toBe('A clareira rebrotou');
    expect(document.body.textContent).toContain('8 Raízes novas fincadas');

    await click('Começar a edição 2');
    expect(document.querySelector('[role=dialog]')).toBeNull();
    expect(host.textContent).toContain('Edição 2.');
    expect(host.textContent).toContain('8 Raízes fincadas');
  });

  it('com sobra de Raiz das Promessas, a confirmação diz que ela se perde', async () => {
    useGameStore.getState().chooseStarter('saci');
    await act(async () => useGameStore.setState({ maxStage: 40, expeditionRoots: 2.1 }));
    await mount();
    await enterPlace('Juazeiro');
    expect(host.textContent).toContain('+10 Raízes, se rebrotar agora');
    await click('Rebrotar', 'section[aria-label="Juazeiro"]');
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
    expect(getStamp('Juazeiro')).toBe('Fincar');
    await enterPlace('Juazeiro');
    expect(host.textContent).not.toContain('Comprar melhorias sozinho');

    const nodeButtons = [...host.querySelectorAll<HTMLButtonElement>('section li button')];
    const label = 'Fincar 8 Raízes em Mão ligeira';
    const autoBuyButton = nodeButtons.find((button) => button.textContent === label);
    await act(async () => autoBuyButton?.click());

    expect(useGameStore.getState().juazeiro).toEqual({ 'mao-ligeira': 1 });
    const checkbox = host.querySelector<HTMLInputElement>('input[type=checkbox]');
    expect(checkbox?.checked).toBe(true);
    await act(async () => checkbox?.click());
    expect(useGameStore.getState().autoBuy).toBe(false);
    expect(host.textContent).toContain('1Raiz livre');
  });
});
