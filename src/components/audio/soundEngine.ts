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
 *   - Cada som respeita o minGapSeconds da receita. Quem pede pode tocar mais baixo e com
 *     um intervalo maior (PlayOptions), como o aviso comum durante uma virada da mata.
 *   - Som ligado por padrão, volume 0,5.
 *
 * Mapa:
 *   1. Preferências
 *   2. Contexto de áudio
 *   3. Tocar
 */

import { getSoundRecipe } from './soundRecipes';
import type { ForestTurnName, SoundNote, SoundRecipe } from './soundRecipes';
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
let noise: { context: BaseAudioContext; buffer: AudioBuffer } | null = null;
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
  }

  return audio;
}

// Meio segundo de chiado, reaproveitado por todas as notas "noise" do mesmo contexto
function getNoiseBuffer(context: BaseAudioContext): AudioBuffer {
  if (noise?.context !== context) {
    noise = { context, buffer: createNoiseBuffer(context) };
  }
  return noise.buffer;
}

function createNoiseBuffer(context: BaseAudioContext): AudioBuffer {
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

const ATTACK_SECONDS = 0.008; // a nota sem "attack" bate de uma vez
const NOISE_FILTER_WIDTH = 0.9; // quanto maior, mais o chiado filtrado parece uma nota

// O que quem pede pode mudar num som. Tudo opcional.
export interface PlayOptions {
  turnId?: ForestTurnName | null; // virada que chega, para o som dela (só em "forestTurn")
  ownerId?: string | null; // encantado que bateu, para o timbre dele (só em "hit")
  volume?: number; // parte do volume da receita, de 0 a 1
  minGapSeconds?: number; // intervalo mínimo no lugar do da receita
}

/**
 * Toca um som, se o som estiver ligado, o navegador deixar e o mesmo som não tiver
 * tocado há menos do intervalo mínimo.
 *
 * @param soundId Som de src/components/audio/soundRecipes.ts.
 * @param options Opcional. O que muda desta vez.
 * @returns true se tocou.
 */
export function playSound(soundId: SoundId, options: PlayOptions = {}): boolean {
  if (!settings.isEnabled || settings.volume <= 0) {
    return false;
  }

  const context = getAudio();

  if (context === null || master === null) {
    return false;
  }

  const recipe = getSoundRecipe(soundId, options.turnId ?? null, options.ownerId ?? null);
  const now = context.currentTime;
  const last = lastPlayed.get(soundId) ?? -Infinity;

  if (now - last < (options.minGapSeconds ?? recipe.minGapSeconds)) {
    return false;
  }

  lastPlayed.set(soundId, now);
  scheduleRecipe(context, master, recipe, now, options.volume ?? 1);
  return true;
}

/**
 * Marca todas as notas de uma receita num contexto de áudio.
 *
 * @param context Contexto de verdade, ou um OfflineAudioContext, para medir o volume.
 * @param output Onde as notas são ligadas.
 * @param recipe O som.
 * @param now Quando começa, no relógio do contexto.
 * @param volume Parte do volume da receita, de 0 a 1.
 */
export function scheduleRecipe(
  context: BaseAudioContext,
  output: AudioNode,
  recipe: SoundRecipe,
  now: number,
  volume = 1,
): void {
  recipe.notes.forEach((note) =>
    playNote(context, output, { ...note, volume: note.volume * volume }, now),
  );
}

// Uma nota: a fonte e um volume que sobe, segura (se a receita pedir) e desce até sumir
function playNote(context: BaseAudioContext, output: AudioNode, note: SoundNote, now: number) {
  const start = now + note.start;
  const end = start + note.duration;
  const top = Math.max(0.0001, note.volume);
  const topAt = start + (note.attack ?? ATTACK_SECONDS);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(top, topAt);
  gain.gain.setValueAtTime(top, topAt + (note.hold ?? 0));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  gain.connect(output);

  const isNoise = note.wave === 'noise';
  const source = isNoise ? createNoise(context) : createTone(context, note, start, end);
  if (isNoise && note.from > 0) {
    const filter = createNoiseFilter(context, note, start, end);
    source.connect(filter);
    filter.connect(gain);
  } else {
    source.connect(gain);
  }
  source.start(start);
  source.stop(end + 0.02);
}

// O chiado. Dá a volta: assim ele serve também para sopro comprido.
function createNoise(context: BaseAudioContext): AudioScheduledSourceNode {
  const source = context.createBufferSource();
  source.buffer = getNoiseBuffer(context);
  source.loop = true;
  return source;
}

// Filtro que deixa passar só o chiado em volta de uma altura, que pode deslizar
function createNoiseFilter(
  context: BaseAudioContext,
  note: SoundNote,
  start: number,
  end: number,
): BiquadFilterNode {
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = NOISE_FILTER_WIDTH;
  slideFrequency(filter.frequency, note, start, end);
  return filter;
}

function createTone(
  context: BaseAudioContext,
  note: SoundNote,
  start: number,
  end: number,
): AudioScheduledSourceNode {
  const oscillator = context.createOscillator();
  oscillator.type = note.wave === 'noise' ? 'sine' : note.wave;
  slideFrequency(oscillator.frequency, note, start, end);
  return oscillator;
}

// A frequência da nota: parada, ou deslizando de "from" a "to"
function slideFrequency(param: AudioParam, note: SoundNote, start: number, end: number): void {
  param.setValueAtTime(note.from, start);

  if (note.to !== note.from) {
    param.exponentialRampToValueAtTime(Math.max(1, note.to), end);
  }
}
