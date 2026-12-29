/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/Clothesline.tsx
 * O que faz: as peças do varal de bênçãos, que as cartas e os detalhes usam: o fio, o pregador, o
 * desenho de cada bênção e as marcas de quantas vezes ela já foi escolhida.
 */

import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// F I O   E   P R E G A D O R

export function Wire({ hasPaper = false }: { hasPaper?: boolean }) {
  return (
    <svg
      className="mata-fio"
      viewBox="0 0 600 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
    >
      {hasPaper && (
        <path
          d="M0 4 Q300 30 600 5"
          stroke="var(--color-jornal)"
          strokeWidth="8"
          vectorEffect="non-scaling-stroke"
        />
      )}
      <path
        d="M0 4 Q300 30 600 5"
        stroke="currentColor"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function Peg() {
  return (
    <svg className="mata-prego" viewBox="0 0 20 34" aria-hidden="true">
      <path
        d="M4 1 L16 0 L15 33 L6 34 Z"
        fill="currentColor"
        stroke="var(--color-jornal)"
        strokeWidth="2.4"
      />
      <path d="M9 14 L12 14 L11 32 L9.4 32 Z" fill="var(--color-jornal)" />
    </svg>
  );
}


// =============================================================================
// =============================================================================
// D E S E N H O   E   M A R C A S

const BLESSING_ART: Record<string, string> = {
  'mao-benta': 'icone-mao',
  'vento-a-favor': 'icone-ventania',
  'olho-comprido': 'icone-olho',
  'dois-caminhos': 'icone-caminhos',
  'corpo-fechado': 'icone-camisa',
  'agua-benta': 'icone-cuia',
  'pe-ligeiro': 'icone-passo',
  'paciencia-de-santo': 'icone-vela',
  'chamado-do-rastro': 'icone-rastro',
  'gorro-encantado': 'icone-gorro',
  'pes-bem-virados': 'icone-virado',
  'voz-do-rio': 'icone-concha',
  'montada-no-caititu': 'icone-caititu',
  'olhos-de-brasa': 'icone-brasa',
};

// Bênção nova, ainda sem desenho, mostra a semente
export function BlessingDrawing({ blessingId }: { blessingId: string }) {
  return <Drawing name={BLESSING_ART[blessingId] ?? 'icone-semente'} />;
}

// Losangos cheios: quantas vezes, de quantas cabem
export function Marks({ filled, total }: { filled: number; total: number }) {
  return (
    <span className="mata-marcas" role="img" aria-label={`${filled} de ${total}`}>
      {Array.from({ length: total }, (_, index) => (
        <i key={index} className={index < filled ? 'cheio' : ''} />
      ))}
    </span>
  );
}
