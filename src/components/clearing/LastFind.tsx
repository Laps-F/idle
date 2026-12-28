/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/LastFind.tsx
 * O que faz: a última coisa que aconteceu na luta, numa linha no pé da clareira: amuleto, Rastro,
 * Oferenda, nível, chefe, estágio e Rebrota. Derrota de visagem comum não entra: já aparece nas
 * marcas e nas Patacas. Até 28/12/2026 era uma lista de seis linhas.
 *
 * Mapa:
 *   1. Último achado
 *   2. Texto e ícone de cada tipo
 */

import {
  Crown,
  Footprints,
  Gem,
  Hammer,
  Hourglass,
  Skull,
  Sparkles,
  TreeDeciduous,
  TrendingUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import type { LogEntry } from '../../store/eventViews';
import { formatCount, formatNumber } from '../../utils/format';
import type { Find, FindKind } from '../hooks/useLastFind';
import { RARITY_LABELS } from '../theme';

// =============================================================================
// =============================================================================
// Ú L T I M O   A C H A D O

const ICON_SIZE = 20;

const LINE_CLASS =
  'relative z-10 mx-auto flex w-max max-w-full items-center gap-2 px-3 pb-4 font-bold ' +
  'lg:absolute lg:bottom-4 lg:left-1/2 lg:-translate-x-1/2 lg:p-0';

export function LastFind({ find }: { find: Find | null }) {
  if (find === null) {
    return null;
  }

  const Icon = FIND_ICONS[find.kind];
  return (
    <p className={LINE_CLASS} aria-label="O que aconteceu">
      <Icon size={ICON_SIZE} aria-hidden="true" className="shrink-0" />
      {describeFind(find)}
    </p>
  );
}


// =============================================================================
// =============================================================================
// T E X T O   E   Í C O N E   D E   C A D A   T I P O

const FIND_ICONS: Record<FindKind, LucideIcon> = {
  bossDefeated: Crown,
  bossAppeared: Skull,
  bossFailed: Hourglass,
  stageAdvanced: TrendingUp,
  drop: Sparkles,
  trail: Footprints,
  levelUp: TrendingUp,
  amuletFound: Gem,
  amuletSalvaged: Hammer,
  rebrota: TreeDeciduous,
};

function describeFind(entry: Find): string {
  const amount = formatNumber(entry.amount);
  const shavings = formatCount(entry.amount, 'Cavaco', 'Cavacos');
  const roots = formatCount(entry.count, 'Raiz nova', 'Raízes novas');

  switch (entry.kind) {
    case 'bossDefeated':
      return `${entry.name} foi vencido: +${amount} Patacas`;
    case 'bossAppeared':
      return `${entry.name} entrou em campo`;
    case 'bossFailed':
      return `O tempo acabou e ${entry.name} escapou`;
    case 'stageAdvanced':
      return `A comitiva chegou ao estágio ${amount}`;
    case 'drop':
      return `Oferenda encontrada: ${entry.name} +${amount}`;
    case 'trail':
      return `Rastro encontrado: ${entry.name} +${amount}`;
    case 'levelUp':
      return `${entry.name} subiu para o nível ${amount}`;
    case 'amuletFound':
      return `Amuleto encontrado: ${entry.name}${describeRarity(entry)}`;
    case 'amuletSalvaged':
      return `${entry.name}${describeRarity(entry)} virou ${shavings}`;
    case 'rebrota':
      return `Edição ${entry.amount} começou: a clareira rebrotou com ${roots}`;
  }
}

// Raridade entre parênteses, para as linhas de amuleto: " (raro)"
function describeRarity(entry: LogEntry): string {
  return entry.rarity === undefined ? '' : ` (${RARITY_LABELS[entry.rarity].toLowerCase()})`;
}
