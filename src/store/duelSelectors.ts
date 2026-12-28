/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/duelSelectors.ts
 * O que faz: lê o Duelo com o Corpo-Seco (scene.duel, src/domain/expeditionDuel.ts) e entrega
 * pronto para desenhar: em que fase está, quanto falta, os golpes acesos no chão, a vida dele e se
 * está tonto. A linha da investida dele vem de threatSelectors.ts, como a das outras.
 *
 * Também soma quantos golpes dele acertaram, para o painel "Ajustes" (?ajustes): é o número que a
 * partida de teste precisa responder (docs/direcao-arte/partes/duelo.md, seção 11).
 *
 * Mapa:
 *   1. Tipos
 *   2. Leitura de cada quadro
 *   3. Conta dos golpes
 */

import { DUEL } from '../data';
import type { DuelBlow, DuelMark, DuelPhase, ExpeditionScene, SceneDuel } from '../domain/types';
import { createStableSelector } from './selectorTools';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// T I P O S

// Um golpe aceso no chão, em ladrilhos
export interface DuelMarkFrame {
  x: number;
  y: number;
  radius: number;
  progress: number; // de 0 (acendeu agora) a 1 (pega agora)
}

export interface SceneDuelFrame {
  phase: DuelPhase;
  secondsLeft: number; // até o fim da fase. Na luta, até ele ir embora.
  floorShare: number; // quanto o chão já virou o do Duelo, de 0 a 1
  bossHpFraction: number | null; // null: ele não está no mapa
  sweep: DuelMarkFrame | null; // a roda, com ele no meio
  roots: DuelMarkFrame[]; // as soltas e as de fora da roda
  stunnedSeconds: number; // tonto. Zero: não está.
  stunSeconds: number; // quanto o tonto dura inteiro
}

// Quantas vezes um golpe dele saiu e quantas acertou
export interface DuelTallyRow {
  name: string;
  made: number;
  hit: number;
}

const FLOOR_SECONDS = 1.2; // quanto o chão leva para trocar de folha, na ida e na volta

const BLOW_NAMES: Record<DuelBlow, string> = {
  charge: 'Investida',
  sweep: 'Varrida',
  arc: 'Raízes de fora',
  roots: 'Raízes soltas',
};


// =============================================================================
// =============================================================================
// L E I T U R A   D E   C A D A   Q U A D R O

/**
 * O Duelo no quadro atual.
 *
 * @param scene Cena do mapa. Não é alterada.
 * @returns A leitura, ou null se o galo do Duelo ainda não cantou.
 */
export function readDuel(scene: ExpeditionScene): SceneDuelFrame | null {
  const { duel } = scene;

  if (!duel) {
    return null;
  }

  const boss = scene.enemies.find((enemy) => enemy.isBoss);
  return {
    phase: duel.phase,
    secondsLeft: duel.secondsLeft,
    floorShare: getFloorShare(duel),
    bossHpFraction: boss === undefined || boss.maxHp <= 0 ? null : boss.hp / boss.maxHp,
    sweep:
      duel.sweep === null ? null : readMark(duel.sweep, DUEL.sweep.radius, DUEL.sweep.warnSeconds),
    roots: duel.roots.map((root) =>
      readMark(root, DUEL.roots.radius, (root.isArc ? DUEL.arc : DUEL.roots).warnSeconds),
    ),
    stunnedSeconds: duel.stunnedSeconds,
    stunSeconds: DUEL.stun.seconds,
  };
}

// O chão troca de folha com o galo e volta no silêncio, antes de a mata voltar
function getFloorShare({ phase, secondsLeft }: SceneDuel): number {
  switch (phase) {
    case 'rooster':
      return Math.max(0, Math.min(1, (DUEL.roosterSeconds - secondsLeft) / FLOOR_SECONDS));
    case 'fight':
      return 1;
    case 'calm':
      return Math.max(0, Math.min(1, secondsLeft / FLOOR_SECONDS));
    case 'over':
      return 0;
  }
}

function readMark({ x, y, secondsLeft }: DuelMark, radius: number, warn: number): DuelMarkFrame {
  const progress = warn > 0 ? 1 - secondsLeft / warn : 1;
  return { x, y, radius, progress: Math.max(0, Math.min(1, progress)) };
}


// =============================================================================
// =============================================================================
// C O N T A   D O S   G O L P E S

// Os golpes do Duelo desta partida ou, na clareira, os do último. Vazia: ainda não houve Duelo.
export const selectDuelTally = createStableSelector(buildDuelTally);

function buildDuelTally(snapshot: GameSnapshot): DuelTallyRow[] {
  const blows: SceneDuel['blows'] | null =
    snapshot.expeditionScene?.duel?.blows ?? snapshot.lastDuelBlows;

  if (blows === null) {
    return [];
  }
  return (Object.keys(BLOW_NAMES) as DuelBlow[]).map((blow) => ({
    name: BLOW_NAMES[blow],
    ...blows[blow],
  }));
}
