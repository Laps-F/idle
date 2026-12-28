/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/TreePlace.tsx
 * O que faz: o Juazeiro, onde fica o que atravessa a Rebrota. Cada galho é uma coluna com o desenho
 * dele, que escurece conforme cresce, e os nós para fincar Raízes. No pé da folha, quanto a Rebrota
 * renderia agora, o botão de rebrotar e a compra automática. Tudo chega pronto do seletor
 * selectJuazeiroPanel.
 *
 * Mapa:
 *   1. Placa e folha
 *   2. Galhos e nós
 *   3. Rebrota
 *   4. Compra automática
 */

import { useState } from 'react';

import { selectJuazeiroPanel } from '../../store/selectors';
import type {
  JuazeiroBranchView,
  JuazeiroNodeView,
  JuazeiroPanelView,
} from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatCount, formatDecimal, formatNumber, formatPercent } from '../../utils/format';
import { Chip } from '../clearing/GoldChip';
import { RebrotaConfirmModal } from '../rebrota/RebrotaConfirmModal';
import { Button } from '../ui/Button';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// P L A C A   E   F O L H A

// "1 Raiz", "12 Raízes"
function formatRoots(amount: number): string {
  return formatCount(amount, 'Raiz', 'Raízes');
}

// Embaixo do nome do lugar: as Raízes que dá para fincar, a edição e o que as fincadas já dão
export function TreeSummary() {
  const panel = useGameStore(selectJuazeiroPanel);

  return (
    <div className="flex flex-col gap-2 lg:items-center">
      <Chip drawing="icone-juazeiro">
        <span className="font-display text-2xl font-normal leading-none">
          {formatNumber(panel.freeRoots)}
        </span>
        {panel.freeRoots === 1 ? 'Raiz livre' : 'Raízes livres'}
      </Chip>
      <p className="border-2 border-tinta bg-jornal px-3 py-1 leading-snug max-lg:hidden">
        <strong>Edição {panel.edition}.</strong> {describeRoots(panel)}
      </p>
    </div>
  );
}

function describeRoots({ roots, rootsBonus }: JuazeiroPanelView): string {
  return roots === 0
    ? 'Cada Raiz fincada dá +5% de dano e de Patacas para sempre.'
    : `${formatCount(roots, 'Raiz fincada', 'Raízes fincadas')}: +${formatPercent(rootsBonus)} ` +
        'de dano e de Patacas para sempre.';
}

// Três colunas só quando cabem na folha, medida em letras: com texto grande, uma embaixo da outra.
// O galho do meio tem um nó a mais e os textos mais longos.
const BRANCHES_CLASS =
  'grid gap-x-8 gap-y-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto ' +
  '@min-[36rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]';

export function TreePlace() {
  const panel = useGameStore(selectJuazeiroPanel);

  return (
    <div className="flex flex-1 flex-col gap-4 lg:min-h-0">
      <p className="leading-snug lg:hidden">
        <strong>Edição {panel.edition}.</strong> {describeRoots(panel)}
      </p>
      <div className={BRANCHES_CLASS}>
        {panel.branches.map((branch) => (
          <Branch key={branch.id} branch={branch} />
        ))}
      </div>
      <RebrotaRow panel={panel} />
    </div>
  );
}


// =============================================================================
// =============================================================================
// G A L H O S   E   N Ó S

// O desenho de cada galho (src/components/art/places)
const BRANCH_DRAWINGS: Record<JuazeiroBranchView['id'], string> = {
  forca: 'icone-cerne',
  vento: 'icone-rede',
  lua: 'icone-rastro',
};

const MIN_INK = 60; // galho sem nenhum nó, em porcentagem de tinta

// A raiz quadrada faz os primeiros nós já mudarem o desenho de forma visível
function getInk(growth: number): string {
  const ink = Math.round(MIN_INK + (100 - MIN_INK) * Math.sqrt(growth));
  return `color-mix(in srgb, var(--color-tinta) ${ink}%, var(--color-jornal))`;
}

function Branch({ branch }: { branch: JuazeiroBranchView }) {
  return (
    <section className="flex flex-col leading-snug" aria-label={branch.name}>
      <span className="carved-line h-2" aria-hidden="true" />
      <div className="branch-grow" style={{ color: getInk(branch.growth) }}>
        <Drawing
          name={BRANCH_DRAWINGS[branch.id]}
          className="mx-auto my-2 h-28 w-auto lg:h-26 [@media(max-height:44rem)]:h-20"
        />
      </div>
      <h2 className="font-display text-xl leading-tight">{branch.name}</h2>
      <p className="text-sm">{branch.description}</p>
      <ul>
        {branch.nodes.map((node) => (
          <NodeRow key={node.id} node={node} />
        ))}
      </ul>
    </section>
  );
}

// Um nó: nome, nível, efeito e o botão de fincar Raízes nele
function NodeRow({ node }: { node: JuazeiroNodeView }) {
  const buyJuazeiroNode = useGameStore((store) => store.buyJuazeiroNode);

  return (
    <li className="flex items-center justify-between gap-2 border-t-2 border-tinta/25 py-1">
      <div className="min-w-0">
        <h3 className="font-bold leading-tight">
          {node.name}{' '}
          <span className="whitespace-nowrap font-normal">
            {node.level} de {node.maxLevel}
          </span>
        </h3>
        <p className="text-sm leading-tight">{node.description}</p>
      </div>
      <Button
        className="shrink-0 whitespace-nowrap px-2!"
        disabled={!node.canBuy}
        onClick={() => buyJuazeiroNode(node.id)}
      >
        {node.isMaxed ? 'Completo' : `Fincar ${node.cost}`}
        {!node.isMaxed && (
          <span className="sr-only">
            {' '}
            {node.cost === 1 ? 'Raiz' : 'Raízes'} em {node.name}
          </span>
        )}
      </Button>
    </li>
  );
}


// =============================================================================
// =============================================================================
// R E B R O T A

const REBROTA_CLASS =
  'grid items-center gap-x-6 gap-y-2 border-t-4 border-tinta pt-3 sm:grid-cols-[1fr_auto]';

// Quanto a Rebrota rende agora, as contas dela e o botão
function RebrotaRow({ panel }: { panel: JuazeiroPanelView }) {
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <section
      className={REBROTA_CLASS}
      aria-label="Rebrota"
    >
      <div className="leading-snug">
        {panel.canRebrota ? (
          <p className="font-bold">
            <span className="font-display text-4xl font-normal leading-none">
              +{panel.gain}
            </span>{' '}
            {panel.gain === 1 ? 'Raiz' : 'Raízes'}, se rebrotar agora
          </p>
        ) : (
          <p className="font-bold">
            A Rebrota libera no estágio {panel.stageNeeded}, que rende pelo menos{' '}
            {formatRoots(panel.minRoots)}. A comitiva já liberou o estágio {panel.maxStage}.
          </p>
        )}
        <p className="text-sm">{describeAccounts(panel)}</p>
      </div>
      <Button
        variant="solid"
        className="font-display px-7! py-3! text-2xl! font-normal!"
        disabled={!panel.canRebrota}
        onClick={() => setIsConfirming(true)}
        data-autofocus
      >
        Rebrotar
      </Button>
      {panel.hasAutoBuy && <AutoBuySwitch isOn={panel.autoBuy} />}
      {isConfirming && (
        <RebrotaConfirmModal
          gain={panel.gain}
          rootsLeftover={panel.rootsLeftover}
          nextEdition={panel.edition + 1}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </section>
  );
}

// A próxima Raiz, o ritmo, o que as Promessas guardaram e o recorde
function describeAccounts(panel: JuazeiroPanelView): string {
  const pace = panel.canRebrota
    ? [
        `A próxima Raiz vem no estágio ${panel.nextRootStage}.`,
        `Nesta edição: ${formatDecimal(panel.rootsPerHour)} Raízes por hora.`,
      ]
    : [];
  const record =
    panel.recordStage > 0 ? [`Recorde das edições passadas: estágio ${panel.recordStage}.`] : [];
  return [...pace, describeExpeditionRoots(panel), ...record].join(' ');
}

// Raízes guardadas pelas Promessas da expedição. Só as inteiras entram na próxima Rebrota.
function describeExpeditionRoots(panel: JuazeiroPanelView): string {
  const amount = panel.expeditionRoots;

  if (amount <= 0) {
    return 'Cumprir uma Promessa nova na expedição guarda Raízes para a próxima Rebrota.';
  }

  const isSingular = amount < 2; // como em formatCount: "1 Raiz", "0,1 Raiz"
  const saved = `${isSingular ? 'Guardada' : 'Guardadas'} pelas Promessas: ${formatRoots(amount)}`;
  return panel.rootsLeftover > 0
    ? `${saved}. Só Raiz inteira entra na Rebrota, e a sobra se perde.`
    : `${saved}, que ${isSingular ? 'entra' : 'entram'} na próxima Rebrota.`;
}


// =============================================================================
// =============================================================================
// C O M P R A   A U T O M Á T I C A

// A chave do nó "Mão ligeira"
function AutoBuySwitch({ isOn }: { isOn: boolean }) {
  const setAutoBuy = useGameStore((store) => store.setAutoBuy);

  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        className="size-5 accent-tinta"
        checked={isOn}
        onChange={(event) => setAutoBuy(event.target.checked)}
      />
      Comprar melhorias sozinho, sempre a mais barata primeiro
    </label>
  );
}
