/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/thingShapes.ts
 * O que faz: guarda o desenho das coisas do mapa que não são bicho: o toco e os prêmios em
 * cima dele, o pote da Botija, a faísca de brilho e o golpe de cada encantado. É só dado, na
 * mesma prancha de 120 por 120 de creatureShapes.ts, de onde vêm as ferramentas. Quem pinta é
 * drawIcon, em figurePainter.ts.
 *
 * Como ler um golpe: ele voa para a direita. O pintor gira o desenho para o lado do voo, menos
 * o caititu da Caipora, que só vira (de cabeça para baixo não se lê).
 *
 * Mapa:
 *   1. Tipos e ferramentas
 *   2. Toco, prêmios e Botija
 *   3. Golpes de cada encantado
 *   4. Registro
 */

import { circle, detail, ellipse, INK, limb, patch, scratch } from './creatureShapes';
import type { ShapePart } from './creatureShapes';

// =============================================================================
// =============================================================================
// T I P O S   E   F E R R A M E N T A S

export interface ThingShape {
  name: string; // dá nome ao carimbo: cada desenho tem o seu
  color: string; // a cor principal, para rastro, respingo e aro
  parts: readonly ShapePart[];
}

const CREAM = '#fff6e2';

// Estrela de "points" pontas, com a primeira para cima
function star(x: number, y: number, outer: number, inner: number, points: number): string {
  const corners = Array.from({ length: 2 * points }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (index / points) * Math.PI - Math.PI / 2;
    const [across, down] = [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
    return `${across.toFixed(1)} ${down.toFixed(1)}`;
  });
  return `M${corners.join(' L')} Z`;
}

// Um braço de vento que sai do meio e se curva, girado em graus. "size": de 0 a 1.
function windArm(turn: number, size: number): string {
  const angle = (turn * Math.PI) / 180;
  const corners = [[-14, -20], [0, -68], [66, -42], [44, -30], [24, 12]].map(([x = 0, y = 0]) => {
    const [side, up] = [x * size, y * size];
    const across = 60 + side * Math.cos(angle) - up * Math.sin(angle);
    const down = 60 + side * Math.sin(angle) + up * Math.cos(angle);
    return `${across.toFixed(1)} ${down.toFixed(1)}`;
  });
  return `M${corners[0]} Q${corners[1]} ${corners[2]} Q${corners[3]} ${corners[4]} Z`;
}

// O prêmio tem uma beira clara grossa, como figurinha: nada de perigo no mapa tem
function sticker(path: string, fill: string): ShapePart[] {
  return [{ path, fill: CREAM, line: { color: CREAM, width: 16 } }, patch(path, fill)];
}


// =============================================================================
// =============================================================================
// T O C O ,   P R Ê M I O S   E   B O T I J A

// Toco cortado, com raízes, musgo e os anéis da madeira em cima
export const STUMP_SHAPE: ThingShape = {
  name: 'toco',
  color: '#7a4f2c',
  parts: [
    patch(
      'M20 60 L22 94 Q6 100 2 113 L32 108 L50 117 L68 109 L92 117 L118 112 Q102 98 98 92 L100 60 Z',
      '#7a4f2c',
    ),
    scratch('M36 78 L35 100 M57 82 L58 108 M80 78 L79 98', '#54351a', 5),
    patch(ellipse(60, 60, 41, 18), '#ecca92'),
    scratch(`${ellipse(60, 60, 27, 11)} ${ellipse(60, 60, 12, 4.5)}`, '#b58747', 3.5),
    patch('M19 62 Q24 84 32 74 Q38 92 47 77 Q34 74 28 64 Z', '#6fae45'),
  ],
};

const HEART =
  'M60 106 C22 78 8 58 11 36 C15 12 46 8 60 33 C74 8 105 12 109 36 C112 58 98 78 60 106 Z';

// Cura: um coração com uma cruz clara
export const HEART_SHAPE: ThingShape = {
  name: 'premio-cura',
  color: '#ff5d7a',
  parts: [
    ...sticker(HEART, '#ff4f70'),
    detail(
      'M50 38 L70 38 L70 51 L83 51 L83 69 L70 69 L70 82 L50 82 L50 69 L37 69 L37 51 L50 51 Z',
      CREAM,
    ),
  ],
};

// Vida baixa: um coração partido numa placa de papel. O de cura é rosa, inteiro e com cruz.
export const LOW_LIFE_SHAPE: ThingShape = {
  name: 'vida-baixa',
  color: '#b3301a',
  parts: [
    patch(circle(60, 60, 54), CREAM),
    detail(
      'M60 100 C30 78 18 62 20 44 C22 24 50 22 60 42 C70 22 98 24 100 44 C102 62 90 78 60 100 Z',
      '#b3301a',
    ),
    scratch('M60 42 L51 58 L68 66 L56 84', CREAM, 7),
  ],
};

const STAR = star(60, 50, 50, 22, 5);
const RIBBONS = 'M44 74 L28 116 L43 108 L52 119 L62 82 Z M76 74 L92 116 L77 108 L68 119 L58 82 Z';

// Bênção: uma estrela com duas pontas de fita, como as fitas de promessa
export const BLESSING_SHAPE: ThingShape = {
  name: 'premio-bencao',
  color: '#ffd23f',
  parts: [
    { path: RIBBONS, fill: CREAM, line: { color: CREAM, width: 12 } },
    patch(RIBBONS, '#2f8fd6'),
    ...sticker(STAR, '#ffd23f'),
    detail(star(60, 50, 27, 13, 5), '#fff3b0'),
  ],
};

// A porteira de volta para a clareira: a mesma do lugar, de tinta com a beira de papel
const GATE =
  'M12 27 L25 21 L29 103 L14 103 Z M79 23 L91 27 L90 103 L77 103 Z ' +
  'M8 18 L95 15 L97 25 L10 29 Z M90 38 L112 27 L112 36 L91 48 Z ' +
  'M90 59 L112 50 L112 59 L91 68 Z M90 79 L112 73 L112 81 L91 89 Z ' +
  'M104 25 L110 24 L112 86 L106 86 Z';

export const GATE_SHAPE: ThingShape = {
  name: 'porteira',
  color: INK,
  parts: [
    ...sticker(GATE, INK),
    scratch('M20 40 L21 96 M85 38 L84 96 M20 23 L88 20', CREAM, 3.5),
  ],
};

// O pote da Botija, de barro, com o ouro transbordando
export const POT_SHAPE: ThingShape = {
  name: 'botija',
  color: '#ffd84d',
  parts: [
    patch('M28 34 Q30 8 46 16 Q54 -4 68 10 Q88 4 92 34 Z', '#ffd84d'),
    detail(`${circle(50, 24, 5)} ${circle(68, 19, 5)} ${circle(80, 28, 4)}`, '#fff6c4'),
    patch('M32 44 Q2 62 12 92 Q22 117 60 117 Q98 117 108 92 Q118 62 88 44 Z', '#c05a2a'),
    patch('M24 32 L96 32 L92 47 L28 47 Z', '#dd7f45'),
    detail('M30 62 Q20 76 28 94 Q36 100 36 92 Q30 78 40 62 Z', '#e59a62'),
    scratch('M22 80 L36 70 L48 80 L60 70 L72 80 L84 70 L98 80', '#ffd84d', 6),
  ],
};

// Faísca de quatro pontas: o brilho dos prêmios
export const SPARK_SHAPE: ThingShape = {
  name: 'faisca',
  color: '#ffe58a',
  parts: [
    detail('M60 0 Q66 54 120 60 Q66 66 60 120 Q54 66 0 60 Q54 54 60 0 Z', '#ffe58a'),
    detail('M60 28 Q63 57 92 60 Q63 63 60 92 Q57 63 28 60 Q57 57 60 28 Z', '#ffffff'),
  ],
};


// =============================================================================
// =============================================================================
// G O L P E S   D E   C A D A   E N C A N T A D O

// Saci: um redemoinho pequeno, de três braços de vento. Gira enquanto voa.
const SACI_SHOT: ThingShape = {
  name: 'golpe-saci',
  color: '#ff6a55',
  parts: [
    ...[0, 120, 240].map((turn) => patch(windArm(turn, 1), '#f6fffd')),
    detail(circle(60, 60, 25), '#f6fffd'),
    ...[0, 120, 240].map((turn) => detail(windArm(turn, 0.62), '#ff5a44')),
    detail(circle(60, 60, 8), '#f6fffd'),
  ],
};

// Curupira: um rastro de pé que risca o ar, em meia-lua. O de trás é o mesmo, menor.
const CURUPIRA_SHOT: ThingShape = {
  name: 'golpe-curupira',
  color: '#ff9a2e',
  parts: [
    patch('M34 4 Q112 18 112 60 Q112 102 34 116 Q72 92 72 60 Q72 28 34 4 Z', '#ff8a1c'),
    detail('M66 20 Q102 34 102 60 Q102 86 66 100 Q86 82 86 60 Q86 38 66 20 Z', '#ffe08a'),
  ],
};

// Iara: uma gota, com a ponta para trás
const IARA_SHOT: ThingShape = {
  name: 'golpe-iara',
  color: '#4fe0d2',
  parts: [
    patch('M2 60 Q44 26 76 22 Q114 24 115 60 Q114 96 76 98 Q44 94 2 60 Z', '#28c4d6'),
    detail('M62 36 Q88 28 100 46 Q84 40 66 48 Z', '#e8fffb'),
    detail(circle(92, 74, 6), '#a6f4ee'),
  ],
};

// Caipora: o caititu dela, a galope, de coleira clara e crina verde
export const CAITITU_SHAPE: ThingShape = {
  name: 'golpe-caipora',
  color: '#c6f25a',
  parts: [
    limb('M30 84 L14 106 M44 88 L40 110 M76 88 L90 108 M88 82 L108 98', '#3f2d22', 11),
    patch(
      'M8 58 Q12 32 46 30 L76 30 Q94 30 100 44 L120 60 L116 76 L96 80 Q86 94 60 94 Q14 94 8 58 Z',
      '#8a6248',
    ),
    detail('M74 32 Q90 40 84 62 Q82 80 74 92 L60 93 Q72 70 62 32 Z', '#f2e6bd'),
    patch('M20 42 L22 14 L36 28 L46 8 L56 26 L70 10 L76 32 Q44 26 20 42 Z', '#a9e03e'),
    detail(circle(98, 54, 6), CREAM),
    detail(circle(100, 54, 3.4), INK),
  ],
};

// Boitatá: uma bola de fogo de cauda comprida
const BOITATA_SHOT: ThingShape = {
  name: 'golpe-boitata',
  color: '#ffb52e',
  parts: [
    patch(
      'M0 44 L34 44 L16 22 L62 24 Q116 20 116 60 Q116 100 62 96 L16 98 L34 76 L0 78 L20 60 Z',
      '#f2541b',
    ),
    detail('M34 52 L54 40 Q102 34 102 60 Q102 86 54 80 L34 70 L46 60 Z', '#ffc02e'),
    detail(circle(80, 60, 15), '#fff8d0'),
  ],
};


// =============================================================================
// =============================================================================
// R E G I S T R O

const SHOT_SHAPES: Record<string, ThingShape> = {
  saci: SACI_SHOT,
  curupira: CURUPIRA_SHOT,
  iara: IARA_SHOT,
  caipora: CAITITU_SHAPE,
  boitata: BOITATA_SHOT,
};

// O golpe de um encantado, ou null para quem ainda não tem desenho (vira a bola de sempre)
export function getShotShape(encantadoId: string): ThingShape | null {
  return SHOT_SHAPES[encantadoId] ?? null;
}
