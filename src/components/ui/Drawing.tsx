/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/ui/Drawing.tsx
 * O que faz: põe na página um desenho de src/components/art/places pelo nome. Sem "label", é só
 * enfeite, e o leitor de tela passa por cima.
 */

import { getDrawing } from '../art/placeArt';

// =============================================================================
// =============================================================================
// D E S E N H O

interface DrawingProps {
  name: string; // nome do arquivo, sem ".svg"
  label?: string;
  className?: string;
}

export function Drawing({ name, label, className = '' }: DrawingProps) {
  const art = getDrawing(name);
  if (art === null) {
    return null;
  }

  const reading =
    label === undefined ? ({ 'aria-hidden': true } as const) : { role: 'img', 'aria-label': label };
  return (
    <svg
      viewBox={art.viewBox}
      {...reading}
      className={className}
      dangerouslySetInnerHTML={{ __html: art.inside }}
    />
  );
}
