/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/fakeCanvas.ts
 * O que faz: um contexto de canvas de mentira para os testes de desenho. Aceita
 * qualquer chamada e guarda os textos escritos, os círculos e a ordem em que
 * cada coisa foi desenhada (o que vem depois fica por cima), para o teste
 * conferir o que o mapa mostra (src/components/expedition/mapRenderer.ts).
 */

// =============================================================================
// =============================================================================
// C A N V A S   D E   M E N T I R A

// Um círculo desenhado: centro e raio, em pixels do canvas
export interface DrawnCircle {
  x: number;
  y: number;
  radius: number;
}

// Um desenho qualquer: canto do bloco, centro do círculo ou ponto do texto, em pixels
export interface DrawnStep {
  kind: 'text' | 'circle' | 'rect';
  x: number;
  y: number;
}

// O que foi desenhado desde que o contexto nasceu
export interface CanvasRecord {
  texts: string[];
  circles: DrawnCircle[];
  steps: DrawnStep[]; // tudo, na ordem em que foi desenhado
}

const LETTER_WIDTH_PX = 6; // largura de mentira de cada letra, perto da fonte de 11 px do mapa

/**
 * Contexto 2D que não desenha nada e anota textos, círculos e blocos.
 *
 * @returns O contexto, para passar a quem desenha, e o registro, que cresce a cada chamada.
 */
export function createFakeCanvas(): { context: CanvasRenderingContext2D; record: CanvasRecord } {
  const record: CanvasRecord = { texts: [], circles: [], steps: [] };
  const target: Record<string, unknown> = {
    fillText: (text: string, x: number, y: number) => {
      record.texts.push(text);
      record.steps.push({ kind: 'text', x, y });
    },
    arc: (x: number, y: number, radius: number) => {
      record.circles.push({ x, y, radius });
      record.steps.push({ kind: 'circle', x, y });
    },
    fillRect: (x: number, y: number) => record.steps.push({ kind: 'rect', x, y }),
    measureText: (text: string) => ({ width: text.length * LETTER_WIDTH_PX }),
  };
  const context = new Proxy(target, {
    get: (object, key: string) => (key in object ? object[key] : () => undefined),
    set: (object, key: string, value: unknown) => {
      object[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;

  return { context, record };
}
