/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/forestSelectors.ts
 * O que faz: lê da cena as viradas da mata para o quadro do canvas (campo "forest" de
 * SceneFrame, montado por readSceneFrame em src/store/expeditionSelectors.ts): a fase, o nome
 * da virada, o tempo que falta, a faixa da Mula, a névoa da Cerração, os tocos e a Botija.
 *
 * Só leitura: nada aqui muda a cena, o sorteio ou os números do jogo. As fases vêm de
 * src/domain/expeditionForest.ts e os números, de src/data/forestTurns.ts. As investidas da fila
 * do Estouro e as marcas da Cerração saem com as outras ameaças, em src/store/threatSelectors.ts.
 *
 * Os prêmios também avisam por eventos (SceneEvent, em src/domain/types.ts): stumpLit,
 * stumpPaid e stumpFaded, com o prêmio do toco, e botijaCaught e botijaLost.
 *
 * Tudo em ladrilhos do mapa e em segundos.
 *
 * Mapa:
 *   1. Tipos
 *   2. Leitura
 *   3. Peças da leitura
 */

import { FOREST_TURNS } from '../data';
import { getExpeditionMap } from '../domain/catalog';
import { isTurnOn } from '../domain/expeditionEnemies';
import { getForestTurnName } from '../domain/expeditionForest';
import { getLaneRect } from '../domain/expeditionMule';
import { isNearStump } from '../domain/expeditionStumps';
import type { ExpeditionScene, ForestPhase, ForestTurnId, StumpPrize } from '../domain/types';

// =============================================================================
// =============================================================================
// T I P O S

// A faixa da Mula e a própria Mula no quadro atual
export interface SceneMuleFrame {
  // A faixa no chão: o canto de cima à esquerda e o tamanho. Vai de ponta a ponta do mapa.
  laneX: number;
  laneY: number;
  laneWidth: number;
  laneHeight: number;
  // Quanto do aviso já passou: de 0 (acabou de acender) a 1 (a Mula sai agora). Atravessando: 1.
  warnProgress: number;
  isCrossing: boolean; // false: só a faixa, avisando. true: a Mula está correndo por ela.
  isHorizontal: boolean; // corre na horizontal; false: na vertical
  direction: 1 | -1; // 1: para a direita (ou para baixo); -1: para a esquerda (ou para cima)
  x: number; // o meio da Mula. No aviso, ela espera logo fora do mapa, do lado de onde vem.
  y: number;
  length: number; // comprimento dela ao longo da faixa
}

// Um toco aceso no quadro atual. Acendem dois por virada, e somem os dois quando um paga ou
// quando a virada acaba.
export interface SceneStumpFrame {
  x: number; // o centro do toco
  y: number;
  prize: StumpPrize; // "cura": recupera vida. "bencao": abre uma escolha de bênção.
  progress: number; // quanto já encheu: de 0 (acabou de acender) a 1 (paga)
  reach: number; // a personagem enche o toco até esta distância do centro (para desenhar a roda)
  isFilling: boolean; // a personagem está perto agora, e o toco enche
}

// A luz da Botija no quadro atual. Foge da personagem; encostar nela abre uma escolha de bênção.
export interface SceneBotijaFrame {
  x: number;
  y: number;
}

// As viradas da mata no quadro atual
export interface SceneForestFrame {
  // none: nada acontecendo. breath: o galo cantou, nada nasce. turn: a virada está no mapa.
  phase: ForestPhase;
  // No respiro, a virada que vem. Na virada, a que está no mapa. Null fora delas.
  turnId: ForestTurnId | null;
  turnName: string | null; // o nome para mostrar ("Mula sem cabeça"). Null junto com turnId.
  secondsLeft: number; // até o fim da fase atual. Zero com phase "none".
  mule: SceneMuleFrame | null; // null sem faixa acesa (também entre duas passadas)
  fog: number; // névoa da Cerração: de 0 (nenhuma) a 1 (fechada). Fecha e abre aos poucos.
  stumps: SceneStumpFrame[]; // vazio sem toco aceso
  botija: SceneBotijaFrame | null; // null fora da virada da Botija, e depois de pega
}


// =============================================================================
// =============================================================================
// L E I T U R A

/**
 * As viradas da mata no quadro atual.
 *
 * @param scene Cena do mapa. Não é alterada.
 * @returns A leitura pronta para desenhar. Sem virada: phase "none", sem Mula, sem prêmio e
 *          névoa zero.
 */
export function readForest(scene: ExpeditionScene): SceneForestFrame {
  const { phase, turnId, secondsLeft, botija } = scene.forest;

  return {
    phase,
    turnId,
    turnName: turnId === null ? null : getForestTurnName(turnId),
    secondsLeft: Math.max(0, secondsLeft),
    mule: readMule(scene),
    fog: readFog(scene),
    stumps: readStumps(scene),
    botija: botija === null ? null : { x: botija.x, y: botija.y },
  };
}


// =============================================================================
// =============================================================================
// P E Ç A S   D A   L E I T U R A

// A faixa acesa e a Mula, ou null na espera entre duas passadas
function readMule(scene: ExpeditionScene): SceneMuleFrame | null {
  const { mule } = scene.forest;

  if (mule === null || mule.phase === 'rest') {
    return null;
  }

  const lane = getLaneRect(getExpeditionMap(scene.mapId), mule);
  const isCrossing = mule.phase === 'pass';
  return {
    laneX: lane.left,
    laneY: lane.top,
    laneWidth: lane.right - lane.left,
    laneHeight: lane.bottom - lane.top,
    warnProgress: isCrossing ? 1 : getProgress(mule.secondsLeft, FOREST_TURNS.mule.warnSeconds),
    isCrossing,
    isHorizontal: mule.isHorizontal,
    direction: mule.direction,
    x: mule.isHorizontal ? mule.position : mule.laneCenter,
    y: mule.isHorizontal ? mule.laneCenter : mule.position,
    length: FOREST_TURNS.mule.bodyLength,
  };
}

// A névoa fecha no começo da Cerração e abre no fim, em fadeSeconds
function readFog(scene: ExpeditionScene): number {
  if (!isTurnOn(scene, 'cerracao')) {
    return 0;
  }

  const { fadeSeconds } = FOREST_TURNS.fog;
  const elapsed = FOREST_TURNS.turnSeconds - scene.forest.secondsLeft;
  const closest = Math.min(elapsed, scene.forest.secondsLeft);
  return fadeSeconds > 0 ? Math.max(0, Math.min(1, closest / fadeSeconds)) : 1;
}

// Os tocos acesos, com quanto cada um já encheu
function readStumps(scene: ExpeditionScene): SceneStumpFrame[] {
  const { reach, holdSeconds } = FOREST_TURNS.stumps;
  return scene.forest.stumps.map((stump) => ({
    x: stump.x,
    y: stump.y,
    prize: stump.prize,
    progress: getProgress(holdSeconds - stump.heldSeconds, holdSeconds),
    reach,
    isFilling: isNearStump(scene, stump),
  }));
}

// Quanto já passou de uma contagem, de 0 a 1
function getProgress(secondsLeft: number, total: number): number {
  return total > 0 ? Math.max(0, Math.min(1, 1 - secondsLeft / total)) : 1;
}
