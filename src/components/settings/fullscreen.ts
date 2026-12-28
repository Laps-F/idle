/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/settings/fullscreen.ts
 * O que faz: a tela cheia do navegador. Ele só deixa entrar depois de um clique, então a escolha
 * guardada volta em "Começar" ou "Continuar", na capa. Em tela cheia, Esc é do navegador: ele sai
 * dela, e o jogo pode nem receber a tecla. Por isso o botão "Menu" fica sempre à vista.
 *
 * Navegador que recusa ou que não tem tela cheia: nada acontece.
 */

import { useSyncExternalStore } from 'react';

import { getPreferences, setPreferences } from './preferences';

// =============================================================================
// =============================================================================
// T E L A   C H E I A

// Se este navegador tem tela cheia
export function canUseFullscreen(): boolean {
  return document.fullscreenEnabled === true;
}

// Entra ou sai, e lembra a escolha. Chame num clique.
export function setFullscreen(isWanted: boolean): void {
  setPreferences({ wantsFullscreen: isWanted });
  void (isWanted ? enterFullscreen() : leaveFullscreen());
}

// Na capa: volta à tela cheia se ela foi escolhida antes. Chame num clique.
export function restoreFullscreen(): void {
  if (getPreferences().wantsFullscreen && canUseFullscreen()) {
    void enterFullscreen();
  }
}

async function enterFullscreen(): Promise<void> {
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    // O navegador recusou: o jogo segue na janela
  }
}

async function leaveFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement !== null) {
      await document.exitFullscreen();
    }
  } catch {
    // Já não estava em tela cheia
  }
}

function subscribe(listener: () => void): () => void {
  document.addEventListener('fullscreenchange', listener);
  return () => document.removeEventListener('fullscreenchange', listener);
}

export function useIsFullscreen(): boolean {
  return useSyncExternalStore(subscribe, () => Boolean(document.fullscreenElement));
}
