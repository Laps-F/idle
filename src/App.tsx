/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/App.tsx
 * O que faz: liga o laço do jogo e os sons e escolhe a tela.
 *
 *   - Normal: a capa e, depois de "Começar" ou "Continuar", a clareira. Em jogo novo, a
 *     escolha de quem começa vem entre as duas. Com uma expedição em andamento, a tela da
 *     expedição fica no lugar da clareira. A capa abre sempre, e o laço roda por baixo dela.
 *   - "?debug" (por exemplo, http://localhost:5173/?debug): o painel de debug,
 *     que mostra os números crus da clareira.
 *   - "?ajustes": o jogo normal com o botão "Ajustes" no cabeçalho e as mudanças
 *     de teste guardadas valendo (src/store/tuning.ts, isTuningEnabled). Sem ele,
 *     o jogo roda com os números do código. Dá para juntar: "?debug&ajustes".
 *
 * Os sons (useGameSounds) ficam em PlayScreen, e não dentro de uma das telas:
 * assim continuam ouvindo o jogo na troca entre clareira e expedição, e a volta
 * também toca. Na capa, os golpes da clareira ficam calados. O painel de debug não tem som.
 *
 * O laço é o mesmo nas duas: anda com a clareira ou, durante uma expedição, só
 * com ela (src/store/useGameStore.ts, ação "tick").
 */

import { useEffect, useState } from 'react';

import { CoverScreen } from './components/cover/CoverScreen';
import { StarterScreen } from './components/cover/StarterScreen';
import DebugView from './components/DebugView';
import ExpeditionScreen from './components/expedition/ExpeditionScreen';
import GameScreen from './components/GameScreen';
import { useGameSounds } from './components/hooks/useGameSounds';
import { OtherTabNotice } from './components/modals/OtherTabNotice';
import { usePageSettings } from './components/settings/usePageSettings';
import { startGameLoop } from './store/gameLoop';
import { selectIsOnExpedition } from './store/expeditionSelectors';
import { selectHasStarter, selectIsOpenInAnotherTab } from './store/selectors';
import { useGameStore } from './store/useGameStore';

// =============================================================================
// =============================================================================
// T E L A   P R I N C I P A L

const DEBUG_PARAMETER = 'debug';

// Liga o laço do jogo uma vez e desliga ao sair
export default function App() {
  const isDebug = new URLSearchParams(window.location.search).has(DEBUG_PARAMETER);

  useEffect(() => startGameLoop(), []);
  usePageSettings();

  return isDebug ? <DebugView /> : <PlayScreen />;
}

type Stage = 'capa' | 'escolha' | 'jogo';

// Capa, escolha de quem começa, clareira ou expedição. Os sons valem para todas.
function PlayScreen() {
  const [stage, setStage] = useState<Stage>('capa');
  // Expedição salva sem cena é página recarregada no meio dela: a bolsa já vai ser entregue, e a
  // tela é a capa
  const isOnExpedition = useGameStore(
    (store) => selectIsOnExpedition(store) && store.expeditionScene !== null,
  );
  const hasStarter = useGameStore(selectHasStarter);
  const isOpenInAnotherTab = useGameStore(selectIsOpenInAnotherTab);
  // Sem comitiva não há clareira para mostrar: "Apagar tudo" leva de volta à capa
  const isOnCover = !isOnExpedition && (stage === 'capa' || (stage === 'jogo' && !hasStarter));
  if (isOnCover && stage !== 'capa') {
    setStage('capa'); // jogo trazido dali continua na capa, como em qualquer outra hora
  }
  useGameSounds(isOnCover);

  // Quem está na mata volta para a clareira, e não para a capa
  if (isOnExpedition && stage !== 'jogo') {
    setStage('jogo');
  }

  if (isOnExpedition) {
    return <ExpeditionScreen />;
  }
  if (isOnCover) {
    return (
      <>
        <CoverScreen onEnter={() => setStage(hasStarter ? 'jogo' : 'escolha')} />
        {isOpenInAnotherTab && <OtherTabNotice />}
      </>
    );
  }
  if (!hasStarter) {
    return <StarterScreen onBack={() => setStage('capa')} onChosen={() => setStage('jogo')} />;
  }
  return <GameScreen onShowCover={() => setStage('capa')} />;
}
