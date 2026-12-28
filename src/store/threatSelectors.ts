/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/threatSelectors.ts
 * O que faz: lê da cena as ameaças que a tela precisa mostrar a tempo, para o
 * quadro do canvas (readSceneFrame, em src/store/expeditionSelectors.ts):
 *   - a investida: do Vulto (ou do Corpo-Seco) até onde ele vai parar, durante
 *     o aviso e durante a corrida;
 *   - o sumiço da Neblina: o ponto exato onde ela vai reaparecer (o motor
 *     sorteia no começo do sumiço) e o quanto falta, uma marca por visagem;
 *   - o Corpo-Seco: quantos segundos faltam para ele chegar e, no mapa, a
 *     direção dele a partir da personagem (para a seta na borda da tela).
 *
 * Por que existe (Fatia 7 do roteiro, 08/12/2026): a sessão real mede gente, e
 * se a investida e o sumiço não se leem, ela mede a tela, não o equilíbrio. Só
 * leitura: nada aqui muda a cena, o sorteio ou os números do jogo. Os números
 * dos jeitos vêm de src/data/enemyBehaviors.ts, os mesmos que o motor usa, e os das viradas
 * da mata (a fila do Estouro, as Neblinas que somem juntas), de src/data/forestTurns.ts.
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Leitura das ameaças
 *   3. Peças da leitura
 */

import { ENEMY_BEHAVIORS, FOREST_TURNS } from '../data';
import { getExpeditionMap } from '../domain/catalog';
import { isTurnOn } from '../domain/expeditionEnemies';
import { getDistance, getPlayerPoint, isWalkablePosition } from '../domain/sceneGeometry';
import type {
  EnemyBehaviorDef,
  ExpeditionMapDef,
  ExpeditionScene,
  SceneEnemy,
} from '../domain/types';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

// A partir de quantos segundos antes da chegada do Corpo-Seco o mapa mostra a faixa
export const BOSS_ARRIVAL_WARNING_SECONDS = 10;

// Com esta parte do aviso, a investida "já vem": o risco no chão muda de forma. No Duelo, quem
// diz é a trava da linha (scene.duel.isChargeLocked).
export const COMING_SHARE = 0.5;

// De quanto em quanto a linha da investida é conferida contra árvore e água, em ladrilhos
const CHARGE_TRACE_STEP = 0.1;

// Uma investida avisada ou em curso, em ladrilhos do mapa
export interface SceneChargeFrame {
  uid: number; // visagem que investe
  isBoss: boolean;
  fromX: number; // onde a visagem está
  fromY: number;
  toX: number; // onde a investida para (na distância do jeito, ou antes de árvore e água)
  toY: number;
  isDashing: boolean; // false: ainda avisando; true: já correndo (a linha é o que falta)
  progress: number; // aviso: de 0 (começou) a 1 (vai sair agora). Correndo: 1.
  isComing: boolean; // já vem: passou de COMING_SHARE, ou a linha dele travou, ou está correndo
}

// A marca no chão onde uma Neblina que some vai reaparecer. Não anda com a personagem.
export interface SceneReappearMark {
  uid: number; // visagem que some
  enemyId: string;
  fromX: number; // onde ela está sumindo, em ladrilhos
  fromY: number;
  x: number; // onde ela vai reaparecer
  y: number;
  progress: number; // de 0 (começou a sumir) a 1 (reaparece agora)
}

// O Corpo-Seco no mapa, visto da personagem
export interface SceneBossPointer {
  uid: number;
  x: number; // em ladrilhos
  y: number;
  directionX: number; // direção da personagem até ele (tamanho 1; 0 e 0 se estão juntos)
  directionY: number;
  distance: number; // em ladrilhos
}

// Tudo o que avisa de perigo no quadro atual
export interface SceneThreatsFrame {
  charges: SceneChargeFrame[];
  reappearMarks: SceneReappearMark[]; // uma por visagem sumindo
  // Segundos até o Corpo-Seco chegar. Null: ele já chegou ou já foi vencido.
  bossArrivalSeconds: number | null;
  isBossArrivalSoon: boolean; // faltam BOSS_ARRIVAL_WARNING_SECONDS ou menos
  boss: SceneBossPointer | null; // null: o chefe não está no mapa
}

type ChargeBehavior = Extract<EnemyBehaviorDef, { kind: 'charge' }>;
type BlinkBehavior = Extract<EnemyBehaviorDef, { kind: 'blink' }>;


// =============================================================================
// =============================================================================
// L E I T U R A   D A S   A M E A Ç A S

/**
 * As ameaças do quadro atual, para o mapa desenhar a tempo.
 *
 * @param scene Cena do mapa. Não é alterada.
 * @returns Investidas, marcas de reaparecer, chegada e posição do Corpo-Seco.
 *
 * Casos de borda:
 * - Investida avisada mira onde a personagem está agora (o motor mira onde ela estiver
 *   no fim do aviso): a linha acompanha a personagem até a visagem sair correndo.
 * - Visagem em cima da personagem: sem linha (o motor também não investe).
 * - Neblina sumindo sem ponto livre para reaparecer: sem marca (ela volta onde está).
 */
export function readThreats(scene: ExpeditionScene): SceneThreatsFrame {
  const map = getExpeditionMap(scene.mapId);
  const secondsToBoss = scene.bossArrivalSeconds - scene.elapsedSeconds;
  const bossArrivalSeconds = scene.bossState === 'waiting' ? Math.max(0, secondsToBoss) : null;

  return {
    charges: scene.enemies.flatMap((enemy) => readCharge(scene, map, enemy)),
    reappearMarks: scene.enemies.flatMap((enemy) => readReappearMark(scene, enemy)),
    bossArrivalSeconds,
    isBossArrivalSoon:
      bossArrivalSeconds !== null && bossArrivalSeconds <= BOSS_ARRIVAL_WARNING_SECONDS,
    boss: readBossPointer(scene),
  };
}


// =============================================================================
// =============================================================================
// P E Ç A S   D A   L E I T U R A

// Investida avisada (direção até a personagem) ou em curso (direção e distância que faltam)
function readCharge(
  scene: ExpeditionScene,
  map: ExpeditionMapDef,
  enemy: SceneEnemy,
): SceneChargeFrame[] {
  const behavior = getChargeBehavior(enemy.enemyId);

  if (behavior === null || enemy.behaviorPhase === 'none') {
    return [];
  }

  if (enemy.behaviorPhase === 'dash') {
    const end = traceCharge(map, enemy, enemy.dashX, enemy.dashY, enemy.dashLeft);
    return [buildCharge(enemy, end, true, 1, true)];
  }

  // Na fila do Estouro e no Duelo o rumo vem do motor: a linha não acompanha a personagem. O tempo
  // de aviso é o da fila, ou o do jeito dele.
  if (enemy.fixedDash) {
    const { directionX, directionY, distance } = enemy.fixedDash;
    const end = traceCharge(map, enemy, directionX, directionY, distance);
    const { windupSeconds } = enemy.isBoss ? behavior : FOREST_TURNS.stampede;
    const progress = getWindupProgress(enemy.phaseSeconds, windupSeconds);
    const isLocked = enemy.isBoss && scene.duel ? scene.duel.isChargeLocked : null;
    return [buildCharge(enemy, end, false, progress, isLocked ?? progress >= COMING_SHARE)];
  }

  const player = getPlayerPoint(scene);
  const distance = getDistance(enemy, player);

  if (distance <= 1e-9) {
    return [];
  }

  const directionX = (player.x - enemy.x) / distance;
  const directionY = (player.y - enemy.y) / distance;
  const end = traceCharge(map, enemy, directionX, directionY, behavior.maxDistance);
  const progress = getWindupProgress(enemy.phaseSeconds, behavior.windupSeconds);
  return [buildCharge(enemy, end, false, progress, progress >= COMING_SHARE)];
}

// Monta o quadro de uma investida
function buildCharge(
  enemy: SceneEnemy,
  end: { x: number; y: number },
  isDashing: boolean,
  progress: number,
  isComing: boolean,
): SceneChargeFrame {
  return {
    uid: enemy.uid,
    isBoss: enemy.isBoss,
    fromX: enemy.x,
    fromY: enemy.y,
    toX: end.x,
    toY: end.y,
    isDashing,
    progress,
    isComing,
  };
}

// Anda pela linha até a distância pedida ou até o ponto livre antes de árvore e água (a mesma
// conta de colisão do motor, isWalkablePosition)
function traceCharge(
  map: ExpeditionMapDef,
  start: { x: number; y: number },
  directionX: number,
  directionY: number,
  length: number,
): { x: number; y: number } {
  let reached = { x: start.x, y: start.y };
  const steps = Math.floor((length + 1e-9) / CHARGE_TRACE_STEP);

  for (let step = 1; step <= steps; step += 1) {
    const traveled = step * CHARGE_TRACE_STEP;
    const next = { x: start.x + directionX * traveled, y: start.y + directionY * traveled };

    if (!isWalkablePosition(map, next.x, next.y)) {
      return reached;
    }
    reached = next;
  }

  const end = { x: start.x + directionX * length, y: start.y + directionY * length };
  return isWalkablePosition(map, end.x, end.y) ? end : reached;
}

// Marca de reaparecer: só enquanto a Neblina some, no ponto que o motor já sorteou. Na Cerração,
// em que elas somem juntas, o sumiço tem duração própria.
function readReappearMark(scene: ExpeditionScene, enemy: SceneEnemy): SceneReappearMark[] {
  const behavior = getBlinkBehavior(enemy.enemyId);

  if (behavior === null || enemy.behaviorPhase !== 'windup' || enemy.reappearAt === null) {
    return [];
  }

  const windupSeconds = isTurnOn(scene, 'cerracao')
    ? FOREST_TURNS.fog.windupSeconds
    : behavior.windupSeconds;
  return [
    {
      uid: enemy.uid,
      enemyId: enemy.enemyId,
      fromX: enemy.x,
      fromY: enemy.y,
      x: enemy.reappearAt.x,
      y: enemy.reappearAt.y,
      progress: getWindupProgress(enemy.phaseSeconds, windupSeconds),
    },
  ];
}

// O Corpo-Seco no mapa, com a direção a partir da personagem
function readBossPointer(scene: ExpeditionScene): SceneBossPointer | null {
  const boss = scene.enemies.find((enemy) => enemy.isBoss);

  if (boss === undefined) {
    return null;
  }

  const player = getPlayerPoint(scene);
  const distance = getDistance(player, boss);
  const hasDirection = distance > 1e-9;
  return {
    uid: boss.uid,
    x: boss.x,
    y: boss.y,
    directionX: hasDirection ? (boss.x - player.x) / distance : 0,
    directionY: hasDirection ? (boss.y - player.y) / distance : 0,
    distance,
  };
}

// Quanto do aviso já passou, de 0 a 1
function getWindupProgress(secondsLeft: number, windupSeconds: number): number {
  if (!(windupSeconds > 0)) {
    return 1;
  }
  return Math.max(0, Math.min(1, 1 - secondsLeft / windupSeconds));
}

// Jeito de investir da visagem, ou null se ela não investe
function getChargeBehavior(enemyId: string): ChargeBehavior | null {
  const behavior = ENEMY_BEHAVIORS[enemyId];
  return behavior?.kind === 'charge' ? behavior : null;
}

// Jeito de sumir da visagem, ou null se ela não some
function getBlinkBehavior(enemyId: string): BlinkBehavior | null {
  const behavior = ENEMY_BEHAVIORS[enemyId];
  return behavior?.kind === 'blink' ? behavior : null;
}
