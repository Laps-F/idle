/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/BondBlock.tsx
 * O que faz: o laço de um encantado, na página dele na Fogueira: o nível e o título, a barra até o
 * próximo, os bônus que já dá, o próximo marco e as quadras liberadas. As regras ficam em
 * src/domain/bonds.ts.
 */

import type { BondView } from '../../store/bondSelectors';
import { formatNumber } from '../../utils/format';
import { BONUS_LABELS } from '../theme';
import { Meter } from '../ui/Meter';

// =============================================================================
// =============================================================================
// L A Ç O

export function BondBlock({ bond }: { bond: BondView }) {
  const heading = bond.title === null ? `Laço ${bond.level}` : `Laço ${bond.level}, ${bond.title}`;
  const progress = `${formatNumber(bond.into)} de ${formatNumber(bond.needed)} Rastros de laço`;

  return (
    <section className="space-y-1" aria-label={`Laço com ${bond.name}`}>
      <h3 className="font-display text-xl leading-tight">{heading}</h3>
      <Meter fraction={bond.fraction} label={`Laço com ${bond.name}`} className="h-2.5 max-w-md" />
      <p>
        {progress} para o nível {bond.level + 1}. {describeBonuses(bond)}
      </p>
      {bond.nextMilestone !== null && (
        <p>
          Próximo marco: {bond.nextMilestone.title}, no nível {bond.nextMilestone.level}{' '}
          (faltam {formatNumber(bond.nextMilestone.missing)} Rastros de laço).
        </p>
      )}
      <p className="text-sm">
        As pegadas de laço, na expedição, apertam o laço de quem está em campo ao pegar.
      </p>
      {bond.verses.map((verse) => (
        <p key={verse} className="pt-1 whitespace-pre-line">
          {verse}
        </p>
      ))}
    </section>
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
