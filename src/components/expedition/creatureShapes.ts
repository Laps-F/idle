/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/creatureShapes.ts
 * O que faz: guarda o desenho de cada encantado e de cada visagem no mapa da
 * expedição. É só dado: quem pinta é figurePainter.ts, e quem decide para que
 * lado olham e quando balançam é figureMotion.ts.
 *
 * Como ler um desenho:
 *   - A prancha tem 120 por 120, como a das xilogravuras da clareira
 *     (src/components/art/figures.tsx), e as figuras seguem as mesmas poses. Aqui
 *     elas têm cor, cabeça maior e menos traço, para se lerem com 50 pixels.
 *   - Toda figura olha para a direita. O pintor vira a figura para a esquerda.
 *   - Uma figura é uma lista de partes, da de trás para a da frente. Cada parte é um
 *     caminho no formato do SVG, com uma mancha (fill), um traço (line) ou os dois.
 *   - Em volta da figura inteira vai um contorno escuro. Parte com isDetail fica fora
 *     dele (olhos, brilhos, riscos).
 *   - "poses": uma ou duas. Com duas, elas se alternam a cada passo.
 *   - "motion": como a figura anda. hop é a altura do pulo e sway, a inclinação para os
 *     lados (em graus). squash é quanto ela achata. Quem flutua se mexe também parada.
 *
 * Para acrescentar uma figura: crie o desenho e registre o id em CREATURE_SHAPES. O id
 * é o do encantado ou da visagem em src/data. Id sem desenho recebe a sombra com "?".
 *
 * O que não é bicho (toco, prêmio, pote, golpes) fica em thingShapes.ts, com as mesmas
 * ferramentas.
 *
 * Mapa:
 *   1. Tipos e ferramentas de desenho
 *   2. Encantados
 *   3. Visagens e o Corpo-Seco
 *   4. A Mula sem cabeça, que só atravessa o mapa
 *   5. Pegada e chama
 *   6. Registro
 */

import { cutBetween, toCutPath } from './groundCuts';

// =============================================================================
// =============================================================================
// T I P O S   E   F E R R A M E N T A S   D E   D E S E N H O

// Lado da prancha onde toda figura é desenhada
export const SHAPE_BOARD = 120;

// Um pedaço da figura
export interface ShapePart {
  path: string; // caminho no formato do SVG
  fill?: string; // cor da mancha
  line?: { color: string; width: number }; // traço por cima da mancha
  isDetail?: boolean; // não entra no contorno escuro de fora
}

// Como a figura se mexe
export interface ShapeMotion {
  hop: number; // altura do pulo a cada passo, em unidades da prancha
  sway: number; // inclinação para os lados, em graus
  squash: number; // quanto achata e estica, de 0 a 1
  isFloating: boolean; // mexe-se também parada
}

export interface CreatureShape {
  poses: readonly (readonly ShapePart[])[]; // uma, ou duas que se alternam a cada passo
  motion: ShapeMotion;
  // Talhos de quem está quase caindo (toCutPath). Nunca no rosto, e nunca em encantado.
  wounds?: readonly string[];
}

export const INK = '#1b1612';
const EYE_WHITE = '#fbf6e6';
const WOUND_WIDTH = 10; // na prancha: no mapa, uns 4 pixels

// Mancha com um risco escuro fino em volta, que separa uma parte da outra
export function patch(path: string, fill: string): ShapePart {
  return { path, fill, line: { color: INK, width: 3 } };
}

// Mancha sem risco e fora do contorno: brilho, olho, sombra
export function detail(path: string, fill: string): ShapePart {
  return { path, fill, isDetail: true };
}

// Traço grosso que faz parte do corpo (entra no contorno)
export function limb(path: string, color: string, width: number): ShapePart {
  return { path, line: { color, width } };
}

// Risco fino por cima da figura, fora do contorno
export function scratch(path: string, color: string, width: number): ShapePart {
  return { path, line: { color, width }, isDetail: true };
}

export function ellipse(x: number, y: number, radiusX: number, radiusY: number): string {
  const side = `${radiusX} ${radiusY} 0 1 0`;
  return `M${x - radiusX} ${y} a${side} ${2 * radiusX} 0 a${side} ${-2 * radiusX} 0 Z`;
}

export function circle(x: number, y: number, radius: number): string {
  return ellipse(x, y, radius, radius);
}

// Talhos de baixo para cima: de onde a goiva entra, na beira do corpo, até onde a ponta morre
function openWounds(cuts: readonly (readonly [number, number, number, number])[]): string[] {
  return cuts.map(([fromX, fromY, toX, toY]) =>
    toCutPath(cutBetween({ x: fromX, y: fromY }, { x: toX, y: toY }, WOUND_WIDTH, 1.5)),
  );
}

// Dois olhos claros com a pupila puxada para a direita, o lado para onde a figura olha
function eyes(leftX: number, rightX: number, y: number, radius: number): ShapePart[] {
  const pupil = radius * 0.55;
  return [leftX, rightX].flatMap((x) => [
    detail(circle(x, y, radius), EYE_WHITE),
    detail(circle(x + radius * 0.35, y + radius * 0.1, pupil), INK),
  ]);
}


// =============================================================================
// =============================================================================
// E N C A N T A D O S

// Saci: gorro vermelho de ponta caída, uma perna só e o redemoinho em volta do pé
const SACI_SKIN = '#7a4c2c';
const SACI_RED = '#d8321f';
const SACI: CreatureShape = {
  motion: { hop: 14, sway: 7, squash: 0.06, isFloating: false },
  poses: [
    [
      limb('M18 98 C36 86 88 86 104 97 C110 106 84 116 34 111', '#e3f1ee', 7),
      patch('M54 80 L68 80 L67 101 L85 105 L85 115 L54 115 Z', SACI_SKIN),
      patch('M46 56 L24 72 L31 81 L52 68 Z', SACI_SKIN),
      patch('M74 56 L99 45 L103 55 L78 70 Z', SACI_SKIN),
      patch('M44 52 L78 52 L79 72 L43 72 Z', SACI_SKIN),
      patch('M42 69 L80 69 L78 87 L46 87 Z', SACI_RED),
      patch(circle(62, 37, 22), SACI_SKIN),
      patch('M37 32 Q20 32 6 48 Q4 16 40 8 Q74 -2 86 30 Q62 18 37 32 Z', SACI_RED),
      scratch('M41 29 Q62 18 82 27', '#9c1d10', 4),
      ...eyes(63, 77, 38, 5.5),
      scratch('M63 49 Q70 54 77 48', INK, 3.5),
    ],
  ],
};

// Curupira: cabelo de fogo e os pés virados para trás
const CURUPIRA_SKIN = '#b87443';
const CURUPIRA: CreatureShape = {
  motion: { hop: 5, sway: 6, squash: 0.03, isFloating: false },
  poses: [
    [
      patch(
        'M30 48 L12 34 L29 33 L20 11 L41 21 L48 -2 L62 17 L79 1 L83 21 L103 15 L90 48 Z',
        '#f2641d',
      ),
      detail('M38 42 L29 28 L46 33 L50 13 L62 29 L75 13 L77 33 L90 27 L83 42 Z', '#ffc83d'),
      patch('M46 84 L58 84 L58 115 L24 115 Q16 103 34 102 L46 101 Z', CURUPIRA_SKIN),
      patch('M76 84 L88 84 L90 115 L64 115 Q58 103 70 102 L77 101 Z', CURUPIRA_SKIN),
      scratch('M29 107 L29 114 M36 106 L36 114 M69 107 L69 114', INK, 2.5),
      patch('M46 64 L22 74 L28 84 L52 76 Z', CURUPIRA_SKIN),
      patch('M80 64 L104 74 L98 84 L76 76 Z', CURUPIRA_SKIN),
      patch('M46 60 L82 60 L84 80 L45 80 Z', CURUPIRA_SKIN),
      patch('M42 76 L87 76 L90 95 L77 88 L66 97 L54 88 L40 95 Z', '#3f7f3a'),
      patch(circle(63, 46, 20), CURUPIRA_SKIN),
      ...eyes(64, 78, 45, 5.5),
      scratch('M64 56 L77 56', INK, 3.5),
    ],
  ],
};

// Iara: cabelo comprido, cauda de peixe e a água em volta
const IARA_SKIN = '#a9693d';
const IARA_TAIL = '#25b3a4';
const IARA: CreatureShape = {
  motion: { hop: 2, sway: 8, squash: 0.03, isFloating: true },
  poses: [
    [
      limb('M14 110 Q30 100 46 110 T78 110 T108 110', '#cdeefb', 7),
      patch('M36 36 Q28 2 62 4 Q92 6 88 36 L84 52 L46 58 Q48 82 30 92 Q18 66 36 36 Z', '#22304a'),
      patch(
        'M46 76 L80 76 Q88 98 66 106 Q44 112 32 98 L14 112 L12 82 L34 88 Q48 94 46 76 Z',
        IARA_TAIL,
      ),
      patch('M50 58 L34 74 L41 82 L56 70 Z', IARA_SKIN),
      patch('M76 58 L98 50 L102 60 L79 71 Z', IARA_SKIN),
      patch('M50 54 L78 54 L80 80 L46 80 Z', IARA_SKIN),
      patch('M48 60 L79 60 L79 70 L48 70 Z', IARA_TAIL),
      patch(circle(63, 34, 19), IARA_SKIN),
      patch('M42 38 Q42 10 66 12 Q82 14 83 30 Q64 20 56 32 Q50 42 42 38 Z', '#22304a'),
      patch(circle(46, 20, 8), '#ffd84d'),
      ...eyes(63, 76, 37, 5),
      scratch('M64 46 Q70 50 76 46', INK, 3),
      scratch('M52 90 Q62 96 74 90 M44 100 Q54 104 64 99', '#a4f1e2', 4),
    ],
  ],
};

// Caipora: montada no caititu, o porco-do-mato de coleira clara, com a lança na mão
const CAITITU = '#6d5341';
const CAIPORA_SKIN = '#a3622f';

// O caititu e quem monta. "legs" são as quatro patas da pose.
function createCaipora(legs: string): ShapePart[] {
  return [
    patch(legs, '#4c382b'),
    limb('M84 6 L90 78', '#8a5a2b', 6),
    patch('M78 12 L84 -6 L91 11 Z', '#e8e2d0'),
    patch(
      'M12 84 Q14 60 46 62 L78 62 Q92 62 98 70 L118 82 L116 92 L98 96 Q90 104 70 104 L34 ' +
        '104 Q12 104 12 84 Z',
      CAITITU,
    ),
    detail('M80 63 Q92 66 88 80 Q86 94 78 103 L68 103 Q78 86 72 63 Z', '#e6d5ab'),
    patch('M88 66 L94 54 L101 70 Z', CAITITU),
    detail(circle(102, 77, 4), EYE_WHITE),
    detail(circle(103, 77, 2.2), INK),
    scratch('M22 72 L18 62 M34 66 L31 56', '#3a2b20', 5),
    patch('M42 48 L62 48 L68 78 Q52 84 38 78 Z', CAIPORA_SKIN),
    patch('M58 52 L84 46 L87 55 L62 65 Z', CAIPORA_SKIN),
    patch('M32 34 Q26 10 52 8 Q76 8 73 34 L66 46 L36 48 Z', '#2f2018'),
    patch(circle(55, 32, 15), CAIPORA_SKIN),
    patch('M34 24 L28 8 L42 14 L48 -2 L57 12 L70 0 L70 22 Q52 12 34 24 Z', '#8fce3e'),
    ...eyes(55, 66, 32, 4.5),
  ];
}

const CAIPORA: CreatureShape = {
  motion: { hop: 5, sway: 4, squash: 0.02, isFloating: false },
  poses: [
    createCaipora(
      'M20 94 L32 94 L30 116 L19 116 Z M38 96 L49 96 L48 116 L38 116 Z M68 96 L79 96 L79 ' +
        '116 L69 116 Z M86 94 L97 94 L97 116 L87 116 Z',
    ),
    createCaipora(
      'M20 94 L32 94 L22 115 L10 111 Z M38 96 L49 96 L59 112 L49 117 Z M68 96 L79 96 L70 ' +
        '116 L59 112 Z M86 94 L97 94 L108 111 L98 117 Z',
    ),
  ],
};

// Boitatá: cobra de fogo, corpo em curvas, labaredas nas costas e olhos acesos
function createBoitata(body: string, flames: string): ShapePart[] {
  return [
    patch(flames, '#ff9a1f'),
    limb(body, '#e2481a', 24),
    scratch(body, '#ffb52e', 11),
    patch('M72 44 L48 40 L62 30 L42 16 L66 17 L59 0 L82 9 L93 -4 L102 20 Z', '#ff9a1f'),
    detail('M74 36 L60 34 L69 28 L56 20 L72 21 L69 8 L84 16 L91 7 L96 24 Z', '#ffe27a'),
    limb('M110 50 L121 55 M110 50 L120 44', '#ffe27a', 4),
    patch('M68 36 Q68 17 92 18 Q115 21 115 43 Q113 59 92 59 Q68 59 68 36 Z', '#e2481a'),
    detail('M76 46 Q90 59 111 47 Q105 57 92 57 Q80 57 76 46 Z', '#ffb52e'),
    detail(circle(86, 36, 7.5), '#fff6b8'),
    detail(circle(103, 37, 7.5), '#fff6b8'),
    detail(circle(89, 37, 3.6), INK),
    detail(circle(106, 38, 3.6), INK),
  ];
}

const BOITATA: CreatureShape = {
  motion: { hop: 2, sway: 3, squash: 0.03, isFloating: true },
  poses: [
    createBoitata(
      'M16 92 Q30 70 44 92 T76 92 Q93 74 80 50',
      'M18 104 L-4 100 L8 90 L-4 78 L18 80 L22 58 L36 80 Z M46 92 L60 62 L70 92 Z',
    ),
    createBoitata(
      'M16 98 Q30 112 46 94 T74 96 Q95 82 80 50',
      'M18 110 L-4 108 L8 97 L-2 84 L20 86 L30 68 L38 92 Z M44 92 L52 62 L68 88 Z',
    ),
  ],
};


// =============================================================================
// =============================================================================
// V I S A G E N S   E   O   C O R P O - S E C O

// Visagem da Neblina: um lençol de névoa com olhos vazios. Não tem pés: flutua.
const VISAGEM_DA_NEBLINA: CreatureShape = {
  motion: { hop: 5, sway: 4, squash: 0.04, isFloating: true },
  wounds: openWounds([
    [38, 115, 40, 86],
    [60, 115, 56, 92],
    [83, 115, 86, 84],
    [12, 104, 32, 86],
    [108, 105, 93, 86],
  ]),
  poses: [
    [
      patch(
        'M60 8 C88 8 100 32 98 58 C97 78 102 92 114 104 C100 102 90 104 84 114 ' +
          'C76 104 68 104 60 114 C52 104 44 104 36 114 C30 104 20 102 6 104 ' +
          'C18 92 23 78 22 58 C20 32 32 8 60 8 Z',
        '#dfeaff',
      ),
      detail(
        'M30 56 C28 34 38 18 54 14 C42 30 38 60 44 100 C36 96 30 98 22 100 C30 86 32 72 ' +
          '30 56 Z',
        '#b4c8ee',
      ),
      detail(ellipse(56, 46, 8, 13), INK),
      detail(ellipse(82, 46, 8, 13), INK),
      detail(ellipse(70, 74, 7, 10), INK),
    ],
  ],
};

// Vulto da Capoeira: sombra encurvada para a frente, de braços compridos e olhos em fresta
const VULTO_DA_CAPOEIRA: CreatureShape = {
  motion: { hop: 3, sway: 7, squash: 0.03, isFloating: false },
  wounds: openWounds([
    [32, 117, 40, 80],
    [52, 118, 55, 78],
    [73, 118, 71, 76],
    [103, 114, 86, 88],
    [8, 104, 34, 78],
  ]),
  poses: [
    [
      patch('M36 56 L8 88 L4 108 L15 101 L19 112 L27 99 L50 78 Z', '#33234a'),
      patch(
        'M66 14 C88 8 106 24 104 46 C104 58 96 66 88 70 C94 84 96 100 94 116 L20 116 ' +
          'C16 86 22 58 40 44 C44 28 52 18 66 14 Z',
        '#43305f',
      ),
      patch('M76 66 L104 84 L116 104 L104 103 L103 114 L92 105 L66 86 Z', '#33234a'),
      detail('M44 50 C32 64 28 88 30 112 L40 112 C38 88 42 68 54 52 Z', '#6a4f91'),
      detail('M66 34 L82 42 L67 47 Z', '#ffd23f'),
      detail('M102 36 L89 43 L100 48 Z', '#ffd23f'),
      scratch('M72 57 L79 60 L85 56 L92 59', '#ffd23f', 3.5),
    ],
  ],
};

// Assombro do Brejo: um monte de lama que sobe da água, com taboas nas costas
const ASSOMBRO_DO_BREJO: CreatureShape = {
  motion: { hop: 0, sway: 2, squash: 0.09, isFloating: true },
  wounds: openWounds([
    [14, 113, 27, 86],
    [36, 114, 39, 92],
    [58, 114, 60, 99],
    [86, 114, 84, 99],
    [113, 110, 99, 86],
  ]),
  poses: [
    [
      limb('M26 70 L18 26 M42 56 L40 18', '#7f9a3c', 6),
      patch(ellipse(17, 20, 6, 14), '#8a4b22'),
      patch(ellipse(40, 12, 6, 13), '#8a4b22'),
      patch(
        'M4 112 C2 98 14 94 16 82 C20 52 40 38 64 38 C92 38 108 60 108 84 C108 94 118 98 116 112 Z',
        '#6b4423',
      ),
      detail('M26 84 C28 62 44 48 62 46 C48 58 42 72 42 90 C38 98 28 96 26 84 Z', '#96683a'),
      detail('M8 108 Q24 98 40 106 T76 106 T112 108 L114 112 L6 112 Z', '#4a2d15'),
      ...eyes(66, 92, 66, 11),
      scratch('M60 90 Q70 82 79 90 T98 89', INK, 5),
    ],
  ],
};

// Corpo-Seco: o morto que a terra não quis, só osso e couro, com as garras para a frente
const BONE = '#dccba0';
const CORPO_SECO: CreatureShape = {
  motion: { hop: 2, sway: 5, squash: 0.02, isFloating: false },
  poses: [
    [
      limb('M46 88 L38 102 L42 116 M70 88 L80 102 L76 116', BONE, 9),
      limb('M44 58 L18 52 L22 24 M22 26 L8 16 M22 26 L22 6 M22 26 L38 12', BONE, 7),
      limb('M76 60 L94 74 L114 62 M112 63 L121 49 M112 63 L124 63 M112 63 L121 76', BONE, 7),
      patch('M34 54 Q58 44 84 54 L72 94 L46 94 Z', '#7d5a38'),
      scratch('M42 62 L79 62 M45 73 L76 73 M48 84 L73 84 M60 54 L60 92', BONE, 5),
      patch('M38 28 Q36 3 64 3 Q92 3 92 28 Q92 38 84 43 L82 54 L54 54 L51 43 Q39 39 38 28 Z', BONE),
      detail('M51 20 L70 26 L66 35 L54 34 Z', INK),
      detail('M88 20 L75 26 L78 35 L86 34 Z', INK),
      detail(circle(63, 29, 3), '#ff5a3c'),
      detail(circle(82, 29, 3), '#ff5a3c'),
      detail('M72 34 L68 40 L75 40 Z', INK),
      scratch('M56 47 L81 47 M62 44 L62 51 M68 44 L68 51 M74 44 L74 51', INK, 2.5),
    ],
  ],
};

// Sombra com "?", para um id que ainda não tem desenho
const UNKNOWN_CREATURE: CreatureShape = {
  motion: { hop: 3, sway: 4, squash: 0.03, isFloating: false },
  poses: [
    [
      patch(
        'M60 8 C90 8 106 32 106 62 C106 92 88 114 60 114 C32 114 14 92 14 62 C14 32 30 8 ' +
          '60 8 Z',
        '#8a8378',
      ),
      scratch('M44 46 Q44 28 60 28 Q78 28 78 46 Q78 58 62 64 L62 74', EYE_WHITE, 9),
      detail(circle(62, 92, 6), EYE_WHITE),
    ],
  ],
};


// =============================================================================
// =============================================================================
// A   M U L A   S E M   C A B E Ç A

const MULE_COAT = '#5f3b28';
const MULE_HOOF = '#dfe6ea';

// A Mula a galope: do pescoço cortado sai fogo, e os cascos são de prata. "legs" são as quatro
// patas da pose, e "hooves", a ponta de cada uma.
function createMule(legs: string, hooves: [number, number][]): ShapePart[] {
  return [
    patch('M26 54 Q4 44 -6 62 Q-12 78 -2 90 Q0 72 28 70 Z', '#2b1a12'),
    limb(legs, MULE_COAT, 10),
    ...hooves.map(([x, y]) => patch(circle(x, y, 6.5), MULE_HOOF)),
    patch('M20 60 Q24 42 52 46 L80 42 Q98 42 98 58 L94 76 Q70 86 40 82 Q20 80 20 60 Z', MULE_COAT),
    detail('M28 58 Q34 50 54 52 L78 50 Q58 58 30 66 Z', '#8a5a3c'),
    patch('M70 50 L84 20 L104 26 L99 60 Z', MULE_COAT),
    patch('M72 54 L56 42 L69 38 L58 24 L76 26 L84 18 L82 40 Z', '#ff7a1a'),
    patch(
      'M80 28 L58 18 L74 10 L60 -8 L84 -2 L86 -17 L100 -4 L116 -15 L113 4 L127 8 L108 32 Z',
      '#ff7a1a',
    ),
    detail('M86 26 L72 16 L84 11 L76 0 L92 5 L95 -6 L103 5 L112 -2 L110 12 L118 13 L104 28 Z', '#ffd84d'),
    detail('M91 25 L86 15 L95 13 L98 4 L104 14 L109 15 L101 27 Z', '#fff6d0'),
  ];
}

export const MULE_SHAPE: CreatureShape = {
  motion: { hop: 9, sway: 6, squash: 0.03, isFloating: false },
  poses: [
    createMule('M86 72 L104 84 L120 78 M78 76 L92 94 L110 98 M34 72 L16 88 L0 84 M42 78 L28 98 L10 104', [
      [120, 78],
      [110, 98],
      [0, 84],
      [10, 104],
    ]),
    createMule('M86 72 L92 94 L78 108 M78 76 L76 96 L62 106 M34 72 L38 94 L52 106 M42 78 L52 94 L68 110', [
      [78, 108],
      [62, 106],
      [52, 106],
      [68, 110],
    ]),
  ],
};


// =============================================================================
// =============================================================================
// P E G A D A   E   C H A M A

const FOOT_SOLE = 'M44 60 Q34 34 58 34 Q84 34 80 62 Q76 78 78 94 Q78 116 60 116 Q42 116 44 92 Z';
const FOOT_TOES = [
  circle(32, 26, 11),
  circle(50, 13, 9),
  circle(68, 11, 8),
  circle(84, 17, 7),
  circle(96, 29, 6),
].join(' ');

const STILL: ShapeMotion = { hop: 0, sway: 0, squash: 0, isFloating: false };

/**
 * Uma pegada no chão: sola e cinco dedos.
 *
 * @param color Cor da pegada (a da vaga dela, em sprites.ts).
 */
export function createFootprintShape(color: string): CreatureShape {
  return { motion: STILL, poses: [[patch(FOOT_SOLE, color), patch(FOOT_TOES, color)]] };
}

// Labareda que fica no pé de quem está queimando. Duas poses, para tremular.
export const FLAME_SHAPE: CreatureShape = {
  motion: STILL,
  poses: [
    [
      patch('M6 116 L14 66 L30 92 L42 40 L60 86 L80 50 L90 92 L108 70 L114 116 Z', '#ff7a1a'),
      detail('M22 114 L28 94 L36 104 L46 72 L60 102 L78 78 L86 104 L98 92 L100 114 Z', '#ffd84d'),
    ],
    [
      patch('M6 116 L10 76 L28 94 L34 56 L56 84 L68 36 L86 90 L112 60 L114 116 Z', '#ff7a1a'),
      detail('M20 114 L22 98 L34 106 L42 84 L58 104 L68 70 L82 104 L102 88 L102 114 Z', '#ffd84d'),
    ],
  ],
};


// =============================================================================
// =============================================================================
// R E G I S T R O

const CREATURE_SHAPES: Record<string, CreatureShape> = {
  saci: SACI,
  curupira: CURUPIRA,
  iara: IARA,
  caipora: CAIPORA,
  boitata: BOITATA,
  'visagem-da-neblina': VISAGEM_DA_NEBLINA,
  'vulto-da-capoeira': VULTO_DA_CAPOEIRA,
  'assombro-do-brejo': ASSOMBRO_DO_BREJO,
  'corpo-seco': CORPO_SECO,
};

// Desenho de um encantado ou de uma visagem. Id sem desenho recebe a sombra com "?".
export function getCreatureShape(creatureId: string): CreatureShape {
  return CREATURE_SHAPES[creatureId] ?? UNKNOWN_CREATURE;
}
