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
 *     parada; diferentes: a nota desliza.
 *   - start: quando a nota começa, em segundos depois do som disparar.
 *   - duration: quanto ela dura, em segundos.
 *   - volume: de 0 a 1, antes do volume geral.
 *
 * minGapSeconds: o mesmo som não toca de novo antes desse tempo (evita metralhadora
 * quando muitas visagens caem juntas).
 *
 * Mapa:
 *   1. Tipos
 *   2. Notas
 *   3. Receitas
 */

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
}

export interface SoundRecipe {
  notes: SoundNote[];
  minGapSeconds: number;
}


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
