/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/hooks/useExpeditionKeyboard.ts
 * O que faz: liga o teclado à expedição. As setas ou W, A, S e D viram a
 * direção em que a personagem anda (setMoveInput), a barra de espaço pede o
 * golpe especial (triggerSpecial) e as teclas 1, 2 e 3 (em cima das letras ou
 * no teclado numérico) pedem para trocar quem está em campo (swapFighter). Com
 * a escolha de bênção aberta, as teclas 1, 2 e 3 escolhem a bênção
 * (chooseBlessing).
 *
 * Detalhes: P e Esc abrem a tela da mata parada (src/components/forest/DetailsSheet.tsx), que
 * também abre quando a janela perde o foco. Com ela aberta, nenhuma tecla chega ao jogo: quem fecha
 * é ela, com P, Esc ou "Continuar". Setas, 1, 2, 3 e o resto não continuam a partida desde
 * 28/12/2026: agora há o que ler ali, e quem esbarrava numa tecla voltava para o meio do bando.
 *
 * As teclas são lidas pela posição no teclado (event.code), então W, A, S e D
 * funcionam igual em qualquer layout. Enquanto a pessoa escreve numa caixa de
 * texto (importar salvamento, por exemplo), as teclas não movem a personagem.
 * Com o foco num botão ou na barra de volume, as teclas continuam sendo do jogo:
 * quem mexeu no som com o mouse volta a andar sem clicar em mais nada.
 */

import { useEffect, useRef } from 'react';

import { selectBlessingOffer, selectIsExpeditionPaused } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';

// =============================================================================
// =============================================================================
// T E C L A D O

// Tecla do golpe especial
const SPECIAL_KEY = 'Space';

// Tecla que abre os detalhes. Esc também: é a que todo mundo tenta primeiro. Em tela cheia o
// navegador fica com ela, e por isso nada depende só dela.
const DETAILS_KEY = 'KeyP';

// Teclas que põem em campo cada um de quem saiu: a posição dele (0 é a tecla 1)
const SWAP_KEYS: Record<string, number> = {
  Digit1: 0,
  Digit2: 1,
  Digit3: 2,
  Numpad1: 0,
  Numpad2: 1,
  Numpad3: 2,
};

// Cada tecla e a direção que ela soma: x para a direita, y para baixo
const KEY_DIRECTIONS: Record<string, { x: number; y: number }> = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

/**
 * Liga o teclado à expedição enquanto o componente estiver na tela.
 *
 * Casos de borda: teclas opostas juntas (esquerda e direita) se anulam. Ao
 * trocar de janela ou de aba, as teclas são soltas, porque o navegador não
 * avisa quando elas são soltas fora da página. Ao sair da tela, a personagem para.
 *
 * @param onOpenDetails Abre os detalhes, que pausam a partida.
 */
export function useExpeditionKeyboard(onOpenDetails: () => void): void {
  const openRef = useRef(onOpenDetails);
  const setMoveInput = useGameStore((store) => store.setMoveInput);
  const triggerSpecial = useGameStore((store) => store.triggerSpecial);
  const swapFighter = useGameStore((store) => store.swapFighter);
  const chooseBlessing = useGameStore((store) => store.chooseBlessing);

  useEffect(() => {
    openRef.current = onOpenDetails;
  });

  useEffect(() => {
    const pressed = new Set<string>();

    const publish = (): void => {
      let moveX = 0;
      let moveY = 0;

      for (const code of pressed) {
        moveX += KEY_DIRECTIONS[code]?.x ?? 0;
        moveY += KEY_DIRECTIONS[code]?.y ?? 0;
      }

      setMoveInput({ moveX: Math.sign(moveX), moveY: Math.sign(moveY) });
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      const snapshot = useGameStore.getState();
      if (selectIsExpeditionPaused(snapshot) || isTypingTarget(event.target)) {
        return;
      }
      const isChoosing = selectBlessingOffer(snapshot) !== null;

      // As setas e o espaço rolariam a página (ou apertariam o botão em foco)
      if (event.code === DETAILS_KEY || event.key === 'Escape') {
        if (!event.repeat && !isBehindDialog()) {
          releaseAll();
          openRef.current();
        }
      } else if (event.code === SPECIAL_KEY) {
        // Nas cartas de bênção ele aperta a que está em foco (useSpaceGuard.ts)
        if (!isChoosing) {
          event.preventDefault();
          triggerSpecial();
        }
      } else if (event.code in SWAP_KEYS) {
        const index = SWAP_KEYS[event.code] ?? 0;
        if (!isChoosing) {
          swapFighter(index);
        } else if (!event.repeat) {
          chooseBlessing(index); // segurada desde a troca, escolheria sem ler
        }
      } else if (event.code in KEY_DIRECTIONS) {
        event.preventDefault();
        pressed.add(event.code);
        publish();
      }
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
      if (pressed.delete(event.code)) {
        publish();
      }
    };

    const releaseAll = (): void => {
      pressed.clear();
      publish();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', releaseAll);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', releaseAll);
      releaseAll();
    };
  }, [
    setMoveInput,
    triggerSpecial,
    swapFighter,
    chooseBlessing,
  ]);
}

// Janela por cima da mata que não é a escolha de bênção: "Ajustes" ou o aviso de outra aba
function isBehindDialog(): boolean {
  const dialogs = [...document.querySelectorAll('[aria-modal=true]')];
  return dialogs.some((dialog) => !dialog.classList.contains('mata-escolha'));
}

// Diz se a tecla foi apertada dentro de uma caixa de texto. A barra de volume também é um
// <input>, mas nela não se escreve.
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement) || isSlider(target)) {
    return false;
  }

  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

// Barra de arrastar (o volume)
function isSlider(target: HTMLElement): boolean {
  return target instanceof HTMLInputElement && target.type === 'range';
}
