/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/modals/Modal.tsx
 * O que faz: a janela que abre por cima do jogo. Escurece o fundo, recebe o
 * foco do teclado e fecha com Esc quando o fechamento é permitido. O foco vai para o
 * elemento com "data-autofocus", se houver um.
 *
 * O Menu usa a mesma janela encostada à esquerda (placement "side"), com o jogo à vista.
 */

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

// =============================================================================
// =============================================================================
// J A N E L A

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose?: () => void; // sem esse campo, a janela só fecha por um botão do conteúdo
  width?: 'normal' | 'wide';
  placement?: 'center' | 'side'; // no meio, ou encostada à esquerda, na altura toda
  panelClassName?: string; // classes a mais no painel (por exemplo, uma animação de entrada)
}

const WIDTH_CLASSES = { normal: 'max-w-md', wide: 'max-w-3xl' } as const;

// Fundo escurecido que cobre a tela. Em tela baixa, a janela rola dentro dele.
const OVERLAY_CLASS =
  'fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-tinta/70 p-4 ' +
  'sm:items-center';

const SIDE_OVERLAY_CLASS = 'fixed inset-0 z-50 flex bg-tinta/40';
const SIDE_PANEL_CLASS =
  'h-dvh w-full max-w-md overflow-y-auto border-tinta bg-jornal p-5 outline-none sm:border-r-4 ' +
  'sm:p-7';

const PANEL_CLASS = 'w-full border-4 border-tinta bg-jornal p-5 outline-none';

// Janela por cima do jogo, com título e conteúdo
export function Modal({
  title,
  children,
  onClose,
  width = 'normal',
  placement = 'center',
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

  useEffect(() => {
    if (onClose === undefined) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className={isSide ? SIDE_OVERLAY_CLASS : OVERLAY_CLASS}>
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
