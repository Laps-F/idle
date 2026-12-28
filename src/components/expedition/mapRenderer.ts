/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/mapRenderer.ts
 * O que faz: desenha um quadro da expedição no canvas: chão, passagem de
 * volta, pegadas de Rastro, prêmios da mata, visagens, golpes, a personagem, o
 * alcance do golpe, os efeitos e o painel por cima do mapa (vida, tempo, bolsa,
 * Rastros e golpe especial). Não decide nada do jogo: só pinta o que recebe
 * (MapView e SceneFrame, de src/store/expeditionSelectors.ts). Quem chama a
 * cada quadro é ExpeditionCanvas.tsx.
 *
 * Quem desenha o quê:
 *   - creatureShapes.ts   a forma de cada encantado e de cada visagem
 *   - thingShapes.ts      a forma do toco, dos prêmios, do pote e de cada golpe
 *   - figurePainter.ts    põe a forma no mapa, com lado, balanço e cor de estado
 *   - figureMotion.ts     para que lado cada uma olha e se está andando
 *   - mapPalette.ts       as cores do chão e dos riscos
 *   - mapGround.ts        papel, trilha, água e mato
 *   - groundCuts.ts       o talho, a peça de todo risco
 *   - groundMarks.ts      o caminho das investidas e a cova da Neblina, no chão
 *   - mudDrawing.ts       as poças de lama
 *   - forestDrawing.ts    as viradas da mata: luz, nome e névoa
 *   - dangerLanes.ts      as faixas de perigo no chão: a fila do Estouro e a da Mula
 *   - duelDrawing.ts      o Duelo: a roda e as raízes no chão, o tonto e a vida dele
 *   - muleDrawing.ts      a Mula sem cabeça, o fogo atrás dela e as brasas
 *   - stumpDrawing.ts     os tocos: roda no chão, aro que enche e prêmio
 *   - botijaDrawing.ts    a Botija: luz, pote e rastro
 *   - attackDrawing.ts    o golpe de cada encantado, voando e acertando
 *   - mapEffects.ts       números que sobem, aros e brilhos curtos
 *   - edgeArrows.ts       onde fica a seta do que está fora da tela
 *   - drawingTools.ts     medidas do canvas, traço e texto com contorno
 *   - este arquivo        a ordem das camadas, os avisos e o painel
 *
 * Quem é quem se lê pela forma. Nome escrito, só o do Corpo-Seco, o de quem está
 * em campo, "Pegada", "Laço" e "Clareira". O nome e o nível das visagens e o nome
 * do arquivo de cada imagem só aparecem quando pedem (hasFileNames, ligado por
 * "?ajustes"). Aí, de nomes que se cobririam, enemyNames.ts escolhe um.
 *
 * Avisos de perigo, só desenho, a partir de frame.threats (src/store/threatSelectors.ts). Decisão
 * do CEO de 27/12/2026: todos são riscados no chão e ficam por baixo das figuras. Aberto ainda
 * mira, fechado já vem (groundMarks.ts). Em cima das figuras só há o "!" de quem vai investir. Os
 * últimos segundos antes do Corpo-Seco têm uma faixa no alto. Fora da tela, ele tem seta na beira.
 *
 * As visagens não têm barra de vida (decisão do CEO de 27/12/2026): a que está quase caindo abre
 * cinco talhos no corpo.
 *
 * Mapa:
 *   1. Medidas, cores e tipos
 *   2. Quadro completo
 *   3. Câmera
 *   4. Camadas do mapa: passagem, pegadas, visagens e personagem
 *   5. Avisos de perigo
 *   6. Painel por cima do mapa
 *   7. Peças de desenho
 *   8. Nomes para quem desenvolve, só com "?ajustes"
 */

import type { MapView, SceneEnemyFrame, SceneFrame } from '../../store/expeditionSelectors';
import { formatDuration, formatNumber } from '../../utils/format';
import { createShotMemory, drawProjectiles } from './attackDrawing';
import type { ShotMemory } from './attackDrawing';
import {
  createBotijaMemory,
  drawBotija,
  drawBotijaArrow,
  drawBotijaLight,
} from './botijaDrawing';
import type { BotijaMemory } from './botijaDrawing';
import { createFootprintShape, getCreatureShape } from './creatureShapes';
import {
  drawDangerLane,
  getMuleLane,
  getStampedeLane,
  listStampede,
} from './dangerLanes';
import {
  createDuelMemory,
  drawDuelHud,
  drawDuelMarks,
  drawFarewell,
  drawStunned,
} from './duelDrawing';
import type { DuelMemory } from './duelDrawing';
import { drawArrowHead, getEdgeArrow } from './edgeArrows';
import { createNameMemory, pickShownNames } from './enemyNames';
import type { NameMemory, NameTag } from './enemyNames';
import { createMotionMemory, PLAYER_KEY, readFigurePoses } from './figureMotion';
import type { FigurePoint, FigurePose, MotionMemory } from './figureMotion';
import {
  drawCenteredText,
  HUD_HEIGHT,
  PAPER_COLOR,
  strokeOutlined,
  TEAM_STRIP_HEIGHT,
  TILE_PX,
  toScreen,
  VIEW_HEIGHT_PX,
  VIEW_WIDTH_PX,
} from './drawingTools';
import { canDrawShapes, drawFigure, drawFlames, drawIcon, STILL_POSE } from './figurePainter';
import type { FigureTint } from './figurePainter';
import {
  createForestMemory,
  drawBreathLight,
  drawFog,
  drawTurnTitle,
  FOG_CLEAR_TILES,
} from './forestDrawing';
import type { ForestMemory } from './forestDrawing';
import { drawChargePaths, drawReappearPits, drawReappearThreads } from './groundMarks';
import { drawEffects, drawGroundEffects } from './mapEffects';
import type { MapEffect } from './mapEffects';
import { drawGround, drawSolidTiles, prepareGround } from './mapGround';
import type { Camera } from './mapGround';
import { DUEL_PALETTE, FOREST_PALETTE, getPalette } from './mapPalette';
import type { MapPalette } from './mapPalette';
import { drawMudPools } from './mudDrawing';
import { drawFireTrail, drawMule } from './muleDrawing';
import { drawSlot, getSpriteImage } from './spriteImages';
import {
  createStumpMemory,
  drawStumpArrows,
  drawStumpPrizes,
  drawStumps,
} from './stumpDrawing';
import type { StumpMemory } from './stumpDrawing';
import { GATE_SHAPE, LOW_LIFE_SHAPE } from './thingShapes';
import {
  EXIT_SPRITE,
  BOND_FOOTPRINT_SPRITE,
  FOOTPRINT_SPRITE,
  getEnemySprite,
  getPlayerSprite,
  getTileSprite,
  GROUND_TILE_IDS,
} from './sprites';
import type { SpriteSlot } from './sprites';

// =============================================================================
// =============================================================================
// M E D I D A S ,   C O R E S   E   T I P O S

// Tamanho do desenho da personagem e das visagens, em ladrilhos (a colisão é menor)
export const FIGURE_SIZE = 1.1;
const BOSS_FIGURE_SIZE = 1.8; // o chefe do fim, maior que as visagens
const BAR_WIDTH = 0.7; // barra de vida e de ataque, em partes da figura

// Pegada: menor que as figuras, para parecer coisa no chão
const FOOTPRINT_SIZE = 0.6;
const FOOTPRINT_SHAPE = createFootprintShape(FOOTPRINT_SPRITE.color);
const BOND_FOOTPRINT_SHAPE = createFootprintShape(BOND_FOOTPRINT_SPRITE.color);

// Visagem que avisa treme no lugar; a que investe se joga para a frente
const WARNING_SHAKE_PX = 1.5;
const WARNING_SHAKES_PER_SECOND = 14;
const DASH_LEAN_DEGREES = 16;
const STUNNED_LEAN_DEGREES = 24; // o Corpo-Seco tonto, tombado para a frente
const STUNNED_MARGIN = 44; // folga do carimbo: tombado, ele passa da prancha

const BACKGROUND_COLOR = '#1b1612';
const HP_COLOR = '#b3301a'; // a vida da comitiva. A de quem é contra ela nunca é vermelha.
const ATTACK_COLOR = '#e8b93a';
const SPECIAL_COLOR = '#8fd3ff';
const HURT_COLOR = '#ff5a3c';
const RANGE_COLOR = 'rgba(27, 22, 18, 0.45)';
const HUD_BACKGROUND = 'rgba(27, 22, 18, 0.75)';
const BOSS_BAND_COLOR = 'rgba(27, 22, 18, 0.88)'; // faixa e seta do Corpo-Seco: relógio, e não dano
const LABEL_FONT = '9px sans-serif';
const NAME_FONT = 'bold 11px sans-serif';
const HUD_FONT = 'bold 14px sans-serif';
const SIGN_FONT = 'bold 22px sans-serif'; // o "!" e o "?" em cima da visagem

const BOSS_ARROW_PX = 26; // seta do Corpo-Seco fora da tela

// Com esta parte da vida, ou menos, a visagem está quase caindo e mostra os talhos
const WOUNDED_SHARE = 0.4;

const SIGN_GAP_PX = 26; // "!" ou "?" mais perto um do outro que isto viram um só
const PRIZE_COVER_TILES = 1.2; // prêmio com perigo mais perto que isto fica por baixo do risco

const GATE_PX = 68; // a porteira de volta, maior que o ladrilho dela, para se ver de longe

// Vida baixa: o aviso ao lado de quem está em campo
const LOW_LIFE_SHARE = 0.3;
const LOW_LIFE_PX = 30;

// As medidas do canvas, para quem monta e confere o mapa
export { TILE_PX, VIEW_HEIGHT_PX, VIEW_WIDTH_PX };

// O que o desenho lembra de um quadro para o outro. Some com o mapa, no fim da partida.
export interface DrawMemory {
  motions: MotionMemory;
  names: NameMemory;
  forest: ForestMemory;
  stumps: StumpMemory;
  botija: BotijaMemory;
  shots: ShotMemory;
  duel: DuelMemory;
}

// Memória vazia, para o começo de uma partida
export function createDrawMemory(): DrawMemory {
  return {
    motions: createMotionMemory(),
    names: createNameMemory(),
    forest: createForestMemory(),
    stumps: createStumpMemory(),
    botija: createBotijaMemory(),
    shots: createShotMemory(),
    duel: createDuelMemory(),
  };
}

type FigurePoses = ReadonlyMap<number, FigurePose>;


// =============================================================================
// =============================================================================
// Q U A D R O   C O M P L E T O

/**
 * Desenha um quadro inteiro da expedição.
 *
 * @param context Contexto 2D do canvas, com VIEW_WIDTH_PX por VIEW_HEIGHT_PX.
 * @param map Desenho do mapa (ladrilhos e passagem de volta).
 * @param frame O que está no mapa agora. Null: só o chão aparece.
 * @param effects Efeitos curtos: números que sobem, aros e brilhos (mapEffects.ts).
 * @param hasFileNames Escreve o nome de cada visagem e o arquivo de cada imagem. Padrão: não.
 * @param memory O que lembrar de um quadro para o outro (é alterada). Padrão: nada, e cada
 *   quadro começa do zero, com todo mundo parado.
 * @param hasStrongWarnings Riscos de perigo mais escuros e mais grossos. Padrão: não.
 */
export function drawExpedition(
  context: CanvasRenderingContext2D,
  map: MapView,
  frame: SceneFrame | null,
  effects: readonly MapEffect[],
  hasFileNames = false,
  memory: DrawMemory = createDrawMemory(),
  hasStrongWarnings = false,
): void {
  const isSameMap = frame !== null && frame.mapId === map.id;
  const camera = getCamera(map, isSameMap ? frame : null);
  const floorShare = isSameMap ? (frame.duel?.floorShare ?? 0) : 0;
  const palette = getPalette(floorShare > 0.5 ? 'duelo' : 'mata', hasStrongWarnings);

  context.fillStyle = BACKGROUND_COLOR;
  context.fillRect(0, 0, VIEW_WIDTH_PX, VIEW_HEIGHT_PX);
  if (floorShare < 1) {
    drawGround(context, map, camera, TILE_PX, FOREST_PALETTE);
  }
  if (floorShare > 0) {
    context.globalAlpha = floorShare;
    drawGround(context, map, camera, TILE_PX, DUEL_PALETTE);
    context.globalAlpha = 1;
  } else if (isSameMap && frame.threats.isBossArrivalSoon) {
    prepareGround(map, TILE_PX, DUEL_PALETTE); // antes do galo, para a troca não engasgar
  }
  drawExit(context, map, camera);
  if (hasFileNames) {
    drawTileFileNames(context, map, camera);
  }

  if (isSameMap) {
    const poses = readFigurePoses(memory.motions, listFigurePoints(frame), frame.secondsLeft);
    const { forest, secondsLeft } = frame;
    drawMudPools(context, frame.mudPools, camera);
    // Na mesma mistura de folhas do chão: senão o lago encostado na lama guarda a cor antiga
    if (floorShare < 1) {
      drawSolidTiles(context, map, camera, TILE_PX, frame.mudPools, FOREST_PALETTE);
    }
    if (floorShare > 0) {
      context.globalAlpha = floorShare;
      drawSolidTiles(context, map, camera, TILE_PX, frame.mudPools, DUEL_PALETTE);
      context.globalAlpha = 1;
    }
    // Perigo ganha de prêmio: o que é bom e está perto de um risco fica por baixo dele
    const view = { fog: forest.fog, playerX: frame.playerX, playerY: frame.playerY };
    const isCovered = (place: { x: number; y: number }) => isUnderDanger(place, frame);
    const [low, high] = splitBy(forest.stumps, isCovered);
    const isPotLow = forest.botija !== null && isCovered(forest.botija);
    drawStumps(context, forest.stumps, memory.stumps, camera, secondsLeft);
    drawBotijaLight(context, forest.botija, memory.botija, camera, secondsLeft);
    drawStumpPrizes(context, low, camera, view, secondsLeft);
    if (isPotLow) {
      drawBotija(context, forest.botija, memory.botija, camera, secondsLeft);
    }
    drawDangerLanes(context, frame, camera, palette);
    drawGroundEffects(context, effects, camera);
    drawAttackRange(context, frame, camera);
    drawFootprints(context, frame, camera);
    drawGroundWarnings(context, frame, camera, palette);
    drawEnemies(context, frame, frame.enemies, camera, poses);
    drawBreathLight(context, forest, memory.forest, secondsLeft);
    if (forest.fog > 0) {
      drawFog(context, forest.fog, getPlayerPlace(frame, camera), secondsLeft);
      // A névoa nunca esconde perigo: por cima dela, os riscos de novo e, por cima deles, quem
      // investe, o chefe e quem está no claro em volta da personagem
      drawGroundWarnings(context, frame, camera, palette);
      drawEnemies(context, frame, listSeenInFog(frame), camera, poses);
    }
    drawStumpPrizes(context, high, camera, view, secondsLeft);
    if (!isPotLow) {
      drawBotija(context, forest.botija, memory.botija, camera, secondsLeft);
    }
    drawEnemySigns(context, frame, camera);
    if (hasFileNames) {
      drawEnemyNames(context, frame, camera, memory.names);
    }
    drawProjectiles(context, frame, memory.shots, camera);
    drawPlayer(context, frame, camera, poses);
    if (forest.mule !== null) {
      drawMule(context, forest.mule, camera, secondsLeft);
    }
    if (hasFileNames) {
      drawFigureFileNames(context, frame, camera);
    }
  }

  drawEffects(context, effects, camera);

  if (isSameMap) {
    const player = getPlayerPlace(frame, camera);
    if (frame.duel !== null) {
      const boss = frame.threats.boss;
      const bossPlace =
        boss === null
          ? null
          : { x: toScreen(boss.x, camera.left), y: toScreen(boss.y, camera.top) };
      drawFarewell(context, frame.duel, memory.duel, player, bossPlace, hasDuelWarning(frame));
    }
    drawHud(context, frame);
    drawTurnTitle(context, frame.forest, memory.forest, frame.secondsLeft, player.y);
    drawStumpArrows(context, frame.forest.stumps, camera, player);
    drawBotijaArrow(context, frame.forest.botija, camera, player);
    drawBossArrival(context, frame);
    drawBossEdgeArrow(context, frame, camera);
  }
}


// =============================================================================
// =============================================================================
// C Â M E R A

// A câmera segue a personagem sem mostrar o lado de fora do mapa. Pixel inteiro: o chão, que é
// uma imagem só, não borra ao andar.
function getCamera(map: MapView, frame: SceneFrame | null): Camera {
  const mapWidth = map.width * TILE_PX;
  const mapHeight = map.height * TILE_PX;
  // Sem ninguém no mapa, como na vista da Porteira, a passagem de volta é o assunto
  const focusX = (frame === null ? map.exit.x : frame.playerX) * TILE_PX;
  const focusY = (frame === null ? map.exit.y : frame.playerY) * TILE_PX;

  return {
    left: Math.round(clampCamera(focusX - VIEW_WIDTH_PX / 2, mapWidth, VIEW_WIDTH_PX)),
    top: Math.round(clampCamera(focusY - VIEW_HEIGHT_PX / 2, mapHeight, VIEW_HEIGHT_PX)),
  };
}

// Limita um eixo da câmera ao mapa. Mapa menor que a janela fica centralizado.
function clampCamera(wanted: number, mapSize: number, viewSize: number): number {
  if (mapSize <= viewSize) {
    return (mapSize - viewSize) / 2;
  }

  return Math.max(0, Math.min(wanted, mapSize - viewSize));
}

// =============================================================================
// =============================================================================
// C A M A D A S   D O   M A P A

// Passagem de volta: o bloco e o aviso de para onde leva
function drawExit(context: CanvasRenderingContext2D, map: MapView, camera: Camera): void {
  const x = toScreen(map.exit.x, camera.left);
  const y = toScreen(map.exit.y, camera.top);
  if (canDrawShapes() && getSpriteImage(EXIT_SPRITE.file) === null) {
    const [middleX, middleY] = [x + TILE_PX / 2, y + (TILE_PX - GATE_PX / 2)];
    drawIcon(context, { shape: GATE_SHAPE, x: middleX, y: middleY, size: GATE_PX, outline: 0 });
  } else {
    drawSlot(context, EXIT_SPRITE, x, y, TILE_PX);
  }
  drawCenteredText(context, '← Clareira', x + TILE_PX / 2, y + TILE_PX - GATE_PX - 2, NAME_FONT);
}

// Onde a personagem está na tela, em pixels
function getPlayerPlace(frame: SceneFrame, camera: Camera): { x: number; y: number } {
  return { x: toScreen(frame.playerX, camera.left), y: toScreen(frame.playerY, camera.top) };
}

// Círculo fraco em volta da personagem: a visagem que entra nele leva golpe
function drawAttackRange(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  context.strokeStyle = RANGE_COLOR;
  context.lineWidth = 1.5;
  context.setLineDash([2, 9]); // pontos: a linha inteira é da parede
  context.beginPath();
  context.arc(
    toScreen(frame.playerX, camera.left),
    toScreen(frame.playerY, camera.top),
    frame.attackRange * TILE_PX,
    0,
    2 * Math.PI,
  );
  context.stroke();
  context.setLineDash([]);
}

// Cada pegada: a marca de um pé no chão, com o nome de quem deixou (ou "Laço", na de laço)
function drawFootprints(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  const size = FOOTPRINT_SIZE * TILE_PX;

  for (const footprint of frame.footprints) {
    const x = toScreen(footprint.x, camera.left);
    const y = toScreen(footprint.y, camera.top);
    drawFigure(context, {
      slot: footprint.isBond ? BOND_FOOTPRINT_SPRITE : FOOTPRINT_SPRITE,
      shape: footprint.isBond ? BOND_FOOTPRINT_SHAPE : FOOTPRINT_SHAPE,
      x,
      y,
      size,
      pose: STILL_POSE,
      seconds: 0,
    });
    const label = footprint.isBond ? 'Laço' : `Pegada: ${footprint.name}`;
    drawCenteredText(context, label, x, y - size / 2 - 4, NAME_FONT);
  }
}

// Todas as figuras do quadro, para saber quem andou. A visagem que aparece olha para a personagem.
function listFigurePoints(frame: SceneFrame): FigurePoint[] {
  const player: FigurePoint = {
    key: PLAYER_KEY,
    x: frame.playerX,
    y: frame.playerY,
    hpFraction: 1, // a vida muda na troca: o golpe levado vem de frame.isHurt
    startFacing: 1,
  };
  const enemies = frame.enemies.map((enemy): FigurePoint => ({
    key: enemy.uid,
    x: enemy.x,
    y: enemy.y,
    hpFraction: enemy.hpFraction,
    startFacing: enemy.x <= frame.playerX ? 1 : -1,
  }));
  return [player, ...enemies];
}

// Cada visagem: figura e estado. O chefe é maior, e a vida dele fica na faixa de cima. Quem some
// vira só contorno. Quem está mais embaixo na tela passa na frente.
function drawEnemies(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  enemies: readonly SceneEnemyFrame[],
  camera: Camera,
  poses: FigurePoses,
): void {
  const dashing = new Set(
    frame.threats.charges.filter((charge) => charge.isDashing).map((charge) => charge.uid),
  );
  const shake = Math.sin(frame.secondsLeft * WARNING_SHAKES_PER_SECOND * 2 * Math.PI);

  for (const enemy of [...enemies].sort((one, other) => one.y - other.y || one.uid - other.uid)) {
    const size = getEnemySize(enemy);
    const x = toScreen(enemy.x, camera.left) + (enemy.isWarning ? shake * WARNING_SHAKE_PX : 0);
    const y = toScreen(enemy.y, camera.top);
    const pose = poses.get(enemy.uid) ?? STILL_POSE;
    const isStunned = enemy.isBoss && (frame.duel?.stunnedSeconds ?? 0) > 0;

    drawFigure(context, {
      slot: getEnemySprite(enemy.enemyId),
      shape: getCreatureShape(enemy.enemyId),
      x,
      y,
      size,
      pose,
      seconds: -frame.secondsLeft + enemy.uid * 0.37, // cada uma balança no próprio tempo
      tint: getEnemyTint(enemy, pose),
      lean: isStunned ? STUNNED_LEAN_DEGREES : dashing.has(enemy.uid) ? DASH_LEAN_DEGREES : 0,
      margin: isStunned ? STUNNED_MARGIN : undefined,
      isWounded: enemy.hpFraction <= WOUNDED_SHARE,
    });
    if (enemy.isBurning) {
      drawFlames(context, x, y, size, -frame.secondsLeft + enemy.uid);
    }
  }
}

// Na névoa: quem ela não pode esconder e quem está no claro em volta da personagem
function listSeenInFog(frame: SceneFrame): SceneEnemyFrame[] {
  const charging = new Set(frame.threats.charges.map((charge) => charge.uid));
  return frame.enemies.filter(
    (enemy) =>
      enemy.isBoss ||
      charging.has(enemy.uid) ||
      Math.hypot(enemy.x - frame.playerX, enemy.y - frame.playerY) < FOG_CLEAR_TILES,
  );
}

// Lado do desenho de uma visagem, em pixels
function getEnemySize(enemy: SceneEnemyFrame): number {
  return (enemy.isBoss ? BOSS_FIGURE_SIZE : FIGURE_SIZE) * TILE_PX;
}

// A cor do estado que mais importa agora: sumindo, golpe levado ou lenta
function getEnemyTint(enemy: SceneEnemyFrame, pose: FigurePose): FigureTint {
  if (enemy.isFading) {
    return 'ghost';
  }
  if (pose.isHit) {
    return 'hit';
  }
  return enemy.isSlowed ? 'slow' : 'none';
}

// Por cima de todas as visagens: o "!" de quem vai investir, o "?" de quem perdeu a pista e o
// nome do Corpo-Seco. De sinais iguais colados, fica o de quem está na frente.
function drawEnemySigns(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  const written: { sign: string; x: number; y: number }[] = [];

  for (const enemy of [...frame.enemies].sort((one, other) => other.y - one.y)) {
    const x = toScreen(enemy.x, camera.left);
    const top = toScreen(enemy.y, camera.top) - getEnemySize(enemy) / 2 - 10;

    if (enemy.isBoss && frame.duel !== null && frame.duel.stunnedSeconds > 0) {
      const place = { x, y: toScreen(enemy.y, camera.top) };
      drawStunned(context, frame.duel, place, getEnemySize(enemy));
      continue;
    }
    if (enemy.isBoss) {
      drawCenteredText(context, enemy.name, x, top, NAME_FONT);
    }

    // Quem foge do galo do Duelo não perdeu a pista: vai embora
    const isLost = enemy.isConfused && frame.duel?.phase !== 'rooster';
    const sign = enemy.isWarning ? '!' : isLost ? '?' : null;
    const y = top - (enemy.isBoss ? 12 : 0);
    const isRepeated = written.some(
      (other) => other.sign === sign && Math.hypot(other.x - x, other.y - y) < SIGN_GAP_PX,
    );
    if (sign !== null && !isRepeated) {
      written.push({ sign, x, y });
      drawCenteredText(context, sign, x, y, SIGN_FONT, sign === '!' ? HURT_COLOR : PAPER_COLOR);
    }
  }
}

// Aro amarelo no chão, embaixo de quem está em campo: acha-se a personagem no meio do bando
function drawFootRing(context: CanvasRenderingContext2D, x: number, footY: number): void {
  context.beginPath();
  context.ellipse(x, footY - 1, 0.52 * TILE_PX, 0.2 * TILE_PX, 0, 0, 2 * Math.PI);
  strokeOutlined(context, ATTACK_COLOR, 2);
}

// A personagem (vermelha ao levar golpe), a barra de ataque embaixo dela e quem está em campo
function drawPlayer(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  camera: Camera,
  poses: FigurePoses,
): void {
  const size = FIGURE_SIZE * TILE_PX;
  const x = toScreen(frame.playerX, camera.left);
  const y = toScreen(frame.playerY, camera.top);
  const bottom = y + size / 2;
  const name = frame.team.find((member) => member.isActive)?.name ?? '';

  drawFootRing(context, x, bottom);
  // No Redemoinho, a personagem fica meio sumida
  context.globalAlpha = frame.isInvulnerable ? 0.4 : 1;
  drawFigure(context, {
    slot: getPlayerSprite(frame.activeId),
    shape: getCreatureShape(frame.activeId),
    x,
    y,
    size,
    pose: poses.get(PLAYER_KEY) ?? STILL_POSE,
    seconds: -frame.secondsLeft,
    tint: frame.isHurt ? 'hurt' : 'none',
  });
  context.globalAlpha = 1;
  const barWidth = size * BAR_WIDTH;
  drawBar(context, x - barWidth / 2, bottom + 3, barWidth, frame.attackProgress, ATTACK_COLOR);
  drawCenteredText(context, name, x, bottom + 21, NAME_FONT);

  if (frame.hpFraction > 0 && frame.hpFraction <= LOW_LIFE_SHARE) {
    const beat = 2 * Math.sin(frame.secondsLeft * 8);
    const place = { x: x - size * 0.62, y: y - size * 0.42 + beat };
    drawIcon(context, { shape: LOW_LIFE_SHAPE, ...place, size: LOW_LIFE_PX });
  }
}


// =============================================================================
// =============================================================================
// A V I S O S   D E   P E R I G O

// As faixas de perigo no chão: a da Mula, com o fogo atrás dela, e a da fila do Estouro
function drawDangerLanes(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  camera: Camera,
  palette: MapPalette,
): void {
  const { mule } = frame.forest;
  const stampede = listStampede(frame);

  if (mule !== null) {
    drawDangerLane(context, getMuleLane(mule, camera), palette.danger);
    drawFireTrail(context, mule, camera);
  }
  if (stampede.length > 0) {
    drawDangerLane(context, getStampedeLane(stampede, camera), palette.danger);
  }
}

// Os riscos das visagens: o fio até a cova de cada Neblina que some, a cova e o caminho de cada
// investida. Quem está na fila do Estouro já tem a faixa.
function drawGroundWarnings(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  camera: Camera,
  palette: MapPalette,
): void {
  const { forest, threats } = frame;
  const stampede = new Set(listStampede(frame).map((charge) => charge.uid));
  const charges = threats.charges.filter((charge) => !stampede.has(charge.uid));

  if (forest.phase !== 'turn' || forest.turnId !== 'cerracao') {
    drawReappearThreads(context, frame, camera); // com todas sumindo juntas, só atrapalham
  }
  drawReappearPits(context, threats.reappearMarks, camera, palette.danger);
  if (frame.duel !== null) {
    drawDuelMarks(context, frame.duel, camera, palette.danger);
  }
  drawChargePaths(context, charges, camera, getPlayerPlace(frame, camera), palette.danger);
}

// Se há golpe do Corpo-Seco avisado agora
function hasDuelWarning({ duel, threats }: SceneFrame): boolean {
  return (
    duel !== null &&
    (duel.sweep !== null || duel.roots.length > 0 || threats.charges.some(({ isBoss }) => isBoss))
  );
}

// Se um prêmio está em cima de uma cova ou de um caminho de investida
function isUnderDanger({ x, y }: { x: number; y: number }, { threats }: SceneFrame): boolean {
  const isOnPath = threats.charges.some(({ fromX, fromY, toX, toY }) => {
    const [stepX, stepY] = [toX - fromX, toY - fromY];
    const share = ((x - fromX) * stepX + (y - fromY) * stepY) / (stepX ** 2 + stepY ** 2 || 1);
    const near = Math.max(0, Math.min(1, share));
    return Math.hypot(fromX + stepX * near - x, fromY + stepY * near - y) < PRIZE_COVER_TILES;
  });
  return (
    isOnPath ||
    threats.reappearMarks.some((mark) => Math.hypot(mark.x - x, mark.y - y) < PRIZE_COVER_TILES)
  );
}

// Faixa no alto do mapa nos últimos segundos antes de o Corpo-Seco chegar
function drawBossArrival(context: CanvasRenderingContext2D, frame: SceneFrame): void {
  const seconds = frame.threats.bossArrivalSeconds;

  if (seconds === null || !frame.threats.isBossArrivalSoon) {
    return;
  }

  const top = HUD_HEIGHT + 6;
  context.fillStyle = BOSS_BAND_COLOR;
  context.fillRect(VIEW_WIDTH_PX / 2 - 170, top, 340, 30);
  const text = `Corpo-Seco chega em ${Math.ceil(seconds)} s`;
  drawCenteredText(context, text, VIEW_WIDTH_PX / 2, top + 20, HUD_FONT, PAPER_COLOR);
}

// Seta na borda da tela apontando para o Corpo-Seco quando ele está fora dela
function drawBossEdgeArrow(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  const boss = frame.threats.boss;

  if (boss === null) {
    return;
  }

  const target = { x: toScreen(boss.x, camera.left), y: toScreen(boss.y, camera.top) };
  const arrow = getEdgeArrow(getPlayerPlace(frame, camera), target);

  if (arrow === null) {
    return;
  }

  context.fillStyle = BOSS_BAND_COLOR;
  drawArrowHead(context, arrow.x, arrow.y, arrow.angle, BOSS_ARROW_PX);
  const labelY = arrow.y + (arrow.y < VIEW_HEIGHT_PX / 2 ? 26 : -18);
  const labelX = Math.max(60, Math.min(VIEW_WIDTH_PX - 60, arrow.x));
  drawCenteredText(context, `Corpo-Seco ${Math.round(boss.distance)}`, labelX, labelY, NAME_FONT);
}



// =============================================================================
// =============================================================================
// P A I N E L   P O R   C I M A   D O   M A P A

// Vida e golpe especial à esquerda, tempo no meio, bolsa e Rastros à direita
function drawHud(context: CanvasRenderingContext2D, frame: SceneFrame): void {
  const barWidth = 220;
  const isSpecialReady = frame.specialReadiness >= 1;

  context.fillStyle = HUD_BACKGROUND;
  context.fillRect(0, 0, VIEW_WIDTH_PX, HUD_HEIGHT);

  drawHudText(context, `Vida ${formatNumber(frame.hp)} / ${formatNumber(frame.maxHp)}`, 12, 18);
  drawBar(context, 12, 26, barWidth, frame.hpFraction, HP_COLOR, 8);

  const specialLabel = isSpecialReady ? 'Espaço: golpe especial pronto' : 'Golpe especial';
  drawHudText(context, specialLabel, 260, 18);
  drawBar(context, 260, 26, 200, frame.specialReadiness, SPECIAL_COLOR, 8);

  if (frame.duel?.phase === 'fight') {
    drawDuelHud(context, frame.duel);
  } else {
    drawTimeAndBag(context, frame);
  }

  if (frame.team.length > 1) {
    drawTeamStrip(context, frame);
  }
}

// O tempo da partida, a bolsa e os Rastros. No Duelo, o lugar é da vida dele (duelDrawing.ts).
function drawTimeAndBag(context: CanvasRenderingContext2D, frame: SceneFrame): void {
  drawHudText(context, `Falta ${formatDuration(Math.ceil(frame.secondsLeft))}`, 640, 30, 'center');
  const loot = formatNumber(frame.lootCount);
  const bagText = `Bolsa: ${loot} · Rastros: ${formatNumber(frame.trailCount)}`;
  drawHudText(context, bagText, VIEW_WIDTH_PX - 12, 30, 'right');
}

// Faixa de baixo: quem saiu, com a tecla, a vida e a recarga do golpe de cada um
function drawTeamStrip(context: CanvasRenderingContext2D, frame: SceneFrame): void {
  const top = VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT;
  const slotWidth = 220;

  context.fillStyle = HUD_BACKGROUND;
  context.fillRect(0, top, VIEW_WIDTH_PX, TEAM_STRIP_HEIGHT);

  frame.team.forEach((member, index) => {
    const left = 12 + index * (slotWidth + 16);
    const name = `${member.key} ${member.name}`;
    const label = member.isDown ? `${name} (caiu)` : name;

    context.globalAlpha = member.isDown ? 0.4 : 1;
    if (member.isActive) {
      context.strokeStyle = ATTACK_COLOR;
      context.lineWidth = 2;
      context.strokeRect(left - 6, top + 4, slotWidth + 12, TEAM_STRIP_HEIGHT - 8);
    }
    drawHudText(context, label, left, top + 20);
    drawBar(context, left, top + 26, slotWidth, member.hpFraction, HP_COLOR, 6);
    drawBar(context, left, top + 34, slotWidth, member.specialReadiness, SPECIAL_COLOR, 3);
    context.globalAlpha = 1;
  });

  const swapLeft = 12 + frame.team.length * (slotWidth + 16);
  const swapLabel = frame.swapReadiness >= 1 ? 'Troca pronta' : 'Troca';
  drawHudText(context, swapLabel, swapLeft, top + 20);
  const swapWidth = VIEW_WIDTH_PX - swapLeft - 12;
  drawBar(context, swapLeft, top + 26, swapWidth, frame.swapReadiness, ATTACK_COLOR, 6);
}

// Texto do painel, claro sobre o fundo escuro
function drawHudText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: CanvasTextAlign = 'left',
): void {
  context.font = HUD_FONT;
  context.textAlign = align;
  context.textBaseline = 'alphabetic';
  context.fillStyle = PAPER_COLOR;
  context.fillText(text, x, y);
}


// =============================================================================
// =============================================================================
// P E Ç A S   D E   D E S E N H O

// Separa uma lista em duas: quem passa no teste e quem não passa
function splitBy<Item>(items: readonly Item[], test: (item: Item) => boolean): [Item[], Item[]] {
  return [items.filter(test), items.filter((item) => !test(item))];
}

// Barra com fundo claro e a parte cheia colorida
function drawBar(
  context: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  fraction: number,
  color: string,
  height = 4,
): void {
  const filled = Math.max(0, Math.min(1, fraction)) * width;
  context.fillStyle = PAPER_COLOR;
  context.fillRect(left, top, width, height);
  context.fillStyle = color;
  context.fillRect(left, top, filled, height);
}

// =============================================================================
// =============================================================================
// N O M E S   P A R A   Q U E M   D E S E N V O L V E

// O nome e o nível de cada visagem. De nomes que se cobririam, só um é escrito (enemyNames.ts
// escolhe). O do Corpo-Seco já aparece sempre (drawEnemySigns).
function drawEnemyNames(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  camera: Camera,
  names: NameMemory,
): void {
  context.font = NAME_FONT; // para medir a largura dos nomes
  const tags = frame.enemies.map((enemy) => toNameTag(context, frame, enemy));
  const shown = pickShownNames(names, tags, frame.secondsLeft);

  frame.enemies.forEach((enemy, index) => {
    const tag = tags[index];
    if (tag !== undefined && !enemy.isBoss && shown.has(enemy.uid)) {
      const label = getEnemyLabel(enemy);
      drawCenteredText(context, label, tag.x - camera.left, tag.y - camera.top, NAME_FONT);
    }
  });
}

// "Vulto da Capoeira 5"
function getEnemyLabel(enemy: SceneEnemyFrame): string {
  return `${enemy.name} ${enemy.level}`;
}

// Onde o nome de uma visagem fica, em pixels do mapa, e a largura dele
function toNameTag(
  context: CanvasRenderingContext2D,
  frame: SceneFrame,
  enemy: SceneEnemyFrame,
): NameTag {
  return {
    uid: enemy.uid,
    x: enemy.x * TILE_PX,
    y: enemy.y * TILE_PX - getEnemySize(enemy) / 2 - 10,
    width: context.measureText(getEnemyLabel(enemy)).width,
    isBoss: enemy.isBoss,
    distance: Math.hypot(enemy.x - frame.playerX, enemy.y - frame.playerY),
  };
}

// Nome do arquivo em cada árvore e água e na passagem. O chão fica sem nome.
function drawTileFileNames(context: CanvasRenderingContext2D, map: MapView, camera: Camera): void {
  const center = TILE_PX / 2;

  map.tiles.forEach((line, row) => {
    line.forEach((tileId, column) => {
      const x = toScreen(column, camera.left) + center;
      const y = toScreen(row, camera.top) + center;
      const isOnScreen = x > 0 && x < VIEW_WIDTH_PX && y > 0 && y < VIEW_HEIGHT_PX;
      if (isOnScreen && !GROUND_TILE_IDS.includes(tileId)) {
        drawFileName(context, getTileSprite(tileId), x, y + 5);
      }
    });
  });
  const exitX = toScreen(map.exit.x, camera.left) + center;
  drawFileName(context, EXIT_SPRITE, exitX, toScreen(map.exit.y, camera.top) + center + 5);
}

// Nome do arquivo de cada visagem e da personagem, embaixo da figura
function drawFigureFileNames(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  for (const enemy of frame.enemies) {
    const x = toScreen(enemy.x, camera.left);
    const y = toScreen(enemy.y, camera.top) + getEnemySize(enemy) / 2 + 12;
    drawFileName(context, getEnemySprite(enemy.enemyId), x, y);
  }

  const playerX = toScreen(frame.playerX, camera.left);
  const playerY = toScreen(frame.playerY, camera.top) + (FIGURE_SIZE * TILE_PX) / 2 + 33;
  drawFileName(context, getPlayerSprite(frame.activeId), playerX, playerY);
}

// Nome do arquivo de uma vaga, enquanto a imagem dela não existe
function drawFileName(
  context: CanvasRenderingContext2D,
  slot: SpriteSlot,
  x: number,
  y: number,
): void {
  if (getSpriteImage(slot.file) === null) {
    drawCenteredText(context, slot.file, x, y, LABEL_FONT);
  }
}
