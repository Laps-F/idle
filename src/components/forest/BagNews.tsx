/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/BagNews.tsx
 * O que faz: a conta da bolsa, embaixo da pausa, por um instante: a cada 10 visagens, em cada
 * prêmio e em cada Rastro. No resto do tempo, nada: quem quer conferir abre os detalhes.
 */

import { useEffect, useState } from 'react';

import { readSceneFrame } from '../../store/expeditionSelectors';
import type { GameSnapshot } from '../../store/types';
import { useGameStore } from '../../store/useGameStore';
import { formatNumber } from '../../utils/format';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// B O L S A

const SHOWN_MS = 1500;
const LOOT_STEP = 10; // de quantas em quantas visagens a conta aparece

interface News {
  drawing: string;
  label: string;
  amount: number;
}

export function BagNews() {
  const [news, setNews] = useState<News | null>(null);

  useEffect(() => {
    let last = readBag(useGameStore.getState());
    return useGameStore.subscribe((snapshot, previous) => {
      if (snapshot.expedition === previous.expedition) {
        return; // a bolsa não mudou
      }
      const bag = readBag(snapshot);
      const next = findNews(last, bag, hasPrize(snapshot));
      last = bag;
      if (next !== null) {
        setNews(next);
      }
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setNews(null), SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [news]);

  return news === null ? null : (
    <p key={`${news.drawing}${news.amount}`} className="mata-numero mata-bolsa mata-carimba">
      <Drawing name={news.drawing} />
      <span className="sr-only">{news.label}: </span>
      {formatNumber(news.amount)}
    </p>
  );
}

interface Bag {
  loot: number;
  trails: number;
}

// Rastros de pacto e de laço contam juntos: os dois são pegada pega
function readBag(snapshot: GameSnapshot): Bag {
  const frame = readSceneFrame(snapshot);
  const bonds = Object.values(snapshot.expedition?.bonds ?? {});
  return {
    loot: frame?.lootCount ?? 0,
    trails: (frame?.trailCount ?? 0) + bonds.reduce((sum, amount) => sum + amount, 0),
  };
}

function hasPrize({ sceneEvents }: GameSnapshot): boolean {
  return sceneEvents.some(({ type }) => type === 'stumpPaid' || type === 'botijaCaught');
}

function findNews(before: Bag, now: Bag, isPrize: boolean): News | null {
  if (now.trails > before.trails) {
    return { drawing: 'icone-rastro', label: 'Rastros na bolsa', amount: now.trails };
  }
  const isFullTen = Math.floor(now.loot / LOOT_STEP) > Math.floor(before.loot / LOOT_STEP);
  return isFullTen || (isPrize && now.loot > before.loot)
    ? { drawing: 'icone-saco', label: 'Visagens na bolsa', amount: now.loot }
    : null;
}
