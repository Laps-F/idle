/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/tuning.ts
 * O que faz: os ajustes de teste. Reúne num lugar só todos os números de
 * balanceamento que dá para mudar com o jogo aberto (constantes de
 * src/data/balance.ts, encantados, visagens, quedas, mapas, preparos,
 * bênçãos, viradas da mata, jeito do golpe de cada encantado, melhorias e zonas),
 * troca o valor na hora, lembra das mudanças no localStorage e desfaz tudo quando pedido. É o que
 * o painel "Ajustes" mostra.
 *
 * Atenção, exceção à regra "dados não mudam": para os ajustes valerem em todo
 * o jogo sem passar um parâmetro novo por todas as funções, este arquivo
 * troca os números direto nos objetos de src/data. Só este arquivo faz isso,
 * e só a pedido da pessoa. O valor original de cada campo fica guardado
 * (TuningField.defaultValue) e "Desfazer tudo" volta tudo ao que está no código.
 *
 * As mudanças valem para o que for calculado depois: visagens que nascem,
 * próximo golpe, próxima expedição. O que já existe (uma visagem com a vida
 * já sorteada, a vida da expedição em andamento) fica como estava.
 *
 * Para um ajuste virar permanente, copie a lista do painel ("Copiar
 * mudanças") e troque o valor no arquivo de src/data indicado.
 *
 * Fora da vista (Fatia 6, 07/12/2026): o painel só aparece com "?ajustes" no
 * endereço (isTuningEnabled), e só então as mudanças guardadas valem. Sem
 * "?ajustes", o jogo roda com os números do código, mesmo com mudanças guardadas
 * no localStorage (elas voltam na próxima visita com "?ajustes"). Cada partida
 * guarda no Diário se havia ajuste ativo (startTuningWatch e wasTuned), para a
 * linha não entrar na comparação com o robô.
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Campos de src/data/balance.ts
 *   3. Campos dos outros dados (encantados, visagens, mapas, melhorias, zonas)
 *   4. Consultar e mudar
 *   5. Guardar no localStorage
 *   6. "?ajustes" e ajuste ativo numa partida
 */

import {
  ATTACKS,
  BALANCE,
  BLESSINGS,
  DUEL,
  ENCANTADOS,
  ENEMY_BEHAVIORS,
  ENEMIES,
  EXPEDITION_LOOT,
  EXPEDITION_MAPS,
  EXPEDITION_PREPARATIONS,
  FOREST_TURNS,
  PROMISES,
  UPGRADES,
  ZONES,
} from '../data';
import type { RunModifiers } from '../domain/types';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

// Chave do localStorage onde as mudanças ficam guardadas (separada do salvamento do jogo)
export const TUNING_STORAGE_KEY = 'encantados-ajustes';

// Como um campo aparece e quais valores aceita
interface FieldSpec {
  group: string;
  label: string;
  step: number; // passo das setinhas do campo
  min?: number; // menor valor aceito. Padrão: 0.
  isInteger?: boolean; // arredonda para inteiro
}

// Um número ajustável, com o caminho para ler e escrever o valor de verdade
interface TuningField extends FieldSpec {
  id: string; // identificador estável, usado no localStorage (ex.: "balance.enemyBaseHp")
  source: string; // onde mudar de vez no código (ex.: "src/data/balance.ts, enemyBaseHp")
  defaultValue: number; // valor que está no código
  read: () => number;
  write: (value: number) => void;
}

// O que o painel recebe de cada campo
export interface TuningFieldView {
  id: string;
  group: string;
  label: string;
  source: string;
  step: number;
  min: number;
  value: number;
  defaultValue: number;
  isChanged: boolean;
}

// Constantes técnicas que não fazem sentido mexer pelo painel (laço, gravação, versão)
const TECHNICAL_BALANCE_KEYS = [
  'saveVersion',
  'saveIntervalMs',
  'tickIntervalMs',
  'maxSecondsWithEvents',
  'expeditionTickIntervalMs',
  'sceneMaxStepSeconds',
  'expeditionLogMaxEntries',
] as const;

type BalanceKey = keyof typeof BALANCE;
type TunableBalanceKey = Exclude<BalanceKey, (typeof TECHNICAL_BALANCE_KEYS)[number]>;

// Nomes dos grupos, na ordem em que aparecem no painel
const GROUP = {
  expedition: 'Expedição: geral',
  player: 'Expedição: personagem',
  projectiles: 'Expedição: projéteis',
  sceneEnemies: 'Expedição: visagens',
  waves: 'Expedição: ondas',
  forest: 'Expedição: viradas da mata',
  maps: 'Expedição: mapas',
  expeditionLoot: 'Expedição: saque de cada mapa',
  footprints: 'Expedição: pegadas de Rastro',
  preparations: 'Expedição: preparos com Oferendas',
  attacks: 'Expedição: jeito do golpe comum',
  blessings: 'Expedição: bênçãos',
  promises: 'Expedição: Promessas',
  behaviors: 'Expedição: jeito das visagens',
  boss: 'Expedição: chefe do fim',
  duel: 'Expedição: Duelo com o Corpo-Seco',
  enemies: 'Visagens: vida e recompensas (clareira e expedição)',
  enemyTypes: 'Visagens: cada tipo',
  drops: 'Quedas de Oferendas',
  encantados: 'Encantados: progressão',
  encantadoTypes: 'Encantados: cada um',
  zones: 'Clareira: zonas e chefes',
  upgrades: 'Melhorias',
  offline: 'Ausência',
  amulets: 'Amuletos',
  rebrota: 'Rebrota',
  clock: 'Relógio do sertão',
} as const;

const DEFAULT_MIN = 0;


// =============================================================================
// =============================================================================
// C A M P O S   D E   S R C / D A T A / B A L A N C E . T S

// Um campo para cada constante. O "satisfies" faz o TypeScript acusar constante sem campo.
const BALANCE_FIELDS = {
  expeditionDurationSeconds: {
    group: GROUP.expedition,
    label: 'Tempo da expedição (segundos)',
    step: 10,
    min: 1,
  },
  expeditionCompletionBonus: {
    group: GROUP.expedition,
    label: 'Bônus de quem aguenta até o fim (0,5 = +50% na bolsa)',
    step: 0.05,
  },
  expeditionTeamLootBonus: {
    group: GROUP.expedition,
    label: 'Saque a mais por encantado a mais que saiu (0,5 = +50%)',
    step: 0.05,
  },
  expeditionWaveLootLevelShare: {
    group: GROUP.expedition,
    label: 'Parte dos níveis das ondas que conta no saque (1 = todos)',
    step: 0.05,
  },
  expeditionLootVolumeKills: {
    group: GROUP.expedition,
    label: 'Visagem da bolsa que já rende só a metade (0 = sem regra de volume)',
    step: 5,
  },
  expeditionHitsPerEnemy: {
    group: GROUP.expedition,
    label: 'Golpes que uma visagem aguenta no nível de partida',
    step: 0.5,
    min: 0.5,
  },

  playerBaseHp: { group: GROUP.player, label: 'Vida base no nível 1', step: 10, min: 1 },
  playerHpPerLevel: {
    group: GROUP.player,
    label: 'Ganho de vida por nível (0,1 = +10% da base)',
    step: 0.01,
  },
  playerSpeed: { group: GROUP.player, label: 'Velocidade (ladrilhos por segundo)', step: 0.1 },
  swapCooldownSeconds: {
    group: GROUP.player,
    label: 'Recarga da troca de quem está em campo (s)',
    step: 0.5,
  },
  fallInvulnerableSeconds: {
    group: GROUP.player,
    label: 'Tempo sem levar golpe de quem entra no lugar de quem caiu (s)',
    step: 0.25,
  },
  attackRange: { group: GROUP.player, label: 'Alcance do golpe comum (ladrilhos)', step: 0.1 },
  bodyRadius: {
    group: GROUP.player,
    label: 'Metade da largura do corpo (personagem e visagens)',
    step: 0.05,
    min: 0.05,
  },
  hurtFlashSeconds: { group: GROUP.player, label: 'Tempo piscando ao apanhar (s)', step: 0.05 },
  specialDamageMultiplier: {
    group: GROUP.player,
    label: 'Força do golpe especial padrão (sem golpe nos dados)',
    step: 0.5,
  },
  specialCooldownSeconds: {
    group: GROUP.player,
    label: 'Recarga do golpe especial padrão (s)',
    step: 0.5,
  },

  projectileSpeed: { group: GROUP.projectiles, label: 'Velocidade do comum', step: 0.5, min: 0.1 },
  projectileMaxDistance: {
    group: GROUP.projectiles,
    label: 'Distância máxima do comum',
    step: 0.5,
  },
  specialProjectileSpeed: {
    group: GROUP.projectiles,
    label: 'Velocidade do especial',
    step: 0.5,
    min: 0.1,
  },
  specialProjectileMaxDistance: {
    group: GROUP.projectiles,
    label: 'Distância máxima do especial',
    step: 0.5,
  },
  projectileRadius: {
    group: GROUP.projectiles,
    label: 'Metade da largura do projétil',
    step: 0.05,
  },

  clearingTrailMultiplier: {
    group: GROUP.footprints,
    label: 'Rastros na clareira e na ausência (0,1 = 10% da chance da zona)',
    step: 0.05,
  },
  footprintSpawnSeconds: {
    group: GROUP.footprints,
    label: 'Segundos entre pegadas no mapa',
    step: 1,
    min: 1,
  },
  footprintMaxOnMap: {
    group: GROUP.footprints,
    label: 'Pegadas no chão ao mesmo tempo',
    step: 1,
    isInteger: true,
  },
  footprintDropChance: {
    group: GROUP.footprints,
    label: 'Chance de a visagem derrotada deixar pegada (0 a 1)',
    step: 0.01,
  },
  footprintPickupRange: {
    group: GROUP.footprints,
    label: 'Distância para pegar a pegada',
    step: 0.1,
  },
  footprintMinSpawnDistance: {
    group: GROUP.footprints,
    label: 'Distância mínima da personagem para a pegada surgir',
    step: 0.5,
  },
  enemyContactHpFraction: {
    group: GROUP.sceneEnemies,
    label: 'Encostada no nível de partida (0,03 = 3% da vida máxima)',
    step: 0.005,
  },
  enemyContactGrowth: {
    group: GROUP.sceneEnemies,
    label: 'Crescimento da encostada por nível acima da partida (×)',
    step: 0.01,
  },
  enemyContactTeamBonus: {
    group: GROUP.sceneEnemies,
    label: 'Encostada a mais por encantado a mais que saiu (0,25 = +25%)',
    step: 0.05,
  },
  enemyHitCooldownSeconds: {
    group: GROUP.sceneEnemies,
    label: 'Tempo entre duas batidas da mesma visagem (s)',
    step: 0.1,
  },
  enemyChaseSpeed: { group: GROUP.sceneEnemies, label: 'Velocidade perseguindo', step: 0.1 },
  enemyWanderSpeed: { group: GROUP.sceneEnemies, label: 'Velocidade passeando', step: 0.1 },
  enemyAggroRange: {
    group: GROUP.sceneEnemies,
    label: 'Distância em que começam a perseguir, no começo da partida',
    step: 0.5,
  },
  enemyAggroRangePerMinute: {
    group: GROUP.sceneEnemies,
    label: 'Quanto essa distância cresce por minuto de partida',
    step: 0.5,
  },
  enemyContactRange: {
    group: GROUP.sceneEnemies,
    label: 'Distância em que encostam e batem',
    step: 0.05,
  },
  enemyPushGap: {
    group: GROUP.sceneEnemies,
    label: 'Distância mínima entre duas visagens (0 = não se empurram)',
    step: 0.1,
  },
  enemyPushBossGap: {
    group: GROUP.sceneEnemies,
    label: 'Distância mínima entre uma visagem e o Corpo-Seco',
    step: 0.1,
  },
  enemyPushSpeed: {
    group: GROUP.sceneEnemies,
    label: 'Velocidade máxima do empurrão',
    step: 0.5,
  },
  enemyWanderRadius: { group: GROUP.sceneEnemies, label: 'Raio do passeio', step: 0.5 },
  enemyWaitSecondsMin: {
    group: GROUP.sceneEnemies,
    label: 'Parada mínima no passeio (s)',
    step: 0.5,
  },
  enemyWaitSecondsMax: {
    group: GROUP.sceneEnemies,
    label: 'Parada máxima no passeio (s)',
    step: 0.5,
  },
  enemyMinSpawnDistance: {
    group: GROUP.sceneEnemies,
    label: 'Distância mínima da personagem ao nascer',
    step: 0.5,
  },

  expeditionBossSeconds: {
    group: GROUP.boss,
    label: 'Segundos até o chefe chegar',
    step: 10,
    min: 0,
  },
  expeditionBossContactMultiplier: {
    group: GROUP.boss,
    label: 'Encostada do chefe (vezes a de uma visagem)',
    step: 0.1,
    min: 0,
  },
  expeditionBossSpeedMultiplier: {
    group: GROUP.boss,
    label: 'Velocidade do chefe (vezes a das visagens)',
    step: 0.05,
    min: 0,
  },

  waveStartEnemies: {
    group: GROUP.waves,
    label: 'Visagens no mapa ao partir',
    step: 1,
    isInteger: true,
  },
  waveMaxEnemiesStart: {
    group: GROUP.waves,
    label: 'Teto de visagens no começo',
    step: 1,
    isInteger: true,
  },
  waveMaxEnemiesPerMinute: { group: GROUP.waves, label: 'Aumento do teto por minuto', step: 1 },
  waveSpawnSecondsStart: {
    group: GROUP.waves,
    label: 'Segundos entre visagens novas no começo',
    step: 0.1,
    min: 0.1,
  },
  waveSpawnSecondsMin: {
    group: GROUP.waves,
    label: 'Menor intervalo entre visagens novas (s)',
    step: 0.1,
    min: 0.1,
  },
  waveSpawnSpeedupPerMinute: {
    group: GROUP.waves,
    label: 'Quanto o intervalo encurta por minuto (s)',
    step: 0.1,
  },
  waveMinOnScreenStart: {
    group: GROUP.waves,
    label: 'Visagens à vista, no mínimo, no começo (0 = sem mínimo)',
    step: 1,
  },
  waveMinOnScreenPerMinute: {
    group: GROUP.waves,
    label: 'Aumento desse mínimo por minuto',
    step: 0.5,
  },
  waveThinSpawnSeconds: {
    group: GROUP.waves,
    label: 'Segundos entre visagens novas com a tela abaixo do mínimo',
    step: 0.1,
    min: 0.1,
  },
  waveEdgeDepth: {
    group: GROUP.waves,
    label: 'Até quantos ladrilhos fora da tela elas nascem nesse caso',
    step: 0.5,
    min: 0.5,
  },
  waveAheadChance: {
    group: GROUP.waves,
    label: 'Chance de virem do lado para onde a pessoa anda (0 a 1)',
    step: 0.1,
  },
  waveLevelUpSeconds: {
    group: GROUP.waves,
    label: 'Segundos para as visagens novas subirem um nível',
    step: 5,
    min: 1,
  },

  blessingKillsFirst: {
    group: GROUP.blessings,
    label: 'Visagens para a primeira bênção',
    step: 1,
    min: 1,
    isInteger: true,
  },
  blessingKillsStep: {
    group: GROUP.blessings,
    label: 'Visagens a mais que cada bênção seguinte pede',
    step: 1,
    isInteger: true,
  },
  blessingOptions: {
    group: GROUP.blessings,
    label: 'Bênçãos oferecidas em cada escolha',
    step: 1,
    min: 1,
    isInteger: true,
  },

  enemyBaseHp: { group: GROUP.enemies, label: 'Vida base da visagem no nível 1', step: 1, min: 1 },
  enemyHpGrowth: { group: GROUP.enemies, label: 'Crescimento da vida por nível (×)', step: 0.01 },
  bossHpMultiplier: { group: GROUP.enemies, label: 'Vida do chefe (vezes a visagem)', step: 0.5 },
  goldBase: { group: GROUP.enemies, label: 'Patacas por visagem no nível 1', step: 0.5 },
  goldGrowth: { group: GROUP.enemies, label: 'Crescimento das Patacas por nível (×)', step: 0.01 },
  bossGoldMultiplier: { group: GROUP.enemies, label: 'Patacas do chefe (vezes)', step: 0.5 },
  xpBase: { group: GROUP.enemies, label: 'XP por visagem no nível 1', step: 0.5 },
  xpGrowth: { group: GROUP.enemies, label: 'Crescimento do XP por nível (×)', step: 0.01 },
  bossXpMultiplier: { group: GROUP.enemies, label: 'XP do chefe (vezes)', step: 0.5 },

  xpToLevelBase: { group: GROUP.encantados, label: 'XP para subir do nível 1', step: 1, min: 1 },
  xpToLevelExponent: {
    group: GROUP.encantados,
    label: 'Expoente do XP por nível (mais alto: sobe mais devagar)',
    step: 0.05,
  },
  damagePerLevel: {
    group: GROUP.encantados,
    label: 'Ganho de dano por nível (0,1 = +10% do ataque base)',
    step: 0.01,
  },
  baseCritChance: { group: GROUP.encantados, label: 'Chance de crítico (0 a 1)', step: 0.01 },
  critMultiplier: { group: GROUP.encantados, label: 'Dano do crítico (vezes)', step: 0.1 },
  maxPartySize: {
    group: GROUP.encantados,
    label: 'Tamanho máximo da comitiva',
    step: 1,
    min: 1,
    isInteger: true,
  },

  offlineThresholdSeconds: {
    group: GROUP.offline,
    label: 'Tempo fora que já conta como ausência (s)',
    step: 10,
    min: 1,
  },
  offlineCapSeconds: { group: GROUP.offline, label: 'Teto da ausência (s)', step: 600 },
  offlineEfficiency: { group: GROUP.offline, label: 'Rendimento da ausência (0 a 1)', step: 0.05 },

  amuletBossDropChance: { group: GROUP.amulets, label: 'Chance por chefe (0 a 1)', step: 0.05 },
  amuletCommonDropChance: {
    group: GROUP.amulets,
    label: 'Chance por visagem comum (0 a 1)',
    step: 0.005,
  },
  amuletBagSize: {
    group: GROUP.amulets,
    label: 'Tamanho da mochila',
    step: 1,
    isInteger: true,
  },
  amuletStageScaling: { group: GROUP.amulets, label: 'Ganho de força por estágio', step: 0.01 },
  amuletVarianceMin: { group: GROUP.amulets, label: 'Variação mínima do sorteio', step: 0.05 },
  amuletVarianceMax: { group: GROUP.amulets, label: 'Variação máxima do sorteio', step: 0.05 },
  amuletExtraBonusFactor: {
    group: GROUP.amulets,
    label: 'Força do bônus secundário (parte do base)',
    step: 0.05,
  },
  amuletLevelBonus: { group: GROUP.amulets, label: 'Ganho por nível de entalhe', step: 0.01 },
  carveCostBase: { group: GROUP.amulets, label: 'Cavacos do primeiro entalhe', step: 1 },
  carveCostGrowth: {
    group: GROUP.amulets,
    label: 'Crescimento do custo do entalhe (×)',
    step: 0.05,
  },
  carveRefundRate: {
    group: GROUP.amulets,
    label: 'Devolução do entalhe no desmanche (0 a 1)',
    step: 0.05,
  },
  salvageStageBonus: { group: GROUP.amulets, label: 'Ganho do desmanche por estágio', step: 0.01 },

  rootsBonusPerRoot: {
    group: GROUP.rebrota,
    label: 'Bônus de dano e Patacas por Raiz',
    step: 0.01,
  },
  rootsStageDivisor: {
    group: GROUP.rebrota,
    label: 'Divisor do estágio nas Raízes',
    step: 1,
    min: 1,
  },
  rootsExponent: { group: GROUP.rebrota, label: 'Expoente das Raízes', step: 0.1 },
  rebrotaMinRoots: { group: GROUP.rebrota, label: 'Raízes mínimas para rebrotar', step: 1 },
  rebrotaFirstStage: { group: GROUP.rebrota, label: 'Estágio da primeira Rebrota', step: 1 },
  rebrotaWorthRatio: {
    group: GROUP.rebrota,
    label: 'Carimbo "Rebrotar" (parte das Raízes)',
    step: 0.05,
  },
  rebrotaStageMargin: { group: GROUP.rebrota, label: 'Margem do atalho até o recorde', step: 1 },
  startGoldKills: { group: GROUP.rebrota, label: 'Visagens de Patacas da bolsa herdada', step: 5 },

  dayLengthMs: {
    group: GROUP.clock,
    label: 'Duração de um dia do jogo (ms)',
    step: 60000,
    min: 1000,
  },
  moonCycleDays: { group: GROUP.clock, label: 'Dias do jogo por ciclo da lua', step: 1, min: 1 },
} satisfies Record<TunableBalanceKey, FieldSpec>;

// Campos das constantes de balanceamento
function createBalanceFields(): TuningField[] {
  const balance = BALANCE as unknown as Record<string, number>;

  return Object.entries(BALANCE_FIELDS).map(([key, spec]: [string, FieldSpec]) => ({
    ...spec,
    id: `balance.${key}`,
    source: `src/data/balance.ts, ${key}`,
    defaultValue: balance[key] ?? 0,
    read: () => balance[key] ?? 0,
    write: (value: number) => {
      balance[key] = value;
    },
  }));
}


// =============================================================================
// =============================================================================
// C A M P O S   D O S   O U T R O S   D A D O S

// Campo de um número dentro de um objeto de src/data
function createObjectField<Target extends object>(
  target: Target,
  key: keyof Target & string,
  info: FieldSpec & { id: string; source: string },
): TuningField {
  const record = target as unknown as Record<string, number>;

  return {
    ...info,
    defaultValue: record[key] ?? 0,
    read: () => record[key] ?? 0,
    write: (value: number) => {
      record[key] = value;
    },
  };
}

// Bônus de nível de cada mapa de expedição, somado ao nível de partida de quem sai, e o que
// o traço do mapa muda na partida (só os modificadores que o mapa já tem)
function createMapFields(): TuningField[] {
  return EXPEDITION_MAPS.flatMap((map) => {
    const source = `src/data/world.ts, ${map.id}`;
    const level = createObjectField(map, 'levelBonus', {
      id: `map.${map.id}.levelBonus`,
      source: `${source}, levelBonus`,
      group: GROUP.maps,
      label: `${map.name}: níveis acima do poder de quem sai`,
      step: 1,
      min: 0,
      isInteger: true,
    });
    const modifiers = map.modifiers ?? {};
    const effectKeys = Object.keys(modifiers) as (keyof RunModifiers)[];
    const effects = effectKeys.map((key) =>
      createObjectField(modifiers, key, {
        id: `map.${map.id}.modifiers.${key}`,
        source: `${source}, modifiers.${key}`,
        group: GROUP.maps,
        label: `${map.name}: ${key} (vezes o normal)`,
        step: 0.1,
        min: 0.1,
      }),
    );
    const team =
      map.contactTeamBonus === undefined
        ? []
        : [
            createObjectField(map, 'contactTeamBonus', {
              id: `map.${map.id}.contactTeamBonus`,
              source: `${source}, contactTeamBonus`,
              group: GROUP.maps,
              label: `${map.name}: encostada a mais por encantado a mais (0,5 = +50%)`,
              step: 0.05,
            }),
          ];
    return [level, ...effects, ...team];
  });
}

// Multiplicadores de cada tipo de visagem e chance de cada queda
function createEnemyFields(): TuningField[] {
  return ENEMIES.flatMap((enemy) => {
    const source = `src/data/enemies.ts, ${enemy.id}`;
    const multipliers = (['hpMultiplier', 'goldMultiplier', 'xpMultiplier'] as const).map((key) =>
      createObjectField(enemy, key, {
        id: `enemy.${enemy.id}.${key}`,
        source: `${source}, ${key}`,
        group: GROUP.enemyTypes,
        label: `${enemy.name}: ${MULTIPLIER_LABELS[key]}`,
        step: 0.05,
      }),
    );
    const drops = enemy.drops.map((drop, index) =>
      createObjectField(drop, 'chance', {
        id: `enemy.${enemy.id}.drop${index}.chance`,
        source: `${source}, drops[${index}].chance`,
        group: GROUP.drops,
        label: `${enemy.name}: chance de ${drop.itemId} (0 a 1)`,
        step: 0.01,
      }),
    );
    return [...multipliers, ...drops];
  });
}

const MULTIPLIER_LABELS = {
  hpMultiplier: 'vida e dano (vezes)',
  goldMultiplier: 'Patacas (vezes)',
  xpMultiplier: 'XP (vezes)',
} as const;

// Saque de cada mapa: multiplicadores, chance de amuleto e chance de cada Oferenda
function createExpeditionLootFields(): TuningField[] {
  return EXPEDITION_LOOT.flatMap((loot) => {
    const source = `src/data/expeditionLoot.ts, ${loot.mapId}`;
    const numbers = (['goldMultiplier', 'xpMultiplier', 'amuletChance'] as const).map((key) =>
      createObjectField(loot, key, {
        id: `loot.${loot.mapId}.${key}`,
        source: `${source}, ${key}`,
        group: GROUP.expeditionLoot,
        label: `${loot.mapId}: ${LOOT_LABELS[key]}`,
        step: key === 'amuletChance' ? 0.01 : 0.5,
      }),
    );
    const drops = loot.drops.map((drop, index) =>
      createObjectField(drop, 'chance', {
        id: `loot.${loot.mapId}.drop${index}.chance`,
        source: `${source}, drops[${index}].chance`,
        group: GROUP.expeditionLoot,
        label: `${loot.mapId}: chance de ${drop.itemId} (0 a 1)`,
        step: 0.01,
      }),
    );
    return [...numbers, ...drops];
  });
}

// Custo e efeito de cada preparo (só os efeitos que o preparo já tem)
function createPreparationFields(): TuningField[] {
  return EXPEDITION_PREPARATIONS.flatMap((preparation) => {
    const source = `src/data/expeditionPreparations.ts, ${preparation.id}`;
    const costs = Object.keys(preparation.cost).map((itemId) =>
      createObjectField(preparation.cost, itemId, {
        id: `preparation.${preparation.id}.cost.${itemId}`,
        source: `${source}, cost.${itemId}`,
        group: GROUP.preparations,
        label: `${preparation.name}: custo em ${itemId}`,
        step: 1,
        min: 1,
        isInteger: true,
      }),
    );
    const effectKeys = Object.keys(preparation.modifiers) as (keyof RunModifiers)[];
    const effects = effectKeys.map((key) =>
      createObjectField(preparation.modifiers, key, {
        id: `preparation.${preparation.id}.modifiers.${key}`,
        source: `${source}, modifiers.${key}`,
        group: GROUP.preparations,
        label: `${preparation.name}: ${key} (vezes o normal)`,
        step: 0.1,
        min: 0.1,
      }),
    );
    const bag =
      preparation.bagMultiplier === undefined
        ? []
        : [
            createObjectField(preparation, 'bagMultiplier', {
              id: `preparation.${preparation.id}.bagMultiplier`,
              source: `${source}, bagMultiplier`,
              group: GROUP.preparations,
              label: `${preparation.name}: Patacas e XP da bolsa (vezes o normal)`,
              step: 0.05,
              min: 1,
            }),
          ];
    return [...costs, ...effects, ...bag];
  });
}

// Promessa liberada pelo nível e Raízes de Promessa fácil (src/data/promises.ts)
function createPromiseFields(): TuningField[] {
  const field = (
    key: 'unlockLevelsBelow' | 'openLevelsAbove' | 'easyRootsLevelsBelow' | 'easyRootsShare',
    label: string,
    step: number,
  ): TuningField =>
    createObjectField(PROMISES, key, {
      id: `promises.${key}`,
      source: `src/data/promises.ts, ${key}`,
      group: GROUP.promises,
      label,
      step,
    });
  return [
    field('unlockLevelsBelow', 'Libera a Promessa até quantos níveis abaixo de quem sai', 1),
    field('openLevelsAbove', 'O seletor abre até quantos níveis acima de quem sai', 1),
    field('easyRootsLevelsBelow', 'Raízes inteiras até quantos níveis abaixo de quem sai', 1),
    field('easyRootsShare', 'Parte das Raízes de uma Promessa mais fácil que isso (0 a 1)', 0.05),
  ];
}

// Viradas da mata (src/data/forestTurns.ts): as horas do galo, os números de todas e os de cada
// uma. Os que descrevem a tela (viewWidth, viewHeight, viewMargin) ficam de fora: mudá-los aqui
// não mudaria o canvas.
function createForestFields(): TuningField[] {
  const field = (path: string, target: object, key: string, label: string): TuningField =>
    createObjectField(target as Record<string, number>, key, {
      id: `forest.${path}${key}`,
      source: `src/data/forestTurns.ts, ${path}${key}`,
      group: GROUP.forest,
      label,
      step: FOREST_INTEGERS.has(key) ? 1 : getForestStep(key),
      isInteger: FOREST_INTEGERS.has(key),
    });
  const hours = FOREST_TURNS.startSeconds.map((_, index) =>
    field('startSeconds.', FOREST_TURNS.startSeconds, String(index), `Hora do ${index + 1}º galo (s)`),
  );
  const shared = Object.entries(FOREST_LABELS).map(([key, label]) =>
    field('', FOREST_TURNS, key, label),
  );
  const each = Object.entries(FOREST_PART_LABELS).flatMap(([part, { name, labels }]) =>
    Object.entries(labels).map(([key, label]) =>
      field(`${part}.`, FOREST_TURNS[part as ForestPart], key, `${name}: ${label}`),
    ),
  );
  return [...hours, ...shared, ...each];
}

// O Duelo (src/data/duel.ts): o ritmo, a passagem e os números de cada golpe
function createDuelFields(): TuningField[] {
  const field = (path: string, target: object, key: string, label: string): TuningField =>
    createObjectField(target as Record<string, number>, key, {
      id: `duel.${path}${key}`,
      source: `src/data/duel.ts, ${path}${key}`,
      group: GROUP.duel,
      label,
      step: DUEL_INTEGERS.has(key) ? 1 : 0.1,
      isInteger: DUEL_INTEGERS.has(key),
    });
  const shared = Object.entries(DUEL_LABELS).map(([key, label]) => field('', DUEL, key, label));
  const each = Object.entries(DUEL_PART_LABELS).flatMap(([part, { name, labels }]) =>
    Object.entries(labels).map(([key, label]) =>
      field(`${part}.`, DUEL[part as DuelPart], key, `${name}: ${label}`),
    ),
  );
  return [...shared, ...each];
}

type DuelPart = 'charge' | 'sweep' | 'arc' | 'roots' | 'stun' | 'backShot';

const DUEL_INTEGERS: ReadonlySet<string> = new Set([
  'fromPromise',
  'marks',
  'maxHits',
  'maxChargesInRow',
]);

const DUEL_LABELS: Record<string, string> = {
  roosterSeconds: 'O galo canta quantos segundos antes dele',
  fightSeconds: 'Tempo da luta (s)',
  calmSeconds: 'Silêncio antes de a mata voltar (s)',
  minDistance: 'Ele nasce a pelo menos (ladrilhos)',
  maxDistance: 'Ele nasce a no máximo (ladrilhos)',
  firstBlowSeconds: 'Tempo até o primeiro golpe (s)',
  restSeconds: 'Descanso entre os golpes (s)',
  hurtHpFraction: 'Ferido abaixo desta parte da vida (0 a 1)',
  hurtRestSeconds: 'Descanso com ele ferido (s)',
  nearRange: 'Até onde ele usa a varrida (ladrilhos)',
  farRange: 'Até onde ele usa a investida (ladrilhos)',
  maxChargesInRow: 'Investidas seguidas antes das raízes',
  hpMultiplier: 'Vida dele (vezes a de chefe da clareira)',
  winBonus: 'Patacas e XP a mais para quem vence (0,12 = +12%)',
  specialShare: 'Parte do tempo de Pés virados e Assobio nele (0 a 1)',
};

const DUEL_PART_LABELS: Record<DuelPart, { name: string; labels: Record<string, string> }> = {
  charge: {
    name: 'Investida',
    labels: {
      damage: 'parte da vida que tira (0 a 1)',
      lockSeconds: 'a linha trava faltando (s)',
      maxLead: 'mira até quanto à frente (ladrilhos)',
    },
  },
  arc: {
    name: 'Raízes da varrida',
    labels: {
      fromPromise: 'a partir da Promessa',
      marks: 'quantas',
      spreadDegrees: 'ângulo entre elas (graus)',
      warnSeconds: 'aviso (s)',
      minDistance: 'a pelo menos (ladrilhos dele)',
      maxDistance: 'a no máximo (ladrilhos dele)',
      startSeconds: 'demora de quem está parada (s)',
      escapeSeconds: 'reação com saída garantida (s)',
    },
  },
  sweep: {
    name: 'Varrida',
    labels: {
      fromPromise: 'a partir da Promessa',
      radius: 'raio (ladrilhos)',
      warnSeconds: 'aviso (s)',
      damage: 'parte da vida que tira (0 a 1)',
    },
  },
  roots: {
    name: 'Raízes',
    labels: {
      fromPromise: 'a partir da Promessa',
      marks: 'marcas por golpe',
      everySeconds: 'tempo entre as marcas (s)',
      warnSeconds: 'aviso (s)',
      radius: 'raio (ladrilhos)',
      damage: 'parte da vida que cada marca tira (0 a 1)',
      maxHits: 'marcas que podem acertar',
    },
  },
  backShot: {
    name: 'Golpe de trás do Curupira',
    labels: {
      turnPerSecond: 'quanto vira na volta (radianos por segundo)',
      maxDistance: 'até onde voa (ladrilhos)',
    },
  },
  stun: {
    name: 'Tonto',
    labels: {
      seconds: 'quanto dura (s)',
      damageTaken: 'vezes o dano que ele leva',
      minRun: 'corrida mínima antes da árvore (ladrilhos)',
    },
  },
};

type ForestPart = 'stampede' | 'fog' | 'mire' | 'mule' | 'stumps' | 'botija';

// Números inteiros das viradas (quantidades)
const FOREST_INTEGERS: ReadonlySet<string> = new Set([
  'minEnemies',
  'maxLine',
  'minLine',
  'pulses',
  'maxMarks',
  'maxPools',
  'clearDirections',
  'passes',
  'maxEscape',
  'maxPath',
]);

// As frações de vida andam de 1 em 1%, os ângulos de 5 em 5 graus, os alcances, as folgas e as
// partes de 0,1 em 0,1, e tempos, distâncias e velocidades, de 0,5 em 0,5
function getForestStep(key: string): number {
  if (key.endsWith('Fraction')) {
    return 0.01;
  }
  if (key.endsWith('Degrees')) {
    return 5;
  }
  return key === 'reach' || key.endsWith('Gap') || key.endsWith('Share') ? 0.1 : 0.5;
}

// Números que valem para todas as viradas
const FOREST_LABELS: Record<string, string> = {
  bossMarginSeconds: 'Virada a menos disto do Corpo-Seco é pulada (s)',
  breathSeconds: 'Respiro depois do galo, sem nada nascer (s)',
  lostTrailSeconds: 'Tempo que as visagens perdem a pista com o galo (s)',
  turnSeconds: 'Duração da virada (s)',
  minEnemies: 'Visagens que chegam, no mínimo',
  minPlayerDistance: 'Distância mínima da personagem para chegar',
  maxPlayerDistance: 'Distância até onde as espalhadas procuram lugar',
  minGap: 'Distância entre duas espalhadas',
};

// Números de cada virada, com o nome dela
const FOREST_PART_LABELS: Record<ForestPart, { name: string; labels: Record<string, string> }> = {
  stampede: {
    name: 'Estouro',
    labels: {
      maxLine: 'tamanho da fila',
      minLine: 'tamanho mínimo da fila, mesmo com o mapa cheio',
      windupSeconds: 'aviso (s)',
      distance: 'quanto a fila corre (ladrilhos)',
      minRun: 'caminho livre mínimo na frente de cada lugar',
      edgeInset: 'distância da fila até a borda da tela',
    },
  },
  fog: {
    name: 'Cerração',
    labels: {
      pulses: 'vezes que elas somem juntas',
      firstPulseSeconds: 'tempo até a primeira (s)',
      pulseEverySeconds: 'tempo entre uma e outra (s)',
      windupSeconds: 'tempo sumindo, com a marca no chão (s)',
      maxMarks: 'marcas ao mesmo tempo, no máximo',
      markGap: 'distância entre duas marcas',
      fadeSeconds: 'tempo para a névoa fechar e abrir (s)',
    },
  },
  mire: {
    name: 'Atoleiro',
    labels: {
      maxPools: 'poças no mapa, no máximo',
      behaviorRate: 'ritmo das poças (vezes o normal)',
      clearDirections: 'direções sem lama que sempre sobram (de 16)',
      clearDistance: 'até onde cada direção é conferida',
    },
  },
  mule: {
    name: 'Mula sem cabeça',
    labels: {
      passes: 'passadas por virada',
      warnSeconds: 'aviso da faixa (s)',
      restSeconds: 'tempo entre duas passadas (s)',
      speed: 'velocidade (ladrilhos por segundo)',
      laneWidth: 'largura da faixa',
      bodyLength: 'comprimento da Mula',
      enemyHpFraction: 'vida que tira de cada visagem (0 a 1)',
      bossHpFraction: 'vida que tira do Corpo-Seco (0 a 1)',
      playerHpFraction: 'vida que tira da pessoa (0 a 1)',
      maxEscape: 'distância máxima até um lugar seguro',
    },
  },
  stumps: {
    name: 'Tocos',
    labels: {
      minDistance: 'distância mínima da personagem ao acender',
      maxDistance: 'distância máxima da personagem ao acender',
      maxPath: 'caminho máximo até cada um, andando',
      minAngleDegrees: 'separação entre os dois, vista da personagem (graus)',
      exitGap: 'distância mínima da beira do círculo até a passagem de volta',
      laneGap: 'distância mínima da beira do círculo até a faixa da Mula acesa',
      pairGap: 'distância mínima entre as beiras dos dois círculos',
      minOpenShare: 'parte do círculo com chão livre, no mínimo (0 a 1)',
      reach: 'raio do círculo em que enche',
      holdSeconds: 'tempo somado para pagar (s)',
      healFraction: 'vida que o de cura devolve (0 a 1)',
    },
  },
  botija: {
    name: 'Botija',
    labels: {
      minDistance: 'distância mínima da personagem ao aparecer',
      maxDistance: 'distância máxima da personagem ao aparecer',
      maxPath: 'caminho máximo até ela, andando',
      exitGap: 'distância mínima da passagem de volta',
      speed: 'velocidade fugindo (a personagem anda a 4)',
      reach: 'distância para pegar',
      lookAhead: 'quanto do caminho ela confere antes de fugir',
    },
  },
};

// Números do jeito de cada visagem (src/data/enemyBehaviors.ts), menos o tipo
function createBehaviorFields(): TuningField[] {
  return Object.entries(ENEMY_BEHAVIORS).flatMap(([enemyId, behavior]) => {
    const name = ENEMIES.find((enemy) => enemy.id === enemyId)?.name ?? enemyId;
    const keys = Object.keys(behavior).filter((key) => key !== 'kind');

    return keys.map((key) =>
      createObjectField(behavior as unknown as Record<string, number>, key, {
        id: `behavior.${enemyId}.${key}`,
        source: `src/data/enemyBehaviors.ts, ${enemyId}, ${key}`,
        group: GROUP.behaviors,
        label: `${name}: ${BEHAVIOR_LABELS[key] ?? key}`,
        step: key === 'maxPools' ? 1 : 0.1,
        isInteger: key === 'maxPools',
      }),
    );
  });
}

// Nome de cada número de jeito no painel
const BEHAVIOR_LABELS: Record<string, string> = {
  cooldownSeconds: 'tempo entre um uso e outro do jeito (s)',
  windupSeconds: 'aviso antes de agir (s)',
  minDistance: 'reaparece a partir de (ladrilhos)',
  maxDistance: 'distância máxima (ladrilhos)',
  triggerRange: 'age com a personagem até (ladrilhos)',
  speed: 'velocidade da investida',
  radius: 'raio da poça (ladrilhos)',
  durationSeconds: 'duração da poça (s)',
  slowMultiplier: 'velocidade dentro da poça (×)',
  maxPools: 'poças no mapa, no máximo',
};

// Quanto vale o extra e os números do jeito do golpe de cada encantado (src/data/attacks.ts)
function createAttackFields(): TuningField[] {
  const share = createObjectField(ATTACKS, 'extraShare', {
    id: 'attack.extraShare',
    source: 'src/data/attacks.ts, extraShare',
    group: GROUP.attacks,
    label: 'Quanto de um golpe vale o que ele acerta a mais (0 a 1)',
    step: 0.05,
  });
  const styles = ATTACKS.styles.flatMap(({ encantadoId, effect }) => {
    const name = ENCANTADOS.find((encantado) => encantado.id === encantadoId)?.name ?? encantadoId;
    const keys = Object.keys(effect).filter((key) => key !== 'kind');

    return keys.map((key) =>
      createObjectField(effect as unknown as Record<string, number>, key, {
        id: `attack.${encantadoId}.${key}`,
        source: `src/data/attacks.ts, ${encantadoId}, effect.${key}`,
        group: GROUP.attacks,
        label: `${name}: ${ATTACK_LABELS[key] ?? key}`,
        step: key === 'extraTargets' ? 1 : 0.1,
        isInteger: key === 'extraTargets',
      }),
    );
  });
  return [share, ...styles];
}

// Nome de cada número do jeito do golpe no painel
const ATTACK_LABELS: Record<string, string> = {
  extraTargets: 'visagens a mais que o golpe atravessa',
  radius: 'até onde espirra, a partir do alvo (ladrilhos)',
  slowSeconds: 'tempo que deixa lento (s)',
  slowMultiplier: 'velocidade de quem fica lento (×)',
  range: 'até onde pula, a partir do alvo (ladrilhos)',
  seconds: 'tempo que o alvo queima (s)',
};

// Peso, máximo e efeitos de cada bênção (só os efeitos que a bênção já tem)
function createBlessingFields(): TuningField[] {
  return BLESSINGS.flatMap((blessing) => {
    const source = `src/data/blessings.ts, ${blessing.id}`;
    const field = (
      key: 'weight' | 'maxStacks' | 'specialPower' | 'specialCooldown',
      label: string,
      step: number,
      isInteger = false,
    ): TuningField =>
      createObjectField(blessing, key, {
        id: `blessing.${blessing.id}.${key}`,
        source: `${source}, ${key}`,
        group: GROUP.blessings,
        label: `${blessing.name}: ${label}`,
        step,
        isInteger,
      });
    const personal =
      blessing.encantadoId === null
        ? []
        : [
            field('specialPower', 'força do golpe do dono por vez (×)', 0.05),
            field('specialCooldown', 'recarga do golpe do dono por vez (×)', 0.05),
          ];
    const effectKeys = Object.keys(blessing.modifiers) as (keyof RunModifiers)[];
    const effects = effectKeys.map((key) =>
      createObjectField(blessing.modifiers, key, {
        id: `blessing.${blessing.id}.modifiers.${key}`,
        source: `${source}, modifiers.${key}`,
        group: GROUP.blessings,
        label: `${blessing.name}: ${key} por vez`,
        step: 0.01,
      }),
    );
    return [
      field('weight', 'peso no sorteio', 1),
      field('maxStacks', 'máximo de vezes', 1, true),
      ...personal,
      ...effects,
    ];
  });
}

const LOOT_LABELS = {
  goldMultiplier: 'Patacas por visagem (vezes a fórmula da clareira)',
  xpMultiplier: 'XP por visagem (vezes a fórmula da clareira)',
  amuletChance: 'chance de amuleto por visagem (0 a 1)',
} as const;

// Ataque base e intervalo de cada encantado
function createEncantadoFields(): TuningField[] {
  return ENCANTADOS.flatMap((encantado) => {
    const source = `src/data/encantados.ts, ${encantado.id}`;
    return [
      createObjectField(encantado, 'baseAttack', {
        id: `encantado.${encantado.id}.baseAttack`,
        source: `${source}, baseAttack`,
        group: GROUP.encantadoTypes,
        label: `${encantado.name}: dano base`,
        step: 0.5,
      }),
      createObjectField(encantado, 'attackInterval', {
        id: `encantado.${encantado.id}.attackInterval`,
        source: `${source}, attackInterval`,
        group: GROUP.encantadoTypes,
        label: `${encantado.name}: segundos entre golpes`,
        step: 0.05,
        min: 0.05,
      }),
    ];
  });
}

// Visagens até o chefe, tempo do chefe e chance de Rastro de cada zona
function createZoneFields(): TuningField[] {
  return ZONES.flatMap((zone) => {
    const source = `src/data/zones.ts, ${zone.id}`;
    const encounters = zone.encounters.map((encounter) =>
      createObjectField(encounter, 'trailChance', {
        id: `zone.${zone.id}.${encounter.encantadoId}.trailChance`,
        source: `${source}, encounters (${encounter.encantadoId}), trailChance`,
        group: GROUP.zones,
        label: `${zone.name}: chance de Rastro de ${encounter.encantadoId} (0 a 1)`,
        step: 0.01,
      }),
    );
    return [
      createObjectField(zone, 'killsToBoss', {
        id: `zone.${zone.id}.killsToBoss`,
        source: `${source}, killsToBoss`,
        group: GROUP.zones,
        label: `${zone.name}: visagens até o chefe`,
        step: 1,
        min: 1,
        isInteger: true,
      }),
      createObjectField(zone, 'bossTimeLimit', {
        id: `zone.${zone.id}.bossTimeLimit`,
        source: `${source}, bossTimeLimit`,
        group: GROUP.zones,
        label: `${zone.name}: tempo para vencer o chefe (s)`,
        step: 1,
        min: 1,
      }),
      ...encounters,
    ];
  });
}

// Custo e bônus de cada melhoria
function createUpgradeFields(): TuningField[] {
  return UPGRADES.flatMap((upgrade) => {
    const source = `src/data/upgrades.ts, ${upgrade.id}`;
    const field = (key: 'baseCost' | 'costFactor' | 'bonusPerLevel', label: string, step: number) =>
      createObjectField(upgrade, key, {
        id: `upgrade.${upgrade.id}.${key}`,
        source: `${source}, ${key}`,
        group: GROUP.upgrades,
        label: `${upgrade.name}: ${label}`,
        step,
      });
    return [
      field('baseCost', 'custo do nível 1', 1),
      field('costFactor', 'crescimento do custo (×)', 0.01),
      field('bonusPerLevel', 'bônus por nível', 0.01),
    ];
  });
}

// Todos os campos, montados uma vez, com o valor do código guardado como padrão
const FIELDS: TuningField[] = [
  ...createBalanceFields(),
  ...createMapFields(),
  ...createExpeditionLootFields(),
  ...createPreparationFields(),
  ...createAttackFields(),
  ...createBlessingFields(),
  ...createPromiseFields(),
  ...createBehaviorFields(),
  ...createForestFields(),
  ...createDuelFields(),
  ...createEnemyFields(),
  ...createEncantadoFields(),
  ...createZoneFields(),
  ...createUpgradeFields(),
];

const FIELDS_BY_ID = new Map(FIELDS.map((field) => [field.id, field]));
const GROUP_ORDER: readonly string[] = Object.values(GROUP);


// =============================================================================
// =============================================================================
// C O N S U L T A R   E   M U D A R

// Todos os campos, na ordem dos grupos, com o valor atual e o do código
export function listTuningFields(): TuningFieldView[] {
  return [...FIELDS]
    .sort((first, second) => GROUP_ORDER.indexOf(first.group) - GROUP_ORDER.indexOf(second.group))
    .map((field) => {
      const value = field.read();
      return {
        id: field.id,
        group: field.group,
        label: field.label,
        source: field.source,
        step: field.step,
        min: field.min ?? DEFAULT_MIN,
        value,
        defaultValue: field.defaultValue,
        isChanged: value !== field.defaultValue,
      };
    });
}

/**
 * Troca o valor de um campo na hora e guarda a mudança no localStorage.
 *
 * @param id Identificador do campo (TuningFieldView.id).
 * @param value Valor novo.
 * @returns true se o valor foi aceito. False para campo que não existe ou valor que não é
 *          número, ou abaixo do mínimo do campo.
 *
 * Caso de borda: campo de inteiro arredonda o valor.
 */
export function setTuningValue(id: string, value: number): boolean {
  const field = FIELDS_BY_ID.get(id);
  const minimum = field?.min ?? DEFAULT_MIN;

  if (field === undefined || !Number.isFinite(value) || value < minimum) {
    return false;
  }

  field.write(field.isInteger === true ? Math.round(value) : value);
  saveChanges();
  noteTuningEdit();
  return true;
}

// Volta um campo ao valor do código. Null volta todos.
export function resetTuning(id: string | null): void {
  const targets = id === null ? FIELDS : FIELDS.filter((field) => field.id === id);

  for (const field of targets) {
    field.write(field.defaultValue);
  }

  saveChanges();
  noteTuningEdit();
}

// Quantos campos estão diferentes do código
export function countTuningChanges(): number {
  return FIELDS.filter((field) => field.read() !== field.defaultValue).length;
}

// Lista das mudanças em texto, uma por linha, dizendo onde mudar de vez no código
export function describeTuningChanges(): string {
  return FIELDS.filter((field) => field.read() !== field.defaultValue)
    .map((field) => `${field.source}: ${field.defaultValue} -> ${field.read()}`)
    .join('\n');
}


// =============================================================================
// =============================================================================
// G U A R D A R   N O   L O C A L S T O R A G E

/**
 * Aplica as mudanças guardadas no localStorage. Chame uma vez, ao abrir o jogo.
 *
 * @returns Quantas mudanças foram aplicadas.
 *
 * Casos de borda: texto que não é JSON, campo que não existe mais e valor
 * inválido são ignorados. Sem localStorage (navegador bloqueado), não faz nada.
 */
export function loadSavedTuning(): number {
  const saved = readSavedChanges();
  let applied = 0;

  for (const [id, value] of Object.entries(saved)) {
    const field = FIELDS_BY_ID.get(id);

    if (field !== undefined && typeof value === 'number' && Number.isFinite(value)) {
      field.write(value);
      applied += 1;
    }
  }

  return applied;
}

// Lê o objeto { id: valor } guardado. Qualquer problema vira objeto vazio.
function readSavedChanges(): Record<string, unknown> {
  try {
    const text = localStorage.getItem(TUNING_STORAGE_KEY);
    const parsed: unknown = text === null ? {} : JSON.parse(text);
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

// Guarda só os campos diferentes do código. Sem mudança nenhuma, apaga a chave.
function saveChanges(): void {
  const changes = Object.fromEntries(
    FIELDS.filter((field) => field.read() !== field.defaultValue).map((field) => [
      field.id,
      field.read(),
    ]),
  );

  try {
    if (Object.keys(changes).length === 0) {
      localStorage.removeItem(TUNING_STORAGE_KEY);
    } else {
      localStorage.setItem(TUNING_STORAGE_KEY, JSON.stringify(changes));
    }
  } catch {
    // Sem localStorage, os ajustes valem só até fechar a página
  }
}


// =============================================================================
// =============================================================================
// " ? A J U S T E S "   E   A J U S T E   A T I V O   N U M A   P A R T I D A

// Parâmetro do endereço que mostra o painel "Ajustes" (http://localhost:5173/?ajustes)
export const TUNING_PARAMETER = 'ajustes';

// O que se sabe do ajuste no começo de uma partida (startTuningWatch)
export interface TuningWatch {
  wasActive: boolean; // havia campo diferente do código na partida
  edits: number; // quantas mudanças já tinham sido feitas (tuningEdits)
}

// Quantas vezes um ajuste ou um atalho de teste foi usado desde que a página abriu
let tuningEdits = 0;

/**
 * O painel "Ajustes" está liberado: o endereço tem "?ajustes".
 *
 * @param search Parte "?..." do endereço. Padrão: a da página (vazia fora do navegador).
 * @returns true com o parâmetro.
 */
export function isTuningEnabled(search: string = getPageSearch()): boolean {
  return new URLSearchParams(search).has(TUNING_PARAMETER);
}

// Há algum campo diferente do código agora
export function hasActiveTuning(): boolean {
  return countTuningChanges() > 0;
}

/**
 * Conta um uso de ajuste ou de atalho de teste (Patacas, nível, Raízes...). Chamada por
 * setTuningValue, resetTuning e pelos atalhos de teste da store.
 */
export function noteTuningEdit(): void {
  tuningEdits += 1;
}

/**
 * Começa a vigiar os ajustes de uma partida. Chame ao partir.
 *
 * @returns O retrato do começo, para wasTuned na volta.
 */
export function startTuningWatch(): TuningWatch {
  return { wasActive: hasActiveTuning(), edits: tuningEdits };
}

/**
 * Houve ajuste ativo na partida: algum campo diferente do código no começo ou na volta,
 * ou algum ajuste (ou atalho de teste) usado no meio.
 *
 * @param watch Retrato do começo (startTuningWatch), ou null se não se sabe (a página foi
 *              recarregada no meio da partida).
 * @returns true com ajuste; null sem retrato e sem ajuste ativo agora (não se sabe).
 */
export function wasTuned(watch: TuningWatch | null): boolean | null {
  if (hasActiveTuning()) {
    return true;
  }
  if (watch === null) {
    return null;
  }
  return watch.wasActive || tuningEdits !== watch.edits;
}

// A parte "?..." do endereço da página; vazia fora do navegador (testes do robô, Node)
function getPageSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search;
}
