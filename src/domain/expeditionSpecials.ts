/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionSpecials.ts
 * O que faz: o golpe especial de cada encantado na expedição e os estados que
 * ele deixa nas visagens (lenta, sem a pista, queimando). Os golpes são dados
 * (src/data/specials.ts): cada um é uma lista de efeitos, e este arquivo sabe
 * aplicar cada tipo de efeito.
 *
 * Quem usa: src/domain/expeditionScene.ts chama castSpecial quando a pessoa
 * aperta espaço com o golpe pronto, updateEnemyStatus a cada passo de cada
 * visagem, e lê isConfused e getSpeedMultiplier para mover as visagens.
 *
 * Regras:
 *   - O dano dos efeitos conta sobre o dano do golpe comum de quem está em
 *     campo, vezes o specialDamage da partida (preparo "Brasa no bornal").
 *   - A recarga é a do golpe, vezes o specialCooldown da partida.
 *   - Bênção de encantado (src/domain/expeditionBlessings.ts): o golpe do dono
 *     fica mais forte (dano, raio, distância, duração e cura, todos vezes a
 *     força) e a recarga dele, mais curta. A velocidade a que a visagem fica
 *     lenta não muda, só o tempo e o raio.
 *   - Um estado novo do mesmo tipo troca o antigo pelo mais longo. O mais fraco não apaga nem
 *     estica o mais forte: o golpe comum da Iara não prolonga o Assobio, e o do Boitatá não
 *     prolonga o Rastro de fogo (src/domain/expeditionAttacks.ts).
 *   - A queimadura bate a cada BURN_TICK_SECONDS, para não encher a tela de números.
 *
 * Pureza: as funções alteram só a cena de trabalho (o "draft" de advanceScene)
 * e as listas do contexto do passo, como o resto do passo da cena.
 *
 * Mapa:
 *   1. Tipos e constantes
 *   2. Golpe especial
 *   3. Efeitos
 *   4. Estados das visagens
 */

import { BALANCE } from '../data/balance';
import { DUEL } from '../data/duel';
import { getSpecial, hasSpecial } from './catalog';
import { getSpecialCooldownFactor, getSpecialPower } from './expeditionBlessings';
import { spawnFootprintNow } from './expeditionFootprints';
import type { FootprintContext } from './expeditionFootprints';
import { launchProjectile } from './expeditionProjectiles';
import { getDistance, getPlayerPoint, isWalkablePosition, SCENE_EPSILON } from './sceneGeometry';
import type { ExpeditionFighter, SceneEnemy, SpecialDef, SpecialEffect } from './types';

// =============================================================================
// =============================================================================
// T I P O S   E   C O N S T A N T E S

// O que os golpes precisam do passo. O StepContext de expeditionScene.ts serve.
export interface SpecialContext extends FootprintContext {
  // Um golpe da comitiva tira vida de uma visagem, e a cena cuida da derrota. No Corpo-Seco vale
  // o dano contra chefes (ExpeditionFighter.bossDamage). isCrit: só para o número da tela. Ausente:
  // não foi crítico.
  damageEnemy: (enemy: SceneEnemy, damage: number, isCrit?: boolean, isExtra?: boolean) => void;
  // Tira vida sem ser golpe da comitiva (o fogo da Mula): o dano contra chefes não entra
  scorchEnemy: (enemy: SceneEnemy, damage: number) => void;
}

// De quanto em quanto tempo a queimadura bate
const BURN_TICK_SECONDS = 0.5;

// Em quantos pedaços o empurrão é conferido contra árvore e água
const PUSH_STEPS = 5;


// =============================================================================
// =============================================================================
// G O L P E   E S P E C I A L

// Recarga inteira do golpe de um encantado nesta partida. Sem golpe nos dados, a padrão.
export function getSpecialCooldown(encantadoId: string, cooldownMultiplier: number): number {
  const base = hasSpecial(encantadoId)
    ? getSpecial(encantadoId).cooldownSeconds
    : BALANCE.specialCooldownSeconds;
  return base * cooldownMultiplier;
}

/**
 * Solta o golpe especial de quem está em campo: aplica cada efeito, na ordem, e
 * começa a recarga.
 *
 * @param context Contexto do passo. Altera o draft (vida, visagens, projéteis,
 *                pegadas, recarga) e as listas de eventos e Rastros.
 * @param fighter Quem está em campo. O golpe é o dele (src/data/specials.ts).
 *
 * Caso de borda: encantado sem golpe nos dados solta um projétil que atravessa, com
 * specialDamageMultiplier de BALANCE (o golpe de antes do Caminho 2).
 */
export function castSpecial(context: SpecialContext, fighter: ExpeditionFighter): void {
  const { draft } = context;
  const power = getSpecialPower(draft, fighter.encantadoId);
  const special = getSpecialOrDefault(fighter.encantadoId);
  const effects = special.effects.map((effect) => scaleEffect(effect, power));
  const radius = Math.max(0, ...effects.map(getEffectRadius));
  const cooldownMultiplier =
    draft.modifiers.specialCooldown * getSpecialCooldownFactor(draft, fighter.encantadoId);

  draft.specialCooldown = getSpecialCooldown(fighter.encantadoId, cooldownMultiplier);
  draft.stats.specials += 1;
  context.events.push({
    type: 'special',
    x: draft.playerX,
    y: draft.playerY,
    encantadoId: fighter.encantadoId,
    radius,
  });

  const damage = fighter.damage * draft.modifiers.specialDamage;

  for (const effect of effects) {
    applyEffect(context, effect, damage, fighter.encantadoId);
  }
}

// O efeito com a força das bênçãos do dono. Força 1 devolve o mesmo efeito.
function scaleEffect(effect: SpecialEffect, power: number): SpecialEffect {
  if (power === 1) {
    return effect;
  }

  switch (effect.kind) {
    case 'projectile':
      return {
        ...effect,
        damageMultiplier: effect.damageMultiplier * power,
        burnDpsMultiplier: effect.burnDpsMultiplier * power,
        burnSeconds: effect.burnSeconds * power,
      };
    case 'push':
      return {
        ...effect,
        radius: effect.radius * power,
        distance: effect.distance * power,
        damageMultiplier: effect.damageMultiplier * power,
      };
    case 'invulnerable':
      return { ...effect, seconds: effect.seconds * power };
    case 'confuse':
      return { ...effect, radius: effect.radius * power, seconds: effect.seconds * power };
    case 'slow':
      return { ...effect, radius: effect.radius * power, seconds: effect.seconds * power };
    case 'heal':
      return { ...effect, fraction: effect.fraction * power };
    case 'footprint':
      return effect;
  }
}

// O golpe do encantado, ou o projétil padrão para quem não tem golpe nos dados
function getSpecialOrDefault(encantadoId: string): SpecialDef {
  if (hasSpecial(encantadoId)) {
    return getSpecial(encantadoId);
  }

  return {
    encantadoId,
    name: 'Golpe especial',
    description: '',
    cooldownSeconds: BALANCE.specialCooldownSeconds,
    effects: [
      {
        kind: 'projectile',
        damageMultiplier: BALANCE.specialDamageMultiplier,
        burnDpsMultiplier: 0,
        burnSeconds: 0,
      },
    ],
  };
}

// Raio do anel que a tela desenha ao soltar o golpe (zero para os que não têm área)
function getEffectRadius(effect: SpecialEffect): number {
  return 'radius' in effect ? effect.radius : 0;
}


// =============================================================================
// =============================================================================
// E F E I T O S

// Aplica um efeito. "damage" é o dano do golpe comum já com o preparo, e "ownerId", quem soltou.
function applyEffect(
  context: SpecialContext,
  effect: SpecialEffect,
  damage: number,
  ownerId: string,
): void {
  const { draft } = context;

  switch (effect.kind) {
    case 'projectile':
      launchProjectile(draft, {
        isSpecial: true,
        direction: { x: draft.facingX, y: draft.facingY },
        speed: BALANCE.specialProjectileSpeed,
        maxDistance: BALANCE.specialProjectileMaxDistance,
        damage: damage * effect.damageMultiplier,
        isCrit: false,
        ownerId,
        burnDps: damage * effect.burnDpsMultiplier,
        burnSeconds: effect.burnSeconds,
      });
      return;
    case 'push':
      pushEnemies(context, effect.radius, effect.distance, damage * effect.damageMultiplier);
      return;
    case 'invulnerable':
      draft.invulnerableSeconds = Math.max(draft.invulnerableSeconds, effect.seconds);
      return;
    case 'confuse':
      for (const enemy of getEnemiesNear(context, effect.radius)) {
        const seconds = effect.seconds * getDuelShare(context, enemy);
        enemy.confusedSeconds = Math.max(enemy.confusedSeconds, seconds);
      }
      return;
    case 'slow':
      for (const enemy of getEnemiesNear(context, effect.radius)) {
        applySlow(enemy, effect.speedMultiplier, effect.seconds * getDuelShare(context, enemy));
      }
      return;
    case 'heal':
      healPlayer(context, effect.fraction);
      return;
    case 'footprint':
      spawnFootprintNow(context);
      return;
  }
}

// Quanto do tempo de um estado vale nesta visagem: só parte dele no Corpo-Seco, durante o Duelo
function getDuelShare(context: SpecialContext, enemy: SceneEnemy): number {
  return isDuelBoss(context, enemy) ? DUEL.specialShare : 1;
}

function isDuelBoss(context: SpecialContext, enemy: SceneEnemy): boolean {
  return enemy.isBoss && context.draft.duel?.phase === 'fight';
}

// Visagens a até "radius" ladrilhos da personagem (cópia da lista)
function getEnemiesNear(context: SpecialContext, radius: number): SceneEnemy[] {
  const player = getPlayerPoint(context.draft);
  return context.draft.enemies.filter((enemy) => getDistance(enemy, player) <= radius);
}

// Empurra para longe da personagem e tira vida. Árvore ou água no caminho param o empurrão. No
// Duelo o Corpo-Seco leva o dano e não sai do lugar.
function pushEnemies(context: SpecialContext, radius: number, distance: number, damage: number) {
  const player = getPlayerPoint(context.draft);

  for (const enemy of getEnemiesNear(context, radius)) {
    const gap = getDistance(enemy, player);
    const directionX = gap > SCENE_EPSILON ? (enemy.x - player.x) / gap : 1;
    const directionY = gap > SCENE_EPSILON ? (enemy.y - player.y) / gap : 0;

    for (let step = 0; step < PUSH_STEPS && !isDuelBoss(context, enemy); step += 1) {
      const nextX = enemy.x + (directionX * distance) / PUSH_STEPS;
      const nextY = enemy.y + (directionY * distance) / PUSH_STEPS;

      if (!isWalkablePosition(context.map, nextX, nextY)) {
        break;
      }
      enemy.x = nextX;
      enemy.y = nextY;
    }

    if (damage > 0) {
      context.damageEnemy(enemy, damage);
    }
  }
}

// Recupera parte da vida máxima de quem está em campo, sem passar dela (Canto da Iara e a
// bênção Água benta)
export function healPlayer(context: FootprintContext, fraction: number): void {
  const { draft } = context;
  const amount = Math.min(draft.playerMaxHp - draft.playerHp, draft.playerMaxHp * fraction);

  if (amount <= 0) {
    return;
  }

  draft.playerHp += amount;
  context.events.push({ type: 'heal', x: draft.playerX, y: draft.playerY, amount });
}


// =============================================================================
// =============================================================================
// E S T A D O S   D A S   V I S A G E N S

// Deixa a visagem lenta. Se ela já está mais lenta que isto, nada muda.
export function applySlow(enemy: SceneEnemy, multiplier: number, seconds: number): void {
  if (!(seconds > 0) || (enemy.slowSeconds > 0 && enemy.slowMultiplier < multiplier)) {
    return;
  }

  enemy.slowSeconds = Math.max(enemy.slowSeconds, seconds);
  enemy.slowMultiplier = Math.min(enemy.slowMultiplier, multiplier);
}

/**
 * Deixa a visagem queimando. Um fogo não soma com outro: o mais forte fica, o igual renova o
 * tempo e o mais fraco não apaga nem estica o que já queima.
 *
 * @param enemy A visagem (alterada no lugar). Derrotada, não pega fogo.
 * @param dps Dano por segundo.
 * @param seconds Quanto dura.
 * @returns true se pegou fogo, ou renovou.
 */
export function applyBurn(enemy: SceneEnemy, dps: number, seconds: number): boolean {
  const isStronger = enemy.burnSeconds > 0 && enemy.burnDps > dps + SCENE_EPSILON;

  if (!(dps > 0) || !(seconds > 0) || enemy.hp <= 0 || isStronger) {
    return false;
  }

  if (enemy.burnSeconds <= 0) {
    enemy.burnTickSeconds = BURN_TICK_SECONDS;
  }
  enemy.burnSeconds = Math.max(enemy.burnSeconds, seconds);
  enemy.burnDps = Math.max(enemy.burnDps, dps);
  return true;
}

/**
 * Faz os estados da visagem andarem: lentidão, falta de pista e queimadura.
 *
 * @param context Contexto do passo. A queimadura usa context.damageEnemy, que pode
 *                tirar a visagem do mapa.
 * @param enemy Visagem do draft.
 * @param seconds Duração do passo.
 */
export function updateEnemyStatus(
  context: SpecialContext,
  enemy: SceneEnemy,
  seconds: number,
): void {
  enemy.confusedSeconds = Math.max(0, enemy.confusedSeconds - seconds);
  enemy.slowSeconds = Math.max(0, enemy.slowSeconds - seconds);

  if (enemy.slowSeconds <= 0) {
    enemy.slowMultiplier = 1;
  }

  if (enemy.burnSeconds <= 0) {
    return;
  }

  const burning = Math.min(seconds, enemy.burnSeconds);
  enemy.burnSeconds -= burning;
  enemy.burnTickSeconds -= burning;

  if (enemy.burnTickSeconds <= SCENE_EPSILON) {
    enemy.burnTickSeconds += BURN_TICK_SECONDS;
    context.damageEnemy(enemy, enemy.burnDps * BURN_TICK_SECONDS);
  }

  if (enemy.burnSeconds <= 0) {
    enemy.burnDps = 0;
  }
}

// Sem a pista, a visagem não persegue nem bate: só passeia
export function isConfused(enemy: SceneEnemy): boolean {
  return enemy.confusedSeconds > 0;
}

// Velocidade da visagem agora (lenta pelo Assobio, ou normal)
export function getSpeedMultiplier(enemy: SceneEnemy): number {
  return enemy.slowSeconds > 0 ? enemy.slowMultiplier : 1;
}
