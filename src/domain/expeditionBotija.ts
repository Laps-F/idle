/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionBotija.ts
 * O que faz: a Botija, a virada em que a pessoa persegue (docs/expedicao-variada.md, parte 3).
 * Uma luz aparece perto e foge. Encostar nela abre uma escolha de bênção, pelo mesmo caminho do
 * toco (src/domain/expeditionStumps.ts). Números em src/data/forestTurns.ts (botija).
 *
 * Regras:
 *   - Aparece num ladrilho livre entre minDistance e maxDistance da personagem, alcançável
 *     andando em até maxPath. Sem lugar que sirva, não aparece.
 *   - Foge sempre, mais devagar que a personagem, contornando árvore e água. Nunca sai do mapa
 *     nem chega perto da passagem de volta (exitGap).
 *   - Encurralada, para: o canto é a chance da pessoa.
 *   - Não é uma visagem: o golpe não mira nela, ela não conta no teto e a lama não a segura.
 *   - Quem não encostar até o fim da virada perde a luz.
 *
 * Pureza: as funções de passo alteram só a cena de trabalho (o "draft" de advanceScene) e as
 * listas do contexto.
 *
 * Mapa:
 *   1. Aparecer e apagar
 *   2. Fugir e ser pega
 */

import { FOREST_TURNS } from '../data/forestTurns';
import { pickRandom } from '../utils/random';
import type { EnemyContext } from './expeditionEnemies';
import { payBlessingPrize } from './expeditionStumps';
import {
  getDistance,
  getExitDistance,
  getPlayerPoint,
  isWalkablePosition,
  listTilesInReach,
} from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type { ExpeditionMapDef, SceneBotija } from './types';

// Direções de fuga conferidas em volta da luz, e de quanto em quanto o caminho é conferido
const DIRECTION_COUNT = 16;
const PATH_STEP = 0.25;

// Quanto vale seguir para o mesmo lado, em ladrilhos de distância (para ela não tremer)
const INERTIA = 0.3;

const DIRECTIONS: readonly Point[] = Array.from({ length: DIRECTION_COUNT }, (_, index) => {
  const angle = (index / DIRECTION_COUNT) * 2 * Math.PI;
  return { x: Math.cos(angle), y: Math.sin(angle) };
});


// =============================================================================
// =============================================================================
// A P A R E C E R   E   A P A G A R

// A luz aparece perto da personagem
export function showBotija(context: EnemyContext): void {
  const { draft, map } = context;
  const { minDistance, maxDistance, maxPath } = FOREST_TURNS.botija;
  const player = getPlayerPoint(draft);
  const options = listTilesInReach(map, player, maxPath).filter((spot) => {
    const distance = getDistance(spot, player);
    return distance >= minDistance && distance <= maxDistance && canStand(map, spot);
  });

  draft.forest.botija =
    options.length === 0
      ? null
      : { ...pickRandom(options, context.random), directionX: 0, directionY: 0 };
}

// Fim da virada: quem não encostou perdeu
export function hideBotija(context: EnemyContext): void {
  const { forest } = context.draft;

  if (forest.botija !== null) {
    context.events.push({ type: 'botijaLost', x: forest.botija.x, y: forest.botija.y });
    forest.botija = null;
  }
}


// =============================================================================
// =============================================================================
// F U G I R   E   S E R   P E G A

// Um passo da luz: se a personagem encostou, paga; senão, foge mais um pouco
export function updateBotija(context: EnemyContext, seconds: number): void {
  const { draft, map } = context;
  const { botija } = draft.forest;

  if (botija === null) {
    return;
  }

  const player = getPlayerPoint(draft);

  if (getDistance(botija, player) <= FOREST_TURNS.botija.reach) {
    draft.forest.botija = null;
    draft.forest.prizes += 1;
    payBlessingPrize(context);
    context.events.push({ type: 'botijaCaught', x: botija.x, y: botija.y });
    return;
  }
  flee(map, botija, player, FOREST_TURNS.botija.speed * seconds);
}

/**
 * Foge um passo: para a direção que, dali a lookAhead ladrilhos, deixa a luz mais longe da
 * personagem. Seguir para o mesmo lado vale um pouco mais. Se ficar parada for melhor que todas
 * (encurralada), ela para.
 *
 * @param map Mapa da cena.
 * @param botija A luz, alterada no lugar.
 * @param player Onde a personagem está.
 * @param distance Quanto anda neste passo, em ladrilhos.
 */
function flee(map: ExpeditionMapDef, botija: SceneBotija, player: Point, distance: number): void {
  let best: Point = { x: 0, y: 0 };
  let bestScore = getDistance(botija, player);

  for (const direction of DIRECTIONS) {
    if (!canStand(map, moveBy(botija, direction, distance))) {
      continue;
    }
    const end = moveBy(botija, direction, getOpenPath(map, botija, direction));
    const turn = direction.x * botija.directionX + direction.y * botija.directionY;
    const score = getDistance(end, player) + INERTIA * turn;

    if (score > bestScore) {
      best = direction;
      bestScore = score;
    }
  }

  const next = moveBy(botija, best, distance);
  botija.x = next.x;
  botija.y = next.y;
  botija.directionX = best.x;
  botija.directionY = best.y;
}

// Quanto do caminho está livre nesta direção, até lookAhead
function getOpenPath(map: ExpeditionMapDef, from: Point, direction: Point): number {
  let path = 0;

  while (
    path + PATH_STEP <= FOREST_TURNS.botija.lookAhead &&
    canStand(map, moveBy(from, direction, path + PATH_STEP))
  ) {
    path += PATH_STEP;
  }
  return path;
}

function moveBy(from: Point, direction: Point, distance: number): Point {
  return { x: from.x + direction.x * distance, y: from.y + direction.y * distance };
}

// A luz cabe no ponto: fora de árvore e água, e longe da passagem de volta
function canStand(map: ExpeditionMapDef, point: Point): boolean {
  return (
    isWalkablePosition(map, point.x, point.y) &&
    getExitDistance(map, point) >= FOREST_TURNS.botija.exitGap
  );
}
