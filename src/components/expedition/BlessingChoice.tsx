/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/BlessingChoice.tsx
 * O que faz: a escolha de bênção, que aparece quando a barra de bênção enche ou um prêmio da mata
 * dá uma. A partida fica parada até a escolha, com a luta à vista embaixo. São folhas penduradas
 * num varal, cada uma com a tecla (1, 2 ou 3), o desenho, o nome, o dono (nas de encantado), o
 * efeito e quantas vezes já foi escolhida.
 *
 * Um clique ou Enter escolhe. O espaço só vale depois de um instante (hooks/useSpaceGuard.ts):
 * quem vinha batendo com ele escolheria a primeira sem ler. As teclas 1, 2 e 3 estão em
 * src/components/hooks/useExpeditionKeyboard.ts.
 *
 * Com a expedição pausada, a escolha some e os detalhes ficam no lugar. Ao continuar, ela volta.
 */

import { useEffect, useRef } from 'react';

import { selectBlessingOffer } from '../../store/expeditionSelectors';
import type { BlessingOfferView } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';
import { BlessingDrawing, Marks, Peg, Wire } from '../forest/Clothesline';
import { getTilt } from '../forest/tilt';
import { useFocusInside } from '../hooks/useFocusInside';
import { useSpaceGuard } from '../hooks/useSpaceGuard';
import { Figure } from '../ui/Figure';

// =============================================================================
// =============================================================================
// E S C O L H A

type BlessingOption = BlessingOfferView['options'][number];

// Sem escolha aberta, não aparece
export function BlessingChoice() {
  const offer = useGameStore(selectBlessingOffer);
  return offer === null ? null : <Cards offer={offer} />;
}

function Cards({ offer }: { offer: BlessingOfferView }) {
  const chooseBlessing = useGameStore((store) => store.chooseBlessing);
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusInside(panelRef);
  useSpaceGuard();

  useEffect(() => {
    panelRef.current?.querySelector('button')?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={panelRef}
      className="mata-escolha"
      role="dialog"
      aria-modal="true"
      aria-label="Escolha uma bênção"
    >
      <Wire hasPaper />
      <ul className="mata-cartas">
        {offer.options.map((option, index) => (
          <li key={option.id} className="flex">
            <Card option={option} index={index} onChoose={() => chooseBlessing(index)} />
          </li>
        ))}
      </ul>
      <p className="mata-aviso">
        <strong>{offer.isGift ? 'Prêmio: uma bênção.' : 'Uma bênção.'}</strong> A partida está
        parada. Escolha com 1, 2 ou 3, ou com um clique.
      </p>
    </div>
  );
}

interface CardProps {
  option: BlessingOption;
  index: number;
  onChoose: () => void;
}

// "Vez" conta a próxima: a primeira é 1 de 3, por exemplo
function Card({ option, index, onChoose }: CardProps) {
  const { ownerId, ownerName, stacks, maxStacks } = option;

  return (
    <button type="button" className="mata-carta" style={getTilt(index)} onClick={onChoose}>
      <Peg />
      <kbd className="mata-tecla">
        <span className="sr-only">Tecla </span>
        {option.key}
      </kbd>
      <BlessingDrawing blessingId={option.id} />
      <span className="font-display text-[1.4em] leading-tight">{option.name}</span>
      <span className="mata-carta-faz">
        {option.cardText} <b>{option.cardNumber}</b>
      </span>
      <span className="mata-carta-pe">
        {ownerId !== null && (
          <span className="mata-dono" aria-hidden="true">
            <Figure figureId={ownerId} label="" paper="var(--color-jornal)" />
          </span>
        )}
        {ownerName === null ? (
          <span className="sr-only">Para a comitiva toda</span>
        ) : (
          <span className="text-[0.9em]">Só para: {ownerName}</span>
        )}
      </span>
      <Marks filled={stacks + 1} total={maxStacks} />
      <span className="sr-only">
        Vez {stacks + 1} de {maxStacks}
      </span>
    </button>
  );
}
