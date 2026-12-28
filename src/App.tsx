/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/App.tsx
 * O que faz: liga o laço do jogo e os sons e escolhe a tela.
 *
 *   - Normal: a clareira (combate por estágios, melhorias, comitiva, amuletos).
 *     Com uma expedição em andamento, a tela da expedição fica no lugar dela.
 *   - "?debug" (por exemplo, http://localhost:5173/?debug): o painel de debug,
 *     que mostra os números crus da clareira.
 *   - "?ajustes": o jogo normal com o botão "Ajustes" no cabeçalho e as mudanças
 *     de teste guardadas valendo (src/store/tuning.ts, isTuningEnabled). Sem ele,
 *     o jogo roda com os números do código. Dá para juntar: "?debug&ajustes".
 *
 * Os sons (useGameSounds) ficam em PlayScreen, e não dentro de uma das telas:
 * assim continuam ouvindo o jogo na troca entre clareira e expedição, e a volta
 * também toca. O painel de debug não tem som.
 *
 * O laço é o mesmo nas duas: anda com a clareira ou, durante uma expedição, só
 * com ela (src/store/useGameStore.ts, ação "tick").
 */

import { useEffect } from 'react';

import DebugView from './components/DebugView';
import ExpeditionScreen from './components/expedition/ExpeditionScreen';
import GameScreen from './components/GameScreen';
import { useGameSounds } from './components/hooks/useGameSounds';
import { usePageSettings } from './components/settings/usePageSettings';
import { startGameLoop } from './store/gameLoop';
import { selectIsOnExpedition } from './store/expeditionSelectors';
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

// Clareira ou expedição, conforme o estado do jogo. Os sons valem para as duas.
function PlayScreen() {
  const isOnExpedition = useGameStore(selectIsOnExpedition);
  useGameSounds();

  return isOnExpedition ? <ExpeditionScreen /> : <GameScreen />;
}
