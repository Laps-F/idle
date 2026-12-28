/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/audio/soundRecipes.ts
 * O que faz: a receita de cada som do jogo. Não há arquivo de áudio: cada som é
 * montado na hora pela Web Audio API (src/components/audio/soundEngine.ts) a
 * partir de notas curtas, como um pífano ou uma rabeca bem simples.
 *
 * Como ler uma nota:
 *   - wave: forma da onda. "sine" é macia, "triangle" lembra flauta, "square" é
 *     mais áspera, "sawtooth" é a mais forte. "noise" é chiado (passos, sopro).
 *   - from e to: frequência no começo e no fim, em Hz (440 é o lá). Iguais: nota
 *     parada; diferentes: a nota desliza. No chiado, zero é o chiado cru; com valor, ele
 *     passa por um filtro nessa altura: grave vira tremor de chão, agudo vira vento.
 *   - start: quando a nota começa, em segundos depois do som disparar.
 *   - duration: quanto ela dura, em segundos.
 *   - volume: de 0 a 1, antes do volume geral.
 *   - attack e hold (opcionais): quanto leva para chegar ao volume e quanto fica nele antes
 *     de sumir. Sem eles, a nota bate e some, como corda. Com eles, sopra.
 *
 * minGapSeconds: o mesmo som não toca de novo antes desse tempo (evita metralhadora
 * quando muitas visagens caem juntas).
 *
 * Viradas da mata: a chegada (forestTurn) tem uma receita por virada (TURN_RECIPES). Nenhum
 * som das viradas passa do volume do aviso do chefe ("boss"), e, com uma virada no mapa, o
 * aviso comum de visagem toca mais baixo e menos vezes (WARN_DURING_TURN).
 * tests/forestSounds.test.ts confere.
 *
 * Golpe comum ("hit"): um timbre baixo por encantado (ATTACK_RECIPES). É o som que mais toca, por
 * isso é o mais curto, dos mais baixos e tem intervalo mínimo próprio: com dezenas de golpes por
 * segundo, saem no máximo uns 11.
 *
 * Mapa:
 *   1. Tipos
 *   2. Notas
 *   3. Receitas
 *   4. Viradas da mata
 *   5. Golpe de cada encantado
 *   6. Escolha da receita
 */

import type { SceneForestFrame } from '../../store/forestSelectors';
import type { SoundId } from '../../store/soundCues';

// =============================================================================
// =============================================================================
// T I P O S

export type SoundWave = 'sine' | 'triangle' | 'square' | 'sawtooth' | 'noise';

export interface SoundNote {
  wave: SoundWave;
  from: number;
  to: number;
  start: number;
  duration: number;
  volume: number;
  attack?: number;
  hold?: number;
}

export interface SoundRecipe {
  notes: SoundNote[];
  minGapSeconds: number;
}

export type ForestTurnName = NonNullable<SceneForestFrame['turnId']>;


// =============================================================================
// =============================================================================
// N O T A S

// Frequências das notas usadas (escala de dó, mais uma ou outra)
const C4 = 261.6;
const E4 = 329.6;
const G4 = 392;
const A4 = 440;
const C5 = 523.3;
const D5 = 587.3;
const E5 = 659.3;
const G5 = 784;
const A5 = 880;
const C6 = 1046.5;
const E6 = 1318.5;
const G6 = 1568;

// Uma nota parada, para as receitas ficarem curtas
function note(
  wave: SoundWave,
  frequency: number,
  start: number,
  duration: number,
  volume: number,
): SoundNote {
  return { wave, from: frequency, to: frequency, start, duration, volume };
}

// Uma nota que desliza de uma frequência a outra
function slide(
  wave: SoundWave,
  from: number,
  to: number,
  start: number,
  duration: number,
  volume: number,
): SoundNote {
  return { wave, from, to, start, duration, volume };
}

// Notas em sequência, uma depois da outra, com o mesmo timbre
function arpeggio(
  wave: SoundWave,
  frequencies: number[],
  step: number,
  duration: number,
  volume: number,
): SoundNote[] {
  return frequencies.map((frequency, index) =>
    note(wave, frequency, index * step, duration, volume),
  );
}

// Um sopro: chiado filtrado que cresce, segura e some
function gust(
  from: number,
  to: number,
  start: number,
  duration: number,
  volume: number,
  attack: number,
): SoundNote {
  return { ...slide('noise', from, to, start, duration, volume), attack, hold: attack / 2 };
}

// Um sininho de madeira, como uma kalimba: a nota e um estalo agudo que some logo
function bell(frequency: number, start: number, duration: number, volume: number): SoundNote[] {
  return [
    note('triangle', frequency, start, duration, volume),
    note('sine', 3 * frequency, start, 0.07, volume * 0.2),
  ];
}

// Uma batida de casco: uma pancada seca e um estalo
function hoof(start: number, volume: number): SoundNote[] {
  return [
    slide('triangle', 340, 130, start, 0.07, volume),
    slide('noise', 1500, 1100, start, 0.03, volume),
  ];
}

/**
 * Batidas que vão ficando mais juntas e mais fortes: algo que vem correndo.
 *
 * @param count Quantas batidas.
 * @param gap Tempo entre as duas primeiras, em segundos. Cada espaço é "ratio" do anterior.
 * @param volume Volume da última. A primeira tem um terço dele.
 * @param beat O som de cada batida.
 */
function speedUp(
  count: number,
  gap: number,
  ratio: number,
  volume: number,
  beat: (start: number, volume: number) => SoundNote[],
): SoundNote[] {
  return Array.from({ length: count }, (_, index) => {
    const start = (gap * (1 - ratio ** index)) / (1 - ratio);
    const strength = (1 + (2 * index) / Math.max(1, count - 1)) / 3;
    return beat(start, volume * strength);
  }).flat();
}


// =============================================================================
// =============================================================================
// R E C E I T A S

export const SOUND_RECIPES: Record<SoundId, SoundRecipe> = {
  // Expedição
  hit: { notes: [slide('sine', 260, 140, 0, 0.06, 0.12)], minGapSeconds: 0.07 },
  crit: {
    notes: [slide('triangle', 700, 420, 0, 0.08, 0.18), note('sine', 1400, 0, 0.05, 0.06)],
    minGapSeconds: 0.08,
  },
  defeat: { notes: [slide('triangle', 480, 170, 0, 0.14, 0.16)], minGapSeconds: 0.06 },
  hurt: {
    notes: [slide('square', 170, 90, 0, 0.12, 0.12), note('noise', 0, 0, 0.08, 0.18)],
    minGapSeconds: 0.15,
  },
  trail: { notes: arpeggio('triangle', [C5, G5], 0.07, 0.12, 0.2), minGapSeconds: 0.1 },
  bond: { notes: arpeggio('triangle', [E5, A5, C6], 0.06, 0.12, 0.18), minGapSeconds: 0.1 },
  special: {
    notes: [slide('sine', 300, 900, 0, 0.22, 0.18), note('noise', 0, 0, 0.18, 0.08)],
    minGapSeconds: 0.2,
  },
  heal: { notes: arpeggio('sine', [C5, E5, G5], 0.07, 0.16, 0.16), minGapSeconds: 0.3 },
  swap: { notes: [slide('triangle', 500, 750, 0, 0.07, 0.14)], minGapSeconds: 0.15 },
  fall: { notes: arpeggio('triangle', [G4, E4, C4], 0.12, 0.2, 0.2), minGapSeconds: 0.5 },
  warn: {
    notes: [note('square', A5, 0, 0.04, 0.06), note('square', A5, 0.08, 0.04, 0.06)],
    minGapSeconds: 0.25,
  },
  boss: {
    notes: [
      slide('sawtooth', 90, 70, 0, 0.9, 0.16),
      note('noise', 0, 0, 0.5, 0.1),
      note('triangle', A4 / 2, 0.3, 0.6, 0.1),
    ],
    minGapSeconds: 2,
  },
  bossDefeated: {
    notes: arpeggio('triangle', [C5, E5, G5, C6], 0.1, 0.22, 0.22),
    minGapSeconds: 2,
  },

  // O galo que abre o respiro, "co-co-ri-cóóó": três notas curtas, subindo, e uma comprida que
  // segura e cai no fim. O número é baixo porque esta altura e este timbre soam bem mais forte
  // que o ronco do chefe.
  rooster: {
    notes: [
      { ...slide('sawtooth', 540, 620, 0, 0.14, 0.033), attack: 0.02, hold: 0.05 },
      { ...slide('sawtooth', 620, 720, 0.18, 0.14, 0.036), attack: 0.02, hold: 0.05 },
      { ...slide('sawtooth', 840, 1000, 0.36, 0.2, 0.038), attack: 0.02, hold: 0.1 },
      { ...slide('sawtooth', 960, 640, 0.6, 0.95, 0.038), attack: 0.04, hold: 0.45 },
    ],
    minGapSeconds: 2,
  },
  // Virada que chega e ainda não tem som próprio em TURN_RECIPES
  forestTurn: { notes: [slide('sine', C4, G4, 0, 0.5, 0.16)], minGapSeconds: 2 },
  // A faixa da Mula acende: cascos que aceleram e param antes de ela sair (warnSeconds, em
  // src/data/forestTurns.ts)
  muleWarn: { notes: speedUp(12, 0.36, 0.87, 0.16, hoof), minGapSeconds: 1 },
  // A Mula atravessa: o fogo vem e vai, com o galope por baixo
  mulePass: {
    notes: [
      gust(280, 1300, 0, 1.1, 0.15, 0.5),
      gust(1200, 220, 0.8, 1, 0.12, 0.15),
      ...Array.from({ length: 12 }, (_, index) => hoof(index * 0.12, 0.06)).flat(),
    ],
    minGapSeconds: 1,
  },

  // Tocos: dois sininhos que chamam, quando acendem. Pago, a escadinha sobe até uma nota que fica
  // soando, com um brilho por cima. Apagado, só um sopro que cai.
  stumpLit: { notes: [...bell(G4, 0, 0.35, 0.06), ...bell(C5, 0.16, 0.5, 0.06)], minGapSeconds: 1 },
  stumpPaid: {
    notes: [
      ...[G4, C5, E5, G5].flatMap((frequency, index) => bell(frequency, index * 0.08, 0.3, 0.055)),
      ...bell(C6, 0.34, 0.9, 0.045),
      gust(2600, 5200, 0.3, 0.7, 0.04, 0.2),
    ],
    minGapSeconds: 0.5,
  },
  stumpFaded: {
    notes: [gust(700, 260, 0, 0.6, 0.06, 0.08), slide('sine', G4, C4, 0, 0.45, 0.04)],
    minGapSeconds: 1,
  },
  // Botija: o pote que abre, duas moedas e a escadinha mais aguda do jogo. Perdida, a mesma
  // escadinha desce e some.
  botijaCaught: {
    notes: [
      slide('triangle', 330, 200, 0, 0.12, 0.1),
      note('square', G6, 0.06, 0.06, 0.011),
      note('square', 2 * C6, 0.13, 0.22, 0.011),
      ...[C5, E5, G5, C6].flatMap((frequency, index) =>
        bell(frequency, 0.2 + index * 0.07, 0.28, 0.055),
      ),
      ...bell(E6, 0.5, 0.8, 0.036),
    ],
    minGapSeconds: 0.5,
  },
  botijaLost: {
    notes: [
      ...[G5, E5, C5].flatMap((frequency, index) => bell(frequency, index * 0.14, 0.3, 0.045)),
      gust(1200, 300, 0.3, 0.8, 0.05, 0.1),
    ],
    minGapSeconds: 1,
  },

  blessing: {
    notes: arpeggio('sine', [G5, C6, E5, G5], 0.05, 0.18, 0.12),
    minGapSeconds: 0.3,
  },
  expeditionEnd: {
    notes: arpeggio('triangle', [G4, C5, E5], 0.12, 0.3, 0.18),
    minGapSeconds: 1,
  },

  // Clareira: só os momentos raros, para o idle não virar barulho
  levelUp: { notes: arpeggio('triangle', [C5, D5, E5, G5], 0.06, 0.12, 0.12), minGapSeconds: 1 },
  rareAmulet: {
    notes: [...arpeggio('sine', [E5, G5, C6], 0.08, 0.25, 0.14), note('triangle', C6, 0.24, 0.4, 0.08)],
    minGapSeconds: 1,
  },
  rebrota: {
    notes: [
      note('triangle', C4, 0, 1.2, 0.12),
      note('triangle', E4, 0.15, 1.05, 0.1),
      note('triangle', G4, 0.3, 0.9, 0.1),
      note('sine', C5, 0.45, 0.8, 0.1),
    ],
    minGapSeconds: 3,
  },
};


// =============================================================================
// =============================================================================
// V I R A D A S   D A   M A T A

// O chão tremendo sob muitos pés
function footfall(start: number, volume: number): SoundNote[] {
  return [slide('sine', 125, 48, start, 0.12, volume)];
}

// Uma bolha que sobe da lama
function bubble(from: number, to: number, start: number): SoundNote {
  return { ...slide('sine', from, to, start, 0.17, 0.09), attack: 0.03, hold: 0.05 };
}

// O som da chegada de cada virada. Sem receita aqui, vale SOUND_RECIPES.forestTurn.
export const TURN_RECIPES: Partial<Record<ForestTurnName, SoundRecipe>> = {
  // O bando pisando cada vez mais junto, até a fila sair
  estouro: {
    notes: [gust(90, 240, 0, 1.6, 0.28, 0.9), ...speedUp(11, 0.18, 0.88, 0.11, footfall)],
    minGapSeconds: 2,
  },
  // Um sopro comprido, que vai e volta
  cerracao: {
    notes: [gust(340, 760, 0, 2, 0.18, 0.8), gust(820, 300, 1.1, 1.9, 0.13, 0.6)],
    minGapSeconds: 2,
  },
  // Lama borbulhando
  atoleiro: {
    notes: [
      gust(170, 110, 0, 0.9, 0.16, 0.12),
      bubble(150, 330, 0.05),
      bubble(120, 280, 0.31),
      bubble(175, 410, 0.5),
      bubble(110, 240, 0.86),
    ],
    minGapSeconds: 2,
  },
  // Fogo pegando. Os cascos vêm junto, com o som da faixa (muleWarn).
  mula: {
    notes: [gust(240, 1100, 0, 0.8, 0.28, 0.12), gust(2400, 1700, 0.1, 0.5, 0.07, 0.05)],
    minGapSeconds: 2,
  },
  // Um brilho agudo que passa duas vezes, a segunda mais longe: tem tesouro fugindo
  botija: {
    notes: [
      ...arpeggio('sine', [G5, C6, E6, G6], 0.07, 0.22, 0.038),
      ...arpeggio('sine', [G5, C6, E6, G6], 0.07, 0.22, 0.022).map((entry) => ({
        ...entry,
        start: entry.start + 0.5,
      })),
      gust(2200, 4200, 0, 0.9, 0.05, 0.3),
    ],
    minGapSeconds: 2,
  },
};

// Com uma virada no mapa, o aviso comum de visagem fica em segundo plano
export const WARN_DURING_TURN = { volume: 0.45, minGapSeconds: 1.2 } as const;

// Com "Avisos fortes" ligado, quanto o aviso de visagem sobe
export const STRONG_WARN_VOLUME = 1.6;


// =============================================================================
// =============================================================================
// G O L P E   D E   C A D A   E N C A N T A D O

const ATTACK_GAP_SECONDS = 0.09;

// O som do golpe que acerta, no lugar de SOUND_RECIPES.hit. Encantado sem receita usa o comum.
export const ATTACK_RECIPES: Record<string, SoundRecipe> = {
  // Um assobio curto de vento
  saci: { notes: [gust(900, 1900, 0, 0.09, 0.09, 0.03)], minGapSeconds: ATTACK_GAP_SECONDS },
  // Dois toques de madeira: um para a frente, outro para trás
  curupira: {
    notes: [
      slide('triangle', 330, 210, 0, 0.05, 0.08),
      slide('triangle', 230, 150, 0.045, 0.05, 0.06),
    ],
    minGapSeconds: ATTACK_GAP_SECONDS,
  },
  // Um pingo d'água
  iara: { notes: [slide('sine', 420, 980, 0, 0.07, 0.05)], minGapSeconds: ATTACK_GAP_SECONDS },
  // Uma patada do caititu
  caipora: { notes: hoof(0, 0.09), minGapSeconds: ATTACK_GAP_SECONDS },
  // Brasa estalando
  boitata: {
    notes: [slide('sine', 210, 110, 0, 0.08, 0.1), gust(2600, 1500, 0.01, 0.05, 0.06, 0.01)],
    minGapSeconds: ATTACK_GAP_SECONDS,
  },
};


// =============================================================================
// =============================================================================
// E S C O L H A   D A   R E C E I T A

/**
 * A receita de um som.
 *
 * @param turnId Virada que chega: muda só "forestTurn".
 * @param ownerId Encantado que bateu: muda só "hit".
 */
export function getSoundRecipe(
  soundId: SoundId,
  turnId: ForestTurnName | null,
  ownerId: string | null = null,
): SoundRecipe {
  if (soundId === 'forestTurn' && turnId !== null) {
    return TURN_RECIPES[turnId] ?? SOUND_RECIPES.forestTurn;
  }
  if (soundId === 'hit' && ownerId !== null) {
    return ATTACK_RECIPES[ownerId] ?? SOUND_RECIPES.hit;
  }
  return SOUND_RECIPES[soundId];
}
