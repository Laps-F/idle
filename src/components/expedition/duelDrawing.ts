/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/duelDrawing.ts
 * O que faz: desenha o Duelo com o Corpo-Seco (docs/direcao-arte/partes/duelo.md): a roda da
 * varrida e as raízes secas no chão, o aviso de que ele está tonto, a vida dele com o tempo que
 * falta na faixa de cima e, uma vez, a frase dos últimos 10 segundos junto de quem joga. Só
 * pinta o que recebe pronto de src/store/duelSelectors.ts. A linha da investida dele é a de
 * groundMarks.ts.
 *
 * Cada golpe tem a própria forma: a linha aponta, a roda gira em volta dele, a raiz é um galho. A
 * regra é a de todo risco: aberto ainda vem, fechado já vem. Na roda, as lâminas crescem para
 * dentro e fecham o anel. Na raiz, cada galho dobra e busca o vizinho. A beira de fora é a de
 * verdade e não sai do lugar.
 *
 * O segundo chão é de mapPalette.ts. A chegada, o varal e o resto da festa ficam para depois
 * (custo-2c.md, entrega 6).
 *
 * Mapa:
 *   1. Medidas e memória
 *   2. Roda da varrida
 *   3. Raízes
 *   4. Tonto
 *   5. Faixa de cima
 *   6. Últimos segundos
 */

import type { DuelMarkFrame, SceneDuelFrame } from '../../store/duelSelectors';
import { COMING_SHARE } from '../../store/threatSelectors';
import { getCreatureShape } from './creatureShapes';
import {
  drawCenteredText,
  getGrain,
  INK_COLOR,
  PAPER_COLOR,
  TEAM_STRIP_HEIGHT,
  TILE_PX,
  toScreen,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from './drawingTools';
import { drawIcon } from './figurePainter';
import { cutBetween } from './groundCuts';
import type { GroundCut, Point } from './groundCuts';
import { createMarkCuts, fillMarkCuts } from './groundMarks';
import type { MarkCuts } from './groundMarks';
import type { Camera } from './mapGround';
import type { DangerInks } from './mapPalette';

// =============================================================================
// =============================================================================
// M E D I D A S   E   M E M Ó R I A

const FULL_TURN = 2 * Math.PI;

const BLADES = 22;
const BLADE_TURN = 0.75 * Math.PI; // 45 graus do raio
const OPEN_BLADE = { length: 36, width: 7.4 };
const CLOSED_BLADE = { length: 64, width: 6.4 };
const INNER_BLADE = { share: 0.63, length: 23, width: 5.6 };

const BRANCHES = 5;
const BRANCH_WIDTH = 6.4;
const TWIGS = [
  { share: 0.36, side: 1, length: 15 },
  { share: 0.56, side: -1, length: 13 },
] as const;

const EMBER_TIP = { length: 15, width: 3.4 }; // a ponta vermelha, só quando já vem

const STUN_FONT = 'bold 20px sans-serif';
const STUN_MARKS = 5;

const HUD_FONT = 'bold 14px sans-serif';
const HUD_LEFT = 488;
const HUD_BAR = { left: 530, top: 26, width: 230, height: 9 };
const BONE_COLOR = '#ead9ab'; // a vida dele: cor de osso, e nunca o vermelho da vida da comitiva
const HUD_DARK = '#1b1612';

const FAREWELL_SECONDS = 10; // com isto ou menos, a frase aparece
const FAREWELL_SHOWN_SECONDS = 1.5;
const FAREWELL_TEXT = 'Ele vai embora em 10 s.';
const FAREWELL_BELOW_PX = 48; // abaixo do nome de quem joga
const FAREWELL_ABOVE_PX = -84;
const FAREWELL_HEIGHT_PX = 33;
const FAREWELL_FONT = 'bold 16px sans-serif';

const BOSS_ID = 'corpo-seco';
const BOSS_ICON = {
  name: 'corpo-seco-na-faixa',
  color: BONE_COLOR,
  parts: getCreatureShape(BOSS_ID).poses[0] ?? [],
};

// O que o desenho lembra: quanto faltava do Duelo quando a frase apareceu. Null: ainda não.
export interface DuelMemory {
  farewellAt: number | null;
}

export function createDuelMemory(): DuelMemory {
  return { farewellAt: null };
}


// =============================================================================
// =============================================================================
// R O D A   D A   V A R R I D A

/**
 * Os golpes dele acesos no chão, por baixo das figuras.
 *
 * @param duel A leitura do Duelo.
 * @param camera Canto da janela, em pixels do mapa.
 * @param inks As cores do risco.
 */
export function drawDuelMarks(
  context: CanvasRenderingContext2D,
  duel: SceneDuelFrame,
  camera: Camera,
  inks: DangerInks,
): void {
  const cuts = createMarkCuts();
  const marks = [...(duel.sweep === null ? [] : [duel.sweep]), ...duel.roots];

  // O chão pisado diz até onde pega, sem pesar
  context.fillStyle = inks.tint;
  for (const mark of marks) {
    const { x, y } = toCenter(mark, camera);
    context.beginPath();
    context.arc(x, y, mark.radius * TILE_PX, 0, FULL_TURN);
    context.fill();
  }

  if (duel.sweep !== null) {
    addWheelCuts(toCenter(duel.sweep, camera), duel.sweep, cuts);
  }
  for (const root of duel.roots) {
    addRootCuts(toCenter(root, camera), root, cuts);
  }
  fillMarkCuts(context, cuts, inks);
}

function toCenter({ x, y }: Point, camera: Camera): Point {
  return { x: toScreen(x, camera.left), y: toScreen(y, camera.top) };
}

// Um ponto a "reach" pixels do centro, no rumo pedido
function getAround(center: Point, angle: number, reach: number): Point {
  return { x: center.x + Math.cos(angle) * reach, y: center.y + Math.sin(angle) * reach };
}

// Lâminas de través, com a ponta na beira de verdade. Enchem em volta, como ponteiro.
function addWheelCuts(center: Point, mark: DuelMarkFrame, cuts: MarkCuts): void {
  const radius = mark.radius * TILE_PX;
  const isComing = mark.progress >= COMING_SHARE;
  const filled = BLADES * Math.min(1, mark.progress / COMING_SHARE);
  const look = isComing ? CLOSED_BLADE : OPEN_BLADE;

  for (let index = 0; index < BLADES; index += 1) {
    const angle = (index / BLADES) * FULL_TURN - Math.PI / 2;
    const tone = isComing || index < filled ? 'deep' : 'shallow';
    cuts[tone].push(createBlade(center, angle, radius, look.length + 3 * (index % 3), look.width));

    if (isComing) {
      cuts.ember.push(createBlade(center, angle, radius, EMBER_TIP.length, EMBER_TIP.width));
    } else if (index % 2 === 0) {
      const { share, length, width } = INNER_BLADE;
      cuts[tone].push(createBlade(center, angle + 0.2, radius * share, length, width));
    }
  }
}

function createBlade(
  center: Point,
  angle: number,
  radius: number,
  length: number,
  width: number,
): GroundCut {
  const tip = getAround(center, angle, radius);
  return cutBetween(getAround(tip, angle + BLADE_TURN, length), tip, width);
}


// =============================================================================
// =============================================================================
// R A Í Z E S

// Cinco galhos que crescem do meio para fora. Já vindo, cada um dobra e busca a ponta do vizinho.
function addRootCuts(center: Point, mark: DuelMarkFrame, cuts: MarkCuts): void {
  const radius = mark.radius * TILE_PX;
  const isComing = mark.progress >= COMING_SHARE;
  const grown = Math.min(1, mark.progress / COMING_SHARE);
  const seed = Math.floor(mark.x * 7 + mark.y * 13); // cada raiz tem o próprio jeito, sem sorteio

  for (let index = 0; index < BRANCHES; index += 1) {
    const turn = 0.45 * (getGrain(index, seed) - 0.5) + seed * 0.3;
    const angle = (index / BRANCHES) * FULL_TURN + turn;
    const bend = 12 * (getGrain(index, seed + 1) - 0.5);
    const branch = cutBetween(center, getAround(center, angle, radius), BRANCH_WIDTH, bend);

    if (!isComing) {
      cuts.shallow.push(branch);
    }
    cuts.deep.push({ ...branch, length: radius * grown, bend: bend * grown });
    cuts[isComing || grown > 0.6 ? 'deep' : 'shallow'].push(...createTwigs(center, angle, radius));

    if (isComing) {
      const next = getAround(center, angle + FULL_TURN / BRANCHES, radius * 0.94);
      cuts.deep.push(cutBetween(getAround(center, angle, radius * 0.5), next, 5.4, -10));
      const tip = getAround(center, angle, radius);
      const root = getAround(center, angle, radius - EMBER_TIP.length);
      cuts.ember.push(cutBetween(root, tip, EMBER_TIP.width));
    }
  }
}

function createTwigs(center: Point, angle: number, radius: number): GroundCut[] {
  return TWIGS.map(({ share, side, length }) => ({
    ...getAround(center, angle, radius * share),
    angle: angle + side * (Math.PI / 4),
    length,
    width: 4.2,
  }));
}


// =============================================================================
// =============================================================================
// T O N T O

/**
 * "Tonto!" em cima dele, com cinco marcas que se apagam: é a hora de bater.
 *
 * @param place O centro dele, em pixels da tela.
 * @param size O lado da figura dele, em pixels.
 */
export function drawStunned(
  context: CanvasRenderingContext2D,
  duel: SceneDuelFrame,
  place: Point,
  size: number,
): void {
  const top = place.y - size / 2 - 22;
  const share = duel.stunSeconds > 0 ? duel.stunnedSeconds / duel.stunSeconds : 0;
  drawCenteredText(context, 'Tonto!', place.x, top, STUN_FONT);

  for (let index = 0; index < STUN_MARKS; index += 1) {
    const left = place.x - 40 + index * 17;
    context.fillStyle = INK_COLOR;
    context.fillRect(left, top + 2, 12, 7);
    if (share * STUN_MARKS > index) {
      context.fillStyle = PAPER_COLOR;
      context.fillRect(left + 2, top + 4, 8, 3);
    }
  }
}


// =============================================================================
// =============================================================================
// F A I X A   D E   C I M A

/**
 * A vida dele e quanto falta para ele ir embora, no lugar do tempo da partida e da bolsa. Quem
 * chama já pintou o fundo da faixa.
 */
export function drawDuelHud(context: CanvasRenderingContext2D, duel: SceneDuelFrame): void {
  const { left, top, width, height } = HUD_BAR;
  const life = Math.max(0, Math.min(1, duel.bossHpFraction ?? 0));

  drawIcon(context, { shape: BOSS_ICON, x: HUD_LEFT + 18, y: 23, size: 34 });
  context.font = HUD_FONT;
  context.textBaseline = 'alphabetic';
  context.textAlign = 'left';
  context.fillStyle = PAPER_COLOR;
  context.fillText('Corpo-Seco', left, 18);
  context.textAlign = 'right';
  context.fillText(`Vai embora em ${Math.ceil(duel.secondsLeft)} s`, VIEW_WIDTH_PX - 12, 28);

  context.fillRect(left - 2, top - 2, width + 4, height + 4);
  context.fillStyle = HUD_DARK;
  context.fillRect(left, top, width, height);
  context.fillStyle = BONE_COLOR;
  context.fillRect(left, top, width * life, height);
  // Dali em diante ele tem mais pressa
  context.fillStyle = life > 0.5 ? HUD_DARK : PAPER_COLOR;
  context.fillRect(left + width / 2 - 1, top, 2, height);
}


// =============================================================================
// =============================================================================
// Ú L T I M O S   S E G U N D O S

/**
 * "Ele vai embora em 10 s.", uma vez, junto de quem joga: o relógio da faixa fica longe do olho.
 * Fica embaixo dos pés, ou em cima, se ele está embaixo. Com um golpe avisado, espera ele bater.
 *
 * @param memory Lembra se já apareceu. É alterada.
 * @param player Quem está em campo, em pixels da tela.
 * @param boss O Corpo-Seco, em pixels da tela. Null: não está no mapa.
 * @param hasWarning Se há golpe dele avisado agora.
 */
export function drawFarewell(
  context: CanvasRenderingContext2D,
  duel: SceneDuelFrame,
  memory: DuelMemory,
  player: Point,
  boss: Point | null,
  hasWarning: boolean,
): void {
  if (duel.phase !== 'fight' || duel.secondsLeft > FAREWELL_SECONDS) {
    memory.farewellAt = null; // Duelo novo: pode aparecer de novo
    return;
  }

  if (memory.farewellAt === null && !hasWarning) {
    memory.farewellAt = duel.secondsLeft;
  }
  const isShown =
    memory.farewellAt !== null && memory.farewellAt - duel.secondsLeft < FAREWELL_SHOWN_SECONDS;
  if (!isShown) {
    return;
  }

  const text = FAREWELL_TEXT.replace('10', String(Math.ceil(memory.farewellAt ?? 0)));
  context.font = FAREWELL_FONT;
  const width = context.measureText(text).width + 24;
  const left = Math.max(8, Math.min(VIEW_WIDTH_PX - width - 8, player.x - width / 2));
  const top = player.y + getFarewellShift(player, boss);
  context.fillStyle = INK_COLOR;
  context.fillRect(left - 3, top - 3, width + 6, 36);
  context.fillStyle = PAPER_COLOR;
  context.fillRect(left, top, width, 30);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillStyle = INK_COLOR;
  context.fillText(text, left + width / 2, top + 21);
}

// Quanto a frase fica abaixo (ou acima) do meio de quem joga. O lado é o que não tem ele nem a
// faixa da comitiva.
function getFarewellShift(player: Point, boss: Point | null): number {
  // Ao lado não conta como embaixo: em cima, a frase cobriria o nome dele
  const isBossBelow = boss !== null && boss.y > player.y + TILE_PX / 2;
  const bottom = player.y + FAREWELL_BELOW_PX + FAREWELL_HEIGHT_PX;
  const hasRoom = bottom < VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT;
  return isBossBelow || !hasRoom ? FAREWELL_ABOVE_PX : FAREWELL_BELOW_PX;
}
