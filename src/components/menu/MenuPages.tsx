/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/menu/MenuPages.tsx
 * O que faz: as páginas do Menu, uma por vez, na mesma folha encostada à esquerda: o próprio Menu,
 * "Como jogar", "Configurações", "Guardar o jogo" e as janelas de exportar, trazer e apagar. Fechar
 * uma página volta à de antes. A capa abre direto a que precisa (firstPage).
 *
 * Mapa:
 *   1. Páginas
 *   2. Primeira página
 */

import { useState } from 'react';

import { useGameStore } from '../../store/useGameStore';
import { SaveMenu } from '../header/SaveMenu';
import { Modal } from '../modals/Modal';
import { ExportModal, ImportModal, ResetModal } from '../modals/SaveModals';
import { SettingsPage } from '../settings/SettingsPage';
import { Button } from '../ui/Button';
import { HowToPlayPage } from './HowToPlayPage';

// =============================================================================
// =============================================================================
// P Á G I N A S

export type MenuPage =
  | 'menu'
  | 'como'
  | 'configuracoes'
  | 'guardar'
  | 'exportar'
  | 'trazer'
  | 'apagar';

interface MenuPagesProps {
  place: 'capa' | 'clareira' | 'mata';
  firstPage?: MenuPage; // a que abre. Padrão: o próprio Menu
  onClose: () => void;
  onShowCover?: () => void;
}

export function MenuPages({
  place,
  firstPage = 'menu',
  onClose,
  onShowCover,
}: MenuPagesProps) {
  const [page, setPage] = useState<MenuPage>(firstPage);
  // Fechar a página que abriu fecha tudo. As outras voltam à de antes.
  const goBackTo = (previous: MenuPage) => () =>
    page === firstPage ? onClose() : setPage(previous);
  const backToMenu = goBackTo('menu');
  const backToSave = goBackTo('guardar');

  switch (page) {
    case 'menu':
      return (
        <Modal key={page} title="Menu" placement="side" onClose={onClose}>
          <FirstPage
            place={place}
            onClose={onClose}
            onOpen={setPage}
            onShowCover={onShowCover}
          />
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

function FirstPage({ place, onClose, onOpen, onShowCover }: FirstPageProps) {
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
      {onShowCover !== undefined && (
        <Button className={ROW_CLASS} onClick={onShowCover}>
          Capa
        </Button>
      )}
    </div>
  );
}
