/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/LastFind.tsx
 * O que faz: a última coisa que aconteceu na luta, numa linha no pé da clareira: amuleto, Rastro,
 * Oferenda, nível, chefe, estágio e Rebrota. Derrota de visagem comum não entra: já aparece nas
 * marcas e nas Patacas. Até 28/12/2026 era uma lista de seis linhas.
 *
 * Mapa:
 *   1. Último achado
 *   2. Desenho e texto de cada tipo
 */

import type { LogEntry } from '../../store/eventViews';
import { formatCount, formatNumber } from '../../utils/format';
import { getAmuletArtName, getEnemyArtName, getOfferingArtName } from '../art/placeArt';
import type { Find } from '../hooks/useLastFind';
import { RARITY_LABELS } from '../theme';
import { Drawing } from '../ui/Drawing';
import { Figure } from '../ui/Figure';

// =============================================================================
// =============================================================================
// Ú L T I M O   A C H A D O

const LINE_CLASS =
  'relative z-10 mx-auto flex w-max max-w-full items-center gap-2 px-3 pb-4 font-bold ' +
  'lg:absolute lg:bottom-4 lg:left-1/2 lg:-translate-x-1/2 lg:p-0';

export function LastFind({ find }: { find: Find | null }) {
  if (find === null) {
    return null;
  }

  return (
    <p className={LINE_CLASS} aria-label="O que aconteceu">
      <span className="shrink-0" aria-hidden="true">
        <FindDrawing find={find} />
      </span>
      {describeFind(find)}
    </p>
  );
}


// =============================================================================
// =============================================================================
// D E S E N H O   E   T E X T O   D E   C A D A   T I P O

const DRAWING_CLASS = 'size-8 [--papel:var(--cena)] [--sobra:transparent]';

// O desenho do que aconteceu. Quem ainda não tem desenho novo mostra o antigo (Figure).
function FindDrawing({ find }: { find: Find }) {
  const name = getFindArtName(find);

  return name === null ? (
    <Figure figureId={find.artId ?? ''} label="" paper="var(--cena)" className={DRAWING_CLASS} />
  ) : (
    <Drawing name={name} className={DRAWING_CLASS} />
  );
}

function getFindArtName({ kind, artId = '' }: Find): string | null {
  switch (kind) {
    case 'bossDefeated':
    case 'bossAppeared':
    case 'bossFailed':
      return getEnemyArtName(artId);
    case 'drop':
      return getOfferingArtName(artId);
    case 'amuletFound':
      return getAmuletArtName(artId);
    case 'levelUp':
      return null; // o rosto de quem subiu
    case 'amuletSalvaged':
      return 'icone-cavaco';
    case 'trail':
      return 'icone-rastro';
    case 'stageAdvanced':
      return 'icone-passo';
    case 'rebrota':
      return 'icone-juazeiro';
  }
}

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
