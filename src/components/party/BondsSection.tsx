/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/party/BondsSection.tsx
 * O que faz: a seção "Laços" do Almanaque. Uma folha por encantado conquistado,
 * com o nível e o título do laço, a barra até o próximo nível, os bônus que o
 * laço já dá, o próximo marco e as quadras liberadas. As regras ficam em
 * src/domain/bonds.ts.
 *
 * Mapa:
 *   1. Seção
 *   2. Folha de laço
 */

import { selectBondViews } from '../../store/bondSelectors';
import type { BondView } from '../../store/bondSelectors';
import { useGameStore } from '../../store/useGameStore';
import { formatNumber } from '../../utils/format';
import { BONUS_LABELS } from '../theme';
import { Meter } from '../ui/Meter';

// =============================================================================
// =============================================================================
// S E Ç Ã O

// Título, explicação curta e uma folha por encantado conquistado
export function BondsSection() {
  const bonds = useGameStore(selectBondViews);

  if (bonds.length === 0) {
    return null;
  }

  return (
    <section aria-label="Laços" className="space-y-2">
      <h3 className="font-display text-lg leading-tight">Laços</h3>
      <p className="text-xs">
        Depois dos pactos, as pegadas da expedição viram pegadas de laço. Cada uma aperta o laço de
        quem está em campo ao pegar: troque para quem você quer fortalecer.
      </p>
      <ul className="space-y-2">
        {bonds.map((bond) => (
          <BondSheet key={bond.id} bond={bond} />
        ))}
      </ul>
    </section>
  );
}


// =============================================================================
// =============================================================================
// F O L H A   D E   L A Ç O

// Nível, título, barra, bônus, próximo marco e quadras de um encantado
function BondSheet({ bond }: { bond: BondView }) {
  const heading = bond.title === null ? `Laço ${bond.level}` : `Laço ${bond.level}, ${bond.title}`;
  const progress = `${formatNumber(bond.into)} de ${formatNumber(bond.needed)} Rastros de laço`;

  return (
    <li className="border-2 border-tinta p-2" aria-label={`Laço com ${bond.name}`}>
      <p className="text-sm">
        <strong>{bond.name}</strong>: {heading}
      </p>
      <Meter fraction={bond.fraction} label={`Laço com ${bond.name}`} className="mt-1 h-2" />
      <p className="mt-1 text-xs">
        {progress} para o nível {bond.level + 1}.
      </p>
      <p className="text-xs">{describeBonuses(bond)}</p>
      {bond.nextMilestone !== null && (
        <p className="text-xs">
          Próximo marco: {bond.nextMilestone.title}, no nível {bond.nextMilestone.level} (faltam{' '}
          {formatNumber(bond.nextMilestone.missing)} Rastros de laço).
        </p>
      )}
      {bond.verses.map((verse) => (
        <p key={verse} className="mt-2 whitespace-pre-line text-xs italic leading-snug">
          {verse}
        </p>
      ))}
    </li>
  );
}

// "+15% de dano do Saci; +3% de velocidade de ataque para toda a clareira"
function describeBonuses(bond: BondView): string {
  if (bond.level === 0) {
    return 'Ainda sem bônus.';
  }

  const personal = `+${Math.round(bond.personalBonus * 100)}% de dano para ${bond.name}`;

  if (bond.originBonus <= 0 || bond.originStat === null) {
    return `Bônus: ${personal}.`;
  }

  const origin = `+${Math.round(bond.originBonus * 100)}% ${BONUS_LABELS[bond.originStat]}`;
  return `Bônus: ${personal}; ${origin} para toda a clareira, mesmo fora da comitiva.`;
}
