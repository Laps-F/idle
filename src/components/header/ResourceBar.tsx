/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/header/ResourceBar.tsx
 * O que faz: mostra os recursos de quem joga: Patacas, Raízes, Cavacos e Oferendas.
 * Só formata os números que recebe do seletor. Em jogo começado do zero, cada um aparece junto com
 * o lugar que usa ele.
 */

import { Coins, Hammer, Sprout } from 'lucide-react';

import { selectHeaderView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatNumber } from '../../utils/format';
import { useOpenDoors } from '../guide/guideProgress';

// =============================================================================
// =============================================================================
// R E C U R S O S

const ICON_SIZE = 18;

// Patacas em destaque, Raízes e Cavacos quando houver e uma etiqueta por Oferenda
export function ResourceBar() {
  const header = useGameStore(selectHeaderView);
  const { has } = useOpenDoors();
  const items = has('preparo') || has('fogueira') ? header.items : [];

  return (
    <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      <div className="flex items-center gap-1.5" title="Patacas">
        <dt className="flex items-center gap-1.5">
          <Coins size={ICON_SIZE} aria-hidden="true" />
          <span className="sr-only">Patacas</span>
        </dt>
        <dd className="font-display text-xl leading-none">{formatNumber(header.gold)}</dd>
        <span aria-hidden="true">Patacas</span>
      </div>

      {header.roots > 0 && has('juazeiro') && (
        <div className="flex items-center gap-1.5" title="Raízes">
          <dt className="flex items-center gap-1.5">
            <Sprout size={ICON_SIZE} aria-hidden="true" />
            <span className="sr-only">Raízes</span>
          </dt>
          <dd className="font-display text-xl leading-none">{formatNumber(header.roots)}</dd>
        </div>
      )}

      {header.hasFoundAmulets && has('amuletos') && (
        <div className="flex items-center gap-1.5" title="Cavacos">
          <dt className="flex items-center gap-1.5">
            <Hammer size={ICON_SIZE} aria-hidden="true" />
            <span className="sr-only">Cavacos</span>
          </dt>
          <dd className="font-display text-xl leading-none">{formatNumber(header.shavings)}</dd>
        </div>
      )}

      {items.map((item) => (
        <div key={item.id} className="flex items-baseline gap-1.5">
          <dt className="text-tinta/70">{item.name}</dt>
          <dd className="font-bold">{formatNumber(item.amount)}</dd>
        </div>
      ))}
    </dl>
  );
}
