/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/forestSounds.test.ts
 * O que faz: confere as receitas de som das viradas da mata, dos prêmios e do golpe de cada
 * encantado (src/components/audio): o canto do galo, os cascos que aceleram no aviso da Mula, um
 * som próprio para a chegada de cada virada, um timbre baixo por golpe e nenhum mais alto que o
 * aviso do chefe, nem para o ouvido. A ligação com o jogo é testada em
 * tests/gameSounds.test.tsx, e o ouvido continua sendo de gente.
 */

import { describe, expect, it } from 'vitest';

import {
  ATTACK_RECIPES,
  getSoundRecipe,
  SOUND_RECIPES,
  TURN_RECIPES,
} from '../src/components/audio/soundRecipes';
import type { ForestTurnName, SoundNote, SoundRecipe } from '../src/components/audio/soundRecipes';
import { ENCANTADOS, FOREST_TURNS } from '../src/data';

const DRAWN_TURNS: ForestTurnName[] = ['estouro', 'cerracao', 'atoleiro', 'mula', 'botija'];

const NEW_RECIPES: Record<string, SoundRecipe> = {
  rooster: SOUND_RECIPES.rooster,
  forestTurn: SOUND_RECIPES.forestTurn,
  muleWarn: SOUND_RECIPES.muleWarn,
  mulePass: SOUND_RECIPES.mulePass,
  ...TURN_RECIPES,
};

const PRIZE_RECIPES: Record<string, SoundRecipe> = {
  stumpLit: SOUND_RECIPES.stumpLit,
  stumpPaid: SOUND_RECIPES.stumpPaid,
  stumpFaded: SOUND_RECIPES.stumpFaded,
  botijaCaught: SOUND_RECIPES.botijaCaught,
  botijaLost: SOUND_RECIPES.botijaLost,
};

const getEnd = (note: SoundNote) => note.start + note.duration;

// O filtro deixa passar só uma parte do chiado. Medido no Chrome, sobra bem menos que metade.
const FILTERED_SHARE = 0.5;
const SILENCE = 0.0001; // o mesmo fim de nota do tocador (src/components/audio/soundEngine.ts)

// O volume de uma nota num momento do som: sobe, segura e some, como no tocador
function getEnvelope(note: SoundNote, at: number, volume = note.volume): number {
  const { start, duration, attack = 0.008, hold = 0 } = note;
  const age = at - start;

  if (age < 0 || age > duration) {
    return 0;
  }
  if (age < attack + hold) {
    return volume * Math.min(1, age / attack);
  }
  const fading = (age - attack - hold) / (duration - attack - hold);
  return volume * (SILENCE / volume) ** fading;
}

// O mesmo, contando que o filtro do chiado tira parte dele
function getLevel(note: SoundNote, at: number): number {
  const isFiltered = note.wave === 'noise' && note.from > 0;
  return getEnvelope(note, at, note.volume * (isFiltered ? FILTERED_SHARE : 1));
}

// A maior soma dos volumes das notas, conferida a cada 5 ms
function getLoudest({ notes }: SoundRecipe): number {
  const moments = Array.from({ length: Math.ceil(Math.max(...notes.map(getEnd)) / 0.005) });
  return Math.max(
    ...moments.map((_, index) =>
      notes.reduce((sum, note) => sum + getLevel(note, index * 0.005), 0),
    ),
  );
}

describe('sons das viradas da mata', () => {
  it('nenhum passa do volume do aviso do chefe', () => {
    const boss = getLoudest(SOUND_RECIPES.boss);
    const louder = Object.entries(NEW_RECIPES).filter(([, recipe]) => getLoudest(recipe) > boss);
    expect(louder.map(([name]) => name)).toEqual([]);
  });

  it('o galo canta: três notas curtas que sobem e uma comprida, que cai', () => {
    const { notes } = SOUND_RECIPES.rooster;
    const last = notes.at(-1);
    const short = notes.slice(0, -1);

    expect(notes).toHaveLength(4);
    expect(short.map((note) => note.from)).toEqual(
      short.map((note) => note.from).sort((one, other) => one - other),
    );
    expect(last?.duration).toBeGreaterThan(3 * Math.max(...short.map((note) => note.duration)));
    expect(last?.to).toBeLessThan(last?.from ?? 0);
  });

  it('no aviso da Mula, os cascos aceleram e acabam antes de ela sair', () => {
    const { notes } = SOUND_RECIPES.muleWarn;
    const beats = [...new Set(notes.map((note) => note.start))];
    const gaps = beats.slice(1).map((start, index) => start - (beats[index] ?? 0));

    expect(beats.length).toBeGreaterThan(6);
    expect(gaps.every((gap, index) => index === 0 || gap < (gaps[index - 1] ?? 0))).toBe(true);
    expect(Math.max(...notes.map(getEnd))).toBeLessThanOrEqual(FOREST_TURNS.mule.warnSeconds);
  });

  it('cada virada chega com um som só dela, e a que não tem usa o comum', () => {
    const recipes = DRAWN_TURNS.map((turnId) => getSoundRecipe('forestTurn', turnId));
    expect(new Set([...recipes, SOUND_RECIPES.forestTurn]).size).toBe(DRAWN_TURNS.length + 1);

    expect(getSoundRecipe('forestTurn', null)).toBe(SOUND_RECIPES.forestTurn);
    expect(getSoundRecipe('forestTurn', 'virada-nova' as never)).toBe(SOUND_RECIPES.forestTurn);
    expect(getSoundRecipe('warn', 'estouro')).toBe(SOUND_RECIPES.warn);
  });

  it('toda nota cabe no tempo dela: sobe, segura e ainda sobra para sumir', () => {
    const notes = Object.values(NEW_RECIPES).flatMap((recipe) => recipe.notes);
    const broken = notes.filter((note) => (note.attack ?? 0) + (note.hold ?? 0) >= note.duration);
    expect(broken).toEqual([]);
  });
});


// =============================================================================
// =============================================================================
// V O L U M E   P A R A   O   O U V I D O

// Quanto o ouvido escuta de cada altura (curva A, a dos medidores de barulho). 1 em 1000 Hz: o
// grave do chefe vale bem menos, e um sininho agudo, inteiro.
function getEarWeight(frequency: number): number {
  const square = frequency ** 2;
  const top = 12194 ** 2 * square ** 2;
  const middle = Math.sqrt((square + 107.7 ** 2) * (square + 737.9 ** 2));
  return (1.2589 * top) / ((square + 20.6 ** 2) * middle * (square + 12194 ** 2));
}

// Os harmônicos de cada onda: o número de cada um e a força dele
const HARMONICS: Record<Exclude<SoundNote['wave'], 'noise'>, (order: number) => number> = {
  sine: (order) => (order === 1 ? 1 : 0),
  triangle: (order) => (order % 2 === 1 ? 8 / (Math.PI * order) ** 2 : 0),
  square: (order) => (order % 2 === 1 ? 4 / (Math.PI * order) : 0),
  sawtooth: (order) => 2 / (Math.PI * order),
};

// A força de uma nota de volume 1 para o ouvido, na altura do meio dela
function getWaveStrength(note: SoundNote): number {
  const middle = Math.sqrt(note.from * note.to);
  const orders = Array.from({ length: 40 }, (_, index) => index + 1);
  const wave = note.wave;

  if (wave !== 'noise') {
    const power = orders.reduce(
      (sum, order) => sum + (HARMONICS[wave](order) * getEarWeight(order * middle)) ** 2 / 2,
      0,
    );
    return Math.sqrt(power);
  }

  // Chiado: força igual em toda altura até 22 kHz, menos o que o filtro do tocador tira
  const bands = Array.from({ length: 220 }, (_, index) => 50 + index * 100);
  const power = bands.reduce((sum, band) => {
    const spread = 0.9 * (band / middle - middle / band);
    return sum + (middle > 0 ? 1 / (1 + spread ** 2) : 1) * getEarWeight(band) ** 2;
  }, 0);
  return Math.sqrt(power / bands.length / 3);
}

// O volume que o ouvido sente no trecho mais forte, de 0,4 s, em decibéis
function getEarVolume({ notes }: SoundRecipe): number {
  const step = 0.005;
  const strengths = notes.map(getWaveStrength);
  const count = Math.ceil(Math.max(...notes.map(getEnd), 0.4) / step);
  const power = Array.from({ length: count }, (_, index) =>
    notes.reduce(
      (sum, note, order) =>
        sum + (getEnvelope(note, index * step) * (strengths[order] ?? 0)) ** 2,
      0,
    ),
  );
  const size = Math.round(0.4 / step);
  const windows = power.map((_, index) =>
    power.slice(index, index + size).reduce((sum, value) => sum + value, 0),
  );
  return 10 * Math.log10(Math.max(...windows) / size);
}

describe('sons dos prêmios e dos golpes', () => {
  const boss = getEarVolume(SOUND_RECIPES.boss);

  it('para o ouvido, nenhum passa do aviso do chefe', () => {
    const all = { ...PRIZE_RECIPES, ...ATTACK_RECIPES, 'virada: botija': TURN_RECIPES.botija };
    const louder = Object.entries(all).filter(
      ([, recipe]) => recipe !== undefined && getEarVolume(recipe) > boss,
    );
    expect(louder.map(([name]) => name)).toEqual([]);
  });

  it('o prêmio pago soa mais que o toco que acende, e o que se perde é o mais quieto', () => {
    const { stumpLit, stumpPaid, stumpFaded, botijaCaught, botijaLost } = SOUND_RECIPES;
    expect(getEarVolume(stumpPaid)).toBeGreaterThan(getEarVolume(stumpLit));
    expect(getEarVolume(stumpLit)).toBeGreaterThan(getEarVolume(stumpFaded));
    expect(getEarVolume(botijaCaught)).toBeGreaterThan(getEarVolume(botijaLost) + 3);
  });

  it('cada encantado bate com um timbre próprio. Golpe de quem não tem usa o comum', () => {
    const recipes = ENCANTADOS.map(({ id }) => getSoundRecipe('hit', null, id));
    expect(new Set([...recipes, SOUND_RECIPES.hit]).size).toBe(ENCANTADOS.length + 1);
    expect(getSoundRecipe('hit', null, 'encantado-novo')).toBe(SOUND_RECIPES.hit);
    expect(getSoundRecipe('crit', null, 'saci')).toBe(SOUND_RECIPES.crit);
  });

  it('o golpe não vira barulho: baixo, curto e no máximo uns 12 por segundo', () => {
    for (const recipe of Object.values(ATTACK_RECIPES)) {
      expect(getEarVolume(recipe)).toBeLessThan(boss - 9);
      expect(Math.max(...recipe.notes.map(getEnd))).toBeLessThanOrEqual(0.1);
      expect(recipe.minGapSeconds).toBeGreaterThan(1 / 12);
    }
  });

  it('toda nota cabe no tempo dela: sobe, segura e ainda sobra para sumir', () => {
    const recipes = [...Object.values(PRIZE_RECIPES), ...Object.values(ATTACK_RECIPES)];
    const notes = recipes.flatMap((recipe) => recipe.notes);
    const broken = notes.filter((note) => (note.attack ?? 0) + (note.hold ?? 0) >= note.duration);
    expect(broken).toEqual([]);
  });
});
