/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/header/SaveMenu.tsx
 * O que faz: a página "Guardar o jogo" do Menu: exportar uma cópia, trazer uma cópia e, separado
 * por um filete, apagar tudo. O jogo já grava sozinho no navegador. Isto serve para levar o jogo a
 * outro lugar ou recomeçar. Até 28/12/2026 os três botões ficavam no cabeçalho.
 *
 * Não aparece no Menu da mata, para ninguém apagar o jogo no meio da luta.
 */

import { Button } from '../ui/Button';

// =============================================================================
// =============================================================================
// G U A R D A R   O   J O G O

const ROW_CLASS = 'w-full justify-start';

interface SaveMenuProps {
  onExport: () => void;
  onImport: () => void;
  onReset: () => void;
}

export function SaveMenu({ onExport, onImport, onReset }: SaveMenuProps) {
  return (
    <div className="space-y-3">
      <p>
        O jogo grava sozinho neste navegador. A cópia serve para levar a outro lugar.
      </p>
      <Button variant="solid" className={ROW_CLASS} onClick={onExport} data-autofocus>
        Exportar cópia
      </Button>
      <Button className={ROW_CLASS} onClick={onImport}>
        Trazer uma cópia
      </Button>
      <hr className="border-t-2 border-tinta" />
      <Button className={ROW_CLASS} onClick={onReset}>
        Apagar tudo
      </Button>
    </div>
  );
}
