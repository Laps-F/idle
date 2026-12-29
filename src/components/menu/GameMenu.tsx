/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/menu/GameMenu.tsx
 * O que faz: o botão "Menu", sempre à vista no alto da clareira, e o que ele abre: como jogar,
 * configurações e guardar o jogo. Também abre com Esc. A luta segue atrás: o jogo é de render com
 * ele aberto ou fechado. Na mata não há Menu: tudo está nos detalhes (forest/DetailsSheet.tsx).
 *
 * As páginas estão em MenuPages.tsx, que a capa também usa.
 */

import { Menu } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '../ui/Button';
import { MenuPages } from './MenuPages';

// =============================================================================
// =============================================================================
// B O T Ã O   E   A T A L H O

const ICON_SIZE = 16;

interface GameMenuProps {
  isOpen: boolean;
  onChange: (isOpen: boolean) => void;
  onShowCover?: () => void; // volta à capa. Ausente: o Menu não oferece
}

export function GameMenu({ isOpen, onChange, onShowCover }: GameMenuProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const open = (): void => onChange(true);
  const close = (): void => {
    onChange(false);
    buttonRef.current?.focus();
  };
  useMenuShortcut(isOpen, open);

  return (
    <>
      <Button ref={buttonRef} onClick={open} aria-haspopup="dialog">
        <Menu size={ICON_SIZE} aria-hidden="true" />
        Menu
      </Button>
      {isOpen && <MenuPages onClose={close} onShowCover={onShowCover} />}
    </>
  );
}

// Esc abre o Menu, se não houver janela aberta. Ouve antes de todo mundo e segura a tecla: senão, a
// mesma batida fecharia o que acabou de abrir.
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

      if (event.key === 'Escape' && !hasDialog) {
        event.stopPropagation();
        openRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [isOpen]);
}
