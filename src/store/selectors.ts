/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/selectors.ts
 * O que faz: prepara os dados para a tela. Cada seletor lê a store e devolve
 * um objeto simples, já com nomes resolvidos e valores calculados, pronto
 * para um componente mostrar. Assim os componentes ficam "burros": não
 * consultam dados nem fazem conta de jogo.
 *
 * Uso: const enemy = useGameStore(selectEnemyView);
 *
 * Granularidade: cada visão junta só o que muda no mesmo ritmo. A vida do
 * inimigo muda a cada golpe, o nome dele só a cada derrota, as Patacas a cada
 * derrota. Separar evita que um painel redesenhe por causa do dado de outro.
 *
 * Otimização: cada seletor guarda o último resultado e devolve a MESMA
 * referência enquanto o conteúdo não muda. O componente só redesenha quando
 * algum valor que ele mostra mudou de verdade.
 *
 * O que muda a cada tick (barra de ataque, tempo do chefe) não passa por
 * seletor de React. Fica nas funções "read", que os componentes usam com
 * refs para mexer direto no estilo, sem redesenhar.
 *
 * Mapa:
 *   1. Tipos das visões
 *   2. Seletores
 *   3. Leituras de alta frequência (para refs)
 *   4. Construção: cabeçalho, estágio e relógio
 *   5. Construção: arena
 *   6. Construção: comitiva e pactos
 *   7. Construção: melhorias e avisos
 *   8. Construção: amuletos
 *   9. Construção: juazeiro e Rebrota
 *  10. Construção: ausência e escolha inicial
 *  11. Construção: visões do painel de debug
 *  12. Ajustes de teste
 *
 * Os seletores da expedição ficam em src/store/expeditionSelectors.ts. As
 * ferramentas compartilhadas (seletor estável, listas com nome) ficam em
 * src/store/selectorTools.ts.
 */

import {
  AMULET_RARITIES,
  BALANCE,
  ENCANTADOS,
  ITEMS,
  JUAZEIRO_BRANCHES,
  JUAZEIRO_NODES,
  SYNERGIES,
  UPGRADES,
} from '../data';
import { canChallengeBoss } from '../domain/actions';
import {
  canCarve,
  getBagAmulets,
  getCarveCost,
  getEffectiveBonuses,
  getSalvageValue,
  isAmuletMaxed,
} from '../domain/amulets';
import {
  findGift,
  getAmuletBase,
  getAmuletRarity,
  getEncantado,
  getEnemy,
  getItem,
  getZoneForStage,
} from '../domain/catalog';
import { getClockInfo, getDayPhase } from '../domain/clock';
import {
  getAttackDamage,
  getAttackInterval,
  getUpgradeCost,
  getXpToNextLevel,
  isUpgradeMaxed,
} from '../domain/formulas';
import {
  canBuyNode,
  getBagSize,
  getBossTimeLimit,
  getFreeRoots,
  getNodeCost,
  getNodeLevel,
  hasAutoBuyNode,
  isNodeMaxed,
} from '../domain/juazeiro';
import { getBondLevel } from '../domain/bonds';
import { roundRoots } from '../domain/expeditionPromises';
import { getModifiers } from '../domain/modifiers';
import { getPactStatus } from '../domain/pact';
import {
  canRebrota,
  getNextRootStage,
  getRebrotaGain,
  getRebrotaStageNeeded,
  getRebrotaTotalGain,
  getRootsPerHour,
  isJuazeiroRevealed,
} from '../domain/rebrota';
import type {
  Amulet,
  BiomeId,
  DayPhase,
  JuazeiroBranch,
  JuazeiroNodeDef,
  ModifierStat,
  MoonPhase,
  Origin,
  Rarity,
  SynergyDef,
} from '../domain/types';
import { buildAttackView } from './attackSelectors';
import type { AttackView } from './attackSelectors';
import { createStableSelector, toNamedAmounts } from './selectorTools';
import type { NamedAmount } from './selectorTools';
import type { GameSnapshot, RebrotaCeremony } from './types';
import { countTuningChanges, describeTuningChanges, listTuningFields } from './tuning';
import type { TuningFieldView } from './tuning';

// =============================================================================
// =============================================================================
// T I P O S   D A S   V I S Õ E S

export type { NamedAmount } from './selectorTools';

// Cabeçalho: os recursos que a pessoa junta
export interface HeaderView {
  gold: number;
  roots: number;
  shavings: number;
  hasFoundAmulets: boolean; // os Cavacos só aparecem depois do primeiro amuleto
  edition: number; // edição do folheto. O cabeçalho só mostra a partir da 2.
  items: NamedAmount[];
}

// Onde a comitiva está e o que falta para o chefe
export interface StageView {
  zoneName: string;
  biome: BiomeId;
  stage: number;
  maxStage: number;
  previousStage: number; // estágio para onde o botão "anterior" leva
  nextStage: number; // estágio para onde o botão "próximo" leva
  killsInStage: number;
  killsToBoss: number;
  killsRemaining: number; // visagens que faltam para o chefe aparecer
  isBossFight: boolean;
  autoProgress: boolean;
  canChallengeBoss: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
}

export interface ClockView {
  dayPhase: DayPhase;
  moonPhase: MoonPhase;
}

// Quem está em campo. Só muda quando entra outro inimigo.
export interface EnemyIdentityView {
  enemyId: string;
  name: string;
  isBoss: boolean;
}

// Vida do inimigo. Muda a cada golpe.
export interface EnemyHealthView {
  hp: number;
  maxHp: number;
  hpFraction: number; // de 0 a 1
}

// Quem ataca, para as barras de ação da arena
export interface FighterView {
  id: string;
  name: string;
  origin: Origin;
}

export interface PartyCardView {
  id: string;
  name: string;
  origin: Origin;
  rarity: Rarity;
  level: number;
  bondLevel: number; // nível do laço (src/domain/bonds.ts)
  xp: number;
  xpToNextLevel: number;
  xpFraction: number; // de 0 a 1
  damagePerHit: number;
  attackInterval: number; // em segundos
  isInParty: boolean;
  canToggle: boolean; // se o botão de entrar ou sair da comitiva vale agora
  gift: GiftView | null; // o dom dele (src/data/gifts.ts), que vale na comitiva
  attack: AttackView | null; // jeito do golpe comum dele na expedição (src/data/attacks.ts)
}

// O dom de um encantado
export interface GiftView {
  name: string;
  description: string;
}

export interface SynergyView {
  origin: Origin;
  name: string;
  description: string;
  membersInParty: number;
  membersNeeded: number;
  isActive: boolean;
}

export interface OfferingView {
  id: string;
  name: string;
  owned: number;
  needed: number;
}

export interface PactView {
  id: string;
  name: string;
  origin: Origin;
  rarity: Rarity;
  verse: string;
  isOwned: boolean;
  trailsOwned: number;
  trailsNeeded: number;
  offerings: OfferingView[];
  requiredDayPhase: DayPhase | null;
  requiredMoonPhase: MoonPhase | null;
  isClockRight: boolean;
  canSeal: boolean;
}

export interface UpgradeView {
  id: string;
  name: string;
  description: string;
  level: number;
  cost: number;
  isMaxed: boolean;
  canBuy: boolean;
}

// O que há para fazer em cada lugar, para os carimbos das portas
export interface BadgeView {
  buyableUpgrades: number;
  sealablePactIds: string[]; // quem já dá para trazer agora
  wearableAmulets: number; // amuletos da mochila que cabem em alguém da comitiva sem amuleto
  canGrowTree: boolean; // dá para fincar Raiz em algum galho
  isRebrotaWorth: boolean; // a Rebrota já renderia metade ou mais das Raízes fincadas
}

// Um nó do juazeiro pronto para mostrar
export interface JuazeiroNodeView {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  cost: number; // Raízes do próximo nível
  canBuy: boolean;
  isMaxed: boolean;
}

// Um galho do juazeiro, com os nós e quanto dele já cresceu
export interface JuazeiroBranchView {
  id: JuazeiroBranch;
  name: string;
  description: string;
  nodes: JuazeiroNodeView[];
  growth: number; // de 0 a 1: níveis comprados ÷ níveis possíveis do galho
}

// Tudo que o Juazeiro mostra
export interface JuazeiroPanelView {
  edition: number;
  roots: number; // fincadas
  freeRoots: number;
  rootsBonus: number; // bônus passivo de dano e Patacas: 0.25 = +25%
  gain: number; // Raízes que rebrotar agora renderia (do estágio e das Promessas)
  expeditionRoots: number; // Raízes das Promessas guardadas. A parte inteira já está em gain
  rootsLeftover: number; // a sobra delas (0.1 em 2.1), que se perde na Rebrota
  canRebrota: boolean;
  stageNeeded: number; // estágio que libera a Rebrota
  minRoots: number; // mínimo de Raízes para a Rebrota liberar
  nextRootStage: number; // estágio que rende uma Raiz a mais
  rootsPerHour: number;
  maxStage: number;
  recordStage: number;
  hasAutoBuy: boolean;
  autoBuy: boolean;
  branches: JuazeiroBranchView[];
}

// Um bônus de amuleto, já com o entalhe aplicado
export interface AmuletBonusView {
  stat: ModifierStat;
  value: number; // 0.12 = +12%
}

export interface AmuletView {
  id: string;
  baseId: string; // id do tipo, que também é o id da figura
  name: string;
  description: string;
  rarity: Rarity;
  level: number;
  maxLevel: number;
  isMaxed: boolean;
  bonuses: AmuletBonusView[]; // o primeiro é o principal
  carveCost: number; // Cavacos do próximo entalhe
  canCarve: boolean;
  salvageValue: number; // Cavacos que o desmanche rende
}

// Um encantado do elenco e o amuleto que ele veste
export interface AmuletSlotView {
  encantadoId: string;
  encantadoName: string;
  isInParty: boolean; // amuleto de quem está fora da comitiva não vale
  amulet: AmuletView | null;
}

export interface AmuletPanelView {
  shavings: number;
  bagCount: number;
  bagSize: number;
  autoSalvage: Rarity | null;
  rarities: Rarity[]; // da mais comum para a mais rara, para o seletor de desmanche automático
  slots: AmuletSlotView[];
  bag: AmuletView[]; // o melhor primeiro
  commonsInBag: number; // quantos comuns o desmanche em lote levaria
}

export interface StarterOptionView {
  id: string;
  name: string;
  origin: Origin;
  verse: string;
  baseAttack: number;
  attackInterval: number;
}

export interface OfflineView {
  secondsAway: number;
  secondsSimulated: number;
  wasCapped: boolean; // se a ausência passou do teto
  capSeconds: number;
  efficiency: number; // de 0 a 1
  gold: number;
  xp: number;
  kills: number;
  bossesDefeated: number;
  bossesFailed: number;
  stagesAdvanced: number;
  items: NamedAmount[];
  trails: NamedAmount[];
  levelUps: NamedAmount[];
  amuletsFound: number;
  amuletsSalvaged: number;
  shavings: number;
  rebrotaGain: number; // Raízes que rebrotar agora renderia. Zero se ainda não libera.
}

// ---------- Visões do painel de debug ----------

export interface LoopView {
  tickCount: number;
  lastTickTimestamp: number;
  playTimeSeconds: number;
  isOpenInAnotherTab: boolean;
}

export interface CombatView {
  zoneName: string;
  stage: number;
  maxStage: number;
  enemyName: string;
  isBoss: boolean;
  enemyHp: number;
  enemyMaxHp: number;
  enemyHpFraction: number;
  bossTimeLeft: number;
  killsInStage: number;
  killsToBoss: number;
  autoProgress: boolean;
  canChallengeBoss: boolean;
  dayPhase: DayPhase;
  moonPhase: MoonPhase;
}

export interface TrailView {
  id: string;
  name: string;
  owned: number;
  needed: number;
}

export interface ResourcesView {
  gold: number;
  roots: number;
  shavings: number;
  items: NamedAmount[];
  trails: TrailView[];
  amuletsInBag: number;
  amuletsWorn: number;
  amuletsFound: number;
  edition: number;
  freeRoots: number;
  recordStage: number;
  rebrotaGain: number;
  canRebrota: boolean;
  totalKills: number;
  bossesDefeated: number;
  totalGoldEarned: number;
}

export interface PartyMemberView {
  id: string;
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  isInParty: boolean;
  attackProgress: number;
}

export interface PartyView {
  hasStarter: boolean;
  starters: StarterOptionView[];
  members: PartyMemberView[];
}


// Raridade que o botão de desmanche em lote da mochila leva embora
const BULK_SALVAGE_RARITY: Rarity = 'comum';


// =============================================================================
// =============================================================================
// S E L E T O R E S

// Interface de produção
export const selectHeaderView = createStableSelector(buildHeaderView);
export const selectStageView = createStableSelector(buildStageView);
export const selectClockView = createStableSelector(buildClockView);
export const selectEnemyIdentity = createStableSelector(buildEnemyIdentity);
export const selectEnemyHealth = createStableSelector(buildEnemyHealth);
export const selectFighters = createStableSelector(buildFighters);
export const selectPartyCards = createStableSelector(buildPartyCards);
export const selectSynergies = createStableSelector(buildSynergies);
export const selectPacts = createStableSelector(buildPacts);
export const selectUpgradeViews = createStableSelector(buildUpgradeViews);
export const selectBadges = createStableSelector(buildBadges);
export const selectAmuletPanel = createStableSelector(buildAmuletPanel);
export const selectJuazeiroPanel = createStableSelector(buildJuazeiroPanel);
export const selectStarterOptions = createStableSelector(buildStarterOptions);
export const selectOfflineView = createStableSelector(buildOfflineView);

// Painel de debug
export const selectLoopView = createStableSelector(buildLoopView);
export const selectCombatView = createStableSelector(buildCombatView);
export const selectResourcesView = createStableSelector(buildResourcesView);
export const selectPartyView = createStableSelector(buildPartyView);

// Seletores atômicos: devolvem um valor simples, que o Zustand compara direto
export function selectHasStarter(snapshot: GameSnapshot): boolean {
  return Object.keys(snapshot.roster).length > 0;
}

// O juazeiro só aparece depois do primeiro muro (ver isJuazeiroRevealed)
export function selectIsJuazeiroRevealed(snapshot: GameSnapshot): boolean {
  return isJuazeiroRevealed(snapshot);
}

// Edição que acabou de começar, para a cerimônia. Null fora desse momento.
export function selectRebrotaCeremony(snapshot: GameSnapshot): RebrotaCeremony | null {
  return snapshot.rebrotaCeremony;
}

export function selectIsOpenInAnotherTab(snapshot: GameSnapshot): boolean {
  return snapshot.isOpenInAnotherTab;
}

// Texto que muda toda vez que entra um inimigo novo em campo, mesmo que seja do mesmo tipo.
// Serve de "key" no React, para a figura repetir a entrada e a barra de vida nascer cheia.
export function selectEnemySpawnKey(snapshot: GameSnapshot): string {
  const { stats, stage, combat } = snapshot;
  return `${stats.totalKills}-${stage}-${combat.isBoss ? 'chefe' : 'visagem'}`;
}

// Segundos inteiros que restam ao chefe. Muda uma vez por segundo, não a cada tick.
export function selectBossSecondsLeft(snapshot: GameSnapshot): number {
  return snapshot.combat.isBoss ? Math.ceil(snapshot.combat.bossTimeLeft) : 0;
}


// =============================================================================
// =============================================================================
// L E I T U R A S   D E   A L T A   F R E Q U Ê N C I A

// Estes valores mudam a cada tick. Não use com useGameStore(...), que redesenharia o
// componente 10 vezes por segundo. Use com o hook useStoreMeter, que escreve direto no estilo.

// Barra de ataque de um encantado, de 0 a 1
export function readAttackProgress(snapshot: GameSnapshot, encantadoId: string): number {
  return snapshot.combat.attackProgress[encantadoId] ?? 0;
}

// Quanto do tempo do chefe ainda resta, de 0 a 1. Fica em 0 sem chefe em campo.
export function readBossTimeFraction(snapshot: GameSnapshot): number {
  const { combat } = snapshot;

  if (!combat.isBoss) {
    return 0;
  }

  return combat.bossTimeLeft / getBossTimeLimit(snapshot);
}


// =============================================================================
// =============================================================================
// C A B E Ç A L H O ,   E S T Á G I O   E   R E L Ó G I O

function buildHeaderView(snapshot: GameSnapshot): HeaderView {
  return {
    gold: snapshot.gold,
    roots: snapshot.roots,
    shavings: snapshot.shavings,
    hasFoundAmulets: snapshot.stats.amuletsFound > 0,
    edition: snapshot.edition,
    items: ITEMS.map((item) => ({
      id: item.id,
      name: item.name,
      amount: snapshot.inventory[item.id] ?? 0,
    })),
  };
}

function buildStageView(snapshot: GameSnapshot): StageView {
  const { stage, maxStage } = snapshot;
  const zone = getZoneForStage(stage);

  return {
    zoneName: zone.name,
    biome: zone.biome,
    stage,
    maxStage,
    previousStage: Math.max(1, stage - 1),
    nextStage: Math.min(maxStage, stage + 1),
    killsInStage: snapshot.killsInStage,
    killsToBoss: zone.killsToBoss,
    killsRemaining: Math.max(0, zone.killsToBoss - snapshot.killsInStage),
    isBossFight: snapshot.combat.isBoss,
    autoProgress: snapshot.autoProgress,
    canChallengeBoss: canChallengeBoss(snapshot),
    canGoBack: stage > 1,
    canGoForward: stage < maxStage,
  };
}

function buildClockView(snapshot: GameSnapshot): ClockView {
  const clock = getClockInfo(snapshot.lastSaveTimestamp);
  return { dayPhase: clock.dayPhase, moonPhase: clock.moonPhase };
}


// =============================================================================
// =============================================================================
// A R E N A

function buildEnemyIdentity(snapshot: GameSnapshot): EnemyIdentityView {
  const { enemyId, isBoss } = snapshot.combat;
  return { enemyId, name: getEnemy(enemyId).name, isBoss };
}

function buildEnemyHealth(snapshot: GameSnapshot): EnemyHealthView {
  const { enemyHp, enemyMaxHp } = snapshot.combat;
  return { hp: enemyHp, maxHp: enemyMaxHp, hpFraction: enemyMaxHp > 0 ? enemyHp / enemyMaxHp : 0 };
}

function buildFighters(snapshot: GameSnapshot): FighterView[] {
  return snapshot.party.map((encantadoId) => {
    const { name, origin } = getEncantado(encantadoId);
    return { id: encantadoId, name, origin };
  });
}


// =============================================================================
// =============================================================================
// C O M I T I V A   E   P A C T O S

// Cada encantado do elenco, com o dano e o ritmo que ele tem agora
function buildPartyCards(snapshot: GameSnapshot): PartyCardView[] {
  const modifiers = getModifiers(snapshot, getDayPhase(snapshot.lastSaveTimestamp));
  const hasRoom = snapshot.party.length < BALANCE.maxPartySize;
  const canLeave = snapshot.party.length > 1;

  return Object.values(snapshot.roster).map((owned) => {
    const definition = getEncantado(owned.id);
    const xpToNextLevel = getXpToNextLevel(owned.level);
    const isInParty = snapshot.party.includes(owned.id);

    return {
      id: owned.id,
      name: definition.name,
      origin: definition.origin,
      rarity: definition.rarity,
      level: owned.level,
      bondLevel: getBondLevel(owned.bond),
      xp: owned.xp,
      xpToNextLevel,
      xpFraction: xpToNextLevel > 0 ? owned.xp / xpToNextLevel : 0,
      damagePerHit: getAttackDamage(definition, owned.level, modifiers, false, owned.bond),
      attackInterval: getAttackInterval(definition, modifiers),
      isInParty,
      canToggle: isInParty ? canLeave : hasRoom,
      gift: buildGiftView(owned.id),
      attack: buildAttackView(owned.id),
    };
  });
}

// Nome e texto do dom de um encantado, ou null sem dom
function buildGiftView(encantadoId: string): GiftView | null {
  const gift = findGift(encantadoId);
  return gift === null ? null : { name: gift.name, description: gift.description };
}

/**
 * Sinergias que esta pessoa consegue acender (decisão do CEO de 07/12/2026: as outras saem da
 * tela e ficam em src/data/synergies.ts).
 *
 * Conta quem pode estar na comitiva dela: quem já está no elenco e quem entra por pacto. Os
 * iniciais que ela não escolheu ficam de fora, porque nunca entram.
 */
function listPossibleSynergies(snapshot: GameSnapshot): SynergyDef[] {
  const origins = ENCANTADOS.filter(
    (encantado) => encantado.id in snapshot.roster || encantado.pact !== null,
  ).map((encantado) => encantado.origin);

  return SYNERGIES.filter(
    (synergy) =>
      origins.filter((origin) => origin === synergy.origin).length >= synergy.membersNeeded,
  );
}

// Cada sinergia possível, com quantos da origem estão na comitiva e se o bônus está valendo
function buildSynergies(snapshot: GameSnapshot): SynergyView[] {
  const dayPhase = getDayPhase(snapshot.lastSaveTimestamp);
  const partyOrigins = snapshot.party.map((encantadoId) => getEncantado(encantadoId).origin);

  return listPossibleSynergies(snapshot).map((synergy) => {
    const membersInParty = partyOrigins.filter((origin) => origin === synergy.origin).length;
    const isPhaseRight = synergy.dayPhase === undefined || synergy.dayPhase === dayPhase;

    return {
      origin: synergy.origin,
      name: synergy.name,
      description: synergy.description,
      membersInParty,
      membersNeeded: synergy.membersNeeded,
      isActive: membersInParty >= synergy.membersNeeded && isPhaseRight,
    };
  });
}

// Encantados que entram por pacto, com o que falta para cada um
function buildPacts(snapshot: GameSnapshot): PactView[] {
  const pactEncantados = ENCANTADOS.filter((encantado) => encantado.pact !== null);

  return pactEncantados.map((encantado) => {
    const status = getPactStatus(snapshot, encantado.id, snapshot.lastSaveTimestamp);

    return {
      id: encantado.id,
      name: encantado.name,
      origin: encantado.origin,
      rarity: encantado.rarity,
      verse: encantado.verse,
      isOwned: status.isOwned,
      trailsOwned: Math.min(status.trailsOwned, status.trailsNeeded),
      trailsNeeded: status.trailsNeeded,
      offerings: status.offerings.map((offering) => ({
        id: offering.itemId,
        name: getItem(offering.itemId).name,
        owned: offering.owned,
        needed: offering.needed,
      })),
      requiredDayPhase: encantado.pact?.dayPhase ?? null,
      requiredMoonPhase: encantado.pact?.moonPhase ?? null,
      isClockRight: status.isClockRight,
      canSeal: status.canSeal,
    };
  });
}


// =============================================================================
// =============================================================================
// M E L H O R I A S   E   A V I S O S

// Cada melhoria com o nível atual, o custo do próximo nível e se dá para comprar
function buildUpgradeViews(snapshot: GameSnapshot): UpgradeView[] {
  return UPGRADES.map((upgrade) => {
    const level = snapshot.upgrades[upgrade.id] ?? 0;
    const cost = getUpgradeCost(upgrade, level);
    const isMaxed = isUpgradeMaxed(upgrade, level);

    return {
      id: upgrade.id,
      name: upgrade.name,
      description: upgrade.description,
      level,
      cost,
      isMaxed,
      canBuy: !isMaxed && snapshot.gold >= cost,
    };
  });
}

// Quantas melhorias dá para comprar e quantos pactos dá para fechar agora
function buildBadges(snapshot: GameSnapshot): BadgeView {
  return {
    buyableUpgrades: buildUpgradeViews(snapshot).filter((upgrade) => upgrade.canBuy).length,
    sealablePactIds: buildPacts(snapshot)
      .filter(({ canSeal }) => canSeal)
      .map(({ id }) => id),
    wearableAmulets: countWearableAmulets(snapshot),
    ...getTreeNews(snapshot),
  };
}

// O que há para fazer no juazeiro. A Rebrota só chama quando já renderia metade ou mais das Raízes
// fincadas: antes disso ela existe, mas não vale a pena.
function getTreeNews(
  snapshot: GameSnapshot,
): Pick<BadgeView, 'canGrowTree' | 'isRebrotaWorth'> {
  if (!isJuazeiroRevealed(snapshot)) {
    return { canGrowTree: false, isRebrotaWorth: false };
  }

  const worthThreshold = snapshot.roots * BALANCE.rebrotaWorthRatio;
  return {
    canGrowTree: JUAZEIRO_NODES.some((node) => canBuyNode(snapshot, node.id)),
    isRebrotaWorth: canRebrota(snapshot) && getRebrotaGain(snapshot) >= worthThreshold,
  };
}

// Quantos amuletos da mochila já poderiam estar vestidos: um por encantado da comitiva sem amuleto
function countWearableAmulets(snapshot: GameSnapshot): number {
  const emptySlots = snapshot.party.filter((encantadoId) => !(encantadoId in snapshot.equipped));
  return Math.min(emptySlots.length, getBagAmulets(snapshot).length);
}


// =============================================================================
// =============================================================================
// A M U L E T O S

// Tudo que o baú dos amuletos mostra: Cavacos, quem veste o quê e o que está guardado
function buildAmuletPanel(snapshot: GameSnapshot): AmuletPanelView {
  const bag = getBagAmulets(snapshot);
  const toView = (amulet: Amulet): AmuletView => buildAmuletView(snapshot, amulet);

  return {
    shavings: snapshot.shavings,
    bagCount: bag.length,
    bagSize: getBagSize(snapshot),
    autoSalvage: snapshot.autoSalvage,
    rarities: AMULET_RARITIES.map((definition) => definition.rarity),
    slots: Object.keys(snapshot.roster).map((encantadoId) => {
      const amuletId = snapshot.equipped[encantadoId];
      const amulet = amuletId === undefined ? undefined : snapshot.amulets[amuletId];

      return {
        encantadoId,
        encantadoName: getEncantado(encantadoId).name,
        isInParty: snapshot.party.includes(encantadoId),
        amulet: amulet === undefined ? null : toView(amulet),
      };
    }),
    bag: bag.map(toView).sort(compareAmulets),
    commonsInBag: bag.filter((amulet) => amulet.rarity === BULK_SALVAGE_RARITY).length,
  };
}

const RARITY_ORDER = AMULET_RARITIES.map(({ rarity }) => rarity); // da mais comum à mais rara

// O melhor primeiro: o mais raro, depois o mais entalhado e, por fim, o de bônus principal maior
function compareAmulets(one: AmuletView, other: AmuletView): number {
  const getRank = ({ rarity }: AmuletView): number => RARITY_ORDER.indexOf(rarity);
  const getMain = ({ bonuses }: AmuletView): number => bonuses[0]?.value ?? 0;
  return (
    getRank(other) - getRank(one) || other.level - one.level || getMain(other) - getMain(one)
  );
}

// Um amuleto pronto para mostrar: nome, bônus com entalhe, custo e valor de desmanche
function buildAmuletView(snapshot: GameSnapshot, amulet: Amulet): AmuletView {
  const base = getAmuletBase(amulet.baseId);

  return {
    id: amulet.id,
    baseId: amulet.baseId,
    name: base.name,
    description: base.description,
    rarity: amulet.rarity,
    level: amulet.level,
    maxLevel: getAmuletRarity(amulet.rarity).maxLevel,
    isMaxed: isAmuletMaxed(amulet),
    bonuses: getEffectiveBonuses(amulet),
    carveCost: getCarveCost(amulet),
    canCarve: canCarve(snapshot, amulet.id),
    salvageValue: getSalvageValue(amulet),
  };
}


// =============================================================================
// =============================================================================
// J U A Z E I R O   E   R E B R O T A

// Tudo que o Juazeiro mostra: Raízes, Rebrota e os três galhos
function buildJuazeiroPanel(snapshot: GameSnapshot): JuazeiroPanelView {
  return {
    edition: snapshot.edition,
    roots: snapshot.roots,
    freeRoots: getFreeRoots(snapshot),
    rootsBonus: snapshot.roots * BALANCE.rootsBonusPerRoot,
    gain: getRebrotaTotalGain(snapshot),
    expeditionRoots: snapshot.expeditionRoots,
    // As Raízes do estágio são inteiras: a sobra da soma é a das Promessas
    rootsLeftover: roundRoots(snapshot.expeditionRoots - Math.floor(snapshot.expeditionRoots)),
    canRebrota: canRebrota(snapshot),
    stageNeeded: getRebrotaStageNeeded(snapshot),
    minRoots: BALANCE.rebrotaMinRoots,
    nextRootStage: getNextRootStage(snapshot),
    rootsPerHour: getRootsPerHour(snapshot),
    maxStage: snapshot.maxStage,
    recordStage: snapshot.recordStage,
    hasAutoBuy: hasAutoBuyNode(snapshot),
    autoBuy: snapshot.autoBuy,
    branches: JUAZEIRO_BRANCHES.map((branch) => {
      const nodes = JUAZEIRO_NODES.filter((node) => node.branch === branch.id);
      const views = nodes.map((node) => buildJuazeiroNodeView(snapshot, node));
      const bought = views.reduce((sum, view) => sum + view.level, 0);
      const possible = views.reduce((sum, view) => sum + view.maxLevel, 0);

      return {
        id: branch.id,
        name: branch.name,
        description: branch.description,
        nodes: views,
        growth: possible === 0 ? 0 : bought / possible,
      };
    }),
  };
}

// Um nó com o nível atual, o custo do próximo e se dá para comprar
function buildJuazeiroNodeView(snapshot: GameSnapshot, node: JuazeiroNodeDef): JuazeiroNodeView {
  const level = Math.min(getNodeLevel(snapshot.juazeiro, node.id), node.maxLevel);

  return {
    id: node.id,
    name: node.name,
    description: node.description,
    level,
    maxLevel: node.maxLevel,
    cost: getNodeCost(node, level),
    canBuy: canBuyNode(snapshot, node.id),
    isMaxed: isNodeMaxed(node, level),
  };
}


// =============================================================================
// =============================================================================
// A U S Ê N C I A   E   E S C O L H A   I N I C I A L

// Relatório de ausência com os nomes resolvidos. Null se não há relatório aberto.
function buildOfflineView(snapshot: GameSnapshot): OfflineView | null {
  const report = snapshot.offlineReport;

  if (report === null) {
    return null;
  }

  const { summary } = report;
  const encantadoName = (id: string): string => getEncantado(id).name;

  return {
    secondsAway: report.secondsAway,
    secondsSimulated: report.secondsSimulated,
    wasCapped: report.secondsAway > report.capSeconds,
    capSeconds: report.capSeconds,
    efficiency: report.efficiency,
    gold: summary.gold,
    xp: summary.xp,
    kills: summary.kills,
    bossesDefeated: summary.bossesDefeated,
    bossesFailed: summary.bossesFailed,
    stagesAdvanced: summary.stagesAdvanced,
    items: toNamedAmounts(summary.items, (id) => getItem(id).name),
    trails: toNamedAmounts(summary.trails, encantadoName),
    levelUps: toNamedAmounts(summary.levelUps, encantadoName),
    amuletsFound: summary.amuletsFound,
    amuletsSalvaged: summary.amuletsSalvaged,
    shavings: summary.shavings,
    rebrotaGain: canRebrota(snapshot) ? getRebrotaGain(snapshot) : 0,
  };
}

// Encantados que podem ser escolhidos para começar
function buildStarterOptions(): StarterOptionView[] {
  return ENCANTADOS.filter((encantado) => encantado.isStarter).map((encantado) => ({
    id: encantado.id,
    name: encantado.name,
    origin: encantado.origin,
    verse: encantado.verse,
    baseAttack: encantado.baseAttack,
    attackInterval: encantado.attackInterval,
  }));
}


// =============================================================================
// =============================================================================
// V I S Õ E S   D O   P A I N E L   D E   D E B U G

// Dados que provam que o laço está rodando
function buildLoopView(snapshot: GameSnapshot): LoopView {
  return {
    tickCount: snapshot.tickCount,
    lastTickTimestamp: snapshot.lastSaveTimestamp,
    playTimeSeconds: snapshot.stats.playTimeSeconds,
    isOpenInAnotherTab: snapshot.isOpenInAnotherTab,
  };
}

// Zona, estágio, inimigo em campo e relógio do sertão, tudo junto
function buildCombatView(snapshot: GameSnapshot): CombatView {
  const stage = buildStageView(snapshot);
  const enemy = buildEnemyIdentity(snapshot);
  const health = buildEnemyHealth(snapshot);
  const clock = buildClockView(snapshot);

  return {
    zoneName: stage.zoneName,
    stage: stage.stage,
    maxStage: stage.maxStage,
    enemyName: enemy.name,
    isBoss: enemy.isBoss,
    enemyHp: health.hp,
    enemyMaxHp: health.maxHp,
    enemyHpFraction: health.hpFraction,
    bossTimeLeft: snapshot.combat.bossTimeLeft,
    killsInStage: stage.killsInStage,
    killsToBoss: stage.killsToBoss,
    autoProgress: stage.autoProgress,
    canChallengeBoss: stage.canChallengeBoss,
    dayPhase: clock.dayPhase,
    moonPhase: clock.moonPhase,
  };
}

// Patacas, Raízes, Oferendas, Rastros e totais da partida
function buildResourcesView(snapshot: GameSnapshot): ResourcesView {
  const header = buildHeaderView(snapshot);

  return {
    gold: header.gold,
    roots: header.roots,
    shavings: header.shavings,
    items: header.items,
    trails: buildPacts(snapshot).map((pact) => ({
      id: pact.id,
      name: pact.name,
      owned: snapshot.trails[pact.id] ?? 0,
      needed: pact.trailsNeeded,
    })),
    amuletsInBag: getBagAmulets(snapshot).length,
    amuletsWorn: Object.keys(snapshot.equipped).length,
    amuletsFound: snapshot.stats.amuletsFound,
    edition: snapshot.edition,
    freeRoots: getFreeRoots(snapshot),
    recordStage: snapshot.recordStage,
    rebrotaGain: getRebrotaGain(snapshot),
    canRebrota: canRebrota(snapshot),
    totalKills: snapshot.stats.totalKills,
    bossesDefeated: snapshot.stats.bossesDefeated,
    totalGoldEarned: snapshot.stats.totalGoldEarned,
  };
}

// Elenco com nível, XP e barra de ataque, mais as opções de encantado inicial
function buildPartyView(snapshot: GameSnapshot): PartyView {
  return {
    hasStarter: selectHasStarter(snapshot),
    starters: buildStarterOptions(),
    members: buildPartyCards(snapshot).map((card) => ({
      id: card.id,
      name: card.name,
      level: card.level,
      xp: card.xp,
      xpToNextLevel: card.xpToNextLevel,
      isInParty: card.isInParty,
      attackProgress: readAttackProgress(snapshot, card.id),
    })),
  };
}



// =============================================================================
// =============================================================================
// A J U S T E S   D E   T E S T E

// Um grupo do painel "Ajustes" (ex.: "Expedição: ondas")
export interface TuningGroupView {
  name: string;
  fields: TuningFieldView[];
}

// Painel "Ajustes": os campos por grupo e o resumo das mudanças
export interface TuningView {
  changeCount: number;
  changesText: string; // uma linha por mudança, com o arquivo onde mudar de vez
  groups: TuningGroupView[];
}

export const selectTuningView = createStableSelector(buildTuningView);

// Quantos ajustes estão diferentes do código, para o botão do cabeçalho
export function selectTuningChangeCount(snapshot: GameSnapshot): number {
  // O tuningVersion liga a leitura à store: sem ele, a mudança não redesenharia o botão
  return snapshot.tuningVersion >= 0 ? countTuningChanges() : 0;
}

// Campos agrupados, na ordem dos grupos de src/store/tuning.ts
function buildTuningView(snapshot: GameSnapshot): TuningView {
  const groups: TuningGroupView[] = [];

  for (const field of listTuningFields()) {
    const last = groups.at(-1);

    if (last !== undefined && last.name === field.group) {
      last.fields.push(field);
    } else {
      groups.push({ name: field.group, fields: [field] });
    }
  }

  return {
    changeCount: selectTuningChangeCount(snapshot),
    changesText: describeTuningChanges(),
    groups,
  };
}

