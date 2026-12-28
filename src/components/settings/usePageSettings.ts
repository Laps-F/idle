/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/settings/usePageSettings.ts
 * O que faz: põe na página o que foi escolhido em Configurações: o tamanho do texto e o movimento,
 * como marcas na raiz (data-texto e data-movimento), que src/index.css lê. Montado uma vez, em
 * src/App.tsx, e vale para todas as telas.
 *
 * Movimento "Igual ao computador" segue a preferência do sistema, também se ela mudar com o jogo
 * aberto.
 */

import { useEffect } from 'react';

import { usePreferences } from './preferences';

// =============================================================================
// =============================================================================
// P Á G I N A

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

export function usePageSettings(): void {
  const { hasBigText, movement } = usePreferences();

  useEffect(() => {
    document.documentElement.dataset.texto = hasBigText ? 'grande' : 'normal';
  }, [hasBigText]);

  useEffect(() => {
    // Navegador antigo ou teste automático pode não ter matchMedia
    const system = typeof window.matchMedia === 'function' ? matchMedia(REDUCED_QUERY) : null;
    const apply = (): void => {
      const isReduced = movement === 'auto' ? system?.matches === true : movement === 'reduced';
      document.documentElement.dataset.movimento = isReduced ? 'reduzido' : 'normal';
    };
    apply();
    system?.addEventListener('change', apply);
    return () => system?.removeEventListener('change', apply);
  }, [movement]);
}
