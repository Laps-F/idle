/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/ExpeditionScreen.tsx
 * O que faz: a tela da expedição, que fica no lugar da clareira enquanto há uma expedição em
 * andamento (src/App.tsx decide). A janela inteira é o mapa: em volta só há os sinais que servem
 * para não cair. O resto fica nos detalhes, que abrem com P, com Esc, no botão de pausa ou quando a
 * janela perde o foco (docs/direcao-arte/01d-mata.md). A clareira fica parada enquanto isso: o que
 * ela teria rendido volta como garantia, na volta.
 *
 * Árvore de componentes:
 *
 *   ExpeditionScreen
 *   ├─ ExpeditionCanvas    mapa, efeitos e o mato da sobra (mapRenderer.ts e forestBorder.ts)
 *   ├─ ForestSigns         sinais por cima do mapa
 *   │  ├─ BodySigns        rosto, vida e golpe especial, e quem espera a vez
 *   │  ├─ ClockSigns       cordel do tempo ou, no Duelo, a vida do Corpo-Seco
 *   │  ├─ BagNews          a conta da bolsa, por um instante
 *   │  └─ KeyHints         teclas, nas primeiras partidas
 *   ├─ ForestNews          a virada da mata, só para o leitor de tela
 *   ├─ BlessingChoice      cartas de bênção
 *   ├─ DetailsSheet        a mata parada: detalhes, Configurações e Como jogar
 *   ├─ TuningCorner        "Ajustes" e a lista de imagens, só com ?ajustes
 *   └─ OtherTabNotice      aviso de jogo aberto em outra aba
 *
 * Mapa:
 *   1. Tela
 */

import { useCallback, useLayoutEffect } from 'react';

import { selectIsExpeditionPaused } from '../../store/expeditionSelectors';
import { selectIsOpenInAnotherTab } from '../../store/selectors';
import { selectForestNews } from '../../store/signSelectors';
import { isTuningEnabled } from '../../store/tuning';
import { useGameStore } from '../../store/useGameStore';
import { DetailsSheet } from '../forest/DetailsSheet';
import { ForestSigns } from '../forest/ForestSigns';
import { useKeyHints } from '../forest/useKeyHints';
import { useExpeditionKeyboard } from '../hooks/useExpeditionKeyboard';
import { useForestView } from '../hooks/useForestView';
import { OtherTabNotice } from '../modals/OtherTabNotice';
import { usePreferences } from '../settings/preferences';
import { XiloFilter } from '../ui/Figure';
import { BlessingChoice } from './BlessingChoice';
import { ExpeditionCanvas } from './ExpeditionCanvas';
import { TuningCorner } from './TuningCorner';
import '../forest/forest.css';

// =============================================================================
// =============================================================================
// T E L A

const BIG_TEXT_SCALE = 1.2; // "Tamanho do texto: Grande", nos sinais e nos detalhes

export default function ExpeditionScreen() {
  const isOpenInAnotherTab = useGameStore(selectIsOpenInAnotherTab);
  const isPaused = useGameStore(selectIsExpeditionPaused);
  const pauseExpedition = useGameStore((store) => store.pauseExpedition);
  const resumeExpedition = useGameStore((store) => store.resumeExpedition);
  const { hasBigText } = usePreferences();
  const { view: hints, seeDetails } = useKeyHints();
  const size = useForestView();

  const openDetails = useCallback((): void => {
    seeDetails();
    pauseExpedition();
  }, [seeDetails, pauseExpedition]);
  useExpeditionKeyboard(openDetails);

  // Quem rolou a página até o botão de partir começaria com o mapa fora da tela
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
  }, []);

  const fontSize = size.fontPx * (hasBigText ? BIG_TEXT_SCALE : 1);
  return (
    <main className="mata-tela" style={{ fontSize }}>
      <XiloFilter />
      <ExpeditionCanvas size={size} />
      {!isPaused && <ForestSigns view={size.view} hints={hints} onOpenDetails={openDetails} />}
      <ForestNews />
      <BlessingChoice />
      {isTuningEnabled() && <TuningCorner />}
      {isPaused && !isOpenInAnotherTab && <DetailsSheet onClose={resumeExpedition} />}
      {isOpenInAnotherTab && <OtherTabNotice />}
    </main>
  );
}

// Fica sempre na página, mesmo vazia: o leitor de tela só lê o que muda numa região que já existia
function ForestNews() {
  const news = useGameStore(selectForestNews);
  return (
    <p className="sr-only" role="status" aria-live="polite" aria-label="Virada da mata">
      {news}
    </p>
  );
}
