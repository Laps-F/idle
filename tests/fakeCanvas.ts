/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/fakeCanvas.ts
 * O que faz: um contexto de canvas de mentira para os testes de desenho. Aceita
 * qualquer chamada e guarda os textos escritos, os círculos (com a cor de cada um), as
 * formas, as linhas e as áreas de lados retos, e a ordem em que cada coisa foi desenhada
 * (o que vem depois fica por cima), para o teste conferir o que o mapa mostra
 * (src/components/expedition/mapRenderer.ts).
 *
 * As formas (src/components/expedition/creatureShapes.ts) usam Path2D, que não existe
 * fora do navegador. O teste que quer vê-las põe FakePath2D no lugar (vi.stubGlobal).
 * Sem ele, o mapa desenha os blocos coloridos.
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

// Um círculo, ou parte dele, já pintado ou riscado: com a cor e quanto da volta ele dá (de 0 a 1)
export interface PaintedCircle extends DrawnCircle {
  kind: 'fill' | 'stroke';
  color: string;
  turn: number;
}

// Um desenho qualquer: canto do bloco, centro do círculo, ponto do texto ou, na forma, o zero
// do contexto na hora de pintar (o pé da figura), em pixels
export interface DrawnStep {
  kind: 'text' | 'circle' | 'rect' | 'shape' | 'area' | 'image';
  x: number;
  y: number;
  color?: string; // só do bloco e da área
  path?: string; // só da forma
}

// Um caminho de retas (moveTo e lineTo) pintado ou riscado, em pixels
export interface DrawnPath {
  points: { x: number; y: number }[];
  color: string;
}

// O que foi desenhado desde que o contexto nasceu
export interface CanvasRecord {
  texts: string[];
  circles: DrawnCircle[];
  steps: DrawnStep[]; // tudo, na ordem em que foi desenhado
  shapes: DrawnShape[]; // as manchas com caminho próprio (Path2D)
  images: unknown[]; // o que drawImage recebeu: imagem de arquivo ou camada de fora
  areas: DrawnPath[]; // áreas de lados retos pintadas (as faixas de perigo no chão)
  painted: PaintedCircle[]; // os círculos que ganharam cor, na ordem
  lines: DrawnPath[]; // linhas retas riscadas (investida, marca da Neblina, setas)
}

// Uma mancha pintada com Path2D: o caminho, a cor, o pé da figura em pixels e a escala (quantos
// pixels vale uma unidade da prancha de 120)
export interface DrawnShape {
  path: string;
  color: string;
  x: number;
  y: number;
  scale: number;
  alpha: number;
}

// Path2D de mentira: só guarda o caminho
export class FakePath2D {
  readonly path: string;

  constructor(path: string) {
    this.path = path;
  }
}

const LETTER_WIDTH_PX = 6; // largura de mentira de cada letra, perto da fonte de 11 px do mapa

/**
 * Contexto 2D que não desenha nada e anota textos, círculos e blocos.
 *
 * @returns O contexto, para passar a quem desenha, e o registro, que cresce a cada chamada.
 */
export function createFakeCanvas(): { context: CanvasRenderingContext2D; record: CanvasRecord } {
  const record: CanvasRecord = {
    texts: [],
    circles: [],
    steps: [],
    shapes: [],
    images: [],
    areas: [],
    painted: [],
    lines: [],
  };
  let points: DrawnPath['points'] = []; // o caminho de retas aberto agora
  let arcs: (DrawnCircle & { turn: number })[] = []; // os círculos do caminho aberto agora
  let scale: number | null = null; // só conta o primeiro scale de cada save
  let origin = { x: 0, y: 0 }; // o zero do contexto. Só conta o primeiro translate de cada save.
  let isMoved = false;
  const target: Record<string, unknown> = {
    fillText: (text: string, x: number, y: number) => {
      record.texts.push(text);
      record.steps.push({ kind: 'text', x, y });
    },
    arc: (x: number, y: number, radius: number, start = 0, end = 2 * Math.PI) => {
      arcs.push({ x, y, radius, turn: (end - start) / (2 * Math.PI) });
      record.circles.push({ x, y, radius });
      record.steps.push({ kind: 'circle', x, y });
    },
    fillRect: (x: number, y: number) => {
      record.steps.push({ kind: 'rect', x, y, color: String(target.fillStyle) });
    },
    drawImage: (image: unknown, x: number, y: number) => {
      record.images.push(image);
      record.steps.push({ kind: 'image', x, y });
    },
    beginPath: () => {
      points = [];
      arcs = [];
    },
    moveTo: (x: number, y: number) => {
      points.push({ x, y });
    },
    lineTo: (x: number, y: number) => {
      points.push({ x, y });
    },
    stroke: () => {
      const color = String(target.strokeStyle);
      record.painted.push(...arcs.map((arc) => ({ ...arc, kind: 'stroke' as const, color })));
      if (points.length > 0) {
        record.lines.push({ points, color: String(target.strokeStyle) });
      }
    },
    save: () => {
      origin = { x: 0, y: 0 };
      isMoved = false;
      scale = null;
    },
    scale: (x: number) => {
      scale ??= x;
    },
    translate: (x: number, y: number) => {
      origin = isMoved ? origin : { x, y };
      isMoved = true;
    },
    fill: (path?: unknown) => {
      if (path instanceof FakePath2D) {
        const color = String(target.fillStyle);
        const alpha = Number(target.globalAlpha ?? 1);
        record.shapes.push({ path: path.path, color, ...origin, scale: scale ?? 1, alpha });
        record.steps.push({ kind: 'shape', ...origin, path: path.path });
      } else if (path === undefined && arcs.length > 0) {
        const color = String(target.fillStyle);
        record.painted.push(...arcs.map((arc) => ({ ...arc, kind: 'fill' as const, color })));
      } else if (path === undefined && points[0] !== undefined) {
        const color = String(target.fillStyle);
        record.areas.push({ points, color });
        record.steps.push({ kind: 'area', ...points[0], color });
      }
    },
    createRadialGradient: () => ({ addColorStop: () => undefined }),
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
