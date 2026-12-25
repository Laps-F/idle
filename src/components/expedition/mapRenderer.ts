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
 *   - mapGround.ts        grama, trilha, água e árvore
 *   - mudDrawing.ts       as poças de lama
 *   - forestDrawing.ts    as viradas da mata: luz, nome e névoa
 *   - dangerLanes.ts      as faixas de perigo no chão: a fila do Estouro e a da Mula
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
 * Avisos de perigo (Fatia 7, 08/12/2026), só desenho, a partir de
 * frame.threats (src/store/threatSelectors.ts): a linha da investida do Vulto
 * (e do Corpo-Seco) durante o aviso e a corrida; a marca no chão onde a
 * Neblina que some vai reaparecer (24/12/2026, no lugar do anel em volta da
 * personagem); a faixa "Corpo-Seco chega em N s" nos últimos segundos antes da
 * chegada; e a seta na borda da tela quando o Corpo-Seco está fora dela.
 * A marca da Neblina fica por cima das visagens e por baixo da personagem, e enche de
 * vermelho com beira amarela, a mesma língua das faixas: saia daqui. Verde-claro no chão é o
 * contrário: chegue perto (stumpDrawing.ts).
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
import type { SceneChargeFrame, SceneReappearMark } from '../../store/threatSelectors';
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
  DANGER_EDGE_COLOR,
  drawDangerLane,
  getMuleLane,
  getStampedeLane,
  listStampede,
} from './dangerLanes';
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
import { drawFigure, drawFlames, STILL_POSE } from './figurePainter';
import type { FigureTint } from './figurePainter';
import { createForestMemory, drawBreathLight, drawFog, drawTurnTitle } from './forestDrawing';
import type { ForestMemory } from './forestDrawing';
import { drawEffects, drawGroundEffects } from './mapEffects';
import type { MapEffect } from './mapEffects';
import { drawGround, drawSolidTiles } from './mapGround';
import type { Camera } from './mapGround';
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

// Marca da Neblina: um disco onde ela cabe e um aro que se fecha até o disco, em ladrilhos
const REAPPEAR_MARK_RADIUS = 0.55;
const REAPPEAR_RING_RADIUS = 1.15;
const REAPPEAR_FIRST_FILL = 0.35; // o vermelho já nasce deste tamanho, em partes do disco
// O vermelho das faixas, sem deixar o claro do disco passar
const REAPPEAR_DANGER_COLOR = 'rgb(222, 30, 36)';

const BACKGROUND_COLOR = '#1b1612';
const HP_COLOR = '#b3301a';
const ATTACK_COLOR = '#e8b93a';
const SPECIAL_COLOR = '#8fd3ff';
const HURT_COLOR = '#ff5a3c';
const RANGE_COLOR = 'rgba(241, 234, 216, 0.35)';
const HUD_BACKGROUND = 'rgba(27, 22, 18, 0.75)';
const CHARGE_COLOR = 'rgba(255, 90, 60, 0.95)'; // linha da investida (a cor do perigo)
const MIST_COLOR = '#d6e4ff'; // a Neblina sumindo e a marca de onde ela volta
const BOSS_BAND_COLOR = 'rgba(179, 48, 26, 0.88)'; // faixa e seta do Corpo-Seco
const LABEL_FONT = '9px sans-serif';
const NAME_FONT = 'bold 11px sans-serif';
const HUD_FONT = 'bold 14px sans-serif';
const SIGN_FONT = 'bold 22px sans-serif'; // o "!" e o "?" em cima da visagem

const BOSS_ARROW_PX = 26; // seta do Corpo-Seco fora da tela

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
 */
export function drawExpedition(
  context: CanvasRenderingContext2D,
  map: MapView,
  frame: SceneFrame | null,
  effects: readonly MapEffect[],
  hasFileNames = false,
  memory: DrawMemory = createDrawMemory(),
): void {
  const isSameMap = frame !== null && frame.mapId === map.id;
  const camera = getCamera(map, isSameMap ? frame : null);

  context.fillStyle = BACKGROUND_COLOR;
  context.fillRect(0, 0, VIEW_WIDTH_PX, VIEW_HEIGHT_PX);
  drawGround(context, map, camera, TILE_PX);
  drawExit(context, map, camera);
  if (hasFileNames) {
    drawTileFileNames(context, map, camera);
  }

  if (isSameMap) {
    const poses = readFigurePoses(memory.motions, listFigurePoints(frame), frame.secondsLeft);
    const { forest, secondsLeft } = frame;
    drawMudPools(context, frame.mudPools, camera);
    drawSolidTiles(context, map, camera, TILE_PX, frame.mudPools);
    // Perigo ganha de prêmio: tudo que é bom fica por baixo das faixas e das marcas vermelhas
    drawStumps(context, forest.stumps, memory.stumps, camera, secondsLeft);
    drawBotijaLight(context, forest.botija, memory.botija, camera, secondsLeft);
    drawDangerLanes(context, frame, camera);
    drawGroundEffects(context, effects, camera);
    drawAttackRange(context, frame, camera);
    drawFootprints(context, frame, camera);
    if (forest.phase !== 'turn' || forest.turnId !== 'cerracao') {
      drawReappearLines(context, frame, camera); // com todas sumindo juntas, só atrapalham
    }
    drawChargeLines(context, frame, camera);
    drawEnemies(context, frame, frame.enemies, camera, poses);
    drawBreathLight(context, forest, memory.forest, secondsLeft);
    if (forest.fog > 0) {
      drawFog(context, forest.fog, getPlayerPlace(frame, camera), secondsLeft);
      // A névoa nunca esconde perigo: por cima dela, as linhas de investida de novo e o chefe
      drawChargeLines(context, frame, camera);
      const bosses = frame.enemies.filter((enemy) => enemy.isBoss);
      drawEnemies(context, frame, bosses, camera, poses);
    }
    const view = { fog: forest.fog, playerX: frame.playerX, playerY: frame.playerY };
    drawStumpPrizes(context, forest.stumps, camera, view, secondsLeft);
    drawBotija(context, forest.botija, memory.botija, camera, secondsLeft);
    drawReappearMarks(context, frame, camera);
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
    drawHud(context, frame);
    const player = getPlayerPlace(frame, camera);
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
  const focusX = frame === null ? mapWidth / 2 : frame.playerX * TILE_PX;
  const focusY = frame === null ? mapHeight / 2 : frame.playerY * TILE_PX;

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
  drawSlot(context, EXIT_SPRITE, x, y, TILE_PX);
  drawCenteredText(context, '← Clareira', x + TILE_PX / 2, y - 4, NAME_FONT);
}

// Onde a personagem está na tela, em pixels
function getPlayerPlace(frame: SceneFrame, camera: Camera): { x: number; y: number } {
  return { x: toScreen(frame.playerX, camera.left), y: toScreen(frame.playerY, camera.top) };
}

// Círculo fraco em volta da personagem: a visagem que entra nele leva golpe
function drawAttackRange(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  context.strokeStyle = RANGE_COLOR;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(
    toScreen(frame.playerX, camera.left),
    toScreen(frame.playerY, camera.top),
    frame.attackRange * TILE_PX,
    0,
    2 * Math.PI,
  );
  context.stroke();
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

// Cada visagem: figura, estado e barra de vida. O chefe é maior e quem some vira só contorno.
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

  for (const enemy of enemies) {
    const size = getEnemySize(enemy);
    const x = toScreen(enemy.x, camera.left) + (enemy.isWarning ? shake * WARNING_SHAKE_PX : 0);
    const y = toScreen(enemy.y, camera.top);
    const pose = poses.get(enemy.uid) ?? STILL_POSE;

    drawFigure(context, {
      slot: getEnemySprite(enemy.enemyId),
      shape: getCreatureShape(enemy.enemyId),
      x,
      y,
      size,
      pose,
      seconds: -frame.secondsLeft + enemy.uid * 0.37, // cada uma balança no próprio tempo
      tint: getEnemyTint(enemy, pose),
      lean: dashing.has(enemy.uid) ? DASH_LEAN_DEGREES : 0,
    });
    if (enemy.isBurning) {
      drawFlames(context, x, y, size, -frame.secondsLeft + enemy.uid);
    }
    drawBar(
      context,
      x - (size * BAR_WIDTH) / 2,
      y - size / 2 - 7,
      size * BAR_WIDTH,
      enemy.hpFraction,
      HP_COLOR,
    );
  }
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
// nome do Corpo-Seco
function drawEnemySigns(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  for (const enemy of frame.enemies) {
    const x = toScreen(enemy.x, camera.left);
    const top = toScreen(enemy.y, camera.top) - getEnemySize(enemy) / 2 - 10;

    if (enemy.isBoss) {
      drawCenteredText(context, enemy.name, x, top, NAME_FONT);
    }
    if (enemy.isWarning) {
      drawCenteredText(context, '!', x, top - (enemy.isBoss ? 12 : 0), SIGN_FONT, HURT_COLOR);
    } else if (enemy.isConfused) {
      drawCenteredText(context, '?', x, top - (enemy.isBoss ? 12 : 0), SIGN_FONT, PAPER_COLOR);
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
}


// =============================================================================
// =============================================================================
// A V I S O S   D E   P E R I G O

// As faixas de perigo no chão: a da Mula, com o fogo atrás dela, e a da fila do Estouro
function drawDangerLanes(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  const { mule } = frame.forest;
  const stampede = listStampede(frame);

  if (mule !== null) {
    drawDangerLane(context, getMuleLane(mule, camera), frame.secondsLeft);
    drawFireTrail(context, mule, camera);
  }
  if (stampede.length > 0) {
    drawDangerLane(context, getStampedeLane(stampede, camera), frame.secondsLeft);
  }
}

// Linhas de cada Neblina que some até a marca dela, no chão, por baixo das visagens
function drawReappearLines(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  for (const mark of frame.threats.reappearMarks) {
    drawReappearLine(context, mark, camera);
  }
}

// Onde cada Neblina que some vai reaparecer, por cima das visagens. Primeiro todos os aros,
// depois todos os discos: com várias ao mesmo tempo, nenhum aro risca o disco de outra.
function drawReappearMarks(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  for (const mark of frame.threats.reappearMarks) {
    drawReappearRing(context, mark, camera);
  }
  for (const mark of frame.threats.reappearMarks) {
    drawReappearDisc(context, mark, camera);
  }
}

// Linha fina da Neblina até a beira da marca dela
function drawReappearLine(
  context: CanvasRenderingContext2D,
  mark: SceneReappearMark,
  camera: Camera,
): void {
  const distance = Math.hypot(mark.x - mark.fromX, mark.y - mark.fromY);
  const part = distance > 0 ? Math.max(0, 1 - REAPPEAR_MARK_RADIUS / distance) : 0;
  const endX = mark.fromX + (mark.x - mark.fromX) * part;
  const endY = mark.fromY + (mark.y - mark.fromY) * part;

  context.beginPath();
  context.moveTo(toScreen(mark.fromX, camera.left), toScreen(mark.fromY, camera.top));
  context.lineTo(toScreen(endX, camera.left), toScreen(endY, camera.top));
  strokeOutlined(context, MIST_COLOR, 1.5);
}

// O aro que se fecha sobre o disco da marca. Quando encosta nele, ela reaparece.
function drawReappearRing(
  context: CanvasRenderingContext2D,
  mark: SceneReappearMark,
  camera: Camera,
): void {
  const closing = (REAPPEAR_RING_RADIUS - REAPPEAR_MARK_RADIUS) * (1 - mark.progress);
  const radius = (REAPPEAR_MARK_RADIUS + closing) * TILE_PX;

  context.beginPath();
  context.arc(toScreen(mark.x, camera.left), toScreen(mark.y, camera.top), radius, 0, 2 * Math.PI);
  strokeOutlined(context, MIST_COLOR, 3);
}

// O disco da marca, no ponto exato: o vermelho enche conforme o aviso acaba, com a visagem
// crescendo por cima
function drawReappearDisc(
  context: CanvasRenderingContext2D,
  mark: SceneReappearMark,
  camera: Camera,
): void {
  const x = toScreen(mark.x, camera.left);
  const y = toScreen(mark.y, camera.top);

  const radius = REAPPEAR_MARK_RADIUS * TILE_PX;
  const filled = radius * (REAPPEAR_FIRST_FILL + (1 - REAPPEAR_FIRST_FILL) * mark.progress);

  context.globalAlpha = 0.75;
  fillCircle(context, x, y, radius, MIST_COLOR);
  context.globalAlpha = 1;
  fillCircle(context, x, y, filled, REAPPEAR_DANGER_COLOR);
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  strokeOutlined(context, DANGER_EDGE_COLOR, 2.5);

  context.globalAlpha = 0.95;
  drawFigure(context, {
    slot: getEnemySprite(mark.enemyId),
    shape: getCreatureShape(mark.enemyId),
    x,
    y,
    size: FIGURE_SIZE * TILE_PX * mark.progress,
    pose: STILL_POSE,
    seconds: 0,
  });
  context.globalAlpha = 1;
}

// Linha da investida, da visagem até onde ela para. Avisando: tracejada, ficando forte
// conforme o aviso acaba. Correndo: cheia. O Corpo-Seco tem linha mais grossa. Quem está na fila
// do Estouro já tem a faixa.
function drawChargeLines(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  const stampede = new Set(listStampede(frame).map((charge) => charge.uid));

  for (const charge of frame.threats.charges) {
    if (!stampede.has(charge.uid)) {
      drawChargeLine(context, charge, camera);
    }
  }
}

function drawChargeLine(
  context: CanvasRenderingContext2D,
  charge: SceneChargeFrame,
  camera: Camera,
): void {
  const fromX = toScreen(charge.fromX, camera.left);
  const fromY = toScreen(charge.fromY, camera.top);
  const toX = toScreen(charge.toX, camera.left);
  const toY = toScreen(charge.toY, camera.top);
  const width = charge.isBoss ? 6 : 4;

  context.globalAlpha = charge.isDashing ? 0.9 : 0.35 + 0.65 * charge.progress;
  context.strokeStyle = CHARGE_COLOR;
  context.fillStyle = CHARGE_COLOR;
  context.lineWidth = width;
  context.setLineDash(charge.isDashing ? [] : [10, 6]);
  context.beginPath();
  context.moveTo(fromX, fromY);
  context.lineTo(toX, toY);
  context.stroke();
  context.setLineDash([]);
  drawArrowHead(context, toX, toY, Math.atan2(toY - fromY, toX - fromX), width * 3);
  context.globalAlpha = 1;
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

  drawHudText(context, `Falta ${formatDuration(Math.ceil(frame.secondsLeft))}`, 640, 30, 'center');
  const loot = formatNumber(frame.lootCount);
  const bagText = `Bolsa: ${loot} · Rastros: ${formatNumber(frame.trailCount)}`;
  drawHudText(context, bagText, VIEW_WIDTH_PX - 12, 30, 'right');

  if (frame.team.length > 1) {
    drawTeamStrip(context, frame);
  }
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

function fillCircle(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
): void {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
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
