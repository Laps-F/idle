/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/GoldChip.tsx
 * O que faz: as placas de papel com um desenho, um número e o nome dele: as Patacas, na clareira e
 * na Venda, e as Raízes, no Juazeiro.
 */

import type { ReactNode } from 'react';

import { selectHeaderView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatNumber } from '../../utils/format';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// P L A C A S

interface ChipProps {
  drawing: string;
  children: ReactNode;
}

export function Chip({ drawing, children }: ChipProps) {
  return (
    <p className="flex items-center gap-2 border-2 border-tinta bg-jornal px-3 py-1 font-bold">
      <Drawing name={drawing} className="size-6 shrink-0" />
      {children}
    </p>
  );
}

interface GoldChipProps {
  isShort?: boolean; // em tela estreita, só o desenho e o número
}

// Quantas Patacas a pessoa tem
export function GoldChip({ isShort = false }: GoldChipProps) {
  const gold = useGameStore((store) => selectHeaderView(store).gold);

  return (
    <Chip drawing="icone-pataca">
      <span className="font-display text-2xl font-normal leading-none">{formatNumber(gold)}</span>
      <span className={isShort ? 'max-sm:sr-only' : ''}>Patacas</span>
    </Chip>
  );
}
