/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/cover/CoverScreen.tsx
 * O que faz: a primeira tela, a capa do folheto: o nome do jogo, uma frase e um botão cheio, já
 * com o foco. Quem nunca jogou lê "Começar". Quem volta lê "Continuar", com a comitiva na frente e
 * quanto a ausência rendeu.
 *
 * A clareira segue rendendo por baixo: o laço do jogo é do App, e não de uma tela. Ausência de
 * menos de 2 minutos não tem relatório, e então a capa não fala em Patacas.
 */

import { useState } from 'react';

import { selectHasStarter, selectOfflineView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatNumber } from '../../utils/format';
import { MenuPages } from '../menu/MenuPages';
import type { MenuPage } from '../menu/MenuPages';
import { OfflineModal } from '../modals/OfflineModal';
import { restoreFullscreen } from '../settings/fullscreen';
import { Button } from '../ui/Button';
import { CoverArt } from './CoverArt';

// =============================================================================
// =============================================================================
// C A P A

const SCREEN_CLASS = 'relative h-dvh min-h-[36rem] overflow-hidden bg-pardo';
const TEXT_CLASS =
  'absolute left-[6%] top-[5%] flex max-w-[88%] flex-col items-start gap-4 sm:left-[5.5%] ' +
  'sm:top-[13%] sm:max-w-md sm:gap-5';

interface CoverScreenProps {
  onEnter: () => void; // "Começar" ou "Continuar"
}

export function CoverScreen({ onEnter }: CoverScreenProps) {
  const hasStarter = useGameStore(selectHasStarter);
  const party = useGameStore((store) => store.party);
  const edition = useGameStore((store) => store.edition);
  const [page, setPage] = useState<CoverPage | null>(null);

  // Tela cheia só abre depois de um clique: a escolha guardada volta aqui
  const handleEnter = (): void => {
    restoreFullscreen();
    onEnter();
  };

  return (
    <main className={SCREEN_CLASS}>
      <CoverArt party={party} />
      <div className={TEXT_CLASS}>
        {edition > 1 && (
          <p className="-rotate-3 border-2 border-tinta px-2 font-bold">Edição {edition}</p>
        )}
        <h1 className="font-display text-[min(3rem,13vw)] leading-none sm:text-7xl">Encantados</h1>
        <CoverPhrase />
        <Button
          key={String(hasStarter)}
          variant="solid"
          className="font-display px-8! py-4! text-2xl! font-normal! sm:text-3xl!"
          onClick={handleEnter}
          autoFocus
        >
          {hasStarter ? 'Continuar' : 'Começar'}
        </Button>
        <CoverLinks onOpen={setPage} />
      </div>
      {page === 'volta' && <OfflineModal onClosed={() => setPage(null)} />}
      {page !== null && page !== 'volta' && (
        <MenuPages key={page} place="capa" firstPage={page} onClose={() => setPage(null)} />
      )}
    </main>
  );
}


// =============================================================================
// =============================================================================
// F R A S E   E   B O T Õ E S   M E N O R E S

type CoverPage = MenuPage | 'volta';

// Quem nunca jogou lê do que se trata. Quem volta, quanto rendeu, se rendeu.
function CoverPhrase() {
  const hasStarter = useGameStore(selectHasStarter);
  const offline = useGameStore(selectOfflineView);
  const phrase = hasStarter
    ? offline !== null && `Enquanto você esteve fora: +${formatNumber(offline.gold)} Patacas.`
    : 'A mata está secando, e as lendas, sumindo.';

  return phrase === false ? null : (
    <p className="max-w-sm text-lg font-bold leading-snug sm:text-2xl">{phrase}</p>
  );
}

function CoverLinks({ onOpen }: { onOpen: (page: CoverPage) => void }) {
  const hasStarter = useGameStore(selectHasStarter);
  const hasReport = useGameStore((store) => selectOfflineView(store) !== null);
  const links: readonly { page: CoverPage; text: string }[] = hasStarter
    ? [
        ...(hasReport ? [{ page: 'volta', text: 'Ver tudo' } as const] : []),
        { page: 'como', text: 'Como jogar' },
        { page: 'configuracoes', text: 'Configurações' },
        { page: 'guardar', text: 'Guardar o jogo' },
      ]
    : [
        { page: 'trazer', text: 'Trazer um jogo' },
        { page: 'configuracoes', text: 'Configurações' },
      ];

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map(({ page, text }) => (
        <Button key={page} variant="link" className="px-0! text-base!" onClick={() => onOpen(page)}>
          {text}
        </Button>
      ))}
    </div>
  );
}
