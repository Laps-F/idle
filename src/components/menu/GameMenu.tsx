/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/menu/GameMenu.tsx
 * O que faz: o botão "Menu", sempre à vista no cabeçalho, e o que ele abre: como jogar,
 * configurações e guardar o jogo. É o mesmo na clareira e na mata, e também abre com Esc.
 *
 *   - Na clareira, a luta segue atrás: o jogo é de render com ele aberto ou fechado.
 *   - Na mata, a partida pausa. "Continuar" ou Esc voltam. Guardar e apagar não aparecem ali, e há
 *     "Voltar com a bolsa".
 *
 * As páginas estão em MenuPages.tsx, que a capa também usa.
 */

import { Menu } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { selectIsExpeditionPaused } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';
import { Button } from '../ui/Button';
import { MenuPages } from './MenuPages';

// =============================================================================
// =============================================================================
// B O T Ã O   E   A T A L H O

const ICON_SIZE = 16;

interface GameMenuProps {
  place: 'clareira' | 'mata';
  isOpen: boolean;
  onChange: (isOpen: boolean) => void;
  onShowCover?: () => void; // volta à capa. Ausente: o Menu não oferece
}

export function GameMenu({ place, isOpen, onChange, onShowCover }: GameMenuProps) {
  const pauseExpedition = useGameStore((store) => store.pauseExpedition);
  const resumeExpedition = useGameStore((store) => store.resumeExpedition);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const open = (): void => {
    pauseExpedition(); // fora da mata, não faz nada
    onChange(true);
  };
  const close = (): void => {
    onChange(false);
    resumeExpedition();
    // Na mata as teclas são do jogo: nenhum botão fica com o foco
    if (place === 'clareira') {
      buttonRef.current?.focus();
    }
  };
  useMenuShortcut(isOpen, open);

  return (
    <>
      <Button ref={buttonRef} onClick={open} aria-haspopup="dialog">
        <Menu size={ICON_SIZE} aria-hidden="true" />
        Menu
      </Button>
      {isOpen && <MenuPages place={place} onClose={close} onShowCover={onShowCover} />}
    </>
  );
}

// Esc abre o Menu, se não houver janela aberta nem pausa rápida (qualquer tecla tira dela). Ouve
// antes de todo mundo e segura a tecla: senão, a mesma batida fecharia o que acabou de abrir.
function useMenuShortcut(isOpen: boolean, open: () => void): void {
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
  });

  useEffect(() => {
    if (isOpen) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      const hasDialog = document.querySelector('[aria-modal=true]') !== null;
      const isPaused = selectIsExpeditionPaused(useGameStore.getState());

      if (event.key === 'Escape' && !hasDialog && !isPaused) {
        event.stopPropagation();
        openRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [isOpen]);
}
