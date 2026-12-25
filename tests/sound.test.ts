// @vitest-environment jsdom
/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/sound.test.ts
 * O que faz: confere os sons. Quais eventos pedem som, se toda receita é válida e
 * se a preferência de som é guardada e lida sem quebrar.
 *
 * Mapa:
 *   1. Eventos que pedem som
 *   2. Receitas
 *   3. Preferência
 */

import { describe, expect, it } from 'vitest';

import { SOUND_RECIPES } from '../src/components/audio/soundRecipes';
import {
  getSoundSettings,
  playSound,
  setSoundSettings,
  subscribeSoundSettings,
} from '../src/components/audio/soundEngine';
import { getCombatSounds, getSceneSounds } from '../src/store/soundCues';

// =============================================================================
// =============================================================================
// E V E N T O S   Q U E   P E D E M   S O M

describe('sons dos eventos', () => {
  it('cada evento da cena tem um som, e golpe crítico tem o seu', () => {
    const sounds = getSceneSounds([
      { type: 'hit', x: 0, y: 0, damage: 5, isCrit: false },
      { type: 'hit', x: 0, y: 0, damage: 9, isCrit: true },
      { type: 'defeat', x: 0, y: 0, enemyId: 'neblina' },
      { type: 'boss', x: 0, y: 0, enemyId: 'corpo-seco' },
    ]);
    expect(sounds).toEqual(['hit', 'crit', 'defeat', 'boss']);
  });

  it('os prêmios da mata têm som próprio, e dois tocos acesos tocam uma vez só', () => {
    const lit = { type: 'stumpLit' as const, x: 0, y: 0, prize: 'cura' as const };
    expect(
      getSceneSounds([
        lit,
        { ...lit, prize: 'bencao' },
        { type: 'stumpPaid', x: 0, y: 0, prize: 'cura' },
        { type: 'stumpFaded', x: 0, y: 0, prize: 'cura' },
        { type: 'botijaCaught', x: 0, y: 0 },
        { type: 'botijaLost', x: 0, y: 0 },
      ]),
    ).toEqual(['stumpLit', 'stumpPaid', 'stumpFaded', 'botijaCaught', 'botijaLost']);
  });

  it('não repete o mesmo som no mesmo tick', () => {
    const hit = { type: 'hit' as const, x: 0, y: 0, damage: 5, isCrit: false };
    expect(getSceneSounds([hit, hit, hit])).toEqual(['hit']);
  });

  it('a clareira só toca nos momentos raros', () => {
    expect(
      getCombatSounds([
        { type: 'hit', attackerId: 'saci', damage: 3, isCrit: false },
        { type: 'kill', enemyId: 'x', isBoss: false, gold: 1, xp: 1 },
        { type: 'levelUp', encantadoId: 'saci', level: 2 },
      ]),
    ).toEqual(['levelUp']);
  });

  it('amuleto só toca se for épico ou lendário e ficar na bolsa', () => {
    const amulet = { type: 'amulet' as const, baseId: 'a', shavings: 0 };
    expect(getCombatSounds([{ ...amulet, rarity: 'raro', wasSalvaged: false }])).toEqual([]);
    expect(getCombatSounds([{ ...amulet, rarity: 'epico', wasSalvaged: true }])).toEqual([]);
    expect(getCombatSounds([{ ...amulet, rarity: 'lendario', wasSalvaged: false }])).toEqual([
      'rareAmulet',
    ]);
  });
});


// =============================================================================
// =============================================================================
// R E C E I T A S

describe('receitas de som', () => {
  it('toda receita tem notas com tempo, duração e volume válidos', () => {
    Object.values(SOUND_RECIPES).forEach((recipe) => {
      expect(recipe.notes.length).toBeGreaterThan(0);
      expect(recipe.minGapSeconds).toBeGreaterThan(0);
      recipe.notes.forEach((note) => {
        expect(note.start).toBeGreaterThanOrEqual(0);
        expect(note.duration).toBeGreaterThan(0);
        expect(note.volume).toBeGreaterThan(0);
        expect(note.volume).toBeLessThanOrEqual(1);
        if (note.wave !== 'noise') {
          expect(note.from).toBeGreaterThan(0);
          expect(note.to).toBeGreaterThan(0);
        }
      });
    });
  });

  it('sem Web Audio nada toca e nada quebra', () => {
    expect(playSound('hit')).toBe(false);
  });
});


// =============================================================================
// =============================================================================
// P R E F E R Ê N C I A

describe('preferência de som', () => {
  it('guarda a escolha, limita o volume e avisa quem ouve', () => {
    let calls = 0;
    const stop = subscribeSoundSettings(() => {
      calls += 1;
    });

    setSoundSettings({ isEnabled: false, volume: 3 });
    expect(getSoundSettings()).toEqual({ isEnabled: false, volume: 1 });
    expect(JSON.parse(window.localStorage.getItem('encantados-som') ?? '{}')).toEqual({
      isEnabled: false,
      volume: 1,
    });

    setSoundSettings({ isEnabled: true, volume: -2 });
    expect(getSoundSettings().volume).toBe(0);
    expect(calls).toBe(2);

    stop();
    setSoundSettings({ volume: 0.5 });
    expect(calls).toBe(2);
  });
});
