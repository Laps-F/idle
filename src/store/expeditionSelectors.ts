/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/expeditionSelectors.ts
 * O que faz: prepara os dados da expedição para a tela: a Porteira da
 * clareira, os detalhes da mata parada, a escolha de bênção, a janela da volta e a
 * leitura de cada quadro do canvas. Segue as mesmas regras de src/store/selectors.ts: os
 * componentes recebem tudo pronto e não fazem conta de jogo.
 *
 * Uso: const list = useGameStore(selectExpeditionList);
 *
 * O que muda a cada quadro (posição, vida, projéteis) não passa por seletor de
 * React. O canvas lê readSceneFrame com useGameStore.getState(). As ameaças do
 * quadro (investida, sumiço da Neblina, Corpo-Seco) são lidas em
 * src/store/threatSelectors.ts, e as viradas da mata, em src/store/forestSelectors.ts.
 *
 * Mapa:
 *   1. Tipos das visões
 *   2. Seletores e leitura de cada quadro
 *   3. Construção das visões
 */

import {
  BALANCE,
  BLESSINGS,
  ENEMY_BEHAVIORS,
  EXPEDITION_MAPS,
  EXPEDITION_PREPARATIONS,
  DUEL,
} from '../data';
import {
  getBlessing,
  getEncantado,
  getEnemy,
  getExpeditionMap,
  getExpeditionPreparation,
  getItem,
  getMapSize,
  getSpecial,
  getTileAt,
  getZone,
  hasBlessing,
  hasEncantado,
  hasEnemy,
  hasSpecial,
} from '../domain/catalog';
import {
  countLoot,
  countTrails,
  getExpeditionFighters,
  getStartLevel,
  getTrailTargets,
} from '../domain/expedition';
import { getBlessingKillsNeeded } from '../domain/expeditionBlessings';
import {
  getBossArrivalSeconds,
  getPromiseAggravations,
  getPromiseLevel,
  getPromiseLootMultiplier,
  getOpeningPromise,
  getPromiseRecord,
  getPromiseRootsGain,
  getPromiseRootsReward,
  getUnlockedPromise,
} from '../domain/expeditionPromises';
import { canAffordPreparation } from '../domain/expeditionModifiers';
import { getSpecialCooldown } from '../domain/expeditionSpecials';
import { getMapStartLevel, getTeamBaseLevel } from '../domain/expeditionScaling';
import type {
  ExpeditionMapDef,
  ExpeditionOutcome,
  ExpeditionScene,
  GameState,
  SceneBossState,
  SceneEvent,
} from '../domain/types';
import { buildAttackView } from './attackSelectors';
import type { AttackView } from './attackSelectors';
import { buildBondGains } from './bondSelectors';
import type { BondGainView } from './bondSelectors';
import { readForest } from './forestSelectors';
import type { SceneForestFrame } from './forestSelectors';
import { readDuel } from './duelSelectors';
import type { SceneDuelFrame } from './duelSelectors';
import { createStableSelector, toNamedAmounts } from './selectorTools';
import type { NamedAmount } from './selectorTools';
import { readThreats } from './threatSelectors';
import type { SceneThreatsFrame } from './threatSelectors';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// T I P O S   D A S   V I S Õ E S

// O desenho de um mapa: um id de ladrilho por coluna, uma lista por linha
export interface MapView {
  id: string;
  name: string;
  width: number; // em ladrilhos
  height: number;
  tiles: string[][]; // tiles[linha][coluna] = id do ladrilho (src/data/world.ts)
  exit: { x: number; y: number }; // ladrilho da passagem de volta para a clareira
}

// Um mapa na Porteira
export interface ExpeditionOptionView {
  id: string;
  name: string;
  level: number; // nível das visagens no começo na Promessa 0, pelo poder de quem sairia agora
  enemyNames: string[];
  trait: string; // o traço do mapa numa frase (src/data/world.ts)
  footprints: NamedAmount[]; // de quem as pegadas podem ser agora, e quantas faltam
  baseLevel: number; // nível de partida de quem sairia agora ("seu nível")
  record: number; // maior Promessa cumprida no mapa; -1: nenhuma
  recordEdition: number | null; // edição do folheto em que o recorde foi feito
  promises: PromiseOptionView[]; // da Promessa 0 até a liberada (pelo recorde ou pelo nível)
  openingPromise: number; // em qual delas o seletor abre, sem escolha da pessoa
}

// Um agravo da Promessa, com quantas vezes ele vale (o ciclo recomeça da Promessa 6)
export interface PromiseAggravationView {
  id: string;
  name: string;
  description: string;
  times: number;
}

// Uma Promessa que dá para escolher num mapa (src/domain/expeditionPromises.ts)
export interface PromiseOptionView {
  promise: number;
  level: number; // nível das visagens no começo do mapa
  isFixedLevel: boolean; // false na Promessa 0: o nível acompanha quem sai
  aggravations: PromiseAggravationView[];
  bossArrivalSeconds: number; // quando o Corpo-Seco chega
  lootBonus: number; // bônus de Patacas e XP com ela cumprida: 0.3 = +30%
  // Raízes se for cumprida agora (só a primeira vez acima do recorde). Pode ter decimais: a
  // Promessa muito abaixo de quem sai rende só uma parte.
  rootsReward: number;
  isRootsReduced: boolean; // rende só uma parte, por ser fácil demais para quem sai
}

// Porteira: quem sairia, com quanta vida, e os mapas (com as pegadas que podem surgir)
// Um preparo que dá para escolher antes de partir
export interface ExpeditionPreparationView {
  id: string;
  name: string;
  description: string;
  cost: NamedAmount[]; // Oferendas que o preparo gasta
  have: NamedAmount[]; // quanto de cada uma está guardado, na mesma ordem
  canAfford: boolean;
}

// Um encantado da comitiva, para escolher quem sai primeiro
export interface PartyLeaderOptionView {
  id: string;
  name: string;
  isLeader: boolean;
  specialName: string; // golpe especial dele na expedição
}

// O golpe especial de quem sai (src/data/specials.ts)
export interface SpecialView {
  name: string;
  description: string;
  cooldownSeconds: number; // sem preparo
}

export interface ExpeditionListView {
  leaderName: string | null; // quem entra em campo primeiro; null sem comitiva
  partyMembers: PartyLeaderOptionView[]; // na ordem da comitiva; o primeiro entra em campo
  relayMembers: TeamKeyView[]; // quem sai junto e espera a vez (tecla 2 e 3)
  leaderMaxHp: number;
  leaderSpecial: SpecialView | null; // null sem comitiva
  durationSeconds: number;
  completionBonus: number; // de 0 a 1
  options: ExpeditionOptionView[];
  preparations: ExpeditionPreparationView[];
}

// Um encantado de quem saiu, com a tecla que põe ele em campo
export interface TeamKeyView {
  key: string; // '1', '2' ou '3'
  name: string;
  specialName: string;
}

// Um de quem saiu, para os detalhes da partida
export interface TeamPageView extends TeamKeyView {
  encantadoId: string;
  attack: AttackView | null; // null: golpe simples
  special: SpecialView;
}

// Uma bênção escolhida nesta partida, ou oferecida na escolha aberta
export interface BlessingView {
  id: string;
  name: string;
  description: string;
  ownerId: string | null; // dono da bênção de encantado; null na da comitiva
  ownerName: string | null;
  stacks: number; // vezes já escolhida nesta partida
  maxStacks: number;
}

// Escolha de bênção aberta (a cena está parada esperando)
export interface BlessingOfferView {
  isGift: boolean; // veio de um toco ou da Botija: não mexe na barra de bênção
  options: (BlessingView & { key: string })[]; // key: tecla que escolhe ('1', '2' ou '3')
}

// Os detalhes da partida: a tela que abre na pausa
export interface ExpeditionHudView {
  mapName: string;
  secondsLeft: number; // até o fim da partida, em segundos inteiros
  activeIndex: number; // quem está em campo agora, na lista de quem saiu
  activeName: string;
  special: SpecialView; // golpe de quem está em campo
  attack: AttackView | null; // jeito do golpe comum de quem está em campo; null: golpe simples
  team: TeamPageView[]; // quem saiu, na ordem das teclas
  lootCount: number; // visagens na bolsa
  trailCount: number; // Rastros das pegadas na bolsa
  bonds: NamedAmount[]; // Rastros de laço na bolsa, por encantado
  boss: { name: string; state: SceneBossState; arrivesInSeconds: number } | null;
  preparationName: string | null; // preparo desta expedição, ou null
  promise: number; // Promessa desta expedição
  promiseRecord: number; // recorde do mapa antes de voltar; -1: nenhum
  rootsIfFulfilled: number; // Raízes que cumprir esta Promessa guarda (zero se já cumprida antes)
  expeditionRoots: number; // Raízes das Promessas já guardadas para a próxima Rebrota
  blessings: BlessingView[]; // bênçãos escolhidas, na ordem de src/data/blessings.ts
  blessingKills: number; // visagens na barra de bênção
  blessingKillsNeeded: number; // visagens que enchem a barra
}

// Um de quem saiu, no quadro atual
export interface SceneTeamFrame {
  encantadoId: string;
  key: string; // tecla que põe em campo
  name: string;
  hpFraction: number; // de 0 a 1
  specialReadiness: number; // de 0 a 1; a recarga anda também fora de campo
  isActive: boolean;
  isDown: boolean;
}

// Uma visagem no quadro atual
export interface SceneEnemyFrame {
  uid: number;
  enemyId: string;
  name: string;
  level: number;
  x: number;
  y: number;
  hpFraction: number; // de 0 a 1
  isSlowed: boolean; // Assobio da Caipora
  isConfused: boolean; // Pés virados do Curupira
  isBurning: boolean; // Rastro de fogo do Boitatá
  isBoss: boolean; // o chefe do fim (desenhado maior)
  isWarning: boolean; // parada avisando que vai investir ("!" em cima)
  isFading: boolean; // sumindo para reaparecer perto (desenhada transparente)
}

// Uma poça de lama no quadro atual
export interface SceneMudFrame {
  uid: number;
  x: number;
  y: number;
  radius: number;
}

// Uma pegada de Rastro no quadro atual
export interface SceneFootprintFrame {
  uid: number;
  isBond: boolean; // pegada de laço: vai para quem estiver em campo ao pegar
  name: string; // nome do encantado que deixou a pegada (vazio na de laço)
  x: number;
  y: number;
}

// Um projétil no quadro atual
export interface SceneProjectileFrame {
  uid: number;
  isSpecial: boolean;
  ownerId: string; // encantado que atirou, mesmo que outro já esteja em campo
  isExtra: boolean; // o golpe a mais do jeito dele, mais fraco (o de trás do Curupira)
  x: number;
  y: number;
}

// Tudo que o canvas desenha num quadro. Muda a cada tick, então não passa pelo React.
export interface SceneFrame {
  mapId: string;
  activeId: string; // quem está em campo (a figura da personagem)
  playerX: number;
  playerY: number;
  hpFraction: number; // de 0 a 1
  hp: number;
  maxHp: number;
  isHurt: boolean; // levou golpe agora há pouco: a personagem pisca
  isInvulnerable: boolean; // no Redemoinho do Saci: nenhuma encostada tira vida
  attackProgress: number; // de 0 a 1
  specialReadiness: number; // de 0 (acabou de usar) a 1 (pronto)
  team: SceneTeamFrame[]; // quem saiu. Vazio na cena sem time.
  swapReadiness: number; // de 0 (acabou de trocar) a 1 (dá para trocar)
  secondsLeft: number; // até o fim do tempo da expedição
  lootCount: number;
  trailCount: number; // Rastros das pegadas pegas, na bolsa
  attackRange: number; // em ladrilhos
  projectileRadius: number; // em ladrilhos
  enemies: SceneEnemyFrame[];
  projectiles: SceneProjectileFrame[];
  footprints: SceneFootprintFrame[];
  mudPools: SceneMudFrame[];
  // Investida, sumiço da Neblina e Corpo-Seco, para ver a tempo (src/store/threatSelectors.ts)
  threats: SceneThreatsFrame;
  // Viradas da mata: fase, nome, faixa da Mula e névoa (src/store/forestSelectors.ts)
  forest: SceneForestFrame;
  duel: SceneDuelFrame | null; // o Duelo com o Corpo-Seco. Null: ainda não começou.
}

// Janela da volta: como terminou e o que a bolsa rendeu
export interface ExpeditionReportView {
  outcome: ExpeditionOutcome;
  mapName: string;
  seconds: number;
  kills: number;
  bonusKills: number;
  gold: number;
  xp: number;
  items: NamedAmount[];
  trails: NamedAmount[];
  levelUps: NamedAmount[];
  amuletsFound: number;
  preparationName: string | null; // preparo usado, ou null
  clearingGold: number; // o que a clareira teria rendido no mesmo tempo
  clearingXp: number;
  guaranteeGold: number; // o que a garantia pagou (zero se a bolsa já passou)
  guaranteeXp: number;
  leaderId: string | null; // quem saiu na frente, para a figura da volta
  teamNames: string[]; // quem saiu
  fallenNames: string[]; // quem caiu no caminho
  blessings: NamedAmount[]; // bênçãos que a comitiva levou
  bonds: BondGainView[]; // Rastros de laço entregues e laços que subiram
  bossName: string | null; // o chefe do fim, se foi vencido
  duelBonus: number; // o que vencer o Duelo somou à bolsa: 0.12 = +12% (zero sem vencer)
  promise: number; // Promessa da expedição
  promiseFulfilled: boolean;
  promiseLootBonus: number; // bônus que entrou na bolsa: 0.3 = +30% (zero sem cumprir)
  rootsEarned: number; // Raízes guardadas para a próxima Rebrota nesta volta
  promiseRecord: number; // recorde do mapa depois da volta; -1: nenhum
  expeditionRoots: number; // todas as Raízes das Promessas guardadas agora
}

// Os eventos do mapa chegam à tela como o domínio manda (golpe, derrota e dano)
export type SceneEventView = SceneEvent;


// =============================================================================
// =============================================================================
// S E L E T O R E S   E   L E I T U R A   D E   C A D A   Q U A D R O

// O desenho de cada mapa é montado uma vez só: o mapa não muda durante o jogo
const mapViewCache = new Map<string, MapView>();

// Mapa da expedição em andamento, ou null na clareira
export function selectExpeditionMapView(snapshot: GameSnapshot): MapView | null {
  const mapId = snapshot.expeditionScene?.mapId ?? snapshot.expedition?.mapId;

  return mapId === undefined ? null : getMapView(mapId);
}

// O desenho de um mapa pelo id. Mapa não muda: cada um é montado uma vez só.
export function getMapView(mapId: string): MapView {
  const cached = mapViewCache.get(mapId);

  if (cached !== undefined) {
    return cached;
  }

  const view = buildMapView(mapId);
  mapViewCache.set(mapId, view);
  return view;
}

// Há expedição em andamento (a tela da expedição fica por cima da clareira)
export function selectIsOnExpedition(snapshot: GameSnapshot): boolean {
  return snapshot.expedition !== null;
}

// A cena do mapa está pausada (aba escondida, outra janela ou tecla P)
export function selectIsExpeditionPaused(snapshot: GameSnapshot): boolean {
  return snapshot.expedition !== null && snapshot.isExpeditionPaused;
}

export const selectExpeditionList = createStableSelector(buildExpeditionList);
export const selectExpeditionHud = createStableSelector(buildExpeditionHud);
export const selectExpeditionReport = createStableSelector(buildExpeditionReport);
export const selectBlessingOffer = createStableSelector(buildBlessingOffer);

// O chefe do fim no painel: quanto falta para chegar, ou se está no mapa ou foi vencido
function buildBossView(
  scene: ExpeditionScene | null,
  mapId: string,
): ExpeditionHudView['boss'] {
  if (scene === null) {
    return null;
  }

  return {
    name: getBossName(mapId),
    state: scene.bossState,
    // Em segundos inteiros, para o painel redesenhar só uma vez por segundo
    arrivesInSeconds: Math.max(0, Math.ceil(scene.bossArrivalSeconds - scene.elapsedSeconds)),
  };
}

// Nome do chefe da zona do mapa
function getBossName(mapId: string): string {
  return getEnemyName(getZone(getExpeditionMap(mapId).zoneId).bossId);
}

// Se o jeito da visagem é sumir e reaparecer (o aviso dela é ficar transparente)
function isBlinking(enemyId: string): boolean {
  return ENEMY_BEHAVIORS[enemyId]?.kind === 'blink';
}

// Nome de uma visagem, para os efeitos do mapa ("Corpo-Seco chegou!")
export function getEnemyName(enemyId: string): string {
  return hasEnemy(enemyId) ? getEnemy(enemyId).name : enemyId;
}

// Nome de um encantado, para os efeitos do mapa (o "+1 laço" diz de quem)
export function getEncantadoName(encantadoId: string): string {
  return hasEncantado(encantadoId) ? getEncantado(encantadoId).name : encantadoId;
}

/**
 * Leitura de cada quadro do canvas: personagem, visagens, projéteis, vida e tempo.
 *
 * Não use com useGameStore(...): muda a cada tick e redesenharia o React.
 * O canvas chama esta leitura com useGameStore.getState() a cada quadro.
 *
 * @param snapshot Retrato da store.
 * @returns O quadro, ou null sem expedição em andamento.
 */
export function readSceneFrame(snapshot: GameSnapshot): SceneFrame | null {
  const scene = snapshot.expeditionScene;
  const expedition = snapshot.expedition;

  if (scene === null || expedition === null) {
    return null;
  }

  return {
    mapId: scene.mapId,
    activeId: scene.team[scene.activeIndex]?.encantadoId ?? expedition.encantadoId,
    playerX: scene.playerX,
    playerY: scene.playerY,
    hpFraction: scene.playerMaxHp > 0 ? scene.playerHp / scene.playerMaxHp : 0,
    hp: scene.playerHp,
    maxHp: scene.playerMaxHp,
    isHurt: scene.hurtSeconds > 0,
    isInvulnerable: scene.invulnerableSeconds > 0,
    attackProgress: scene.attackProgress,
    specialReadiness: getSpecialReadiness(scene),
    team: scene.team.map((member, index) => ({
      encantadoId: member.encantadoId,
      key: String(index + 1),
      name: getEncantado(member.encantadoId).name,
      hpFraction: member.maxHp > 0 ? Math.max(0, member.hp) / member.maxHp : 0,
      specialReadiness: getReadiness(member.specialCooldown, member.specialCooldownTotal),
      isActive: index === scene.activeIndex,
      isDown: member.isDown,
    })),
    swapReadiness: getReadiness(scene.swapCooldown, BALANCE.swapCooldownSeconds),
    secondsLeft: Math.max(0, BALANCE.expeditionDurationSeconds - scene.elapsedSeconds),
    lootCount: countLoot(expedition.loot),
    trailCount: countTrails(expedition.trails),
    attackRange: BALANCE.attackRange * scene.modifiers.attackRange,
    projectileRadius: BALANCE.projectileRadius,
    projectiles: scene.projectiles.map(({ uid, isSpecial, ownerId, isExtra, x, y }) => ({
      uid,
      isSpecial,
      ownerId,
      isExtra,
      x,
      y,
    })),
    footprints: scene.footprints.map(({ uid, encantadoId, x, y }) => ({
      uid,
      isBond: encantadoId === null,
      name: encantadoId === null ? '' : getEncantado(encantadoId).name,
      x,
      y,
    })),
    enemies: scene.enemies.map((enemy) => ({
      uid: enemy.uid,
      enemyId: enemy.enemyId,
      name: getEnemy(enemy.enemyId).name,
      level: enemy.level,
      x: enemy.x,
      y: enemy.y,
      hpFraction: enemy.maxHp > 0 ? enemy.hp / enemy.maxHp : 0,
      isSlowed: enemy.slowSeconds > 0,
      isConfused: enemy.confusedSeconds > 0,
      isBoss: enemy.isBoss,
      isWarning: enemy.behaviorPhase === 'windup' && !isBlinking(enemy.enemyId),
      isFading: enemy.behaviorPhase === 'windup' && isBlinking(enemy.enemyId),
      isBurning: enemy.burnSeconds > 0,
    })),
    mudPools: scene.mudPools.map(({ uid, x, y, radius }) => ({ uid, x, y, radius })),
    threats: readThreats(scene),
    forest: readForest(scene),
    duel: readDuel(scene),
  };
}


// =============================================================================
// =============================================================================
// C O N S T R U Ç Ã O   D A S   V I S Õ E S

// Desenho de um mapa a partir de src/data/world.ts
function buildMapView(mapId: string): MapView {
  const map = getExpeditionMap(mapId);
  const { width, height } = getMapSize(map);
  const tiles = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, column) => getTileAt(map, column, row)?.id ?? 'desconhecido'),
  );

  return { id: map.id, name: map.name, width, height, tiles, exit: map.exit };
}

// Porteira: mapas e quem sairia agora
function buildExpeditionList(snapshot: GameSnapshot): ExpeditionListView {
  const fighters = getExpeditionFighters(snapshot, snapshot.lastSaveTimestamp);
  const fighter = fighters[0] ?? null;
  const baseLevel = getTeamBaseLevel(fighters);

  return {
    leaderName: fighter === null ? null : getEncantado(fighter.encantadoId).name,
    leaderMaxHp: fighter?.maxHp ?? 0,
    leaderSpecial: fighter === null ? null : buildSpecialView(fighter.encantadoId),
    durationSeconds: BALANCE.expeditionDurationSeconds,
    completionBonus: BALANCE.expeditionCompletionBonus,
    options: EXPEDITION_MAPS.map((map) => ({
      id: map.id,
      name: map.name,
      level: getMapStartLevel(baseLevel, map),
      enemyNames: map.enemyIds.map((enemyId) => getEnemy(enemyId).name),
      trait: map.trait,
      footprints: getTrailTargets(snapshot, map.id, snapshot.lastSaveTimestamp).map(
        ({ encantadoId, remaining }) => ({
          id: encantadoId,
          name: getEncantado(encantadoId).name,
          amount: remaining,
        }),
      ),
      baseLevel,
      record: getPromiseRecord(snapshot, map.id).best,
      recordEdition: getPromiseRecord(snapshot, map.id).bestEdition,
      promises: buildPromiseOptions(snapshot, map, baseLevel),
      openingPromise: getOpeningPromise(snapshot, map.id, baseLevel),
    })),
    preparations: buildPreparations(snapshot),
    partyMembers: snapshot.party.map((id, index) => ({
      id,
      name: getEncantado(id).name,
      isLeader: index === 0,
      specialName: buildSpecialView(id).name,
    })),
    relayMembers: buildTeamKeys(snapshot.party).slice(1),
  };
}

/**
 * As Promessas que dá para escolher num mapa, da 0 até a liberada (pelo recorde ou pelo
 * nível de quem sai).
 *
 * @param state Estado (só os recordes são lidos).
 * @param map Mapa.
 * @param baseLevel Nível de partida de quem sairia agora (a Promessa 0 acompanha ele, e ele
 *                  libera Promessas).
 * @returns Uma visão por Promessa, em ordem.
 */
function buildPromiseOptions(
  state: GameState,
  map: ExpeditionMapDef,
  baseLevel: number,
): PromiseOptionView[] {
  const record = getPromiseRecord(state, map.id).best;
  const unlocked = getUnlockedPromise(state, map.id, baseLevel);

  return Array.from({ length: unlocked + 1 }, (_, promise) => {
    const fixedLevel = getPromiseLevel(map.id, promise);
    const rootsReward = promise > record ? getPromiseRootsGain(map.id, promise, baseLevel) : 0;
    return {
      promise,
      level: getMapStartLevel(baseLevel, map, fixedLevel),
      isFixedLevel: fixedLevel !== null,
      aggravations: countAggravations(promise),
      bossArrivalSeconds: getBossArrivalSeconds(promise),
      lootBonus: getPromiseLootMultiplier(promise) - 1,
      rootsReward,
      isRootsReduced: rootsReward > 0 && rootsReward < getPromiseRootsReward(promise),
    };
  });
}

// Agravos de uma Promessa, um por tipo, com quantas vezes ele vale
function countAggravations(promise: number): PromiseAggravationView[] {
  const views: PromiseAggravationView[] = [];

  for (const aggravation of getPromiseAggravations(promise)) {
    const view = views.find((item) => item.id === aggravation.id);
    if (view === undefined) {
      const { id, name, description } = aggravation;
      views.push({ id, name, description, times: 1 });
    } else {
      view.times += 1;
    }
  }
  return views;
}

// Os detalhes: onde, quem e quanto já está na bolsa
function buildExpeditionHud(snapshot: GameSnapshot): ExpeditionHudView | null {
  const { expedition } = snapshot;

  if (expedition === null) {
    return null;
  }

  const scene = snapshot.expeditionScene;
  const activeId = scene?.team[scene.activeIndex]?.encantadoId ?? expedition.encantadoId;
  const secondsLeft = BALANCE.expeditionDurationSeconds - (scene?.elapsedSeconds ?? 0);

  return {
    mapName: getExpeditionMap(expedition.mapId).name,
    secondsLeft: Math.max(0, Math.ceil(secondsLeft)),
    activeIndex: scene?.activeIndex ?? 0,
    activeName: getEncantado(activeId).name,
    special: buildSpecialView(activeId),
    attack: buildAttackView(activeId),
    team: buildTeamPages(expedition.team),
    lootCount: countLoot(expedition.loot),
    trailCount: countTrails(expedition.trails),
    bonds: toNamedAmounts(expedition.bonds, (id) => getEncantado(id).name),
    boss: buildBossView(scene, expedition.mapId),
    preparationName: getPreparationName(expedition.preparationId),
    promise: expedition.promise,
    promiseRecord: getPromiseRecord(snapshot, expedition.mapId).best,
    rootsIfFulfilled:
      expedition.promise > getPromiseRecord(snapshot, expedition.mapId).best
        ? getPromiseRootsGain(
            expedition.mapId,
            expedition.promise,
            scene?.baseLevel ?? getStartLevel(snapshot, snapshot.lastSaveTimestamp),
          )
        : 0,
    expeditionRoots: snapshot.expeditionRoots,
    blessings: buildBlessingList(scene),
    blessingKills: scene?.blessingKills ?? 0,
    blessingKillsNeeded: getBlessingKillsNeeded(scene?.blessingsTaken ?? 0),
  };
}

// Bênçãos escolhidas nesta partida, na ordem dos dados
function buildBlessingList(scene: ExpeditionScene | null): BlessingView[] {
  if (scene === null) {
    return [];
  }

  return Object.keys(scene.blessings)
    .filter(hasBlessing)
    .map((id) => buildBlessingView(scene, id))
    .sort((first, second) => blessingOrder(first.id) - blessingOrder(second.id));
}

// Escolha aberta, com a tecla de cada opção. Null sem escolha ou com a expedição pausada.
function buildBlessingOffer(snapshot: GameSnapshot): BlessingOfferView | null {
  const scene = snapshot.expeditionScene;
  const offer = scene?.blessingOffer ?? null;

  if (scene === null || offer === null || snapshot.isExpeditionPaused) {
    return null;
  }

  return {
    isGift: scene.forest.isGiftOffer,
    options: offer.filter(hasBlessing).map((id, index) => ({
      ...buildBlessingView(scene, id),
      key: String(index + 1),
    })),
  };
}

// Nome, texto, dono e quantas vezes da bênção nesta cena
function buildBlessingView(scene: ExpeditionScene, id: string): BlessingView {
  const blessing = getBlessing(id);
  return {
    id,
    name: blessing.name,
    description: blessing.description,
    ownerId: blessing.encantadoId,
    ownerName: blessing.encantadoId === null ? null : getEncantado(blessing.encantadoId).name,
    stacks: scene.blessings[id] ?? 0,
    maxStacks: blessing.maxStacks,
  };
}

// Posição da bênção em src/data/blessings.ts
function blessingOrder(id: string): number {
  return BLESSINGS.findIndex((blessing) => blessing.id === id);
}

// Janela da volta, com nomes no lugar dos ids
function buildExpeditionReport(snapshot: GameSnapshot): ExpeditionReportView | null {
  const report = snapshot.expeditionReport;

  if (report === null) {
    return null;
  }

  const { summary } = report;
  const encantadoName = (id: string): string => getEncantado(id).name;

  return {
    outcome: report.outcome,
    mapName: getExpeditionMap(report.mapId).name,
    seconds: report.seconds,
    kills: report.kills,
    bonusKills: report.bonusKills,
    gold: summary.gold,
    xp: summary.xp,
    items: toNamedAmounts(summary.items, (id) => getItem(id).name),
    trails: toNamedAmounts(summary.trails, encantadoName),
    levelUps: toNamedAmounts(summary.levelUps, encantadoName),
    amuletsFound: summary.amuletsFound,
    preparationName: getPreparationName(report.preparationId),
    clearingGold: report.clearingGold,
    clearingXp: report.clearingXp,
    guaranteeGold: report.guaranteeGold,
    guaranteeXp: report.guaranteeXp,
    leaderId: report.team[0] ?? null,
    teamNames: report.team.map(encantadoName),
    fallenNames: report.fallen.map(encantadoName),
    bonds: buildBondGains(snapshot, report),
    bossName: report.bossDefeated ? getBossName(report.mapId) : null,
    duelBonus: report.bossDefeated ? DUEL.winBonus : 0, // ele só cai no Duelo
    promise: report.promise,
    promiseFulfilled: report.promiseFulfilled,
    promiseLootBonus: report.promiseFulfilled ? getPromiseLootMultiplier(report.promise) - 1 : 0,
    rootsEarned: report.rootsEarned,
    promiseRecord: report.promiseRecord,
    expeditionRoots: snapshot.expeditionRoots,
    blessings: toNamedAmounts(report.blessings, (id) =>
      hasBlessing(id) ? getBlessing(id).name : id,
    ),
  };
}

// Quem saiu (ou sairia), com a tecla e o golpe de cada um
function buildTeamKeys(ids: readonly string[]): TeamKeyView[] {
  return ids.map((id, index) => ({
    key: String(index + 1),
    name: getEncantado(id).name,
    specialName: buildSpecialView(id).name,
  }));
}

// Cada um de quem saiu, com os golpes por extenso
function buildTeamPages(ids: readonly string[]): TeamPageView[] {
  return buildTeamKeys(ids).map((member, index) => {
    const encantadoId = ids[index] ?? '';
    return {
      ...member,
      encantadoId,
      attack: buildAttackView(encantadoId),
      special: buildSpecialView(encantadoId),
    };
  });
}

// Quanto o golpe especial de quem está em campo já recarregou: 0 (acabou de sair) a 1 (pronto)
function getSpecialReadiness(scene: ExpeditionScene): number {
  return getReadiness(scene.specialCooldown, scene.specialCooldownTotal);
}

// Quanto uma recarga já andou: 0 (acabou de começar) a 1 (pronta). Recarga sem tamanho: pronta.
function getReadiness(remaining: number, total: number): number {
  if (total <= 0) {
    return 1;
  }
  return Math.min(1, Math.max(0, 1 - remaining / total));
}

// Golpe especial de um encantado, com a recarga sem preparo
function buildSpecialView(encantadoId: string): SpecialView {
  if (!hasSpecial(encantadoId)) {
    return {
      name: 'Golpe especial',
      description: 'Um projétil que atravessa as visagens no caminho.',
      cooldownSeconds: getSpecialCooldown(encantadoId, 1),
    };
  }

  const special = getSpecial(encantadoId);
  return {
    name: special.name,
    description: special.description,
    cooldownSeconds: special.cooldownSeconds,
  };
}

// Nome do preparo, ou null sem preparo
function getPreparationName(preparationId: string | null): string | null {
  return preparationId === null ? null : getExpeditionPreparation(preparationId).name;
}

// Cada preparo com o custo, o que está guardado e se dá para pagar
function buildPreparations(snapshot: GameSnapshot): ExpeditionPreparationView[] {
  return EXPEDITION_PREPARATIONS.map((preparation) => {
    const itemIds = Object.keys(preparation.cost);
    const toAmounts = (counters: Record<string, number>): NamedAmount[] =>
      itemIds.map((id) => ({ id, name: getItem(id).name, amount: counters[id] ?? 0 }));
    return {
      id: preparation.id,
      name: preparation.name,
      description: preparation.description,
      cost: toAmounts(preparation.cost),
      have: toAmounts(snapshot.inventory),
      canAfford: canAffordPreparation(snapshot, preparation.id),
    };
  });
}
