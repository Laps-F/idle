/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionScene.ts
 * O que faz: as regras da expedição em tempo real. Monta a cena de um mapa,
 * anda com a personagem respeitando árvores e água, faz as visagens
 * passearem, perseguirem e baterem, solta as ondas cada vez mais fortes,
 * cuida do golpe automático e do golpe especial, e diz quando a expedição
 * acaba (fim do tempo, todos de quem saiu caídos ou passagem de volta).
 *
 * Revezamento: quem sai são até três, um em campo por vez (troca pelas teclas
 * 1, 2 e 3). Quem cai fica fora e o próximo entra. As regras ficam em
 * src/domain/expeditionTeam.ts.
 *
 * Viradas da mata: em horas marcadas a onda para, o galo canta e chega uma virada
 * (src/domain/expeditionForest.ts).
 *
 * Bênçãos: cada visagem derrotada enche a barra de bênção. Cheia, a cena abre
 * uma escolha (scene.blessingOffer) e para de andar até a pessoa escolher
 * (chooseBlessing, em src/domain/expeditionBlessings.ts). As bênçãos da comitiva
 * entram por scene.modifiers; as de encantado, pela força do golpe especial.
 *
 * O golpe comum é um projétil que voa na visagem mais perto e para na
 * primeira que acerta. O que ele faz a mais é o jeito de quem bate
 * (src/domain/expeditionAttacks.ts). Projétil some ao bater em árvore ou água, ou depois de
 * andar a distância máxima. O golpe especial é o de quem está em campo
 * (src/data/specials.ts): quem aplica é src/domain/expeditionSpecials.ts, que
 * também cuida dos estados que ele deixa nas visagens (lenta, sem a pista,
 * queimando).
 *
 * Como funciona: a cena (ExpeditionScene) é tudo que está no mapa agora. Ela
 * só existe com o jogo aberto e não é salva. advanceScene recebe a cena, o
 * que a pessoa está fazendo e o tempo que passou, e devolve a cena nova, as
 * visagens derrotadas, os eventos para a tela e, se for o caso, como a
 * expedição terminou. A bolsa e as recompensas não são daqui: ficam em
 * src/domain/expedition.ts.
 *
 * Pureza: as funções públicas são puras. Não alteram o que recebem, não leem
 * o relógio e o sorteio entra por parâmetro. Por dentro, advanceScene
 * trabalha numa cópia privada da cena (o "draft"), como simulation.ts.
 *
 * Coordenadas em ladrilhos (ver o bloco "Expedições" de src/domain/types.ts).
 *
 * Arquivos vizinhos: o voo e o acerto dos projéteis ficam em
 * src/domain/expeditionProjectiles.ts, o jeito do golpe comum de cada encantado em
 * src/domain/expeditionAttacks.ts, os golpes especiais em
 * src/domain/expeditionSpecials.ts, as pegadas de Rastro em
 * src/domain/expeditionFootprints.ts, as visagens (perseguição, passeio, jeito
 * de cada uma, poças de lama e o chefe do fim) em src/domain/expeditionEnemies.ts,
 * as viradas da mata em src/domain/expeditionForest.ts,
 * o nível e o dano das visagens em
 * src/domain/expeditionScaling.ts, e distâncias, colisão e ladrilhos livres em
 * src/domain/sceneGeometry.ts.
 *
 * Mapa:
 *   1. Constantes e tipos
 *   2. Funções públicas
 *   3. Passo da cena
 *   4. Personagem: movimento e passagem de volta
 *   5. Visagens: ondas e visagem nova (o resto em expeditionEnemies.ts)
 *   6. Golpes: automático e especial (os disparos e o dano na visagem)
 */

import { BALANCE } from '../data/balance';
import { pickRandom, rollChance } from '../utils/random';
import type { RandomSource } from '../utils/random';
import { getExpeditionMap } from './catalog';
import {
  copyTrailTargets,
  getFootprintInterval,
  maybeDropFootprint,
  updateFootprints,
} from './expeditionFootprints';
import { hitWithAttack, launchAttack } from './expeditionAttacks';
import { updateProjectiles } from './expeditionProjectiles';
import { countBlessingKill } from './expeditionBlessings';
import {
  countRegularEnemies,
  createSceneEnemy,
  getEnemyCap,
  getTerrainSpeedMultiplier,
  updateBoss,
  updateEnemy,
  updateMudPools,
} from './expeditionEnemies';
import { createSceneForest, drawForestTurns, updateForest } from './expeditionForest';
import { restoreHp } from './expeditionForestTurns';
import {
  applyBurn,
  castSpecial,
  getSpecialCooldown,
  healPlayer,
} from './expeditionSpecials';
import {
  getTeamBaseLevel,
  getMapContactTeamBonus,
  getTeamContactHp,
} from './expeditionScaling';
import { createTeam, replaceFallen, swapTo, syncActiveMember, updateBench } from './expeditionTeam';
import {
  getDistance,
  getPlayerPoint,
  isWalkablePosition,
  listFreeTileCenters,
  SCENE_EPSILON,
  toTileCenter,
} from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type {
  ExpeditionFighter,
  ExpeditionInput,
  ExpeditionMapDef,
  ExpeditionOutcome,
  ExpeditionScene,
  MapKill,
  SceneEnemy,
  SceneEvent,
  SceneSetup,
  SceneStepResult,
} from './types';

// =============================================================================
// =============================================================================
// C O N S T A N T E S   E   T I P O S


const SECONDS_PER_MINUTE = 60;

// Tudo que um passo precisa. O draft é a cópia de trabalho da cena.
interface StepContext {
  draft: ExpeditionScene;
  map: ExpeditionMapDef;
  fighters: readonly ExpeditionFighter[]; // quem saiu, na ordem de draft.team
  fighter: ExpeditionFighter | null; // quem está em campo (muda ao trocar ou cair)
  random: RandomSource;
  kills: MapKill[];
  trails: string[];
  bonds: string[];
  events: SceneEvent[];
  outcome: ExpeditionOutcome | null;
  isSpecialPending: boolean; // o pedido de golpe especial vale uma vez por chamada
  swapPending: number | null; // o pedido de troca vale uma vez por chamada
  // Tira vida de uma visagem e cuida da derrota (para os golpes especiais e a queimadura)
  damageEnemy: (enemy: SceneEnemy, damage: number, isCrit?: boolean, isExtra?: boolean) => void;
}


// =============================================================================
// =============================================================================
// F U N Ç Õ E S   P Ú B L I C A S

/**
 * Monta a cena do começo de uma expedição.
 *
 * O nível de partida (baseLevel) sai da média do dano de quem sai e fica fixo
 * durante a expedição inteira (src/domain/expeditionScaling.ts). Numa Promessa
 * de 1 em diante, o nível das visagens no começo do mapa é o fixo da Promessa
 * (setup.startLevel), e o Corpo-Seco chega em setup.bossArrivalSeconds
 * (src/domain/expeditionPromises.ts). A primeira pegada surge na metade do
 * intervalo normal, para aparecer logo.
 *
 * @param setup Mapa, quem sai (vida e dano, na ordem do revezamento), de quem são as
 *              pegadas, a chance de Rastro, os modificadores (preparo e agravos), o
 *              nível fixo e a hora do Corpo-Seco. Sem quem sai: vida playerBaseHp,
 *              nível 1 e time vazio.
 * @param random Fonte de sorteio para o lugar e o tipo das primeiras visagens.
 * @returns Cena no tempo zero: personagem no início do mapa, olhando para a direita, com a vida
 *          cheia, golpe especial pronto, waveStartEnemies visagens longe dela e nenhuma pegada.
 * @throws Error se o mapa não existir.
 */
export function createExpeditionScene(setup: SceneSetup, random: RandomSource): ExpeditionScene {
  const { mapId, fighters } = setup;
  const map = getExpeditionMap(mapId);
  const start = toTileCenter(map.start.x, map.start.y);
  const team = createTeam(fighters, setup.modifiers.specialCooldown);
  const first = team[0];
  const maxHp = first?.maxHp ?? BALANCE.playerBaseHp;
  const footprintInterval = getFootprintInterval(setup.trailChance * setup.modifiers.footprintRate);
  const context = createContext(
    {
      mapId,
      baseLevel: getTeamBaseLevel(fighters),
      fixedStartLevel: setup.startLevel ?? null,
      bossArrivalSeconds: setup.bossArrivalSeconds ?? BALANCE.expeditionBossSeconds,
      elapsedSeconds: 0,
      playerX: start.x,
      playerY: start.y,
      playerHp: maxHp,
      playerMaxHp: maxHp,
      hurtSeconds: 0,
      invulnerableSeconds: 0,
      attackProgress: 0,
      specialCooldown: 0,
      specialCooldownTotal:
        first?.specialCooldownTotal ?? getSpecialCooldown('', setup.modifiers.specialCooldown),
      facingX: 1,
      facingY: 0,
      enemies: [],
      projectiles: [],
      spawnTimer: BALANCE.waveSpawnSecondsStart,
      nextEnemyUid: 1,
      nextProjectileUid: 1,
      footprints: [],
      trailTargets: copyTrailTargets(setup.trailTargets),
      bondFootprints: setup.bondFootprints,
      footprintTimer: footprintInterval / 2,
      footprintIntervalSeconds: footprintInterval,
      nextFootprintUid: 1,
      baseModifiers: { ...setup.modifiers },
      modifiers: { ...setup.modifiers },
      blessings: {},
      blessingKills: 0,
      blessingsTaken: 0,
      blessingOffer: null,
      mudPools: [],
      nextMudUid: 1,
      bossState: 'waiting',
      forest: createSceneForest([]),
      team,
      activeIndex: 0,
      swapCooldown: 0,
      contactBaseHp: getTeamContactHp(fighters, getMapContactTeamBonus(map)),
      stats: { hitsTaken: 0, swaps: 0, specials: 0 },
    },
    [],
    random,
  );

  for (let count = 0; count < BALANCE.waveStartEnemies; count += 1) {
    spawnEnemy(context);
  }
  // Depois das primeiras visagens, para o começo da partida não mudar com o sorteio das viradas
  context.draft.forest = createSceneForest(drawForestTurns(random));

  return context.draft;
}

/**
 * Avança a cena da expedição por um intervalo de tempo.
 *
 * Algoritmo: o intervalo é dividido em passos de no máximo sceneMaxStepSeconds.
 * Em cada passo, na ordem: o tempo corre (também as recargas de quem espera a
 * vez), a troca pedida acontece (se der), a personagem anda (com colisão), a
 * passagem de volta é conferida, a virada da mata anda (os tocos enchem e pagam, a
 * Botija foge, a Mula fere quem está na faixa), as visagens passeiam ou perseguem e
 * batem ao encostar, quem caiu dá lugar ao próximo de pé, o golpe especial sai (se
 * pedido e pronto), o golpe comum sai (se a barra encheu e há visagem no alcance), os
 * projéteis voam e acertam, as ondas trazem visagens novas, as pegadas são pegas ou surgem e o
 * fim do tempo é conferido.
 * Quando a expedição acaba, o resto do intervalo é ignorado. Quando a barra de
 * bênção enche, a escolha abre e o resto do intervalo também é ignorado.
 *
 * Função pura: não altera "scene" nem "input".
 *
 * @param scene Cena de partida. Não é alterada.
 * @param fighters Os números de quem saiu, na mesma ordem de scene.team. Quem está em
 *                 campo é fighters[scene.activeIndex]. Sem ele: a personagem anda, mas
 *                 não bate.
 * @param input Direção (cada eixo de -1 a 1), pedido de golpe especial e de troca.
 * @param seconds Quantos segundos de jogo simular.
 * @param random Fonte de sorteio (crítico, passeio e nascimento das visagens).
 * @returns Cena nova, visagens derrotadas, pegadas pegas (um encantado por Rastro),
 *          eventos para a tela e como a expedição terminou (null se ela continua).
 *
 * Casos de borda:
 * - "seconds" zero, negativo ou NaN: devolve a mesma cena, sem nada acontecer.
 * - Com uma escolha de bênção aberta (scene.blessingOffer), também: nada anda,
 *   nem o relógio dos 5 minutos, até a escolha (chooseBlessing).
 * - O pedido de golpe especial vale uma vez por chamada. Com o golpe em recarga,
 *   o pedido é ignorado (não fica guardado). O pedido de troca também: troca
 *   para quem caiu, para quem já está em campo ou na recarga da troca é ignorada.
 * - Se todos de quem saiu caem, vale "caiu". Com o time vazio, a primeira vez
 *   que a vida zera já vale "caiu".
 * - Na diagonal a velocidade é a mesma das quatro direções.
 * - No máximo um disparo automático por passo (até 20 por segundo).
 * - O projétil comum mira onde a visagem estava no disparo. Se ela sair do
 *   caminho, ele segue reto e pode acertar outra ou sumir.
 * - Se a vida zera e o tempo acaba no mesmo passo, vale "caiu".
 */
export function advanceScene(
  scene: ExpeditionScene,
  fighters: readonly ExpeditionFighter[],
  input: ExpeditionInput,
  seconds: number,
  random: RandomSource,
): SceneStepResult {
  if (!(seconds > 0) || scene.blessingOffer !== null) {
    return { scene, kills: [], trails: [], bonds: [], events: [], outcome: null };
  }

  const context = createContext(structuredClone(scene), fighters, random);
  context.isSpecialPending = input.useSpecial;
  context.swapPending = input.swapTo ?? null;
  let remainingSeconds = seconds;

  while (
    remainingSeconds > SCENE_EPSILON &&
    context.outcome === null &&
    context.draft.blessingOffer === null
  ) {
    const stepSeconds = Math.min(remainingSeconds, BALANCE.sceneMaxStepSeconds);
    runStep(context, input, stepSeconds);
    remainingSeconds -= stepSeconds;
  }
  syncActiveMember(context.draft);

  return {
    scene: context.draft,
    kills: context.kills,
    trails: context.trails,
    bonds: context.bonds,
    events: context.events,
    outcome: context.outcome,
  };
}



// =============================================================================
// =============================================================================
// P A S S O   D A   C E N A

// Contexto de trabalho de um passo, a partir de uma cena que já é cópia
function createContext(
  draft: ExpeditionScene,
  fighters: readonly ExpeditionFighter[],
  random: RandomSource,
): StepContext {
  const context: StepContext = {
    draft,
    map: getExpeditionMap(draft.mapId),
    fighters,
    fighter: fighters[draft.activeIndex] ?? null,
    random,
    kills: [],
    trails: [],
    bonds: [],
    events: [],
    outcome: null,
    isSpecialPending: false,
    swapPending: null,
    damageEnemy: (enemy, damage, isCrit = false, isExtra = false) =>
      damageEnemy(context, enemy, damage, isCrit, isExtra),
  };
  return context;
}

// Um passo curto, na ordem descrita em advanceScene
function runStep(context: StepContext, input: ExpeditionInput, seconds: number): void {
  const { draft } = context;
  draft.elapsedSeconds += seconds;
  draft.hurtSeconds = Math.max(0, draft.hurtSeconds - seconds);
  draft.invulnerableSeconds = Math.max(0, draft.invulnerableSeconds - seconds);
  draft.specialCooldown = Math.max(0, draft.specialCooldown - seconds);
  updateBench(draft, seconds);
  swapIfPending(context);

  movePlayer(context, input, seconds);
  if (isOnExit(context)) {
    context.outcome = 'voltou';
    return;
  }

  updateForest(context, seconds);
  for (const enemy of draft.enemies) {
    updateEnemy(context, enemy, seconds);
  }
  if (draft.playerHp <= 0 && !replaceFallen(context)) {
    context.outcome = 'caiu';
    return;
  }

  fireSpecialIfPending(context);
  updateAttack(context, seconds);
  updateProjectiles(draft, context.map, seconds, (enemy, projectile) => {
    if (!projectile.isSpecial) {
      hitWithAttack(context, enemy, projectile);
      return;
    }
    damageEnemy(context, enemy, projectile.damage, projectile.isCrit);
    applyBurn(enemy, projectile.burnDps, projectile.burnSeconds);
  });
  updateWaves(context, seconds);
  updateBoss(context, () => pickSpawnSpot(context));
  updateMudPools(draft, seconds);
  updateFootprints(context, seconds);

  if (draft.elapsedSeconds >= BALANCE.expeditionDurationSeconds - SCENE_EPSILON) {
    context.outcome = 'concluida';
  }
}


// =============================================================================
// =============================================================================
// P E R S O N A G E M :   M O V I M E N T O   E   P A S S A G E M   D E   V O L T A

// Anda na direção apertada. Cada eixo é conferido sozinho, para deslizar ao encostar.
function movePlayer(context: StepContext, input: ExpeditionInput, seconds: number): void {
  const { draft, map } = context;
  const direction = normalizeInput(input);
  const terrain = getTerrainSpeedMultiplier(draft);
  const distance = BALANCE.playerSpeed * draft.modifiers.playerSpeed * terrain * seconds;
  const nextX = draft.playerX + direction.x * distance;
  const nextY = draft.playerY + direction.y * distance;

  if (direction.x !== 0 || direction.y !== 0) {
    const length = Math.hypot(direction.x, direction.y);
    draft.facingX = direction.x / length;
    draft.facingY = direction.y / length;
  }
  if (direction.x !== 0 && isWalkablePosition(map, nextX, draft.playerY)) {
    draft.playerX = nextX;
  }
  if (direction.y !== 0 && isWalkablePosition(map, draft.playerX, nextY)) {
    draft.playerY = nextY;
  }
}

// Entrada limitada ao círculo de raio 1: na diagonal não se anda mais rápido
function normalizeInput(input: ExpeditionInput): Point {
  const x = clampAxis(input.moveX);
  const y = clampAxis(input.moveY);
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}

// Um eixo da entrada entre -1 e 1. Valor que não é número vira 0.
function clampAxis(value: number): number {
  return Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
}

// A personagem está sobre o ladrilho da passagem de volta para a clareira
function isOnExit(context: StepContext): boolean {
  const { draft, map } = context;
  return Math.floor(draft.playerX) === map.exit.x && Math.floor(draft.playerY) === map.exit.y;
}


// =============================================================================
// =============================================================================
// V I S A G E N S :   O N D A S

// Conta o tempo até a próxima visagem. Ela só entra se o mapa ainda não estiver cheio. No respiro
// e na virada da mata, a onda para (src/domain/expeditionForest.ts).
function updateWaves(context: StepContext, seconds: number): void {
  const { draft } = context;
  const minutes = draft.elapsedSeconds / SECONDS_PER_MINUTE;

  if (draft.forest.phase !== 'none') {
    return;
  }

  draft.spawnTimer = Math.max(0, draft.spawnTimer - seconds);

  if (draft.spawnTimer > 0 || countRegularEnemies(draft) >= getEnemyCap(draft)) {
    return;
  }

  spawnEnemy(context);
  const interval = Math.max(
    BALANCE.waveSpawnSecondsMin,
    BALANCE.waveSpawnSecondsStart - minutes * BALANCE.waveSpawnSpeedupPerMinute,
  );
  draft.spawnTimer = interval / draft.modifiers.spawnRate;
}

// Põe uma visagem sorteada num lugar livre, longe da personagem. Sem lugar livre, não põe. Quem se
// recolheu com o galo e não coube na virada volta primeiro, com a mesma parte da vida.
function spawnEnemy(context: StepContext): void {
  const { draft, map, random } = context;
  const spot = pickSpawnSpot(context);

  if (spot === null) {
    return;
  }

  const enemyId = pickRandom(map.enemyIds, random);
  const enemy = createSceneEnemy(draft, enemyId, spot, random);
  restoreHp(draft, enemy);
  draft.enemies.push(enemy);
}

// Centro de um ladrilho livre, de preferência a enemyMinSpawnDistance da personagem
function pickSpawnSpot(context: StepContext): Point | null {
  const { draft, map, random } = context;
  const player = getPlayerPoint(draft);
  const freeSpots = listFreeTileCenters(map);
  const farSpots = freeSpots.filter(
    (spot) => getDistance(spot, player) >= BALANCE.enemyMinSpawnDistance,
  );
  const options = farSpots.length > 0 ? farSpots : freeSpots;
  return options.length > 0 ? pickRandom(options, random) : null;
}

// =============================================================================
// =============================================================================
// G O L P E S :   A U T O M Á T I C O   E   E S P E C I A L

// Enche a barra de ataque e, cheia, atira na visagem mais perto dentro do alcance.
// Com projéteis a mais (bênção Dois caminhos), atira também nas seguintes mais perto.
function updateAttack(context: StepContext, seconds: number): void {
  const { draft, fighter } = context;

  if (fighter === null) {
    return;
  }

  const { modifiers } = draft;
  const interval = fighter.attackInterval / modifiers.attackSpeed;
  draft.attackProgress = Math.min(1, draft.attackProgress + seconds / interval);

  if (draft.attackProgress < 1 - SCENE_EPSILON) {
    return;
  }

  const shots = 1 + Math.max(0, Math.floor(modifiers.extraProjectiles));
  const targets = findNearestEnemies(draft, BALANCE.attackRange * modifiers.attackRange, shots);

  if (targets.length === 0) {
    return;
  }

  draft.attackProgress = 0;

  for (const target of targets) {
    fireAt(context, fighter, target);
  }
}

// Um golpe comum na direção da visagem, com o próprio sorteio de crítico e o jeito de quem bate
function fireAt(context: StepContext, fighter: ExpeditionFighter, target: SceneEnemy): void {
  const { draft } = context;
  const player = getPlayerPoint(draft);
  const isCrit = rollChance(fighter.critChance, context.random);
  const damage = fighter.damage * draft.modifiers.attackDamage;

  launchAttack(draft, {
    ownerId: fighter.encantadoId,
    direction: { x: target.x - player.x, y: target.y - player.y },
    damage: isCrit ? damage * BALANCE.critMultiplier : damage,
    isCrit,
  });
}

// Troca quem está em campo, se pedido e se der (src/domain/expeditionTeam.ts)
function swapIfPending(context: StepContext): void {
  const index = context.swapPending;
  context.swapPending = null;

  if (index !== null) {
    swapTo(context, index);
  }
}

// Golpe especial de quem está em campo (src/domain/expeditionSpecials.ts). Só se pedido e pronto.
function fireSpecialIfPending(context: StepContext): void {
  const { draft, fighter } = context;
  const isRequested = context.isSpecialPending;
  context.isSpecialPending = false;

  if (!isRequested || draft.specialCooldown > 0 || fighter === null) {
    return;
  }

  castSpecial(context, fighter);
  draft.specialCooldownTotal = draft.specialCooldown;
}

// As "count" visagens mais perto da personagem dentro da distância pedida, da mais perto
// para a mais longe. Em empate, vale a ordem em que entraram no mapa.
function findNearestEnemies(draft: ExpeditionScene, range: number, count: number): SceneEnemy[] {
  const player = getPlayerPoint(draft);

  return draft.enemies
    .map((enemy) => ({ enemy, distance: getDistance(enemy, player) }))
    .filter((entry) => entry.distance <= range)
    .sort((first, second) => first.distance - second.distance)
    .slice(0, count)
    .map((entry) => entry.enemy);
}

// Tira vida da visagem. Se zerar, ela sai do mapa e vai para a lista de derrotas, enche a
// barra de bênção e, com a bênção Água benta, cura quem está em campo.
function damageEnemy(
  context: StepContext,
  enemy: SceneEnemy,
  damage: number,
  isCrit: boolean,
  isExtra = false,
): void {
  const { draft, map } = context;

  if (enemy.hp <= 0) {
    return; // já derrotada neste passo (por exemplo, pela queimadura)
  }

  enemy.hp = Math.max(0, enemy.hp - damage);
  context.events.push({
    type: 'hit',
    x: enemy.x,
    y: enemy.y,
    damage,
    isCrit,
    ...(isExtra ? { isExtra } : {}),
  });

  if (enemy.hp > 0) {
    return;
  }

  draft.enemies = draft.enemies.filter((candidate) => candidate.uid !== enemy.uid);
  context.kills.push({ enemyId: enemy.enemyId, stage: enemy.level, zoneId: map.zoneId });
  context.events.push({ type: 'defeat', x: enemy.x, y: enemy.y, enemyId: enemy.enemyId });
  if (enemy.isBoss) {
    draft.bossState = 'defeated';
    context.events.push({ type: 'bossDefeated', x: enemy.x, y: enemy.y, enemyId: enemy.enemyId });
  }
  maybeDropFootprint(context, { x: enemy.x, y: enemy.y });

  if (draft.modifiers.healOnKill > 0 && draft.playerHp > 0) {
    healPlayer(context, draft.modifiers.healOnKill);
  }
  countBlessingKill(draft, context.random);
}
