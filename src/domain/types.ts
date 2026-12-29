/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/types.ts
 * O que faz: reúne as entidades e tipagens do jogo. Não tem lógica.
 * Os arquivos de src/data importam daqui só os tipos, para tipar os dados.
 *
 * Mapa:
 *   1. Tipos básicos
 *   2. Definições (o formato dos arquivos de src/data), incluindo os amuletos
 *   3. Estado salvo (o que vai para o localStorage)
 *   4. Resultados da simulação (resumos, relatório offline e eventos)
 *   5. Expedições (mapas, bolsa salva, cena em tempo real, entradas e eventos)
 */

// =============================================================================
// =============================================================================
// T I P O S   B Á S I C O S

export type Rarity = 'comum' | 'raro' | 'epico' | 'lendario';
export type Origin = 'mata' | 'agua' | 'fogo' | 'vento' | 'noite';
export type DayPhase = 'dia' | 'noite';
export type MoonPhase = 'nova' | 'crescente' | 'cheia' | 'minguante';
export type BiomeId =
  | 'mata-atlantica'
  | 'cerrado'
  | 'caatinga'
  | 'pantanal'
  | 'amazonia'
  | 'pampa';

// Tudo que uma melhoria ou sinergia pode alterar
export type ModifierStat =
  | 'damage'
  | 'bossDamage'
  | 'attackSpeed'
  | 'gold'
  | 'dropChance'
  | 'critChance';

// Valores finais já calculados. critChance é probabilidade (0 a 1), o resto é multiplicador.
// Soma de bônus por atributo, antes de virar multiplicador
export type StatBonuses = Record<ModifierStat, number>;

// Multiplicadores finais que o combate usa. Além dos atributos, as chances de
// Rastro, de Oferenda e de amuleto, que partem da chance de achado e ganham os
// bônus próprios do juazeiro.
export type Modifiers = StatBonuses & {
  trailChance: number;
  itemChance: number;
  amuletChance: number;
};


// =============================================================================
// =============================================================================
// D E F I N I Ç Õ E S

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
}

export interface DropEntry {
  itemId: string;
  chance: number; // de 0 a 1
  min: number;
  max: number;
}

// Condição de hora e de lua. Campo ausente quer dizer "tanto faz".
export interface ClockRequirement {
  dayPhase?: DayPhase;
  moonPhase?: MoonPhase;
}

export interface OfferingCost {
  itemId: string;
  amount: number;
}

export interface PactRequirement extends ClockRequirement {
  trailsNeeded: number;
  offerings: OfferingCost[];
}

export interface EncantadoDef {
  id: string;
  name: string;
  origin: Origin;
  rarity: Rarity;
  baseAttack: number;
  attackInterval: number; // em segundos
  isStarter: boolean;
  pact: PactRequirement | null; // null para os iniciais, que não precisam de pacto
  verse: string; // quadra de cordel do Almanaque
}

export interface EnemyDef {
  id: string;
  name: string;
  hpMultiplier: number;
  goldMultiplier: number;
  xpMultiplier: number;
  drops: DropEntry[];
}

// Encantado que deixa Rastros numa zona
export interface EncounterDef extends ClockRequirement {
  encantadoId: string;
  trailChance: number; // de 0 a 1, por visagem derrotada
}

export interface ZoneDef {
  id: string;
  biome: BiomeId;
  name: string;
  stageCount: number;
  enemyIds: string[];
  bossId: string;
  killsToBoss: number;
  bossTimeLimit: number; // em segundos
  encounters: EncounterDef[];
}

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costFactor: number;
  stat: ModifierStat;
  bonusPerLevel: number;
  maxLevel?: number;
}

// O que um dom pode aumentar: os atributos comuns e as chances de Rastro e de Oferenda
export type GiftStat = ModifierStat | 'trailChance' | 'itemChance';

// O dom de um encantado (src/data/gifts.ts): vale enquanto ele está na comitiva
export interface GiftDef {
  encantadoId: string;
  name: string;
  description: string;
  stat: GiftStat;
  bonus: number; // fração: 0,15 é +15%
}

export interface SynergyDef {
  origin: Origin;
  name: string;
  description: string;
  membersNeeded: number;
  stat: ModifierStat;
  bonus: number;
  dayPhase?: DayPhase; // quando presente, a sinergia só vale nessa fase do dia
}


// ---------- Juazeiro (Rebrota) ----------

// Os três galhos do juazeiro
export type JuazeiroBranch = 'forca' | 'vento' | 'lua';

// O que um nó do juazeiro altera
export type JuazeiroEffect =
  | 'damage' // +fração de dano
  | 'bossDamage' // +fração de dano contra chefes
  | 'critChance' // +chance de crítico (soma)
  | 'bossTime' // +segundos no tempo do chefe
  | 'startStage' // estágios à frente no começo de cada edição
  | 'startGold' // níveis de Patacas iniciais em cada edição
  | 'autoBuy' // 1 libera a compra automática de melhorias
  | 'offlineEfficiency' // +eficiência da ausência (soma)
  | 'offlineCap' // +segundos no teto da ausência
  | 'trailChance' // +fração de chance de Rastro
  | 'itemChance' // +fração de chance de Oferenda
  | 'amuletChance' // +fração de chance de amuleto
  | 'bagSize'; // +vagas na mochila de amuletos

// Um galho do juazeiro: nome e ideia
export interface JuazeiroBranchDef {
  id: JuazeiroBranch;
  name: string;
  description: string;
}

// Um nó do juazeiro. Custo do próximo nível = costBase + costStep × nível atual.
export interface JuazeiroNodeDef {
  id: string;
  branch: JuazeiroBranch;
  name: string;
  description: string; // efeito de um nível, em texto
  effect: JuazeiroEffect;
  valuePerLevel: number;
  maxLevel: number;
  costBase: number; // Raízes do primeiro nível
  costStep: number; // quanto o custo sobe a cada nível
}

// ---------- Amuletos ----------

// Tipo de amuleto: o que ele é e qual atributo fortalece
export interface AmuletBaseDef {
  id: string;
  name: string;
  description: string;
  stat: ModifierStat;
  baseBonus: number; // bônus de um amuleto comum, no estágio 1, sem entalhe (0.12 = +12%)
}

// Linha da tabela de raridades dos amuletos
export interface AmuletRarityDef {
  rarity: Rarity;
  weight: number; // peso no sorteio da raridade. Quanto maior, mais comum.
  bonusMultiplier: number; // multiplica todos os bônus do amuleto
  extraBonuses: number; // quantos bônus secundários o amuleto ganha ao ser gerado
  maxLevel: number; // até que nível o entalhe vai
  salvageValue: number; // Cavacos que o desmanche rende no estágio 1
  carveCostMultiplier: number; // multiplica o custo de cada entalhe
}

// Um bônus de um amuleto, já sorteado
export interface AmuletBonus {
  stat: ModifierStat;
  value: number; // valor sem entalhe (0.12 = +12%)
}

// Um amuleto que a pessoa encontrou. Os bônus são sorteados na hora da queda e não mudam mais.
export interface Amulet {
  id: string;
  baseId: string;
  rarity: Rarity;
  foundAtStage: number; // estágio em que caiu. Entra no valor do desmanche.
  level: number; // nível de entalhe, a partir de 0
  bonuses: AmuletBonus[]; // o primeiro é o bônus principal, os outros são secundários
}


// =============================================================================
// =============================================================================
// E S T A D O   S A L V O

export interface OwnedEncantado {
  id: string;
  level: number;
  xp: number;
  bond: number; // Rastros de laço juntados (src/domain/bonds.ts). Fica na Rebrota.
}

// Um marco do laço (src/data/bonds.ts): título, quadra nova e bônus de origem
export interface BondMilestoneDef {
  level: number; // nível do laço em que o marco chega
  title: string; // título no masculino (Compadre)
  titleFeminine: string; // título no feminino (Comadre), para os encantados de BOND_FEMININE
  originBonus: number; // bônus de origem para toda a clareira, de 0 a 1 (0,03 = +3%)
}

export interface CombatState {
  enemyId: string;
  enemyHp: number;
  enemyMaxHp: number;
  isBoss: boolean;
  bossTimeLeft: number; // em segundos. Fica em 0 quando não é chefe.
  attackProgress: Record<string, number>; // de 0 a 1 por encantado da comitiva
}

export interface GameStats {
  totalKills: number;
  totalGoldEarned: number;
  bossesDefeated: number;
  playTimeSeconds: number;
  amuletsFound: number;
  bossesFailed: number; // chefes que escaparam por tempo. O primeiro revela o juazeiro.
}

export interface GameState {
  version: number;
  gold: number; // Patacas
  stage: number; // estágio atual. A zona é calculada a partir dele.
  maxStage: number; // maior estágio já liberado
  killsInStage: number;
  autoProgress: boolean;
  party: string[]; // ids da comitiva
  roster: Record<string, OwnedEncantado>;
  trails: Record<string, number>; // Rastros por encantado
  inventory: Record<string, number>; // Oferendas por item
  upgrades: Record<string, number>; // nível de cada melhoria
  roots: number; // Raízes fincadas: todas as ganhas na Rebrota. Cada uma dá bônus para sempre.
  juazeiro: Record<string, number>; // nível de cada nó do juazeiro
  edition: number; // edição do folheto: 1 no começo, +1 a cada Rebrota
  recordStage: number; // maior estágio liberado em edições anteriores (0 antes da 1ª Rebrota)
  editionSeconds: number; // tempo de jogo da edição atual
  autoBuy: boolean; // compra automática de melhorias ligada (só vale com o nó "Mão ligeira")
  amulets: Record<string, Amulet>; // todos os amuletos da pessoa, vestidos ou na mochila
  equipped: Record<string, string>; // quem veste o quê: id do encantado -> id do amuleto
  shavings: number; // Cavacos, que o desmanche rende e o entalhe gasta
  autoSalvage: Rarity | null; // desmancha sozinho os amuletos até esta raridade. Null desliga.
  nextAmuletNumber: number; // contador que dá um id único a cada amuleto encontrado
  combat: CombatState;
  expedition: ExpeditionState | null; // expedição em andamento. Null: todos na clareira.
  expeditionLog: ExpeditionLogEntry[]; // Diário de Expedições: as últimas, da mais antiga à mais nova
  // Promessas (src/domain/expeditionPromises.ts): recorde de cada mapa, por id de mapa.
  // Atravessa a Rebrota, para a mesma Promessa nunca render Raízes duas vezes.
  promiseRecords: Record<string, PromiseRecord>;
  // Raízes da expedição à espera da próxima Rebrota (que zera este valor). Aceita até 2 casas
  // decimais: Promessa fácil rende uma parte de Raiz.
  expeditionRoots: number;
  lastSaveTimestamp: number; // instante (ms) até onde o estado já foi simulado
  stats: GameStats;
}


// =============================================================================
// =============================================================================
// R E S U L T A D O S   D A   S I M U L A Ç Ã O

// Tudo que aconteceu num trecho simulado
export interface SimulationSummary {
  seconds: number;
  gold: number;
  xp: number; // XP que cada encantado da comitiva recebeu
  kills: number;
  bossesDefeated: number;
  bossesFailed: number;
  stagesAdvanced: number;
  items: Record<string, number>;
  trails: Record<string, number>;
  levelUps: Record<string, number>;
  amuletsFound: number; // amuletos que caíram, guardados ou desmanchados
  amuletsSalvaged: number; // quantos deles foram desmanchados na hora
  shavings: number; // Cavacos rendidos por esses desmanches
}

export interface OfflineReport {
  secondsAway: number; // tempo real fora do jogo
  secondsSimulated: number; // tempo que rendeu, depois do teto e da eficiência
  capSeconds: number; // teto da ausência que valeu (o juazeiro pode aumentar)
  efficiency: number; // eficiência que valeu, de 0 a 1
  summary: SimulationSummary;
}

// O que uma simulação devolve: o estado novo, o resumo e os eventos (quando pedidos)
export interface SimulationResult {
  state: GameState;
  summary: SimulationSummary;
  events: CombatEvent[];
}

// O que o cálculo de ausência devolve. O relatório é null quando não havia comitiva.
export interface OfflineResult {
  state: GameState;
  report: OfflineReport | null;
}

// Eventos para a interface desenhar dano flutuante, registro de combate e avisos
export type CombatEvent =
  | { type: 'hit'; attackerId: string; damage: number; isCrit: boolean }
  | { type: 'kill'; enemyId: string; isBoss: boolean; gold: number; xp: number }
  | { type: 'drop'; itemId: string; amount: number }
  | { type: 'trail'; encantadoId: string }
  | { type: 'amulet'; baseId: string; rarity: Rarity; wasSalvaged: boolean; shavings: number }
  | { type: 'levelUp'; encantadoId: string; level: number }
  | { type: 'bossAppeared'; enemyId: string }
  | { type: 'bossFailed'; enemyId: string }
  | { type: 'stageAdvanced'; stage: number }
  | { type: 'rebrota'; edition: number; roots: number };


// =============================================================================
// =============================================================================
// E X P E D I Ç Õ E S

// A clareira é o combate por estágios, que rende sempre. A expedição é a parte ativa: um
// encantado sai por um mapa visto de cima, enfrenta ondas de visagens e volta com a bolsa.
//
// As coordenadas do mapa são contadas em ladrilhos: x cresce para a direita e y para baixo.
// O ladrilho (2, 3) ocupa o quadrado de x = 2 a 3 e de y = 3 a 4. O centro dele é (2.5, 3.5).

// Um tipo de ladrilho do mapa. "symbol" é o caractere usado no desenho do mapa em src/data.
export interface TileDef {
  id: string;
  symbol: string;
  name: string;
  isSolid: boolean; // true: ninguém passa (árvore, água)
}

// Um mapa de expedição
export interface ExpeditionMapDef {
  id: string;
  name: string;
  zoneId: string; // zona de onde vêm os Rastros (src/data/zones.ts)
  levelBonus: number; // níveis somados ao de partida de quem sai (0: igual ao poder dela)
  layout: string[]; // uma linha de texto por linha do mapa, um caractere por ladrilho
  start: { x: number; y: number }; // ladrilho onde a personagem começa
  exit: { x: number; y: number }; // ladrilho da passagem de volta para a clareira
  enemyIds: string[]; // visagens que aparecem neste mapa
  trait: string; // o traço do mapa numa frase, para a Porteira (por que escolher este)
  // O que o mapa muda em toda partida nele (a identidade do mapa, Fatia 3, 07/12/2026). Entra
  // nos modificadores da partida junto com o preparo e os agravos. Ausente: nada muda.
  modifiers?: Partial<RunModifiers>;
  // Encostada a mais por encantado a mais que saiu, neste mapa (Fatia 4, 07/12/2026). Ausente:
  // enemyContactTeamBonus de src/data/balance.ts.
  contactTeamBonus?: number;
}

// Saque próprio de um mapa de expedição (src/data/expeditionLoot.ts)
export interface ExpeditionLootDef {
  mapId: string; // mapa de src/data/world.ts
  goldMultiplier: number; // vezes as Patacas da fórmula da clareira, no nível da visagem
  xpMultiplier: number; // vezes o XP da fórmula da clareira, no nível da visagem
  amuletChance: number; // chance de amuleto por visagem, de 0 a 1
  drops: DropEntry[]; // Oferendas que qualquer visagem do mapa pode deixar
}

// Visagens derrotadas de um tipo e de um nível, guardadas na bolsa
export interface ExpeditionLoot {
  enemyId: string;
  level: number;
  count: number;
}

// O que da expedição é salvo: aonde foi, quem foi e a bolsa. O resto só vive com o jogo aberto
export interface ExpeditionState {
  mapId: string;
  encantadoId: string; // quem entrou em campo primeiro (o primeiro da comitiva ao partir)
  team: string[]; // quem saiu, na ordem da comitiva (team[0] é encantadoId). Revezam no mapa.
  loot: ExpeditionLoot[];
  trails: Record<string, number>; // Rastros das pegadas pegas, por encantado, entregues na volta
  bonds: Record<string, number>; // Rastros de laço, por quem estava em campo ao pegar a pegada
  preparationId: string | null; // preparo pago ao partir (src/data/expeditionPreparations.ts)
  activeSeconds: number; // tempo em que a expedição andou, sem as pausas (para a garantia)
  promise: number; // Promessa escolhida ao partir (0: o nível acompanha o poder de quem sai)
}

/*
 * Promessas (decididas em 04/12/2026, claude/design-promessas.md). Cada mapa tem
 * uma escada de Promessas. A Promessa 0 acompanha o poder de quem sai. Da 1 em
 * diante, o nível das visagens é fixo e cada Promessa soma um agravo. Vencer o
 * Corpo-Seco cumpre a Promessa: libera a próxima, dá bônus de saque e, na
 * primeira vez acima do recorde do mapa, Raízes. Os números ficam em
 * src/data/promises.ts; as regras, em src/domain/expeditionPromises.ts.
 */

// Recorde de Promessas de um mapa (GameState.promiseRecords)
export interface PromiseRecord {
  best: number; // maior Promessa cumprida; -1: nenhuma. Liberada: best + 1.
  bestAt: number | null; // instante (ms) em que o recorde foi feito
  bestEdition: number | null; // edição do folheto nesse instante
}

// Um agravo: o que a Promessa muda na partida, além do nível (src/data/promises.ts)
export interface PromiseAggravationDef {
  id: string;
  name: string;
  description: string;
  modifiers: Partial<RunModifiers>; // multiplicadores, somados aos do preparo e das bênçãos
}

// Os números das Promessas (src/data/promises.ts)
export interface PromiseConfig {
  mapAnchors: Record<string, number>; // por id de mapa: nível da Promessa N = âncora + passo × N
  levelStep: number;
  // Agravos na ordem em que entram. A Promessa firstAggravationPromise traz o primeiro, cada
  // Promessa seguinte traz o próximo e, no fim da lista, o ciclo recomeça um degrau acima.
  aggravations: PromiseAggravationDef[];
  firstAggravationPromise: number;
  // Segundos que o Corpo-Seco chega antes de BALANCE.expeditionBossSeconds, por Promessa
  // (posição = Promessa). Acima do fim da lista, vale o último valor.
  bossEarlierSeconds: number[];
  lootBonusPerPromise: number; // bônus de saque por Promessa, só com ela cumprida
  // Raízes da primeira vitória acima do recorde (N >= 1): rootsBase + piso((N − 1) ÷ rootsEvery)
  rootsBase: number;
  rootsEvery: number;
  // Promessa liberada pelo nível de partida de quem sai (24/12/2026)
  unlockLevelsBelow: number; // libera a maior Promessa até este tanto de níveis abaixo
  openLevelsAbove: number; // o seletor da tela não abre em Promessa mais que isto acima
  // Raízes de Promessa fácil: mais de easyRootsLevelsBelow níveis abaixo de quem saiu, rende
  // só esta parte das Raízes da tabela
  easyRootsLevelsBelow: number;
  easyRootsShare: number;
}

/*
 * O que muda numa partida de expedição: o preparo e os agravos da Promessa
 * (antes de partir) e as bênçãos (escolhidas durante a partida). Quase todos são multiplicadores, com
 * 1 como normal. Os dois últimos são somas, com 0 como normal
 * (ADDITIVE_RUN_MODIFIERS em src/domain/expeditionModifiers.ts). Quem monta é
 * src/domain/expeditionModifiers.ts, e quem aplica é a cena.
 */
export interface RunModifiers {
  playerSpeed: number; // velocidade da personagem
  specialDamage: number; // dano do golpe especial
  specialCooldown: number; // recarga do golpe especial (menor é mais rápido)
  spawnRate: number; // ritmo das visagens novas (maior é mais rápido)
  maxEnemies: number; // teto de visagens no mapa
  footprintRate: number; // ritmo das pegadas (maior é mais rápido)
  damageTaken: number; // dano de cada encostada
  attackDamage: number; // dano do golpe comum
  attackSpeed: number; // velocidade do golpe comum (maior é mais rápido)
  attackRange: number; // alcance do golpe comum: mira e distância do projétil
  pickupRange: number; // distância para pegar uma pegada
  enemyBehaviorRate: number; // ritmo dos jeitos das visagens: investida, sumiço, lama (maior: mais)
  extraProjectiles: number; // soma: projéteis a mais no golpe comum, cada um noutra visagem
  healOnKill: number; // soma: fração da vida máxima curada a cada visagem derrotada
}

/*
 * Uma bênção da expedição (src/data/blessings.ts). A comitiva ganha uma a cada
 * tantas visagens derrotadas, escolhendo 1 entre algumas sorteadas. Vale até o
 * fim da partida. Decidido em 01/12/2026 (claude/design-bencaos.md).
 *
 * Bênção da comitiva (encantadoId null): muda os modificadores da partida e vale
 * para quem estiver em campo. Bênção de encantado: fortalece o golpe especial
 * do dono, que é sempre o mesmo, não importa quem esteja em campo na escolha.
 */
export interface BlessingDef {
  id: string;
  name: string;
  cardText: string; // a frase curta da carta. O número vem do efeito
  description: string; // a frase dos detalhes, com {n} e {volta} no lugar dos números
  encantadoId: string | null; // dono da bênção de encantado; null na da comitiva
  weight: number; // chance de aparecer no sorteio, perto das outras
  maxStacks: number; // quantas vezes dá para pegar na mesma partida
  modifiers: Partial<RunModifiers>; // por vez. Multiplicadores multiplicam; somas somam.
  specialPower: number; // por vez: força do golpe especial do dono (1: nenhuma mudança)
  specialCooldown: number; // por vez: recarga do golpe especial do dono (1: nenhuma mudança)
  needsFootprints: boolean; // só aparece se ainda houver pegada a pegar na partida
}

// Um preparo pago com Oferendas antes de partir (src/data/expeditionPreparations.ts)
export interface ExpeditionPreparationDef {
  id: string;
  name: string;
  description: string;
  cost: Record<string, number>; // Oferendas gastas ao partir
  modifiers: Partial<RunModifiers>; // só o que muda; o resto vale 1
  // Vezes as Patacas e o XP de cada visagem da bolsa na volta (Favo no toco, Fatia 3,
  // 07/12/2026). Junta-se ao bônus da Promessa; a garantia e o bônus de conclusão continuam
  // valendo. Ausente: 1.
  bagMultiplier?: number;
}

// Um encantado cujas pegadas podem aparecer no mapa, e quantas ainda faltam para o pacto
export interface TrailTarget {
  encantadoId: string;
  remaining: number; // pegadas que ainda valem a pena (o que falta, menos o que já está na bolsa)
}

// Uma pegada no chão do mapa. Passar por cima vira um Rastro na bolsa.
// De pacto: o Rastro é do encantado da pegada. De laço (encantadoId null): o Rastro de laço é
// de quem está em campo quando a pegada é pega (src/domain/expeditionFootprints.ts).
export interface SceneFootprint {
  uid: number;
  encantadoId: string | null;
  x: number;
  y: number;
}

// O que a cena precisa para começar (createExpeditionScene)
export interface SceneSetup {
  mapId: string;
  // Quem sai, na ordem em que revezam (o primeiro entra em campo). Vazio: vida base e nível 1.
  fighters: Pick<ExpeditionFighter, 'encantadoId' | 'maxHp' | 'damage'>[];
  trailTargets: TrailTarget[]; // de quem as pegadas de pacto podem ser
  // Sem pegada de pacto a surgir, surgem pegadas de laço (true quando alguém saiu)
  bondFootprints: boolean;
  trailChance: number; // multiplicador de chance de Rastro de quem sai (1: normal)
  // Preparo e agravos da Promessa desta partida (as bênçãos entram durante a partida)
  modifiers: RunModifiers;
  // Promessas (src/domain/expeditionPromises.ts). Nível fixo das visagens no começo do mapa,
  // ou null para acompanhar o poder de quem sai (Promessa 0). Ausente: null.
  startLevel?: number | null;
  // Segundos até o Corpo-Seco chegar. Ausente: BALANCE.expeditionBossSeconds.
  bossArrivalSeconds?: number;
  promise?: number; // Promessa da partida: decide os golpes do Corpo-Seco. Ausente: 0.
}

// Como a expedição terminou
// concluida: aguentou até o fim do tempo (bolsa com bônus); caiu: a vida zerou;
// voltou: saiu pela passagem ou pelo botão; interrompida: o jogo fechou no meio.
export type ExpeditionOutcome = 'concluida' | 'caiu' | 'voltou' | 'interrompida';

// Uma visagem no mapa. Só existe com o jogo aberto, não é salva.
export interface SceneEnemy {
  uid: number; // número único dentro da cena
  enemyId: string;
  level: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  damage: number; // dano de cada encostada na personagem
  hitCooldown: number; // segundos até poder bater de novo
  targetX: number; // ponto para onde ela passeia quando não está perseguindo
  targetY: number;
  waitSeconds: number; // tempo parada antes de voltar a passear
  slowSeconds: number; // tempo que ainda anda devagar (Assobio da Caipora)
  slowMultiplier: number; // velocidade enquanto lenta (1: normal)
  confusedSeconds: number; // tempo que ainda está sem a pista (Pés virados do Curupira)
  burnSeconds: number; // tempo que ainda queima (Rastro de fogo do Boitatá)
  burnDps: number; // dano por segundo da queimadura
  burnTickSeconds: number; // segundos até a próxima queimada
  // Jeito da visagem (src/data/enemyBehaviors.ts e src/domain/expeditionEnemies.ts)
  isBoss: boolean; // o chefe do fim da expedição (Corpo-Seco)
  behaviorCooldown: number; // segundos até poder usar o jeito de novo
  behaviorPhase: EnemyBehaviorPhase;
  phaseSeconds: number; // tempo que ainda falta na fase atual
  dashX: number; // direção da investida (tamanho 1)
  dashY: number;
  dashLeft: number; // ladrilhos que ainda faltam na investida
  // Onde a visagem que some (jeito "blink") vai reaparecer. Sorteado no começo do aviso, não muda
  // se a personagem andar. Null fora do aviso, ou no aviso sem lugar livre perto (ela fica).
  reappearAt: { x: number; y: number } | null;
  // Investida de rumo já decidido (a fila do Estouro, expeditionForestTurns.ts). Ausente ou null:
  // a investida mira onde a personagem estiver no fim do aviso.
  fixedDash?: SceneFixedDash | null;
  // Nasceu fora da tela e está chegando por uma beira (expeditionWaves.ts): tem a pista de qualquer
  // distância até chegar perto. Ausente ou false: visagem como as outras.
  isArriving?: boolean;
}

// Rumo de uma investida que não mira a personagem
export interface SceneFixedDash {
  directionX: number; // tamanho 1
  directionY: number;
  distance: number; // ladrilhos até parar, se nada a parar antes
}

// Fase do jeito de uma visagem: nada, avisando (parada antes de agir) ou investindo
export type EnemyBehaviorPhase = 'none' | 'windup' | 'dash';

/*
 * Jeito de uma visagem na expedição (src/data/enemyBehaviors.ts). Todas perseguem
 * e batem ao encostar; o jeito é o que cada uma faz a mais. Decidido em
 * 01/12/2026 (análise de 27/11/2026, opção A).
 *   - blink: some e reaparece num ponto marcado no começo do aviso, perto de onde a
 *     personagem estava.
 *   - charge: para, avisa e investe em linha reta, rápido.
 *   - mud: deixa poças de lama por onde passa; dentro delas a personagem anda devagar.
 */
export type EnemyBehaviorDef =
  | {
      kind: 'blink';
      cooldownSeconds: number;
      windupSeconds: number; // tempo sumindo antes de reaparecer
      triggerRange: number; // só some com a personagem até essa distância
      minDistance: number; // distância da personagem onde reaparece, em ladrilhos
      maxDistance: number;
    }
  | {
      kind: 'charge';
      cooldownSeconds: number;
      windupSeconds: number; // tempo parada avisando antes de investir
      triggerRange: number; // só investe com a personagem até essa distância
      speed: number; // ladrilhos por segundo na investida
      maxDistance: number; // ladrilhos da investida
    }
  | {
      kind: 'mud';
      cooldownSeconds: number; // entre uma poça e outra
      radius: number; // em ladrilhos
      durationSeconds: number;
      slowMultiplier: number; // velocidade da personagem dentro da poça
      maxPools: number; // teto de poças no mapa, de todas as visagens juntas
    };

// Uma poça de lama no mapa (jeito "mud"). Só existe com o jogo aberto.
export interface SceneMudPool {
  uid: number;
  x: number;
  y: number;
  radius: number;
  secondsLeft: number;
  slowMultiplier: number;
}

/*
 * Viradas da mata (docs/expedicao-variada.md, partes 2 e 3). Em horas marcadas a mata muda: o
 * galo canta, há um respiro e chega uma virada. Os números ficam em src/data/forestTurns.ts, as
 * fases em src/domain/expeditionForest.ts, cada virada em expeditionForestTurns.ts, a Mula em
 * expeditionMule.ts, os tocos em expeditionStumps.ts e a Botija em expeditionBotija.ts.
 *
 * Para criar uma virada nova: o id aqui, o nome em FOREST_TURNS.turns e a regra em TURN_RULES
 * (expeditionForestTurns.ts). O TypeScript acusa o que faltar.
 */
export type ForestTurnId = 'estouro' | 'cerracao' | 'atoleiro' | 'mula' | 'botija';

// none: a onda de sempre. breath: o galo cantou, nada nasce. turn: a virada está no mapa.
export type ForestPhase = 'none' | 'breath' | 'turn';

// Uma virada que pode ser sorteada
export interface ForestTurnDef {
  id: ForestTurnId;
  name: string; // o nome que a tela mostra
}

// Os números das viradas (src/data/forestTurns.ts). Tempos em segundos, distâncias em ladrilhos.
export interface ForestTurnsConfig {
  turns: ForestTurnDef[]; // as que entram no sorteio. Cada uma sai no máximo uma vez.
  startSeconds: number[]; // tempo de partida em que o galo canta, uma por virada, em ordem
  bossMarginSeconds: number; // virada a menos disto da chegada do Corpo-Seco é pulada
  breathSeconds: number; // respiro: nada nasce
  lostTrailSeconds: number; // tempo sem a pista das visagens comuns, a partir do galo
  turnSeconds: number; // duração da virada, depois do respiro
  viewWidth: number; // o que a tela mostra em volta da personagem (canvas de 960 x 576)
  viewHeight: number;
  viewMargin: number; // visagem até esta distância da borda ainda conta como vista
  minEnemies: number; // visagens que chegam, mesmo que menos tenham se recolhido
  minPlayerDistance: number; // nenhuma chega mais perto da personagem que isto
  maxPlayerDistance: number; // as que chegam espalhadas procuram lugar até esta distância
  minGap: number; // distância entre duas que chegam espalhadas
  stampede: {
    enemyId: string;
    maxLine: number; // tamanho da fila
    minLine: number; // a fila nunca sai menor que isto, se couber no lugar, nem com o mapa cheio
    windupSeconds: number; // aviso, todas juntas
    distance: number; // quanto correm, sem árvore nem água no caminho
    minRun: number; // lugar da fila com menos caminho livre que isto fica vazio
    edgeInset: number; // a fila fica a isto da borda da tela, para dentro
  };
  fog: {
    enemyId: string;
    pulses: number; // vezes que somem juntas
    firstPulseSeconds: number; // da chegada até a primeira
    pulseEverySeconds: number;
    windupSeconds: number; // tempo sumindo, com a marca no chão
    maxMarks: number; // marcas ao mesmo tempo
    markGap: number; // distância entre duas marcas
    fadeSeconds: number; // tempo que a névoa leva para fechar e para abrir
  };
  mire: {
    enemyId: string;
    maxPools: number; // teto de poças durante a virada (fora dela vale o do Assombro)
    behaviorRate: number; // ritmo das poças durante a virada (2: duas vezes mais)
    clearDirections: number; // direções, de 16, que a lama nova nunca pode fechar
    clearDistance: number; // até onde cada direção é conferida
  };
  mule: {
    passes: number; // passadas por virada, alternando o lado
    warnSeconds: number; // a faixa acesa, sem mudar de lugar
    restSeconds: number; // entre uma passada e o aviso da próxima
    speed: number; // ladrilhos por segundo
    laneWidth: number;
    bodyLength: number; // comprimento da Mula na faixa
    enemyHpFraction: number; // vida máxima que tira de cada visagem comum
    bossHpFraction: number;
    playerHpFraction: number;
    maxEscape: number; // a faixa só vale com um lugar seguro a até isto, andando
  };
  stumps: {
    minDistance: number; // da personagem, em linha reta, quando acendem
    maxDistance: number;
    maxPath: number; // andando, de ladrilho em ladrilho (contornando árvore e água)
    minAngleDegrees: number; // separação entre os dois, vista da personagem
    exitGap: number; // da beira do círculo até o meio da passagem de volta, no mínimo
    laneGap: number; // da beira do círculo até a faixa da Mula acesa, no mínimo
    pairGap: number; // entre as beiras dos dois círculos, no mínimo
    minOpenShare: number; // parte do círculo em que dá para andar, no mínimo (0 a 1)
    reach: number; // raio do círculo: a personagem enche o toco até esta distância
    holdSeconds: number; // tempo somado para pagar
    healFraction: number; // vida máxima que o toco de cura devolve
  };
  botija: {
    minDistance: number; // da personagem, em linha reta, quando aparece
    maxDistance: number;
    maxPath: number; // andando
    exitGap: number; // nunca chega mais perto da passagem de volta que isto
    speed: number; // ladrilhos por segundo, fugindo
    reach: number; // distância entre os centros para pegar
    lookAhead: number; // quanto do caminho ela confere antes de escolher para onde fugir
  };
}

// As viradas da partida. Vai na cena, nunca no salvamento.
export interface SceneForest {
  order: ForestTurnId[]; // uma por hora de startSeconds, sorteada na montagem, sem repetir
  nextTurn: number; // posição da próxima hora (as puladas também passam)
  phase: ForestPhase;
  turnId: ForestTurnId | null; // no respiro, a que vem; na virada, a que está no mapa
  secondsLeft: number; // até o fim da fase
  // Fração de vida de cada visagem que se recolheu e ainda não voltou. Quem não coube na virada
  // volta com a onda de sempre.
  retreated: number[];
  pulsesLeft: number; // Cerração: vezes que as Neblinas ainda somem juntas
  pulseTimer: number; // segundos até a próxima
  mule: SceneMule | null; // null fora da virada da Mula
  stumps: SceneStump[]; // os tocos acesos (nenhum fora da virada, na Botija e depois de pagar)
  botija: SceneBotija | null; // null fora da virada da Botija, e depois de pega
  prizes: number; // tocos pagos e Botijas pegas na partida (vai para a linha do Diário)
  // Escolhas de bênção dadas pelos prêmios (src/domain/expeditionBlessings.ts). Não mexem na barra.
  giftsWaiting: number; // as que ainda não abriram, porque havia outra escolha aberta
  isGiftOffer: boolean; // a escolha aberta agora veio de um prêmio, e não da barra
}

// O que um toco paga: cura, ou uma escolha de bênção
export type StumpPrize = 'cura' | 'bencao';

// Um toco aceso. Ficar perto enche; cheio, paga e apaga o outro.
export interface SceneStump {
  x: number;
  y: number;
  prize: StumpPrize;
  heldSeconds: number; // tempo somado com a personagem perto (sair não perde)
}

// A luz da Botija. Foge da personagem; o golpe não mira nela.
export interface SceneBotija {
  x: number;
  y: number;
  directionX: number; // para onde foge, com tamanho 1 (zero: parada num canto)
  directionY: number;
}

// A Mula sem cabeça: um perigo do mapa, não uma visagem. Ninguém bate nela.
export interface SceneMule {
  phase: 'warn' | 'pass' | 'rest'; // faixa acesa, atravessando, ou esperando a próxima
  secondsLeft: number; // de warn e de rest
  passesLeft: number; // passadas que ainda vêm depois desta
  isHorizontal: boolean; // atravessa da esquerda para a direita (ou volta); false: de cima a baixo
  direction: 1 | -1; // 1: para a direita ou para baixo
  laneCenter: number; // o meio da faixa: y na horizontal, x na vertical
  position: number; // o meio da Mula ao longo da faixa: x na horizontal, y na vertical
  hitUids: number[]; // visagens que esta passada já pegou
  hasHitPlayer: boolean; // esta passada já passou pela personagem
}

// O chefe do fim da expedição: ainda não veio, já veio (está no mapa), foi vencido
// "gone": o tempo do Duelo acabou e ele voltou para a terra
export type SceneBossState = 'waiting' | 'present' | 'defeated' | 'gone';

/*
 * O Duelo com o Corpo-Seco (docs/direcao-arte/partes/duelo.md). O galo canta, as visagens vão
 * embora, e sobram a personagem e ele. Números em src/data/duel.ts, regras em
 * src/domain/expeditionDuel.ts. Vai na cena, nunca no salvamento.
 */
export interface DuelConfig {
  hpMultiplier: number; // vezes a vida de chefe da clareira
  winBonus: number;
  roosterSeconds: number;
  fightSeconds: number;
  calmSeconds: number;
  minDistance: number;
  maxDistance: number;
  // Do centro dele até a beira da tela, no mínimo, quando ele chega (em ladrilhos)
  arrivalInset: { top: number; bottom: number; side: number };
  firstBlowSeconds: number;
  restSeconds: number;
  hurtHpFraction: number;
  hurtRestSeconds: number;
  nearRange: number;
  farRange: number;
  maxChargesInRow: number;
  // "damage" é parte da vida máxima de quem está em campo
  charge: { damage: number; lockSeconds: number; maxLead: number };
  sweep: { fromPromise: number; radius: number; warnSeconds: number; damage: number };
  arc: {
    fromPromise: number;
    marks: number;
    spreadDegrees: number;
    warnSeconds: number;
    minDistance: number;
    maxDistance: number;
    startSeconds: number;
    escapeSeconds: number;
  };
  roots: {
    fromPromise: number; // da Promessa 1 em diante
    marks: number; // marcas por golpe
    everySeconds: number; // entre uma marca e outra
    warnSeconds: number; // de cada marca
    radius: number;
    damage: number; // por marca que acerta
    maxHits: number; // marcas que podem acertar no mesmo golpe
  };
  // damageTaken: vezes o dano enquanto tonto. minRun: ladrilhos de corrida antes da árvore.
  stun: { seconds: number; damageTaken: number; minRun: number };
  backShot: { turnPerSecond: number; maxDistance: number };
  specialShare: number;
}

// arc: as raízes que acendem por fora da varrida
export type DuelBlow = 'charge' | 'sweep' | 'arc' | 'roots';

// rooster: o galo cantou e as visagens vão embora. fight: só ela e ele. calm: silêncio.
// over: a mata voltou.
export type DuelPhase = 'rooster' | 'fight' | 'calm' | 'over';

// Uma visagem que foi embora. Se ele não cair, volta com a mesma vida.
export interface FledEnemy {
  enemyId: string;
  level: number;
  hpFraction: number;
}

// Um aviso no chão: a roda da varrida, ou uma marca das raízes
export interface DuelMark {
  x: number;
  y: number;
  secondsLeft: number; // até pegar quem estiver em cima
  isArc?: boolean; // raiz que acendeu com a varrida. Ausente: não.
}

export interface SceneDuel {
  phase: DuelPhase;
  secondsLeft: number; // até o fim da fase
  // De que lado ele vem, sorteado no galo: 1, da direita; -1, da esquerda. Se na hora não couber,
  // vem do outro, e aqui fica o lado de verdade.
  side: 1 | -1;
  fled: FledEnemy[];
  restSeconds: number; // descanso que falta até o próximo golpe dele
  chargesInRow: number;
  isChargeLocked: boolean; // a linha da investida travou: ele corre por ela, ande quem andar
  sweep: DuelMark | null; // a roda acesa, com ele parado no meio
  roots: DuelMark[]; // marcas acesas
  rootsToCome: number; // marcas do golpe que ainda vão acender
  nextRootSeconds: number;
  rootHits: number; // marcas deste golpe que já acertaram
  stunnedSeconds: number; // tonto
  playerX: number; // onde a personagem estava no passo anterior, para saber para onde ela anda
  playerY: number;
  blows: Record<DuelBlow, { made: number; hit: number }>; // quantos deu e quantos acertaram
}

// Um efeito de golpe especial (src/data/specials.ts). Quem aplica é expeditionSpecials.ts.
export type SpecialEffect =
  | {
      kind: 'projectile'; // projétil que atravessa todas as visagens no caminho
      damageMultiplier: number; // vezes o dano do golpe comum
      burnDpsMultiplier: number; // queimadura por segundo, vezes o dano do golpe comum (0: nenhuma)
      burnSeconds: number;
    }
  | {
      kind: 'push'; // empurra as visagens em volta e tira vida
      radius: number; // ladrilhos
      distance: number; // ladrilhos empurrados
      damageMultiplier: number;
    }
  | { kind: 'invulnerable'; seconds: number } // nenhuma encostada tira vida
  | { kind: 'confuse'; radius: number; seconds: number } // visagens perdem a pista e passeiam
  | { kind: 'slow'; radius: number; seconds: number; speedMultiplier: number }
  | { kind: 'heal'; fraction: number } // recupera parte da vida máxima
  | { kind: 'footprint' }; // surge uma pegada (de pacto, ou de laço depois dos pactos)

// O golpe especial de um encantado (src/data/specials.ts)
export interface SpecialDef {
  encantadoId: string;
  name: string;
  description: string;
  cooldownSeconds: number;
  effects: SpecialEffect[];
}

// Tudo que está acontecendo no mapa agora. Só existe com o jogo aberto, não é salvo.
// Contadores da partida, contados pelo próprio motor (Fatia 6). Jogo e robô gravam os mesmos
// números no Diário, sem o robô contar por fora.
export interface SceneStats {
  hitsTaken: number; // golpes levados, de visagem ou da Mula (a conta dos eventos "hurt")
  swaps: number; // trocas pedidas e feitas (quem entra quando alguém cai não conta)
  specials: number; // golpes especiais soltos (o pedido na recarga não conta)
}

export interface ExpeditionScene {
  mapId: string;
  baseLevel: number; // nível de partida de quem saiu, fixo na expedição (expeditionScaling.ts)
  // Nível fixo das visagens no começo do mapa (Promessa 1 em diante), ou null para o nível
  // acompanhar o poder de quem saiu (Promessa 0). A encostada mede a partir de baseLevel.
  fixedStartLevel: number | null;
  bossArrivalSeconds: number; // segundos até o Corpo-Seco chegar (mais cedo nas Promessas altas)
  elapsedSeconds: number; // tempo de expedição até agora
  playerX: number;
  playerY: number;
  playerHp: number;
  playerMaxHp: number;
  hurtSeconds: number; // tempo que a personagem ainda pisca depois de levar um golpe
  invulnerableSeconds: number; // tempo em que nenhuma encostada tira vida (Redemoinho do Saci)
  attackProgress: number; // de 0 a 1. Em 1, o golpe sai assim que houver visagem por perto.
  specialCooldown: number; // segundos até o golpe especial ficar pronto
  specialCooldownTotal: number; // recarga inteira do golpe de quem está em campo (para a barra)
  facingX: number; // direção para onde a personagem olha (a última em que andou)
  facingY: number;
  enemies: SceneEnemy[];
  projectiles: SceneProjectile[];
  spawnTimer: number; // segundos até a próxima visagem entrar no mapa
  nextEnemyUid: number;
  nextProjectileUid: number;
  footprints: SceneFootprint[];
  trailTargets: TrailTarget[]; // "remaining" desce a cada pegada que surge
  bondFootprints: boolean; // sem pegada de pacto a surgir, surgem pegadas de laço
  footprintTimer: number; // segundos até a próxima pegada surgir
  footprintIntervalSeconds: number; // intervalo entre pegadas, já com a chance de Rastro
  nextFootprintUid: number;
  baseModifiers: RunModifiers; // o que o preparo mudou. Fixo do começo ao fim.
  modifiers: RunModifiers; // preparo vezes bênçãos. Muda a cada bênção escolhida.
  // Bênçãos (src/domain/expeditionBlessings.ts)
  blessings: Record<string, number>; // bênçãos escolhidas: id -> vezes
  blessingKills: number; // visagens derrotadas que contam para a barra de bênção
  blessingsTaken: number; // bênçãos já escolhidas (decide quantas visagens pede a próxima)
  // Escolha aberta: ids das bênçãos sorteadas. Enquanto não for null, a cena não anda.
  blessingOffer: string[] | null;
  // Jeitos das visagens e chefe (src/domain/expeditionEnemies.ts)
  mudPools: SceneMudPool[];
  nextMudUid: number;
  bossState: SceneBossState;
  // O Duelo (src/domain/expeditionDuel.ts). Null ou ausente: o galo dele ainda não cantou.
  duel?: SceneDuel | null;
  promise?: number; // Promessa da partida. Ausente: 0.
  forest: SceneForest; // viradas da mata (src/domain/expeditionForest.ts)
  // Revezamento (src/domain/expeditionTeam.ts). Os campos player* e special* acima são os de
  // quem está em campo. Fora de advanceScene, team[activeIndex] está sempre em dia com eles.
  team: SceneTeamMember[]; // quem saiu, na ordem das teclas 1, 2 e 3
  activeIndex: number; // quem está em campo agora
  swapCooldown: number; // segundos até poder trocar de novo
  contactBaseHp: number; // vida usada no dano da encostada: média da vida de quem saiu × fator do time
  stats: SceneStats; // o que a partida contou até agora (vai para a linha do Diário na volta)
}

// Um encantado que saiu na expedição, em campo ou esperando a vez
export interface SceneTeamMember {
  encantadoId: string;
  hp: number;
  maxHp: number;
  specialCooldown: number; // a recarga anda também fora de campo
  specialCooldownTotal: number;
  isDown: boolean; // caiu: fica fora até o fim da expedição
}

// Um projétil voando pelo mapa. Só existe com o jogo aberto, não é salvo.
export interface SceneProjectile {
  uid: number;
  isSpecial: boolean; // o especial atravessa as visagens; o comum, só extraTargets a mais
  x: number;
  y: number;
  directionX: number; // direção de voo, com tamanho 1
  directionY: number;
  speed: number; // ladrilhos por segundo
  remainingDistance: number; // quanto ainda anda antes de sumir
  damage: number;
  isCrit: boolean;
  hitEnemyUids: number[]; // visagens que este projétil já acertou (para o especial)
  burnDps: number; // queimadura que deixa em quem acerta (0: nenhuma)
  burnSeconds: number;
  ownerId: string; // encantado que atirou
  extraTargets: number; // visagens a mais que o comum atravessa (0: para na primeira)
  isExtra: boolean; // o golpe a mais do jeito dele (o de trás do Curupira): não dá outro extra
  // Radianos por segundo que ele vira na direção do Corpo-Seco (o de trás do Curupira, no Duelo).
  // Ausente: voa reto.
  turnToBoss?: number;
}

/*
 * O jeito do golpe comum de cada encantado na expedição (docs/expedicao-variada.md, parte 4;
 * src/data/attacks.ts). O alvo leva sempre o golpe inteiro; o que o jeito acerta a mais vale
 * extraShare de um golpe. Quem aplica é src/domain/expeditionAttacks.ts.
 *   - pierce: atravessa até extraTargets visagens a mais, em linha.
 *   - back: sai outro projétil para trás de quem anda (o contrário de facingX e facingY).
 *   - splash: espirra em quem está a até radius do alvo e deixa todos lentos por pouco tempo.
 *   - bounce: pula para a visagem mais perto do alvo, a até range.
 *   - burn: deixa o alvo queimando; a queimadura inteira soma extraShare de um golpe.
 */
export type AttackStyleEffect =
  | { kind: 'pierce'; extraTargets: number }
  | { kind: 'back' }
  | { kind: 'splash'; radius: number; slowSeconds: number; slowMultiplier: number }
  | { kind: 'bounce'; range: number }
  | { kind: 'burn'; seconds: number };

export interface AttackStyleDef {
  encantadoId: string;
  name: string; // nome curto, para a tela
  description: string; // uma frase, para a tela
  effect: AttackStyleEffect;
}

export interface AttacksConfig {
  extraShare: number; // quanto de um golpe vale o que o jeito acerta a mais (0 a 1)
  styles: AttackStyleDef[]; // um por encantado. Sem entrada: o golpe simples de sempre.
}

// O que a pessoa está fazendo: direção (cada eixo de -1 a 1), se pediu o golpe especial e
// se pediu para trocar quem está em campo (posição em team, ou null/ausente para não trocar)
export interface ExpeditionInput {
  moveX: number;
  moveY: number;
  useSpecial: boolean;
  swapTo?: number | null;
}

// Quem anda e bate no mapa, com os números já calculados
export interface ExpeditionFighter {
  encantadoId: string;
  damage: number; // dano de um golpe, antes do crítico
  // Quanto o golpe da comitiva vale contra o Corpo-Seco (Modifiers.bossDamage: dom, amuletos,
  // Juazeiro, sinergia e laço). É da comitiva inteira, igual para todos. Ausente: 1.
  bossDamage?: number;
  attackInterval: number; // segundos entre dois golpes
  critChance: number; // de 0 a 1
  maxHp: number;
}

// Uma visagem derrotada, do jeito que as recompensas precisam saber
export interface MapKill {
  enemyId: string;
  stage: number; // nível da visagem, que faz o papel do estágio nas fórmulas
  zoneId: string;
}

// Eventos do mapa, para a tela desenhar números e efeitos no lugar certo
export type SceneEvent =
  // isExtra: dano do que o jeito do golpe acerta a mais. A tela não escreve o número dele.
  | { type: 'hit'; x: number; y: number; damage: number; isCrit: boolean; isExtra?: true }
  | { type: 'defeat'; x: number; y: number; enemyId: string }
  | { type: 'hurt'; x: number; y: number; damage: number }
  | { type: 'trail'; x: number; y: number; encantadoId: string }
  | { type: 'bond'; x: number; y: number; encantadoId: string } // Rastro de laço de quem pegou
  | { type: 'special'; x: number; y: number; encantadoId: string; radius: number }
  | { type: 'heal'; x: number; y: number; amount: number }
  | { type: 'swap'; x: number; y: number; encantadoId: string } // entrou em campo
  | { type: 'fall'; x: number; y: number; encantadoId: string } // caiu e saiu de campo
  | { type: 'warn'; x: number; y: number } // uma visagem avisa que vai agir (investir, sumir)
  | { type: 'boss'; x: number; y: number; enemyId: string } // o chefe chegou
  | { type: 'rooster'; x: number; y: number } // o galo canta: começa o respiro
  // A virada chega. "name" é o nome dela, pronto para mostrar.
  | { type: 'forestTurn'; x: number; y: number; turnId: ForestTurnId; name: string }
  | { type: 'muleWarn'; x: number; y: number } // a faixa da Mula acende
  | { type: 'mulePass'; x: number; y: number } // a Mula começa a atravessar
  // Tocos: um evento por toco que acende. Pago, só o que pagou avisa; o outro apaga calado. No fim
  // da virada sem ninguém pagar, cada um avisa que apagou.
  | { type: 'stumpLit'; x: number; y: number; prize: StumpPrize }
  | { type: 'stumpPaid'; x: number; y: number; prize: StumpPrize }
  | { type: 'stumpFaded'; x: number; y: number; prize: StumpPrize }
  | { type: 'botijaCaught'; x: number; y: number } // encostou na luz
  | { type: 'botijaLost'; x: number; y: number } // a virada acabou e a luz apagou
  // Jeito do golpe de cada encantado (src/domain/expeditionAttacks.ts). O dano de cada visagem sai
  // nos eventos "hit"; estes só dizem o que desenhar. "encantadoId" é quem bateu.
  | { type: 'splash'; x: number; y: number; radius: number; encantadoId: string } // Iara
  // Caipora: o golpe pula do ponto (x, y) para (toX, toY)
  | { type: 'bounce'; x: number; y: number; toX: number; toY: number; encantadoId: string }
  | { type: 'ignite'; x: number; y: number; encantadoId: string } // Boitatá: começa a queimar
  | { type: 'bossDefeated'; x: number; y: number; enemyId: string };

// O que um passo da cena devolve. "outcome" vem preenchido quando a expedição acabou.
export interface SceneStepResult {
  scene: ExpeditionScene;
  kills: MapKill[];
  trails: string[]; // encantado de cada pegada de pacto pega no passo (um Rastro cada)
  bonds: string[]; // quem estava em campo em cada pegada de laço pega no passo
  events: SceneEvent[];
  outcome: ExpeditionOutcome | null;
}

// Relatório da volta: como terminou, quanto durou e o que a bolsa rendeu
export interface ExpeditionReport {
  outcome: ExpeditionOutcome;
  mapId: string;
  seconds: number;
  kills: number; // visagens na bolsa
  bonusKills: number; // visagens extras do bônus de quem aguentou até o fim
  preparationId: string | null; // preparo usado nesta expedição
  team: string[]; // quem saiu
  fallen: string[]; // quem caiu no caminho (todos, quando a expedição termina em "caiu")
  blessings: Record<string, number>; // bênçãos que a comitiva levou: id -> vezes
  bonds: Record<string, number>; // Rastros de laço entregues, por encantado
  bossDefeated: boolean; // o Corpo-Seco do fim da expedição foi vencido
  promise: number; // Promessa da expedição
  promiseFulfilled: boolean; // a Promessa foi cumprida (o Corpo-Seco caiu): bônus de saque
  rootsEarned: number; // Raízes guardadas em expeditionRoots nesta volta (até 2 casas decimais)
  promiseRecord: number; // recorde do mapa depois da volta (-1: nenhuma Promessa cumprida)
  bossGold: number; // Patacas que vieram do chefe (já com o bônus, sem a garantia)
  summary: SimulationSummary; // tudo o que rendeu, já com a garantia
  clearingGold: number; // Patacas que a clareira teria rendido no mesmo tempo
  clearingXp: number; // XP que a clareira teria rendido no mesmo tempo
  guaranteeGold: number; // Patacas pagas pela garantia (zero se a bolsa já passou)
  guaranteeXp: number; // XP pago pela garantia
}

/*
 * Uma linha do Diário de Expedições (src/domain/expeditionLog.ts). Cada
 * expedição que termina, por qualquer desfecho, vira uma linha. Serve para a
 * pessoa rever as partidas e para calibrar o jogo (exportar em CSV ou JSON).
 * O robô de testes (tools/robo) grava no mesmo formato, com source "robo".
 * Decidido em 02/12/2026: "quanto a clareira teria rendido" mede o custo de
 * oportunidade de sair, já que a clareira para durante a expedição.
 */
export type ExpeditionLogSource = 'jogo' | 'robo';

export interface ExpeditionLogEntry {
  id: number; // número da expedição no diário: 1, 2, 3... (não repete)
  endedAt: number; // instante da volta, em ms
  source: ExpeditionLogSource; // quem jogou: a pessoa ou o robô
  label: string | null; // rótulo livre (o perfil do robô). Null nas partidas da pessoa.
  edition: number; // edição do folheto na volta (sobe a cada Rebrota)
  mapId: string;
  team: string[]; // quem saiu, na ordem do revezamento
  preparationId: string | null;
  seconds: number; // tempo de expedição, sem as pausas
  outcome: ExpeditionOutcome;
  kills: number; // visagens na bolsa, sem o bônus de quem aguentou até o fim
  bonusKills: number;
  killsByEnemy: Record<string, number>; // visagens da bolsa por tipo (o chefe entra aqui)
  blessings: Record<string, number>; // bênçãos que a comitiva levou: id -> vezes
  bossReached: boolean; // o chefe do fim chegou ao mapa
  bossDefeated: boolean;
  promise: number; // Promessa da expedição (0 nas linhas de antes das Promessas)
  promiseFulfilled: boolean; // a Promessa foi cumprida (o Corpo-Seco caiu)
  // Raízes guardadas para a próxima Rebrota nesta expedição (até 2 casas decimais)
  rootsEarned: number;
  // Recorde de Promessa do mapa logo depois da volta (-1: nenhuma cumprida). Null nas linhas
  // gravadas antes deste campo existir.
  promiseRecord: number | null;
  // Patacas que vieram do chefe (já com o bônus da Promessa, sem a garantia). Dividido por
  // "gold" dá a parte do chefe na bolsa. Null nas linhas gravadas antes deste campo existir.
  bossGold: number | null;
  fallen: string[]; // quem caiu no caminho
  gold: number; // Patacas entregues, já com a garantia
  xp: number; // XP entregue a cada um, já com a garantia
  trails: Record<string, number>; // Rastros de pacto entregues, por encantado
  bonds: Record<string, number>; // Rastros de laço entregues, por encantado
  items: Record<string, number>; // Oferendas entregues
  amuletsFound: number;
  clearingGold: number; // Patacas que a clareira teria rendido no mesmo tempo
  clearingXp: number;
  guaranteeGold: number; // Patacas pagas pela garantia (maior que zero: a garantia pagou)
  guaranteeXp: number;
  // Campos da versão 3 do Diário (Fatia 6, 07/12/2026). Null nas linhas gravadas antes deles e
  // quando não se sabe (expedição fechada sem cena, depois de recarregar a página no meio).
  startLevel: number | null; // nível de partida de quem saiu (pelo dano)
  enemyLevel: number | null; // nível das visagens no começo do mapa (fixo a partir da Promessa 1)
  hitsTaken: number | null; // encostadas levadas
  swaps: number | null; // trocas pedidas e feitas
  specials: number | null; // golpes especiais soltos
  pauses: number | null; // vezes que a expedição pausou (aba escondida, outra janela, tecla P)
  // Tempo de jogo na volta (stats.playTimeSeconds): o da clareira, com a ausência. O tempo de
  // cada expedição fica em "seconds".
  playSeconds: number | null;
  tuned: boolean | null; // havia ajuste de teste ativo (painel "Ajustes") durante a partida
  gameVersion: string | null; // versão do jogo que gravou a linha
  // Prêmios da mata pegos: tocos pagos e Botijas (24/12/2026). Opcional: linha gravada antes dele,
  // ou de expedição fechada sem cena, fica sem o campo e continua valendo.
  prizes?: number;
}
