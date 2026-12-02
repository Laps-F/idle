/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/audio/soundEngine.ts
 * O que faz: toca os sons do jogo com a Web Audio API, a partir das receitas de
 * src/components/audio/soundRecipes.ts, e guarda a escolha de som ligado ou
 * desligado e o volume no navegador (fora do salvamento do jogo).
 *
 * Regras:
 *   - O navegador só deixa tocar som depois de um clique ou tecla. O contexto de
 *     áudio nasce no primeiro pedido de som depois disso (unlockAudio é chamado
 *     pelos ouvintes de clique e tecla em useGameSounds).
 *   - Sem Web Audio (navegador antigo, testes), nada toca e nada quebra.
 *   - Cada som respeita o minGapSeconds da receita.
 *   - Som ligado por padrão, volume 0,5.
 *
 * Mapa:
 *   1. Preferências
 *   2. Contexto de áudio
 *   3. Tocar
 */

import { SOUND_RECIPES } from './soundRecipes';
import type { SoundNote } from './soundRecipes';
import type { SoundId } from '../../store/soundCues';

// =============================================================================
// =============================================================================
// P R E F E R Ê N C I A S

export interface SoundSettings {
  isEnabled: boolean;
  volume: number; // de 0 a 1
}

const STORAGE_KEY = 'encantados-som';
const DEFAULT_SETTINGS: SoundSettings = { isEnabled: true, volume: 0.5 };

let settings: SoundSettings = readSettings();
const listeners = new Set<() => void>();

// Lê a preferência guardada. Qualquer coisa estranha vira o padrão.
function readSettings(): SoundSettings {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');

    if (typeof raw !== 'object' || raw === null) {
      return { ...DEFAULT_SETTINGS };
    }

    const { isEnabled, volume } = raw as Partial<SoundSettings>;
    return {
      isEnabled: typeof isEnabled === 'boolean' ? isEnabled : DEFAULT_SETTINGS.isEnabled,
      volume: typeof volume === 'number' ? clampVolume(volume) : DEFAULT_SETTINGS.volume,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

// Volume entre 0 e 1; o que não é número vira o padrão
function clampVolume(volume: number): number {
  return Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_SETTINGS.volume;
}

// Preferência atual (o mesmo objeto até mudar, para o React comparar)
export function getSoundSettings(): SoundSettings {
  return settings;
}

// Muda a preferência, guarda no navegador e avisa quem está ouvindo
export function setSoundSettings(changes: Partial<SoundSettings>): void {
  settings = {
    isEnabled: changes.isEnabled ?? settings.isEnabled,
    volume: changes.volume === undefined ? settings.volume : clampVolume(changes.volume),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Navegador sem armazenamento: a escolha vale só até fechar a aba
  }

  if (master !== null) {
    master.gain.value = settings.volume;
  }
  listeners.forEach((listener) => listener());
}

// Para o React acompanhar a preferência (useSyncExternalStore)
export function subscribeSoundSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}


// =============================================================================
// =============================================================================
// C O N T E X T O   D E   Á U D I O

let audio: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let isUnlocked = false;
const lastPlayed = new Map<SoundId, number>();

// Chamado num clique ou tecla: a partir daí o navegador deixa tocar
export function unlockAudio(): void {
  isUnlocked = true;

  if (audio !== null && audio.state === 'suspended') {
    void audio.resume();
  }
}

// Contexto de áudio, criado na primeira vez. Null sem Web Audio ou antes do primeiro gesto.
function getAudio(): AudioContext | null {
  if (!isUnlocked || typeof window === 'undefined' || typeof window.AudioContext !== 'function') {
    return null;
  }

  if (audio === null) {
    audio = new window.AudioContext();
    master = audio.createGain();
    master.gain.value = settings.volume;
    master.connect(audio.destination);
    noiseBuffer = createNoiseBuffer(audio);
  }

  return audio;
}

// Meio segundo de chiado, reaproveitado por todas as notas "noise"
function createNoiseBuffer(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * 0.5), context.sampleRate);
  const data = buffer.getChannelData(0);

  for (let index = 0; index < data.length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }

  return buffer;
}


// =============================================================================
// =============================================================================
// T O C A R

/**
 * Toca um som, se o som estiver ligado, o navegador deixar e o mesmo som não tiver
 * tocado há menos de minGapSeconds.
 *
 * @param soundId Som de src/components/audio/soundRecipes.ts.
 * @returns true se tocou.
 */
export function playSound(soundId: SoundId): boolean {
  if (!settings.isEnabled || settings.volume <= 0) {
    return false;
  }

  const context = getAudio();

  if (context === null || master === null) {
    return false;
  }

  const recipe = SOUND_RECIPES[soundId];
  const now = context.currentTime;
  const last = lastPlayed.get(soundId) ?? -Infinity;

  if (now - last < recipe.minGapSeconds) {
    return false;
  }

  lastPlayed.set(soundId, now);
  recipe.notes.forEach((note) => playNote(context, master as GainNode, note, now));
  return true;
}

// Uma nota: fonte (oscilador ou chiado) e um volume que sobe rápido e desce até sumir
function playNote(context: AudioContext, output: GainNode, note: SoundNote, now: number): void {
  const start = now + note.start;
  const end = start + note.duration;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, note.volume), start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  gain.connect(output);

  const source = createSource(context, note, start, end);
  source.connect(gain);
  source.start(start);
  source.stop(end + 0.02);
}

// Oscilador com a frequência deslizando, ou o chiado
function createSource(
  context: AudioContext,
  note: SoundNote,
  start: number,
  end: number,
): AudioScheduledSourceNode {
  if (note.wave === 'noise') {
    const noise = context.createBufferSource();
    noise.buffer = noiseBuffer;
    return noise;
  }

  const oscillator = context.createOscillator();
  oscillator.type = note.wave;
  oscillator.frequency.setValueAtTime(note.from, start);

  if (note.to !== note.from) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, note.to), end);
  }

  return oscillator;
}
