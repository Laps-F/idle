/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/mapRenderer.ts
 * O que faz: desenha um quadro da expedição no canvas: ladrilhos, passagem
 * de volta, pegadas de Rastro, visagens, projéteis, a personagem, o alcance do
 * golpe, os números que sobem e o painel por cima do mapa (vida, tempo, bolsa,
 * Rastros e golpe especial). Não decide nada do jogo: só pinta o que recebe
 * (MapView e SceneFrame, de src/store/expeditionSelectors.ts). Quem chama a
 * cada quadro é ExpeditionCanvas.tsx.
 *
 * Cada coisa é desenhada pela vaga de imagem dela (sprites.ts). Sem imagem,
 * vira um bloco colorido. Quem é quem se lê sem imagem: nome da visagem e de
 * quem está em campo, "Pegada", "Laço" e "Clareira". O nome do arquivo de cada
 * bloco só é escrito quando pedem (hasFileNames, ligado por "?ajustes").
 *
 * Avisos de perigo (Fatia 7, 08/12/2026), só desenho, a partir de
 * frame.threats (src/store/threatSelectors.ts): a linha da investida do Vulto
 * (e do Corpo-Seco) durante o aviso e a corrida; a marca no chão onde a
 * Neblina que some vai reaparecer (24/12/2026, no lugar do anel em volta da
 * personagem); a faixa "Corpo-Seco chega em N s" nos últimos segundos antes da
 * chegada; e a seta na borda da tela quando o Corpo-Seco está fora dela.
 *
 * Com muitas visagens juntas: a marca da Neblina fica por cima delas (e por
 * baixo da personagem), e de nomes que se cobririam aparece um só. Quem escolhe
 * qual, sem piscar, é enemyNames.ts.
 *
 * Mapa:
 *   1. Medidas, cores e tipos
 *   2. Quadro completo
 *   3. Câmera
 *   4. Camadas do mapa: chão, passagem, pegadas, visagens, projéteis e personagem
 *   5. Avisos de perigo
 *   6. Números que sobem
 *   7. Painel por cima do mapa
 *   8. Peças de desenho e vagas de imagem
 *   9. Nomes dos arquivos, só com "?ajustes"
 */

import type { MapView, SceneEnemyFrame, SceneFrame } from '../../store/expeditionSelectors';
import type { SceneChargeFrame, SceneReappearMark } from '../../store/threatSelectors';
import { formatDuration, formatNumber } from '../../utils/format';
import { createNameMemory, pickShownNames } from './enemyNames';
import type { NameMemory, NameTag } from './enemyNames';
import {
  EXIT_SPRITE,
  BOND_FOOTPRINT_SPRITE,
  FOOTPRINT_SPRITE,
  getEnemySprite,
  getPlayerSprite,
  getTileSprite,
  GROUND_TILE_IDS,
  LOAD_SPRITE_IMAGES,
  PROJECTILE_SPRITE,
  SPECIAL_PROJECTILE_SPRITE,
  SPRITE_FOLDER,
} from './sprites';
import type { SpriteSlot } from './sprites';

// =============================================================================
// =============================================================================
// M E D I D A S ,   C O R E S   E   T I P O S

// Tamanho de um ladrilho na tela, em pixels
export const TILE_PX = 48;

// Tamanho da janela do canvas, em pixels. O mapa maior que isso anda com a câmera.
export const VIEW_WIDTH_PX = 960;
export const VIEW_HEIGHT_PX = 576;

// Tamanho do desenho da personagem e das visagens, em ladrilhos (a colisão é menor)
const FIGURE_SIZE = 0.8;
const BOSS_FIGURE_SIZE = 1.4; // o chefe do fim, maior que as visagens

// Pegada: menor que as figuras, para parecer coisa no chão
const FOOTPRINT_SIZE = 0.5;

// Marca da Neblina: um disco onde ela cabe e um aro que se fecha até o disco, em ladrilhos
const REAPPEAR_MARK_RADIUS = 0.55;
const REAPPEAR_RING_RADIUS = 1.15;

// Quanto tempo um número fica na tela, e quanto ele sobe (em ladrilhos)
export const EFFECT_SECONDS = 0.8;
const FLOATING_TEXT_RISE = 1;

const BACKGROUND_COLOR = '#1b1612';
const INK_COLOR = '#1b1612';
const PAPER_COLOR = '#f1ead8';
const HP_COLOR = '#b3301a';
const ATTACK_COLOR = '#e8b93a';
const SPECIAL_COLOR = '#8fd3ff';
const HURT_COLOR = '#ff5a3c';
const TRAIL_COLOR = '#ffb35c';
const MUD_COLOR = 'rgba(92, 64, 32, 0.55)';
const FADING_ALPHA = 0.35;
const BOND_COLOR = '#ff8fbf';
const HEAL_COLOR = '#7be08a';
const SLOW_TINT = 'rgba(143, 211, 255, 0.45)';
const BURN_TINT = 'rgba(255, 120, 40, 0.5)';
const RING_COLOR = 'rgba(143, 211, 255, 0.9)';
const RANGE_COLOR = 'rgba(241, 234, 216, 0.35)';
const HUD_BACKGROUND = 'rgba(27, 22, 18, 0.75)';
const CHARGE_COLOR = 'rgba(255, 90, 60, 0.95)'; // linha da investida (a cor do perigo)
const MIST_COLOR = '#d6e4ff'; // a Neblina sumindo e a marca de onde ela volta
const BOSS_BAND_COLOR = 'rgba(179, 48, 26, 0.88)'; // faixa e seta do Corpo-Seco
const LABEL_FONT = '9px sans-serif';
const NAME_FONT = 'bold 11px sans-serif';
const HUD_FONT = 'bold 14px sans-serif';
const TEAM_STRIP_HEIGHT = 44; // faixa de baixo com quem saiu
const HUD_HEIGHT = 44; // faixa de cima (vida, golpe, tempo, bolsa)

// Seta do Corpo-Seco fora da tela: distância das bordas e das faixas, em pixels
const EDGE_ARROW_MARGIN = 28;
const EDGE_ARROW_SIZE = 16;

// Um número que nasce num ponto do mapa, sobe e some aos poucos
export interface MapEffect {
  x: number; // em ladrilhos
  y: number;
  text: string;
  color: string;
  isBig: boolean;
  ageSeconds: number;
  ringRadius: number; // em ladrilhos: anel que abre no lugar do texto (0: só texto)
}

// Canto de cima e à esquerda da parte do mapa que aparece, em pixels
interface Camera {
  left: number;
  top: number;
}


// =============================================================================
// =============================================================================
// Q U A D R O   C O M P L E T O

/**
 * Desenha um quadro inteiro da expedição.
 *
 * @param context Contexto 2D do canvas, com VIEW_WIDTH_PX por VIEW_HEIGHT_PX.
 * @param map Desenho do mapa (ladrilhos e passagem de volta).
 * @param frame O que está no mapa agora. Null: só o chão aparece.
 * @param effects Números que sobem.
 * @param hasFileNames Escreve em cada bloco o arquivo de imagem que falta. Padrão: não.
 * @param names O que lembrar dos nomes de um quadro para o outro (é alterado). Padrão: nada,
 *   e cada quadro escolhe do zero.
 */
export function drawExpedition(
  context: CanvasRenderingContext2D,
  map: MapView,
  frame: SceneFrame | null,
  effects: readonly MapEffect[],
  hasFileNames = false,
  names: NameMemory = createNameMemory(),
): void {
  const isSameMap = frame !== null && frame.mapId === map.id;
  const camera = getCamera(map, isSameMap ? frame : null);

  context.fillStyle = BACKGROUND_COLOR;
  context.fillRect(0, 0, VIEW_WIDTH_PX, VIEW_HEIGHT_PX);
  drawTiles(context, map, camera);
  drawExit(context, map, camera);
  if (hasFileNames) {
    drawTileFileNames(context, map, camera);
  }

  if (isSameMap) {
    drawMudPools(context, frame, camera);
    drawAttackRange(context, frame, camera);
    drawFootprints(context, frame, camera);
    drawReappearLines(context, frame, camera);
    drawChargeLines(context, frame, camera);
    drawEnemies(context, frame, camera);
    drawReappearMarks(context, frame, camera);
    drawEnemyNames(context, frame, camera, names);
    drawProjectiles(context, frame, camera);
    drawPlayer(context, frame, camera);
    if (hasFileNames) {
      drawFigureFileNames(context, frame, camera);
    }
  }

  drawEffects(context, effects, camera);

  if (isSameMap) {
    drawHud(context, frame);
    drawBossArrival(context, frame);
    drawBossEdgeArrow(context, frame, camera);
  }
}


// =============================================================================
// =============================================================================
// C Â M E R A

// A câmera segue a personagem sem mostrar o lado de fora do mapa
function getCamera(map: MapView, frame: SceneFrame | null): Camera {
  const mapWidth = map.width * TILE_PX;
  const mapHeight = map.height * TILE_PX;
  const focusX = frame === null ? mapWidth / 2 : frame.playerX * TILE_PX;
  const focusY = frame === null ? mapHeight / 2 : frame.playerY * TILE_PX;

  return {
    left: clampCamera(focusX - VIEW_WIDTH_PX / 2, mapWidth, VIEW_WIDTH_PX),
    top: clampCamera(focusY - VIEW_HEIGHT_PX / 2, mapHeight, VIEW_HEIGHT_PX),
  };
}

// Limita um eixo da câmera ao mapa. Mapa menor que a janela fica centralizado.
function clampCamera(wanted: number, mapSize: number, viewSize: number): number {
  if (mapSize <= viewSize) {
    return (mapSize - viewSize) / 2;
  }

  return Math.max(0, Math.min(wanted, mapSize - viewSize));
}

// Ponto do mapa (em ladrilhos) -> pixel no canvas
function toScreen(value: number, cameraOffset: number): number {
  return value * TILE_PX - cameraOffset;
}


// =============================================================================
// =============================================================================
// C A M A D A S   D O   M A P A

// Os ladrilhos que aparecem na janela
function drawTiles(context: CanvasRenderingContext2D, map: MapView, camera: Camera): void {
  forEachVisibleTile(map, camera, (tileId, x, y) => {
    drawSlot(context, getTileSprite(tileId), x, y, TILE_PX);
  });
}

// Chama visit com o id e o canto, em pixels, de cada ladrilho que aparece na janela
function forEachVisibleTile(
  map: MapView,
  camera: Camera,
  visit: (tileId: string, x: number, y: number) => void,
): void {
  const firstColumn = Math.max(0, Math.floor(camera.left / TILE_PX));
  const firstRow = Math.max(0, Math.floor(camera.top / TILE_PX));
  const lastColumn = Math.min(map.width - 1, Math.ceil((camera.left + VIEW_WIDTH_PX) / TILE_PX));
  const lastRow = Math.min(map.height - 1, Math.ceil((camera.top + VIEW_HEIGHT_PX) / TILE_PX));

  for (let row = firstRow; row <= lastRow; row += 1) {
    for (let column = firstColumn; column <= lastColumn; column += 1) {
      const tileId = map.tiles[row]?.[column] ?? '';
      visit(tileId, toScreen(column, camera.left), toScreen(row, camera.top));
    }
  }
}

// Passagem de volta: o bloco e o aviso de para onde leva
function drawExit(context: CanvasRenderingContext2D, map: MapView, camera: Camera): void {
  const x = toScreen(map.exit.x, camera.left);
  const y = toScreen(map.exit.y, camera.top);
  drawSlot(context, EXIT_SPRITE, x, y, TILE_PX);
  drawCenteredText(context, '← Clareira', x + TILE_PX / 2, y - 4, NAME_FONT);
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

// Cada pegada: um bloco pequeno no chão, com o nome de quem deixou (ou "Laço", na de laço)
function drawFootprints(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  const size = FOOTPRINT_SIZE * TILE_PX;

  for (const footprint of frame.footprints) {
    const left = toScreen(footprint.x, camera.left) - size / 2;
    const top = toScreen(footprint.y, camera.top) - size / 2;
    const sprite = footprint.isBond ? BOND_FOOTPRINT_SPRITE : FOOTPRINT_SPRITE;
    const label = footprint.isBond ? 'Laço' : `Pegada: ${footprint.name}`;
    drawSlot(context, sprite, left, top, size);
    drawCenteredText(context, label, left + size / 2, top - 4, NAME_FONT);
  }
}

// Poças de lama do Assombro do Brejo: círculos marrons no chão, por baixo de tudo
function drawMudPools(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  context.fillStyle = MUD_COLOR;

  for (const pool of frame.mudPools) {
    context.beginPath();
    context.arc(
      toScreen(pool.x, camera.left),
      toScreen(pool.y, camera.top),
      pool.radius * TILE_PX,
      0,
      2 * Math.PI,
    );
    context.fill();
  }
}

// Cada visagem: bloco e barra de vida. O chefe é maior e quem some fica transparente.
function drawEnemies(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera): void {
  for (const enemy of frame.enemies) {
    const size = getEnemySize(enemy);
    const left = toScreen(enemy.x, camera.left) - size / 2;
    const top = toScreen(enemy.y, camera.top) - size / 2;
    const sprite = getEnemySprite(enemy.enemyId);
    context.globalAlpha = enemy.isFading ? FADING_ALPHA : 1;
    drawSlot(context, sprite, left, top, size);
    context.globalAlpha = 1;
    if (enemy.isFading) {
      context.beginPath();
      context.rect(left, top, size, size);
      strokeOutlined(context, MIST_COLOR, 2); // a mesma cor da marca de onde ela volta
    }
    drawEnemyStatus(context, enemy, left, top, size);
    drawBar(context, left, top - 7, size, enemy.hpFraction, HP_COLOR);
  }
}

// Lado do bloco de uma visagem, em pixels
function getEnemySize(enemy: SceneEnemyFrame): number {
  return (enemy.isBoss ? BOSS_FIGURE_SIZE : FIGURE_SIZE) * TILE_PX;
}

// Por cima de todas as visagens: o "!" de quem vai investir e o nome com o nível. De nomes que
// se cobririam, só um é escrito (enemyNames.ts escolhe).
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
    if (tag === undefined) {
      return;
    }

    const x = tag.x - camera.left;
    const y = tag.y - camera.top;
    if (enemy.isWarning) {
      drawCenteredText(context, '!', x, y - 12, HUD_FONT, HURT_COLOR);
    }
    if (shown.has(enemy.uid)) {
      drawCenteredText(context, getEnemyLabel(enemy), x, y, NAME_FONT);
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

// Sinais dos golpes especiais por cima da visagem: azul lenta, laranja queimando, "?" sem pista
function drawEnemyStatus(
  context: CanvasRenderingContext2D,
  enemy: SceneEnemyFrame,
  left: number,
  top: number,
  size: number,
): void {
  if (enemy.isSlowed) {
    context.fillStyle = SLOW_TINT;
    context.fillRect(left, top, size, size);
  }
  if (enemy.isBurning) {
    context.fillStyle = BURN_TINT;
    context.fillRect(left, top + size / 2, size, size / 2);
  }
  if (enemy.isConfused) {
    drawCenteredText(context, '?', left + size / 2, top + size / 2 + 6, HUD_FONT, PAPER_COLOR);
  }
}

// Projéteis: blocos pequenos, sem nome escrito (não cabe)
function drawProjectiles(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  const size = frame.projectileRadius * 2 * TILE_PX;

  for (const projectile of frame.projectiles) {
    const sprite = projectile.isSpecial ? SPECIAL_PROJECTILE_SPRITE : PROJECTILE_SPRITE;
    const left = toScreen(projectile.x, camera.left) - size / 2;
    const top = toScreen(projectile.y, camera.top) - size / 2;
    drawSlot(context, sprite, left, top, size);
  }
}

// A personagem (piscando ao levar golpe), a barra de ataque embaixo dela e quem está em campo
function drawPlayer(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera): void {
  const size = FIGURE_SIZE * TILE_PX;
  const left = toScreen(frame.playerX, camera.left) - size / 2;
  const top = toScreen(frame.playerY, camera.top) - size / 2;
  const sprite = getPlayerSprite(frame.activeId);
  const name = frame.team.find((member) => member.isActive)?.name ?? '';

  // No Redemoinho, a personagem fica meio sumida
  context.globalAlpha = frame.isInvulnerable ? 0.4 : 1;
  drawSlot(context, sprite, left, top, size);
  context.globalAlpha = 1;
  if (frame.isHurt) {
    context.fillStyle = 'rgba(255, 90, 60, 0.6)';
    context.fillRect(left, top, size, size);
  }
  drawBar(context, left, top + size + 3, size, frame.attackProgress, ATTACK_COLOR);
  drawCenteredText(context, name, left + size / 2, top + size + 21, NAME_FONT);
}


// =============================================================================
// =============================================================================
// A V I S O S   D E   P E R I G O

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

// O disco de neblina da marca, no ponto exato, onde a visagem vai crescendo
function drawReappearDisc(
  context: CanvasRenderingContext2D,
  mark: SceneReappearMark,
  camera: Camera,
): void {
  const x = toScreen(mark.x, camera.left);
  const y = toScreen(mark.y, camera.top);

  context.beginPath();
  context.arc(x, y, REAPPEAR_MARK_RADIUS * TILE_PX, 0, 2 * Math.PI);
  context.globalAlpha = 0.75;
  context.fillStyle = MIST_COLOR;
  context.fill();
  context.globalAlpha = 1;
  strokeOutlined(context, MIST_COLOR, 2);

  const size = FIGURE_SIZE * TILE_PX * mark.progress;
  context.globalAlpha = 0.6;
  drawSlot(context, getEnemySprite(mark.enemyId), x - size / 2, y - size / 2, size);
  context.globalAlpha = 1;
}

// Linha da investida, da visagem até onde ela para. Avisando: tracejada, ficando forte
// conforme o aviso acaba. Correndo: cheia. O Corpo-Seco tem linha mais grossa.
function drawChargeLines(context: CanvasRenderingContext2D, frame: SceneFrame, camera: Camera) {
  for (const charge of frame.threats.charges) {
    drawChargeLine(context, charge, camera);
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

  const origin = {
    x: toScreen(frame.playerX, camera.left),
    y: toScreen(frame.playerY, camera.top),
  };
  const target = { x: toScreen(boss.x, camera.left), y: toScreen(boss.y, camera.top) };
  const arrow = getEdgeArrow(origin, target);

  if (arrow === null) {
    return;
  }

  context.fillStyle = BOSS_BAND_COLOR;
  drawArrowHead(context, arrow.x, arrow.y, arrow.angle, EDGE_ARROW_SIZE * 1.6);
  const labelY = arrow.y + (arrow.y < VIEW_HEIGHT_PX / 2 ? 26 : -18);
  const labelX = Math.max(60, Math.min(VIEW_WIDTH_PX - 60, arrow.x));
  drawCenteredText(context, `Corpo-Seco ${Math.round(boss.distance)}`, labelX, labelY, NAME_FONT);
}

/**
 * Onde pôr a seta de uma coisa fora da tela: no ponto da borda (com folga das faixas de
 * cima e de baixo) em que a linha da personagem até a coisa sai da tela.
 *
 * @param origin Personagem, em pixels do canvas.
 * @param target A coisa, em pixels do canvas.
 * @returns Ponto e ângulo da seta (radianos, 0 apontando para a direita), ou null se a
 *          coisa aparece na tela.
 */
export function getEdgeArrow(
  origin: { x: number; y: number },
  target: { x: number; y: number },
): { x: number; y: number; angle: number } | null {
  const isVisible =
    target.x >= 0 &&
    target.x <= VIEW_WIDTH_PX &&
    target.y >= HUD_HEIGHT &&
    target.y <= VIEW_HEIGHT_PX;

  if (isVisible) {
    return null;
  }

  const box = {
    left: EDGE_ARROW_MARGIN,
    right: VIEW_WIDTH_PX - EDGE_ARROW_MARGIN,
    top: HUD_HEIGHT + EDGE_ARROW_MARGIN,
    bottom: VIEW_HEIGHT_PX - TEAM_STRIP_HEIGHT - EDGE_ARROW_MARGIN,
  };
  const start = {
    x: Math.max(box.left, Math.min(box.right, origin.x)),
    y: Math.max(box.top, Math.min(box.bottom, origin.y)),
  };
  const dx = target.x - start.x;
  const dy = target.y - start.y;
  const steps = [
    dx > 0 ? (box.right - start.x) / dx : dx < 0 ? (box.left - start.x) / dx : Infinity,
    dy > 0 ? (box.bottom - start.y) / dy : dy < 0 ? (box.top - start.y) / dy : Infinity,
  ];
  const step = Math.max(0, Math.min(1, ...steps));

  return { x: start.x + dx * step, y: start.y + dy * step, angle: Math.atan2(dy, dx) };
}

// Ponta de seta cheia em (x, y), apontando no ângulo pedido
function drawArrowHead(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
): void {
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x - size * Math.cos(angle - 0.45), y - size * Math.sin(angle - 0.45));
  context.lineTo(x - size * Math.cos(angle + 0.45), y - size * Math.sin(angle + 0.45));
  context.closePath();
  context.fill();
}


// =============================================================================
// =============================================================================
// N Ú M E R O S   Q U E   S O B E M

// Cada número sobe e some aos poucos. O anel de golpe especial abre até o raio e some.
function drawEffects(
  context: CanvasRenderingContext2D,
  effects: readonly MapEffect[],
  camera: Camera,
): void {
  for (const effect of effects) {
    const progress = Math.min(1, effect.ageSeconds / EFFECT_SECONDS);

    if (effect.ringRadius > 0) {
      drawRing(context, effect, camera, progress);
      continue;
    }

    const x = toScreen(effect.x, camera.left);
    const y = toScreen(effect.y - progress * FLOATING_TEXT_RISE, camera.top);
    const font = effect.isBig ? 'bold 20px sans-serif' : 'bold 14px sans-serif';

    context.globalAlpha = 1 - progress;
    drawCenteredText(context, effect.text, x, y, font, effect.color);
    context.globalAlpha = 1;
  }
}

// Anel que abre do centro do efeito até o raio, sumindo aos poucos
function drawRing(
  context: CanvasRenderingContext2D,
  effect: MapEffect,
  camera: Camera,
  progress: number,
): void {
  context.globalAlpha = 1 - progress;
  context.strokeStyle = effect.color;
  context.lineWidth = 3;
  context.beginPath();
  context.arc(
    toScreen(effect.x, camera.left),
    toScreen(effect.y, camera.top),
    Math.max(1, effect.ringRadius * TILE_PX * progress),
    0,
    2 * Math.PI,
  );
  context.stroke();
  context.globalAlpha = 1;
}

// Cor de cada efeito, para quem monta os efeitos (ExpeditionCanvas.tsx)
export const EFFECT_COLORS = {
  hit: PAPER_COLOR,
  crit: ATTACK_COLOR,
  hurt: HURT_COLOR,
  trail: TRAIL_COLOR,
  bond: BOND_COLOR,
  heal: HEAL_COLOR,
  ring: RING_COLOR,
} as const;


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
// P E Ç A S   D E   D E S E N H O   E   V A G A S   D E   I M A G E M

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

// Risca o caminho atual com contorno escuro, para aparecer em qualquer chão
function strokeOutlined(context: CanvasRenderingContext2D, color: string, width: number): void {
  context.strokeStyle = INK_COLOR;
  context.lineWidth = width + 2;
  context.stroke();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

// Texto centrado num ponto, com contorno escuro para aparecer em qualquer fundo
function drawCenteredText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string = PAPER_COLOR,
): void {
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'bottom';
  context.lineJoin = 'round'; // sem isto, o contorno de "V" e "w" vira espinho
  context.lineWidth = 3;
  context.strokeStyle = INK_COLOR;
  context.strokeText(text, x, y);
  context.fillStyle = color;
  context.fillText(text, x, y);
}

// Imagens já pedidas: a imagem carregada, ou null enquanto carrega ou se não existe
const spriteImages = new Map<string, HTMLImageElement | null>();

/**
 * Desenha uma vaga de imagem: a imagem, se existir, ou o bloco colorido marcado.
 *
 * @param context Contexto 2D do canvas.
 * @param slot Arquivo e cor da vaga (sprites.ts).
 * @param left Canto esquerdo, em pixels.
 * @param top Canto de cima, em pixels.
 * @param size Lado do quadrado, em pixels.
 */
function drawSlot(
  context: CanvasRenderingContext2D,
  slot: SpriteSlot,
  left: number,
  top: number,
  size: number,
): void {
  const image = getSpriteImage(slot.file);

  if (image !== null) {
    context.drawImage(image, left, top, size, size);
    return;
  }

  context.fillStyle = slot.color;
  context.fillRect(left, top, size, size);
  context.strokeStyle = 'rgba(27, 22, 18, 0.35)';
  context.lineWidth = 1;
  context.strokeRect(left + 0.5, top + 0.5, size - 1, size - 1);
}

// Imagem pronta de um arquivo, ou null. O primeiro pedido começa o carregamento.
function getSpriteImage(file: string): HTMLImageElement | null {
  if (!LOAD_SPRITE_IMAGES) {
    return null;
  }
  if (spriteImages.has(file)) {
    return spriteImages.get(file) ?? null;
  }

  const image = new Image();
  spriteImages.set(file, null);
  image.onload = () => spriteImages.set(file, image);
  image.src = `${import.meta.env.BASE_URL}${SPRITE_FOLDER}${file}`;
  return null;
}


// =============================================================================
// =============================================================================
// N O M E S   D O S   A R Q U I V O S

// Nome do arquivo em cada árvore e água e na passagem. O chão fica sem nome.
function drawTileFileNames(context: CanvasRenderingContext2D, map: MapView, camera: Camera): void {
  const center = TILE_PX / 2;

  forEachVisibleTile(map, camera, (tileId, x, y) => {
    if (!GROUND_TILE_IDS.includes(tileId)) {
      drawFileName(context, getTileSprite(tileId), x + center, y + center + 5);
    }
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
