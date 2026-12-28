/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/LifeBar.tsx
 * O que faz: uma barra de vida da mata: a de quem está em campo, a de quem espera e a do
 * Corpo-Seco. Anda por fora do React e diz a porcentagem ao leitor de tela.
 */

import type { ReactNode } from 'react';

import type { GameSnapshot } from '../../store/types';
import { useStoreMeter } from '../hooks/useStoreMeter';
import { useStoreRead } from '../hooks/useStoreRead';

// =============================================================================
// =============================================================================
// B A R R A   D E   V I D A

const writeValue = (bar: HTMLElement, share: number): void => {
  const value = String(Math.round(100 * Math.min(1, Math.max(0, share))));
  if (bar.getAttribute('aria-valuenow') !== value) {
    bar.setAttribute('aria-valuenow', value);
    bar.setAttribute('aria-valuetext', `${value}%`);
  }
};

interface LifeBarProps {
  label: string;
  read: (snapshot: GameSnapshot) => number; // de 0 a 1. Precisa ser uma função estável
  className?: string;
  fillClass?: string;
  children?: ReactNode; // marcas por cima da barra
}

export function LifeBar({
  label,
  read,
  className = '',
  fillClass = 'bg-urucum',
  children,
}: LifeBarProps) {
  const barRef = useStoreRead<HTMLDivElement>(read, writeValue);
  const fillRef = useStoreMeter(read);

  return (
    <div
      ref={barRef}
      className={`mata-barra ${className}`}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div ref={fillRef} className={`meter-fill ${fillClass}`} />
      {children}
    </div>
  );
}
