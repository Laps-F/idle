/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionScaling.ts
 * O que faz: a escala da expedição. Diz em que nível as visagens de um mapa
 * nascem e quanto cada encostada tira da personagem.
 *
 * Regras (decididas em 26/11/2026, Caminho 1):
 *   - Promessas (04/12/2026): na Promessa 0, vale tudo o que está abaixo. Da
 *     Promessa 1 em diante, o nível do começo do mapa é fixo (fixedLevel, de
 *     src/domain/expeditionPromises.ts) e não acompanha o poder. A encostada
 *     continua medida a partir do nível de partida de quem sai: visagem acima
 *     do seu nível bate mais forte; abaixo, não bate menos que o mínimo.
 *   - O nível acompanha o poder de quem sai, e não o estágio da clareira. O
 *     nível de partida é aquele em que uma visagem comum aguenta cerca de
 *     expeditionHitsPerEnemy golpes do encantado. Assim melhorias, amuletos,
 *     sinergias, Raízes e o nível do encantado continuam valendo, também
 *     depois da Rebrota.
 *   - Cada mapa soma o seu levelBonus (o Brejo Escuro é mais difícil que a
 *     Beira da Mata), e as ondas sobem um nível a cada waveLevelUpSeconds.
 *   - A encostada tira uma fração da vida máxima, que cresce com os níveis
 *     acima do nível de partida. Por isso a vida maior de um encantado mais
 *     forte não deixa a expedição mais fácil: a resistência vai vir dos
 *     preparos e, depois, da esquiva e das bênçãos.
 *   - Com o revezamento (27/11/2026, Caminho 2), quem sai são até três. O
 *     nível de partida sai da média do dano dos três, e a encostada, da média
 *     da vida. Levar um encantado fraco para treinar tem custo: as visagens
 *     ficam mais duras para ele e cada encostada tira uma parte maior da vida.
 *
 * Funções puras, sem estado.
 *
 * Mapa:
 *   1. Nível
 *   2. Dano da encostada
 */

import { BALANCE } from '../data/balance';
import type { EnemyDef, ExpeditionMapDef } from './types';

// Folga para o arredondamento do logaritmo não perder um nível exato
const LEVEL_EPSILON = 1e-9;

// Média de uma lista de números. Lista vazia: zero.
function getAverage(values: readonly number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Nível de partida de quem sai junto: o de getFighterBaseLevel, pela média do dano.
 *
 * @param fighters Quem sai (só o dano conta).
 * @returns Nível de partida, no mínimo 1. Ninguém: nível 1.
 */
export function getTeamBaseLevel(fighters: readonly { damage: number }[]): number {
  return getFighterBaseLevel(getAverage(fighters.map((fighter) => fighter.damage)));
}

/**
 * Vida usada no dano da encostada (getEnemyContactDamage): a média da vida de quem sai, vezes o
 * fator do time na encostada (getTeamContactFactor).
 *
 * @param fighters Quem sai (só a vida e quantos são contam).
 * @param teamBonus Encostada a mais por encantado a mais (getMapContactTeamBonus). Ausente:
 *                  enemyContactTeamBonus.
 * @returns A média vezes o fator, ou playerBaseHp sem ninguém.
 */
export function getTeamContactHp(
  fighters: readonly { maxHp: number }[],
  teamBonus: number = BALANCE.enemyContactTeamBonus,
): number {
  return fighters.length === 0
    ? BALANCE.playerBaseHp
    : getAverage(fighters.map((fighter) => fighter.maxHp)) *
        getTeamContactFactor(fighters.length, teamBonus);
}

/**
 * Quanto a encostada fica mais forte pelo tamanho do time (Fatia 4).
 *
 * Fórmula: 1 + bônus × (quem saiu − 1). Sozinho, 1. Conta quem saiu, não quem ainda está de pé:
 * o fator fica fixo na partida inteira.
 *
 * @param teamSize Quantos saíram.
 * @param teamBonus Encostada a mais por encantado a mais. Ausente: enemyContactTeamBonus.
 * @returns O fator, no mínimo 1.
 */
export function getTeamContactFactor(
  teamSize: number,
  teamBonus: number = BALANCE.enemyContactTeamBonus,
): number {
  const extra = Math.max(0, Math.floor(teamSize) - 1);
  return Math.max(1, 1 + teamBonus * extra);
}

/**
 * Encostada a mais por encantado a mais que saiu, num mapa.
 *
 * @param map O mapa. Usa contactTeamBonus dele, se tiver.
 * @returns O bônus do mapa, ou enemyContactTeamBonus.
 */
export function getMapContactTeamBonus(map: ExpeditionMapDef): number {
  return map.contactTeamBonus ?? BALANCE.enemyContactTeamBonus;
}

// =============================================================================
// =============================================================================
// N Í V E L

/**
 * Nível de partida de quem sai em expedição, pelo dano do golpe comum.
 *
 * Fórmula: é o maior nível L em que a vida de uma visagem comum
 * (enemyBaseHp × enemyHpGrowth^(L − 1)) cabe em expeditionHitsPerEnemy golpes:
 *   L = 1 + piso(log(golpes × dano ÷ enemyBaseHp) ÷ log(enemyHpGrowth))
 * Como o nível é inteiro, a visagem de multiplicador de vida 1 aguenta entre
 * golpes ÷ enemyHpGrowth e golpes acertos.
 *
 * @param damage Dano de um golpe comum de quem sai (ExpeditionFighter.damage).
 * @returns Nível de partida, no mínimo 1.
 *
 * Casos de borda: dano zero, negativo ou que não é número dá nível 1. Dano
 * fraco demais para o nível 1 também dá nível 1.
 */
export function getFighterBaseLevel(damage: number): number {
  const reachableHp = BALANCE.expeditionHitsPerEnemy * damage;

  if (!(reachableHp > BALANCE.enemyBaseHp)) {
    return 1;
  }

  const ratio = reachableHp / BALANCE.enemyBaseHp;
  const levelsAbove = Math.log(ratio) / Math.log(BALANCE.enemyHpGrowth);
  return 1 + Math.floor(levelsAbove + LEVEL_EPSILON);
}

/**
 * Nível das visagens no começo de um mapa.
 *
 * Promessa 0 (fixedLevel null): o de partida mais o bônus do mapa. Promessa 1 em
 * diante: o nível fixo da Promessa (src/domain/expeditionPromises.ts), que não
 * acompanha o poder de quem sai e já inclui a diferença entre os mapas.
 *
 * @param baseLevel Nível de partida de quem sai (getTeamBaseLevel).
 * @param map O mapa.
 * @param fixedLevel Nível fixo da Promessa, ou null (padrão) para acompanhar o poder.
 * @returns Nível, no mínimo 1.
 */
export function getMapStartLevel(
  baseLevel: number,
  map: ExpeditionMapDef,
  fixedLevel: number | null = null,
): number {
  return Math.max(1, fixedLevel ?? baseLevel + map.levelBonus);
}

// Nível das visagens que nascem em certo momento: o do começo do mapa (getMapStartLevel),
// mais um a cada waveLevelUpSeconds
export function getWaveLevel(
  baseLevel: number,
  map: ExpeditionMapDef,
  elapsedSeconds: number,
  fixedLevel: number | null = null,
): number {
  const levelsFromTime = Math.floor(elapsedSeconds / BALANCE.waveLevelUpSeconds);
  return getMapStartLevel(baseLevel, map, fixedLevel) + Math.max(0, levelsFromTime);
}


// =============================================================================
// =============================================================================
// D A N O   D A   E N C O S T A D A

/**
 * Quanto uma visagem tira da personagem a cada encostada.
 *
 * Fórmula: vida máxima × enemyContactHpFraction
 *          × enemyContactGrowth^(nível da visagem − nível de partida)
 *          × multiplicador de vida da visagem,
 * arredondado para cima, no mínimo 1.
 *
 * @param maxHp Vida máxima da personagem.
 * @param level Nível da visagem.
 * @param baseLevel Nível de partida de quem saiu (getFighterBaseLevel).
 * @param enemy A visagem. Visagem de mais vida também bate mais forte.
 * @returns Dano de uma encostada.
 *
 * Caso de borda: visagem abaixo do nível de partida (Promessa fácil para quem
 * já está forte) bate como se estivesse no nível de partida.
 */
export function getEnemyContactDamage(
  maxHp: number,
  level: number,
  baseLevel: number,
  enemy: EnemyDef,
): number {
  const levelsAbove = Math.max(0, level - baseLevel);
  const fraction =
    BALANCE.enemyContactHpFraction * Math.pow(BALANCE.enemyContactGrowth, levelsAbove);
  return Math.max(1, Math.ceil(maxHp * fraction * enemy.hpMultiplier));
}
