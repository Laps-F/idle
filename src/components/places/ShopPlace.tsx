/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/ShopPlace.tsx
 * O que faz: a Venda, onde se gastam as Patacas. Cada melhoria é uma coisa na prateleira, com o
 * nível, o que ela faz e o preço do próximo nível. A mais barata que dá para comprar é a ação
 * principal. O preço e o "dá para comprar" chegam calculados pelo domínio.
 *
 * Em jogo começado do zero, cada melhoria aparece quando as Patacas ganhas até hoje já pagariam por
 * ela. Com uma só, ela ocupa a prateleira inteira.
 */

import { selectKnownUpgradeIds } from '../../store/onboardingSelectors';
import { selectUpgradeViews } from '../../store/selectors';
import type { UpgradeView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatNumber } from '../../utils/format';
import { useOpenDoors } from '../guide/guideProgress';
import { Button } from '../ui/Button';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// P R A T E L E I R A

// O desenho de cada melhoria (src/components/art/places)
const UPGRADE_DRAWINGS: Record<string, string> = {
  'reza-forte': 'icone-arruda',
  'passo-ligeiro': 'icone-passo',
  'bolsa-de-couro': 'icone-bolsa',
  'olho-de-mateiro': 'icone-olho',
};

const SHELF_CLASS = 'grid flex-1 gap-x-10 gap-y-5 lg:min-h-0 lg:auto-rows-fr lg:grid-cols-2';
const SINGLE_SHELF_CLASS = 'mx-auto grid w-full max-w-xl flex-1 content-center lg:min-h-0';

// Só redesenha quando um nível muda ou um botão liga ou desliga
export function ShopPlace() {
  const upgrades = useGameStore(selectUpgradeViews);
  const knownIds = useGameStore(selectKnownUpgradeIds);
  const { isGrowing } = useOpenDoors();
  const shown = isGrowing ? upgrades.filter(({ id }) => knownIds.includes(id)) : upgrades;
  const cheapestId = findCheapest(shown);

  return (
    <ul className={shown.length === 1 ? SINGLE_SHELF_CLASS : SHELF_CLASS}>
      {shown.map((upgrade) => (
        <ShopItem key={upgrade.id} upgrade={upgrade} isMain={upgrade.id === cheapestId} />
      ))}
    </ul>
  );
}

// A mais barata entre as que dá para comprar agora
function findCheapest(upgrades: readonly UpgradeView[]): string | null {
  const buyable = upgrades.filter(({ canBuy }) => canBuy);
  return buyable.sort((one, other) => one.cost - other.cost)[0]?.id ?? null;
}


// =============================================================================
// =============================================================================
// U M A   M E L H O R I A

const ITEM_CLASS =
  'grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 lg:min-h-0 lg:grid-cols-1 ' +
  'lg:grid-rows-[minmax(0,1fr)_auto_auto] lg:gap-y-2';

interface ShopItemProps {
  upgrade: UpgradeView;
  isMain: boolean; // a ação principal da tela
}

function ShopItem({ upgrade, isMain }: ShopItemProps) {
  const buyUpgrade = useGameStore((store) => store.buyUpgrade);

  return (
    <li className={ITEM_CLASS}>
      <Drawing
        name={UPGRADE_DRAWINGS[upgrade.id] ?? 'icone-bolsa'}
        className="mx-auto h-18 w-full lg:h-full lg:max-h-80 lg:min-h-0"
      />
      <span className="carved-line hidden h-2 lg:block" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="font-display text-xl leading-tight">
            {upgrade.name}{' '}
            <span className="font-body text-sm font-bold whitespace-nowrap">
              Nível {upgrade.level}
            </span>
          </h2>
          <p className="leading-snug">{upgrade.description}</p>
        </div>
        <Button
          variant={isMain ? 'solid' : 'outline'}
          className="text-base! whitespace-nowrap"
          disabled={!upgrade.canBuy}
          onClick={() => buyUpgrade(upgrade.id)}
          data-autofocus={isMain || undefined}
        >
          {!upgrade.isMaxed && (
            <Drawing
              name="icone-pataca"
              className={`size-5 ${isMain ? '[--papel:var(--color-tinta)]' : ''}`}
            />
          )}
          {upgrade.isMaxed ? 'Nível máximo' : `Comprar por ${formatNumber(upgrade.cost)}`}
          {!upgrade.isMaxed && <span className="sr-only"> Patacas</span>}
        </Button>
      </div>
    </li>
  );
}
