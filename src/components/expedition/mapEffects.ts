/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/mapEffects.ts
 * O que faz: os efeitos curtos do mapa. Transforma cada evento do passo (golpe, cura, pegada,
 * toco pago) no que aparece por um instante: número que sobe, aro que abre, respingo, pulo do
 * caititu, brasa e o brilho dos prêmios. Depois envelhece e pinta cada um. Quem guarda a lista
 * é ExpeditionCanvas.tsx, e quem decide a camada é mapRenderer.ts.
 *
 * Tempo: os efeitos contam pelo relógio do navegador, e não pelo da partida. São curtos, e na
 * pausa acabam sozinhos.
 *
 * Mapa:
 *   1. Tipos e tempos
 *   2. Evento em efeito
 *   3. Lista viva
 *   4. Pintura
 */

import { getEncantadoName, getEnemyName } from '../../store/expeditionSelectors';
import type { SceneEventView } from '../../store/expeditionSelectors';
import { formatNumber } from '../../utils/format';
import { drawEmber, drawJump, drawSplash } from './attackDrawing';
import { TREASURE_COLOR } from './botijaDrawing';
import {
  drawCenteredText,
  getGrain,
  HUD_HEIGHT,
  INK_COLOR,
  PAPER_COLOR,
  TILE_PX,
  toScreen,
} from './drawingTools';
import { drawIcon } from './figurePainter';
import type { Camera } from './mapGround';
import { getPrizeShape, PRIZE_COLOR } from './stumpDrawing';
import { POT_SHAPE, SPARK_SHAPE } from './thingShapes';
import type { ThingShape } from './thingShapes';

// =============================================================================
// =============================================================================
// T I P O S   E   T E M P O S

// O que aparece num ponto do mapa. Distâncias em ladrilhos.
type EffectLook =
  // Número que sobe. O crítico vem em tinta, num estouro de papel.
  | { kind: 'text'; text: string; color: string; isBig: boolean; isCrit?: boolean }
  | { kind: 'ring'; color: string; radius: number } // aro que abre até o raio
  | { kind: 'splash'; radius: number } // água da Iara
  | { kind: 'jump'; toX: number; toY: number } // caititu da Caipora
  | { kind: 'ember' } // brasa do Boitatá, no chão
  | { kind: 'burst'; shape: ThingShape; color: string }; // prêmio pago

export interface MapEffect {
  x: number; // em ladrilhos
  y: number;
  ageSeconds: number;
  look: EffectLook;
}

const EFFECT_SECONDS: Record<EffectLook['kind'], number> = {
  text: 0.8,
  ring: 0.8,
  splash: 0.4,
  jump: 0.32,
  ember: 1.2,
  burst: 1.1,
};

const FLOATING_TEXT_RISE = 1; // quanto o número sobe, em ladrilhos
const ABOVE_BOSS_NAME = 1.55; // em ladrilhos: em cima do nome dele, que fica acima da cabeça
const SPECIAL_RING_MIN_RADIUS = 1; // aro dos golpes sem área (cura, projétil)
const MAX_ATTACK_EFFECTS = 12; // respingos, pulos e brasas ao mesmo tempo: 4 vezes o máximo medido
const BURST_SPARKS = 14;
const BURST_REACH_PX = 92;

const CRIT_BURST = { points: 13, padding: 11, height: 17, dent: 0.76 }; // medidas em pixels
const HURT_COLOR = '#ff5a3c';
const TRAIL_COLOR = '#ffb35c';
const BOND_COLOR = '#ff8fbf';
const HEAL_COLOR = '#7be08a';
const RING_COLOR = 'rgba(143, 211, 255, 0.9)';


// =============================================================================
// =============================================================================
// E V E N T O   E M   E F E I T O

/**
 * Evento do passo -> o que aparece no mapa. O que não está na lista não vira efeito: a derrota (a
 * visagem só some), o toco e a Botija que se apagam (quem os pinta já faz isso) e as viradas da
 * mata, que têm o próprio desenho (forestDrawing.ts, dangerLanes.ts).
 */
export function toEffects(event: SceneEventView): MapEffect[] {
  const at = (look: EffectLook, rise = 0): MapEffect => ({
    x: event.x,
    y: event.y - rise,
    ageSeconds: 0,
    look,
  });
  const write = (text: string, color: string, rise: number, isBig = true) =>
    at({ kind: 'text', text, color, isBig }, rise);
  const ring = (color: string, radius: number) => at({ kind: 'ring', color, radius });

  switch (event.type) {
    case 'hit': {
      if (isExtraHit(event)) {
        return []; // só o golpe principal tem número: com os extras, a tela enchia
      }
      const damage = formatNumber(event.damage);
      if (event.isCrit) {
        const look = { text: `${damage}!`, color: INK_COLOR, isBig: true, isCrit: true };
        return [at({ kind: 'text', ...look }, 0.4)];
      }
      return [write(damage, PAPER_COLOR, 0.4, false)];
    }
    case 'hurt':
      return [write(`-${formatNumber(event.damage)}`, HURT_COLOR, 0.6)];
    case 'heal':
      return [write(`+${formatNumber(event.amount)}`, HEAL_COLOR, 0.6)];
    case 'trail':
      return [write('+1 Rastro', TRAIL_COLOR, 0.4)];
    case 'bond':
      return [write(`+1 laço: ${getEncantadoName(event.encantadoId)}`, BOND_COLOR, 0.4)];
    case 'fall':
      return [write('Caiu!', HURT_COLOR, 0.6)];

    case 'special':
      return [ring(RING_COLOR, Math.max(event.radius, SPECIAL_RING_MIN_RADIUS))];
    case 'swap':
      return [ring(RING_COLOR, SPECIAL_RING_MIN_RADIUS)]; // o nome aparece no painel ao lado

    case 'splash':
      return [at({ kind: 'splash', radius: event.radius })];
    case 'bounce':
      return [at({ kind: 'jump', toX: event.toX, toY: event.toY })];
    case 'ignite':
      return [at({ kind: 'ember' }, -0.35)]; // no pé da visagem

    case 'stumpLit':
      return [ring(PRIZE_COLOR, 2)];
    case 'stumpPaid':
      return [at({ kind: 'burst', shape: getPrizeShape(event.prize), color: PRIZE_COLOR })];
    case 'botijaCaught':
      return [at({ kind: 'burst', shape: POT_SHAPE, color: TREASURE_COLOR })];

    case 'boss':
      return [
        write(`${getEnemyName(event.enemyId)} chegou!`, HURT_COLOR, ABOVE_BOSS_NAME),
        ring(HURT_COLOR, 1.5),
      ];
    case 'bossDefeated':
      return [
        write(`${getEnemyName(event.enemyId)} vencido!`, TRAIL_COLOR, 0.8),
        ring(TRAIL_COLOR, 1.5),
      ];

    // Calados de propósito (ver o comentário acima). Sem "default", evento novo dá erro de tipo.
    case 'defeat':
    case 'warn': // quem investe já tem "!" e risco no chão. Onde a Neblina some não há perigo.
    case 'rooster':
    case 'forestTurn':
    case 'muleWarn':
    case 'mulePass':
    case 'stumpFaded':
    case 'botijaLost':
      return [];
  }
}

// O dano veio do extra de um jeito de bater (atravessou, respingo, pulo, tiro de trás, queimadura).
// Quem marca é o motor. Evento sem a marca conta como golpe principal.
function isExtraHit(event: Extract<SceneEventView, { type: 'hit' }>): boolean {
  return event.isExtra === true;
}


// =============================================================================
// =============================================================================
// L I S T A   V I V A

const isAttack = ({ look: { kind } }: MapEffect) =>
  kind === 'splash' || kind === 'jump' || kind === 'ember';

/**
 * Põe na lista os efeitos dos eventos de um passo. Altera a lista. Com efeitos de golpe demais, os
 * mais velhos saem: numa luta cheia, ninguém os vê, e cada um custa tempo de desenho.
 */
export function addEffects(effects: MapEffect[], events: readonly SceneEventView[]): void {
  effects.push(...events.flatMap(toEffects));
  const extra = effects.filter(isAttack).length - MAX_ATTACK_EFFECTS;

  if (extra > 0) {
    const old = new Set(effects.filter(isAttack).slice(0, extra));
    effects.splice(0, effects.length, ...effects.filter((effect) => !old.has(effect)));
  }
}

// Envelhece os efeitos e tira os que já acabaram. Altera a lista recebida.
export function ageEffects(effects: MapEffect[], elapsedSeconds: number): void {
  for (const effect of effects) {
    effect.ageSeconds += elapsedSeconds;
  }

  const alive = effects.filter((effect) => getProgress(effect) < 1);
  effects.splice(0, effects.length, ...alive);
}

// Quanto um efeito já andou: 0 acabou de nascer, 1 acabou
function getProgress({ ageSeconds, look }: MapEffect): number {
  return Math.min(1, ageSeconds / EFFECT_SECONDS[look.kind]);
}


// =============================================================================
// =============================================================================
// P I N T U R A

// Os efeitos que ficam no chão, por baixo das visagens (as brasas)
export function drawGroundEffects(
  context: CanvasRenderingContext2D,
  effects: readonly MapEffect[],
  camera: Camera,
): void {
  for (const effect of effects) {
    if (effect.look.kind === 'ember') {
      drawEmber(context, toPlace(effect, camera), getProgress(effect));
    }
  }
}

// Todos os outros, por cima de tudo que está no mapa. Os números vêm por último, para se lerem.
export function drawEffects(
  context: CanvasRenderingContext2D,
  effects: readonly MapEffect[],
  camera: Camera,
): void {
  for (const effect of effects) {
    if (effect.look.kind !== 'text') {
      drawEffect(context, effect, camera);
    }
  }
  for (const effect of effects) {
    if (effect.look.kind === 'text') {
      drawEffect(context, effect, camera);
    }
  }
}

function drawEffect(context: CanvasRenderingContext2D, effect: MapEffect, camera: Camera): void {
  const { look } = effect;
  const place = toPlace(effect, camera);
  const progress = getProgress(effect);

  switch (look.kind) {
    case 'text': {
      const y = place.y - progress * FLOATING_TEXT_RISE * TILE_PX;
      const font = look.isBig ? 'bold 20px sans-serif' : 'bold 14px sans-serif';
      context.globalAlpha = 1 - progress;
      if (look.isCrit === true) {
        context.font = font;
        const width = context.measureText(look.text).width;
        drawPaperBurst(context, { x: place.x, y: y - 11 }, width / 2);
        drawCenteredText(context, look.text, place.x, y, font, look.color, 0);
      } else {
        drawCenteredText(context, look.text, place.x, y, font, look.color);
      }
      context.globalAlpha = 1;
      break;
    }
    case 'ring':
      drawOpeningRing(context, place, look.radius * TILE_PX, look.color, progress);
      break;
    case 'splash':
      drawSplash(context, place, look.radius * TILE_PX, progress);
      break;
    case 'jump':
      drawJump(context, place, toPlace({ x: look.toX, y: look.toY }, camera), progress);
      break;
    case 'burst':
      drawBurst(context, place, look, progress);
      break;
    case 'ember':
      break; // no chão (drawGroundEffects)
  }
}

function toPlace({ x, y }: { x: number; y: number }, camera: Camera): { x: number; y: number } {
  return { x: toScreen(x, camera.left), y: toScreen(y, camera.top) };
}

// O estouro de papel do crítico: uma estrela torta, com fio de tinta, do tamanho do número
function drawPaperBurst(
  context: CanvasRenderingContext2D,
  { x, y }: { x: number; y: number },
  halfText: number,
): void {
  const { points, padding, height, dent } = CRIT_BURST;
  context.beginPath();
  for (let index = 0; index < 2 * points; index += 1) {
    const angle = (index * Math.PI) / points;
    const reach = index % 2 === 0 ? 1.12 + 0.12 * getGrain(index, 3) : dent;
    const pointX = x + Math.cos(angle) * (halfText + padding) * reach;
    const pointY = y + Math.sin(angle) * height * reach;
    if (index === 0) {
      context.moveTo(pointX, pointY);
    } else {
      context.lineTo(pointX, pointY);
    }
  }
  context.closePath();
  context.lineJoin = 'miter';
  context.strokeStyle = INK_COLOR;
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = PAPER_COLOR;
  context.fill();
}

// Aro que abre do centro até o raio, sumindo aos poucos
function drawOpeningRing(
  context: CanvasRenderingContext2D,
  { x, y }: { x: number; y: number },
  radius: number,
  color: string,
  progress: number,
  width = 3,
): void {
  context.globalAlpha = 1 - progress;
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  context.arc(x, y, Math.max(1, radius * progress), 0, 2 * Math.PI);
  context.stroke();
  context.globalAlpha = 1;
}

// O prêmio pago: um clarão, faíscas para todo lado e o símbolo subindo, grande
function drawBurst(
  context: CanvasRenderingContext2D,
  { x, y }: { x: number; y: number },
  { shape, color }: { shape: ThingShape; color: string },
  progress: number,
): void {
  const open = 1 - (1 - progress) ** 3; // abre depressa e desacelera
  context.globalAlpha = Math.max(0, 0.65 * (1 - 2.2 * progress));
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, BURST_REACH_PX * (0.4 + 0.6 * open), 0, 2 * Math.PI);
  context.fill();
  drawOpeningRing(context, { x, y }, BURST_REACH_PX * 1.25, color, open, 6);

  context.globalAlpha = 1 - progress;
  for (let index = 0; index < BURST_SPARKS; index += 1) {
    const angle = (index / BURST_SPARKS) * 2 * Math.PI;
    const reach = BURST_REACH_PX * open * (index % 2 === 0 ? 1.1 : 0.7);
    drawIcon(context, {
      shape: SPARK_SHAPE,
      x: x + Math.cos(angle) * reach,
      y: y + Math.sin(angle) * reach,
      size: index % 2 === 0 ? 24 : 16,
    });
  }

  context.globalAlpha = Math.min(1, 3 * (1 - progress));
  const top = HUD_HEIGHT + 34; // o painel de cima esconderia o símbolo
  drawIcon(context, { shape, x, y: Math.max(top, y - 34 - 44 * open), size: 56 });
  context.globalAlpha = 1;
}
