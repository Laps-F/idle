/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/signSelectors.ts
 * O que faz: o que os sinais da mata mostram por cima do mapa (src/components/forest): quem saiu, a
 * vida baixa em número, o relógio e o Duelo. A triagem é a de docs/direcao-arte/01d-mata.md, seção
 * 1: à vista só o que serve para não cair, e palavra ou número só quando muda.
 *
 * Aqui há dois tipos de coisa. A visão (selectForestSigns) muda poucas vezes por partida e pode
 * redesenhar o React. As leituras (read...) mudam a cada passo e movem o sinal por ref.
 *
 * Mapa:
 *   1. Tipos
 *   2. Visão
 *   3. Relógio
 *   4. Leituras de cada passo
 */

import { BALANCE } from '../data';
import { getEncantado } from '../domain/catalog';
import type { ExpeditionScene } from '../domain/types';
import { readDuel } from './duelSelectors';
import { readForest } from './forestSelectors';
import { createStableSelector } from './selectorTools';
import { readThreats } from './threatSelectors';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// T I P O S

// Um de quem saiu, na ordem das teclas
export interface TeamSignView {
  encantadoId: string;
  name: string;
  key: string; // '1', '2' ou '3'
  isDown: boolean;
  isSpecialReady: boolean;
}

// O tempo da partida: o sol no cordel. Os números só vêm quando mudam o que se faz.
export interface TimeSignView {
  stage: 'time';
  bossShare: number | null; // onde a caveira fica no cordel, de 0 a 1. Null: ele já veio.
  bossSeconds: number | null; // só nos últimos segundos antes de ele chegar
  minutesLeft: number | null; // só por um instante, no minuto cheio
  secondsLeft: number | null; // só no fim da partida
}

// O Duelo: a vida dele e quanto falta para ele ir embora
export interface DuelSignView {
  stage: 'duel';
  blocksLeft: number; // de DUEL_BLOCK_SECONDS em DUEL_BLOCK_SECONDS
  secondsLeft: number | null; // só no fim
}

export interface ForestSignsView {
  team: TeamSignView[];
  activeIndex: number; // quem está em campo
  isSwapReady: boolean;
  lowHp: number | null; // a vida em número, só quando está baixa
  clock: TimeSignView | DuelSignView;
}

const LOW_LIFE_SHARE = 0.3; // a mesma do coração perto da figura (mapRenderer.ts)
const MINUTE = 60;
const MINUTE_SHOWN_SECONDS = 3;
const LAST_SECONDS = 30;
const DUEL_LAST_SECONDS = 10;
export const DUEL_BLOCK_SECONDS = 10;


// =============================================================================
// =============================================================================
// V I S Ã O

// Null: sem partida em andamento
export const selectForestSigns = createStableSelector(
  ({ expeditionScene: scene }: GameSnapshot): ForestSignsView | null => {
    if (scene === null) {
      return null;
    }
    const life = getLife(scene);
    return {
      team: scene.team.map(({ encantadoId, isDown }, index) => ({
        encantadoId,
        name: getEncantado(encantadoId).name,
        key: String(index + 1),
        isDown,
        isSpecialReady: getSpecialShare(scene, index) >= 1,
      })),
      activeIndex: scene.activeIndex,
      isSwapReady: scene.swapCooldown <= 0,
      lowHp: life > 0 && life <= LOW_LIFE_SHARE ? Math.ceil(scene.playerHp) : null,
      clock: buildDuelSign(scene) ?? buildTimeSign(scene),
    };
  },
);


// A virada da mata em palavra, para o leitor de tela: a que vem e a que está. Quem vê lê o nome
// grande no mapa. Vazia sem virada.
export function selectForestNews({ expeditionScene }: GameSnapshot): string {
  if (expeditionScene === null) {
    return '';
  }
  const { phase, turnName } = readForest(expeditionScene);
  if (phase === 'none' || turnName === null) {
    return '';
  }
  return phase === 'breath' ? `Mata: vem aí ${turnName}.` : `Mata: agora, ${turnName}.`;
}


// Se o chão já é o do Duelo: o mato em volta do mapa muda junto
export function selectIsDuelFloor({ expeditionScene }: GameSnapshot): boolean {
  return expeditionScene !== null && (readDuel(expeditionScene)?.floorShare ?? 0) > 0.5;
}


// =============================================================================
// =============================================================================
// R E L Ó G I O

function getSecondsLeft(scene: ExpeditionScene): number {
  return Math.max(0, BALANCE.expeditionDurationSeconds - scene.elapsedSeconds);
}

function buildTimeSign(scene: ExpeditionScene): TimeSignView {
  const secondsLeft = getSecondsLeft(scene);
  const { bossArrivalSeconds, isBossArrivalSoon } = readThreats(scene);
  const isLast = secondsLeft <= LAST_SECONDS;
  // O começo não conta como minuto cheio: a partida acabou de abrir
  const isFullMinute =
    scene.elapsedSeconds >= MINUTE &&
    Math.ceil(secondsLeft / MINUTE) * MINUTE - secondsLeft < MINUTE_SHOWN_SECONDS;

  return {
    stage: 'time',
    bossShare:
      bossArrivalSeconds === null
        ? null
        : scene.bossArrivalSeconds / BALANCE.expeditionDurationSeconds,
    bossSeconds:
      isBossArrivalSoon && bossArrivalSeconds !== null ? Math.ceil(bossArrivalSeconds) : null,
    minutesLeft: isFullMinute && !isLast ? Math.ceil(secondsLeft / MINUTE) : null,
    secondsLeft: isLast ? Math.ceil(secondsLeft) : null,
  };
}

// Null: fora da luta do Duelo
function buildDuelSign(scene: ExpeditionScene): DuelSignView | null {
  const duel = readDuel(scene);
  if (duel?.phase !== 'fight') {
    return null;
  }
  return {
    stage: 'duel',
    blocksLeft: Math.ceil(duel.secondsLeft / DUEL_BLOCK_SECONDS),
    secondsLeft: duel.secondsLeft <= DUEL_LAST_SECONDS ? Math.ceil(duel.secondsLeft) : null,
  };
}


// =============================================================================
// =============================================================================
// L E I T U R A S   D E   C A D A   P A S S O

function getLife({ playerHp, playerMaxHp }: ExpeditionScene): number {
  return playerMaxHp > 0 ? Math.max(0, playerHp) / playerMaxHp : 0;
}

// Quanto o golpe especial de um deles já recarregou. O de quem está em campo mora na própria cena.
function getSpecialShare(scene: ExpeditionScene, index: number): number {
  const { specialCooldown, specialCooldownTotal } =
    index === scene.activeIndex ? scene : (scene.team[index] ?? scene);
  return specialCooldownTotal <= 0
    ? 1
    : Math.min(1, Math.max(0, 1 - specialCooldown / specialCooldownTotal));
}

// Vida de quem está em campo, de 0 a 1
export function readLife({ expeditionScene }: GameSnapshot): number {
  return expeditionScene === null ? 0 : getLife(expeditionScene);
}

// Vida de um de quem saiu
export function readMemberLife({ expeditionScene }: GameSnapshot, index: number): number {
  const member = expeditionScene?.team[index];
  return member === undefined || member.maxHp <= 0 ? 0 : Math.max(0, member.hp) / member.maxHp;
}

// Recarga do golpe especial de quem está em campo, de 0 a 1 (pronto)
export function readSpecial({ expeditionScene }: GameSnapshot): number {
  return expeditionScene === null
    ? 0
    : getSpecialShare(expeditionScene, expeditionScene.activeIndex);
}

// Quanto da partida já passou, de 0 a 1: o lugar do sol
export function readElapsedShare({ expeditionScene }: GameSnapshot): number {
  return expeditionScene === null
    ? 0
    : Math.min(1, expeditionScene.elapsedSeconds / BALANCE.expeditionDurationSeconds);
}

// Vida do Corpo-Seco, de 0 a 1
export function readBossLife({ expeditionScene }: GameSnapshot): number {
  return expeditionScene === null ? 0 : (readDuel(expeditionScene)?.bossHpFraction ?? 0);
}


// =============================================================================
// =============================================================================
// O   Q U E   A   C A I X A   D O S   C O N T R O L E S   O B S E R V A

// Um passo da partida, para saber que tecla ensinar e qual a pessoa já usou
export interface LessonFrame {
  elapsedSeconds: number; // relógio da partida: parado na pausa e na escolha
  isWalking: boolean;
  specials: number; // golpes especiais soltos nesta partida
  swaps: number;
  teamSize: number; // quem ainda está de pé
  isLifeLow: boolean;
  isSwapReady: boolean;
  isSpecialReady: boolean;
  nearestEnemyTiles: number; // Infinity: nenhuma no mapa
  isBusy: boolean; // Duelo ou bênção na tela: não é hora de ensinar
}

export function readLessonFrame(snapshot: GameSnapshot): LessonFrame | null {
  const scene = snapshot.expeditionScene;
  if (scene === null) {
    return null;
  }
  const distances = scene.enemies.map(({ x, y }) =>
    Math.hypot(x - scene.playerX, y - scene.playerY),
  );
  const { moveX, moveY } = snapshot.moveInput;
  return {
    elapsedSeconds: scene.elapsedSeconds,
    isWalking: moveX !== 0 || moveY !== 0,
    specials: scene.stats.specials,
    swaps: scene.stats.swaps,
    teamSize: scene.team.filter(({ isDown }) => !isDown).length,
    isLifeLow: getLife(scene) <= LOW_LIFE_SHARE,
    isSwapReady: scene.swapCooldown <= 0,
    isSpecialReady: readSpecial(snapshot) >= 1,
    nearestEnemyTiles: Math.min(Infinity, ...distances),
    isBusy: scene.blessingOffer !== null || (scene.duel?.phase ?? 'over') !== 'over',
  };
}
