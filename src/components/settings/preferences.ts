/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/settings/preferences.ts
 * O que faz: as escolhas da pessoa que moram no navegador, fora do salvamento: assim o jogo copiado
 * para outro computador não leva as configurações de um para o outro. O som tem o próprio lugar
 * (src/components/audio/soundEngine.ts), no mesmo molde.
 *
 * Leitura e gravação são protegidas: sem armazenamento, a escolha vale até fechar a aba, e campo
 * estranho vira o padrão.
 *
 * Mapa:
 *   1. Escolhas
 *   2. Ler e guardar
 */

import { useSyncExternalStore } from 'react';

// =============================================================================
// =============================================================================
// E S C O L H A S

// Movimento na tela: o que o computador pede, sempre, ou só o que precisa
export type Movement = 'auto' | 'normal' | 'reduced';

export interface Preferences {
  movement: Movement;
  hasBigText: boolean;
  hasStrongWarnings: boolean; // risco no chão mais escuro e aviso mais alto
  wantsFullscreen: boolean; // o navegador só deixa entrar num clique: volta em "Continuar"
  opensAllDoors: boolean; // mostra todos os lugares, sem esperar cada um nascer
}

const STORAGE_KEY = 'encantados-configuracoes';
const MOVEMENTS: readonly Movement[] = ['auto', 'normal', 'reduced'];
const DEFAULTS: Preferences = {
  movement: 'auto',
  hasBigText: false,
  hasStrongWarnings: false,
  wantsFullscreen: false,
  opensAllDoors: false,
};


// =============================================================================
// =============================================================================
// L E R   E   G U A R D A R

let preferences = readPreferences();
const listeners = new Set<() => void>();

function readPreferences(): Preferences {
  const raw = readStored(STORAGE_KEY);
  return {
    movement: MOVEMENTS.find((movement) => movement === raw.movement) ?? DEFAULTS.movement,
    hasBigText: readFlag(raw.hasBigText, DEFAULTS.hasBigText),
    hasStrongWarnings: readFlag(raw.hasStrongWarnings, DEFAULTS.hasStrongWarnings),
    wantsFullscreen: readFlag(raw.wantsFullscreen, DEFAULTS.wantsFullscreen),
    opensAllDoors: readFlag(raw.opensAllDoors, DEFAULTS.opensAllDoors),
  };
}

function readFlag(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

/**
 * Lê um objeto guardado no navegador.
 *
 * @param key Chave do armazenamento.
 * @returns Os campos guardados, sem conferir. Vazio se não há nada ou se não dá para ler.
 */
export function readStored(key: string): Record<string, unknown> {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(key) ?? 'null');
    return typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

// Guarda um objeto no navegador. Sem armazenamento, não faz nada.
export function writeStored(key: string, value: object): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Navegador sem armazenamento: a escolha vale só até fechar a aba
  }
}

// As escolhas de agora (o mesmo objeto até mudar, para o React comparar)
export function getPreferences(): Preferences {
  return preferences;
}

// Muda, guarda e avisa quem está ouvindo
export function setPreferences(changes: Partial<Preferences>): void {
  preferences = { ...preferences, ...changes };
  writeStored(STORAGE_KEY, preferences);
  listeners.forEach((listener) => listener());
}

export function subscribePreferences(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// As escolhas, para um componente
export function usePreferences(): Preferences {
  return useSyncExternalStore(subscribePreferences, getPreferences);
}
