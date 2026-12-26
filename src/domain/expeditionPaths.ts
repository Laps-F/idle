/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionPaths.ts
 * O que faz: o caminho das visagens até a personagem, contornando árvore e água. É o campo de
 * caminho dos jogos de horda: uma busca só, a partir do ladrilho da personagem, diz a cada
 * ladrilho do mapa qual é o próximo. Serve para todas as visagens ao mesmo tempo.
 *
 * Regras:
 *   - Com linha livre para o corpo inteiro até a personagem, a visagem vai reto.
 *   - Sem linha livre, segue o caminho e mira no ladrilho mais distante dele que ainda vê. Assim
 *     o movimento não parece de tabuleiro, e o corpo não raspa na quina.
 *   - O caminho anda de ladrilho em ladrilho, só pelos quatro lados: nunca corta quina.
 *   - Sem caminho (não deveria existir nos mapas do jogo), vai reto e desliza, como antes.
 *
 * Por que nunca trava: do lugar onde está, a visagem sempre alcança o centro do próprio
 * ladrilho, e do centro sempre vê o ladrilho seguinte. A cada troca de ladrilho a distância até
 * a personagem diminui.
 *
 * Quem usa: src/domain/expeditionEnemies.ts (perseguição) e o robô de testes
 * (tools/robo/sceneReader.ts), para prever por onde ela vem.
 *
 * Pureza: o campo depende só do mapa e do ladrilho da personagem. A memória (FIELDS) guarda
 * contas já feitas, e o resultado é o mesmo com ela cheia ou vazia. Ele nunca entra na cena nem
 * no salvamento.
 *
 * Mapa:
 *   1. Campo de caminho
 *   2. Para onde andar
 */

import { getMapSize } from './catalog';
import { getDistance, hasClearWalk, SIDES, spreadTiles, toTileCenter } from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type { ExpeditionMapDef } from './types';

// =============================================================================
// =============================================================================
// C A M P O   D E   C A M I N H O

// Por ladrilho (linha × largura + coluna): o próximo ladrilho no caminho até a personagem. O dela
// aponta para ele mesmo.
type PathField = Int32Array;

const NO_PATH = -1;

// Campos já montados, por mapa e ladrilho da personagem. O mapa não muda durante o jogo.
const FIELDS = new WeakMap<ExpeditionMapDef, Map<number, PathField>>();

// O campo até o ladrilho da personagem, montado uma vez só por ladrilho. Parte do centro dele, e
// não de onde ela pisa: senão o primeiro canto pisado decidiria o caminho das partidas seguintes.
function getPathField(map: ExpeditionMapDef, goal: Point): PathField {
  const fields = FIELDS.get(map) ?? new Map<number, PathField>();
  const goalIndex = getTileIndex(map, goal);
  const goalCenter = toTileCenter(Math.floor(goal.x), Math.floor(goal.y));
  const field = fields.get(goalIndex) ?? buildPathField(map, goalCenter);
  FIELDS.set(map, fields.set(goalIndex, field));
  return field;
}

// Busca em largura a partir da personagem. De cada ladrilho, o próximo é o vizinho um passo mais
// perto dela. Entre dois assim, o que fica mais na linha dela.
function buildPathField(map: ExpeditionMapDef, goal: Point): PathField {
  const { width, height } = getMapSize(map);
  const next = new Int32Array(width * height).fill(NO_PATH);
  const steps = new Int32Array(width * height).fill(NO_PATH);
  const goalIndex = getTileIndex(map, goal);
  next[goalIndex] = goalIndex;

  spreadTiles(map, goal, Infinity).forEach((ring, step) => {
    for (const center of ring) {
      const index = getTileIndex(map, center);
      steps[index] = step;
      let shortest = Infinity;

      for (const side of SIDES) {
        const neighbor = { x: center.x + side.x, y: center.y + side.y };
        const neighborIndex = getTileIndex(map, neighbor);
        const distance = getDistance(neighbor, goal);

        if (step > 0 && steps[neighborIndex] === step - 1 && distance < shortest) {
          shortest = distance;
          next[index] = neighborIndex;
        }
      }
    }
  });
  return next;
}

// Posição do ladrilho de um ponto no campo
function getTileIndex(map: ExpeditionMapDef, point: Point): number {
  return Math.floor(point.y) * getMapSize(map).width + Math.floor(point.x);
}


// =============================================================================
// =============================================================================
// P A R A   O N D E   A N D A R

// Quantos ladrilhos do caminho a visagem olha à frente para achar o mais distante que vê
const LOOK_AHEAD_TILES = 8;

/**
 * Para onde uma visagem anda agora para chegar à personagem.
 *
 * @param map Mapa da cena.
 * @param from Onde a visagem está.
 * @param player Onde a personagem está.
 * @returns A própria personagem, com linha livre (ou sem caminho nenhum). Senão, o centro do
 *          ladrilho mais distante do caminho que dá para alcançar em linha reta.
 */
export function getChasePoint(map: ExpeditionMapDef, from: Point, player: Point): Point {
  if (hasClearWalk(map, from, player)) {
    return player;
  }

  const field = getPathField(map, player);
  const { width } = getMapSize(map);
  let tile = getTileIndex(map, from);

  if ((field[tile] ?? NO_PATH) === NO_PATH) {
    return player;
  }

  // O caminho à frente, do mais distante para o próprio ladrilho
  const ahead: Point[] = [];
  for (let step = 0; step <= LOOK_AHEAD_TILES; step += 1) {
    ahead.unshift(toTileCenter(tile % width, Math.floor(tile / width)));
    tile = field[tile] ?? tile;
  }
  const own = ahead.pop() ?? player;
  return ahead.find((center) => hasClearWalk(map, from, center)) ?? own;
}
