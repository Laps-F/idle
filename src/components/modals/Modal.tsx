/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/modals/Modal.tsx
 * O que faz: a janela que abre por cima do jogo. Escurece o fundo, recebe o
 * foco do teclado e fecha com Esc quando o fechamento é permitido. O foco vai para o
 * elemento com "data-autofocus", se houver um.
 *
 * O Tab dá a volta dentro dela: o que está atrás não recebe foco. Com closesOnEnter, o Enter fecha
 * enquanto o foco está na própria janela. O espaço não: na mata ele é o golpe especial, e quem
 * ainda o aperta quando a partida acaba fecharia a volta sem ler.
 *
 * O Menu usa a mesma janela encostada à esquerda (placement "side"), com o jogo à vista. A volta da
 * expedição põe a clareira atrás dela (backdrop).
 */

import { useEffect, useId, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';

// =============================================================================
// =============================================================================
// J A N E L A

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose?: () => void; // sem esse campo, a janela só fecha por um botão do conteúdo
  width?: keyof typeof WIDTH_CLASSES;
  closesOnEnter?: boolean; // janela só de ler: o Enter fecha. Padrão: não
  placement?: 'center' | 'side'; // no meio, ou encostada à esquerda, na altura toda
  backdrop?: ReactNode; // a cena atrás dela, no lugar do escuro: a janela vira uma tela inteira
  panelClassName?: string; // classes a mais no painel (por exemplo, uma animação de entrada)
}

const WIDTH_CLASSES = { normal: 'max-w-md', medium: 'max-w-2xl', wide: 'max-w-3xl' } as const;

// Fundo escurecido que cobre a tela. Em tela baixa, a janela rola dentro dele.
const OVERLAY_CLASS =
  'fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-tinta/70 p-4';

const SIDE_OVERLAY_CLASS = 'fixed inset-0 z-50 flex bg-tinta/40';
const SIDE_PANEL_CLASS =
  'h-dvh w-full max-w-md overflow-y-auto border-tinta bg-jornal p-5 outline-none sm:border-r-4 ' +
  'sm:p-7';

// Centrada pela margem, e não pelo fundo: janela mais alta que a tela começa no título, e rola
const PANEL_CLASS = 'relative w-full sm:my-auto border-4 border-tinta bg-jornal p-5 outline-none';

// Janela por cima do jogo, com título e conteúdo
export function Modal({
  title,
  children,
  onClose,
  width = 'normal',
  closesOnEnter = false,
  placement = 'center',
  backdrop,
  panelClassName = '',
}: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isSide = placement === 'side';
  const panelClass = isSide ? SIDE_PANEL_CLASS : `${PANEL_CLASS} ${WIDTH_CLASSES[width]}`;

  useEffect(() => {
    const target = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]');
    (target ?? panelRef.current)?.focus({ preventScroll: true }); // a folha abre no começo
  }, []);

  useFocusInside(panelRef);

  useEffect(() => {
    if (onClose === undefined) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      const isEnterOnPanel =
        closesOnEnter && !event.repeat && document.activeElement === panelRef.current;

      if (event.key === 'Escape' || (event.key === 'Enter' && isEnterOnPanel)) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, closesOnEnter]);

  return (
    <div className={isSide ? SIDE_OVERLAY_CLASS : OVERLAY_CLASS}>
      {backdrop !== undefined && <div className="fixed inset-0">{backdrop}</div>}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`${panelClass} ${panelClassName}`}
      >
        <h2 id={titleId} className="mb-3 font-display text-2xl leading-tight">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}


// =============================================================================
// =============================================================================
// F O C O   D E N T R O   D A   J A N E L A

const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea, summary, a[href]';

// Tab no último volta ao primeiro, e Shift+Tab no primeiro vai ao último
function useFocusInside(panelRef: RefObject<HTMLDivElement | null>): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const panel = panelRef.current;
      const isOnTop = [...document.querySelectorAll('[aria-modal=true]')].at(-1) === panel;

      if (event.key !== 'Tab' || panel === null || !isOnTop) {
        return;
      }

      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const active = document.activeElement;
      const edge = event.shiftKey ? items[0] : items.at(-1);
      const isOutside = !panel.contains(active) || active === panel;

      if (items.length === 0) {
        event.preventDefault();
      } else if (active === edge || isOutside) {
        event.preventDefault();
        (event.shiftKey ? items.at(-1) : items[0])?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [panelRef]);
}
