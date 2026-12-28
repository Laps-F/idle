/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/GameScreen.tsx
 * O que faz: a clareira. É um lugar, com a luta no meio e quatro portas em volta: Venda, Fogueira,
 * Juazeiro e Porteira. Cada porta leva a uma tela inteira, com "Voltar" no mesmo canto. Guarda onde
 * a pessoa está e abre as janelas que dependem do estado.
 *
 * As três travas contra o passeio (docs/direcao-arte/01c-abertura.md, seção 5): um clique para ir e
 * um para voltar, a faixa da luta no pé de cada lugar, e o carimbo só onde há algo a fazer.
 *
 * Jogo novo abre só com a luta, e cada lugar nasce quando passa a servir (src/components/guide/).
 * Jogo de antes disso abre com os quatro.
 *
 * Árvore de componentes:
 *
 *   GameScreen
 *   ├─ Clearing                  a cena, com a pessoa na clareira
 *   │  ├─ Landscape              mato e chão batido, ao fundo
 *   │  ├─ TopBar                 Patacas, dia ou noite, Ajustes (só com ?ajustes) e Menu
 *   │  ├─ Battle                 visagem, vida, marcas, estágios e quem luta
 *   │  │  ├─ FloatingTextLayer   números que sobem (fora do React)
 *   │  │  ├─ StageControls       voltar um estágio, chamar o chefe e a chave do avanço
 *   │  │  └─ AttackBars          barras de ataque (por ref)
 *   │  ├─ Doors                  as quatro portas, abertas ou fechadas
 *   │  └─ GuidePaper ou LastFind a frase do guia ou o último achado
 *   ├─ PlaceScreen               dentro de um lugar: desenho, folha e a faixa da luta (FightStrip)
 *   │  ├─ ShopPlace              Venda
 *   │  ├─ GatePlace              Porteira, com o Diário de Expedições
 *   │  ├─ FirePlace              Fogueira: cada encantado (EncantadoPage) e o baú (AmuletChest)
 *   │  └─ TreePlace              Juazeiro e Rebrota
 *   └─ janelas: OfflineModal, ExpeditionReportModal, RebrotaCeremony, OtherTabNotice
 *
 * Mapa:
 *   1. Tela
 *   2. Cores da hora
 */

import { useState } from 'react';
import type { CSSProperties } from 'react';

import type { PlaceId } from '../store/onboardingSelectors';
import { selectClockView, selectHasStarter, selectIsOpenInAnotherTab } from '../store/selectors';
import { useGameStore } from '../store/useGameStore';
import { Clearing } from './clearing/Clearing';
import { visitPlace } from './guide/guideProgress';
import { useDoorClock } from './guide/useGuide';
import { useLastFind } from './hooks/useLastFind';
import { ExpeditionReportModal } from './modals/ExpeditionReportModal';
import { OfflineModal } from './modals/OfflineModal';
import { OtherTabNotice } from './modals/OtherTabNotice';
import { PlaceScreen } from './places/PlaceScreen';
import { RebrotaCeremony } from './rebrota/RebrotaCeremony';
import { CLEARING_TONES } from './theme';
import { XiloFilter } from './ui/Figure';

// =============================================================================
// =============================================================================
// T E L A

// Clareira ou um dos lugares. onShowCover: volta à capa, pelo Menu.
export default function GameScreen({ onShowCover }: { onShowCover?: () => void }) {
  const hasStarter = useGameStore(selectHasStarter);
  const isOpenInAnotherTab = useGameStore(selectIsOpenInAnotherTab);
  const [place, setPlace] = useState<PlaceId | null>(null);
  const [cameFrom, setCameFrom] = useState<PlaceId | null>(null); // o foco volta à porta dele
  const lastFind = useLastFind(); // aqui, e não na clareira: o que caiu com a pessoa na Venda conta
  const sceneStyle = useSceneStyle();
  useDoorClock(place ?? 'clareira');

  const enter = (next: PlaceId): void => {
    visitPlace(next, useGameStore.getState().expeditionLog.length);
    setPlace(next);
  };
  const goBack = (): void => {
    setCameFrom(place);
    setPlace(null);
  };

  return (
    <div style={sceneStyle}>
      <XiloFilter />
      {place === null ? (
        <Clearing
          cameFrom={cameFrom}
          lastFind={lastFind}
          onEnter={enter}
          onShowCover={onShowCover}
        />
      ) : (
        <PlaceScreen place={place} onBack={goBack} />
      )}

      {hasStarter && !isOpenInAnotherTab && <OfflineModal />}
      {hasStarter && !isOpenInAnotherTab && <ExpeditionReportModal />}
      {hasStarter && !isOpenInAnotherTab && <RebrotaCeremony />}
      {isOpenInAnotherTab && <OtherTabNotice />}
    </div>
  );
}


// =============================================================================
// =============================================================================
// C O R E S   D A   H O R A

// O papel, de dia ou à noite, em variáveis de CSS que a cena, as figuras e os números usam
function useSceneStyle(): CSSProperties {
  const { dayPhase } = useGameStore(selectClockView);
  const { papel, lugar, sobra, porta } = CLEARING_TONES[dayPhase];
  return {
    '--capa': papel,
    '--cena': papel,
    '--lugar': lugar,
    '--sobra-cena': sobra,
    '--porta': porta,
  } as CSSProperties;
}
