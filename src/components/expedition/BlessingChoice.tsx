/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/BlessingChoice.tsx
 * O que faz: a escolha de bênção, que cobre o mapa quando a barra de bênção
 * enche. A partida fica parada até a escolha. Cada bênção é um cartão com a
 * tecla (1, 2 ou 3), o nome, o dono (nas de encantado), o efeito e quantas
 * vezes já foi escolhida. Um clique no cartão escolhe; as teclas estão em
 * src/components/hooks/useExpeditionKeyboard.ts.
 *
 * Com a expedição pausada, a escolha some e o aviso de pausa fica no lugar. Ao
 * continuar, ela volta.
 *
 * Mapa:
 *   1. Escolha
 */

import { selectBlessingOffer } from '../../store/expeditionSelectors';
import type { BlessingOfferView } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';

// =============================================================================
// =============================================================================
// E S C O L H A

// Cobre o mapa com a tinta transparente por cima, como o aviso de pausa
const OVERLAY_CLASS =
  'absolute inset-0 flex flex-col items-center justify-center gap-3 bg-tinta/75 p-4 ' +
  'text-center text-jornal';

const CARD_CLASS =
  'flex w-full flex-col gap-1 border-2 border-tinta bg-jornal p-3 text-left text-tinta ' +
  'hover:bg-jornal/85 focus-visible:outline-2 focus-visible:outline-jornal sm:w-56';

type BlessingOption = BlessingOfferView['options'][number];

// Escolha de bênção por cima do mapa. Sem escolha aberta, não aparece.
export function BlessingChoice() {
  const offer = useGameStore(selectBlessingOffer);
  const chooseBlessing = useGameStore((store) => store.chooseBlessing);

  if (offer === null) {
    return null;
  }

  return (
    <div className={OVERLAY_CLASS} role="dialog" aria-label="Escolha uma bênção">
      <p className="font-display text-3xl leading-none">
        {offer.isGift ? 'Prêmio: uma bênção' : 'Uma bênção'}
      </p>
      <p className="text-sm">A partida está parada. Escolha com 1, 2 ou 3, ou com um clique.</p>
      <ul className="flex w-full flex-wrap items-stretch justify-center gap-2">
        {offer.options.map((option, index) => (
          <li key={option.id} className="flex">
            <BlessingCard option={option} onChoose={() => chooseBlessing(index)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

// Um cartão de bênção. "Vez" conta a próxima: a primeira é 1 de 5, por exemplo.
function BlessingCard({ option, onChoose }: { option: BlessingOption; onChoose: () => void }) {
  return (
    <button type="button" className={CARD_CLASS} onClick={onChoose}>
      <span className="text-xs font-bold">Tecla {option.key}</span>
      <span className="font-display text-lg leading-none">{option.name}</span>
      <span className="text-xs font-semibold">
        {option.ownerName === null ? 'Para a comitiva toda' : `Só para: ${option.ownerName}`}
      </span>
      <span className="text-sm">{option.description}</span>
      <span className="mt-auto text-xs">
        Vez {option.stacks + 1} de {option.maxStacks}
      </span>
    </button>
  );
}
