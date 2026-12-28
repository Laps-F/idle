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
 * Uma página por vez, na mesma folha encostada à esquerda. Fechar uma página volta ao Menu.
 *
 * Mapa:
 *   1. Botão e atalho
 *   2. Páginas
 *   3. Primeira página
 */

import { Menu } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { selectIsExpeditionPaused } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';
import { SaveMenu } from '../header/SaveMenu';
import { Modal } from '../modals/Modal';
import { ExportModal, ImportModal, ResetModal } from '../modals/SaveModals';
import { SettingsPage } from '../settings/SettingsPage';
import { Button } from '../ui/Button';
import { HowToPlayPage } from './HowToPlayPage';

// =============================================================================
// =============================================================================
// B O T Ã O   E   A T A L H O

const ICON_SIZE = 16;

type MenuPlace = 'clareira' | 'mata';

interface GameMenuProps {
  place: MenuPlace;
  isOpen: boolean;
  onChange: (isOpen: boolean) => void;
}

export function GameMenu({ place, isOpen, onChange }: GameMenuProps) {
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
      {isOpen && <MenuPages place={place} onClose={close} />}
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


// =============================================================================
// =============================================================================
// P Á G I N A S

type MenuPage = 'menu' | 'como' | 'configuracoes' | 'guardar' | 'exportar' | 'trazer' | 'apagar';

interface MenuPagesProps {
  place: MenuPlace;
  onClose: () => void;
}

function MenuPages({ place, onClose }: MenuPagesProps) {
  const [page, setPage] = useState<MenuPage>('menu');
  const backToMenu = (): void => setPage('menu');
  const backToSave = (): void => setPage('guardar');

  switch (page) {
    case 'menu':
      return (
        <Modal key={page} title="Menu" placement="side" onClose={onClose}>
          <FirstPage place={place} onClose={onClose} onOpen={setPage} />
        </Modal>
      );
    case 'como':
      return (
        <Modal key={page} title="Como jogar" placement="side" onClose={backToMenu}>
          <HowToPlayPage onDone={backToMenu} />
        </Modal>
      );
    case 'configuracoes':
      return (
        <Modal key={page} title="Configurações" placement="side" onClose={backToMenu}>
          <SettingsPage onDone={backToMenu} />
        </Modal>
      );
    case 'guardar':
      return (
        <Modal key={page} title="Guardar o jogo" placement="side" onClose={backToMenu}>
          <SaveMenu
            onExport={() => setPage('exportar')}
            onImport={() => setPage('trazer')}
            onReset={() => setPage('apagar')}
          />
          <Button className="mt-4" onClick={backToMenu}>
            Voltar
          </Button>
        </Modal>
      );
    case 'exportar':
      return <ExportPage onClose={backToSave} />;
    case 'trazer':
      return <ImportModal onClose={backToSave} onDone={onClose} />;
    case 'apagar':
      return <ResetModal onClose={backToSave} onDone={onClose} />;
  }
}

// O código é o da hora em que a página abriu, e não muda enquanto a pessoa copia
function ExportPage({ onClose }: { onClose: () => void }) {
  const [code] = useState(() => useGameStore.getState().exportSave());
  return <ExportModal code={code} onClose={onClose} />;
}


// =============================================================================
// =============================================================================
// P R I M E I R A   P Á G I N A

const ROW_CLASS = 'w-full justify-start';

interface FirstPageProps extends MenuPagesProps {
  onOpen: (page: MenuPage) => void;
}

function FirstPage({ place, onClose, onOpen }: FirstPageProps) {
  const leaveExpedition = useGameStore((store) => store.leaveExpedition);
  const isInForest = place === 'mata';

  return (
    <div className="space-y-3">
      <p>{isInForest ? 'A mata espera.' : 'A clareira segue rendendo.'}</p>
      <Button variant="solid" className={ROW_CLASS} onClick={onClose} data-autofocus>
        Continuar
      </Button>
      <Button className={ROW_CLASS} onClick={() => onOpen('como')}>
        Como jogar
      </Button>
      <Button className={ROW_CLASS} onClick={() => onOpen('configuracoes')}>
        Configurações
      </Button>
      {isInForest ? (
        <Button className={ROW_CLASS} onClick={leaveExpedition}>
          Voltar com a bolsa
        </Button>
      ) : (
        <Button className={ROW_CLASS} onClick={() => onOpen('guardar')}>
          Guardar o jogo
        </Button>
      )}
    </div>
  );
}
